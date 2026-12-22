/* ============ Layered boolean and DRC · scenes (1920x1080) ============ */
const PINKS='#EC5C9A',PINKF='#FFE1EE',BLUF='#D6E4FF',GRN='#2DBE7F',RED='#E5484D',OKG='#16A34A';
const SC=[];
const mono=(s,x,y,size,fill,o={})=>T(s,x,y,size,fill,Object.assign({w:700,f:'M'},o));
const HAT=`<defs><pattern id="hat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#FFE3E5"/><rect width="5" height="14" fill="${RED}" opacity=".55"/></pattern></defs>`;
/* A/B layers. g={ox,by,u,h}: x=12 maps to ox. o.op = operator to show, o.k = 0..1 reveal, o.lab = labels */
function lay(g,o={}){
  const X=x=>g.ox+g.u*(x-12),Y0=g.by-g.h;let s='';
  const rr=(a,b,fill,stroke,w,ex='')=>`<rect x="${f1(X(a))}" y="${Y0}" width="${f1(g.u*(b-a))}" height="${g.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${ex}/>`;
  s+=rr(12,38,BLUF,BLUE,5,'fill-opacity=".75"')+rr(22,50,PINKF,PINKS,5,'fill-opacity=".6"');
  if(o.op){const k=o.k===undefined?1:o.k;REG.forEach(r=>{const m=(r[0]+r[1])/2;if(opOut(o.op,m)){const hat=o.op==='AND-NOT';
      s+=`<g opacity="${k}">`+rr(r[0],r[1],hat?'url(#hat)':'rgba(45,190,127,.55)',hat?RED:GRN,hat?5:5)+'</g>'}});}
  if(o.lab!==false){s+=T('A (M1: 12..38)',X(12)+14,Y0+34,g.u>12?26:20,NAVY,{w:700,f:'M'})+T('B (M2: 22..50)',X(50)-14,Y0+g.h-18,g.u>12?26:20,PINKS,{w:700,f:'M',a:'end'})}
  return s}
const opTag=(op,x,y,col=NAVY)=>pill(op,x,y,Math.max(120,op.length*22+50),col===NAVY?NAVY:col,'#fff',26);
const OPC={AND:GRN,OR:'#7C5CFF','AND-NOT':RED,XOR:'#F59E0B'};

/* 0 title */
SC[0]=(t,l)=>{
  const ops=['AND','OR','AND-NOT'],op=ops[Math.floor(clamp((l-1.2)/1.4,0,2.99))];
  let o=FU(l,.2,T('Layered boolean',100,420,92,NAVY,{w:700,f:'P'}))+FU(l,.5,T('& DRC checks',100,540,84,BLUE,{w:700,f:'P'}))+FU(l,.7,rect(104,572,430,12,6,YEL))
   +FU(l,1,TW('Combine layers with AND, OR and AND-NOT',104,670,760,40,GREY,{lh:54}));
  o+=FU(l,.5,card(1010,300,780,520,'#fff',26)+HAT+lay({ox:1060,by:640,u:18,h:200},{op:l>1.2?op:undefined,lab:false})+(l>1.2?opTag(op,1060,700,OPC[op]):''));
  return o}
/* 1 idea: via V covered by M1 not by M2 */
SC[1]=(t,l)=>{
  const g={ox:200,by:640,u:24,h:300},X=x=>g.ox+g.u*(x-12),Y=g.by-g.h;
  let o=card(110,190,1330,660,'#fff',24)+lay(g,{lab:false});
  o+=T('M1',X(13),Y+44,32,BLUE,{w:700,f:'M'})+T('M2',X(49),Y+g.h-24,32,PINKS,{w:700,f:'M',a:'end'});
  const v1=[X(14),Y+110,70],v2=[X(28),Y+110,70];
  const vi=(v,col)=>rect(v[0],v[1],v[2],v[2],8,col,`stroke="${NAVY}" stroke-width="5"`)+T('V',v[0]+v[2]/2,v[1]+v[2]/2+11,32,NAVY,{w:700,a:'middle',f:'M'});
  o+=FU(l,6.8,vi(v1,YEL)+vi(v2,'#CFE0FF'));
  if(l>8.4)o+=FU(l,8.4,pill('hit = 1',v1[0]-10,v1[1]-62,150,'#DDF8EA',OKG,28));
  if(l>10)o+=FU(l,10,pill('no hit: M2 covers it',v2[0]-70,v2[1]+100,330,'#FFE3E5',RED,26));
  o+=FU(l,1,card(1480,230,350,320,NAVY,20,'')+T('billions of',1510,290,28,'#CFE0FF',{w:700,f:'P'})+T('rectangles',1510,328,28,'#CFE0FF',{w:700,f:'P'})+mono('AND, OR',1510,420,34,YEL)+mono('AND-NOT',1510,470,34,YEL));
  return o}
/* 2 AND and OR */
SC[2]=(t,l)=>{
  let o='';
  const card1=FU(l,.3,card(100,200,860,620,'#fff',24)+rect(100,200,860,10,5,GRN)+T('AND   A ∩ B',140,270,46,NAVY,{w:700,f:'P'})+T('overlap only',140,314,30,GREY))
   +FU(l,.9,lay({ox:160,by:640,u:14,h:200},{op:l>1.6?'AND':undefined,k:ez((l-1.6)/.8),lab:false}));
  const card2=FU(l,6.2,card(980,200,840,620,'#fff',24)+rect(980,200,840,10,5,'#7C5CFF')+T('OR   A ∪ B',1020,270,46,NAVY,{w:700,f:'P'})+T('merge into one polygon',1020,314,30,GREY))
   +FU(l,6.7,lay({ox:1040,by:640,u:14,h:200},{op:l>7.2?'OR':undefined,k:ez((l-7.2)/.8),lab:false}));
  return HAT+card1+card2}
/* 3 AND-NOT */
SC[3]=(t,l)=>{
  const g={ox:200,by:650,u:24,h:260},k=ez((l-1.2)/1);
  let o=card(110,190,1330,660,'#fff',24)+HAT+lay(g,{op:l>1.2?'AND-NOT':undefined,k,lab:false});
  o+=T('A',g.ox+120,g.by-g.h+60,40,NAVY,{w:700,f:'M'})+T('B',g.ox+g.u*34,g.by-40,40,PINKS,{w:700,f:'M'});
  o+=FU(l,.3,mono('A \\ B  =  AND-NOT',160,262,44,NAVY));
  o+=FU(l,5.3,card(1480,260,350,300,'#FFE3E5',20,`stroke="${RED}" stroke-width="3"`)+T('leftover area',1510,324,32,RED,{w:700,f:'P'})+mono('> 0 nm²',1510,380,40,RED)+T('→ DRC marker',1510,430,30,NAVY,{w:700,f:'P'}));
  return o}
/* 4 sweep line */
const EVT=[['x=12 · OPEN A',12,'+1 A'],['x=22 · OPEN B',22,'+1 B'],['x=38 · CLOSE A',38,'-1 A'],['x=50 · CLOSE B',50,'-1 B']];
SC[4]=(t,l)=>{
  const g={ox:170,by:700,u:18,h:260},X=x=>g.ox+g.u*(x-12),sx=lerp(10,54,ez((l-1)/13));
  let o=card(110,190,1030,660,'#fff',24)+HAT+lay(g,{op:'AND-NOT',k:0,lab:false});
  /* reveal AND-NOT output left of scanline */
  REG.forEach(r=>{const m=(r[0]+r[1])/2;if(opOut('AND-NOT',m)){const a=r[0],b=Math.min(r[1],sx);if(b>a)o+=rect(X(a),g.by-g.h,g.u*(b-a),g.h,0,'url(#hat)')}});
  o+=T('A (M1)',X(12)+10,g.by-g.h-14,26,BLUE,{w:700,f:'M'})+T('B (M2)',X(50)-10,g.by+40,26,PINKS,{w:700,f:'M',a:'end'});
  o+=rect(X(sx)-4,g.by-g.h-70,8,g.h+130,4,YEL)+rect(X(sx)-46,g.by-g.h-98,92,34,17,YEL)+T('x='+Math.round(sx),X(sx),g.by-g.h-74,24,NAVY,{w:700,a:'middle',f:'M'});
  const a=inA(sx),b=inB(sx),out=opOut('AND-NOT',sx);
  o+=mono('in_A='+a+'   in_B='+b,150,788,32,NAVY)+mono(out?'EMIT ERROR':'no output',700,788,32,out?RED:GREY);
  /* events */
  let cur=-1;EVT.forEach((e,i)=>{if(sx>=e[1])cur=i});
  o+=card(1180,190,640,660,'#fff',24)+T('Edge events queue',1216,252,34,NAVY,{w:700,f:'P'});
  EVT.forEach((e,i)=>{const y=290+i*96,on=i===cur;o+=rect(1216,y,568,78,14,on?YELBG:'#fff',`stroke="${on?YEL:MB}" stroke-width="${on?5:3}"`)+mono(e[0],1240,y+48,26,NAVY)+pill(e[2],1650,y+18,112,e[2][0]==='+'?'#DDF8EA':'#FFE3E5',e[2][0]==='+'?OKG:RED,22)});
  return o}
/* 5 DRC min width */
SC[5]=(t,l)=>{
  const w=lerp(26,40,ez((l-8)/5)),u=9,ox=210,by=780,h=HGT*u,e=drcErr(w);
  let o=card(110,190,1010,660,'#fff',24)+HAT+T('28nm DRC · rule W1: width(M1_A) ≥ 40 nm',150,250,34,NAVY,{w:700,f:'P'});
  const cx=ox+(40*u-w*u)/2;
  o+=rect(ox,by-h,40*u,h,6,'url(#hat)',`stroke="${RED}" stroke-width="3" stroke-dasharray="10 8" opacity="${f1(clamp(e/560))}"`)+rect(cx,by-h,w*u,h,6,BLUF,`stroke="${BLUE}" stroke-width="6" fill-opacity=".8"`)+mono('M1_A  '+Math.round(w)+' nm',ox+20*u,by-h/2+10,28,NAVY,{a:'middle'});
  o+=mono('Error area: '+Math.round(e)+' nm² '+(e?'✗':'✓'),ox+20*u,by+60,30,e?RED:OKG,{a:'middle'});
  o+=FU(l,.8,card(1160,230,660,450,'#fff',22)+T('Reference / metrics',1196,290,32,NAVY,{w:700,f:'P'})
   +T('STATUS',1196,350,20,GREY,{w:700})+mono(e?'VIOLATION':'CLEAN',1196,392,36,e?RED:OKG)
   +T('CURRENT',1196,450,20,GREY,{w:700})+mono(Math.round(w)+' nm',1196,492,36,NAVY)
   +T('RULE TARGET',1480,450,20,GREY,{w:700})+mono('≥ 40 nm',1480,492,36,NAVY)
   +T('ERROR AREA (AND-NOT LEFTOVER)',1196,550,20,GREY,{w:700})+mono(Math.round(e)+' nm²',1196,598,44,e?RED:OKG));
  return o}
/* 6 implement */
SC[6]=(t,l)=>{
  const L=[["hits = layered_boolean('and_not', M1, M2)",'V covered by M1, not by M2',.8],['assert len(hits) == 1','exactly one hit on V',3.2],['report(hits)','each leftover area is a DRC marker',5.2]];
  let o=FU(l,.2,card(110,200,1560,560,NAVY,26,'')+T('implement',160,270,30,'#CFE0FF',{w:700,f:'P'}));
  L.forEach(([c,d,t0],i)=>{const y=380+i*130;o+=FU(l,t0,rect(150,y-58,1480,100,16,'rgba(255,255,255,.08)')+mono((i+1)+'',186,y+8,40,YEL)+mono(c,250,y+8,38,'#fff')+T(d,250,y+44,28,'#CFE0FF'))});
  return o}
/* 7 pitfalls */
SC[7]=(t,l)=>{
  let o=FU(l,.3,card(100,200,860,620,'#fff',24)+rect(100,200,860,10,5,RED)+T('Overlap is not containment',140,268,42,NAVY,{w:700,f:'P'})+TW('the via sticks out of M1: it overlaps but is not covered',140,316,780,28,GREY));
  const g={ox:170,by:700,u:12,h:200};
  o+=FU(l,1,rect(170,500,360,200,8,BLUF,`stroke="${BLUE}" stroke-width="5"`)+T('M1',190,540,28,BLUE,{w:700,f:'M'})+rect(480,540,110,110,8,YEL,`stroke="${NAVY}" stroke-width="5"`)+T('V',535,606,32,NAVY,{w:700,a:'middle',f:'M'})+pill('not covered',640,570,190,'#FFE3E5',RED,24));
  o+=FU(l,6.2,card(980,200,840,620,'#fff',24)+rect(980,200,840,10,5,RED)+T('AND ≠ AND-NOT',1020,268,42,NAVY,{w:700,f:'P'})+TW('swapping them flips the result',1020,316,760,28,GREY));
  o+=FU(l,6.8,HAT+rect(1030,470,220,150,8,'rgba(45,190,127,.55)',`stroke="${GRN}" stroke-width="5"`)+T('AND',1140,555,32,GRND(),{w:700,a:'middle',f:'M'})+rect(1330,470,220,150,8,'url(#hat)',`stroke="${RED}" stroke-width="5"`)+T('AND-NOT',1440,555,28,NAVY,{w:700,a:'middle',f:'M'})+T('≠',1290,560,60,NAVY,{w:700,a:'middle'}));
  return o}
function GRND(){return '#0B5D36'}
/* 8 your turn */
SC[8]=(t,l)=>{
  let o=FU(l,.3,card(110,210,1260,430,'#fff',24)+rect(110,210,1260,10,5,YEL));
  [['Pick the right operator',.8],['Sweep and count the edges',1.8],['Widen M1 until the error is zero',2.8]].forEach(([c,t0],i)=>{o+=FU(l,t0,check(170,310+i*100,BLUE,28)+T(c,224,324+i*100,40,NAVY,{w:700}))});
  o+=FU(l,4.4,pill('Next: full match engine pass  ▶',110,700,640,YEL,NAVY,32));
  return o}

/* ---- brief concept strips + "lab next" cues ---- */
const CONCEPT=[null,
 'Boolean ops combine layers; one rule can be one operator.',
 'AND = overlap (A ∩ B).  OR = union (A ∪ B).',
 'AND-NOT = A \\ B. Leftover area > 0 nm² is a violation.',
 'Sweep line: +1 on entering edges, −1 on exiting edges.',
 'Error area = (40 − width) × 40 nm. Zero means clean.',
 'One call, one assert: V must give exactly one hit.',
 'Check containment, not just overlap. Do not swap operators.',null];
const LABAT={3:'Lab 1 next: pick the operator',4:'Lab 2 next: sweep line',5:'Lab 3 next: fix the width',7:'Lab 4 next: containment'};
SC.forEach((f,i)=>{SC[i]=(t,l)=>{let o=f(t,l);const sl=SL[i],len=sl.e-sl.s;
  if(CONCEPT[i]){const w=Math.min(1450,meas(CONCEPT[i],26,700,'P')+190);
    o+=FU(l,Math.min(1.2,len*.3),card(110,858,w,54,'#fff',16)+rect(110,858,10,54,5,BLUE)+T('CONCEPT',140,892,17,BLUE,{w:700,f:'P'})+T(CONCEPT[i],250,893,26,NAVY,{w:700,f:'P'}))}
  if(LABAT[i]&&l>len-2.2){const w=meas(LABAT[i],26,700,'P')+60;o+=FU(l,len-2.2,rect(1560-w,66,w,48,24,YEL)+T(LABAT[i],1560-w/2,99,26,NAVY,{w:700,a:'middle',f:'P'}))}
  return o}});
