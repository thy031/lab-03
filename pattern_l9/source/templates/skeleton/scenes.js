const SC=[];
/* SC[i](t, l) returns an SVG string for scene i; t = global seconds, l = seconds since the scene started.
   Helpers (from head.html / furniture.js): T(text,x,y,size,color,{w,a,f}), rect, circ, card, arrow, pill, note, check, FU(l,t0,svg) fade-up at local time t0, eo/ez easing, clamp, lerp, f1. 1920x1080 canvas. */
SC[0]=(t,l)=>FU(l,.2,T('My lesson',100,400,110,NAVY,{w:700,f:'P'}))+FU(l,.6,rect(104,430,420,12,6,YEL));
SC[1]=(t,l)=>card(80,170,960,640,'#fff',22)+FU(l,1,T('Explain with a picture',120,240,36,NAVY,{w:700}));
SC[2]=(t,l)=>FU(l,.5,card(100,190,1100,116,'#fff',22)+check(160,248,BLUE,26)+T('You did it',210,262,36,NAVY,{w:700}));
