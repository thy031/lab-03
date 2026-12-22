/* Scenes (SL), narration cues (CAP: [start,end,"text"]) and Pip bubbles (BUB: [time,"text",mood h|w]).
   Rule: every cue must end before its scene's end. Put a lab `at` ~0.6 s before the end of the scene it follows. */
const DUR=30;
const SL=[
 {s:0,e:12,title:'Title'},
 {s:12,e:24,title:'Step 1'},
 {s:24,e:DUR,title:'Recap'}];
const CAP=[
[.8,6,"Welcome! Today we learn one idea."],
[12.5,20,"Step 1: here is the idea in one sentence."],
[24.5,29,"Great job! That is the whole idea."]];
const BUB=[[1,"Hi! I'm Pip!",'h'],[12.5,'Step 1','h'],[24.5,'Well done!','h']];
