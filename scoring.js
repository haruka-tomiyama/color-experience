function calculateRankError(order) { return order.reduce((sum,id,index)=>sum+Math.abs(id-index),0); }
function isHuePass(crossings) { return crossings === CONFIG.huePassCrossings; }
function calculateSegmentCrossings(order,swatches) {
  // Provisional chart-coordinate intersection method; replace after formal D-15 method is verified.
  const p=order.map(id=>swatches.find(s=>s.id===id).chartPoint), o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const cross=(a,b,c,d)=>{const ab=o(a,b,c),ab2=o(a,b,d),cd=o(c,d,a),cd2=o(c,d,b);return ab*ab2<0&&cd*cd2<0;}; let n=0;
  for(let i=0;i<p.length-1;i++)for(let j=i+2;j<p.length-1;j++)if(!(i===0&&j===p.length-2)&&cross(p[i],p[i+1],p[j],p[j+1]))n++; return n;
}
function classifyABC(r) { const pass=isHuePass(r.hue.finalCrossings), e=[r.lab.L3,r.lab.A3,r.lab.B3], a=[r.lab.L5,r.lab.A5,r.lab.B5], needs=e.map(v=>v!=="NA"&&v>=CONFIG.labAdditionalThreshold); if(!pass||needs.some((v,i)=>v&&a[i]!=="NA"&&a[i]>=CONFIG.labAdditionalThreshold))return "C"; if(e.every(v=>v!=="NA"&&v<=CONFIG.labAcceptableError))return "A"; if(needs.every((v,i)=>!v||(a[i]!=="NA"&&a[i]<=CONFIG.labAcceptableError)))return "B"; return "C"; }
function encodeResult(r) {
  const asString = (value, formatter) => Array.isArray(value) ? formatter(value) : "NA";
  const hueOrder = value => asString(value, order => order.map(id => String(id).padStart(2, "0")).join(""));
  const labOrder = value => asString(value, order => order.join(""));
  return [["H1",r.hue.h1],["H2",r.hue.h2],["L3",r.lab.L3],["A3",r.lab.A3],["B3",r.lab.B3],["L5",r.lab.L5],["A5",r.lab.A5],["B5",r.lab.B5],["H1_ORDER",hueOrder(r.hue.h1Order)],["H2_ORDER",hueOrder(r.hue.h2Order)],["L3_ORDER",labOrder(r.lab.L3Order)],["A3_ORDER",labOrder(r.lab.A3Order)],["B3_ORDER",labOrder(r.lab.B3Order)],["L5_ORDER",labOrder(r.lab.L5Order)],["A5_ORDER",labOrder(r.lab.A5Order)],["B5_ORDER",labOrder(r.lab.B5Order)]].map(entry => entry.join(":")).join(";");
}
