"use strict";
/* ===== traffic (used by cine3d-life.js) =====
   A street with nobody else on it is no street. The sides of a street (env3d-sides.js) say where cars and people go:
     E.roads=[{p:[[x,z],…] the way, v: metres a second, gap: metres from car to car, k:"sedan suv …", seed,
               alt:[[x,z],…] another way some of them take (it begins with the same stretch),
               stop: how far along the way its stop line is, red: 1 (they wait there until the story lets them go) | 0 (they have green until then)}]
     E.walks=[{p, v, gap, y, seed}]   people on a pavement
   All of them are small models of a few hundred triangles drawn in one go for each kind, and like the film itself where each one is depends on
   nothing but the time: whoever jumps to a moment finds the same street. When the story lets the queue go (F.go: the light has turned, the
   hero waves them through), those who had green brake at their line and the others drive off one after the other. */
const CTRAF=(()=>{
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,INK=0x2a2440,DARK=0x3a3b45,GLASS=0x4a6a9a,LAMP=0xfff2c0,CHROME=0xe2e7ee,TYRE=0x2b2b33;
const two=f=>{f(1);f(-1)};
/* ---------- the small models: P what has the car's own colour, T everything else. They look along +x ---------- */
const KIND={
 sedan:{l:5.6,r:.52,wx:[-1.75,1.75],w:.98,
  P(B){B.pr([[-2.7,.4],[-2.8,.7],[-2.74,1.2],[-2.4,1.42],[.95,1.46],[2.1,1.26],[2.7,1.02],[2.8,.7],[2.7,.4]],2.24,.07,0xffffff,null,null,"");B.pr([[-1.42,1.93],[-1.2,2.08],[.2,2.12],[.5,1.94]],1.86,.05,0xffffff,null,null,"")},
  T(B){B.pr([[-2.0,1.36],[-1.24,2.0],[.2,2.04],[1.25,1.36]],1.84,.03,GLASS,null,null,"s");front(B,2.78,.98,2.24);back(B,-2.78,1.06,2.24);B.bx(4.9,.3,1.9,INK,[0,.42,0])}},
 taxi:{l:5.6,r:.52,wx:[-1.75,1.75],w:.98,col:[0xf7c32c],P(B){KIND.sedan.P(B)},T(B){KIND.sedan.T(B);B.rb(.36,.26,.9,.05,0xfff6d8,[-.4,2.26,0],null,"e");two(s=>B.bx(3.9,.16,.02,INK,[-.4,.98,s*1.13]))}},
 suv:{l:6.2,r:.62,wx:[-1.9,1.95],w:1.08,
  P(B){B.pr([[-3.0,.55],[-3.05,1.62],[-2.7,1.74],[1.3,1.74],[2.7,1.6],[3.02,1.3],[3.0,.55]],2.5,.08,0xffffff,null,null,"");B.bx(3.9,.14,2.2,0xffffff,[-.95,2.76,0],null,"")},
  T(B){B.pr([[-2.86,1.7],[-2.7,2.68],[.7,2.68],[1.34,1.7]],2.16,.03,GLASS,null,null,"s");[-2.7,-1.1,.1].forEach(x=>two(s=>B.bx(.14,1.0,.04,0xe8ebf2,[x,2.2,s*1.1])));front(B,3.02,1.28,2.5);back(B,-3.04,1.4,2.5);two(s=>B.bx(3.6,.06,.06,DARK,[-.9,2.9,s*.95]));B.bx(5.4,.34,2.1,INK,[0,.56,0])}},
 pickup:{l:6.4,r:.6,wx:[-2.05,1.95],w:1.02,
  P(B){B.pr([[-.8,.55],[-.8,1.62],[1.7,1.62],[2.8,1.5],[3.1,1.2],[3.06,.55]],2.34,.07,0xffffff,null,null,"");two(s=>B.bx(2.4,.92,.12,0xffffff,[-1.96,1.12,s*1.1]));B.bx(.12,.92,2.3,0xffffff,[-3.1,1.12,0]);B.bx(1.75,.12,1.9,0xffffff,[-.1,2.5,0])},
  T(B){B.pr([[-.86,1.6],[-.78,2.44],[.72,2.44],[1.36,1.6]],1.96,.03,GLASS,null,null,"s");B.bx(2.3,.1,2.1,0x4a4c57,[-1.96,.74,0]);B.rb(.8,.6,.8,.05,0xc9a06a,[-2.3,1.1,.35]);B.rb(.7,.44,.7,.05,0x2f9a5a,[-1.4,1.0,-.4]);front(B,3.1,1.2,2.34);back(B,-3.16,1.22,2.34);B.bx(5.6,.34,1.9,INK,[0,.56,0])}},
 van:{l:5.4,r:.55,wx:[-1.6,1.7],w:1.0,
  P(B){B.pr([[-2.6,.45],[-2.66,2.7],[-2.5,2.9],[1.0,2.9],[2.1,1.72],[2.62,1.45],[2.66,.45]],2.3,.08,0xffffff,null,null,"")},
  T(B){B.pr([[1.02,1.72],[1.02,2.72],[1.16,2.72],[2.06,1.74]],2.32,.02,GLASS,null,null,"s");two(s=>B.bx(.9,.8,.02,GLASS,[.3,2.2,s*1.16],null,"s"));front(B,2.66,1.1,2.3);back(B,-2.68,1.3,2.3);two(s=>{B.bx(2.0,.9,.02,0xd3262b,[-1.4,1.9,s*1.165]);B.bx(1.5,.16,.02,0xffffff,[-1.4,2.0,s*1.18]);B.bx(1.0,.12,.02,0xffe14d,[-1.4,1.72,s*1.18])});B.bx(4.7,.3,1.9,INK,[0,.46,0])}},
 bus:{l:9.8,r:.6,wx:[-3.0,3.1],w:1.25,col:[0x2f9a5a,0x2f6fd8,0xe8ebf2],
  P(B){B.pr([[-4.8,.5],[-4.86,3.3],[-4.6,3.56],[4.5,3.56],[4.84,3.2],[4.86,.5]],2.7,.1,0xffffff,null,null,"")},
  T(B){two(s=>{B.bx(8.2,1.1,.03,GLASS,[-.3,2.45,s*1.36],null,"s");for(let i=0;i<7;i++)B.bx(.12,1.12,.05,0xe8ebf2,[-3.9+i*1.2,2.45,s*1.36]);B.bx(9.2,.18,.03,0xffffff,[0,1.45,s*1.37]);B.sp(.17,0x2a1a14,[-2.8+s*.4,2.3,s*1.36],[1,1,.3]);B.sp(.17,0x8a5a3a,[.9,2.3,s*1.36],[1,1,.3])});B.bx(.04,1.5,2.3,GLASS,[4.86,2.4,0],null,"s");B.bx(.05,.36,1.7,0xffd070,[4.87,3.36,0],null,"e");front(B,4.86,1.0,2.7);back(B,-4.88,1.1,2.7);B.bx(8.8,.3,2.3,INK,[0,.5,0]);B.rb(2.2,.24,1.5,.06,0xd8dde6,[-1.6,3.68,0])}},
 truck:{l:8.0,r:.62,wx:[-2.7,-1.3,2.7],w:1.2,col:[0x2f6fd8,0xd3262b,0xf07a1e],
  P(B){B.pr([[1.5,.6],[1.5,3.0],[1.7,3.16],[3.2,3.16],[3.9,2.0],[4.0,.6]],2.5,.08,0xffffff,null,null,"")},
  T(B){B.rb(5.2,2.7,2.6,.05,0xf4f6fb,[-1.3,2.45,0]);two(s=>{B.bx(5.0,.4,.03,0xd3262b,[-1.3,1.5,s*1.31]);B.bx(3.0,.7,.03,0x2f9a5a,[-1.3,2.6,s*1.31]);B.bx(.9,.8,.03,GLASS,[2.7,2.35,s*1.26],null,"s")});B.pr([[3.2,2.05],[3.2,3.0],[3.32,3.0],[3.84,2.05]],2.52,.02,GLASS,null,null,"s");front(B,4.0,1.1,2.5);back(B,-3.95,1.1,2.5);B.bx(7.4,.34,2.0,INK,[0,.72,0])}}};
function front(B,x,y,w){two(s=>B.rb(.12,.2,.46,.05,LAMP,[x,y,s*w*.33],null,"e"));B.bx(.06,.24,w*.38,INK,[x+.01,y-.03,0]);B.rb(.24,.2,w*.96,.06,DARK,[x-.04,y-.42,0]);B.bx(.03,.17,.6,0xffffff,[x+.09,y-.4,0])}
function back(B,x,y,w){two(s=>B.rb(.1,.24,.34,.04,0xff3a30,[x,y,s*w*.36],null,"e"));B.rb(.24,.2,w*.96,.06,DARK,[x+.06,y-.52,0]);B.bx(.03,.17,.6,0xf5c518,[x-.05,y-.3,0])}
const COL=[0xf4f5f7,0xd9dde3,0xf4f5f7,0x5a6478,0x2f3a5a,0xa82a2a,0xc9b08a,0x3f6f9a,0xf4f5f7,0x4a4d58];
/* ---------- a way: how far along it, and which way it runs there ---------- */
/* (the corners are rounded: every corner is a piece of a circle as wide as r) */
function way(P,r){r=r||0;const L=[];const add=(x,z)=>{const q=L[L.length-1];if(!q)L.push([x,z,0]);else{const d=Math.hypot(x-q[0],z-q[1]);if(d>1e-4)L.push([x,z,q[2]+d])}};add(P[0][0],P[0][1]);
 for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],u=[a[0]-b[0],a[1]-b[1]],w=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lw=Math.hypot(...w),k=Math.min(r||3,lu*.5,lw*.5),s=[b[0]+u[0]/lu*k,b[1]+u[1]/lu*k],e=[b[0]+w[0]/lw*k,b[1]+w[1]/lw*k];for(let j=0;j<=10;j++){const t=j/10,q=1-t;add(q*q*s[0]+2*q*t*b[0]+t*t*e[0],q*q*s[1]+2*q*t*b[1]+t*t*e[1])}}
 add(...P[P.length-1]);const len=L[L.length-1][2];
 return{len,at(s,o){let i=1;while(i<L.length-1&&L[i][2]<s)i++;const a=L[i-1],b=L[i],k=(s-a[2])/((b[2]-a[2])||1);o.x=a[0]+(b[0]-a[0])*k;o.z=a[1]+(b[1]-a[1])*k;o.a=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);return o}}}
/* where each car of a road is at t. → fn(i, t) = metres along the way (null: not on it). go: when the story lets the queue go (Infinity: never) */
const ACC=2.6;
function flow(R,W,lens,go,rnd){const v=R.v,len=W.len,n=Math.max(1,Math.ceil((len+16)/R.gap)),loop=n*R.gap,off=i=>(R.ph||0)+i*R.gap+(rnd(R.seed*31+i*7)-.5)*Math.max(0,R.gap-13)*.8;
 if(R.red){// a queue at the line: each one a little behind the last, off they go one by one
  const m=Math.min(R.n||4,12),S=[];let s=R.stop;for(let i=0;i<m;i++){s-=lens(i)/2;S.push(s);s-=lens(i)/2+1.0+rnd(R.seed*17+i)*.7}
  return{n:m,s(i,t){const u=t-go-.5-i*1.05;if(!(u>0))return S[i];const t1=v/ACC,d=u<t1?ACC*u*u/2:v*(u-t1/2);const q=S[i]+d;return q>len?null:q},run(i,t){const u=t-go-.5-i*1.05;return u>0}}}
 const free=(i,t)=>{let s=(off(i)+v*t)%loop;return s<0?s+loop:s};
 return{n,s(i,t){const tS=R.stop!=null?go-.9:Infinity;if(t<=tS){const s=free(i,t);return s>len?null:s}
   // (the others get green now: whoever is before the line and can still stop stops, one behind the other)
   const at=j=>{const s=free(j,tS);return s>len?s-loop:s},B=v*v/(2*3.4),s0=at(i),d=t-tS;if(s0+B+lens(i)/2>R.stop){const s=s0+v*d;return s>len?null:s}
   let k=R.stop-lens(i)/2;for(let j=0;j<n;j++){const q=at(j);if(j!==i&&q>s0&&q+B+lens(j)/2<=R.stop)k-=lens(j)+1.3}const D=k-s0,b=Math.max(.5,Math.min(B,D)),a=v*v/(2*b),t1=(D-b)/v,t2=v/a;if(D<=0)return s0<0&&s0+D<0?null:s0;const s=d<t1?s0+v*d:d<t1+t2?s0+D-b+v*(d-t1)-a*(d-t1)*(d-t1)/2:s0+D;return s<0?null:s}}}
/* ---------- people on the pavement: robes that sway, shoes that step ---------- */
const FOLK=[B=>robe(B,0xf6f7fb,0),B=>robe(B,0x2f2a4a,1),B=>robe(B,0xf0ead8,2),B=>robe(B,0x59607a,3)];
function robe(B,c,k){const sk=[0xc98a5a,0xd9a070,0xa8703f,0xe0b088][k];B.la([[0,.1],[.3,.1],[.26,.75],[.21,1.2],[.13,1.44],[0,1.46]],c,null,"",10);B.sp(.17,sk,[0,1.62,0]);two(s=>B.cp(.06,.5,c,[s*.27,1.02,0],[0,0,s*.2]));if(k===0||k===2){B.la([[.32,-.36],[.27,-.1],[.2,.1],[.1,.2],[0,.21]],k?0xffffff:0xd3524f,[0,1.62,-.04],"d",10);B.to(.17,.03,INK,[0,1.75,-.02],[PI/2,0,0],0)}else if(k===1)B.la([[.31,-.4],[.25,-.1],[.2,.1],[.1,.21],[0,.22]],c,[0,1.62,-.04],"d",10);else B.sp(.18,0x2a1a14,[0,1.7,-.02],[1,.7,1])}

/* ---------- on the set ---------- */
function make(X){const {T,W,F,scene,spec}=X,own=X.own,env=W.env,E=env,RD=(E.roads||[]),WK=(E.walks||[]);if(!RD.length&&!WK.length)return null;const rnd=MD3.rnd,O=new T.Object3D(),out=[],Q={x:0,z:0,a:0},goAt=R=>R&&R.mine&&F.goMine!=null?F.goMine:F.go!=null?F.go:Infinity;
 const inst=(name,f,n,tint)=>{return BK3.part(new T.Group(),"traf_"+name,f).children.map(m=>{const I=new T.InstancedMesh(m.geometry,m.material,n);I.castShadow=false;I.receiveShadow=false;I.frustumCulled=false;I.raycast=()=>{};I.userData.nb=1;I.userData.traffic=1;I.name="traffic";scene.add(I);own.push({dispose:()=>I.dispose()});I.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);return I})};
 // who drives where
 const cars=[];RD.forEach((R,ri)=>{const ks=String(R.k||"sedan suv taxi pickup sedan van").split(" "),kd=i=>KIND[ks[Math.floor(rnd(R.seed*13+i*5+ri)*ks.length)]]?ks[Math.floor(rnd(R.seed*13+i*5+ri)*ks.length)]:"sedan",A=way(R.p,R.r),B=R.alt?way(R.alt,R.r):null,len=i=>KIND[kd(i)].l,FL=()=>R._f&&R._g===goAt(R)?R._f:(R._g=goAt(R),R._f=flow(R,A,len,goAt(R),rnd)),n=FL(0).n;R._f=null;
  for(let i=0;i<n;i++){const k=kd(i),C=KIND[k].col||COL;cars.push({k,R,i,A:B&&(!X.intro||rnd(R.seed*3+i*11)>.5)?B:A,f:()=>FL(0),c:new T.Color(C[Math.floor(rnd(R.seed*7+i*3)*C.length)])})}});
 // (somebody of the story is where this one would drive, at any moment of the film: then it took another road today)
 if(typeof CF!=="undefined"&&CF.posAt){const D=Math.min(F.dur>1e5?14:F.dur||14,32),hit=new Set();for(let t=0;t<D;t+=.15){const AC=[];F.cues.forEach(q=>{const A=q.A;if(A.sup&&!q.off||q.gone&&t>q.gone)return;const p=CF.posAt(q,t);if(p.y>3)return;const V=A.fam==="vehicle",y=V?CF.yawAt(q,t):0;for(const o of V?[-1.6,0,1.6]:[0])AC.push([p.x+o*Math.cos(y),p.z-o*Math.sin(y),V?1.15:.5])});
   for(const c of cars){if(c.R.red||hit.has(c))continue;const s=c.f().s(c.i,t);if(s==null||s>c.A.len)continue;c.A.at(cl(s,0,c.A.len),Q);const co=Math.cos(Q.a),si=Math.sin(Q.a),l=KIND[c.k].l/2;for(const[x,z,r]of AC){const dx=x-Q.x,dz=z-Q.z;if(Math.abs(dx*co-dz*si)<l+r&&Math.abs(dx*si+dz*co)<1.05+r){hit.add(c);break}}}}
  for(let i=cars.length;i--;)if(hit.has(cars[i]))cars.splice(i,1)}
 const by={};cars.forEach(c=>(by[c.k]=by[c.k]||[]).push(c));const night=spec&&spec.time==="night";
 const sets=Object.keys(by).map(k=>{const L=by[k],K=KIND[k],nW=K.wx.length*2,P=inst(k+"P",B=>K.P(B),L.length,1),Tm=inst(k+"T",B=>K.T(B),L.length),Wh=inst("wheel",B=>{B.cy(.5,.5,.4,TYRE,null,[PI/2,0,0],"",16);B.cy(.33,.33,.42,CHROME,null,[PI/2,0,0],"",12);for(let i=0;i<5;i++)B.bx(.3,.09,.43,DARK,[Math.cos(i*1.257)*.17,Math.sin(i*1.257)*.17,0],[0,0,i*1.257])},L.length*nW);return{L,K,nW,P,Tm,Wh}});
 // the dark under them
 const sh=new T.CircleGeometry(1,20),sm=new T.MeshBasicMaterial({color:0x171a33,transparent:true,opacity:night?.3:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),SH=new T.InstancedMesh(sh,sm,Math.max(1,cars.length));SH.frustumCulled=false;SH.renderOrder=1;SH.raycast=()=>{};SH.userData.nb=1;SH.userData.traffic=1;scene.add(SH);own.push(sh,sm);
 if(cars.length)out.push(t=>{let ns=0;for(const S of sets){let n=0,w=0;for(const c of S.L){const f=c.f(),s=f.s(c.i,t);if(s==null)continue;c.A.at(cl(s,0,c.A.len),Q);if(s>c.A.len)continue;const wait=c.R.red&&!f.run(c.i,t),j=wait?Math.sin(t*31+c.i*2)*.012:Math.sin(s*1.3+c.i)*.018;
     O.scale.setScalar(1);O.position.set(Q.x,j,Q.z);O.rotation.set(0,Q.a,0);O.updateMatrix();for(const I of S.P){I.setMatrixAt(n,O.matrix);I.setColorAt(n,c.c)}for(const I of S.Tm)I.setMatrixAt(n,O.matrix);const co=Math.cos(Q.a),si=Math.sin(Q.a),K=S.K;
     for(const wx of K.wx)for(const d of[1,-1]){O.position.set(Q.x+wx*co+d*K.w*si,K.r,Q.z-wx*si+d*K.w*co);O.rotation.set(0,Q.a,-s/K.r,"YXZ");O.scale.set(K.r*2,K.r*2,1);O.updateMatrix();for(const I of S.Wh)I.setMatrixAt(w,O.matrix);w++}
     O.rotation.set(-PI/2,0,Q.a);O.rotation.order="XYZ";O.position.set(Q.x,.05,Q.z);O.scale.set(K.l*.56,1.45,1);O.updateMatrix();SH.setMatrixAt(ns++,O.matrix);O.scale.setScalar(1);n++}
    for(const I of S.P.concat(S.Tm)){I.count=n;I.visible=n>0;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}for(const I of S.Wh){I.count=w;I.visible=w>0;I.instanceMatrix.needsUpdate=true}}
   SH.count=ns;SH.visible=ns>0;SH.instanceMatrix.needsUpdate=true});
 // people
 const men=[];WK.forEach((R,ri)=>{const A=way(R.p,1.2),n=Math.max(1,Math.ceil(A.len/R.gap));for(let i=0;i<n;i++)men.push({R,A,i,n,k:Math.floor(rnd(R.seed*5+i*3)*4),h:.98+rnd(R.seed+i*9)*.16+(R.s||0),d:(rnd(R.seed*3+i)-.5)*.9})});
 if(men.length){const G=[0,1,2,3].map(k=>{const L=men.filter(m=>m.k===k);return L.length?{L,I:inst("folk"+k,FOLK[k],L.length)}:null}).filter(Boolean),FT=inst("shoe",B=>B.rb(.15,.12,.34,.04,0x4a3424,[0,.06,.03]),men.length*2);
  out.push(t=>{let ft=0;for(const S of G){let n=0;for(const m of S.L){const loop=m.n*m.R.gap,v=m.R.v*(1),s=((m.i*m.R.gap+(rnd(m.R.seed+m.i*13)-.5)*m.R.gap*.4+v*t)%loop+loop)%loop;if(s>m.A.len)continue;m.A.at(s,Q);const a=Q.a+PI/2,st=s*4.1+m.i,x=Q.x+Math.cos(a)*m.d*.6,z=Q.z-Math.sin(a)*m.d*.6,y=m.R.y||0;
     O.scale.setScalar(m.h);O.position.set(x,y+Math.abs(Math.sin(st))*.045,z);O.rotation.set(.05,a,Math.sin(st)*.045,"YXZ");O.updateMatrix();for(const I of S.I)I.setMatrixAt(n,O.matrix);n++;
     for(const d of[1,-1]){const u=Math.sin(st)*d;O.position.set(x+Math.cos(a)*.11*d+Math.sin(a)*u*.24,y+Math.max(0,Math.cos(st)*d)*.09,z-Math.sin(a)*.11*d+Math.cos(a)*u*.24);O.rotation.set(-u*.25,a,0,"YXZ");O.updateMatrix();for(const I of FT)I.setMatrixAt(ft,O.matrix);ft++}}
    for(const I of S.I){I.count=n;I.visible=n>0;I.instanceMatrix.needsUpdate=true}}for(const I of FT){I.count=ft;I.visible=ft>0;I.instanceMatrix.needsUpdate=true}O.rotation.order="XYZ"})}
 return{at:t=>{for(const f of out)f(t)},cars,n:cars.length+men.length,
  // where they all are at t (for the tests): [x, z, half length, half width, kind]
  where(t){const L=[];for(const c of cars){const f=c.f(),s=f.s(c.i,t);if(s==null||s>c.A.len)continue;c.A.at(cl(s,0,c.A.len),Q);L.push({x:Q.x,z:Q.z,a:Q.a,l:KIND[c.k].l/2,w:1.25,k:c.k,road:c.R,i:c.i,s})}return L}}}
return{make,way,flow,KIND}})();
if(typeof module!=="undefined")module.exports=CTRAF;
