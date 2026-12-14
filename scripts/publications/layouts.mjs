import {newsBriefs} from './content.mjs';
import {illustration} from './artwork.mjs';
const serif={family:'Times New Roman'},mono={family:'Courier New',bold:true};
const neat={single:true};
const stamps={bridge:'River crossing',plant:'Botanical study',flower:'Garden specimen',books:'Bound volumes',bread:'Scored sourdough',house:'Courtyard elevation',chip:'Integrated circuit',track:'Running lanes',film:'Cinema projector',record:'Turntable study',loom:'Warp and weft',sun:'Solar study',north:'Compass rose',print:'Studio press'};
function tools(s,p){
 const [ink,accent,paper,gold]=p;
 const art=(x,y,w,h,dark=false)=>s.materials.photograph ? s.image(s.materials.photograph,x,y,w,h) : illustration(s,s.space(x,y,w,h),p,dark);
 const label=(v,x,y,w,h=3,size=1.65,o={})=>s.text(v.toUpperCase(),x,y,w,h,size,{...mono,...neat,...o});
 const head=(v,x,y,w,h,size,o={})=>s.text(v,x,y,w,h,size,{...serif,leading:1.01,...o});
 const body=(v,x,y,w,h,size,o={})=>s.text(v,x,y,w,h,size,{leading:1.32,...o});
 const foot=(left,right)=>{s.rule(6,93,88,ink,.8);label(left,6,94.2,64,3,1.5);label(right,71,94.2,23,3,1.5,{align:'right'});};
 return {ink,accent,paper,gold,art,label,head,body,foot};
}
export function periodical(s,p,data,alt,n,category){
 const [title,,first,second]=data,[edition,,headline,deck,story,side,copy]=alt?second:first;
 const {ink,accent,paper,gold,art,label,head,body,foot}=tools(s,p),news=category==='newspaper';
 const by=['Tara Sen','Dev Malik','Mira Roy','Riya Patel','Kabir Shah'][n],fig=stamps[p[4]];
 s.page(news?'Front page':'Monthly letter');
 if(news){
   label(edition,5,2.7,46,2,1.45);label('Saturday, 12 June 2027',52,2.7,43,2,1.45,{align:'right'});
   s.rule(5,5.4,90,ink,1);head(title,5,6.1,90,8.5,10.3,{bold:true,align:alt?'left':'center',...neat});s.rule(5,15.1,90,ink,2.3);
   label('Vol. IV   /   No. '+(31+n),5,16,46,2.5,1.4);label('Independent edition     /     01',52,16,43,2.5,1.4,{align:'right'});
   if(!alt){
     head(headline,5,20,90,10.5,8.3,{...neat});body(deck,5,31,90,5,2.7,{...serif,italic:true});
     art(5,37,60,29);label('Fig. 1   /   '+fig,5,67,60,2.6,1.45);
     s.box(69,37,26,30,paper,'Desk notes');label('Field notes',71,40,22,3,1.6);head(side,71,46,22,6.8,3.5);body(copy,71,54,21,11.5,1.95);
     const [brief,report]=newsBriefs[n][0];
     label('Reported by '+by,5,71.5,90,2.4,1.45);s.rule(5,74,90,accent,1);
     body(story,5,76,45,15.5,1.9,{...serif});
     head(brief,54,76,41,4,2.85,{bold:true});
     body(report,54,81,41,10.8,1.72,{...serif});
   }else{
     const [brief,report]=newsBriefs[n][1];
     art(5,20,90,24,true);label('Plate 01   /   '+fig,5,45,90,2.5,1.45);head(headline,5,49,90,8.3,7.1,neat);
     body(deck,5,58.5,88,4.3,2.45,{...serif,italic:true});s.rule(5,64,90,accent,1.1);
     label('By '+by,5,66,54,2.5,1.5);body(story,5,70,54,10.5,1.91,{...serif});
     s.rule(5,81.2,54,ink,.65);head(brief,5,82.5,54,3.2,2.5,{bold:true});body(report,5,86.3,54,5.8,1.6,{...serif});
     s.box(63,66,32,26,paper,'Reader service');label('Reader service',65,68,28,2.6,1.5);head(side,65,73,28,5,3.1);body(copy,65,80,28,10.5,1.92);

   }
 }else{
   if(!alt){
     s.box(0,0,100,20,ink,'Nameplate');label('Monthly letter  /  June 2027',6,3.7,88,3,1.65,{color:gold});
     head(title,6,8,88,9.5,8.2,{color:'#ffffff',...neat});label(edition,6,23.5,88);
     head(headline,6,28,88,10,7.6,neat);body(deck,6,39,88,5.7,2.7,{...serif,italic:true});
     art(6,47,46,23.5);body(story,56,47,38,24,2.15);
     s.rule(6,74,88,ink);head(side,6,77,36,11,4.5);body(copy,46,77,48,13,2.3);
   }else{
     label('Bulletin   /   June 2027',6,4,88);head(title,6,9,88,8,7.2,neat);s.rule(6,19,88,ink,2);
     art(6,22,88,28,true);label(edition,6,52,88);head(headline,6,56,88,9,6.7,neat);
     body(deck,6,66,88,5.5,2.5,{...serif,italic:true});body(story,6,74,50,17,2.03);
     s.box(60,73,34,18,paper,'Diary panel');label(side,62,75,30,3,1.7);body(copy,62,79,30,11,1.95);
   }
 }
 foot(title,'Issue '+(31+n)+'   /   01');
}
export function card(s,p,d,alt,n){
 const [org,,person,role,address,site,line,promo,offer]=d,{ink,paper,gold,art,label,head,body}=tools(s,p);
 s.page('Front');
 if(!alt){
   if(n===0 || n===3){
     s.box(0,0,100,100,ink,'Brand field');art(62,0,38,60,true);
     label(line,6,8,54,10,2.85,{color:gold});
     head(org,6,40,88,25,n===3?8.3:8.7,{family:n===3?'Courier New':'Arial',bold:true,color:'#ffffff',...neat});
     s.rule(6,77,88,gold,.8);label(address,6,84,88,8,2.85,{color:'#ffffff'});
   }else if(n===1||n===4){
     s.box(0,0,100,100,paper,'Brand field');art(27,4,46,37);
     head(org,6,43,88,23,10,{align:'center',italic:n===1,...neat});
     body(line,6,70,88,12,3.15,{align:'center'});s.rule(39,89,22,ink,.65);
   }else{
     s.box(0,0,100,100,ink,'Brand field');art(0,0,43,100,true);
     label('Property advisory',47,12,49,8,2.8,{color:gold});head('Harbor\nRealty',47,30,48,43,9.6,{color:'#ffffff'});
     label(address,47,81,48,10,2.7,{color:'#ffffff'});
   }
 }else{
   art(0,0,42,100,true);s.box(42,0,58,100,paper);label(org,47,9,48,10,3);
   head(promo,47,28,47,42,7.4);s.rule(47,76,47,ink,.8);label('By appointment',47,83,47,9,2.9);
 }
 s.page('Back');
 if(!alt){
   label(org,6,8,87,8,2.85);s.rule(6,22,88,ink,.7);head(person,6,30,88,19,8,neat);
   body(role,6,52,88,10,3.35);label('Contact',6,72,22,8,2.8);body('hello@'+site+'.example\n'+address,32,70,62,24,3.25);
 }else{
   label(org,6,9,88,9,3);head(offer,6,26,88,28,6.4);s.rule(6,59,88,ink,.7);
   body(person+'  /  '+role,6,66,88,11,3.2);body('hello@'+site+'.example',6,80,88,11,3.6,{bold:true});
 }
}
export function badge(s,p,d,alt){
 const [title,,org,person,role,kind,id,valid,pass,access]=d,{ink,accent,paper,gold,label,head,body}=tools(s,p);
 const initials=person.split(' ').map(t=>t[0]).join('');
 s.page('Credential');s.box(0,0,100,100,alt?ink:paper,'Card stock');
 if(!alt){
   s.box(0,0,100,22,ink);label(org,5.5,6.5,89,11,3.1,{color:'#ffffff'});
   // A lettered identity tile also works for members who have no portrait.
   if(title==='Campus Student ID' || title==='Creative Team ID') {
     s.image(title==='Campus Student ID'?'student':'staff',5.5,29,28,47);
   }else{
     s.box(5.5,30,28,44,accent,'Initials tile');head(initials,7,38,25,29,10.8,{color:'#ffffff',align:'center',...neat});
   }
   label(kind,38,30,57,9,3.1);head(person,38,42,57,17,6.8,neat);body(role,38,62,57,12,3.3);
   s.rule(5.5,80,89,ink,.7);label(id,5.5,85,33,9,2.9);label(valid,39,85,55.5,9,2.85,{align:'right'});
 }else{
   label(org,6,8,88,9,3.05,{color:gold});head(pass,6,23,88,24,8.5,{color:'#ffffff',...neat});
   s.rule(6,52,88,gold,1);body(person,6,60,60,15,5.4,{bold:true,color:'#ffffff'});body(access,6,77,64,13,3.2,{color:'#ffffff'});
   label(id,69,66,25,10,3.1,{align:'right',color:gold});label(valid,60,83,34,10,2.6,{align:'right',color:'#ffffff'});
 }
}
export function brochure(s,p,d,alt){
 const [title,,site,main,sub,guide,,campaign,,h2,s2,practical,sections]=d,{ink,accent,paper,gold,art,label,head,body}=tools(s,p);
 const h=alt?h2:main,deck=alt?s2:sub;
 // A4 roll fold: 97/100/100 mm outside; the inside mirrors the narrow flap.
 const flap=97/297*100, panel=100/297*100;
 s.page('Outside / flap · back · cover');
 s.box(0,0,flap,100,paper);s.box(flap+panel,0,panel,100,alt?paper:ink);
 label('Visitor notes',2.4,7,28,4,1.5);head('Before you begin',2.4,17,28,15,4.0);body(practical,2.4,39,28,37,1.85);
 s.rule(2.4,85,28,ink);label('01   /   Information',2.4,89,28,5,1.35);
 label(title,35.8,7,28,4,1.5);head(alt?'Get in touch':'Plan ahead',35.8,17,28,16,4.1);
 body('For times, availability and group enquiries, contact the '+title+' team.',35.8,39,28,25,1.85);
 s.rule(35.8,72,28,accent);body('hello@'+site+'.example',35.8,76,28,9,1.7,{bold:true});label(alt?campaign:guide,35.8,89,28,5,1.35);
 const fg=alt?ink:'#ffffff';label(alt?campaign:guide,69,7,28,5,1.45,{color:alt?ink:gold});
 if(alt){art(68.8,16,28.7,30,true);head(h,69,50,28,24,4.3,{color:fg});body(deck,69,77,28,16,1.77,{color:fg});}
 else{head(h,69,17,28,23,4.6,{color:fg});art(68.8,45,28.7,26);body(deck,69,78,28,15,1.77,{color:fg});}
 s.page('Inside / three-panel spread');
 for(let j=0;j<3;j++){
   const x=j*panel;if(j===1)s.box(x,0,panel,100,paper);
   label(title,x+2.4,6,28.4,4,1.5);s.rule(x+2.4,13,28.5,accent);
   head('0'+(j+1),x+2.4,18,28,16,7.2,{color:accent,italic:true});head(sections[j][0],x+2.4,39,28.3,14,3.65);
   body(sections[j][1],x+2.4,56,28.2,27,1.86);s.rule(x+2.4,86,28.5,ink);label(sections[j][2],x+2.4,89,28.4,5,1.4);
 }
}
export function event(s,p,d,alt,n,category){
 const [publication,,first,second]=d,[edition,,headline,deck,date,time,venue,note]=alt?second:first;
 const identity=publication==='Summer Market' && alt ? [...p.slice(0,4),'lamp'] : p;
 const {ink,accent,paper,gold,art,label,head,body}=tools(s,identity),poster=category==='poster';
 s.page(poster?'Event poster':'Programme flyer');
 if(poster){
   const fg=alt?ink:'#fffaf0',stock=alt?paper:ink;
   s.box(0,0,100,100,stock,'Poster field');
   label(edition,6,4,54,3.3,1.95,{color:alt?ink:gold});
   label(publication,57,4,37,3.3,1.9,{color:fg,align:'right'});
   const lines=headline.includes(' ')?headline.split(/ (?=[^ ]+$)/):[headline];
   const display=lines.join('\n'), family=['Times New Roman','Arial','Courier New','Times New Roman','Arial'][n];
   head(n===1||n===2||n===4?display.toUpperCase():display,6,10,89,27,16.7,{family,bold:n!==3,italic:n===3,color:fg,leading:1.01,...neat});
   art(6,40,88,31,alt);
   body(deck,6,73,88,6,2.95,{...serif,italic:true,color:fg});
   s.rule(6,81,88,fg,1.1);label(date,6,83,57,4,3.1,{color:fg});
   label(time,63,83.3,31,4,2.15,{color:fg,align:'right'});
   body(venue,6,89,88,3.7,2.6,{bold:true,color:fg});body(note,6,94,88,4,1.95,{color:fg});
   return;
 }
 const dark=poster && (n+Number(alt))%2===0,fg=dark?'#ffffff':ink,stock=dark?ink:'#fffaf0';
 const tx={color:fg},marker=dark?gold:accent;
 s.box(0,0,100,100,stock,'Paper colour');
 label(publication,6,4,63,3.8,1.9,tx);label(edition,61,4,33,3.8,1.8,{...tx,align:'right'});
 s.rule(6,9,88,fg,1);
 // The image-first bill, type-led broadside and inset announcement have different reading orders.
 if((n+Number(alt))%3===0){
   art(6,12,88,32,!dark);head(headline,6,47,88,15,poster?10.8:9.8,{...tx,...neat,bold:true});
   body(deck,6,63,88,8,3.15,{...serif,...tx,italic:true});
 }else if((n+Number(alt))%3===1){
   head(headline,6,12.5,88,14,10.5,{...tx,...neat});body(deck,6,28.5,88,8,3.25,{...tx,...serif});
   art(6,39,88,31,!dark);
 }else{
   head(headline,6,12,88,18,10.8,{...tx,bold:true,...neat});art(6,34,58,35.5,!dark);
   label('Programme',68,35,26,3.7,1.8,{color:marker});body(deck,68,41,26,26,3.2,{...tx,...serif});
 }
 s.rule(6,74,88,fg,1);
 label(date,6,77,55,5,poster?3.55:3.1,tx);label(time,61,77.5,33,4.3,2.25,{...tx,align:'right'});
 head(venue,6,84,88,5.5,3.7,{...tx,...neat});body(note,6,91,88,6,2.05,tx);
}
export function certificate(s,p,d,alt,n){
 const [title,,org,person,first,,reasonA,second,,reasonB,signer,role]=d,{ink,accent,paper,gold,art,label,head,body}=tools(s,p);
 const recipient=alt?'Leela Mehta':person,reason=alt?reasonB:reasonA;
 s.page('Award');
 if(!alt) s.image('paper',0,0,100,100);
 else s.box(0,0,100,100,'#fffaf0','Certificate stock');
 // A pale engraved rosette sits behind the citation; each line stays editable.
 const mark=s.space(alt?57:50,53,0,0), radius=s.space(11,0,0,0)[0];
 for(let k=0;k<36;k++){
   const a=k*Math.PI/18,b=a+Math.PI*0.78;
   s.segment(mark[0]+Math.cos(a)*radius,mark[1]+Math.sin(a)*radius,
     mark[0]+Math.cos(b)*radius,mark[1]+Math.sin(b)*radius,'#e2daca',0.55,'Watermark / engraved rosette');
 }
 if(!alt){
   s.frame(2.5,3.4,95,93.2,ink,1);s.frame(3.1,4.3,93.8,91.4,accent,.48);
   label(org,10,10,80,5,1.75,{align:'center'});head(title,7,23,86,15,6.4,{align:'center',...neat});
   label('Presented to',15,43,70,4,1.45,{align:'center'});
   head(recipient,12,49,76,13,6.1,{align:'center',italic:true,...neat});body(reason,19,65,62,10,1.92,{...serif,align:'center'});
   s.rule(11,82,26,ink,.7);s.rule(63,82,26,ink,.7);label('12 June 2027',11,84,26,5,1.45);label(signer,63,84,26,5,1.45,{align:'right'});
   body('Date of issue',11,90,26,4,1.35);body(role,63,90,26,4,1.35,{align:'right'});
   const cx=50,cy=84;for(const k of [9,7.7,6.4]){const [x,y,w,h]=s.space(cx-k/2,cy-k*.71,k,k*1.42);s.outline(x,y,w,h,accent,.6,'Award seal','ellipse');}
   label('27',46.5,81.5,7,5,1.8,{align:'center'});
 }else{
   s.box(0,0,23,100,ink,'Citation band');art(2,28,19,33,true);label('Award series',2,8,19,5,1.25,{color:gold,align:'center'});label('No. 27 / 0'+(n+1),2,85,19,5,1.3,{color:gold,align:'center'});
   label(org,28,9,65,5,1.55);s.rule(28,16,64,accent);head(title,28,23,65,13,5.6,neat);
   label(alt?second:first,28,41,64,5,1.5);head(recipient,28,49,64,13,5.6,{italic:true,...neat});
   body(reason,28,64,64,12,1.95,{...serif});s.rule(28,83,64,ink);label('12 June 2027',28,86,24,5,1.45);label(signer+' / '+role,53,86,39,5,1.35,{align:'right'});
 }
}
export function invitation(s,p,d,alt){
 const [title,,first,second]=d,[edition,,headline,deck,date,time,venue,rsvp,site]=alt?second:first;
 const {ink,accent,paper,gold,art,label,head,body}=tools(s,p);
 s.page('Invitation');
 const floral=title==='Garden Wedding'&&!alt;
 if(floral) s.image('wedding',0,0,100,100);
 else s.box(0,0,100,100,alt?ink:'#fffbf3','Invitation stock');
 const fg=alt?'#ffffff':ink,center={color:fg,align:'center'};
 if(!alt){
   s.frame(3.5,2.5,93,95,accent,.77);label(edition,8,7,84,4,2.5,center);
   if(floral){
     head('A  &  K',20,21,60,12,6.8,{...center,italic:true});s.rule(43,35,14,accent,.7);
   }else art(24,14,52,23);
   head(headline,8,41,84,12,8.7,{...center,...neat,italic:true});
   body(deck,13,56,74,10,3.2,{...serif,...center});
 }else{
   art(0,0,100,27,true);s.rule(8,29,84,gold,.8);label(edition,8,33,84,4,2.55,{color:gold,align:'center'});
   head(headline,8,41,84,13,8.6,{...center,...neat});body(deck,12,56,76,10,3.2,{...serif,...center});
 }
 head(date,8,69,84,6,4.6,center);label(time,8,76,84,4,2.45,center);body(venue,8,81,84,5,3.0,center);
 s.rule(33,88,34,alt?gold:accent,.7);body(rsvp+'\n'+site+'@invite.example',9,90,82,6.5,2.45,center);
}
export function letter(s,p,d,alt){
 const [title,,org,specialty,site,address,person,role,edition,,subject,recipient,p1,p2,occasion,,subject2,p3,p4]=d;
 const {ink,accent,paper,gold,art,label,head,body}=tools(s,p);s.page('Correspondence');
 if(!alt){
   art(7,5,14,10);head(org,24,5.8,68,6,5.1,neat);label(specialty,24,12,68,3.5,1.5);s.rule(7,18,86,ink,1.2);
 }else{
   s.box(0,0,100,17,ink,'Masthead');head(org,8,5,84,6.5,5.3,{color:'#ffffff',...neat});label(specialty,8,12,84,3,1.55,{color:gold});
 }
 label('12 June 2027',8,23,55,3.5,1.65);label('Ref.  '+site.toUpperCase()+' / 127',53,23,39,3.5,1.6,{align:'right'});
 head(alt?subject2:subject,8,32,84,7.6,4.3,neat);body('Dear '+recipient+',',8,43,84,5,2.05);
 body((alt?p3:p1)+'\n\n'+(alt?p4:p2),8,50,79,24,2.08,{...serif,leading:1.42,name:'Letter body'});
 body('Kind regards,',8,76,84,4,2.05);head(person,8,82,84,4.7,2.75,{italic:true});body(role,8,87,84,3,1.7);
 s.rule(8,92,84,accent);label(address,8,94,48,3,1.4);label('hello@'+site+'.example',57,94,35,3,1.4,{align:'right'});
}
