"use strict";
/* ===== nobody's arm goes through him (used by cine3d.js) =====
   A pose is a handful of angles, and people come in many shapes: a hand on a cheek is in the scarf of one man and in the beard of another. So once
   he stands as he is going to stand, both arms are felt along from the elbow to the finger tips, and wherever one is inside his own head, scarf,
   chest or thobe it is laid ON it: the wrist moves out by as much as it takes, the elbow follows, and the hand keeps the way it was turned.
   How far out his body reaches comes from the model itself: each solid part is measured once, round and round and from bottom to top, and a cloth that
   moves is asked where it is now. It depends on nothing but the pose, so a film is the same picture at the same moment however one gets there. */
const TOUCH=(()=>{
let T=null,x=null;const NA=36,NY=22,AU=.66,AF=.5,PI2=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* how far the solid parts under g reach (in the frame of g): a table of radii, by height and direction */
function table(g,skip){const P=[],inv=new T.Matrix4(),m=new T.Matrix4(),v=new T.Vector3();g.updateWorldMatrix(true,true);inv.copy(g.matrixWorld).invert();let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 const walk=o=>{if(skip.has(o))return;if(o.isMesh&&o.geometry&&o.material&&!o.userData.wet&&!(o.material.transparent&&o.material.opacity<.6)){const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count;m.multiplyMatrices(inv,o.matrixWorld);const q=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);q.push(v.x,v.y,v.z);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}for(let i=0;i+2<n;i+=3)P.push([q,ix?ix.getX(i)*3:i*3,ix?ix.getX(i+1)*3:i*3+3,ix?ix.getX(i+2)*3:i*3+6])}for(const c of o.children)walk(c)};
 walk(g);if(!P.length)return null;const cx=(x0+x1)/2,cz=(z0+z1)/2,R=new Float32Array(NA*(NY+1)),dy=(y1-y0)/NY||1;
 const put=(X,Y,Z)=>{const a=Math.atan2(X-cx,Z-cz)/PI2*NA,i=((Math.round(a)%NA)+NA)%NA,j=cl(Math.round((Y-y0)/dy),0,NY),r=Math.hypot(X-cx,Z-cz),k=j*NA+i;if(r>R[k])R[k]=r};
 for(const[q,a,b,c]of P){const l=Math.max(Math.hypot(q[a]-q[b],q[a+1]-q[b+1],q[a+2]-q[b+2]),Math.hypot(q[c]-q[b],q[c+1]-q[b+1],q[c+2]-q[b+2]),Math.hypot(q[a]-q[c],q[a+1]-q[c+1],q[a+2]-q[c+2])),n=Math.min(14,Math.ceil(l/.045)+1);for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,w=j/n,s=1-u-w;put(q[a]*s+q[b]*u+q[c]*w,q[a+1]*s+q[b+1]*u+q[c+1]*w,q[a+2]*s+q[b+2]*u+q[c+2]*w)}}
 // (a direction nothing was found in: as far as its neighbours)
 for(let j=0;j<=NY;j++)for(let i=0;i<NA;i++)if(!R[j*NA+i]){let a=1,b=1;while(a<NA/3&&!R[j*NA+(i-a+NA)%NA])a++;while(b<NA/3&&!R[j*NA+(i+b)%NA])b++;const p=R[j*NA+(i-a+NA)%NA],q=R[j*NA+(i+b)%NA];if(p&&q)R[j*NA+i]=-(p*b+q*a)/(a+b)}
 for(let k=0;k<R.length;k++)R[k]=Math.abs(R[k]);
 return{R,cx,cz,y0,y1,dy,far:Math.hypot(x1-cx,z1-cz)}}
const rad=(t,a,j)=>{const i=Math.floor(a),f=a-i,o=cl(j,0,NY)*NA;return t.R[o+((i%NA)+NA)%NA]*(1-f)+t.R[o+(((i+1)%NA)+NA)%NA]*f};
/* a ball (p, r) against such a part: how deep it is in it, and which way is out (o: x y z, in the frame of the part) */
function inPart(t,px,py,pz,r,o){if(py<t.y0-r||py>t.y1+r)return 0;const X=px-t.cx,Z=pz-t.cz,h=Math.hypot(X,Z);if(h>t.far+r)return 0;const a=Math.atan2(X,Z)/PI2*NA+NA,yy=cl((py-t.y0)/t.dy,0,NY),j=Math.min(NY-1,Math.floor(yy)),f=yy-j,r0=rad(t,a,j),r1=rad(t,a,j+1),R=r0+(r1-r0)*f;if(R<=0)return 0;
 const sl=cl((r1-r0)/t.dy,-3,3),n=1/Math.sqrt(1+sl*sl),/* (past its top or its bottom it lets go little by little, not all at once) */d=((R-h)*n+r)*Math.min(1,Math.max(0,Math.min(py-t.y0+r,t.y1+r-py)/r),R*20);if(d<=0)return 0;const u=h>1e-4?1/h:0;o.x=(u?X*u:0)*n;o.z=(u?Z*u:1)*n;o.y=-sl*n;return Math.min(d,.6)}
/* how near the middle of such a part a point is (0: right in the middle, 1: well off it, or outside) */
function offMid(t,px,py,pz){if(py<t.y0||py>t.y1)return 1;const X=px-t.cx,Z=pz-t.cz,h=Math.hypot(X,Z);if(h>t.far)return 1;const R=rad(t,Math.atan2(X,Z)/PI2*NA+NA,Math.round((py-t.y0)/t.dy));if(R<.05)return 1;const q=Math.min(1,h/(R*.55));return 1-(1-q*q*(3-2*q))*Math.min(1,Math.min(py-t.y0,t.y1-py)/.18)}
/* the same ball against a cloth as it hangs now: the cloth round it, the nearer the more it counts (one point of it alone would send the hand
   another way at every fold), and out is sideways, not under the hem */
function inCloth(C,px,py,pz,r,o){const p=C.g.attributes.position.array,q=C.g.attributes.normal.array;let S=0,cx=0,cy=0,cz=0,nx=0,ny=0,nz=0;for(let i=0;i<p.length;i+=3){const y=p[i+1]-py;if(y>.45||y<-.45)continue;const X=p[i]-px,Z=p[i+2]-pz,d=X*X+y*y+Z*Z;if(d>=.2)continue;let w=1-d*5;w*=w;w*=w;w*=w;const s=q[i]*p[i]+q[i+2]*p[i+2]<0?-w:w;S+=w;cx+=X*w;cy+=y*w;cz+=Z*w;nx+=q[i]*s;ny+=q[i+1]*s;nz+=q[i+2]*s}
 if(S<1e-7)return 0;const h=Math.hypot(nx,nz);if(h<1e-3*S)return 0;ny=cl(ny,-.35*h,.35*h);const n=1/Math.hypot(h,ny);nx*=n;ny*=n;nz*=n;cx/=S;cy/=S;cz/=S;const e=cx*nx+cy*ny+cz*nz;let d=e+r;if(d<=0)return 0;
 // (the front of a cloak is open: what is beside its edge is not under it)
 const l=Math.sqrt(Math.max(0,cx*cx+cy*cy+cz*cz-e*e));if(l>.14)d*=l>.24?0:1-(l-.14)/.1;if(d<=0)return 0;o.x=nx;o.y=ny;o.z=nz;return Math.min(d,.18)}
const TB={};
function parts(R){if(R._tch)return R._tch;const key=R.mk+"|"+(R.L.key||"")+"|"+(R.L.bag?1:0);if(!TB[key]){const s=new Set([R.head,R.aL.sh,R.aR.sh]),h=new Set([R.drape,R.face,R.exc,R.phone].filter(Boolean));TB[key]={sp:table(R.spine,s),hd:table(R.head,h),dr:R.drape?table(R.drape,new Set()):null}}return R._tch=TB[key]}
/* where along the arm it is felt: how far from the elbow, how thick it is there */
const FEEL=[[.16,.135],[.32,.135],[.47,.125]],HAND=[[-.1,.02,.075],[-.22,.03,.06],[-.3,.04,.045]];
function arm(R,s,t,O){const a=s>0?R.aL:R.aR,q=x,wide=R.L.dress==="abaya"||R.L.dress==="gown"?.03:0;
 q.S.copy(a.sh.position);q.qs.copy(a.sh.quaternion);const e0=-a.el.rotation.x;q.qe.setFromAxisAngle(q.X0,a.el.rotation.x);q.qf.copy(q.qs).multiply(q.qe);q.qh.copy(q.qf).multiply(a.wr.quaternion);
 q.E.set(0,-AU,0).applyQuaternion(q.qs).add(q.S);q.W.set(0,-AF,0).applyQuaternion(q.qf).add(q.E);q.W0.copy(q.W);
 // (his hand comes right through the middle of somebody: there is no nearest way out there, it goes over from one side to the other little by little)
 let cen=t.sp?offMid(t.sp,q.W.x,q.W.y,q.W.z):1;if(t.hd){q.v.copy(q.W).applyMatrix4(q.Hi);cen=Math.min(cen,offMid(t.hd,q.v.x,q.v.y,q.v.z))}for(const o of O)if(o.t.sp){q.v.copy(q.W).applyMatrix4(o.S);cen=Math.min(cen,offMid(o.t.sp,q.v.x,q.v.y,q.v.z))}
 /* (everything he touches has its say, the deeper the more: were it only the deepest, his hand would jump the moment another one is deeper) */
 let moved=0;for(let it=0;it<12;it++){let D=0,sw=0;q.dW.set(0,0,0);q.dE.set(0,0,0);
  const feel=(p,r,l)=>{const go=(dd,m,rot)=>{if(!(dd>0))return;q.o.copy(q.n);if(rot)q.o.transformDirection(rot);if(dd>D)D=dd;const w=dd*dd;sw+=w;if(l>=.6)q.dW.addScaledVector(q.o,w*dd);else{const f=l/AF;q.dW.addScaledVector(q.o,w*dd*(.35+f*.75));q.dE.addScaledVector(q.o,w*dd*(1.25-f*.7))}};
   if(t.sp&&l>.2)go(inPart(t.sp,p.x,p.y,p.z,r-.02,q.n));
   q.v.copy(p).applyMatrix4(q.Hi);if(t.hd)go(inPart(t.hd,q.v.x,q.v.y,q.v.z,r-.01,q.n),0,q.H);
   if(t.dr){q.v.copy(p).applyMatrix4(q.Di);go(inPart(t.dr,q.v.x,q.v.y,q.v.z,r-.02,q.n),0,q.D)}
   /* (cloth gives way: it moves his hand a little, not a lot) */if(p.y<.45&&R.cl.length){const k=Math.min(1,(.45-p.y)*4)*cl(1-(q.W.distanceTo(q.W0)-.03)/.14,0,1);if(k>.01){q.v.copy(p).applyMatrix4(q.B);for(const c of R.cl)if(c.m.visible)go(inCloth(c,q.v.x,q.v.y,q.v.z,r-.02,q.n)*k,0,q.Bi)}}
   // (nor in anybody who stands close by)
   for(const o of O){q.v.copy(p).applyMatrix4(o.S);const k=o.k;if(o.t.sp)go(inPart(o.t.sp,q.v.x,q.v.y,q.v.z,(r-.02)/k,q.n)*k,0,o.Si);q.v.copy(p).applyMatrix4(o.H);if(o.t.hd)go(inPart(o.t.hd,q.v.x,q.v.y,q.v.z,(r-.02)/k,q.n)*k,0,o.Hi);if(o.t.dr){q.v.copy(p).applyMatrix4(o.D);go(inPart(o.t.dr,q.v.x,q.v.y,q.v.z,(r-.02)/k,q.n)*k,0,o.Di)}}};
  for(const[l,r]of FEEL){q.p.copy(q.E).lerp(q.W,l/AF);feel(q.p,r+wide,l)}
  for(const[y,z,r]of HAND){q.p.set(0,y,z).applyQuaternion(q.qh).add(q.W);feel(q.p,r,.6)}
  // (the middle of the forearm: the wrist goes out farther than it, and the elbow with it)
  if(D<.004)break;moved=1;const g=1/sw;q.W.addScaledVector(q.dW,g);q.E.addScaledVector(q.dE,g);solve(q)}
 if(!moved)return 0;
 // (squeezed between himself and somebody else he does not fling it away: so far, and no farther)
 {const m=q.v.copy(q.W).sub(q.W0).length(),l=(m>.2?.2+.2*Math.tanh((m-.2)/.2):m)*cen;if(l<m-1e-4){q.W.copy(q.W0).addScaledVector(q.v,l/m);solve(q)}}
 // the arm is set so: the upper arm down its −y, the elbow folding toward its z
 q.a.copy(q.E).sub(q.S).normalize();q.f.copy(q.W).sub(q.E).normalize();const c=cl(q.a.dot(q.f),-1,1),e=Math.acos(c);q.Z.copy(q.f).addScaledVector(q.a,-c);if(e<.12){q.v.set(0,0,1).applyQuaternion(q.qs);q.v.addScaledVector(q.a,-q.v.dot(q.a));q.Z.lerp(q.v,1-e/.12)}q.Z.normalize();q.Y.copy(q.a).negate();q.X.crossVectors(q.Y,q.Z);q.M.makeBasis(q.X,q.Y,q.Z);
 a.sh.quaternion.setFromRotationMatrix(q.M);a.el.rotation.set(-e,0,0);q.qe.setFromAxisAngle(q.X0,-e);q.qf.copy(a.sh.quaternion).multiply(q.qe).invert().multiply(q.qh);const w=2*Math.acos(Math.min(1,Math.abs(q.qf.w)));if(w>1.75)q.qf.slerp(q.qe.identity(),1-1.75/w);a.wr.quaternion.copy(q.qf);
 const mv=R._mv||(R._mv={R:new T.Vector3(),L:new T.Vector3()});mv[s>0?"L":"R"].copy(q.W).sub(q.W0).applyMatrix3(q.N3.setFromMatrix4(R.spine.matrixWorld));return q.W.distanceTo(q.W0)}
/* two bones: the wrist as near as it gets to where it should be, the elbow on the side it is on */
function solve(q){q.a.copy(q.W).sub(q.S);let L=q.a.length()||1e-4;q.a.multiplyScalar(1/L);L=cl(L,.24,AU+AF-.004);q.W.copy(q.S).addScaledVector(q.a,L);q.v.copy(q.E).sub(q.S);q.v.addScaledVector(q.a,-q.v.dot(q.a));if(q.v.lengthSq()<1e-6)q.v.set(0,-.4,-.9).addScaledVector(q.a,.4*q.a.y+.9*q.a.z);q.v.normalize();
 const ca=cl((AU*AU+L*L-AF*AF)/(2*AU*L),-1,1);q.E.copy(q.S).addScaledVector(q.a,AU*ca).addScaledVector(q.v,AU*Math.sqrt(1-ca*ca))}
/* the skin of a thing as a cloud of points (in its own frame), in cells of half a metre: is anything of it within r of p? */
const PC=.5;
function cloud(I){const key=I.st+"";const C=I._tcl||(I._tcl={});if(C[key])return C[key];const G=new Map(),inv=new T.Matrix4(),m=new T.Matrix4(),v=new T.Vector3();I.g.updateWorldMatrix(true,true);inv.copy(I.g.matrixWorld).invert();let n=0;
 const put=(x,y,z)=>{const k=Math.floor(x/PC)+","+Math.floor(y/PC)+","+Math.floor(z/PC);let L=G.get(k);if(!L)G.set(k,L=[]);if(L.length<600){L.push(x,y,z);n++}};
 I.g.traverseVisible(o=>{if(!o.isMesh||!o.geometry||!o.material||Array.isArray(o.material)||o.material.transparent&&o.material.opacity<.6||o.userData.wet||o.isSkinnedMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index,c=ix?ix.count:p.count;m.multiplyMatrices(inv,o.matrixWorld);const q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);q[i*3]=v.x;q[i*3+1]=v.y;q[i*3+2]=v.z}
  for(let i=0;i+2<c&&n<60000;i+=3){const A=(ix?ix.getX(i):i)*3,B=(ix?ix.getX(i+1):i+1)*3,D=(ix?ix.getX(i+2):i+2)*3,l=Math.max(Math.hypot(q[A]-q[B],q[A+1]-q[B+1],q[A+2]-q[B+2]),Math.hypot(q[D]-q[B],q[D+1]-q[B+1],q[D+2]-q[B+2]),Math.hypot(q[A]-q[D],q[A+1]-q[D+1],q[A+2]-q[D+2])),k=Math.min(40,Math.ceil(l/.16));if(!k)continue;for(let a=0;a<=k;a++)for(let b=0;b<=k-a;b++){const u=a/k,w=b/k,s=1-u-w;put(q[A]*s+q[B]*u+q[D]*w,q[A+1]*s+q[B+1]*u+q[D+1]*w,q[A+2]*s+q[B+2]*u+q[D+2]*w)}}});
 return C[key]=G}
function near(G,x,y,z,r){const r2=r*r;for(let i=Math.floor((x-r)/PC);i<=Math.floor((x+r)/PC);i++)for(let j=Math.floor((y-r)/PC);j<=Math.floor((y+r)/PC);j++)for(let k=Math.floor((z-r)/PC);k<=Math.floor((z+r)/PC);k++){const L=G.get(i+","+j+","+k);if(L)for(let n=0;n<L.length;n+=3){const X=L[n]-x,Y=L[n+1]-y,Z=L[n+2]-z;if(X*X+Y*Y+Z*Z<r2)return true}}return false}
const init=()=>{T=MD3.T;const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),M=()=>new T.Matrix4();x={S:V(),E:V(),W:V(),W0:V(),p:V(),v:V(),n:V(),o:V(),dW:V(),dE:V(),a:V(),f:V(),X:V(),Y:V(),Z:V(),X0:new T.Vector3(1,0,0),qs:Q(),qe:Q(),qf:Q(),qh:Q(),M:M(),H:M(),Hi:M(),D:M(),Di:M(),B:M(),Bi:M(),I:M(),N3:new T.Matrix3(),P:[V(),V(),V()]}};
const POOL=[],NONE=[];
return{
 /* how far back he (I) has to go for his head and his chest to be in nobody of L (cues of people) and not in the thing G; f: which way he faces */
 back(I,L,G,f){if(!x)init();if(!L.length&&!G)return 0;I.g.updateMatrixWorld(true);const R=I.R,s=R.spine.matrixWorld.getMaxScaleOnAxis(),P=x.P,Z=[.4*s,.4*s,.34*s];R.head.localToWorld(P[0].set(0,.62,.02));R.head.localToWorld(P[1].set(0,.34,.04));R.spine.localToWorld(P[2].set(0,.72,.04));
  const C=G?cloud(G.I):null,gi=C?new T.Matrix4().copy(G.I.g.matrixWorld).invert():null,gs=C?1/(G.I.g.scale.x||1):1,O=L.map(c=>{const q=c.A.I.R;c.A.I.g.updateMatrixWorld(true);return{t:parts(q),k:1/q.spine.matrixWorld.getMaxScaleOnAxis(),S:new T.Matrix4().copy(q.spine.matrixWorld).invert(),H:new T.Matrix4().copy(q.head.matrixWorld).invert()}});
  const hit=d=>{for(let i=0;i<3;i++){const X=P[i].x-f.x*d,Y=P[i].y,W=P[i].z-f.z*d;if(C){x.v.set(X,Y,W).applyMatrix4(gi);if(near(C,x.v.x,x.v.y,x.v.z,Z[i]*gs))return true}for(const o of O){x.v.set(X,Y,W).applyMatrix4(o.S);if(o.t.sp&&inPart(o.t.sp,x.v.x,x.v.y,x.v.z,Z[i]*o.k,x.n)>.03)return true;x.v.set(X,Y,W).applyMatrix4(o.H);if(o.t.hd&&inPart(o.t.hd,x.v.x,x.v.y,x.v.z,Z[i]*o.k,x.n)>.03)return true}}return false};
  if(!hit(0))return 0;let lo=0,hi=-1;for(let d=.08;d<1;d+=.08){if(!hit(d)){hi=d;break}lo=d}if(hi<0)return 0;for(let i=0;i<4;i++){const m=(lo+hi)/2;if(hit(m))lo=m;else hi=m}return hi},
 /* how deep a ball (p, r: in the world) is in him, and which way is out (n) */
 depth(R,p,r,n){if(!x)init();const t=parts(R),q=x,s=R.spine.matrixWorld,k=s.getMaxScaleOnAxis();let b=0;const go=(d,m)=>{if(d>b){b=d;n.copy(q.n).transformDirection(m)}};
  q.v.copy(p).applyMatrix4(q.I.copy(s).invert());const low=q.v.y<.35;if(t.sp)go(inPart(t.sp,q.v.x,q.v.y,q.v.z,r/k,q.n),s);q.v.copy(p).applyMatrix4(q.I.copy(R.head.matrixWorld).invert());if(t.hd)go(inPart(t.hd,q.v.x,q.v.y,q.v.z,r/k,q.n),R.head.matrixWorld);if(t.dr){q.v.copy(p).applyMatrix4(q.I.copy(R.drape.matrixWorld).invert());go(inPart(t.dr,q.v.x,q.v.y,q.v.z,r/k,q.n),R.drape.matrixWorld)}
  if(low&&R.cl.length){q.v.copy(p).applyMatrix4(q.I.copy(R.body.matrixWorld).invert());for(const c of R.cl)if(c.m.visible)go(inCloth(c,q.v.x,q.v.y,q.v.z,r/k,q.n),R.body.matrixWorld)}return b*k},
 /* R: a person of people3d.js, posed. Both arms out of his own body; returns how far a wrist had to move */
 clear(R,all,me){if(!R||!R.aL||!R.spine)return 0;if(!x)init();
 if(R._mv){R._mv.R.set(0,0,0);R._mv.L.set(0,0,0)}const t=parts(R),q=x;R.head.updateMatrix();R.spine.updateMatrix();q.H.copy(R.head.matrix);q.Hi.copy(q.H).invert();if(R.drape){R.drape.updateMatrix();q.D.multiplyMatrices(q.H,R.drape.matrix);q.Di.copy(q.D).invert()}q.B.copy(R.spine.matrix);q.Bi.copy(q.B).invert();
  let O=NONE;if(all&&!(R.seated)){const g=me.A.I.g,s0=q.I.copy(R.spine.matrixWorld).getMaxScaleOnAxis();for(const c of all){if(c===me||!c.A.I.g.visible)continue;const o=c.A.I.g.position;if(Math.hypot(o.x-g.position.x,o.z-g.position.z)>2.1||Math.abs(o.y-g.position.y)>2.6)continue;if(O===NONE)O=[];const n=O.length,e=POOL[n]||(POOL[n]={S:new T.Matrix4(),Si:new T.Matrix4(),H:new T.Matrix4(),Hi:new T.Matrix4(),D:new T.Matrix4(),Di:new T.Matrix4()}),r=c.A.I.R;e.t=parts(r);
   e.S.copy(r.spine.matrixWorld);e.k=e.S.getMaxScaleOnAxis()/s0;e.S.invert().multiply(R.spine.matrixWorld);e.Si.copy(e.S).invert();e.H.copy(r.head.matrixWorld).invert().multiply(R.spine.matrixWorld);e.Hi.copy(e.H).invert();if(r.drape){e.D.copy(r.drape.matrixWorld).invert().multiply(R.spine.matrixWorld);e.Di.copy(e.D).invert()}O.push(e)}}
  return Math.max(arm(R,1,t,O),arm(R,-1,t,O))}}})();
if(typeof module!=="undefined")module.exports=TOUCH;
