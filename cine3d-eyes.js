"use strict";
/* ===== eyes and heads (used by cine3d.js) =====
   Everybody looks at what matters at that moment: he looks at what his hands are doing, and a moment earlier at what he is about to touch; the others
   follow his hands, look at the thing when it comes right (F.eye), flinch at every blow. The eyes go first, the head comes after, the pose keeps the rest.
   Where everybody looks is worked out once for the whole film on a grid of tenths of a second and smoothed there: seeking shows what playing shows. */
const CEYE=(()=>{
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,u)=>a+(b-a)*u,GD=.1;
// how much of the head is free to look about in a pose (the rest belongs to the pose)
const FREE={sleep:0,faint:0,cry:0,spin:0,hop:.3,dance:.15,eat:.35,drink:.4,cheer:.35,laugh:.4,run:.35,walk:.55,panic:.6,hide:.4,wave:.6,phone:.7,film:.75,clap:.85,stand:1,sit:1,sitf:1,talk:.9,point:.9,look:.5,oops:.4,sorry:.2,pray:0,cross:1,hips:1,clasp:1,chin:.8,scratch:.8,watch:.1,idea:.7,sabr:.9,wesh:.9,khashm:.6,heart:.5,palm:.15,yes:.5,ardah:.4,gossip:.35,selfie:.55,peek:.3,thumb:.9,ouch:.2,hug:.2,ride:.6};
function make(X){const {T,W,F,intro}=X,V=()=>new T.Vector3(),H=V(),D=V(),Q=new T.Quaternion(),REACH=X.reach,hc=W.hero&&F.cueOf(W.hero.A),foc=W.focus&&F.cueOf(W.focus);
 const PC=F.cues.filter(c=>c.A.per&&c.A.I.R&&c.A.I.R.head&&c.A.I.R.spine),N=Math.ceil(((F.dur<1e8?F.dur:F.acted+4)+1)/GD)+2,GR=new Map();
 const mid=(c,t)=>{const p=CF.posAt(c,t),A=c.A;if(A.per)return[p.x,(p.y||0)+A.I.h*(A.I.g.scale.x||1)*(/^(sit|sitf)/.test((CF.stepAt(c.Q,t)||{}).v||"")?.72:.9),p.z];const h=A.I.h*(A.I.g.scale.y||1);return[p.x,(p.y||0)+Math.min(h*.55,2.2),p.z]};
 const gone=(c,t)=>!c||c.gone||(c.hid||[]).some(h=>t>=h[0]&&t<h[1]);
 const works=REACH?REACH.works.filter(w=>w.at||w.TG).slice().sort((a,b)=>a.t0-b.t0):[];
 const ptOf=w=>w.TG&&w.TG.length&&w.TG[0][0]&&w.TG[0][0].p?[w.TG[0][0].p.x,w.TG[0][0].p.y,w.TG[0][0].p.z]:w.at&&w.at.p?[w.at.p.x,w.at.p.y,w.at.p.z]:null;
 // what c looks at, at t: a point, or null (straight ahead)
 function poi(c,t){
  for(const e of(F.eye||[]))if(t>=e.t0&&t<e.t1&&(!e.who||e.who.includes(c.A))){if(e.p)return e.p;if(e.c&&e.c!==c&&!gone(e.c,t))return mid(e.c,t)}
  if(intro){const f=foc&&foc!==c&&!gone(foc,t)?foc:null;return f?mid(f,t):null}
  const mine=REACH&&REACH.touch(c,t);if(mine)return mine;
  const nx=works.find(w=>(w.c||hc)===c&&w.t0>t&&w.t0-t<1.3);if(nx){const p=ptOf(nx);if(p)return p}
  if(c===hc){if(F.hit&&t>F.hit)return null;return foc&&foc!==c&&!gone(foc,t)?mid(foc,t):null}
  if(hc&&!gone(hc,t)){const h=REACH&&REACH.touch(hc,t);if(h)return h;const o=works.find(w=>w.c&&w.c!==c&&REACH.touch(w.c,t));if(o)return REACH.touch(o.c,t);return mid(hc,t)}
  return null}
 function track(c){let g=GR.get(c);if(g)return g;g={p:new Float32Array(N*3),w:new Float32Array(N)};let P=null,w=0;
  for(let i=0;i<N;i++){const t=i*GD,q=poi(c,t+.12),st=(CF.stepAt(c.Q,t+.1)||{}).v||"stand",f=W.LYING.test(st)?0:FREE[st]!=null?FREE[st]:.7;const k=q?f*(intro?.75:1):0;
   if(q){if(!P)P=q.slice();else{const d=Math.hypot(q[0]-P[0],q[1]-P[1],q[2]-P[2]),u=cl(.42+.1/(d+.2),0,1);for(let j=0;j<3;j++)P[j]=mix(P[j],q[j],u)}}
   w=mix(w,k,k<w?.5:.36);const z=P||[0,1.5,6];g.p[i*3]=z[0];g.p[i*3+1]=z[1];g.p[i*3+2]=z[2];g.w[i]=w}
  GR.set(c,g);return g}
 // the blows struck in this film, for whoever stands near
 const HIT=(F.wob||[]).filter(w=>w.k==="hit"||w.k==="pay"&&w.v).map(w=>({t:w.k==="pay"?w.t:w.t0,A:w.A})).sort((a,b)=>a.t-b.t);HIT.forEach((h,i)=>{h.n=i&&h.t-HIT[i-1].t<1.6?HIT[i-1].n+1:0});
 function frame(t){for(const c of PC){const I=c.A.I,R=I.R;if(!I.g.visible)continue;const g=track(c),x=cl(t/GD,0,N-1.001),i=x|0,u=x-i,w=mix(g.w[i],g.w[i+1],u),h=R.head;
   if(c!==hc)for(const q of HIT){const v=t-q.t;if(v<0||v>.42)continue;const p=CF.posAt(c,t),b=CF.posAt(F.cueOf(q.A),t);if(Math.hypot(p.x-b.x,p.z-b.z)>4.2)continue;const s=Math.sin(Math.min(1,v/.42)*Math.PI)*(q.n?q.n>2?.25:.45:1);R.spine.rotation.x-=.1*s;if(R.f3){const f=R.f3.v,I=FACE3.I,k=Math.min(1,v/.06)*(1-cl((v-.12)/.2,0,1));for(const e of["L","R"]){f[I["u"+e]]=mix(f[I["u"+e]],-.1,k);f[I["l"+e]]=mix(f[I["l"+e]],-.13,k)}f[I.bL]-=.03*k;f[I.bR]-=.03*k}break}
   if(w<.03)continue;R.spine.updateWorldMatrix(true,false);h.getWorldPosition(H);R.spine.getWorldQuaternion(Q).invert();
   D.set(mix(g.p[i*3],g.p[i*3+3],u)-H.x,mix(g.p[i*3+1],g.p[i*3+4],u)-H.y-.3*(I.g.scale.y||1),mix(g.p[i*3+2],g.p[i*3+5],u)-H.z);if(D.lengthSq()<.04)continue;D.applyQuaternion(Q);
   const yw=Math.atan2(D.x,D.z),pt=-Math.atan2(D.y,Math.hypot(D.x,D.z)),ay=Math.abs(yw),bk=ay>1.95?Math.max(0,1-(ay-1.95)/.6):1,k=w*bk;if(k<.03)continue;
   const hy=cl(yw*.82,-.86,.86),hx=cl(pt*.8,-.4,.5);h.rotation.y=mix(h.rotation.y,hy,k);h.rotation.x=mix(h.rotation.x,hx,k*.85);
   if(R.drape)R.drape.rotation.x=mix(R.drape.rotation.x,cl(-(R.spine.rotation.x+h.rotation.x)*.6,-.4,.34),k);
   if(R.f3){const f=R.f3.v,I=FACE3.I;f[I.gx]=mix(f[I.gx],f[I.gx]*.3+cl((yw-h.rotation.y)*1.5,-1.25,1.25),k);f[I.gy]=mix(f[I.gy],f[I.gy]*.3+cl((h.rotation.x-pt)*1.3,-1,1),k)}
   if(R.F&&R.F.iris&&R.F.iris.visible){R.F.iris.position.x=mix(R.F.iris.position.x,cl((yw-h.rotation.y)*.05,-.03,.03),k);R.F.iris.position.y+=cl((h.rotation.x-pt)*.04,-.022,.022)*k}}}
 return{frame,track}}
return{make}})();
