/* Self-contained color-matching experiment. It uses the original image only to
 * calculate a fixed per-pixel Lab shadow distribution; every redraw starts from
 * that distribution and never from the preceding rendered frame. */
const baseStyle=document.createElement("link");baseStyle.rel="stylesheet";baseStyle.href="style.css?v=20261211-restore";
document.head.appendChild(baseStyle);
const matchingStyle=document.createElement("link");
matchingStyle.rel="stylesheet";
matchingStyle.href="matching.css?v=20261211-5";
document.head.appendChild(matchingStyle);
const matchingTutorialStyle=document.createElement("style");
matchingTutorialStyle.textContent='.matching-pair{gap:24px}.matching-limit-note{color:#c00;font-size:14px;font-weight:700;margin-left:auto;margin-right:16px}.tutorial-circles{display:flex;justify-content:center;gap:24px;margin:24px auto 30px}.tutorial-circle{width:120px;height:120px;border-radius:50%}.tutorial-circle.left{background:#777}.tutorial-circle.right{background:#bbb}.tutorial-note{color:#c00;font-weight:700}.tutorial-panel{max-width:760px;text-align:center}';
document.head.appendChild(matchingTutorialStyle);
const matchingState={phase:"idle",trials:[],index:0,trial:null,lab:null,shadow:null,timer:null,grayTimer:null,startedAt:null,finalLab:null};
window.matchingState=matchingState;
function matchingPauseOnLeave(){if(matchingState.phase==="observe")pauseMatching()}
document.addEventListener("visibilitychange",matchingPauseOnLeave);
window.addEventListener("pagehide",matchingPauseOnLeave);
window.addEventListener("pageshow",()=>{if(matchingState.phase==="pause")show("matching-pause")});
const matchingAxes=["L","a","b"];
const matchingLabels={L:"明るさ",a:"赤・緑方向",b:"黄・青方向"};
const matchingUnits={L:["暗い","明るい"],a:["緑寄り","赤寄り"],b:["青寄り","黄寄り"]};
function matchingRgbToLab([r,g,b]){const lin=v=>{v/=255;
return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
const [R,G,B]=[r,g,b].map(lin);
const x=(R*.4124+G*.3576+B*.1805)/.95047,y=(R*.2126+G*.7152+B*.0722),z=(R*.0193+G*.1192+B*.9505)/1.08883;
const f=v=>v>.008856?v**(1/3):7.787*v+16/116;
return [116*f(y)-16,500*(f(x)-f(y)),200*(f(y)-f(z))]}
function matchingLabRgb(lab){const [x,y,z]=labToXyz(lab),X=x/100,Y=y/100,Z=z/100;
const q=[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.204*Y+1.057*Z];
const enc=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
return {linear:q,rgb:q.map(v=>Math.round(Math.max(0,Math.min(1,enc(v)))*255))}}
function matchingInGamut(lab){const q=matchingLabRgb(lab).linear;
return q.every(v=>v>=-1e-7&&v<=1.0000001)}
function matchingLoadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error(src));img.src=src})}
function matchingTrials(){const a=CONFIG.matching.randomizeTrials?shuffle(CONFIG.matching.stimuli):[...CONFIG.matching.stimuli];
return a.map((s,i)=>({...s,order:i+1}))}
function matchingEnsureTutorial(){if($("matching-tutorial"))return;
const section=document.createElement("section");section.id="matching-tutorial";section.className="screen";section.innerHTML='<div class="panel tutorial-panel"><p class="eyebrow">TUTORIAL</p><h2>操作チュートリアル</h2><p>左右の円が同じ色に見えるように、スライダーを動かしてみてください。</p><div class="tutorial-circles"><div class="tutorial-circle left"></div><div class="tutorial-circle right"></div></div><div id="tutorial-sliders" class="matching-sliders"></div><p class="tutorial-note">チュートリアルには制限時間がありません。本番では1問につき30秒です。30秒より前に操作を終了したい場合は「調整を終了する」というボタンを押してください</p><button id="tutorial-finish-button" class="primary">チュートリアルを終了して本番へ</button></div>';
document.body.appendChild(section);
const box=$("tutorial-sliders");["明るさ","赤・緑方向","黄・青方向"].forEach((label,i)=>{const row=document.createElement("div");
row.className="matching-slider-row";
row.innerHTML=`<label>${label}</label><input type="range" min="-100" max="100" step="0.5" value="0"><div class="slider-ends"><span>${i===0?"暗い":i===1?"緑寄り":"青寄り"}</span><output>0</output><span>${i===0?"明るい":i===1?"赤寄り":"黄寄り"}</span></div>`;
const input=row.querySelector("input"),circle=section.querySelector(".tutorial-circle.right"),output=row.querySelector("output");
input.oninput=()=>{output.textContent=input.value;
const v=Number(input.value);circle.style.background=i===0?`rgb(${Math.max(0,Math.min(255,187+v))},${Math.max(0,Math.min(255,187+v))},${Math.max(0,Math.min(255,187+v))})`:i===1?`rgb(${Math.max(0,Math.min(255,187+v))},${Math.max(0,Math.min(255,187-v))},${Math.max(0,Math.min(255,187-v))})`:`rgb(${Math.max(0,Math.min(255,187-v/2))},${Math.max(0,Math.min(255,187-v/2))},${Math.max(0,Math.min(255,187+v))})`};
box.appendChild(row)});
$("tutorial-finish-button").onclick=()=>{matchingState.index=0;
matchingState.trial=matchingState.trials[0];
matchingStartTrial()}}
function matchingStartTutorial(){matchingEnsureTutorial();
show("matching-tutorial")}
async function matchingPreflight(){const paths=CONFIG.matching.stimuli.flatMap(s=>[s.reference,s.source]);
const missing=[];for(const path of paths){try{const img=await matchingLoadImage(path);
if(img.naturalWidth!==CONFIG.matching.imageSize||img.naturalHeight!==CONFIG.matching.imageSize)missing.push(`${path}（${img.naturalWidth}×${img.naturalHeight}）`)}catch{missing.push(path)}}return missing}
function matchingBuildShadow(img){const c=document.createElement("canvas");c.width=c.height=CONFIG.matching.imageSize;
const x=c.getContext("2d");x.drawImage(img,0,0);
const data=x.getImageData(0,0,c.width,c.height),b=CONFIG.matching.ball,rr=b.radius*b.radius,inner=(b.radius-1)*(b.radius-1),pixels=[],mean=[0,0,0],source=data.data;for(let y=0;y<c.height;y++)for(let x0=0;x0<c.width;x0++){const d=(x0-b.centerX)**2+(y-b.centerY)**2;
if(d>rr)continue;
const p=(y*c.width+x0)*4,lab=matchingRgbToLab(source.slice(p,p+3));pixels.push({p,lab,alpha:d<=inner?1:Math.max(0,Math.min(1,(b.radius+0.5-Math.sqrt(d))))});
if(d<=inner){mean[0]+=lab[0];mean[1]+=lab[1];mean[2]+=lab[2]}}const n=pixels.filter(v=>v.alpha===1).length;
const representative=mean.map(v=>v/n);pixels.forEach(v=>v.delta=v.lab.map((q,i)=>q-representative[i]));
return{canvas:c,base:data,pixels,representative}}
function matchingRange(axis){const t=matchingState.trial,base=matchingState.lab.slice(),idx=matchingAxes.indexOf(axis),center=CONFIG.matching.initialLab[t.condition][idx],step=CONFIG.matching.sliderStep,lo=idx===0?0:Math.max(-128,center-CONFIG.matching.sliderRange),hi=idx===0?100:Math.min(127,center+CONFIG.matching.sliderRange);
if(CONFIG.matching.allowOutOfGamutRounding)return{min:lo,max:hi};
const valid=[];for(let v=lo;v<=hi+1e-8;v+=step){const candidate=base.slice();candidate[idx]=v;
if(matchingState.shadow.pixels.every(p=>matchingInGamut(candidate.map((q,i)=>q+p.delta[i]))))valid.push(Number(v.toFixed(3)))}return valid.length?{min:Math.min(...valid),max:Math.max(...valid)}:null}
function matchingDraw(canvas,lab){const ctx=canvas.getContext("2d"),out=new Uint8ClampedArray(matchingState.shadow.base.data);for(const p of matchingState.shadow.pixels){const rgb=matchingLabRgb(lab.map((q,i)=>q+p.delta[i])).rgb;for(let i=0;i<3;i++)out[p.p+i]=Math.round(out[p.p+i]*(1-p.alpha)+rgb[i]*p.alpha)}ctx.putImageData(new ImageData(out,canvas.width,canvas.height),0,0)}
function matchingMakeSliders(){const box=$("matching-sliders");
box.innerHTML="";for(const [i,axis] of matchingAxes.entries()){const row=document.createElement("div");
row.className="matching-slider-row";
const label=document.createElement("label");label.textContent=matchingLabels[axis];
const range=matchingRange(axis)||{min:0,max:0};
const input=document.createElement("input");
input.type="range";
input.step=CONFIG.matching.sliderStep;
input.min=range.min;
input.max=range.max;
input.value=matchingState.lab[i];
input.dataset.axis=axis;
const ends=document.createElement("div");ends.className="slider-ends";ends.innerHTML=`<span>${matchingUnits[axis][0]}</span><output></output><span>${matchingUnits[axis][1]}</span>`;
const output=ends.querySelector("output");
const update=()=>{matchingState.lab[i]=Number(input.value);
matchingDraw($("matching-canvas"),matchingState.lab)};
input.oninput=update;
row.append(label,input,ends);
box.appendChild(row)}}
function matchingResetTrial(){matchingState.lab=[...CONFIG.matching.initialLab[matchingState.trial.condition]];
matchingState.finalLab=null}
async function matchingBeginObserve(){clearTimeout(matchingState.grayTimer);
matchingState.sourceImage=matchingState.sourceImage||await matchingLoadImage(matchingState.trial.source);
matchingState.startedAt=performance.now();
$("matching-reference").src=matchingState.trial.reference;
matchingState.shadow=matchingBuildShadow(matchingState.sourceImage);
matchingState.phase="observe";
matchingMakeSliders();
matchingDraw($("matching-canvas"),matchingState.lab);
show("matching-observe");
const end=matchingState.startedAt+CONFIG.matching.observationTime;
matchingState.timer=setInterval(()=>{$("matching-timer").textContent=`残り ${Math.max(0,Math.ceil((end-performance.now())/1000))} 秒`;
if(performance.now()>=end)matchingFinish()},100)}
function matchingStartTrial(){clearInterval(matchingState.timer);
matchingResetTrial();
matchingState.sourceImage=null;
$("matching-rest-progress").textContent=`問題 ${matchingState.index+1} / ${matchingState.trials.length}`;
$("matching-progress").textContent=`問題 ${matchingState.index+1} / ${matchingState.trials.length}`;
if(CONFIG.matching.restTime>0){matchingState.phase="gray";
show("matching-gray");
matchingState.grayTimer=setTimeout(matchingBeginObserve,CONFIG.matching.restTime)}else{matchingBeginObserve()}}
function matchingFinish(){if(matchingState.phase!=="observe")return;clearInterval(matchingState.timer);
matchingState.phase="confirm";
matchingState.finalLab=[...matchingState.lab];
const src=$("matching-canvas"),dst=$("matching-confirm-canvas");dst.getContext("2d").drawImage(src,0,0);
show("matching-confirm")}
function pauseMatching(){if(matchingState.phase!=="observe")return;clearInterval(matchingState.timer);clearTimeout(matchingState.grayTimer);
matchingState.phase="pause";
matchingResetTrial();
show("matching-pause")}
function matchingResume(){
  if(!matchingState.trial||matchingState.index>=matchingState.trials.length)return;
  matchingStartTrial()
}
function matchingConfirm(yes){if(!yes){matchingStartTrial();
return}matchingState.trial.answer=[...matchingState.finalLab];
matchingState.index++;
if(matchingState.index>=matchingState.trials.length){state.experiment={startedAt:new Date().toISOString(),completedAt:null,mode:"matching"};finishMatchingExperiment()}else{matchingState.trial=matchingState.trials[matchingState.index];
matchingStartTrial()}}
function finishMatchingExperiment(){state.experiment.completedAt=new Date().toISOString();state.pendingPayload=buildMatchingPayload();localStorage.setItem(`color-study-${state.subjectId}`,JSON.stringify(state.pendingPayload));sendPayload()}
function buildMatchingPayload(){return{schemaVersion:1,participant:{subjectId:state.subjectId,age:state.demographics.age,gender:state.demographics.gender,startedAt:state.experiment.startedAt,completedAt:state.experiment.completedAt,mode:"matching",experimentType:"matching",configVersion:CONFIG.version,completed:true,visionCheckSkipped:window.SKIP_VISION_CHECK},colorVision:state.colorVision,trials:matchingState.trials.map((t,i)=>({participantId:state.subjectId,condition:t.condition,trialId:t.id,order:i+1,lab:t.answer}))}}
function startMatching(){matchingState.trials=matchingTrials();
matchingState.index=0;
matchingState.trial=matchingState.trials[0];
matchingPreflight().then(missing=>{if(missing.length){$("matching-status").textContent=`不足またはサイズ不一致の画像があります：${missing.join(", ")}。画像を追加してから再読み込みしてください。`;
$("matching-start-button").disabled=true;
return}matchingStartTutorial()})}
setTimeout(()=>{if(!window.MATCHING_MODE)return;
$("continue-button").onclick=()=>{show("matching-intro");startMatching()};
$("matching-start-button").onclick=()=>{$("matching-status").textContent="";
matchingStartTutorial()};
$("matching-begin-button").onclick=matchingStartTrial;
// Assign these handlers directly. Safari can restore a page from its back/forward
// cache with delegated click targets in a stale state, making the controls look
// clickable while the document-level handler is no longer reached.
$("matching-finish-button").onclick=event=>{event.preventDefault();matchingFinish()};
$("matching-pause-button").onclick=event=>{event.preventDefault();pauseMatching()};
$("matching-resume-button").onclick=matchingResume;
$("matching-yes-button").onclick=()=>matchingConfirm(true);
$("matching-no-button").onclick=()=>matchingConfirm(false);
$("practice-button").textContent="視覚検査を開始する";},0);
