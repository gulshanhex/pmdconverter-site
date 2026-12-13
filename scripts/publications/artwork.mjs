// Original spot-colour illustrations. Every stroke is an editable Studio layer.
// Work in a fixed artboard to preserve the aspect of circles on any trim size.
export function illustration(sheet, box, identity, reverse = false) {
  const {rect, ellipse, segment} = sheet;
  const [ink, colour, pale, gold, subject] = identity;
  const ground = reverse ? ink : pale, dark = reverse ? pale : ink;
  const [x,y,w,h] = box;
  rect(x,y,w,h,ground,subject+' / ground');
  const scale = Math.min(w/200,h/114);
  const ox=x+(w-200*scale)/2, oy=y+(h-114*scale)/2;
  const X=v=>ox+v*scale, Y=v=>oy+v*scale;
  const name=subject+' / ';
  const r=(a,b,c,d,f,part='block')=>rect(X(a),Y(b),c*scale,d*scale,f,name+part);
  const e=(a,b,c,d,f,angle=0,part='silhouette')=>ellipse(X(a),Y(b),c*scale,d*scale,f,name+part,angle);
  const l=(a,b,c,d,f,t=1,part='line')=>segment(X(a),Y(b),X(c),Y(d),f,t*scale,name+part);
  const path=(points,f,t=1)=>points.slice(1).forEach(([a,b],i)=>l(...points[i],a,b,f,t));
  const ring=(a,b,rad,f,t=1)=>sheet.outline(X(a-rad),Y(b-rad),2*rad*scale,2*rad*scale,f,t*scale,name+'ring','ellipse');
  const disc=(a,b,rad,f)=>e(a-rad,b-rad,rad*2,rad*2,f);
  if(subject==='bridge'){
    disc(140,37,17,gold);
    for(const [a,b,c] of [[24,45,18],[46,39,16],[67,49,24],[147,47,18],[169,41,9]]){
      r(a,b,c,66-b,colour,'riverfront');for(let j=3;j<c-2;j+=5)r(a+j,b+5,2,4,pale,'window');
    }
    r(12,65,176,18,dark,'bridge deck');
    for(let i=0;i<5;i++)e(17+35*i,72,26,21,ground,0,'arch opening');
    l(12,62,188,62,dark,1.2);
    for(let i=15;i<189;i+=7)l(i,60,i,65,dark,1);
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){const a=17+i*34+(j%2)*5;l(a,87+j*3,a+11+(i+j)%9,87+j*3,colour,.7);}
  }else if(subject==='plant'||subject==='flower'){
    const stems=[[39,102,78,26],[64,104,111,15],[88,105,144,33],[106,104,165,55]];
    for(const [a,b,c,d] of stems){l(a,b,c,d,dark,1.3,'stem');
      for(let k=1;k<6;k++){const f=k/7,xx=a+(c-a)*f,yy=b+(d-b)*f;
        e(xx-13,yy-7,15,5,k%2?colour:dark,35,'leaf');e(xx-1,yy-9,16,5,colour,-37,'leaf');
      }
      if(subject==='flower'){for(let i=0;i<8;i++){const a=i*Math.PI/4;e(c+Math.cos(a)*6-4,d+Math.sin(a)*6-2.8,8,5.6,gold,i*45,'petal');}disc(c,d,3.2,dark);}
      else e(c-2,d-8,5,13,gold,25,'bud');
    }
  }else if(subject==='lamp'){
    for(const [cx,cy,rad] of [[47,79,25],[142,76,22],[98,88,32]]){
      e(cx-rad,cy-rad*.5,2*rad,rad,gold,0,'clay bowl');
      r(cx-rad,cy-rad*.52,2*rad,rad*.52,ground,'rim cut');
      e(cx-rad,cy-3,rad*2,6,colour,0,'rim');
      e(cx-4,cy-27,8,24,gold,10,'flame');e(cx-1,cy-17,4,14,dark,9,'wick');
      for(let j=0;j<5;j++){const a=cx-rad*.6+j*rad*.3;disc(a,cy+5,1.2,dark);}
    }
    for(let i=0;i<16;i++){const a=28+i*9.6,b=23+7*Math.sin(i*.65);disc(a,b,i%3?1:2,gold);}
  }else if(subject==='bread'){
    e(27,82,147,11,colour,0,'table shadow');
    e(29,34,137,55,gold,-7,'loaf');
    for(let j=0;j<5;j++){const a=51+j*21,b=51-j*1.1;e(a,b,19,5,dark,-40,'score');e(a+2,b+2,16,2,pale,-40,'flour line');}
    for(let i=0;i<29;i++){const a=46+((i*23)%100),b=66+((i*11)%10);disc(a,b,.8,colour);}
    l(23,95,170,95,dark,.8);l(37,99,151,99,dark,.6);
  }else if(subject==='books'){
    for(const [i,[a,b,c,d,f]] of [[36,77,127,13,dark],[48,63,111,12,gold],[31,48,128,13,colour],[56,35,109,11,dark]].entries()){
      r(a,b,c,d,f,'book jacket');r(a+6,b+2,c-8,d-4,pale,'page block');
      for(let j=4;j<d-2;j+=2.2)l(a+10,b+j,a+c-4-i,b+j,ink,.4,'page edge');
      r(a+12+i*6,b+1,3,d-1,f,'binding');
    }
    path([[64,34],[93,20],[114,32],[146,19]],dark,1.6);
  }else if(subject==='house'){
    disc(149,27,14,gold);r(29,50,126,42,colour,'facade');r(40,42,82,50,dark,'front wall');
    for(let i=0;i<4;i++){const a=46+i*18;e(a,52,13,22,pale);r(a,62,13,25,pale);l(a+6.5,53,a+6.5,85,colour,.8);}
    r(129,61,15,30,gold,'door');l(25,93,171,93,dark,2);l(32,98,176,98,colour,1);
    path([[27,49],[78,24],[127,41]],dark,2.3);path([[35,48],[78,29],[112,40]],colour,1);
  }else if(subject==='chip'){
    for(let j=0;j<6;j++){const b=32+j*10;
      path([[30+(j%3)*6,b-8],[53,b-8],[61,b],[74,b]],dark,1.4);disc(30+(j%3)*6,b-8,2,colour);
      path([[126,b],[140,b],[148,b+6],[170-(j%3)*5,b+6]],dark,1.4);disc(170-(j%3)*5,b+6,2,colour);
    }
    for(let i=0;i<6;i++){const a=79+i*8;l(a,18,a,29,dark,2);l(a,85,a,95,dark,2);}
    r(73,27,54,58,colour,'package');r(78,32,44,48,dark,'die');r(86,40,28,31,gold,'core');
    for(let j=0;j<4;j++){r(89,44+j*6,13+j%2*6,2,ink,'gate');r(109,44+j*6,2,3,ink,'gate');}
  }else if(subject==='track'){
    for(let j=0;j<6;j++){const a=25+j*4,b=18+j*4,c=150-j*8,d=78-j*8;
      sheet.outline(X(a),Y(b),c*scale,d*scale,j%2?colour:dark,1.6*scale,name+'lane','ellipse');}
    for(let i=0;i<5;i++)l(111+i*6,75-i*.9,116+i*6,96-i*1.8,gold,2,'finish line');
    disc(43,43,3.7,gold);disc(48,44,2.3,colour);disc(153,38,3.4,gold);
  }else if(subject==='film'){
    r(33,57,81,30,dark,'projector');l(49,86,44,98,dark,3);l(95,86,103,98,dark,3);
    for(const [a,b,rad] of [[54,40,18],[96,35,22]]){disc(a,b,rad,colour);ring(a,b,rad-2,dark,1.3);for(let i=0;i<5;i++){const v=i*Math.PI*2/5;disc(a+Math.cos(v)*rad*.58,b+Math.sin(v)*rad*.58,rad*.19,ground);}disc(a,b,2.4,gold);}
    r(114,65,13,12,colour);for(let i=0;i<8;i++)l(129,71,173,43+i*8,gold,.9,'beam');
    for(let i=0;i<6;i++)r(40+i*7,65,3,12,ground,'vent');
  }else if(subject==='record'){
    disc(91,57,46,dark);for(let j=19;j<=42;j+=3)ring(91,57,j,j%2?colour:ground,.55);
    disc(91,57,16,gold);disc(91,57,2.1,ink);r(150,23,11,13,colour,'pivot');path([[155,30],[152,69],[129,81]],dark,3);l(126,82,133,79,gold,4,'stylus');
    for(let j=0;j<5;j++)r(34,70+j*4,6,1.3,colour);
  }else if(subject==='loom'){
    l(39,14,158,14,dark,3);l(39,98,158,98,dark,3);
    for(let i=0;i<24;i++){const a=43+i*4.8;l(a,12,a,102,i%4?colour:dark,1.1,'warp');}
    for(let j=0;j<12;j++)for(let k=0;k<6;k++){
      const a=41+k*19.3,b=29+j*4.4; r(a,b,18.3,3.5,[(j+k)%6<3?dark:gold,colour][(Math.floor(j/3)+Math.floor(k/2))%2],'weft');
    }
    l(28,86,169,52,gold,2,'shuttle');e(154,49,18,4,dark,-15,'shuttle');
  }else if(subject==='sun'){
    for(let i=0;i<32;i++){const a=i*2*Math.PI/32; l(100+Math.cos(a)*34,57+Math.sin(a)*34,100+Math.cos(a)*(i%2?42:49),57+Math.sin(a)*(i%2?42:49),dark,1.1);}
    disc(100,57,30,gold);for(let j=0;j<9;j++){const b=57+j*3,len=Math.sqrt(900-(b-57)**2);l(100-len,b,100+len,b,colour,1);}
  }else if(subject==='north'){
    for(let i=0;i<5;i++)ring(100,57,19+i*6,i===4?dark:colour,i===4?1.3:.55);
    for(let i=0;i<40;i++){const a=i*Math.PI/20; l(100+Math.cos(a)*40,57+Math.sin(a)*40,100+Math.cos(a)*(i%5?43:47),57+Math.sin(a)*(i%5?43:47),dark,.8);}
    path([[121,18],[108,63],[78,97],[93,51],[121,18]],dark,1.7);
    for(let i=0;i<7;i++)l(121,18,94+i*1.9,52+i*1.4,gold,1.8);
    disc(100,57,3,dark);
  }else{ // Hand press, with platen, feed bed and flywheel.
    r(37,86,125,5,dark,'press bed');r(46,92,9,10,colour);r(147,92,8,10,colour);
    r(60,31,8,53,dark,'upright');r(64,31,55,7,colour,'beam');r(91,40,5,16,dark,'screw');r(69,56,52,5,dark,'platen');
    for(let j=0;j<5;j++)l(54+j,77-j*2,124+j,77-j*2,j%2?colour:dark,1.1,'paper');
    ring(141,59,23,dark,3);ring(141,59,18,colour,1);for(let i=0;i<8;i++){const a=i*Math.PI/4;l(141,59,141+Math.cos(a)*22,59+Math.sin(a)*22,dark,1.5);}disc(141,59,4,gold);
    l(94,31,114,17,dark,2);disc(115,16,3,gold);
  }
}
