const DUR=105;
const SL=[
 {s:0,e:7,title:'Layered boolean'},
 {s:7,e:20,title:'The idea'},
 {s:20,e:33,title:'AND and OR'},
 {s:33,e:43,title:'AND-NOT'},
 {s:43,e:60,title:'Sweep line'},
 {s:60,e:76,title:'DRC min width'},
 {s:76,e:85,title:'Implement track'},
 {s:85,e:98,title:'Pitfalls'},
 {s:98,e:DUR,title:'Your turn'}];
const CAP=[
[0.8,6.4,"Layered boolean operations. Chip tools combine layers with AND, OR and AND NOT."],
[7.6,13,"Foundries check billions of rectangles, so they combine layers with boolean set operations."],
[13.4,19.2,"Example: a via V covered by M1 and not by M2 is one AND NOT hit."],
[20.6,26,"AND finds where two layers overlap, ideal for finding valid contacts."],
[26.4,32.2,"OR merges touching shapes into one polygon before spacing checks."],
[33.6,38.5,"AND NOT subtracts layer B from layer A."],
[38.8,42.2,"Any leftover area is a violation marker."],
[43.6,49.5,"A sweep line scans left to right. Entering edges add one, exiting edges subtract one."],
[50,59,"At each x, the counts in A and in B decide the output. Over A only, AND NOT emits an error."],
[60.6,67,"Real rules use this. Minimum width is 40 nanometers, but M1 A is only 26."],
[67.4,75,"The AND NOT leftover is an error area of 560. Widen M1 until it collapses to zero."],
[76.6,84.4,"In code: call layered boolean with and not, then assert exactly one hit on V."],
[85.6,91.5,"Pitfall one: overlap is not containment. A via sticking out of M1 is not covered."],
[92,97,"Pitfall two: swapping AND with AND NOT flips the result."],
[98.6,104.2,"Your turn: pick the operator, sweep, and fix the width. Next: the full match engine pass."]];
const BUB=[[1,"Hi! I'm Pip!",'h'],[7.8,'Combine layers','h'],[13.6,'One hit','s'],[20.8,'AND = overlap','h'],[26.6,'OR = merge','h'],[33.8,'A minus B','h'],[43.8,'Sweep line','h'],[50.2,'Count +1 / -1','h'],[60.8,'Too narrow!','w'],[67.6,'Error 560','w'],[76.8,'One call','h'],[85.8,'Watch out!','w'],[98.8,'Next: match engine','h']];
