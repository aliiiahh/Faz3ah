"use strict";
/* ===== life in the set (used by cine3d.js) =====
   What nobody asked for and everybody notices: a few doves pecking about at the back of an open place, who scatter at the first bang (or when somebody
   comes too near) and are back when it has all come right; and footprints that stay in the sand behind whoever walks over it.
   Only to be looked at: nothing here is ever in anybody's way, and like the film itself it is the same at the same moment however one gets there. */
const CLIFE=(()=>{
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)},PI=Math.PI,OPEN=/^(street|parking|park|desert|beach|farm|garden|market|workshop|roof)$/;
function make(X){const {T,W,F,scene,intro,spec}=X,own=X.own,env=W.env,out=[],rnd=MD3.rnd,seed=W.A.filter(A=>!A.ext).reduce((q,A)=>{for(const ch of A.k)q=(q*31+ch.charCodeAt(0))%977;return q},7);
 const gone=(c,t)=>c.gone&&t>1e8||(c.hid||[]).some(h=>t>=h[0]&&t<h[1])||c.on&&!Array.isArray(c.on)&&t<c.on||Array.isArray(c.on)&&(t<c.on[0]||t>=c.on[1]);
 const end=intro?F.acted+3:F.dur;
 /* ---------- doves ---------- */
 const bad=/^(rain|dust)$/.test(env.weather||spec.weather||""),night=spec.time==="night";
 if(!env.indoor&&!bad&&!night&&OPEN.test(spec.place)){
  // where: at the back, clear of everything that stands there
  const free=(x,z)=>W.A.every(A=>CW.cdist(W.box(A),x,z)>1.15);let spot=null;
  for(let i=0;i<14&&!spot;i++){const x=(rnd(seed+i*7)-.5)*15,z=-3.9-rnd(seed+i*3)*.9;if([[0,0],[.8,.3],[-.8,-.2],[.2,.7]].every(d=>free(x+d[0],z+d[1])))spot=[x,z]}
  if(spot){let tf=1e9;for(const s of F.shk)if(s[1]>=.07&&s[0]>.5)tf=Math.min(tf,s[0]);
   for(const c of F.cues){if(CW.FLAT.test(c.A.k)||c.A.board)continue;for(let t=0;t<Math.min(end,tf);t+=.2){if(gone(c,t))continue;const p=CF.posAt(c,t),b=(p.y||0)>2.5?9:Math.hypot(p.x-spot[0],p.z-spot[1])-(c.A.per?0:Math.max(W.box(c.A).hx,W.box(c.A).hz)*.8);if(b<2.1&&Math.hypot(p.x-CF.posAt(c,0).x,p.z-CF.posAt(c,0).z)>.4){tf=t;break}}}
   // (nothing went bang: the cheering sends them up)
   if(tf>1e8&&F.hit&&F.hit+2.5<end)tf=F.hit+.2;
   const back=!intro&&X.win&&F.hit&&F.hit+1.3<end&&F.hit>tf+3?F.hit+1.1:1e9;
   const N=5,L=[];for(let i=0;i<N;i++){const g=new T.Group(),c=[0xc9a08e,0xb98f86,0xd6b6a4][i%3],w=[];scene.add(g);
    const b=BK3.part(g,"dove"+i%3,B=>{const f=(x,y,z)=>z<-.12?0x6f7488:y>.02?c:BK3.mixC(c,0xffffff,.45);B.add(MD3.H.GEO.sph(1,12,8),f,[0,0,0],[.16,0,0],[.105,.1,.19]);B.sp(.075,c,[0,.125,.135],[1,1.05,1]);B.cp(.05,.08,c,[0,.075,.115],[.5,0,0]);B.cn(.018,.07,0x4a4048,[0,.118,.225],[PI/2,0,0],"",5);B.rb(.11,.018,.2,.008,0x5d6276,[0,.0,-.24],[.12,0,0]);BK3.two(s=>{B.sp(.013,0x201418,[s*.055,.145,.175],null,"s");B.cy(.009,.009,.1,0xc85a50,[s*.04,-.13,.01],null,"",5)})});b.position.y=.18;
    for(const s of[1,-1]){const q=new T.Group();q.position.set(s*.07,.05,.02);b.add(q);BK3.part(q,"dovew"+s,B=>{B.add(MD3.H.GEO.sph(1,10,6),(x,y,z)=>z<-.1?0x565b70:0x9aa0b4,[s*.15,0,-.05],null,[.17,.016,.12]);B.add(MD3.H.GEO.sph(1,8,5),0x565b70,[s*.27,0,-.09],[0,s*.4,0],[.09,.012,.075])});w.push(q)}
    g.traverse(m=>{if(m.isMesh){m.receiveShadow=false}});const r=k=>rnd(seed+i*13+k);L.push({g,b,w,x:spot[0]+(r(1)-.5)*1.9,z:spot[1]+(r(2)-.5)*1.1,a:r(3)*6.28,p:r(4)*9,dx:(spot[0]>0?-1:1)*(.6+r(5)*.9),dz:-(1.2+r(6)*.8),v:.85+r(7)*.3})}
   out.push(t=>{for(let i=0;i<N;i++){const o=L[i],{g,b,w}=o,t0=tf+.04+i*.055,t1=back+i*.16;let u=t-t0,fly=0,x,y=0,z,a,rx=0,vis=true;
     // on the ground: a few small steps, a peck or two, a look round
     const T0=t+o.p,st=Math.floor(T0/1.7),q=T0/1.7-st,hop=k=>{let sx=0,sz=0;for(const j of[1,2,3]){sx+=Math.sin(k*j*1.3+o.p*j)*.12;sz+=Math.cos(k*j*1.7+o.p*2+j)*.07}return[sx,sz]},A=hop(st),B=hop(st+1),m=sm((q-.62)/.38);x=o.x+A[0]+(B[0]-A[0])*m;z=o.z+A[1]+(B[1]-A[1])*m;
     const dir=k=>{const p=hop(k),n=hop(k+1);return Math.atan2(n[0]-p[0],n[1]-p[1])},d0=dir(st-1),d1=dir(st);a=d0+Math.atan2(Math.sin(d1-d0),Math.cos(d1-d0))*sm((q-.45)/.2);y=m>0&&m<1?Math.abs(Math.sin(m*PI*3))*.035:0;
     if(q<.42&&(st+i)%3){rx=Math.pow(Math.abs(Math.sin(q/.42*PI*2)),1.6)*.95}
     if(u>0&&t<t1){// up and away over the roofs
      const s=o.v*u;x+=o.dx*s*(1+u*.9);z+=o.dz*s*1.1;y=1.7*s+1.15*s*s;a=Math.atan2(o.dx,o.dz);rx=-.55+cl(u,0,1)*.3;fly=1;vis=u<4.2}
     else if(t>=t1){// and down again
      const v=t-t1,k=sm(v/1.9),h=1-k;if(h>0){x+=-o.dx*7*h;z+=-3*h;y=6.5*h*h+.02;a=Math.atan2(o.dx,.45);rx=-.25*h-.45*(h<.25?h*4:1)*(1-h);fly=h>.02?1:0}}
     g.visible=vis;if(!vis)continue;g.position.set(x,y,z);g.rotation.y=a;b.rotation.x=rx;const f=fly?Math.sin((t+i*.31)*27)*1.05+.15:0;
     for(const j of[0,1]){const s=j?-1:1;w[j].rotation.set(0,fly?0:s*1.15,fly?s*f:-s*.35);w[j].scale.setScalar(fly?1.15:.72)}}});
   }}
 /* ---------- footprints ---------- */
 if(!env.indoor&&(/^(desert|beach)$/.test(spec.place)||spec.place==="farm")&&spec.weather!=="dust"){const P=[];
  F.cues.forEach(c=>{const A=c.A;if(!A.per||A.sup)return;let was=null,n0=null;const sc=A.I.g.scale.x;for(let t=0;t<end;t+=.05){const G=CF.gait(c,t);if(!G||G.tn){was=null;continue}const i=Math.floor(G.s),p=CF.posAt(c,t);if(was!=null&&n0===G.t0&&i!==was&&!gone(c,t)&&(p.y||0)<.05){const y=CF.yawAt(c,t),s=i%2?1:-1,ox=s*.13*sc;P.push([t,p.x+Math.cos(y)*ox,p.z-Math.sin(y)*ox,y+s*.1,sc])}was=i;n0=G.t0}});
  if(P.length){P.sort((a,b)=>a[0]-b[0]);if(P.length>420)P.length=420;const s=new T.Shape();for(let i=0;i<=16;i++){const a=i/16*PI*2,h=Math.sin(a),w=(.062+.016*h)*(h<-.1&&h>-.62?.8:1);i?s.lineTo(Math.cos(a)*w,h*.15):s.moveTo(Math.cos(a)*w,h*.15)}
   const g=new T.ShapeGeometry(s),m=new T.MeshBasicMaterial({color:new T.Color(env.sand).multiplyScalar(spec.time==="night"?.28:.5),transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),I=new T.InstancedMesh(g,m,P.length),o=new T.Object3D();own.push(m,g);I.frustumCulled=false;I.renderOrder=1;
   P.forEach((p,i)=>{o.position.set(p[1],.014,p[2]);o.rotation.set(-PI/2,0,PI+p[3],"YXZ");o.rotation.set(-PI/2,p[3]+PI,0,"YXZ");o.scale.setScalar(p[4]*1.15);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.instanceMatrix.needsUpdate=true;scene.add(I);
   out.push(t=>{let n=0;while(n<P.length&&P[n][0]<=t)n++;I.count=n;I.visible=n>0})}}
 // the street goes on behind them (cine3d-traffic.js)
 let traf=null;if(typeof CTRAF!=="undefined")try{traf=(X.W.traf=CTRAF.make(X));if(traf)out.push(traf.at)}catch(e){console.warn("traffic: "+(e&&e.stack||e))}
 // and the people of the place (cine3d-crowd.js)
 let crowd=null;if(typeof CCROWD!=="undefined")try{crowd=(X.W.crowd=CCROWD.make(X));if(crowd)out.push(crowd.at)}catch(e){console.warn("crowd: "+(e&&e.stack||e))}
 return{at:t=>{for(const f of out)f(t)},n:out.length,traf,crowd}}
return{make}})();
