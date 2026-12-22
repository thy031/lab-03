const OKF='#EAF2FF',OKS='#9DBBF5',NEARF='#FFF6D6',NEARS='#E0A800',HOTF='#FFC400';
function sidx(t){for(let i=SL.length-1;i>=0;i--)if(t>=SL[i].s)return i;return 0}

/* ============ furniture ============ */
const DEFS=`<defs><filter id="sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0A2A66" flood-opacity=".10"/></filter></defs>`;
function chrome(t,i){
  const sl=SL[i];let s=rect(0,0,1920,1080,0,'#F7FAFF');
  s+=rect(0,0,1920,8,0,MB)+rect(0,0,1920*clamp(t/DUR),8,0,BLUE);
  SL.forEach((x,k)=>{if(k)s+=rect(1920*x.s/DUR-2,0,4,8,0,'#fff')});
  if(i>0){s+=T(sl.title,80,104,56,NAVY,{w:700,f:'P'});s+=rect(80,122,Math.min(meas(sl.title,56,700,'P'),700),9,4,YEL);
    s+=T(String(i+1).padStart(2,'0')+' / '+String(SL.length).padStart(2,'0'),1840,92,26,GREY,{w:700,f:'P',a:'end'})}
  return s;
}
function caption(t){
  let c=null;for(const x of CAP)if(t>=x[0]&&t<x[1]+.3)c=x;if(!c)return '';
  const k=clamp(Math.min((t-c[0])/.3,(c[1]+.3-t)/.3)),size=32;
  const L=wrap(c[2],size,400,1380);const h=L.length*44+36;
  let s=`<g opacity="${f1(k*100)/100}">`+card(60,1040-h-6,1500,h,'#fff',20,`stroke="${MB}" stroke-width="3"`)+rect(60,1040-h-6,12,h,6,YEL);
  L.forEach((l,j)=>s+=T(l,100,1040-h-6+48+j*44,size,NAVY));
  return s+'</g>';
}
function pip(t,mood,x,y,sc=1){
  const bob=Math.sin(t*3)*4;let s=`<g transform="translate(${x} ${f1(y+bob)}) scale(${sc})">`;
  s+=`<ellipse cx="0" cy="${72-bob}" rx="52" ry="8" fill="#0A2A66" opacity=".1"/>`;
  s+=`<line x1="0" y1="-62" x2="0" y2="-88" stroke="${NEARS}" stroke-width="5"/>`+circ(0,-92,9,BLUE);
  s+=circ(0,0,64,YEL,`stroke="${NEARS}" stroke-width="5"`)+`<ellipse cx="-20" cy="-36" rx="22" ry="9" fill="#fff" opacity=".35"/>`;
  s+=circ(-40,14,11,'#FFE08A')+circ(40,14,11,'#FFE08A');
  if(mood==='s'){s+=circ(-21,-8,10,NAVY)+circ(21,-8,10,NAVY)+circ(-18,-11,3,'#fff')+circ(24,-11,3,'#fff')+`<ellipse cx="0" cy="30" rx="9" ry="12" fill="${NAVY}"/>`}
  else if(mood==='w'){s+=circ(-21,-6,9,NAVY)+circ(21,-6,9,NAVY)+`<path d="M -16 38 Q 0 24 16 38" fill="none" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/><line x1="-34" y1="-26" x2="-10" y2="-20" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="-26" x2="10" y2="-20" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>`}
  else{s+=circ(-21,-6,9,NAVY)+circ(21,-6,9,NAVY)+circ(-18,-9,3,'#fff')+circ(24,-9,3,'#fff')+`<path d="M -20 22 Q 0 42 20 22" fill="none" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>`}
  return s+'</g>';
}
function bubble(t){
  let b=null;for(const x of BUB)if(t>=x[0])b=x;if(!b)return '';
  const k=eo((t-b[0])/.35),tw=meas(b[1],30,700,'P')+56;
  let s=`<g opacity="${f1(k*100)/100}" transform="translate(0 ${f1((1-k)*10)})">`;
  s+=rect(1690-tw,846,tw,64,32,'#fff',`stroke="${BLUE}" stroke-width="5" filter="url(#sh)"`)+`<polygon points="1668,906 1700,906 1706,934" fill="#fff" stroke="${BLUE}" stroke-width="5" stroke-linejoin="round"/>`+rect(1669,900,32,10,0,'#fff');
  return s+T(b[1],1690-tw/2,889,30,NAVY,{w:700,a:'middle',f:'P'})+'</g>';
}


function check(x,y,col=BLUE,r=22){return circ(x,y,r,col)+`<path d="M ${x-r*.45} ${y} L ${x-r*.1} ${y+r*.38} L ${x+r*.5} ${y-r*.32}" fill="none" stroke="#fff" stroke-width="${r*.22}" stroke-linecap="round" stroke-linejoin="round"/>`}
function note(txt,x,y,w,size=32,o={}){const L=wrap(txt,size,400,w-60),h=L.length*size*1.4+44;
  return card(x,y,w,h,o.fill||'#fff',20)+rect(x,y,10,h,5,o.bar||YEL)+L.map((l,i)=>T(l,x+34,y+44+i*size*1.4,size,NAVY)).join('')}
function hl(parts,x,y,size,w=400){ // parts: [text,color,bold]
  let s='',cx=x;parts.forEach(([tx,col,b])=>{s+=T(tx,cx,y,size,col||NAVY,{w:b?700:w});cx+=meas(tx,size,b?700:w)});return s}

