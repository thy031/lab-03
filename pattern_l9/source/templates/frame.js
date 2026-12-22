function frame(t){
  const i=sidx(t),S=SL[i];let l=t-S.s,tt=t;
  if(S.os!==undefined){l=l*(S.oe-S.os)/(S.e-S.s);tt=S.os+l}   /* optional time-warp: scene animated on its old clock */
  let s=DEFS+chrome(t,i);
  s+=`<g opacity="${clamp(l/.35)}">`+SC[i](tt,l)+'</g>';
  const mood=(BUB.filter(b=>t>=b[0]).pop()||[0,0,'h'])[2];
  s+=bubble(t)+pip(t,mood,1740,985,.95)+(window.NOCAP?"":caption(t));
  document.getElementById('s').innerHTML=s;
}
</script></body></html>
