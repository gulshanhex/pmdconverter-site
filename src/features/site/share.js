import { apps, strings, platformFor, shareGroups, shareData, composerUrl, nativePayload } from './share-options.mjs';

export function initShare(root=document, nav=navigator) {
  const dialog=root.getElementById('pmd-share-dialog');
  if (!dialog || dialog.dataset.bound==='true') return;
  dialog.dataset.bound='true';
  const t=strings[dialog.dataset.language]||strings.en;
  const data=shareData(dialog.dataset.url,dialog.dataset.title,dialog.dataset.language);
  if(!data)return;
  const status=dialog.querySelector('[data-share-status]'),manual=dialog.querySelector('[data-share-manual]'),native=dialog.querySelector('[data-share-native]'),help=dialog.querySelector('[data-share-help]');
  const platform=platformFor(nav),groups=shareGroups(platform),primary=dialog.querySelector('[data-share-recommended]'),more=dialog.querySelector('[data-share-more]');
  const choices=new Map([...dialog.querySelectorAll('[data-share-app]')].map(el=>[el.dataset.shareApp,el]));
  const canShare=payload=>{try{return typeof nav.share==='function'&&(typeof nav.canShare!=='function'||nav.canShare(payload));}catch{return false;}};
  for(const [key,el] of choices){
    if(!groups.recommended.includes(key)&&!groups.more.includes(key)){el.hidden=true;continue;}
    (groups.recommended.includes(key)?primary:more).append(el);
    if(apps[key].direct){const href=composerUrl(key,data);if(href)el.href=href;}
    else {el.querySelector('[data-share-method]').textContent=canShare(nativePayload(key,data))?t.method:t.paste;}
  }
  // Preserve intentional order of the platform's recommendations.
  for(const key of groups.recommended)primary.append(choices.get(key));
  for(const key of groups.more)more.append(choices.get(key));
  const mail=choices.get('email')?.querySelector('[data-share-name]');
  if(mail)mail.textContent=platform==='windows'?'Email / Outlook':platform==='ios'||platform==='mac'?'Mail':'Email';
  let opener;
  const clear=()=>{status.textContent='';manual.value='';manual.hidden=true;};
  const close=()=>dialog.close();
  async function copy(value){try{await nav.clipboard.writeText(value);if(dialog.open)status.textContent=t.copied;}catch{if(!dialog.open)return;manual.hidden=false;manual.value=value;status.textContent=t.manual;manual.focus();manual.select();}}
  async function useChooser(app=''){
    const payload=nativePayload(app,data);
    if(canShare(payload)){
      try{if(app)status.textContent=t.choose;await nav.share(payload);close();return;}
      catch(err){if(err?.name==='AbortError')return;}
    }
    await copy(apps[app]?.linkOnly?data.url:data.text);
  }
  root.querySelectorAll('[data-open-share]').forEach(button=>button.addEventListener('click',()=>{
    opener=button;clear();dialog.querySelector('[data-share-details]').open=false;
    const supported=canShare(nativePayload('',data));native.hidden=!supported;help.textContent=supported?t.helpNative:t.helpWeb;
    dialog.showModal();(supported?native:dialog.querySelector('[data-share-copy="link"]')).focus();
  }));
  dialog.querySelector('[data-share-close]').addEventListener('click',close);
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();return;}
    if(!(event.target instanceof Element))return;const button=event.target.closest('button');if(!button)return;clear();
    if(button.dataset.shareCopy){void copy(button.dataset.shareCopy==='link'?data.url:data.text);return;}
    if(button===native||button.dataset.shareApp)void useChooser(button.dataset.shareApp||'');
  });
  dialog.addEventListener('close',()=>{clear();if(opener){if(opener.closest('[inert]'))root.getElementById('menu-toggle')?.focus();else opener.focus();}});
  manual.addEventListener('click',()=>manual.select());
}
