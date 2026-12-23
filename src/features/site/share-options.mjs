// Pure helpers mirror PYQ India's platform-specific suggestions without guessing installed apps.
export const apps = {
  whatsapp: {name:'WhatsApp',mark:'W',color:'#10744b',direct:true}, telegram:{name:'Telegram',mark:'T',color:'#096e9d',direct:true},
  email:{name:'Email',mark:'@',color:'#304aae',direct:true}, x:{name:'X',mark:'X',color:'#243349',direct:true},
  facebook:{name:'Facebook',mark:'f',color:'#185ac1',direct:true}, linkedin:{name:'LinkedIn',mark:'in',color:'#126083',direct:true}, reddit:{name:'Reddit',mark:'R',color:'#b93d12',direct:true},
  messages:{name:'Messages',mark:'M',color:'#157048'}, airdrop:{name:'AirDrop',mark:'A',color:'#096e9d',linkOnly:true},
  quickshare:{name:'Quick Share',mark:'Q',color:'#126083',linkOnly:true}, nearby:{name:'Nearby sharing',mark:'N',color:'#304aae',linkOnly:true},
  instagram:{name:'Instagram',mark:'I',color:'#a73576'}, signal:{name:'Signal',mark:'S',color:'#315bb6'}, discord:{name:'Discord',mark:'D',color:'#4d49a6'},
  slack:{name:'Slack',mark:'#',color:'#73496c'}, teams:{name:'Microsoft Teams',mark:'T',color:'#4d49a6'},
};
export const strings = {
  en: {share:'Share',title:'Share this page',close:'Close share options',device:'Device share',copy:'Copy link',message:'Copy message',suggested:'Suggested apps',more:'More apps',native:'Open native share menu',method:'Device menu',paste:'Copy to paste',helpNative:'Your device shows the installed apps it supports. If an app is missing, copy and paste the message there.',helpWeb:'No native share menu in this browser. Open a web composer or copy and paste the link/message.',copied:'Copied.',manual:'Copy the selected text manually.',choose:'Choose the app in your device’s share menu if available.',action:'Explore on PMD Converter',input:'Share text to copy manually'},
  hi: {share:'शेयर',title:'यह पेज शेयर करें',close:'शेयर विकल्प बंद करें',device:'डिवाइस शेयर',copy:'लिंक कॉपी करें',message:'संदेश कॉपी करें',suggested:'सुझाए गए ऐप',more:'और ऐप',native:'डिवाइस का शेयर मेनू खोलें',method:'डिवाइस मेनू',paste:'कॉपी करें',helpNative:'आपका डिवाइस उपलब्ध ऐप दिखाता है। ऐप न मिले तो संदेश कॉपी करके वहाँ पेस्ट करें।',helpWeb:'इस ब्राउज़र में डिवाइस शेयर मेनू नहीं है। वेब विकल्प खोलें या लिंक/संदेश कॉपी करें।',copied:'कॉपी हो गया।',manual:'चुना हुआ टेक्स्ट कॉपी करें।',choose:'डिवाइस शेयर मेनू में ऐप उपलब्ध हो तो चुनें।',action:'PMD Converter पर देखें',input:'कॉपी करने के लिए टेक्स्ट'},
  'hi-Latn': {share:'Share',title:'Yeh page share karein',close:'Share options band karein',device:'Device share',copy:'Link copy karein',message:'Message copy karein',suggested:'Suggested apps',more:'Aur apps',native:'Device share menu kholein',method:'Device menu',paste:'Copy to paste',helpNative:'Device supported installed apps dikhata hai. App na mile to message copy karke usme paste karein.',helpWeb:'Is browser mein native share menu nahi hai. Web composer kholein ya link/message copy karein.',copied:'Copy ho gaya.',manual:'Selected text manually copy karein.',choose:'Device share menu mein app dikhe to use chun lein.',action:'PMD Converter par dekhein',input:'Copy karne ke liye text'},
};
export function platformFor({userAgent='', platform='', userAgentData, maxTouchPoints=0}={}) {
  const ua = userAgent.toLowerCase(), os = (userAgentData?.platform || platform).toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || ((os.includes('mac') || ua.includes('macintosh')) && maxTouchPoints > 1)) return 'ios';
  if (os.includes('android') || ua.includes('android')) return 'android';
  if (os.includes('win') || ua.includes('windows')) return 'windows';
  if (os.includes('mac') || ua.includes('macintosh')) return 'mac';
  if (os.includes('linux') || ua.includes('linux') || ua.includes('cros')) return 'linux';
  return 'other';
}
export function shareGroups(platform) {
  const device = platform === 'ios' || platform === 'mac' ? ['messages','airdrop'] : platform === 'android' ? ['messages','quickshare'] : platform === 'windows' ? ['nearby'] : [];
  const recommended = platform === 'ios' || platform === 'mac' ? ['messages','whatsapp','telegram','email','airdrop'] : platform === 'android' ? ['whatsapp','messages','telegram','quickshare','email'] : platform === 'windows' ? ['whatsapp','email','teams','nearby','telegram'] : platform === 'linux' ? ['telegram','email','whatsapp','discord'] : ['whatsapp','telegram','email'];
  return {recommended, more:[...Object.keys(apps).filter(k=>!['messages','airdrop','quickshare','nearby'].includes(k)),...device].filter(k=>!recommended.includes(k))};
}
export function shareData(url, title, language='en') {
  try {
    const u = new URL(url);
    // Public canonical links only. Never include a private local server, params, hash, or document draft.
    if (u.origin !== 'https://pmdconverter.app' || u.username || u.password) return null;
    u.search=''; u.hash='';
    const clean = Array.from(String(title).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').replace(/\s*[|·–—-]\s*PMD Converter\s*$/i,'').trim()).slice(0,160).join('') || 'PMD Converter';
    const action = (strings[language] || strings.en).action;
    return {url:u.href,title:clean,action,text:clean+'\n'+action+'\n'+u.href};
  } catch {return null;}
}
export function composerUrl(app,{title,action,url,text}) {
  const params = (base,values) => {const target=new URL(base); for(const [k,v] of Object.entries(values))target.searchParams.set(k,v);return target.href;};
  if(app==='whatsapp')return params('https://wa.me/',{text:'*'+title.replace(/[*_~`]+/g,' ').trim()+'*\n'+action+'\n'+url});
  if(app==='telegram')return params('https://t.me/share/url',{url,text:title+'\n'+action});
  if(app==='email')return 'mailto:?subject='+encodeURIComponent(title+' | PMD Converter')+'&body='+encodeURIComponent(text.replace(/\n/g,'\r\n'));
  if(app==='x')return params('https://twitter.com/intent/tweet',{url,text:title+' | PMD Converter'});
  if(app==='facebook')return params('https://www.facebook.com/sharer/sharer.php',{u:url});
  if(app==='linkedin')return params('https://www.linkedin.com/sharing/share-offsite/',{url});
  if(app==='reddit')return params('https://www.reddit.com/submit',{url,title});
}
export function nativePayload(app,data) {return apps[app]?.linkOnly ? {url:data.url} : {title:data.title,text:data.title+'\n'+data.action,url:data.url};}
