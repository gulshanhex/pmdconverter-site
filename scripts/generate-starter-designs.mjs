import { mkdir, writeFile } from 'node:fs/promises';
import { CATEGORIES, pageSize } from '../src/features/studio/model.js';
import { validateDesign, searchWords } from '../src/features/studio/catalog.js';
import { identities, periodicals, cards, badges, brochures, events, awards, invites, letters } from './publications/content.mjs';
import { materials } from './publications/materials.mjs';
import { sheet } from './publications/sheet.mjs';
import * as layout from './publications/layouts.mjs';
const output=new URL('../public/assets/designs/',import.meta.url);
const preset={slug:'a4-portrait',w:11906,h:16838};
const catalog={
 newspaper:[periodicals.newspaper,[279.4,431.8],layout.periodical],
 'visiting-card':[cards,[85,55],layout.card],
 'id-card':[badges,[85.6,54],layout.badge],
 brochure:[brochures,[297,210],layout.brochure],
 flyer:[events.flyer,[148,210],layout.event],
 poster:[events.poster,[297,420],layout.event],
 certificate:[awards,[297,210],layout.certificate],
 invitation:[invites,[127,177.8],layout.invitation],
 letterhead:[letters,[210,297],layout.letter],
 newsletter:[periodicals.newsletter,[210,297],layout.periodical],
};
function editionInfo(category,row,alternate){
 const k=Number(alternate);
 switch(category){
 case 'visiting-card':return alternate?['Promotional card','Advertising']:['Identity card','Professional'];
 case 'id-card':return alternate?[row[8],row[10]]:[row[5]+' ID',row[10]];
 case 'brochure':return row.slice(5+2*k,7+2*k);
 case 'certificate':return row.slice(4+3*k,6+3*k);
 case 'letterhead':return row.slice(alternate?14:8,alternate?16:10);
 default:return row[2+k].slice(0,2);
 }
}
await mkdir(new URL('editions/',output),{recursive:true});
const designs=[];
for(const [category] of CATEGORIES){
 const [rows,size,compose]=catalog[category];
 for(const [n,row] of rows.entries()){
   const id=category+'-'+String(n+1).padStart(2,'0');
   const pair=[];
   for(const alternate of [false,true]){
     const [label,purpose]=editionInfo(category,row,alternate),key=id+(alternate?'-alternate':'');
     const item=pageSize(...size);
     const doc={format:'pmd-studio-project',schemaVersion:2,id:'design-'+key,revision:0,lastSaved:null,title:row[0]+(alternate?' — '+label:''),templateId:preset.slug,sheet:{width:preset.w/20,height:preset.h/20},item,category,pages:[],activePageId:'',assets:{}};
     const palette=identities[row[1]];
     compose(sheet(doc,palette,materials(category,n,alternate)),palette,row,alternate,n,category);
     doc.activePageId=doc.pages[0].id;
     const design={format:'pmd-studio-design',version:1,id:key,category,compatibleTemplates:[preset.slug],compatibleItemSizes:[item],sideCount:doc.pages.length,thumbnail:'/media/designs/'+key+'.png',status:'published',document:doc,assets:{},label,purpose};
     const copy = doc.pages.flatMap(page => page.layers.filter(layer => layer.type === "text").map(layer => layer.text)).join(" ");
     design.keywords = [...new Set(searchWords(copy))].join(" ");
     validateDesign(design,[preset]);pair.push(design);
   }
   const [primary,alternate]=pair;
   primary.alternate={id:alternate.id,label:alternate.label,purpose:alternate.purpose,thumbnail:alternate.thumbnail,keywords:alternate.keywords};
   designs.push(primary);
   await writeFile(new URL('editions/'+alternate.id+'.json',output),JSON.stringify(alternate)+'\n');
 }
}
await writeFile(new URL('catalog.json',output),JSON.stringify({version:1,designs})+'\n');
console.log('Wrote 50 publication families and 100 editions.');
