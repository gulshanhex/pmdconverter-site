import { consumePendingFiles, routeIncomingFiles, outputForFormat } from '../site/image-handoff.js';
import { verifyOnline, offlineConversionMessage } from '../site/pwa.js';
import { trackAnalyticsEvent } from '../site/analytics.js';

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
 batch.className='reverse-batch-select';batch.setAttribute('aria-label','Choose transferred publication'); batch.hidden=true;
 const statusBox=get('status-box'), spinner=get('spinner'), dropTitle=get('drop-title');
 const sample=root.querySelector<HTMLButtonElement>('#reverse-sample');
 const reset=get<HTMLButtonElement>('reset');
 statusBox.insertAdjacentElement('afterend',batch);
 const setStatus=(message:string,type='info',busy=false)=>{
   status.textContent=message;
   statusBox.classList.toggle('is-error',type==='error');
   statusBox.classList.toggle('is-success',type==='success');
   spinner.hidden=!busy;
 };

 let pendingFiles:File[]=[];
 let routing = false;
 const routeStatus=(message:string,type='info',busy=false)=>{setStatus(message,type,busy);statusBox.scrollIntoView({block:'nearest'});};
 let recovered:Recovered|null = null, filename='publication', page=0, revision=0, previewUrl='', downloadUrl='', loading=false, exporting=false;
 const clearUrl=()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);if(downloadUrl)URL.revokeObjectURL(downloadUrl);previewUrl=downloadUrl='';download.hidden=true;download.removeAttribute('href');preview.removeAttribute('src')};
 function updateFormat(){
   const textOnly=format.value==='docx-text', vector=format.value==='svg';
   dpi.disabled=textOnly||vector||exporting;format.disabled=exporting;
   help.textContent=textOnly?'Text-only recovery requires readable text; it does not retain the visual layout.':vector?'SVG preserves recovered artwork where available; raster artwork remains raster.':format.value==='pdf'?'Visual PDF keeps the recovered page dimensions. Higher DPI cannot restore missing detail.':format.value==='docx'||format.value==='rtf'?'Visual Word output embeds recovered page images; text and shapes are not reconstructed as editable objects.':'Higher DPI cannot restore missing detail. Multi-page image outputs download as a ZIP.';
   button.disabled=loading||exporting||!recovered|| (textOnly && !recovered.pages.some(p=>p.text?.trim()));
   if(textOnly&&button.disabled)help.textContent='No readable text was recovered from these pages. Choose a visual format instead.';
 }
 function showPage(){
   if(!recovered)return;
   const item=recovered.pages[page];
   if(previewUrl)URL.revokeObjectURL(previewUrl);
   previewUrl=URL.createObjectURL(new Blob([item.svg],{type:'image/svg+xml'}));
   preview.src=previewUrl;preview.alt='Recovered PageMaker page '+(page+1);
   nav.textContent=`${page+1} / ${recovered.pages.length}`;
   get('size').textContent=`${(item.widthPt*25.4/72).toFixed(1)} × ${(item.heightPt*25.4/72).toFixed(1)}`;
   get('count').textContent=String(recovered.pages.length);
   prev.disabled=page===0;next.disabled=page===recovered.pages.length-1;
 }
 async function open(file:File){
   if(file.size>64*1024*1024){setStatus('This file exceeds the 64 MB browser recovery limit.','error');return;}
   const token=++revision;
   loading=true;progress.textContent='';updateFormat();
   setStatus('Reading publication in your browser…','info',true);
   try{
    if(!await verifyOnline())throw Error(offlineConversionMessage());
    const {parsePmd}=await import('pmd-converter/reverse');
    const doc=await parsePmd(new Uint8Array(await file.arrayBuffer()));
    if(token!==revision)return;
    if(!doc.pages.length)throw Error('No readable pages were recovered.');
    clearUrl();recovered=doc;filename=file.name.replace(/\.[^.]+$/,'');page=0;
    dropTitle.textContent=file.name;dropTitle.title=file.name;
    fileInfo.textContent=file.name+' · '+doc.pages.length+' recovered page(s)';
    warnings.replaceChildren();
    if(doc.warnings.length){const heading=document.createElement('strong');heading.textContent='Recovery notes'; const ul=document.createElement('ul');for(const warning of doc.warnings){const li=document.createElement('li');li.textContent=String(warning);ul.append(li);}warnings.append(heading,ul);}
    workbench.hidden=false;root.classList.add('has-recovered');setStatus('Preview ready. Review the recovered content before exporting.','success');showPage();
   }catch(err){if(token===revision)setStatus('Unable to recover this publication: '+(err instanceof Error?err.message:String(err))+(recovered?' Previous preview kept.':''),'error');}
   finally{if(token===revision){loading=false;updateFormat();}}
 }
 function loadBatch(files:File[]){
   pendingFiles=files;batch.replaceChildren();
   for(const [i,file] of files.entries()){const option=document.createElement('option'); option.value=String(i);option.textContent=file.name;batch.append(option);}
   batch.hidden=files.length<2;
   if(files[0])void open(files[0]);
 }
 batch.addEventListener('change',()=>{const file=pendingFiles[Number(batch.value)];if(file)void open(file);});
 async function incoming(files:File[]){
   if(routing||exporting)return;
   routing=true;
   try{
     const accepted=await routeIncomingFiles(kind,files,routeStatus,{output:outputForFormat(format.value)});
     if(accepted.length)loadBatch(accepted);
   }finally{routing=false;}
 }
 drop.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();input.click();}});
 reset.addEventListener('click',()=>{
   if(exporting)return;
   revision++;loading=false;clearUrl();recovered=null;pendingFiles=[];batch.hidden=true;batch.replaceChildren();workbench.hidden=true;root.classList.remove('has-recovered');dropTitle.textContent=kind.toUpperCase()+' files';dropTitle.removeAttribute('title');progress.textContent='';setStatus('Choose a file to begin.');updateFormat();drop.scrollIntoView({block:'center'});drop.focus();
 });
 sample?.addEventListener('click',async()=>{
   if(loading||routing||exporting)return;
   sample.disabled=true;loading=true;updateFormat();setStatus('Preparing a real sample PMD locally…','info',true);
   const token=++revision;
   try{
    if(!await verifyOnline())throw Error(offlineConversionMessage());
    const response=await fetch('/media/samples/sample.png');
    if(!response.ok)throw Error('Sample artwork is unavailable.');
    const {convertImageToPmd}=await import('pmd-converter');
    const res=await convertImageToPmd(new Blob([await response.arrayBuffer()],{type:'image/png'}),{pagePreset:'a4-portrait'});
    if(token!==revision)return;
    loadBatch([new File([res.bytes], 'sample-generated.pmd',{type:'application/octet-stream'})]);
   }catch(error){if(token===revision){setStatus('Unable to prepare sample: '+(error instanceof Error?error.message:String(error)),'error');loading=false;updateFormat();}}
   finally{sample.disabled=false;}
 });
 input.addEventListener('change',()=>{const files=Array.from(input.files||[]);if(files.length)void incoming(files);input.value='';});
 if(new URLSearchParams(location.search).has('handoff')){
   consumePendingFiles(kind).then((files:File[])=>{if(files.length)loadBatch(files);else routeStatus('Transferred files expired or storage is unavailable. Select the original file again.','error');});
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
    if(!recovered||loading||exporting)return;
    const token=revision;const doc=recovered;exporting=true;updateFormat();progress.textContent='Preparing output…';
    try{
      if(!await verifyOnline())throw Error(offlineConversionMessage());
      trackAnalyticsEvent('file_convert_start', {input_type:kind,output_type:format.value,file_count:doc.pages.length});
      const {exportReverse}=await import('pmd-converter/reverse');
      const result=await exportReverse(doc,format.value as Parameters<typeof exportReverse>[1],{dpi:Number(dpi.value),filename,onProgress:(value:unknown)=>{if(token!==revision)return;const state=value as {completed?:number,total?:number};if(state && state.completed && state.total)progress.textContent=`Exporting page ${state.completed} of ${state.total}…`;}});
      if(token!==revision)return;
      if(downloadUrl)URL.revokeObjectURL(downloadUrl);
      downloadUrl=URL.createObjectURL(result.blob);download.href=downloadUrl;download.download=result.filename;download.hidden=false;download.click(); trackAnalyticsEvent('pmd_converted', {input_type:kind,output_type:format.value,file_count:doc.pages.length}); trackAnalyticsEvent('pmd_converted', {input_type:kind,output_type:format.value,file_count:doc.pages.length}); trackAnalyticsEvent('pmd_converted', {input_type:kind,output_type:format.value,file_count:doc.pages.length}); trackAnalyticsEvent('pmd_converted', {input_type:kind,output_type:format.value,file_count:doc.pages.length}); trackAnalyticsEvent('pmd_converted', {input_type:kind,output_type:format.value,file_count:doc.pages.length});
      progress.textContent='Download ready: '+result.filename+'. Check the file before printing or submission.';
    }catch(err){if(token===revision)progress.textContent='Export failed: '+(err instanceof Error?err.message:String(err));}
    finally{exporting=false;if(token===revision)updateFormat();}
 });
 window.addEventListener('pagehide',event=>{if(!event.persisted)clearUrl();});
}
