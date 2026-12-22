/* Layered boolean model, shared by scenes and labs. 1-D slice along x (nm). Layer M1 = A: 12..38, layer M2 = B: 22..50. */
const BA=[12,38],BB=[22,50],WMIN=40,HGT=40;
const inA=x=>x>=BA[0]&&x<BA[1]?1:0, inB=x=>x>=BB[0]&&x<BB[1]?1:0;
const OPS={AND:(a,b)=>a&&b,OR:(a,b)=>a||b,'AND-NOT':(a,b)=>a&&!b,XOR:(a,b)=>a!==b};
const opOut=(op,x)=>OPS[op](inA(x),inB(x))?1:0;
const REG=[[12,22,'A only'],[22,38,'A and B'],[38,50,'B only']];
const drcErr=w=>Math.max(0,WMIN-w)*HGT;       /* 26 nm -> 560 nm^2 */
