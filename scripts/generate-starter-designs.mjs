/** Original, editable geometric print layouts. No external artwork or fonts. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { TEMPLATE_DEFINITIONS } from 'pmd-converter/template-slugs';
import { CATEGORIES, validateProject } from '../src/features/studio/model.js';
import { validateDesign } from '../src/features/studio/catalog.js';
const root = new URL('../', import.meta.url);
const sizes = JSON.parse(await readFile(new URL('public/assets/templates/blank-sizes.json', root)));
const byFile = new Map(Object.entries(sizes).map(([dimensions, file]) => [file, dimensions.split(',').map(Number)]));
const presets = TEMPLATE_DEFINITIONS.map(p => ({...p, w:byFile.get(p.file)[0], h:byFile.get(p.file)[1]}));
const themes = [
  {ink:'#183c42', accent:'#207a68', pale:'#e8f2ed', warm:'#e2af60'},
  {ink:'#253757', accent:'#4264b2', pale:'#edf0fa', warm:'#d8a550'},
  {ink:'#512e36', accent:'#a34959', pale:'#f8edef', warm:'#bb8e4c'},
  {ink:'#453c29', accent:'#83703e', pale:'#f3f0e4', warm:'#a35b35'},
  {ink:'#37334e', accent:'#7761a3', pale:'#f0edf7', warm:'#d18465'},
];
const titles = {
  newspaper:['Civic Chronicle','Campus Dispatch','Weekend Gazette','Sports Weekly','Arts Journal'],
  'visiting-card':['North Design Studio','Meadow Wellness','Harbor Realty','Codecraft Studio','Grove Bakery'],
  'id-card':['Campus Student ID','Conference Delegate','Creative Team ID','Library Member','Event Volunteer'],
  brochure:['City Explorer','Bright Learning','Evergreen Retreat','Community Care','Atelier Services'],
  flyer:['Makers Workshop','Summer Market','Coding Club','Wellness Morning','Open House'],
  poster:['Night of Jazz','Earth Day','Book Fair','Art Exhibition','Film Festival'],
  certificate:['Certificate of Achievement','Certificate of Participation','Certificate of Appreciation','Award of Excellence','Certificate of Completion'],
  invitation:['Garden Wedding','Birthday Celebration','Annual Dinner','New Studio Opening','Graduation Gathering'],
  letterhead:['North Studio Letterhead','Meadow Clinic Letterhead','Harbor Legal Letterhead','Atelier Works Letterhead','Civic Trust Letterhead'],
  newsletter:['Community Notes','Campus Connections','Business Brief','Garden Journal','Creative Dispatch'],
};
let counter = 0;
function make(category,n) {
 const id=`${category}-${String(n+1).padStart(2,'0')}`, t=themes[n], title=titles[category][n];
 const preset=presets.find(p=>p.slug==='a4-portrait');
 const item=category==='visiting-card'?{width:85/25.4*72,height:55/25.4*72}:category==='id-card'?{width:85.6/25.4*72,height:54/25.4*72}:['brochure','certificate','invitation'].includes(category)?{width:preset.h/20,height:preset.w/20}:{width:preset.w/20,height:preset.h/20};
 const doc={format:'pmd-studio-project',schemaVersion:2,id:`design-${id}`,revision:0,lastSaved:null,title,templateId:preset.slug,sheet:{width:preset.w/20,height:preset.h/20},item,category,pages:[],activePageId:'',assets:{}};
 let page;
 const newPage=(name='Page 1')=>{page={id:`${id}-page-${doc.pages.length+1}`,name,layers:[]};doc.pages.push(page);};
 const base=(type,name,x,y,w,h)=>({id:`${id}-layer-${++counter}`,type,name,x:x*item.width/100,y:y*item.height/100,width:w*item.width/100,height:h*item.height/100,rotation:0,opacity:1});
 const shape=(x,y,w,h,fill=t.accent,kind='rect',stroke=fill,border=0)=>page.layers.push({...base('shape',kind==='ellipse'?'Circle':'Color block',x,y,w,h),shape:kind,fill,stroke,strokeWidth:border,strokeDash:'solid',fillEnabled:true});
 const line=(x,y,w,color=t.accent,thickness=1)=>{page.layers.push({...base('shape','Rule',x,y,w,0.5),shape:'line',fill:color,stroke:color,strokeWidth:thickness,strokeDash:'solid',fillEnabled:false});};
 const text=(value,x,y,w,h,size=2.2,opts={})=>page.layers.push({...base('text',opts.name||value.replace(/\n/g,' ').slice(0,70),x,y,w,h),text:value,fontFamily:opts.serif?'Georgia':'Arial',fontSize:size*item.width/100,bold:Boolean(opts.bold),italic:Boolean(opts.italic),align:opts.align||'left',fill:opts.color||t.ink,lineHeight:1.25});
 const art=(x,y,w,h,style=n)=>{shape(x,y,w,h,t.pale); if(style%2===0){shape(x+w*.12,y+h*.15,w*.42,h*.5,t.accent,'ellipse');shape(x+w*.46,y+h*.42,w*.4,h*.43,t.warm);shape(x+w*.2,y+h*.7,w*.16,h*.13,t.ink);}else{shape(x+w*.08,y+h*.14,w*.36,h*.72,t.accent);shape(x+w*.49,y+h*.14,w*.42,h*.32,t.warm,'ellipse');shape(x+w*.49,y+h*.52,w*.42,h*.34,t.ink);} };
 const footer=(value='YOUR ORGANIZATION  /  EXAMPLE.COM',y=94)=>{line(7,y-2,86);text(value,7,y,86,3,1.35);};
 const body='Share the details that matter to your readers. Replace this sample copy with your story, useful background and a clear next step.';
 newPage(category==='visiting-card'?'Front':'Page 1');
 if(category==='newspaper') {
  text('LOCAL STORIES • INDEPENDENT VOICES',7,4,86,3,1.6,{align:'center'});
  text(title.toUpperCase(),7,8,86,8,n===2?5.7:5.2,{serif:true,bold:true,align:n%2?'left':'center'});line(7,18,86,t.ink,2);
  text(`VOLUME 01  /  ISSUE 0${n+1}`,7,19.5,43,3,1.4);text('SATURDAY, 12 JUNE 2027',50,19.5,43,3,1.4,{align:'right'});
  text(['A brighter chapter\nfor our community','Ideas that bring\npeople together','A weekend worth\nlooking forward to','The next generation\ntakes the field','A city alive\nwith creativity'][n],7,25,86,16,5.3,{serif:true,bold:true});
  art(n%2?52:7,43,41,23);text('THE PEOPLE BEHIND THE STORY',n%2?7:52,44,40,6,2.2,{bold:true});text(body,n%2?7:52,52,40,13,2);
  for(let c=0;c<3;c++){const x=7+c*29.5;line(x,71,27);text(['IN THE NEIGHBORHOOD','WHAT COMES NEXT','DATES FOR YOUR DIARY'][c],x,73,26,5,1.7,{bold:true});text(body,x,80,26,12,1.7);}
  footer('COMMUNITY EDITION  /  YOUR PUBLICATION  /  PAGE 01');
 } else if(category==='visiting-card') {
  if(n%2===0){shape(0,0,30,100,t.ink);shape(7,14,16,25,t.warm,'ellipse');text(title,37,14,56,27,6,{bold:true});line(37,46,54);text(['ALEX MORGAN','DR. JAMIE LEE','SAM RIVERA','RILEY TAYLOR','CASEY PARK'][n],37,54,56,12,3.2,{bold:true});text(['Designer & founder','Wellness practitioner','Property advisor','Software consultant','Baker & owner'][n],37,66,56,9,2.8);text('hello@example.com\n+91 90000 00000',37,80,56,16,2.7);}else{shape(0,0,100,6,t.accent);text(title,8,14,84,25,6.2,{bold:true});line(8,48,84);text('ALEX MORGAN',8,58,84,10,3.5,{bold:true});text('Founder  /  hello@example.com\n+91 90000 00000  /  example.com',8,73,84,18,2.9);}
  newPage('Back');shape(0,0,100,100,t.ink);shape(n%2?72:8,12,18,28,t.warm,'ellipse');text(['Thoughtful design.\nLasting impressions.','Space to breathe.\nRoom to thrive.','Find your next\nplace to call home.','Good ideas.\nBeautifully built.','Made with care.\nShared with joy.'][n],8,46,84,32,5.2,{bold:true,color:'#ffffff'});text('EXAMPLE.COM',8,86,84,7,2.8,{color:'#ffffff'});
 } else if(category==='id-card') {
  shape(0,0,100,22,t.ink);text(['NORTH CAMPUS','IDEAS CONFERENCE','ATELIER COLLECTIVE','CIVIC LIBRARY','COMMUNITY FESTIVAL'][n],6,7,88,11,3.8,{bold:true,color:'#ffffff'});
  const right=n%2===1;art(right?65:6,30,28,48,n);text('ALEX MORGAN',right?6:40,32,54,14,5,{bold:true});text(['STUDENT','DELEGATE','DESIGNER','MEMBER','VOLUNTEER'][n],right?6:40,49,54,10,3,{color:t.accent,bold:true});text('ID  2027-001\nVALID THROUGH  JUN 2028',right?6:40,65,54,16,2.5);shape(0,91,100,9,t.pale);text('YOUR ORGANIZATION  •  AUTHORIZED ID',6,93,88,5,1.9);
 } else if(category==='brochure') {
  const sections=[['EXPLORE THE CITY','OUR APPROACH','PLAN YOUR VISIT'],['LEARN SOMETHING NEW','COURSES FOR EVERYONE','START YOUR JOURNEY'],['RETURN TO NATURE','REST. EXPLORE. RECONNECT.','MAKE TIME FOR YOURSELF'],['CARE CLOSE TO HOME','HERE FOR YOUR COMMUNITY','CONNECT WITH OUR TEAM'],['IDEAS INTO REALITY','SERVICES WITH PURPOSE','LET’S WORK TOGETHER']][n];
  for(let c=0;c<3;c++){const x=c*100/3; if(c===2)shape(x,0,100/3,100,t.pale);text(c===2?title.toUpperCase():sections[c],x+3,7,27.3,16,c===2?3.2:2.6,{bold:true});art(x+3,28,27.3,27,(n+c)%5);text(c===2?'A fresh perspective starts here.':body,x+3,61,27.3,22,1.7);text(c===2?'EXAMPLE.COM\n+91 90000 00000':'YOUR NEXT STEP\nFind more at example.com',x+3,88,27.3,8,1.5,{bold:true});}
  newPage('Inside');for(let c=0;c<3;c++){const x=c*100/3;text(`0${c+1}`,x+3,6,27.3,11,5,{bold:true,color:t.accent});text(['DISCOVER','EXPERIENCE','CONNECT'][c],x+3,22,27.3,9,2.5,{bold:true});line(x+3,35,27.3);text(body+'\n\nAdd your opening hours, offerings or practical information in this editable panel.',x+3,41,27.3,36,1.8);shape(x+3,82,27.3,11,t.pale);text(['Thoughtful choices','A personal approach','Here to help'][c],x+5,86,23,6,1.6,{bold:true});}
 } else if(category==='flyer') {
  const sub=['MAKE SOMETHING\nWORTH KEEPING','A DAY OF LOCAL\nFINDS & GOOD FOOD','BUILD YOUR\nNEXT BIG IDEA','TAKE A MOMENT\nFOR YOURSELF','COME IN.\nLOOK AROUND.'][n];
  if(n%2){shape(0,0,100,7,t.accent);art(54,15,39,41,n);text(title.toUpperCase(),7,14,42,8,2.6,{bold:true});text(sub,7,27,45,26,5.1,{bold:true});}else{shape(0,0,100,44,t.pale);text(title.toUpperCase(),7,7,86,5,2.2,{bold:true});text(sub,7,17,86,24,6.8,{bold:true});art(57,48,36,22,n);}
  text('SATURDAY  /  12 JUNE 2027',7,61,86,5,2.4,{bold:true,color:t.accent});text('10:00 AM – 2:00 PM\nCommunity Hall, Your City',7,69,86,9,2.5);text('Everyone is welcome. Bring your curiosity and a friend.\nReplace these details with your event information.',7,81,86,9,2);footer('RESERVE YOUR PLACE  /  EXAMPLE.COM');
 } else if(category==='poster') {
  shape(0,0,100,100,n===1?t.pale:t.ink);const fg=n===1?t.ink:'#ffffff';art(n%2?52:7,8,41,28,n);
  text(['LIVE MUSIC / ONE NIGHT ONLY','SMALL ACTIONS. SHARED FUTURE.','BOOKS. IDEAS. CONVERSATIONS.','NEW WORK. FRESH PERSPECTIVES.','STORIES WORTH SHARING.'][n],7,41,86,5,1.85,{color:n===1?t.accent:t.warm,bold:true});
  text(title.toUpperCase().replace(' ','\n'),7,49,86,24,8.2,{bold:true,color:fg});line(7,78,86,n===1?t.ink:'#ffffff');text('12 JUNE 2027  /  6:00 PM',7,82,86,5,2.8,{bold:true,color:fg});text('THE COMMUNITY HALL  •  YOUR CITY\nTickets & details: example.com',7,90,86,7,1.9,{color:fg});
 } else if(category==='certificate') {
  shape(3,4,94,92,t.pale);shape(4,5.5,92,89,'#ffffff');if(n%2===0){shape(6,8,2,84,t.accent);shape(92,8,2,84,t.accent);}else{line(8,12,84,t.accent,2);line(8,88,84,t.accent,2);}
  text('YOUR ORGANIZATION',12,14,76,5,1.8,{align:'center',bold:true,color:t.accent});text(title,12,26,76,11,4.8,{align:'center',serif:true});text('THIS IS PROUDLY PRESENTED TO',12,43,76,5,1.65,{align:'center'});text('Alex Morgan',12,52,76,12,5.5,{align:'center',serif:true,italic:true});line(24,65,52);text(['In recognition of outstanding dedication and achievement.','For active participation and a spirit of collaboration.','With gratitude for your valuable contribution to our community.','For exceptional work, commitment and creative thinking.','For successfully completing the learning program.'][n],16,69,68,10,1.8,{align:'center'});text('12 JUNE 2027\nDate of issue',14,83,30,9,1.5,{align:'center'});text('JAMIE LEE\nProgram Director',56,83,30,9,1.5,{align:'center'});
 } else if(category==='invitation') {
  shape(0,0,100,100,t.pale);if(n%2===0){for(let k=0;k<4;k++){shape(3+k*3,8+k*6,7,10,k%2?t.warm:t.accent,'ellipse');shape(88-k*3,72-k*6,7,10,k%2?t.accent:t.warm,'ellipse');}}else{shape(0,0,18,100,t.ink);shape(82,0,18,100,t.ink);}
  text('YOU ARE WARMLY INVITED',20,13,60,5,1.7,{align:'center',bold:true,color:t.accent});text(title,20,29,60,19,5.2,{align:'center',serif:true});text(['Together with their families\nAlex & Jamie','Celebrate with Alex\nA day for good company','An evening with our community\nFood, conversation & celebration','Join us for a fresh beginning\nMeet the team. Explore the space.','Celebrate a milestone\nCheers to the next chapter.'][n],22,51,56,14,2,{align:'center'});line(35,70,30);text('SATURDAY  /  12 JUNE 2027  /  6 PM\nThe Garden Hall, Your City',22,75,56,10,1.8,{align:'center',bold:true});text('PLEASE RSVP  •  HELLO@EXAMPLE.COM',22,91,56,4,1.4,{align:'center'});
 } else if(category==='letterhead') {
  const org=title.replace(' Letterhead','');shape(7,5,6,4,t.accent,n%2?'ellipse':'rect');text(org.toUpperCase(),16,5,77,6,3.4,{bold:true});text('123 MAIN STREET  /  YOUR CITY  /  HELLO@EXAMPLE.COM',16,12,77,4,1.35);line(7,20,86,t.accent,2);
  if(n%2===1)shape(0,0,2,100,t.accent);text('12 June 2027',7,25,86,4,1.8);text('Recipient Name\nOrganization\nStreet Address, City',7,33,86,10,1.9);text('A clear subject for your letter',7,49,86,5,2.4,{bold:true});text('Dear Recipient,\n\nThank you for taking the time to connect with us. Use this space to introduce your message and explain the purpose of your letter.\n\nKeep your paragraphs focused and your language clear. Share the information your reader needs, then outline any next steps.\n\nWe look forward to hearing from you.\n\nKind regards,\nAlex Morgan',7,58,86,31,1.85);footer('EXAMPLE.COM  /  +91 90000 00000  /  YOUR ORGANIZATION');
 } else if(category==='newsletter') {
  shape(0,0,100,19,t.ink);text(title.toUpperCase(),7,5,86,7,4.6,{bold:true,color:'#ffffff'});text(`JUNE 2027  /  ISSUE 0${n+1}  /  YOUR MONTHLY UPDATE`,7,14,86,3,1.4,{color:'#ffffff'});
  text(['Good things are\ngrowing here','Connecting people,\nsharing possibilities','A fresh look at\nwhat comes next','Small gardens.\nBig possibilities.','Make room for\nnew ideas.'][n],7,25,86,15,5.1,{serif:true,bold:true});
  art(n%2?55:7,44,38,22,n);text('THIS MONTH’S HIGHLIGHT',n%2?7:50,45,43,5,2.2,{bold:true});text(body,n%2?7:50,53,43,13,1.9);
  for(let c=0;c<2;c++){const x=7+c*45;line(x,72,41);text(c?'COMING UP':'PEOPLE & IDEAS',x,75,41,5,2.1,{bold:true});text(c?'12 JUN  /  Community meetup\n18 JUN  /  Skills workshop\n26 JUN  /  Open studio\nDetails at example.com':body,x,82,41,11,1.75);}
  footer('STAY CONNECTED  /  HELLO@EXAMPLE.COM  /  PAGE 01',96);
 }
 doc.activePageId=doc.pages[0].id;
 validateProject(doc,presets);
 return validateDesign({format:'pmd-studio-design',version:1,id,category,compatibleTemplates:[preset.slug],compatibleItemSizes:[item],sideCount:doc.pages.length,thumbnail:`/media/designs/${id}.png`,status:'published',document:doc,assets:{}},presets);
}
const designs=CATEGORIES.flatMap(([category])=>Array.from({length:5},(_,n)=>make(category,n)));
await mkdir(new URL('public/assets/designs/',root),{recursive:true});
await writeFile(new URL('public/assets/designs/catalog.json',root),JSON.stringify({version:1,designs},null,2)+'\n');
console.log(`Generated ${designs.length} editable starter designs in 10 categories. Render thumbnails with scripts/render-design-thumbnails.py.`);
