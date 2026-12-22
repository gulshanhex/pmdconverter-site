import { consumePendingFiles, routeIncomingFiles, outputForFormat } from '../site/image-handoff.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';

export function mountReverseTool() {
 const root = document.querySelector<HTMLElement>('[data-reverse-tool]');
 if (!root || root.dataset.mounted) return;
 root.dataset.mounted = 'true';
 const get = <T extends HTMLElement>(id:string) => root.querySelector<T>('#reverse-'+id)!;
 const input = get<HTMLInputElement>('source'), status = get('status'), preview = get<HTMLImageElement>('preview');
 const fileInfo=get('file'), warnings=get('warnings'), nav=get('page'), prev=get<HTMLButtonElement>('prev'), next=get<HTMLButtonElement>('next');
 const format=get<HTMLSelectElement>('format'), dpi=get<HTMLSelectElement>('dpi'), button=get<HTMLButtonElement>('export'), download=get<HTMLAnchorElement>('download'), progress=get('progress'), help=get('format-help');
 const workbench=root.querySelector<HTMLElement>('.reverse-workbench')!, drop=root.querySelector<HTMLElement>('.reverse-drop')!;
 type Recovered = Awaited<ReturnType<typeof import('pmd-converter/reverse').parsePmd>>;
 const kind = root.dataset.accept!.slice(1);
 const batch = document.createElement('select');
 batch.setAttribute('aria-label','Choose transferred publication'); batch.hidden=true;
 status.insertAdjacentElement('afterend',batch);
 let pendingFiles:File[]=[];
 let routing = false;
 const routeStatus=(message:string)=>{status.textContent=message;status.scrollIntoView({block:'nearest'});};
 let recovered:Recovered|null = null, filename='publication', page=0, revision=0, previewUrl='', downloadUrl='';
 const clearUrl=()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);if(downloadUrl)URL.revokeObjectURL(downloadUrl);previewUrl=downloadUrl='';download.hidden=true;download.removeAttribute('href');preview.removeAttribute('src')};
 function updateFormat(){
   const textOnly=format.value==='docx-text', vector=format.value==='svg';
   dpi.disabled=textOnly||vector;
   help.textContent=textOnly?'Text-only recovery requires readable text; it does not retain the visual layout.':vector?'SVG preserves recovered artwork where available; raster artwork remains raster.':'Higher DPI cannot restore missing details. Multiple images download as a ZIP.';
   button.disabled=!recovered|| (textOnly && !recovered.pages.some(p=>p.text?.trim()));
   if(textOnly&&button.disabled)help.textContent='No readable text was recovered from these pages. Choose a visual format instead.';
 }
 function showPage(){
   if(!recovered)return;
   const item=recovered.pages[page];
   if(previewUrl)URL.revokeObjectURL(previewUrl);
   previewUrl=URL.createObjectURL(new Blob([item.svg],{type:'image/svg+xml'}));
   preview.src=previewUrl;preview.alt='Recovered PageMaker page '+(page+1);
   nav.textContent=`${page+1} / ${recovered.pages.length}`;
   prev.disabled=page===0;next.disabled=page===recovered.pages.length-1;
 }
 async function open(file:File){
   const token=++revision;
   clearUrl();recovered=null;workbench.hidden=true;progress.textContent='';button.disabled=true;

   if(file.size>64*1024*1024){status.textContent='This file exceeds the 64 MB browser recovery limit.';return;}
   status.textContent='Reading publication in your browser…';
   try{
    if(!await verifyOnline())throw Error(offlineConversionMessage());
    const {parsePmd}=await import('pmd-converter/reverse');
    const doc=await parsePmd(new Uint8Array(await file.arrayBuffer()));
    if(token!==revision)return;
    if(!doc.pages.length)throw Error('No readable pages were recovered.');
    recovered=doc;filename=file.name.replace(/\.[^.]+$/,'');page=0;
    fileInfo.textContent=file.name+' · '+doc.pages.length+' recovered page(s)';
    warnings.replaceChildren();
    if(doc.warnings.length){const heading=document.createElement('strong');heading.textContent='Recovery notes'; const ul=document.createElement('ul');for(const warning of doc.warnings){const li=document.createElement('li');li.textContent=String(warning);ul.append(li);}warnings.append(heading,ul);}
    workbench.hidden=false;status.textContent='Preview ready. Review the recovered content before exporting.';showPage();updateFormat();
   }catch(err){if(token===revision)status.textContent='Unable to recover this publication: '+(err instanceof Error?err.message:String(err));}
 }
 function loadBatch(files:File[]){
   pendingFiles=files;batch.replaceChildren();
   for(const [i,file] of files.entries()){const option=document.createElement('option'); option.value=String(i);option.textContent=file.name;batch.append(option);}
   batch.hidden=files.length<2;
   if(files[0])void open(files[0]);
 }
 batch.addEventListener('change',()=>{const file=pendingFiles[Number(batch.value)];if(file)void open(file);});
 async function incoming(files:File[]){
   if(routing)return;
   routing=true;
   try{
     const accepted=await routeIncomingFiles(kind,files,routeStatus,{output:outputForFormat(format.value)});
     if(accepted.length)loadBatch(accepted);
   }finally{routing=false;}
 }
 input.addEventListener('change',()=>{const files=Array.from(input.files||[]);if(files.length)void incoming(files);input.value='';});
 if(new URLSearchParams(location.search).has('handoff')){
   consumePendingFiles(kind).then((files:File[])=>{if(files.length)loadBatch(files);else routeStatus('Transferred files expired or storage is unavailable. Select the original file again.');});
 }
 for(const event of ['dragenter','dragover'])drop.addEventListener(event,e=>{e.preventDefault();drop.dataset.drag='true';});
 for(const event of ['dragleave','drop'])drop.addEventListener(event,e=>{e.preventDefault();delete drop.dataset.drag;});
 window.addEventListener('dragover',event=>{if(event.dataTransfer?.types.includes('Files'))event.preventDefault();});
 window.addEventListener('drop',event=>{const files=Array.from(event.dataTransfer?.files||[]);if(files.length){event.preventDefault();void incoming(files);}});
 window.addEventListener('paste',event=>{const files=Array.from(event.clipboardData?.files||[]);if(files.length){event.preventDefault();void incoming(files);}});
 prev.addEventListener('click',()=>{if(page>0){page--;showPage();}});
 next.addEventListener('click',()=>{if(recovered&&page<recovered.pages.length-1){page++;showPage();}});
 format.addEventListener('change',updateFormat);
 button.addEventListener('click',async ()=>{
    if(!recovered)return;
    const token=revision;const doc=recovered;button.disabled=true;format.disabled=true;progress.textContent='Preparing output…';
    try{
      if(!await verifyOnline())throw Error(offlineConversionMessage());
      const {exportReverse}=await import('pmd-converter/reverse');
      const result=await exportReverse(doc,format.value as Parameters<typeof exportReverse>[1],{dpi:Number(dpi.value),filename,onProgress:(value:unknown)=>{if(token!==revision)return;const state=value as {completed?:number,total?:number};if(state && state.completed && state.total)progress.textContent=`Exporting page ${state.completed} of ${state.total}…`;}});
      if(token!==revision)return;
      if(downloadUrl)URL.revokeObjectURL(downloadUrl);
      downloadUrl=URL.createObjectURL(result.blob);download.href=downloadUrl;download.download=result.filename;download.hidden=false;download.click();
      progress.textContent='Download ready: '+result.filename+'. Check the file before printing or submission.';
    }catch(err){if(token===revision)progress.textContent='Export failed: '+(err instanceof Error?err.message:String(err));}
    finally{format.disabled=false;if(token===revision)updateFormat();}
 });
 window.addEventListener('pagehide',event=>{if(!event.persisted)clearUrl();});
}
