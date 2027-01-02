"use strict";
/* ===== LURE: the one who is not there =====
   «الطفل ضاع من عند أمه»: a lost child is not standing two steps from his mother. In the problem's film he wanders off out of the picture
   (stray), and what is left of him is a chalk outline on his place and a dotted trail after him. In the film of the fix:
     lure    he is called over by something he likes: it is held up and shaken, he comes running, takes it and is happy. Whoever is in the
             picture already (a cat, a child, an angry man) comes the same way. Nobody is ever dragged by a balloon.
     arrive  he turns up because somebody looked for him, called him or sent for help.
   If the plan is no good nobody comes: only the crickets answer.
   cine3d-wits.js decides who is missing and when somebody is lured; the outline itself is the fx «chalk» in models3d.js. */
const LURE=(()=>{
const PI=Math.PI,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- the chalk ---------- */
/* the outline of a real model, seen from the front, as short chalk strokes: its triangles are filled into a grid, the edge of that is walked
   round once, smoothed, and cut into dashes. → [[x,y,dx,dy,length], …] (in metres, from his feet) */
function silhouette(A){const T=MD3.T,I=A.I,R=I.R,C=.045,NX=72,NY=96,G=new Uint8Array(NX*NY),v=[0,1,2].map(()=>new T.Vector3());
 // (one arm up, as they are always drawn)
 if(A.per&&R.root){R._ps="wave";R._bf=null;R.G=null;MD3.pose(R,"wave",.4,0)}
 const g=I.g,p0=g.position.clone(),r0=g.rotation.y,vis=g.visible;g.position.set(0,0,0);g.rotation.y=A.ani?.35:0;g.visible=true;g.updateMatrixWorld(true);
 const on=(x,y)=>{const i=Math.round(x/C)+NX/2,j=Math.round(y/C)+4;if(i>0&&j>0&&i<NX-1&&j<NY-1)G[j*NX+i]=1};
 g.traverse(m=>{if(!m.isMesh||!m.geometry||m.userData.nb)return;for(let q=m;q&&q!==g;q=q.parent)if(!q.visible)return;const P=m.geometry.attributes.position,X=m.geometry.index;if(!P)return;const n=X?X.count:P.count;
  for(let k=0;k+2<n;k+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,X?X.getX(k+j):k+j).applyMatrix4(m.matrixWorld);const[a,b,c]=v,s=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/C*1.2));if(s>140)continue;
   for(let i=0;i<=s;i++)for(let j=0;j<=s-i;j++){const u=i/s,w=j/s,z=1-u-w;on(a.x*u+b.x*w+c.x*z,a.y*u+b.y*w+c.y*z)}}});
 g.position.copy(p0);g.rotation.y=r0;g.visible=vis;
 // (a little fatter than he is, and the gaps between his arms and his sides closed)
 const grow=(S,r)=>{const O=new Uint8Array(NX*NY);for(let j=r;j<NY-r;j++)for(let i=r;i<NX-r;i++){let q=0;for(let y=-r;y<=r&&!q;y++)for(let x=-r;x<=r&&!q;x++)q=x*x+y*y<=r*r+1&&S[(j+y)*NX+i+x];O[j*NX+i]=q?1:0}return O};
 const S=grow(grow(G,1),1);let st=-1;for(let k=0;k<NX*NY&&st<0;k++)if(S[k])st=k;if(st<0)return[];
 const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],P=[];let i=st%NX,j=(st-i)/NX,d=0;const i0=i,j0=j;
 for(let n=0;n<3000;n++){P.push([i,j]);let f=false;for(let k=0;k<8;k++){const e=(d+6+k)%8,x=i+D[e][0],y=j+D[e][1];if(x>=0&&y>=0&&x<NX&&y<NY&&S[y*NX+x]){i=x;j=y;d=e;f=true;break}}if(!f||i===i0&&j===j0)break}
 const n=P.length,Q=P.map((_,k)=>{let x=0,y=0;for(let q=-2;q<=2;q++){const p=P[(k+q+n)%n];x+=p[0];y+=p[1]}return[(x/5-NX/2)*C,Math.max(.03,(y/5-4)*C)]}),out=[];
 const L=[0];for(let k=1;k<=n;k++)L.push(L[k-1]+hyp(Q[k%n][0]-Q[k-1][0],Q[k%n][1]-Q[k-1][1]));const N=Math.max(12,Math.round(L[n]/.235)),st2=L[n]/N;
 const at=s=>{let k=1;while(k<n&&L[k]<s)k++;const u=(s-L[k-1])/((L[k]-L[k-1])||1),a=Q[k-1],b=Q[k%n];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
 for(let k=0;k<N;k++){const a=at(k*st2),b=at(k*st2+st2*.62),l=hyp(b[0]-a[0],b[1]-a[1]);if(l>.02)out.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/l,(b[1]-a[1])/l,l])}
 out.ring=Q;return out}
/* a big «؟» in the same chalk, over the outline */
const ASK=(y,s)=>{const L=[],pt=(x0,y0,x1,y1)=>{const l=hyp(x1-x0,y1-y0);L.push([(x0+x1)/2*s,y+(y0+y1)/2*s,(x1-x0)/l,(y1-y0)/l,l*s*.72])};let p=null;
 for(let k=0;k<=5;k++){const a=(-.1+k/5*1.32)*PI,q=[-Math.cos(a)*-.3,.72+Math.sin(a)*.3];if(p)pt(p[0],p[1],q[0],q[1]);p=q}pt(0,.36,0,.2);L.push([0,y,1,0,.11*s]);return L};
/* the chalk on his place from t0 to t1. o.w: the way he went (points on the floor), o.wt: from when to when he went it; full: it was drawn long ago */
function chalk(F,W,A,t0,t1,o){o=o||{};const L=silhouette(A),top=L.reduce((m,q)=>Math.max(m,q[1]+.1),1),Z=[],w=o.way;
 if(w){let c=.5;for(let i=1;i<w.length;i++){const a=w[i-1],b=w[i],l=hyp(b.x-a.x,b.z-a.z)||1;for(;c<l;c+=.62)Z.push([a.x+(b.x-a.x)*c/l,a.z+(b.z-a.z)*c/l,(b.x-a.x)/l,(b.z-a.z)/l]);c-=l}}
 const e={L,ring:L.ring,base:[A.x,(A.y||0)+.02,A.z],ask:ASK(top+.22,.8),trail:Z,yaw:cl(A.yaw||0,-.3,.3),full:o.full?1:0,wt:o.wt,fill:null,s:1};F.addFx("chalk",t0,t1,{a:"world",p:[A.x,(A.y||0)+.02,A.z]},e);return e}

/* the dark shape inside the strokes: it is what makes them stand out in front of a shelf full of colours. → {m: the mesh, at(t)} */
function shade(T,x){const e=x.opt;if(!e.ring||e.ring.length<8)return null;const S=new T.Shape();e.ring.forEach((q,i)=>i?S.lineTo(q[0],q[1]):S.moveTo(q[0],q[1]));const g=new T.ShapeGeometry(S),mt=new T.MeshBasicMaterial({color:0x141c3a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false}),m=new T.Mesh(g,mt);
 m.userData.nb=1;m.castShadow=m.receiveShadow=false;m.renderOrder=2;m.position.set(e.base[0]-Math.sin(e.yaw)*.03,e.base[1],e.base[2]-Math.cos(e.yaw)*.03);m.rotation.y=e.yaw;
 return{m,g,mt,at(t){const a=t>=x.t0&&t<x.t1?(e.full?1:cl((t-x.t0-.5)/.6,0,1))*(e.fill!=null?1-cl((t-e.fill)/.25,0,1):1):0;m.visible=a>.01;mt.opacity=a*(.66+.06*Math.sin(t*2.6))}}}

/* ---------- in the film of the problem: he strays off ---------- */
/* E: as for CAUSE.run; hit: when they notice. returns false if he has no way out of the picture */
function wayOut(W,A,from){const S=[];for(const sd of A.x>=-.5?[1,-1]:[-1,1])for(const z of[2.7,3.4,2,1.2,.4,-.6]){const e={x:sd*10.4,z};if(!W.free(e.x*.9,e.z,.5,[A]))continue;const p=W.path(from||{x:A.x,z:A.z},e,[A]);if(p&&p.length)S.push({p,sd,l:p.reduce((s,q,i)=>{const a=i?p[i-1]:from||A;return s+hyp(q.x-a.x,q.z-a.z)},0)+(sd===(A.x>=-.5?1:-1)?0:4)+Math.abs(z-2.7)*.2})}
 S.sort((a,b)=>a.l-b.l);return S[0]||null}
function stray(E,A,c,out){const{W,F,hit,walk,pose,face}=E,w=wayOut(W,A);if(!w)return false;const M=WIT.parent(W,A),mc=M&&F.cueOf(M),t0=.75,end=w.p[w.p.length-1],pts=w.p.concat([{x:w.sd*11.8,z:end.z}]);
 let l=0,q=A;pts.forEach(p=>{l+=hyp(p.x-q.x,p.z-q.z);q=p});const sp=cl(l/(hit-t0-.35),3,5.8);
 pose(c,0,"stand");face(c,.45,w.sd*1.1,.3);const t1=walk(c,t0,pts,sp,"run");c.hid=[[Math.max(t1,hit-.1),1e9]];(c.engs=c.engs||[]).push([0,1e9,W.A.filter(B=>B.per||B.ani)]);
 F.bub(.3,1.55,A,F.say("kid.see"));F.snd(.35,"pop");for(let t=t0+.15;t<Math.min(t1,hit);t+=.27)F.snd(t,"tick");
 const e=chalk(F,W,A,hit+.02,1e9,{way:[{x:A.x,z:A.z}].concat(pts.slice(0,-1)),wt:[hit+.25,hit+1.25]});for(let i=0;i<5;i++)F.snd(hit+.1+i*.17,"tick");
 // (his mother is on her phone: she turns round, and he is not there)
 if(mc&&!M.sup&&!M.I.R.seated){pose(mc,0,W.posedFree(M.x,M.z,M.yaw,W.poseSl(M.I,"phone"),[M])?"phone":"stand");pose(mc,hit-.35,"stand");const y=Math.atan2(A.x-M.x,A.z-M.z);face(mc,hit-.3,cl(y,-1.25,1.25),.3);pose(mc,hit+.2,"shocked");face(mc,hit+1.5,cl(y*.45,-.6,.6),.35);pose(mc,hit+1.55,"cry");out.busy.add(M);F.bub(hit+.4,hit+1.9,M,F.say("mum.lost"));
  const b=W.box(M);out.pts.push([b.x-.7,0,b.z],[b.x+.7,b.y1+.35,b.z]);out.mum=M}
 out.pts.push([A.x-.6,0,A.z],[A.x+.6,3.6,A.z]);out.busy.add(A);out.moved.add(c);out.gone=A;out.chalk=e;return true}

/* ---------- in the film of the fix ---------- */
/* before the first picture: he is away, and his outline is where he stood */
function away(F,W,A){const c=F.cueOf(A);if(!c)return null;c.hid=[[0,1e9]];c.Q=[{t:0,v:"stand"}];const w=wayOut(W,A),e=chalk(F,W,A,0,1e9,{way:w?[{x:A.x,z:A.z}].concat(w.p):null,full:1});return F.gone={A,c,e,sd:w?w.sd:1,back:null}}
/* once the film is made: nothing is said or shown by somebody who is not there */
function tidy(F){const g=F.gone;if(!g)return;const off=t=>(g.c.hid||[]).some(h=>t>=h[0]-.01&&t<h[1]-.01);
 F.bubs=F.bubs.filter(b=>!(b.A===g.A&&off(b.t0)));for(const k of["pops","fx","tags"])F[k]=F[k].filter(e=>!(e.at&&e.at.c===g.c&&off(e.t0)))}

function make(K){const{X,E,goTo,clean,best,free,result,squish,cq,at,dbg,bump,W,F,H,hc,f,win,ops,yaw0,P0}=K,{pose,face,holdP,posAt,yawAt}=P0,walk=CF.K.walk,hop=CF.K.hop,Zs=()=>F.gone&&!F.gone.back?F.gone:null;
 const nameOf=it=>String(it&&it.label||"").trim(),key=it=>WIT.keyOf(it),bub=(A,t,s,d)=>{const c=cq(A);if(A.per)F.bub(t,t+(d||1.4),A,s);else F.pop(t,s,{a:A.I.R.head?"head":"top",c,dy:.7},"#ffe14d")};
 const still=(P,t0,t1,yw,pt,who,k,key,co,dm)=>{const g=CF.fitD(P,yw,pt,32),l=[g.c[0],Math.min(g.c[1]*.96,2.6),g.c[2]],d=Math.max(dm||5.8,g.d*(k||1.06));F.shots.push({t0,t1,a:CF.goodShot(W,l,yw,pt,d*1.03,32,who),b:CF.goodShot(W,l,yw+3,pt-1,d*.97,32,who),who,co:co||[],key})};
 const tall=(A,x,z,P,up)=>{const h=(A.I.g.scale.x||1)*(A.I.h||3.4);P.push([x-.6,0,z],[x+.6,Math.min(4.6,h+(up||.2)),z]);return P};
 const WIN={pop:"#3ddc84",y:"#ffe14d"};
 // where he stands to call: in the open, seen from the front, with room to swing it, and a clear way up to him
 function posts(T,r0,r1,G){const L=[],p=at(X.t),sl=W.actSl(H.I,"wave"),b=W.box(T);for(let r=r0;r<=r1;r+=.35)for(let k=0;k<20;k++){const a=k/20*2*PI,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;if(Math.abs(x)>8.2||z>3.2||z<-3.2)continue;const yw=G?G.sd*.85:Math.atan2(b.x-x,b.z-z);/* (whoever is away is called out of the picture, not at his own outline) */if(!W.free(x,z,.55,[T])||!W.posedFree(x,z,cl(yw,-1.25,1.25),sl,[]))continue;const s=W.seen?W.seen(x,z,[T]):1,hides=W.A.some(B=>B.per&&B!==H&&B.z<z-.3&&Math.abs(B.x-x)<1.05+(z-B.z)*.12)||Math.abs(b.x-x)<1.1&&z>b.z;L.push({x,z,a:cl(yw,-1.25,1.25),s:(1-s)*4+(hides?3:0)+(G?Math.max(0,2.2-(x-b.x)*G.sd)*1.6:0)+hyp(x-p.x,z-p.z)*.12+(z<b.z-.4?1.6:0)+(Math.abs(yw)>1.9?1:0)})}
  return L.sort((a,b)=>a.s-b.s).slice(0,14)}
 // up goes the bait, this way and that, and he calls
 function call(t,d,L,T,s,s0){const act=W.posedFree(at(t).x,at(t).z,yawAt(hc,t),W.actSl(H.I,"wave"),[H])?"wave":"give";pose(hc,t,s0==="sing"?"sing":act);if(s0==="sing")F.addFx("notes",t+.15,t+d,{a:"head",c:hc},{s:.8});
  L.forEach((it,i)=>{X.ik(it.id,t-.05,{m:"hand",c:hc,h:i?"L":"R"});F.tags.push({t0:t,t1:t+1.6,id:it.id,txt:nameOf(it)});F.addFx("sparkle",t+.1,t+d,{a:i?"handL":"hand",c:hc},{s:.6})});F.snd(t,"pop");for(let u=t+.35;u<t+d;u+=.55)F.snd(u,L.length?"tick":"pop");if(s)F.bub(t+.15,t+Math.max(1.5,d),H,s);if(!L.length)F.addFx("wave1",t+.1,t+d,{a:"head",c:hc},{s:1})}
 // he is given it: from hand to hand
 const hand=(L,c,t)=>{L.forEach((it,i)=>{X.ik(it.id,t,{m:"hand",c,h:i?"L":"R"})});if(L.length){X.held=X.held2=null;F.snd(t,"pop");F.addFx("sparkle",t,t+1,{a:"hand",c},{s:.8})}};
 // nobody comes
 function crickets(T,t,oi){const P=tall(H,at(t).x,at(t).z,[]),b=W.box(T);P.push([b.x-.6,0,b.z],[b.x+.6,3,b.z]);[0,.75,1.5].forEach((d,i)=>{F.pop(t+.2+d,"صرصر… صرصر…",{a:"world",p:[b.x+(i-1)*1.2,1+i*.5,b.z+.6]},"#cfe9ff");F.snd(t+.2+d,"tick");F.snd(t+.34+d,"tick")});pose(hc,t+.3,"stand");face(hc,t+.35,cl(yawAt(hc,t)+.7,-1.2,1.2),.3);face(hc,t+1.1,0,.35);pose(hc,t+1.5,"shocked",1);pose(hc,t+2.5,"stand");still(P,t,t+2.6,cl(yaw0*.3,-18,18),11,[H],1.05,[t+.2,t+2.4]);result(T,t+1.9,oi);X.t=t+2.65;return true}
 /* he runs in from outside: to Q first if there is something to fetch there. → the time he is there */
 function runIn(G,t,Q){const A=G.A,c=G.c,S=[];for(const sd of[G.sd,-G.sd])for(const z of[2.7,1.9,3.3,1.1,.2,-.9])S.push({x:sd*11.6,e:{x:sd*10.4,z},z,sd});/* (a little toward us as he comes: it is his face we want to see) */S.sort((a,b)=>(a.sd===G.sd?0:9)+Math.abs(a.z-Q.z+.6)-(b.sd===G.sd?0:9)-Math.abs(b.z-Q.z+.6));
  for(const s of S){if(!W.free(s.e.x*.9,s.z,.5,[A]))continue;const p=W.path(s.e,Q,[A]);if(!p||!p.length)continue;c.P=[{t:0,x:s.x,z:s.z,y:0},{t,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:-s.sd*PI/2,d:0}];c.Q=[{t:0,v:"run"}];c.gs=null;c.hid=[[0,t]];const t1=walk(c,t,[s.e].concat(p),4.3,"run",1.2);return{t0:t,t1,s}}return null}
 // home: into his outline, which goes up in chalk dust, and into his mother's arms
 function home(G,t,oi,L){const A=G.A,c=G.c,M=WIT.parent(W,A),mc=M&&cq(M),p=posAt(c,t);let t1=t;
  if(hyp(p.x-A.x,p.z-A.z)>.12){const w=W.path({x:p.x,z:p.z},{x:A.x,z:A.z},[A])||[{x:A.x,z:A.z}];
   // (the hero stands in the way: a real path round him, on the side nearer us, and no hooking past his elbow)
   let W1=w;{const h=at(t),hit=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,u=cl(((h.x-a.x)*dx+(h.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return hyp(h.x-a.x-dx*u,h.z-a.z-dz*u)},pl=[{x:p.x,z:p.z}].concat(w);
    if(hyp(h.x-p.x,h.z-p.z)>.9&&pl.some((a,i)=>i&&hit(pl[i-1],a)<1)){const dx=A.x-p.x,dz=A.z-p.z,L=hyp(dx,dz)||1,k=dx>0?1:-1;for(const s of[1,-1]){const e={x:h.x-dz/L*1.5*k*s,z:h.z+dx/L*1.5*k*s};if(!W.free(e.x,e.z,.42,[A,H]))continue;const r=W.path(e,{x:A.x,z:A.z},[A]);if(r){W1=[e].concat(r);break}}}}
   t1=walk(c,t+.05,W1,3.4,"run")}
  const y=M?Math.atan2(M.x-A.x,M.z-A.z):0;pose(c,t1,"stand");face(c,t1,cl(y,-1.2,1.2),.25);G.e.fill=t1-.05;F.snd(t1-.05,"ding");F.snd(t1+.05,"pop");F.addFx("puff1",t1-.05,t1+1.1,{a:"world",p:[A.x,.7,A.z]},{s:.8,col:0xffffff});F.addFx("sparkle",t1,t1+1.6,{a:"world",p:[A.x,1.4,A.z]},{s:1.3});F.pop(t1+.05,"لقيناه!",{a:"world",p:[A.x,3.3,A.z]},WIN.pop);
  G.back=t1;let tE=t1+2.1;
  if(mc&&!M.sup&&!M.I.R.seated){// (she runs the last steps to him: he is in her arms)
   const q=posAt(mc,t1),dx=A.x-q.x,dz=A.z-q.z,d=hyp(dx,dz)||1,need=d-1.42;pose(mc,Math.max(t1-1.1,t),"shocked");let tm=t1+.1;const bk=[mc.P.slice(),mc.Y.slice(),mc.Q.slice()];
   if(need>.12){const e={x:q.x+dx/d*need,z:q.z+dz/d*need},w=need>1.2?W.path({x:q.x,z:q.z},e,[M,A]):[e];if(w){tm=walk(mc,t1+.05,w,3.2,"walk")}}
   face(mc,tm,Math.atan2(A.x-posAt(mc,tm).x,A.z-posAt(mc,tm).z),.2);pose(mc,tm+.1,"hugk");(mc.engs=mc.engs||[]).push([t1,1e9,[A]]);(c.engs=c.engs||[]).push([t1,1e9,[M]]);if(clean([mc],t1+.1,tm+1,3)>2){[mc.P,mc.Y,mc.Q]=bk.map(k=>k.slice());pose(mc,t1+.1,"cheer");tm=t1}
   if(E.settle)E.settle(M,mc,tm+.6);F.addFx("hearts",tm+.2,tm+2.4,{a:"head",c:mc,dy:.3},{s:1.2});F.snd(tm+.25,"magic");F.bub(tm+.25,tm+1.9,M,F.say("mum.found"));tE=tm+2.3;G.mum=M;pose(c,t1+.3,"stand");pose(c,tm+2.4,"laugh");M.st0="cheer"}
  else pose(c,t1+.3,"cheer");
  A.st0="cheer";if(E.settle)E.settle(A,c,t1);bump();
  // (the hero does not stand between them and us: he steps aside and claps)
  const hp=at(t),mid=M?(A.x+cq(M).P[cq(M).P.length-1].x)/2:A.x;if(hp.y<.06&&hp.z>A.z+.3&&Math.abs(hp.x-mid)<2.9){const sd=M&&M.x>A.x?-1:1,sl=W.actSl(H.I,"clap"),S0=[hc.P.slice(),hc.Y.slice(),hc.Q.slice()];for(const[dx,dz]of[[2.3,.2],[2.7,.5],[2.3,.8],[3.1,0],[2.1,-.5],[3.3,1]]){const x=A.x+sd*dx,z=A.z+dz,yw=-sd*.8;if(!W.posedFree(x,z,yw,sl,[H]))continue;const te=goTo(H,hc,t+.05,{x,z,act:{x,z,yaw:yw}},true);if(te!=null&&te<t1+1.1&&clean([hc],t,te,3)<3){pose(hc,te+.05,"clap");pose(hc,tE,"stand");G.asd=1;break}[hc.P,hc.Y,hc.Q]=S0.map(k=>k.slice())}}
  if(at(tE).y<.06&&!G.asd){face(hc,t1+.1,cl(Math.atan2(A.x-at(t1).x,A.z-at(t1).z),-1.3,1.3),.3);pose(hc,t1+.5,W.posedFree(at(t1).x,at(t1).z,cl(Math.atan2(A.x-at(t1).x,A.z-at(t1).z),-1.3,1.3),W.actSl(H.I,"clap"),[H])?"clap":"stand");pose(hc,tE,"stand")}
  {const P=tall(A,A.x,A.z,[],.5);if(M){const q=posAt(mc,tE-.2);tall(M,q.x,q.z,P)}still(P,Math.max(t,t1-.9),tE,cl(yaw0*.3,-14,14),9,[A].concat(M?[M]:[]),1.08,[t1,tE-.2],[H],5.2)}
  result(A,t1+.35,oi);return tE}

 /* ---- called over by something he likes ---- */
 function lure(op,oi){const T=op.a;if(!T||!T.I||T===H||!cq(T)||at(X.t).y>.06)return false;const L=[op.it,op.it2].filter(p=>p&&!p.quiet&&X.IT[p.id]),G=Zs()&&Zs().A===T?Zs():null,nm=L.map(nameOf).join(" و"),cT=cq(T);
  const kid=WIT.KID.test(T.k),HAIL=L.length&&!L.every(q=>/^(horn|phone|nokia|drum)$/.test(WIT.keyOf(q)||WIT.keyOf(q.p)||""))?(T.ani?"بس بس! تعال!":"تعال تعال! شوف "+nm+"!"):kid?"يا وليييد! تعال لأمك!":"تعال هنا!";
  if(!G&&(T.sup&&!(T.ani&&win&&X.down)||T.I.R&&T.I.R.seated||T.slot||/^(faint|sleep|stuck)$/.test(X.cur(T))||!(T.per||T.ani)))return false;
  // the hero gets into place
  const C=posts(T,G?1.7:2.5,G?4:3.6,G);if(!C.length){dbg("lure: no place");return false}
  const r=best(C.length,v=>{const q=C[v],t0=X.t;free(t0,L[0]&&L[0].id);const ta=goTo(H,hc,t0+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false);return ta==null?null:{bad:clean([hc],t0,ta+.3,2),t0,ta,q}});if(!r)return false;const{t0,ta}=r;let P=[];
  E.tall(hc,ta-.4,ta+.4,P);const b=W.box(T);P.push([b.x-.7,0,b.z],[b.x+.7,Math.max(2.6,b.y1+.7),b.z]);P.push([at(ta).x,5,at(ta).z]);
  const d=1.9;call(ta,d,L,T,HAIL,op.v0);still(P,t0,ta+(win?1.5:d),cl(yaw0*.3,-18,18),11,G?[H]:[H,T],1.02,[ta,ta+d-.1]);
  if(!G){// (he is right there: he hears it, looks round, and comes)
   let p0=posAt(cT,ta),tw=ta+1.25;const q=at(ta);pose(cT,ta+.45,T.per?"shocked":"idle");face(cT,ta+.45,Math.atan2(q.x-p0.x,q.z-p0.z),.3);F.pop(ta+.5,"؟!",{a:T.I.R.head?"head":"top",c:cT,dy:.8},WIN.y);
   if(!win){pose(cT,ta+1.5,T.per?"angry":"idle");bub(T,ta+1.45,T.per?F.say("crowd.no"):"هممم…",1.4);X.t=ta+d;pose(hc,X.t,"stand");result(T,X.t,oi);X.t+=.7;F.shots[F.shots.length-1].t1=X.t;return true}
   // (up on something: down she comes first)
   if(T.sup){const t2=X.down(T,ta+1.1);if(t2==null)return false;if(E.settle)E.settle(T,cT,t2);bump();p0=posAt(cT,t2);tw=t2}
   const dx=q.x-p0.x,dz=q.z-p0.z,l=hyp(dx,dz)||1,gp=T.ani?Math.max(1,(T.fp?T.fp.x1:.6)+.75):1.15,to={x:q.x-dx/l*gp,z:q.z-dz/l*gp};let t1=null;
   if(l>gp+.15){const w=W.path({x:p0.x,z:p0.z},to,[T]);if(w){t1=walk(cT,tw,w,T.ani?3.2:2.9,T.ani||kid?"run":"walk");if(clean([cT],ta+1.2,t1,3)>2)t1=null}}else t1=tw+.05;if(t1==null)return false;
   face(cT,t1,Math.atan2(q.x-to.x,q.z-to.z),.2);pose(hc,t1,"give");const td=t1+.4;if(T.ani){L.forEach(it=>X.ik(it.id,td,{m:"fly",to:[to.x+dx/l*.75,.05,to.z+dz/l*.75],t1:td+.35,h:.5}));X.held=X.held2=null;pose(cT,td+.3,/^(ball|yarn|balloon|teddy)$/.test(key(L[0]))?"happy":"eat")}else{hand(L,cT,td);pose(cT,td+.15,"laugh")}
   const tE=td+1.8;F.addFx("hearts",td+.2,tE,{a:T.I.R.head?"head":"top",c:cT},{s:.9});bub(T,td+.25,T.per?F.say("crowd.yes"):"❤",1.5);pose(hc,td+.5,"stand");P=[];E.tall(hc,t1,tE,P);tall(T,to.x,to.z,P);const pp=tall(T,p0.x,p0.z,P);still(pp,ta+1.5,tE,cl(yaw0*.3,-18,18),10,[H,T],1.04,[t1,tE-.2]);if(E.settle)E.settle(T,cT,tE);T.st0=T.per?"cheer":"happy";bump();result(T,td+.7,oi);X.t=tE+.05;return true}
  if(!win){free(ta+d,null);return crickets(T,ta+d,oi)}
  // (he is far away: he hears it all the same)
  const q=at(ta),A=G.A;let R=null,to=null,tIn=ta+1.35;for(const a of[0,.5,-.5,1,-1,1.6,-1.6]){const y=yawAt(hc,ta)+a,x=q.x+Math.sin(y)*1.2,z=q.z+Math.cos(y)*1.2;if(!W.posedFree(x,z,0,A.sl,[A]))continue;R=runIn(G,tIn,{x,z});if(R){to={x,z};break}}
  if(!R)return false;const c=G.c;
  if(L.length){let t1=R.t1;face(hc,Math.max(ta+d-.4,t1-.7),Math.atan2(to.x-q.x,to.z-q.z),.3);face(c,t1,Math.atan2(q.x-to.x,q.z-to.z),.2);pose(c,t1,"stand");pose(hc,t1,"give");const td=t1+.42;hand(L,c,td);pose(c,td+.1,"cheer",1);squish(A,td+.15,.12);bub(A,tIn+.55,kid?F.say("kid.see"):F.say("crowd.yes"),1.5);bub(A,td+.15,kid?F.say("kid.yay"):F.say("crowd.yes"),1.1);pose(hc,td+.5,"stand");
   E.follow(c,tIn,Math.max(tIn+.8,t1-.75),-R.s.sd*30,1.05);P=[];E.tall(hc,t1,td+1,P);tall(A,to.x,to.z,P);still(P,Math.max(tIn+.8,t1-.75),td+1.15,cl(yaw0*.3,-16,16),10,[H,A],1.02,[td-.3,td+1],[],5.4);pose(c,td+1.05,"stand");X.t=home(G,td+1.15,oi,L)}
  else{bub(A,tIn+.4,F.say("kid.mama"),1.6);E.follow(c,tIn,Math.max(tIn+.8,R.t1-.2),-R.s.sd*30,1.1);X.t=home(G,R.t1,oi,L)}
  X.t+=.05;return true}

 /* ---- he turns up ---- */
 function arrive(op,oi){const G=Zs();if(!G||at(X.t).y>.06)return false;const A=G.A;let t=X.t;
  if(op.seek){// (the hero looks for him: here, and there)
   const C=posts(A,2.2,4.6,G),D=C.slice(0,1).concat(C.filter(q=>C[0]&&hyp(q.x-C[0].x,q.z-C[0].z)>2.2).slice(0,1)),P=[],s0=t;free(t);for(const q of D){const ta=goTo(H,hc,t+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false);if(ta==null)continue;pose(hc,ta,"look");for(const[d,a]of[[.1,-.8],[.7,.8]])face(hc,ta+d,cl(q.a+a,-1.4,1.4),.35);F.pop(ta+.15,"وينك يا حلو؟",{a:"head",c:hc,dy:.9},WIN.y);F.snd(ta+.15,"pop");t=ta+1.35;pose(hc,t,"stand")}
   if(t>s0+.3){E.tall(hc,s0,t,P);still(P,s0,t,cl(yaw0*.3,-18,18),11,[H],1.05,[s0+.4,t-.1])}}
  if(!win)return crickets(A,t,oi);
  const R=runIn(G,t+.1,{x:A.x,z:A.z});if(!R)return false;const c=G.c;bub(A,t+.45,F.say("kid.mama"),1.6);F.snd(t+.4,"pop");
  // (with whoever brought him: they came for that)
  E.follow(c,t+.1,Math.max(t+.9,R.t1-.85),-R.s.sd*30,1.1);if(E.heLooks)try{E.heLooks(t+.4,A.x,A.z,"wave")}catch(e){}
  X.t=home(G,R.t1,oi)+.05;return true}
 return{lure,arrive}}
return{silhouette,chalk,shade,stray,away,tidy,make}})();
if(typeof module!=="undefined")module.exports=LURE;
