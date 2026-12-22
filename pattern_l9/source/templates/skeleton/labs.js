/* Labs. Each: {at: video second, title, intro, hint, build(kit)}. Use kit.drag(g,{x,y,onDrop(x,y)}) ; onDrop returns
   false (glide back) | true (stay) | {snap:[x,y]}. Call kit.say(text,'ok'|'bad') for feedback and kit.done() when passed.
   Canvas is 1000x560. See examples/van_ginneken/labs.js for place / bin / pick / compose / sandbox patterns. */
const LAB1={at:23.4,title:'Try it',intro:'Drag the yellow chip onto the target.',hint:'Drop it on the dashed box.',
 build(kit){const T0={x:560,y:200,w:300,h:120};kit.rect(T0.x,T0.y,T0.w,T0.h,{at:{'stroke-dasharray':'10 8',stroke:'#FFC400'}});kit.text(710,270,'target',{a:'middle'});
  const c=kit.chip('drag me',140);kit.drag(c,{x:80,y:260,onDrop(x,y){if(kit.hit(x+70,y,[T0])){kit.say('Correct!','ok');kit.done();return{snap:[T0.x+80,T0.y+60]}}kit.say('Not there. Try the dashed box.','bad');return false}})}};
const LABS=[LAB1];
