/* Labs for Layered boolean and DRC. Canvas 1000x560. model.js: BA,BB,inA,inB,opOut,REG,WMIN,HGT,drcErr */
const BLUS='#D6E4FF',BLU='#1F5FE0',PNKS='#EC5C9A',PNKF='#FFE1EE',GRN2='#2DBE7F',RED2='#E5484D';
function hatchDefs(kit){kit.h('pattern',{id:'lh',width:12,height:12,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},kit.h('defs',{}));const p=kit.svg.querySelector('#lh');p.innerHTML='<rect width="12" height="12" fill="#FFE3E5"/><rect width="4" height="12" fill="#E5484D" opacity=".55"/>'}
function btn(kit,x,y,w,label,fill,onclick,sel){const g=kit.h('g');g.style.cursor='pointer';kit.h('rect',{x,y,width:w,height:38,rx:19,fill,stroke:'#0A2A66','stroke-width':sel?4:2},g);const t=kit.h('text',{x:x+w/2,y:y+25,'text-anchor':'middle','font-size':16,'font-weight':700,fill:'#0A2A66'},g);t.textContent=label;g.addEventListener('click',onclick);return g}
/* mini A/B figure in a tile: x maps 12..50 to [tx+20 .. tx+20+38*k] */
function mini(kit,tx,ty,k,hh,op){const X=x=>tx+20+(x-12)*k;
 kit.h('rect',{x:X(12),y:ty,width:26*k,height:hh,rx:6,fill:BLUS,stroke:BLU,'stroke-width':3});
 kit.h('rect',{x:X(22),y:ty,width:28*k,height:hh,rx:6,fill:PNKF,stroke:PNKS,'stroke-width':3,opacity:.75});
 if(op)REG.forEach(r=>{if(opOut(op,(r[0]+r[1])/2))kit.h('rect',{x:X(r[0]),y:ty,width:(r[1]-r[0])*k,height:hh,rx:4,fill:op==='AND-NOT'?'url(#lh)':'rgba(45,190,127,.6)',stroke:op==='AND-NOT'?RED2:GRN2,'stroke-width':3})});
 kit.text(X(12)+8,ty+22,'A',{size:16,fill:BLU});kit.text(X(50)-8,ty+hh-10,'B',{size:16,fill:PNKS,a:'end'})}

/* ---- Lab 1: pick the operator ---- */
const DESC={AND:'only the overlap',OR:'everything from both layers',"AND-NOT":'the part of A not covered by B'};
const LAB1={at:42.4,title:'Pick the operator',intro:'Each tile shows the output region in colour. Drag the right operator chip (AND, OR or AND-NOT) into the slot under each tile.',
 hint:'OR = union of everything. AND = overlap only. AND-NOT = A with B subtracted (the red leftover).',
 build(kit){hatchDefs(kit);
  const tiles=[{x:40,res:'OR'},{x:360,res:'AND-NOT'},{x:680,res:'AND'}],slots=[];let got=0;
  tiles.forEach((t,i)=>{kit.rect(t.x,40,280,200,{rx:16});mini(kit,t.x,80,5.2,110,t.res);kit.text(t.x+140,226,'output region',{size:14,a:'middle',fill:'#5B6F9C'});
   const s={x:t.x+60,y:260,w:160,h:60,res:t.res};kit.rect(s.x,s.y,s.w,s.h,{rx:30,at:{'stroke-dasharray':'8 6',stroke:'#FFC400',fill:'#fff'}});slots.push(s)});
  ['AND','OR','AND-NOT'].forEach((op,i)=>{const c=kit.chip(op,150,{fill:'#FFC400',h:46,size:20});
   kit.drag(c,{x:150+i*270,y:430,onDrop(x,y){const s=kit.hit(x+75,y,slots.map(q=>Object.assign({},q)));if(!s){kit.say('Drop the chip inside one of the dashed slots.','bad');return false}
    if(s.res===op&&!s.filled){s.filled=1;got++;kit.lock(c,true);kit.say(op+' gives '+DESC[op]+'. Correct.','ok');if(got===3){kit.say('All three match. AND-NOT is the one that leaves the violation area.','ok');kit.done()}return{snap:[s.x+5,s.y+30]}}
    kit.say(op+' gives '+DESC[op]+', but this tile shows '+DESC[s.res]+'.','bad');return false}})})}};

/* ---- Lab 2: sweep line ---- */
const SLX=x=>40+15*x,EVTS=[[12,'OPEN A','+1 A'],[22,'OPEN B','+1 B'],[38,'CLOSE A','-1 A'],[50,'CLOSE B','-1 B']];
const LAB2={at:59.4,title:'Sweep line',intro:'Part 1 (AND-NOT): drag the amber sweep line to where the output becomes EMIT ERROR. Part 2: switch to AND and click the region where AND outputs.',
 hint:'AND-NOT outputs while the line is over A only (x between 12 and 22). AND needs the line over both layers.',
 build(kit){hatchDefs(kit);
  kit.rect(30,110,900,150,{rx:12});
  kit.h('rect',{x:SLX(12),y:140,width:26*15,height:90,rx:8,fill:BLUS,stroke:BLU,'stroke-width':4,'fill-opacity':.75});kit.h('rect',{x:SLX(22),y:140,width:28*15,height:90,rx:8,fill:PNKF,stroke:PNKS,'stroke-width':4,'fill-opacity':.6});
  kit.text(SLX(12)+8,162,'A (M1: 12..38)',{size:15,fill:BLU});kit.text(SLX(50)-8,222,'B (M2: 22..50)',{size:15,fill:PNKS,a:'end'});
  kit.text(40,60,'Operator: AND-NOT',{size:22,w:700});const info=kit.text(40,300,'',{size:20,w:700,p:null});const ev=kit.text(40,340,'',{size:16,fill:'#5B6F9C'});
  EVTS.forEach((e,i)=>kit.text(40,400+i*26,'x='+e[0]+'  '+e[1]+'  '+e[2],{size:16,fill:'#0A2A66'}));
  function upd(x){const a=inA(x),b=inB(x),o=opOut('AND-NOT',x);info.textContent='x = '+Math.round(x)+'    in_A='+a+'   in_B='+b+'    output: '+(o?'EMIT ERROR':'none');info.setAttribute('fill',o?RED2:'#0A2A66')}upd(0);
  const g=kit.h('g');kit.h('rect',{x:-3,y:-130,width:6,height:260,fill:'#FFC400'},g);kit.h('rect',{x:-26,y:-150,width:52,height:26,rx:13,fill:'#FFC400'},g);let part=1;
  kit.drag(g,{x:SLX(0),y:185,onMove(x){const gx=Math.max(0,Math.min(60,(x-40)/15));g.setAttribute('transform',`translate(${SLX(gx)} 185)`);upd(gx)},
   onDrop(x){const gx=(x-40)/15;if(opOut('AND-NOT',gx)){kit.lock(g,true);part=2;kit.say('Output = EMIT ERROR over A only. Part 2: AND outputs only where both A and B exist. Click that region.','ok');
     [[12,22,'A only'],[22,38,'A and B'],[38,50,'B only']].forEach(r=>{const e=kit.h('rect',{x:SLX(r[0]),y:140,width:(r[1]-r[0])*15,height:90,rx:6,fill:'#FFC400','fill-opacity':.18,stroke:'#FFC400','stroke-width':3,'stroke-dasharray':'8 6'});e.style.cursor='pointer';
      e.addEventListener('click',()=>{if(part!==2)return;if(r[2]==='A and B'){e.setAttribute('fill','#2DBE7F');e.setAttribute('fill-opacity',.5);kit.say('Yes: AND outputs where in_A=1 and in_B=1, between x=22 and x=38.','ok');kit.done()}else kit.say(r[2]+': AND needs both layers, so there is no output here.','bad')})});return true}
    kit.say('No error here. AND-NOT outputs only when in_A=1 and in_B=0.','bad');return true}})}};

/* ---- Lab 3: DRC min width ---- */
const LAB3={at:75.4,title:'Fix the width',intro:'Rule W1: width(M1_A) \u2265 40 nm. Drag the right edge of M1_A (yellow handle) or press a preset until the AND-NOT error area is 0.',
 hint:'Error area = (40 \u2212 width) \u00D7 40. At 40 nm the leftover is zero.',
 build(kit){hatchDefs(kit);const U=6,L=120,B=420,H=HGT*U;let w=26;
  kit.rect(20,60,600,420,{rx:16});
  const tgt=kit.h('rect',{x:L,y:B-H,width:WMIN*U,height:H,rx:6,fill:'url(#lh)',stroke:RED2,'stroke-width':3,'stroke-dasharray':'8 6'});
  const blk=kit.h('rect',{y:B-H,height:H,x:L,rx:6,fill:BLUS,stroke:BLU,'stroke-width':5,'fill-opacity':.85});const lab=kit.text(L,B-H/2+6,'',{size:20,w:700});
  const err=kit.text(L+WMIN*U/2,B+36,'',{size:20,w:700,a:'middle'});
  kit.rect(640,60,330,420,{rx:16});kit.text(660,100,'Reference / metrics',{size:20,w:700});
  const st=kit.text(660,150,'',{size:24,w:700}),cur=kit.text(660,200,'',{size:18}),tg=kit.text(660,232,'rule target: \u2265 40 nm',{size:18}),ea=kit.text(660,300,'',{size:30,w:700});
  kit.text(660,270,'ERROR AREA (AND-NOT LEFTOVER)',{size:13,fill:'#5B6F9C'});
  const h=kit.h('g');kit.h('rect',{x:-9,y:-26,width:18,height:52,rx:9,fill:'#FFC400',stroke:'#0A2A66','stroke-width':3},h);
  function draw(){const e=drcErr(w);blk.setAttribute('width',w*U);tgt.setAttribute('opacity',e?1:0);lab.setAttribute('x',L+w*U/2);lab.setAttribute('text-anchor','middle');lab.textContent='M1_A  '+w+' nm';
   err.textContent='Error Area: '+e+' nm\u00B2 '+(e?'\u2717':'\u2713');err.setAttribute('fill',e?RED2:'#16A34A');st.textContent=e?'VIOLATION':'CLEAN';st.setAttribute('fill',e?RED2:'#16A34A');cur.textContent='current width: '+w+' nm';ea.textContent=e+' nm\u00B2';ea.setAttribute('fill',e?RED2:'#16A34A');
   h.setAttribute('transform',`translate(${L+w*U} ${B-H/2})`);h._home=[L+w*U,B-H/2]}
  function judge(){if(drcErr(w)===0){kit.say('Clean: the AND-NOT leftover collapsed to 0 nm\u00B2 at '+w+' nm.','ok');kit.done()}else kit.say(w+' nm is '+(WMIN-w)+' nm too narrow: leftover = '+(WMIN-w)+' \u00D7 40 = '+drcErr(w)+' nm\u00B2.','bad')}
  draw();
  kit.drag(h,{x:L+w*U,y:B-H/2,onMove(x){w=Math.max(10,Math.min(70,Math.round(((x-L)/U)/2)*2));draw();h.setAttribute('transform',`translate(${L+w*U} ${B-H/2})`)},onDrop(){judge();return{snap:[L+w*U,B-H/2]}}});
  [26,32,40,48,60].forEach((v,i)=>btn(kit,40+i*112,500,100,v+' nm','#FFF6D6',()=>{w=v;draw();judge()}))}};

/* ---- Lab 4: containment ---- */
const LAB4={at:97.4,title:'Containment',intro:'Rule: V must be covered by M1 and not by M2 (exactly one AND-NOT hit). Click the scenario that passes.',
 hint:'V must lie fully inside M1 (covered) and fully outside M2.',
 build(kit){const S=[{x:40,v:[100,120],why:'V is inside M1, but M2 covers it too, so AND-NOT leaves nothing: no hit.',m2:[60,60,110,150]},
   {x:360,v:[110,110],why:'V is fully inside M1 and clear of M2: exactly one AND-NOT hit. Correct.',ok:1,m2:[190,40,80,150]},
   {x:680,v:[180,110],why:'V sticks out of M1: it overlaps M1 but is not covered. Overlap is not containment.',m2:[240,40,30,150],m1sh:1}];
  S.forEach((s,i)=>{const c=kit.rect(s.x,60,280,330,{rx:16});const g=kit.h('g');g.setAttribute('transform',`translate(${s.x} 60)`);
   kit.h('rect',{x:20,y:60,width:s.m1sh?190:240,height:170,rx:8,fill:BLUS,stroke:BLU,'stroke-width':4},g);kit.h('rect',{x:s.m2[0]+(s.ok||s.m1sh?30:0)-(s.ok||s.m1sh?30:0),y:40,width:s.m2[2],height:s.m2[3]+80,rx:8,fill:PNKF,stroke:PNKS,'stroke-width':4,opacity:.7},g);
   kit.h('rect',{x:s.v[0]-(i===0?30:0),y:s.v[1]+10,width:56,height:56,rx:6,fill:'#FFC400',stroke:'#0A2A66','stroke-width':4},g);
   const t=kit.h('text',{x:140,y:300,'text-anchor':'middle','font-size':18,'font-weight':700,fill:'#0A2A66'},g);t.textContent='Scenario '+(i+1);
   g.style.cursor='pointer';g.addEventListener('click',()=>{kit.say(s.why,s.ok?'ok':'bad');if(s.ok)kit.done()})});
  kit.text(500,430,'blue = M1, pink = M2, yellow = via V',{size:18,a:'middle',fill:'#5B6F9C'})}};
const LABS=[LAB1,LAB2,LAB3,LAB4];
