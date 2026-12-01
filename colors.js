/* D-15 values below are provisional and unverified. Do not use as formal research data. */
const D15_DATA_STATUS = "PROVISIONAL_UNVERIFIED";
const D15_RGB_COLOR_SPACE = "sRGB_8BIT_ASSUMED_FROM_MUNSELL_CONVERTER";
const D15_SWATCHES = [
  {id:0,munsell:"10B 5/6",rgb:[72,128,160],lab:[52,34,20],chartPoint:[.64,.33]},
  {id:1,munsell:"5B 5/4",rgb:[80,129,142],lab:[54,31,16],chartPoint:[.61,.34]},
  {id:2,munsell:"10BG 5/4",rgb:[75,130,135],lab:[56,28,12],chartPoint:[.58,.36]},
  {id:3,munsell:"5BG 5/4",rgb:[75,131,126],lab:[58,24,8],chartPoint:[.55,.38]},
  {id:4,munsell:"10G 5/4",rgb:[79,132,117],lab:[60,19,4],chartPoint:[.52,.40]},
  {id:5,munsell:"5G 5/4",rgb:[84,131,109],lab:[62,14,1],chartPoint:[.49,.41]},
  {id:6,munsell:"10GY 5/4",rgb:[97,130,95],lab:[63,8,-3],chartPoint:[.46,.42]},
  {id:7,munsell:"5GY 5/4",rgb:[114,127,80],lab:[64,2,-7],chartPoint:[.43,.42]},
  {id:8,munsell:"5Y 5/4",rgb:[136,121,72],lab:[63,-4,-11],chartPoint:[.40,.41]},
  {id:9,munsell:"10YR 5/4",rgb:[146,116,79],lab:[61,-10,-14],chartPoint:[.38,.39]},
  {id:10,munsell:"2.5YR 5/4",rgb:[154,112,94],lab:[59,-16,-15],chartPoint:[.36,.37]},
  {id:11,munsell:"7.5R 5/4",rgb:[155,110,104],lab:[57,-22,-12],chartPoint:[.35,.34]},
  {id:12,munsell:"2.5R 5/4",rgb:[154,110,112],lab:[55,-27,-7],chartPoint:[.36,.31]},
  {id:13,munsell:"5RP 5/4",rgb:[149,111,124],lab:[53,-29,0],chartPoint:[.39,.29]},
  {id:14,munsell:"10P 5/4",rgb:[142,113,134],lab:[52,-27,8],chartPoint:[.44,.28]},
  {id:15,munsell:"5P 5/4",rgb:[132,115,142],lab:[51,-22,15],chartPoint:[.50,.29]}
].map(swatch => ({...swatch,capNumber:swatch.id===0?"P":swatch.id,source:"USER_PROVIDED_MUNSELL",displayColorSource:D15_RGB_COLOR_SPACE}));
const LAB_LEVELS = { 3:{L:[51,54,57,60,63,66,69],A:[11,14,17,20,23,26,29],B:[11,14,17,20,23,26,29]}, 5:{L:[45,50,55,60,65,70,75],A:[5,10,15,20,25,30,35],B:[5,10,15,20,25,30,35]} };
function labToXyz([L,a,b]) { const fy=(L+16)/116, fx=fy+a/500, fz=fy-b/200, e=216/24389, k=24389/27; const inv=v=>v**3>e?v**3:(116*v-16)/k; return [95.047*inv(fx),100*inv(fy),108.883*inv(fz)]; }
function xyzToSrgb([x,y,z]) { const X=x/100,Y=y/100,Z=z/100, l=[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.204*Y+1.057*Z], enc=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055, rgb=l.map(enc).map(v=>Math.round(Math.max(0,Math.min(1,v))*255)); return {rgb,hex:`#${rgb.map(v=>v.toString(16).padStart(2,"0")).join("")}`,inGamut:l.every(v=>v>=0&&v<=1)}; }
function labToColor(lab) { const xyz=labToXyz(lab); return {lab,xyz,...xyzToSrgb(xyz)}; }
function huePreview(hue) { const s=.5, l=.5, c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((hue/60)%2-1)), m=l-c/2, rgb=hue<60?[c,x,0]:hue<120?[x,c,0]:hue<180?[0,c,x]:hue<240?[0,x,c]:hue<300?[x,0,c]:[c,0,x]; return `#${rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join("")}`; }
function rgbToHex([r,g,b]) { return `#${[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("")}`; }
function getD15Colors() { return D15_SWATCHES.map(s=>({...s,...labToColor(s.lab),hex:rgbToHex(s.rgb)})); }
function getLabSwatches(axis,level) { return LAB_LEVELS[level][axis].map((v,id)=>{const lab=axis==="L"?[v,0,0]:axis==="A"?[60,v,0]:[60,0,v];return {id,axis,level,...labToColor(lab)};}); }
if (typeof console !== "undefined") {
  [...getD15Colors(), ...Object.keys(LAB_LEVELS).flatMap(level => Object.keys(LAB_LEVELS[level]).flatMap(axis => getLabSwatches(axis, level)))].forEach(swatch => {
    if (!swatch.inGamut) console.warn("色域外の色票です。研究用データとして使用する前に確認してください。", swatch);
  });
}
