import { PDFDocument, StandardFonts } from 'pdf-lib';
import { imageNames } from './materials.mjs';
import { wrapText } from '../../src/features/studio/renderer.js';
const pdf = await PDFDocument.create();
const fonts = {};
for (const family of ['Arial','Times New Roman','Courier New']) {
  const prefix = {'Arial':'Helvetica','Times New Roman':'TimesRoman','Courier New':'Courier'}[family];
  for (const bold of [false,true]) for(const italic of [false,true]) {
    const style = (bold?'Bold':'')+(italic?(family==='Times New Roman'?'Italic':'Oblique'):'');
    fonts[[family,bold,italic]] = await pdf.embedFont(StandardFonts[prefix+style]);
  }
}
export function sheet(doc, palette, materials) {
  const W=doc.item.width,H=doc.item.height;
  let pg, seq=0;
  const page=name=>{pg={id:doc.id+'-p'+(doc.pages.length+1),name,layers:[]};doc.pages.push(pg);};
  function add(type,name,x,y,width,height,details,rotation=0){
    pg.layers.push({id:doc.id+'-l'+(++seq),type,name:name.slice(0,97),x,y,width,height,rotation,opacity:1,...details});
  }
  function shape(kind,x,y,w,h,fill,name,angle=0,strokeWidth=0,stroke=fill,filled=true){
    add('shape',name,x,y,w,h,{shape:kind,fill,stroke,strokeWidth,strokeDash:'solid',fillEnabled:filled},angle);
  }
  const rect=(x,y,w,h,f,n)=>shape('rect',x,y,w,h,f,n);
  const ellipse=(x,y,w,h,f,n,a=0)=>shape('ellipse',x,y,w,h,f,n,a);
  const outline=(x,y,w,h,f,t,n,kind='rect')=>shape(kind,x,y,w,h,f,n,0,t,f,false);
  function segment(x,y,xx,yy,f,t,n){const w=Math.hypot(xx-x,yy-y);shape('rect',(x+xx-w)/2,(y+yy-t)/2,w,t,f,n,Math.atan2(yy-y,xx-x)*180/Math.PI);}
  function text(value,x,y,w,h,size,o={}){
    const requested=o.family||'Arial';
    const family=requested==='Times New Roman'?materials.heading:requested==='Arial'?materials.body:requested;
    const bold=!!o.bold,italic=!!o.italic,leading=o.leading||1.18;
    const font=fonts[[requested,bold,italic]], width=w*W/100,height=h*H/100;
    let fs=size*W/100;
    const measure=(v)=>font.widthOfTextAtSize(v,fs)*(family===requested?1.035:1.2);
    // Reserve room for browser font metrics and a full descender on the last line.
    while(fs>1.4){
      const lines=o.single?value.split('\n'):wrapText({measureText:s=>({width:measure(s)})},value,width);
      if(Math.max(...lines.map(measure))<=width && (1.17+(lines.length-1)*leading)*fs<=height)break;
      fs*=.975;
    }
    add('text',o.name||value.split('\n')[0],x*W/100,y*H/100,width,height,{text:value,fontFamily:family,fontSize:Math.round(fs*100)/100,bold,italic,align:o.align||'left',fill:o.color||palette[0],lineHeight:leading});
  }
  const box=(x,y,w,h,f,n='Colour field')=>rect(x*W/100,y*H/100,w*W/100,h*H/100,f,n);
  const frame=(x,y,w,h,f,t=1)=>outline(x*W/100,y*H/100,w*W/100,h*H/100,f,t,'Keyline');
  const rule=(x,y,w,f=palette[0],t=.75)=>rect(x*W/100,y*H/100,w*W/100,t,f,'Horizontal rule');
  const space=(x,y,w,h)=>[x*W/100,y*H/100,w*W/100,h*H/100];
  function image(key,x,y,w,h) {
    doc.assets[key]={kind:'image',type:'image/jpeg',name:imageNames[key]+'.jpg'};
    add('image',imageNames[key],...space(x,y,w,h),{assetId:key,crop:{x:0,y:0,width:1,height:1}});
  }
  return {image,materials,page,rect,ellipse,segment,outline,text,box,rule,frame,space};
}
