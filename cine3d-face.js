"use strict";
/* ===== what everybody feels, and when (used by cine3d.js) =====
   What somebody does already has its faces (FACE3.FEEL). This file adds the story: they chat while all is well, their faces fall the moment it happens
   (each a little sooner or later than the next), they wonder what he is up to as he starts, pull a face at every blow, hope, light up when it works and
   groan when it does not. One list of moments for each person, worked out once for the film; at any time t the face is that list read at t.
   · R.tone(t)      how things stand, for whoever just stands there: calm, bad, good, lost
   · R.feel(v,t,P)  the moments laid over the face v: they swell up and fade again */
const CFACE=(()=>{
const I=()=>FACE3.I,cl=(v,a,b)=>v<a?a:v>b?b:v,ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u),hsh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)};
const S=s=>s.split(" "),
 // the first look on a face when it happens, by what kind of thing it is; what they think as he starts; what they make of each deed; the end
 HIT={any:S("shock gasp disbelief ow fear shock"),smell:S("smelly disgust smelly ow"),anger:S("disbelief shock furious shout"),funny:S("shock giggle disbelief laugh")},
 WONDER=S("think doubt confused hope doubt awe disbelief"),ODD=S("disbelief confused giggle doubt smirk shock"),WIN0=S("awe shock gasp joy awe"),WIN1=S("joy laugh joy relief grin warm joy"),
 LOSE0=S("shock wince ow fear disbelief"),LOSE1=S("disbelief sad annoyed smirk laugh deadpan annoyed"),HOPE=S("hope hope awe worry"),
 LAID=/^(faint|sleep)$/;
function make(X){const {W,F,intro,people}=X,H=W.hero&&W.hero.A,hit=F.hit||0,win=!!F.win,fin=F.dur<1e8?F.dur:1e9;
 const at=(c,t)=>CF.posAt(c,t),st=(c,t)=>(CF.stepAt(c.Q,t)||{}).v||"stand";
 // (something here stinks: from when to when)
 const smells=(F.fx||[]).filter(f=>f.kind==="smell").map(f=>({t0:f.t0,t1:f.t1}));if(/ريح[ةه]|خايس|عفن|تعفن|نتن|مجاري|بيارة/.test(X.story||""))smells.push({t0:intro?hit:-1,t1:intro?1e9:hit||1e9});
 const blows=(F.wob||[]).filter(w=>w.k==="hit"||w.k==="pay"&&w.v).map(w=>({t:w.k==="pay"?w.t:w.t0,A:w.A})).sort((a,b)=>a.t-b.t);
 const works=(F.works||[]).filter(w=>w.c&&w.c.A.per).slice().sort((a,b)=>a.t0-b.t0);
 people.forEach((c,ci)=>{const A=c.A,R=A.I.R;if(!R.f3)return;const s0=hsh((A.k||"")+"|"+ci+"|"+(F.seed||"")+"|"+(F.dur<1e8?F.dur.toFixed(1):"i")),me=A===H,E=[];let n=s0;
  const pick=L=>{n=Math.imul(n^(n>>>13),1274126177)>>>0;return L[n%L.length]},add=(t0,t1,ex,k,a,z)=>{if(t1>t0)E.push({t0,t1,v:FACE3.vec(ex),k:k==null?1:k,a:a||.13,z:z||.38})},late=()=>.04+((n>>>5)%9)*.035;
  const lying=t=>LAID.test(st(c,t));
  if(intro){R.tone=t=>t<hit-.05?"calm":"bad";
   if(hit>0&&!lying(hit+.4)){const p=at(c,hit),stink=smells.some(q=>q.t0<hit+1.5&&q.t1>hit),h0=/angry|point/.test(st(c,hit+.6))?HIT.anger:/laugh|film/.test(st(c,hit+.6))?HIT.funny:HIT.any,d=late();
    add(hit+d,hit+d+.95,pick(stink?HIT.smell:h0),1,.09,.5);
    // (a second look, once it has sunk in: is this really happening?)
    if(ci%3===1)add(hit+3.1+d,hit+4.3+d,pick(S("disbelief worry gasp annoyed")),.8,.2,.5)}}
  else{const t0=F.in0||0;R.tone=t=>t<hit?"bad":win?"good":"lost";
   if(me){if(hit){add(hit-.55,hit,win?"hope":"hope",.8,.2,.1);
     if(win){add(hit+.02,hit+.75,"awe",1,.08,.3);add(hit+.75,hit+2.6,pick(S("joy laugh proud grin")),1,.25,.6);add(Math.max(hit+2.8,fin-1.9),fin+9,pick(S("smirk proud grin smirk")),1,.4,.3)}
     else{add(hit+.02,hit+.8,pick(S("ow shock wince fear")),1,.08,.3);add(hit+.85,hit+2.7,pick(S("shy disbelief worry shy")),1,.3,.5);add(Math.max(hit+2.9,fin-1.8),fin+9,pick(S("deadpan shy smirk deadpan")),1,.4,.3)}}}
   else{let last=-9;
    works.forEach((w,i)=>{if(w.c===c||w.T===A)return;const t=w.t0+.15+late();if(t<last+1.3||t>hit-.3||lying(t))return;const near=i===works.length-1&&win;add(t,Math.min(w.t1+.3,t+2.1),pick(near?HOPE:i%3===2?ODD:WONDER),.9,.22,.5);last=t+1});
    if(hit&&!lying(hit+.5)){const d=late();if(win){add(hit+d,hit+d+.7,pick(WIN0),1,.1,.3);add(hit+d+.72,hit+d+2.8,pick(WIN1),.95,.3,.7)}else{add(hit+d,hit+d+.75,pick(LOSE0),1,.09,.35);add(hit+d+.8,hit+d+3,pick(LOSE1),.95,.35,.7)}}}}
  // (at every blow near him he pulls a face, less and less as they go on)
  blows.forEach((b,i)=>{const run=i&&b.t-blows[i-1].t<1.6;if(run&&i%3)return;if(me&&!intro)return;const p=at(c,b.t),q=F.cueOf&&F.cueOf(b.A)?at(F.cueOf(b.A),b.t):null;if(!q||Math.hypot(p.x-q.x,p.z-q.z)>5||lying(b.t)||hit&&Math.abs(b.t-hit)<.5)return;add(b.t+.01,b.t+.42,run?"wince":pick(S("wince ow wince")),run?.6:.95,.06,.3)});
  // (whoever is told something listens; a question on his own lips lifts his brows)
  for(const b of F.bubs||[]){if(b.who===A&&/[؟?]/.test(String(b.txt||"")))add(b.t0,b.t1,"doubt",.45,.15,.3)}
  E.sort((a,b)=>a.t0-b.t0);if(E.length||smells.length)R.feel=(v,tt)=>{const t=tt-(A.I.ph||0);
   for(const q of smells){if(me||t<q.t0+.5||t>q.t1||lying(t))continue;const k=Math.min(1,(t-q.t0-.5)/.6,(q.t1-t)/.5)*(.35+.35*Math.sin(t*.9+ci*2));if(k>0)FACE3.lerp(v,v,FACE3.vec("smelly"),k*(hit&&!intro&&win&&t>hit?0:1))}
   for(const e of E){if(t<e.t0||t>e.t1+e.z)continue;const k=e.k*ez((t-e.t0)/e.a)*(1-ez((t-e.t1)/e.z));if(k>0)FACE3.lerp(v,v,e.v,k)}}});
 people.forEach(c=>{const R=c.A.I.R;if(R.f3){R.lazy=1;/* (each his own blinks and glances, also when two are cut from the same cloth) */R.fs=((R.fs||0)+(hsh(c.A.k+people.indexOf(c))%97)*.37)%19}})}
return{make}})();
if(typeof module!=="undefined")module.exports=CFACE;
