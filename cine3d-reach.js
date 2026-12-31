"use strict";
/* ===== CRH: hands that really do it =====
   The film (cine3d-film.js) says who works on what, from when to when, and what kind of work it is: F.works, one entry for each time somebody puts his
   hands (or a tool) on something. This is where that becomes true to the eye:
     · where the thing really is: a ray from his shoulder finds the point of its real surface his hand comes to (a stain on the floor, the top of a
       table, the side of a car), and that point goes wherever the thing goes;
     · how he stands to it: he bends his back and his knees, or goes down on one knee, just as far as his arms need to get there, and never into it;
     · what the hand does there: it wipes round on it, the hammer's face lands on it, the knife goes to and fro through it, two palms lean on it;
     · what he carries is held: a big thing between two hands in front of him, a bucket hangs clear of his leg, a cup stands in his fist.
   Everything is a pure function of time.
     CRH.make({T,W,F,items,base}) → {prep(), frame(t), held(x,k,t)}     (base(t): everybody and everything as they are at t) */
const CRH=(()=>{let SEQ=0;
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,ez=u=>{u=cl(u,0,1);return u*u*(3-2*u)},hyp=Math.hypot,mix=(a,b,u)=>a+(b-a)*u;
/* ---- the working end of every tool: where on it (its own measure), which way that faces, and (hafted: the head is across the handle) ---- */
const TIP={hammer:{p:[.27,.08,.21],z:1},broom:{p:[-.95,.12,0],back:1},knife:{p:[.22,.03,-.07],edge:1},sword:{p:[.8,.06,-.06],edge:1},plunger:{p:[.41,.14,0]},bat:{p:[.4,.09,.08],z:1},stick:{p:[.82,.06,.05],z:1},ruler:{p:[.42,.02,.07],z:1},brush:{p:[.4,.05,0]},spoon:{p:[.36,.05,0]},scissors:{p:[.7,.27,0]},screwdriver:{p:[.72,.1,0]},rod:{p:[.89,1.2,0]},
 saw:{p:[.3,.05,-.1],edge:1},shovel:{p:[-1.05,.1,0],back:1},mop:{p:[-.9,.08,0],back:1},axe:{p:[.5,.06,.4],z:1},wire:{p:[.76,.09,0]},handdrill:{p:[.7,.42,0]},vacuum:{p:[-.76,.05,0],back:1},glue:{p:[0,.58,0]},crowbar:{p:[.68,.07,.15]},hook:{p:[.6,.06,.24]},net:{p:[.46,.32,.02],z:1}};
const tipOf=M=>{const b=M.box,t=TIP[M.key],k=M.big||1;if(t)return k===1?t:M.tip||(M.tip=Object.assign({},t,{p:t.p.map(v=>v*k)}));return{p:[b.x1-.03,(b.y0+b.y1)/2,0]}};
const CLOTH=/^(towel|tissue|cotton|shmagh|shirt|sock|paper|news|pillow|glove|kglove|sponge)$/,LONG=/^(broom|stick|flag|umb|rod|plank|shovel|mop|vacuum)$/;
/* ---- what kind of work a verb is (a pose says it where no verb does: the rig, the tools, the helpers) ---- */
const KIND={dry:"rub",wash:"rub",tidy:"rub",paint:"rub",hit:"strike",smash:"strike",hammer:"strike",repair:"strike",build:"strike",squash:"strike",cut:"cut",split:"cut",mix:"stir",cook:"stir",switch:"press",unplug:"grip",dig:"dig",sink:"dig",bury:"dig",sweep:"sweep",
 tape:"wind",wrap:"wind",tie:"wind",connect:"press",plug:"press",insert:"press",close:"push",push:"push",move:"push",help:"push",hold:"push",pull:"grip",remove:"grip",take:"grip",open:"grip",stretch:"grip",flip:"lift",lift:"lift",sew:"sew",touch:"press",
 cover:"place",put:"place",hang:"place",swap:"place",calm:"pat",heal:"pat",use:"apply",heat:"apply",melt:"apply",shake:"apply",give:"give",pay:"give",feed:"give"};
const BYPOSE={hammer:"strike",hit:"strike",wipe:"rub",tie:"wind",push:"push",pull:"grip",open:"grip",put:"place",cut:"cut",stir:"stir",press:"press",sew:"sew",dig:"dig",sweep:"sweep",give:"apply",lift:"lift"};
/* poses his arms are free in: whatever he holds is carried properly in them */
const FREE=/^(stand|walk|run|give|hop|think|wait|look|point)(_k)?$/;
/* (somebody who was given something holds it, whatever he feels about it) */
const BUSY=/^(climb|ride|swim|crawl|faint|sleep|sit|sitf|phone|film|eat|drink|write|pump|drive|steer|float|fly|lift|windup|throw|kick|hug|hugk|umb|whistle|drum)/;
function make(X){const {T,W,F,items,base}=X,V=()=>new T.Vector3(),UP=new T.Vector3(0,1,0),A0=V(),A1=V(),A2=V(),A3=V(),A4=V(),A5=V(),A6=V(),MB=new T.Matrix4(),MI=new T.Matrix4(),Q0=new T.Quaternion(),RC=new T.Raycaster(),NM=new T.Matrix3();
 /* (whatever else is done in a pose of working hands, by anybody: he works on what is right in front of him) */
 const extra=()=>{const L=[];F.cues.forEach(c=>{if(!c.A.per||!c.A.I.R.aR||c.A.I.R.seated)return;c.Q.forEach((q,i)=>{const b=String(q.v&&q.v.p||q.v).replace(/_k$/,""),kd=BYPOSE[b];if(!kd||!/^(tie|push|pull|open|put|press|hammer|wipe|cut|sew|dig|sweep|stir)$/.test(b))return;const t1=i+1<c.Q.length?c.Q[i+1].t:q.t+2;if(t1-q.t<.35||t1-q.t>9||works.some(w=>w.c===c&&w.t0<t1-.1&&w.t1>q.t+.1))return;L.push({c,t0:q.t,t1,k:"",kind:kd,p:q.v,hz:b==="hammer"?3.6:0,hp:.82,T:null,cp:null,it:null,auto:1})})});return L};
 const works=(F.works||[]).filter(w=>w.c&&w.c.A.per&&w.c.A.I.R.aR&&w.t1-w.t0>.3),byC=new Map();let on=false;
 // (what was lying there gets up by itself while he is still at it: his hands let go of it and he straightens his back)
 works.forEach(w=>{const A=w.T;if(!A||A.per||A.ani||/^(lift|push|pull|hold|move|roll|carry|repair)$/.test(w.k))return;const c=F.cueOf(A);if(!c||((CF.stepAt(c.S,w.t0)||{}).v||A.st0)!=="fallen")return;const s=c.S.find(s=>s.t>w.t0+.6&&s.t<w.t1+.6&&s.v!=="fallen");if(!s)return;w.t1=Math.min(w.t1,s.t+.06);const te=Math.min(w.t1,s.t),Q=w.c.Q,n=Q.find(q=>q.t>te);if(!n||n.t>te+.25){Q.push({t:te,v:"stand"});Q.sort((a,b)=>a.t-b.t)}});
 works.forEach(w=>{const mv=typeof IMP!=="undefined"&&!w.kind?IMP.pose(w.p):null;if(mv){w.mv=mv;w.kind=mv.hands?"free":null;return}w.kind=w.kind||KIND[w.k]||BYPOSE[String(w.p||"").replace(/_k$/,"")]||null});
 // (the tool says how it is done: a mop is pushed about, an axe comes down, a drill leans in, a wire is wound in)
 {const BT={mop:[/^(rub|sweep)$/,"sweep"],vacuum:[/^(rub|sweep|strike)$/,"sweep"],glue:[/^(strike|wind|grip)$/,"press"],net:[/^(push|grip|place|lift|pat)$/,"strike"],axe:[/^(cut|strike|grip|press)$/,"strike"],handdrill:[/^(strike|press|cut)$/,"press"],saw:[/^(cut|strike)$/,"cut"],wire:[/^(strike|press|grip)$/,"stir"]};works.forEach(w=>{const q=BT[String(w.it||"").replace(/^x:/,"")];if(q&&w.k!=="plug"&&w.kind&&q[0].test(w.kind)){w.kind=q[1];if(q[1]==="strike"&&!w.hz){w.hz=1.35;w.hp=.74}}})}
 const list=c=>byC.get(c)||[];
 /* ---- the real surface ---- */
 const seen=(o,top)=>{for(let q=o;q;q=q.parent){if(!q.visible)return false;if(q===top)break}return true};
 function cast(roots,o,d,far){RC.set(o,d);RC.far=far;const L=[];for(const r of roots)r.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.nb||!seen(m,r))return;const k=Array.isArray(m.material)?m.material[0]:m.material;if(!k||k.visible===false||k.isShaderMaterial||k.transparent&&k.opacity<.3)return;T.Mesh.prototype.raycast.call(m,RC,L)});
  let b=null;for(const h of L)if(h.face&&(!b||h.distance<b.distance))b=h;if(!b)return null;NM.getNormalMatrix(b.object.matrixWorld);const n=b.face.normal.clone().applyMatrix3(NM).normalize();if(n.dot(d)>0)n.negate();return{p:b.point.clone(),n}}
 const VX=V(),VN=V(),VT=V();
 function skin(roots,c,from){let b=1e9;const P=V();for(const r of roots)r.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.nb||!seen(m,r))return;const a=m.geometry.attributes.position;if(!a)return;const st=Math.max(1,Math.floor(a.count/1500));for(let i=0;i<a.count;i+=st){VX.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);const d=VX.distanceTo(c)+VX.distanceTo(from)*.35;if(d<b){b=d;P.copy(VX)}}});if(b>1e8)return null;const n=from.clone().sub(P).setY(0);if(n.lengthSq()<1e-4)n.set(0,0,1);return{p:P,n:n.normalize()}}
 // (k: what is done to it. A car sunk in the sand is pushed by its tailgate, not by the sand heaped up round it)
 const rootsOf=(A,k)=>!A.per&&!A.ani&&A.I.model&&/^(push|grip|lift|strike|press|wind)$/.test(k||"")?[A.I.model]:[A.I.g];
 /* a place on a thing, that goes where the thing goes */
 const node=A=>A.per||A.ani?A.I.g:A.I.model||A.I.g;
 const pin=(A,h)=>{const o=node(A);o.updateWorldMatrix(true,false);MI.copy(o.matrixWorld).invert();return{A,o,p:h.p.clone().applyMatrix4(MI),n:h.n.clone().transformDirection(MI)}};
 const free=h=>({p:h.p.clone(),n:h.n.clone()});
 const at=(q,p,n)=>{p.copy(q.p);if(n)n.copy(q.n);if(q.o){q.o.updateWorldMatrix(true,false);p.applyMatrix4(q.o.matrixWorld);if(n)n.transformDirection(q.o.matrixWorld)}return p};
 /* ---- his own measure: x to his left, z in front of him, y up from his feet ---- */
 const toL=(c,p,o)=>{const g=c.A.I.g,a=g.rotation.y,s=g.scale.x||1,dx=p.x-g.position.x,dz=p.z-g.position.z,cs=Math.cos(a),sn=Math.sin(a);return(o||V()).set((dx*cs-dz*sn)/s,(p.y-g.position.y)/s,(dx*sn+dz*cs)/s)};
 const toW=(c,x,y,z,o)=>{const g=c.A.I.g,a=g.rotation.y,s=g.scale.x||1,cs=Math.cos(a),sn=Math.sin(a);return(o||V()).set(g.position.x+(x*cs+z*sn)*s,g.position.y+y*s,g.position.z+(-x*sn+z*cs)*s)};
 const fwd=(c,o)=>{const a=c.A.I.g.rotation.y;return(o||V()).set(Math.sin(a),0,Math.cos(a))};
 /* ---- how he stands to it ----
    the least bending that brings his shoulders within reach of where his hands have to be, with his head, his chest and his front knee clear
    of everything that stands there */
 const HY=1.5,REACH=1.13,HG=.16,HN=17,HF={f:null,x:0,z:0};
 /* what stands round him, as a map of heights (its real shape, not its box) */
 function map(c,x,z){const L=[];W.A.forEach(A=>{if(A===c.A||!A.I||!A.sl||W.FLAT.test(A.k)||!A.I.g.visible)return;const cu=F.cueOf(A);if(!cu||c.ride&&c.ride.includes(cu))return;const p=A.I.g.position,dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz>64)return;const S=W.slabs(A,0,p.x,p.z,A.I.g.rotation.y).filter(Boolean);if(!S.some(q=>W.cdist(q,x,z)<1.5)||S.every(q=>q.y0+p.y-(A.y||0)>2.3))return;if(A.ani){const t=[];A.I.g.traverse(o=>{if(o.isMesh)t.push(o)})}try{L.push(...PATCH.tris(A))}catch(e){}});HF.f=PATCH.field(L,[x,0,z],[1,0,0],[0,0,1],[0,1,0],HN,HN,HG,HG);HF.x=x;HF.z=z}
 function stance(c,tg,ign,o){o=o||{};const g=c.A.I.g,s=g.scale.x||1,mid=(HN-1)/2;
  const hit=(x,y,z,r)=>{toW(c,x,y,z,A0);r*=s;const u=(A0.x-HF.x)/HG+mid,v=(A0.z-HF.z)/HG+mid,k=Math.ceil(r/HG);let d=0;for(let j=Math.max(0,Math.round(v)-k);j<=Math.min(HN-1,Math.round(v)+k);j++)for(let i=Math.max(0,Math.round(u)-k);i<=Math.min(HN-1,Math.round(u)+k);i++){const h=HF.f[j*HN+i];if(h<-1e8)continue;const q=hyp(i-u,j-v)*HG;if(q>=r)continue;const lo=A0.y-Math.sqrt(r*r-q*q);if(h>lo){const e=Math.min(h-lo,r-q+.05);if(e>d)d=e}}return d};
  let best=null;for(const sf of[1,.45,.1])for(let i=0;i<=10;i++){const y=-i*.079,q=-y/.79;for(let j=0;j<=10;j++){const b=-.08+j*.125,pz=-.2*b*(1-q*.6),cb=Math.cos(b),sb=Math.sin(b);let co=b*b*(o.leg?.2:.42)+Math.max(0,b-(o.leg?.95:.75))*1.5+q*q*.42*(o.leg||1)+(1-sf)*.04,sh=0;
   for(const h of tg){const sy=HY+y+.85*cb,sz=pz+.85*sb,d=hyp(h.p.x-h.s*.6,h.p.y-sy,h.p.z-sz);if(d>REACH){sh=Math.max(sh,d-REACH);co+=(d-REACH)*6+(d-REACH>.02?.6:0)}else if(d<.62)co+=(.62-d)*1.6;else if(d>1.02)co+=(d-1.02)*.5}
   if(best&&co>=best.co)continue;
   co+=hit(0,HY+y+1.5*cb,pz+1.5*sb+.05,.46)*9+hit(0,HY+y+.7*cb,pz+.7*sb,.4)*5;if(best&&co>=best.co)continue;
   co+=hit(.24,Math.max(.4,.72+.1*(1-q)),pz+.1+.5*q*sf,.2)*4+hit(.24,.1,.3+.42*q*sf,.14)*3;if(best&&co>=best.co)continue;best={co,y,b,pz,q,sf,sh}}}
  return best}
 /* the whole body in that stance (P: people3d's pose) */
 function bend(P,S,o){const q=S.q;P.sp=[S.b,o.tw||0,0];P.pz=S.pz;P.hd=[cl((o.lk==null?.25:o.lk)-S.b*.35,-.4,.6),-(o.tw||0)*.6+(o.hy||0),0];P.toe=q>.5?.06:.16;PPL.feet(P,.23,(.16+.42*q)*(.35+.65*S.sf),.22,-.17-.52*q,S.y-.03,0,0,0,.2+1.08*q)}
 /* ---- what each kind of work is: at time t, where each hand is, and the thing in it ----
    out: {R:{p,n|d},L:{…},it:{p,q,lay,sq}} in the world */
 const hz=(w,t)=>{const h=w.hz||3.6,p=w.hp==null?.82:w.hp;let f=(t*h-p)%1;if(f<0)f+=1;return f};   // 0: it lands now
 const basis=(x,y,z,q)=>{MB.makeBasis(x,y,z);return q.setFromRotationMatrix(MB)};
 const frameOf=(w,f)=>{// the surface: N out of it, U along it (up; on a flat top, away from him), S to his left along it
  at(w.at,f.C,f.N);fwd(w.c,A0);f.F.copy(A0);if(Math.abs(f.N.y)>.6)f.U.copy(A0);else f.U.copy(UP);f.U.addScaledVector(f.N,-f.U.dot(f.N)).normalize();f.S.set(A0.z,0,-A0.x);f.S.addScaledVector(f.N,-f.S.dot(f.N)).addScaledVector(f.U,-f.S.dot(f.U)).normalize();return f};
 const FR={C:V(),N:V(),U:V(),S:V(),F:V()},HR={p:V(),n:V(),d:V()},HL={p:V(),n:V(),d:V()},IT={p:V(),q:new T.Quaternion(),lay:"grip",sq:1,pt:null},OUT={R:null,L:null,it:null};
 const hand=(h,p,n,d,g)=>{h.p.copy(p);h.N=!!n;h.D=!!d;if(n)h.n.copy(n);if(d)h.d.copy(d);h.g=g||(d?"f":"o");h.k=1;return h};
 // a tool in the right hand: its working end on p, the tool running along d (from the fist to that end), z: which way the end faces
 function tool(w,p,d,z){const M=w.M,tp=tipOf(M),X=A4.copy(d).normalize(),Z=A5.copy(z);if(tp.back)X.negate();Z.addScaledVector(X,-Z.dot(X));if(Z.lengthSq()<1e-4){Z.set(-X.z,0,X.x);if(Z.lengthSq()<1e-4)Z.set(0,0,1)}Z.normalize();if(tp.edge)Z.negate();const Y=A6.crossVectors(Z,X);basis(X,Y,Z,IT.q);
  const g=M.grip;IT.p.set(tp.p[0]-g[0],tp.p[1]-g[1],(tp.p[2]||0)-g[2]).applyQuaternion(IT.q);IT.p.negate().add(p);IT.lay="grip";IT.sq=1;IT.pt=null;OUT.it=IT;OUT.R=hand(HR,IT.p,null,A3.copy(d).normalize());return IT}
 // something in the right hand that is no tool: the far side of it on p
 function lump(w,p,out){const b=w.M.box;const r=Math.min(b.x1-b.x0,b.z1-b.z0)/2;IT.q.setFromAxisAngle(UP,w.c.A.I.g.rotation.y);IT.lay="mid";IT.sq=1;IT.pt=null;const h=(b.y1-b.y0)/2;IT.p.copy(p).addScaledVector(out,Math.abs(out.y)>.6?h:r);OUT.it=IT;A2.copy(IT.p).addScaledVector(FR.F,-r*.9);OUT.R=hand(HR,A2,A3.copy(FR.F).negate(),null)}
 /* (he pushes and pulls with straight legs, leaning into it, rather than squatting by it) */const LEG={push:{leg:3},grip:{leg:2.4}},DIG=1.25,DO={
  rub(w,t,f){if(!w.ring)w.ring=[w.at];const a=t*6.2,n=w.ring.length,u=((a/(2*PI))%1+1)%1*n,i=Math.floor(u)%n,j=(i+1)%n,k=u-Math.floor(u);at(w.ring[i],A0,A1);at(w.ring[j],A2,A3);A0.lerp(A2,k);A1.lerp(A3,k).normalize();
   if(w.M&&CLOTH.test(w.M.key)){const b=w.M.box,h=(b.y1-b.y0),sq=Math.min(1,.085/h);const Z=A4.copy(f.U).addScaledVector(A1,-f.U.dot(A1)).normalize(),Xx=A5.crossVectors(A1,Z);basis(Xx,A1,Z,IT.q);IT.p.copy(A0);IT.lay="foot";IT.sq=sq;IT.pt=null;OUT.it=IT;A0.addScaledVector(A1,h*sq);OUT.R=hand(HR,A0,A1)}
   else if(w.M&&w.M.hold==="tool"){tool(w,A0,A2.copy(f.U).multiplyScalar(.55).addScaledVector(A1,-.8),A1)}
   else if(w.M){OUT.L=hand(HL,A0.addScaledVector(A1,.02),A1);rest(w,"R");return}
   else OUT.R=hand(HR,A0.addScaledVector(A1,.02),A1);
   lean(w,f)},
  strike(w,t,f){const h=hz(w,t),big=/^(hit|smash)$/.test(w.k),am=big?1.45:.95,u=h<.12?0:h<.68?ez((h-.12)/.56):1-Math.pow((h-.68)/.32,2),a=am*u;
   if(w.M&&w.M.hold==="bag"||w.M&&/^(up|card|mid|aim)$/.test(w.M.hold)){A0.copy(f.C).addScaledVector(f.N,.75*u).addScaledVector(UP,.35*u);lump(w,A0,f.N);lean(w,f);return}
   if(!w.M){A0.copy(f.C).addScaledVector(f.N,.1+.55*u).addScaledVector(UP,.3*u);OUT.R=hand(HR,A0,null,null,"f");lean(w,f);return}
   // the handle lies along the surface as it lands; back it goes over his shoulder
   // (it comes from his right side; and his fist stays an arm's length off a wall, the handle slanting in to it)
   const flat=Math.abs(f.N.y)>.6,D0=()=>A1.copy(f.U).multiplyScalar(flat?1:.5).addScaledVector(f.S,flat?0:.6).addScaledVector(f.N,flat?-.12:-.58).normalize(),d0=D0(),tp=tipOf(w.M),z=A2.copy(f.N).negate();
   tool(w,f.C,d0,z);// (as it lands: this is where the fist is then)
   D0();const nd=f.N.dot(d0),nx0=f.N.x-d0.x*nd,ny0=f.N.y-d0.y*nd,nz0=f.N.z-d0.z*nd,nl=Math.sqrt(nx0*nx0+ny0*ny0+nz0*nz0)||1,nx=nx0/nl,ny=ny0/nl,nz=nz0/nl;
   const px=IT.p.x,py=IT.p.y,pz=IT.p.z,ca=Math.cos(a),sa=Math.sin(a),dx=d0.x*ca+nx*sa,dy=d0.y*ca+ny*sa,dz=d0.z*ca+nz*sa,zx=-nx*ca+d0.x*sa,zy=-ny*ca+d0.y*sa,zz=-nz*ca+d0.z*sa;
   const X=A4.set(dx,dy,dz),Z=A5.set(zx,zy,zz);if(tp.edge)Z.negate();if(tp.back)X.negate();const Y=A6.crossVectors(Z,X).normalize();Z.crossVectors(X,Y);basis(X,Y,Z,IT.q);
   // (up over his right shoulder, clear of his face; a big one goes right up over his head)
   const sy=w.c.A.I.g.position.y+(2.2+(w.S?w.S.y:0))*(w.c.A.I.g.scale.y||1);IT.p.set(px,py,pz).addScaledVector(f.N,(big?.34:.26)*u).addScaledVector(f.S,-(big?.34:.3)*u).addScaledVector(UP,cl(sy+(big?.72:.28)-py,big?.6:.34,1.5)*u);OUT.it=IT;OUT.R=hand(HR,IT.p,null,A3.set(dx,dy,dz));lean(w,f)},
  cut(w,t,f){const q=Math.sin(t*8.5);if(!w.M||w.M.hold!=="tool"){A0.copy(f.C).addScaledVector(f.U,q*.14).addScaledVector(f.N,.03);if(w.M)lump(w,A0,f.N);else OUT.R=hand(HR,A0,f.N);lean(w,f);return}
   if(tipOf(w.M).edge){A0.copy(f.C).addScaledVector(f.U,q*.16).addScaledVector(f.N,-.02);tool(w,A0,A1.copy(f.U).addScaledVector(f.N,-.18).normalize(),A2.copy(f.N).negate())}
   else{A0.copy(f.C).addScaledVector(f.S,q*.05).addScaledVector(f.N,.02+.05*(1+Math.sin(t*8.5)));tool(w,A0,A1.copy(f.N).multiplyScalar(-.8).addScaledVector(f.U,.5).normalize(),f.S)}lean(w,f)},
  stir(w,t,f){const a=t*6.5;A0.copy(f.C).addScaledVector(f.S,Math.cos(a)*.13).addScaledVector(f.U,Math.sin(a)*.1);if(w.M&&w.M.hold==="tool"){A0.addScaledVector(UP,-.06);tool(w,A0,A1.set(-f.F.x*-.25+Math.cos(a)*.08,-1,-f.F.z*-.25+Math.sin(a)*.08).normalize(),f.F)}else if(w.M)lump(w,A0.addScaledVector(UP,.12),UP);else OUT.R=hand(HR,A0.addScaledVector(UP,.1),null,null,"f");lean(w,f)},
  press(w,t,f){const u=(t-w.t0)/(w.t1-w.t0),b=.5+.5*Math.cos((t-w.t0)*PI*2/Math.max(.55,(w.t1-w.t0)/3)),o=.34*b*(1-ez((u-.84)/.1));if(w.M&&w.M.hold==="tool"){A0.copy(f.C).addScaledVector(f.N,o*.6);tool(w,A0,A1.copy(f.N).multiplyScalar(-1).addScaledVector(UP,-.12).normalize(),f.S)}else if(w.M){A0.copy(f.C).addScaledVector(f.N,o);lump(w,A0,f.N)}
   else{// (the tip of his finger, straight at it)
    A0.copy(f.C).addScaledVector(f.N,.13+o*.7);OUT.R=hand(HR,A0,null,null,"p");HR.aim=1}rest(w,"L")},
  push(w,t,f){const s=w.side;OUT.R=hand(HR,at(s[0],A0,A1).addScaledVector(A1,.015),A1);if(w.M){IT.off=1;OUT.it=null}OUT.L=hand(HL,at(s[1],A2,A3).addScaledVector(A3,.015),A3)},
  grip(w,t,f){const tug=Math.max(0,heave(t-w.t0-.15))*.1;if(w.M&&w.M.hold==="tool"){A0.copy(f.C).addScaledVector(f.N,tug);tool(w,A0,A1.copy(f.N).multiplyScalar(-1).addScaledVector(UP,-.25).normalize(),f.S);if(LONG.test(w.M.key)){A2.copy(IT.p).addScaledVector(A1.copy(HR.d),-.42);OUT.L=hand(HL,A2,null,A1);return}lean(w,f);return}
   const s=w.side;at(s[0],A0,A1);OUT.R=hand(HR,A0.addScaledVector(A1,.05),A1,null,"f");at(s[1],A2,A3);OUT.L=hand(HL,A2.addScaledVector(A3,.05),A3,null,"f");if(w.M){rest(w,"R");OUT.R=null;rest(w,"R")}},
  lift(w,t,f){const s=w.side,/* (not here yet: he does not stretch for what is on its way to him) */nr=p=>{const g=w.c.A.I.g.position,sc=w.c.A.I.g.scale.x||1;return 1-ez((Math.hypot(p.x-g.x,p.z-g.z)/sc-1.25)/.7)};if(w.hs){/* (a hand on either side of it as he sees it, however it turns or flutters) */at(s[0],A0);at(s[1],A2);A0.add(A2).multiplyScalar(.5);A2.copy(A0);A0.addScaledVector(f.S,-w.hs);A2.addScaledVector(f.S,w.hs);OUT.R=hand(HR,A0,A1.copy(f.S).negate());OUT.L=hand(HL,A2,A3.copy(f.S));OUT.R.k=nr(A0);OUT.L.k=nr(A2);return}OUT.R=hand(HR,at(s[0],A0,A1),A1);OUT.L=hand(HL,at(s[1],A2,A3),A3);OUT.R.k=nr(A0);OUT.L.k=nr(A2)},
  wind(w,t,f){const a=t*7.5,r=w.r||.3;A0.copy(f.C).addScaledVector(f.S,Math.cos(a)*r).addScaledVector(f.U,Math.sin(a)*r*.8).addScaledVector(f.N,.07+.05*Math.cos(a*2));if(w.M){lump(w,A0,f.N)}else OUT.R=hand(HR,A0,null,null,"f");lean(w,f)},
  sew(w,t,f){const u=Math.max(0,Math.sin(t*6)),v=Math.cos(t*3)*.12;A0.copy(f.C).addScaledVector(f.U,v).addScaledVector(f.N,.05+u*.42).addScaledVector(f.S,-u*.3);OUT.R=hand(HR,A0,null,null,"f");lean(w,f);if(w.M)IT.off=1},
  dig(w,t,f){const k=(t*DIG)%1,dn=k<.4?ez(k/.4):1-ez((k-.4)/.6),x=(1-dn);if(w.M&&LONG.test(w.M.key)){/* (in, up, and over his shoulder to his right) */A0.copy(f.C).addScaledVector(UP,x*.62-.06).addScaledVector(f.F,-x*.12).addScaledVector(f.S,-x*x*.42);tool(w,A0,A1.copy(f.F).multiplyScalar(.6+x*.5).addScaledVector(f.S,-x*.3).addScaledVector(UP,-1).normalize(),f.F);two(w);return}
   // with his hands: he scoops it toward himself, one hand after the other
   const j=(k+.5)%1,d2=j<.4?ez(j/.4):1-ez((j-.4)/.6);A0.copy(f.C).addScaledVector(f.F,.16-.42*(1-dn)).addScaledVector(f.S,-.17).addScaledVector(UP,.05+.3*(k>.4?Math.sin((k-.4)/.6*PI):0));OUT.R=hand(HR,A0,A1.set(-f.F.x*.75,.66,-f.F.z*.75).normalize());
   A0.copy(f.C).addScaledVector(f.F,.16-.42*(1-d2)).addScaledVector(f.S,.17).addScaledVector(UP,.05+.3*(j>.4?Math.sin((j-.4)/.6*PI):0));OUT.L=hand(HL,A0,A1);if(w.M)IT.off=1},
  sweep(w,t,f){const q=Math.sin(t*5.2),lift=Math.max(0,-Math.cos(t*5.2))*.1;A0.copy(f.C).addScaledVector(f.S,q*.38).addScaledVector(UP,.02+lift);if(w.M&&(w.M.hold==="pole"||w.M.hold==="tool")){tool(w,A0,A1.copy(f.F).multiplyScalar(.62).addScaledVector(f.S,q*.3).addScaledVector(UP,-1).normalize(),f.F);if(w.M.hold==="pole")two(w);return}
   if(w.M){A0.addScaledVector(UP,.03);lump(w,A0,UP);rest(w,"L")}else{OUT.R=hand(HR,A0.addScaledVector(UP,.03),UP);rest(w,"L")}},
  apply(w,t,f){const q=.06*(1+Math.sin(t*5));A0.copy(f.C).addScaledVector(f.N,.02+q);if(w.M&&w.M.hold==="tool")tool(w,A0,A1.copy(f.N).negate().addScaledVector(UP,-.2).normalize(),f.S);else if(w.M)lump(w,A0,f.N);else OUT.R=hand(HR,A0,f.N);rest(w,"L")},
  pat(w,t,f){const q=Math.max(0,Math.sin(t*6))*.12;A0.copy(f.C).addScaledVector(f.N,.02+q);if(w.M){OUT.L=hand(HL,A0,f.N);rest(w,"R")}else{OUT.R=hand(HR,A0,f.N);rest(w,"L")}},
  // a move somebody made up (cine3d-improv.js): each hand from one place on it to the next, or off it altogether
  free(w,t,f){const h=IMP.hands(w.mv,t-w.t0,!!w.M),go=(q,H,A,B)=>{at(w.pl[q.a],A,A2);at(w.pl[q.b],A3,B);A.lerp(A3,q.k);B.lerp(A2,1-q.k).normalize();return A};
   if(h.R){go(h.R,HR,A0,A1);if(w.M){const n=A6.copy(A1),p=A5.copy(A0);if(w.M.hold==="tool"||w.M.hold==="pole"){tool(w,w.tp.copy(p),A1.copy(n).negate().addScaledVector(UP,-.25).addScaledVector(f.S,.25).normalize(),w.tn.copy(n).negate())}else{w.tp.copy(p);w.tn.copy(n);lump(w,w.tp,w.tn)}}else OUT.R=hand(HR,A0.addScaledVector(A1,.02),A1);if(OUT.R)OUT.R.k=h.R.w}
   if(h.L){go(h.L,HL,A0,A1);OUT.L=hand(HL,A0.addScaledVector(A1,.02),A1);OUT.L.k=h.L.w}},
  // to its place, let go, and the hands away
  place(w,t,f){const u=ez((t-w.t0-.1)/Math.max(.2,w.tk-w.t0-.12)),b=w.M?w.M.box:null;if(!b){OUT.R=null;return}const v=t>w.tk?ez((t-w.tk-.12)/.4):0,C=carryAt(w.c,w.x,w.M);
   const h=(b.y1-b.y0)/2,up=Math.sin(u*PI)*.18;IT.lay="mid";IT.sq=1;IT.pt=null;IT.q.copy(C.q).slerp(w.pq,u);A0.copy(C.m).lerp(w.pm,u);A0.y+=up;IT.p.copy(A0);OUT.it=t<w.tk+.02?IT:null;if(t>=w.tk)A0.copy(w.pm);
   const hw=Math.min(.62,w.hw),Sx=A1.set(f.F.z,0,-f.F.x);// (his left)
   if(w.two){A2.copy(A0).addScaledVector(Sx,-hw-.02-v*.2).addScaledVector(f.F,-v*.35).addScaledVector(UP,v*.3+w.gy);OUT.R=hand(HR,A2,A3.copy(Sx).negate());A2.copy(A0).addScaledVector(Sx,hw+.02+v*.2).addScaledVector(f.F,-v*.35).addScaledVector(UP,v*.3+w.gy);OUT.L=hand(HL,A2,Sx)}
   else{A2.copy(A0).addScaledVector(f.F,-w.hd-.02-v*.3).addScaledVector(UP,v*.3+w.gy);OUT.R=hand(HR,A2,A3.copy(f.F).negate());rest(w,"L")}},
  give(w,t,f){const u=ez((t-w.t0-.05)/Math.max(.2,w.tk-w.t0-.1)),v=t>w.tk?ez((t-w.tk-.1)/.35):0,C=w.M?carryAt(w.c,w.x,w.M):null;at(w.mt,A0);if(C){IT.lay="mid";IT.sq=1;IT.pt=null;IT.q.copy(C.q);IT.p.copy(C.m).lerp(A0,u);OUT.it=t<w.tk+.02?IT:null;A0.copy(IT.p)}
   // (held out just as he carried it, in the same hand or hands, until the other one has it; then his arms come back)
   if(C&&t<w.tk){(w.gq=w.gq||new T.Quaternion()).copy(C.q);A2.copy(C.R.p).sub(C.m).add(A0);OUT.R=hand(HR,A2,A4.copy(C.R.n||A3.copy(f.F).negate()));if(C.two){A5.copy(C.L.p).sub(C.m).add(A0);OUT.L=hand(HL,A5,A3.copy(C.L.n||f.F))}else rest(w,"L")}
   else{at(w.mt,A2);if(C)A2.add(A4.copy(C.R.p).sub(C.m).multiplyScalar(1-v));else A2.addScaledVector(f.F,-.12);A2.addScaledVector(f.F,-v*.5).addScaledVector(UP,-v*.28);OUT.R=hand(HR,A2,A3.copy(f.F).negate());
    if(C&&C.two){at(w.mt,A2);A2.add(A4.copy(C.L.p).sub(C.m)).addScaledVector(f.F,-v*.5).addScaledVector(UP,-v*.4);OUT.L=hand(HL,A2,C.L.n||f.F);OUT.L.k=1-ez((t-w.tk-.15)/.4)}else rest(w,"L")}}};
 // the other hand: on the thing beside where he works, or on his own knee, or hanging easily
 function lean(w,f){if(w.lh){at(w.lh,A0,A1);OUT.L=hand(HL,A0.addScaledVector(A1,.015),A1)}else rest(w,"L")}
 function rest(w,sd){const s=sd==="L"?1:-1,q=w.S?w.S.q:0,b=w.S?w.S.b:0,H=sd==="L"?HL:HR;
  // (the lower he goes, the more of its weight his arm puts there: the hand does not jump to his knee)
  const own=sd==="R"&&w.M,kq=s>0?own?q>.55?1:0:ez((q-.12)/.6):0,kb=own?b>.42?1:0:ez((b-.1)/.45),kk=Math.max(kq,kb);
  if(kk>.01){toW(w.c,s*.26,1.08-.4*q,.36-.1*q,A0);A1.copy(fwd(w.c,A1)).multiplyScalar(.9).setY(.45).normalize();if(kq>0){A0.lerp(toW(w.c,.26,.98,.3+.28*w.S.sf,A2),kq/kk);A1.lerp(A3.set(0,1,0),kq/kk).normalize()}}
  else{if(sd==="R"&&w.M){const C=carryAt(w.c,w.x,w.M);IT.p.copy(C.p);IT.q.copy(C.q);IT.lay=C.lay;IT.sq=1;OUT.it=IT;OUT.R=hand(HR,C.R.p,C.R.n,C.R.d);return}OUT[sd]=null;return}
  if(sd==="R"&&w.M){OUT.it=null;IT.off=1}OUT[sd]=hand(H,A0,A1);OUT[sd].k=kk}
 // the other hand on the same long handle, further from its working end
 function two(w){const L=A2.copy(HR.d).multiplyScalar(-.62).add(IT.p);OUT.L=hand(HL,L,null,A1.copy(HR.d));
  // (the lower hand is the left one: closer to the floor, the right at the end)
  const lo=HR.p.y<HL.p.y;if(lo){A0.copy(HR.p);HR.p.copy(HL.p);HL.p.copy(A0)}}
 /* ---- how a thing is carried when nothing is being done with it ----
    C: p,q,lay of the thing, m its middle, R/L the hands */
 const CC=new Map();
 function carryAt(c,x,M,left){let C=CC.get(c);if(!C)CC.set(c,C={p:V(),q:new T.Quaternion(),m:V(),lay:"grip",R:{p:V(),n:null,d:null,vn:V(),vd:V()},L:{p:V(),n:null,d:null,vn:V(),vd:V()},two:false});
  const R=c.A.I.R,g=c.A.I.g,a=g.rotation.y,s=left?1:-1,b=M.box,w=(b.x1-b.x0)/2,h=b.y1-b.y0,d=(b.z1-b.z0)/2,sp=R.spine,sn=Math.sin(a),cs=Math.cos(a);sp.updateWorldMatrix(true,false);
  const spot=(x,y,z,o)=>sp.localToWorld(o.set(x,y,z)),F0=A6.set(sn,0,cs),card=M.hold==="card"&&!M.stand;
  C.R.n=C.R.d=C.L.n=C.L.d=null;C.two=false;C.lay="grip";
  const both=!left&&(M.hold==="mid"||(M.hold==="up"&&!M.air&&(w>.38||d>.38||h>1.02))||card&&(w>.4||M.key==="pillow"));
  if(both){// between his two hands, in front of him
   C.two=true;C.lay="mid";const hh=card?(b.z1-b.z0)/2:h/2,dd=card?h/2:d,tall=h>1.02&&!card,y=.38+Math.min(.12,hh*.3)+(tall?.12:0);spot(0,y,.46+dd+.06,C.m);
   if(card){A0.set(cs,0,-sn);A1.set(sn,0,cs);basis(A0,A1,A2.set(0,-1,0),C.q)}else C.q.setFromAxisAngle(UP,a);C.p.copy(C.m);
   const hx=Math.min(w,.52),yy=tall?-.1:M.hold==="mid"?-hh*.2:0,un=w>.56;// (too wide to be held by its ends: from below)
   for(const [H,k] of[[C.R,-1],[C.L,1]]){H.n=H.vn;if(un){H.p.copy(C.m).addScaledVector(A0.set(cs,0,-sn),k*.38);H.p.y-=hh+.015;H.p.addScaledVector(F0,-Math.min(.12,dd*.5));H.n.set(0,-1,0)}else{H.p.copy(C.m).addScaledVector(A0.set(cs,0,-sn),k*(hx+.015));H.p.y+=yy;H.n.set(k*cs,0,-k*sn)}}return C}
  const H=left?C.L:C.R;
  if(M.hold==="bag"){// it hangs from his fist, clear of his leg
   spot(s*(.78+Math.min(.3,d)),-.22,.22,H.p);C.q.setFromAxisAngle(UP,a+PI/2);H.d=H.vd.set(sn,0,cs)}
  else if(M.hold==="tool"){spot(s*.5,.32,.72,H.p);H.d=H.vd.set(sn*.42+cs*s*.12,.9,cs*.42-sn*s*.12).normalize();const Z=A1.set(sn,-.42,cs);Z.addScaledVector(H.d,-Z.dot(H.d)).normalize();basis(A0.copy(H.d),A2.crossVectors(Z,A0),Z,C.q)}
  else if(M.hold==="pole"){spot(s*.86,.2,.42,H.p);const back=TIP[M.key]&&TIP[M.key].back;H.d=H.vd.set(sn*.05,1,cs*.05).normalize();const Z=A1.set(sn,0,cs);Z.addScaledVector(H.d,-Z.dot(H.d)).normalize();basis(A0.copy(H.d),A2.crossVectors(Z,A0),Z,C.q)}
  else if(M.hold==="aim"){spot(s*.5,.42,.8,H.p);H.d=H.vd.set(sn,.06,cs).normalize();basis(A0.copy(H.d),A1.set(0,1,0),A2.set(-cs,0,sn),C.q)}
  else if(card){spot(s*.44,.44,.72+h/2,H.p);A0.set(cs,0,-sn);basis(A0,A1.set(sn,0,cs),A2.set(0,-1,0),C.q);H.n=H.vn.set(-sn,0,-cs)}
  else if(M.air){/* (up and away to his side, so that it never floats in front of his face) */spot(s*.9,.08,.5,H.p);H.d=H.vd.set(cs*s*.62+sn*.3,.8,-sn*s*.62+cs*.3).normalize();C.q.setFromUnitVectors(UP,H.d).multiply(KQ0.setFromAxisAngle(UP,a))}
  else{// small, upright: in his hand, his palm behind it
   const r=Math.min(w,d);spot(s*.46,.34,.64,H.p);C.q.setFromAxisAngle(UP,a);C.lay="mid";C.m.copy(H.p).addScaledVector(F0,r+.02);C.p.copy(C.m);C.m.y+=0;H.n=H.vn.set(-sn,0,-cs);return C}
  C.p.copy(H.p);const g0=M.grip;C.m.set((b.x0+b.x1)/2-g0[0],(b.y0+b.y1)/2-g0[1],(b.z0+b.z1)/2-g0[2]).applyQuaternion(C.q).add(C.p);return C}
 /* ---- before the film plays: where every piece of work really is ---- */
 const prep=()=>{const g=prepG();let r;while(!(r=g.next()).done);return r.value};
 /* the way he holds a long tool while he works with it: tried at moments all through the work, once the film can show him at it */
 /* (and how far back he keeps his head from what, or whom, he bends over: one way for all of it, not in and out at every beat) */
 function* steady(){for(const w of works){if(!w.TG)continue;w.col=[];w.bc=0;w.cn=0;w.ar={};const ro={},ra={},c=w.c,R=c.A.I.R,free=w.T&&!R.seated&&R.aR,own=s=>w.ar[s];const n=Math.min(9,Math.max(4,Math.ceil((w.t1-w.t0)/.22)));for(let i=0;i<n;i++){base(w.t0+.2+(w.t1-w.t0-.4)*(i+.5*((i*7)%3)/3)/n);if(free)for(const s of["R","L"])if(!own(s)){const o=restAt(c,R,s,w.T);if(o&&(!ro[s]||o.k>ro[s].k))ro[s]=o}if(i%3===2)yield}
   w.bk=w.bc<.015?0:Math.min(.5,w.bc);
   const P=w.col;w.col=null;for(const s in ro)if(own(s)||ro[s].k<.25)delete ro[s];if(Object.keys(ro).length)w.ro=ro;
   // (and just after it, while he is still there)
   if(free){const p=CF.posAt(c,w.t1),still=t=>{const q=CF.posAt(c,t);return hyp(q.x-p.x,q.z-p.z)<.06&&!works.some(o=>o!==w&&o.c===c&&o.t0>w.t1-.1&&t>o.t0-.25)};for(let i=0;i<4;i++){const t=w.t1+.3*(i+1);if(!still(t))break;base(t);for(const s of["R","L"]){const o=restAt(c,R,s,w.T);if(o&&!holding(c,t)[s])(ra[s]=ra[s]||[])[i]=o}}yield;if(Object.keys(ra).length)w.ra=ra}
   if(!w.cn||w.kind==="place")continue;let b=0,bs=1e9;for(let i=0;i<SWN;i++){const e=(P[i]<.02?0:P[i]*3+.3)+i*.14*.12;if(e<bs){bs=e;b=i}}w.sw=b*.14}}
 function* prepG(){const done=[];works.push(...extra());for(const w of works){yield;let ok=false;try{ok=w.kind&&aimAt(w)}catch(e){console.warn("reach: "+(e&&e.stack||e))}
   if(ok){done.push(w);const L=byC.get(w.c)||[];L.push(w);byC.set(w.c,L)}else w.c.Q.forEach(q=>{if(q.v==="work"&&q.t>w.t0-.1&&q.t<w.t1)q.v=w.p||"stand"})}
  DONE=done;
  for(const c of cars())c.A.I.R.rx=(P,t,R)=>body(c,P,t);on=true;for(const w of done){yield;try{clearOf(w);leanOn(w)}catch(e){console.warn("reach: "+(e&&e.stack||e))}}return done}
 // (his free arm would go into it: then that hand leans on it, on one and the same spot for as long as he works)
 function leanOn(w){if(w.lh||!w.T||w.T.per||w.T.ani||!/^(rub|cut|stir|wind|sew)$/.test(w.kind))return;const c=w.c,a=c.A.I.R.aL,B=W.box(w.T);if(!a||!a.sh)return;let hit=null;
  for(const u of[.5,.3,.7]){base(w.t0+(w.t1-w.t0)*u);c.A.I.g.updateMatrixWorld(true);a.sh.getWorldPosition(LN0);a.wr.getWorldPosition(LN1);if(W.cdist(B,LN1.x,LN1.z)>.3||LN1.y>B.y1+.25||LN1.y<B.y0-.2)continue;LN1.sub(LN0);const l=LN1.length()||1,h=cast(rootsOf(w.T),LN0,LN1.multiplyScalar(1/l),l+.05);if(!h)continue;const d=h.p.distanceTo(LN0);if(d>.8&&d<1.3){hit=h;break}}
  if(hit)w.lh=pin(w.T,hit)}
 const LN0=V(),LN1=V();
 /* his head, his chest and his knees are before the thing, not in it: as he really stands there, at a few moments of it, a ray from behind him through
    each of them says how far it is in. He does it from that much further back (posAt adds sh) */
 const SHO=[["aR",0,0,0,.3],["aL",0,0,0,.3]],SH1=[["aR",0,0,0,.14],["aL",0,0,0,.14]];
 const LGS=[["gL",0,0,0,.2],["gR",0,0,0,.2],["footL",0,0,.1,.16],["footR",0,0,.1,.16]];
 const BS=[["head",0,.42,.1,.4],["head",0,.75,.05,.3],["spine",0,1,.05,.3],["spine",0,.5,.08,.33],["spine",0,.1,.08,.34],["g",0,.75,.12,.26]];
 function clearOf(w){const c=w.c,g=c.A.I.g,R=c.A.I.R;if(R.seated||c.ride&&c.ride.length||w.kind==="give")return;const s=g.scale.x||1,F0=V(),O=V(),D=V();let mx=0,m2=0;
  // (when he is done he straightens up and turns about: that takes more room than bending over it did. Until he walks off, or takes to it again)
  const nx=(()=>{const p=CF.posAt(c,w.t1),k=c.P.findIndex(k=>k.t>w.t1&&hyp(k.x-p.x,k.z-p.z)>.05);let e=k>0?Math.max(w.t1,c.P[k-1].t):k===0?w.t1:1e9;for(const o of works)if(o!==w&&o.c===c&&o.t0>=w.t1-.05)e=Math.min(e,o.t0-.4);return e})(),F1=V();base(w.t1-.05);fwd(c,F1);
  for(const u of[.15,.4,.65,.9,2,3,5,7]){const t=u>1?w.t1+(u-1.4)*.3:w.t0+(w.t1-w.t0)*u;/* (it is put right, and is itself again: just where he was bending) */if(u===2){m2=mx;mx=0;if(nx-w.t1<.9)break}if(u>1&&t>nx)break;base(t);if((g.position.y||0)>.3||c.sh&&c.sh.some(q=>t>q.t0-.3&&t<q.t1+.3)){if(u>1)break;return}g.updateMatrixWorld(true);if(u>1)F0.copy(F1);else fwd(c,F0);const nr=[];for(const A of W.A){if(A===c.A||!A.I||W.FLAT.test(A.k)||!A.I.g.visible||(A.riders||[]).includes(c.A)||c.A.sup===A)continue;const b=W.box(A),p=g.position;if(A===w.T||W.cdist(b,p.x,p.z)<1.7)nr.push(A.I.g)}if(!nr.length)continue;
   for(const [o,x,y,z,r0] of u>1?BS.concat(SHO):/^(push|lift|grip)$/.test(w.kind)?BS.concat(LGS):BS.concat(SH1)){const r=r0*s,n=o==="g"?null:o==="aR"||o==="aL"?R[o]&&R[o].sh:o==="gL"||o==="gR"?R[o]&&(R[o].k||R[o].a):R[o];if(!n&&o!=="g")continue;if(n)n.localToWorld(D.set(x,y,z));else toW(c,x,y,z,D);if(D.y<(/^(g[LR]|foot)/.test(o)?.12:.45))continue;for(const k of[0,-.65,.65]){O.copy(D).addScaledVector(F0,-1.35);O.x+=F0.z*k*r;O.z-=F0.x*k*r;const far=1.35+r*(k?.76:1),h=cast(nr,O,F0,far);if(!h)continue;const e=far-h.p.distanceTo(O);if(e<far-.15&&e>mx)mx=e}}}
  const u0=nx-w.t1>=.9,end=u0?mx:0;mx=m2||(u0?0:mx);
  const back=(t,d,t0,t1,o)=>{base(t);if(o)F0.copy(F1);else fwd(c,F0);const p=CF.posAt(c,t);asOf(t,()=>{for(let i=0;i<4&&d>.08;i++,d*=.7)if(W.clear(p.x,p.z,p.x-F0.x*d,p.z-F0.z*d,.3,[c.A].concat(w.T||[])))return;d=0});if(d>.08){const q={t0,t1,x:-F0.x*d,z:-F0.z*d};if(o){q.in=Math.max(.35,d*.8);q.t0=t0+q.in;q.out=Math.max(.35,d*.7)}(c.sh=c.sh||[]).push(q)}};
  if(end>.1&&u0)back(w.t1-.05,Math.min(.8,end+.05),w.t1-.1,nx,1);if(mx>=.1)back(w.t0+(w.t1-w.t0)*.5,Math.min(.95,mx-.04),w.t0,w.t1)}
 /* they make room for him: whoever stands between us and what his hands are at walks a few steps aside first, to where he sees it too */
 const IDLE=/^(stand|sad|idea|sabr|wesh|khashm|heart|palm|yes|ardah|gossip|selfie|peek|thumb|think|scared|shock|worry|nervous|cry|angry|look|phone|talk|laugh|clap|hide|sweat|shiver|wave|cheer|point|hips|cross|panic|gasp|pray|cough|sorry|facepalm|clasp|chin|scratch|watch|_)/;
 let DONE=[];
 // (whom it is no trouble to ask for a step aside: he is only standing there, then and for a while before)
 const busyOf=()=>{const S=new Set();for(const w of works){if(w.T)S.add(w.T);if(w.key&&w.key.c)S.add(w.key.c.A)}return S};
 const idle=(d,w,busy)=>{const A=d.A,H=X.hero();if(d===H||d===w.c||busy.has(A)||!A.per||A.board||(A.riders||[]).length||!A.I||!A.I.R||A.I.R.seated)return null;const t=w.t0+.1,q=CF.stepAt(d.Q,t);if(!q||typeof q.v!=="string"||!IDLE.test(q.v)&&q.v!=="stand")return null;const p=CF.posAt(d,t);if((p.y||0)>.05)return null;
  let last=0;for(const k of d.P)if(k.t<=t&&k.t>last)last=k.t;for(const y of d.Y)if(y.t<=t)last=Math.max(last,y.t+(y.d||0));const nx=d.P.find(k=>k.t>t&&hyp(k.x-p.x,k.z-p.z)>.02);if(nx&&nx.t<w.t1+.6)return null;if(d.Q.some(k=>k.t>w.t0-2.4&&k.t<w.t0&&!IDLE.test(k.v)&&k.v!=="stand"))return null;return{p,q,last}};
 // he walks to where he is not in the way (inWay(x,z)), and still sees it. false: there is no such place, or no time
 const aside=(d,w,fr,inWay,more)=>asOf(w.t0+.1,()=>aside0(d,w,fr,inWay,more));
 function aside0(d,w,fr,inWay,more){const A=d.A,{p,q,last}=fr,P=d.P,t=w.t0+.1,p0=w.TG[w.TG.length>>1][0].p,SS=W.poseSl(A.I,"stand"),ign=[A];let b=null;
  for(const r of[1.7,2.1,2.6,3.2,4])for(let a=0;a<16;a++){const an=a/16*6.283,x=p0.x+Math.sin(an)*r,z=p0.z+Math.cos(an)*r;if(inWay(x,z))continue;const L=hyp(x-p.x,z-p.z);if(L>5||L<.5)continue;const yw=Math.atan2(p0.x-x,p0.z-z),sc=L+Math.abs(r-2.2)*.6+(more?more(x,z):0);if(b&&sc>=b.sc)continue;
   if(F.cues.some(e=>{if(e===d||!e.A.per)return false;const n=e.P.length>1?Math.min(60,Math.ceil((F.dur-t)/.35)):0;for(let i=0;i<=n;i++){const q=CF.posAt(e,t+i*.35);if(hyp(q.x-x,q.z-z)<1.15)return true}return false}))continue;/* (nor where anybody comes by later on) */if(!W.posedFree(x,z,yw,SS,ign))continue;const pts=W.path(p,{x,z},ign);if(!pts||!pts.length)continue;let l=0,u=p;for(const k of pts){l+=hyp(k.x-u.x,k.z-u.z);u=k}if(l>L*1.5+.6)continue;b={sc,x,z,yw,pts,l}}
  if(!b)return false;const sp=2.3,dt=b.l/sp,ts=Math.max(last+.05,w.t0-dt-.35);if(ts+dt>w.t0+.7)return false;
  const y0=CF.yawAt(d,ts),K=[{t:ts,x:p.x,z:p.z,y:0}];let tt=ts,u=p;const Yk=[];let yw=y0;const near=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
  for(const k of b.pts){const l=hyp(k.x-u.x,k.z-u.z);if(l<.05)continue;const yn=near(yw,Math.atan2(k.x-u.x,k.z-u.z));Yk.push({t:Math.max(0,tt-.12),v:yn,d:.24,f:yw});yw=yn;tt+=l/sp;K.push({t:tt,x:k.x,z:k.z,y:0});u=k}
  const yn=near(yw,b.yw);Yk.push({t:tt-.05,v:yn,d:.34,f:yw});
  // whatever else he does from that place later, he does from here
  for(const k of P)if(k.t>ts&&hyp(k.x-p.x,k.z-p.z)<=.02){k.x=u.x;k.z=u.z}else if(k.t>ts)break;
  P.push(...K);P.sort((a,b)=>a.t-b.t);for(const k of Yk)d.Y.push(k);d.Y.sort((a,b)=>a.t-b.t);const Q=d.Q,qv=(CF.stepAt(Q,tt+.05)||q).v;d.Q=Q.filter(k=>k.t<=ts||k.t>tt+.05);d.Q.push({t:ts,v:"walk"},{t:tt+.02,v:qv});d.Q.sort((a,b)=>a.t-b.t);d.gs=null;W.gen=(W.gen||0)+1;return true}
 // (lens(w): where the lens is while he does it. True if somebody has moved)
 function room(lens){const H=X.hero();let any=false;if(!H)return false;
  const way=(v,cam,x,z)=>{const h=CF.posAt(H,v.t0+.1),g0=(v.TG[v.TG.length>>1]||[])[0]||(v.TG.find(g=>g&&g.length)||[])[0];if(!g0)return false;const p0=g0.p;if(hyp(x-h.x,z-h.z)<1.2)return true;for(const f of[0,.33,.67,1]){const ux=mix(p0.x,h.x,f)-cam[0],uz=mix(p0.z,h.z,f)-cam[2],l=hyp(ux,uz)||1,k=((x-cam[0])*ux+(z-cam[2])*uz)/l;if(k<l+.25&&k>-1&&Math.abs((x-cam[0])*uz-(z-cam[2])*ux)/l<.78)return true}return false};
  // (he who is going to be given something, or worked on, stays where he is)
  const busy=busyOf();
  for(const w of DONE){const cam=lens(w);if(!cam)continue;if(w.c!==H||!w.TG||!w.TG.length||w.t1-w.t0<.5)continue;
   for(const d of F.cues){const fr=idle(d,w,busy);if(!fr||!way(w,cam,fr.p.x,fr.p.z))continue;
    if(aside(d,w,fr,(x,z)=>way(w,cam,x,z),(x,z)=>{let s=0;for(const v of DONE)if(v!==w&&v.c===H&&v.TG&&v.TG.length&&v.t0>w.t0-3){const e=lens(v);if(e&&way(v,e,x,z))s+=6}return s}))any=true}}return any}
 // whoever works, or ever holds anything
 let CARS=null;function cars(){if(CARS)return CARS;const S=new Set(works.map(w=>w.c));items.forEach(x=>x.it.keys.forEach(k=>{if((k.m==="hand"||k.m==="pop")){const c=k.m==="pop"?X.hero():k.c;if(c&&c.A.per&&c.A.I.R.aR)S.add(c)}}));return CARS=[...S].filter(c=>c&&!c.A.I.R.seated)}
 const keyAt=(x,t)=>{let k=null;for(const q of x.it.keys){if(q.t<=t)k=q;else break}return k};
 /* the set as it is at a moment of the film: where everything stands then, as it is then (the compiler leaves it as it ends up) */
 function asOf(t,fn){const L=W.A.slice(),K=L.map(A=>[A,A.x,A.z,A.y,A.yaw,A.sl,A.fp]);const un=b=>b.filter(Boolean).reduce((a,b)=>a?{x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1),z0:Math.min(a.z0,b.z0),z1:Math.max(a.z1,b.z1)}:Object.assign({},b),null);
  try{const out=[];for(const A of L){const c=F.cueOf(A);if(!c)continue;if(c.on&&(t<c.on[0]||t>c.on[1])||c.hid&&c.hid.some(h=>t>=h[0]&&t<h[1])){if(!A.gear)out.push(A);continue}const p=CF.posAt(c,t),a=CF.yawAt(c,t);if(hyp(p.x-A.x,p.z-A.z)>.02){A.x=p.x;A.z=p.z}if(Math.abs((p.y||0)-(A.y||0))>.02)A.y=p.y||0;if(Math.abs(a-A.yaw)>.02)A.yaw=a;
    if(!A.per&&!A.ani&&!A.gear&&c.tf&&c.tf.length&&c.S.length){const tf=CF.tfAt(c,t),q=CF.stepAt(c.S,t);let sl=q&&W.stateSl(A,q.v);if(sl&&tf)sl=CF.tfSl(sl,tf).sl;if(sl&&un(sl)){A.sl=sl;A.fp=un(sl)}}}
   out.forEach(A=>W.A.splice(W.A.indexOf(A),1));W.gen=(W.gen||0)+1;return fn()}finally{W.A.length=0;W.A.push(...L);for(const [A,x,z,y,yaw,sl,fp] of K)Object.assign(A,{x,z,y,yaw,sl,fp});W.gen=(W.gen||0)+1}}
 const aimAt=w=>asOf(w.t0+.05,()=>aimAt0(w));
 function aimAt0(w){const tm=w.t0+.05;base(tm);const c=w.c,g=c.A.I.g,Tg=w.T;c.A.I.g.updateMatrixWorld(true);w.x=null;w.M=null;
  if(w.it){w.x=items.find(x=>x.it.p.id===w.it)||null;const k=w.x&&keyAt(w.x,tm+.02);if(w.x&&w.x.M&&k&&(k.m==="pop"||k.m==="hand"&&k.c===c))w.M=w.x.M}
  if(!w.it){// (whatever he has in his hand while he does it)
   const x=items.find(x=>{const k=keyAt(x,tm+.02);return k&&x.M&&(k.m==="pop"&&c===X.hero()&&k.h!=="L"||k.m==="hand"&&k.c===c&&k.h!=="L")});if(x){w.x=x;w.M=x.M}}
  if(c.A.I.R.seated||c.ride&&c.ride.length)return false;
  if(w.auto&&w.kind==="place"){const k=w.x&&w.x.it.keys.find(k=>k.t>w.t0&&k.t<=w.t1+.4&&(k.m==="at"||k.m==="set")&&k.p);if(!k)return false;w.tk=k.t;w.key=k;w.cp=k.p.slice();return aim2(w,c,g,null,tm)}
  if(w.auto){// what is right in front of him?
   const o=toW(c,0,1.7,.1,V()),f0=fwd(c,V());let b=null;for(const A of W.A){if(A===c.A||W.FLAT.test(A.k)||!A.I.g.visible)continue;for(const [a,y] of[[0,0],[0,-.35],[0,-.75],[.4,-.1],[-.4,-.1],[0,.3],[.35,-.6],[-.35,-.6]]){const d=A2.set(f0.x*Math.cos(a)+f0.z*Math.sin(a),y,f0.z*Math.cos(a)-f0.x*Math.sin(a)).normalize(),h=cast([A.I.g],o,d,1.75);if(h){const q=h.p.distanceTo(o)+Math.abs(a)*.4+(A.per?.3:0);if(!b||q<b.q)b={q,A,h}}}}
   if(!b)return false;w.T=b.A;w.cp=[b.h.p.x,b.h.p.y,b.h.p.z];if(b.A.per&&/^(rub|cut|sew|dig|sweep|stir)$/.test(w.kind))return false;return aim2(w,c,g,b.A,tm)}
  return aim2(w,c,g,Tg,tm)}
 function aim2(w,c,g,Tg,tm){
  if(w.kind==="give"||w.kind==="place"){// when does it leave his hand, and where to
   const ks=w.x?w.x.it.keys.filter(k=>k.t>w.t0&&k.t<=w.t1+.4&&/^(at|set|hand|head|poof)$/.test(k.m)):[],k=ks[0],no=Tg&&Tg.per?"pat":"apply";if(!k)w.kind=no;else{w.tk=k.t;w.key=k;w.kind=k.m==="hand"&&k.c&&k.c!==c?"give":(k.m==="at"||k.m==="set")&&k.p||k.m==="poof"&&w.cp?"place":no;
    // (set on somebody's head: over it, from the side he stands on, not through him)
    if(k.m==="head"&&k.c&&k.c!==c&&k.c.A.I.R&&k.c.A.I.R.head){const q=k.c.A.I.R.head.localToWorld(V().set(0,.74,0)),d=V().copy(g.position).sub(q).setY(0).normalize();q.addScaledVector(d,.2);w.cp=[q.x,q.y,q.z];w.kind="place"}}}
  if(w.kind==="push"&&w.M||w.kind==="press"&&w.x){const k=w.x.it.keys.find(k=>k.t>w.t0&&k.t<=w.t1+.1&&/^(at)$/.test(k.m));if(k){w.kind="place";w.tk=k.t;w.key=k}}
  // (tape, glue, a rag mends by going round it; nobody hammers with a roll of tape)
  if(w.kind==="strike"&&/^(repair|build)$/.test(w.k)&&w.M&&!/^(hammer|wrench|bat|stick)$/.test(w.M.key))w.kind=w.M.hold==="tool"?"apply":"wind";
  if((w.kind==="cut"||w.kind==="strike")&&!Tg&&!w.cp)return false;
  const cp=w.cp?new T.Vector3(w.cp[0],w.cp[1],w.cp[2]):Tg?new T.Vector3(Tg.x,1.2,Tg.z):null;if(!cp)return false;
  const sh=toW(c,-.3,2.15,.25),L0=toL(c,cp);
  if(Tg&&Tg.per&&/^(pat|give|apply|rub|strike|wind|press|push|grip)$/.test(w.kind)&&Tg.I.R.aR&&w.kind!=="give"){// somebody's shoulder, the near one (his arm, for a push)
   const R=Tg.I.R;Tg.I.g.updateMatrixWorld(true);const pts=[R.aR.sh,R.aL.sh].map((o,i)=>{const p=o.localToWorld(V().set(0,w.kind==="pat"?.17:-.12,w.kind==="pat"?0:0));return{p,o,d:p.distanceTo(sh),i}}).sort((a,b)=>a.d-b.d)[0];
   const n=V();if(w.kind==="pat")n.set(0,1,0);else{n.copy(sh).sub(pts.p).setY(0).normalize();pts.p.addScaledVector(n,.19)}pts.o.updateWorldMatrix(true,false);MI.copy(pts.o.matrixWorld).invert();w.at={o:pts.o,p:pts.p.clone().applyMatrix4(MI),n:n.clone().transformDirection(MI)};
   if(w.kind==="grip"||w.kind==="push"){const a=R.aR.sh.getWorldPosition(V()),b=R.aL.sh.getWorldPosition(V()).sub(a).setY(0).normalize();
    // (he stands beside him: both hands on the near arm, one above the other. The far shoulder is on the other side of the man)
    if(Math.abs(b.dot(n))>.55){const o=pts.o,S=V().set(n.z,0,-n.x);w.side=[[-.04,.05],[-.36,-.05]].map(([y,s])=>{const p=o.localToWorld(V().set(0,y,0)).addScaledVector(n,.19).addScaledVector(S,s);return{o,p:p.clone().applyMatrix4(MI),n:n.clone().transformDirection(MI),x:toL(c,p).x}}).sort((a,b)=>a.x-b.x)}
    else{const o=[R.aR.sh,R.aL.sh].map(o=>{o.updateWorldMatrix(true,false);MI.copy(o.matrixWorld).invert();const p=o.localToWorld(V().set(0,-.12,0)).addScaledVector(n,.19);return{o,p:p.clone().applyMatrix4(MI),n:n.clone().transformDirection(MI),x:toL(c,p).x}}).sort((a,b)=>a.x-b.x);w.side=o}}}
  else if(w.kind==="free"&&Tg&&Tg.per&&Tg.I.R.aR){// (somebody: his head, or his shoulders and chest)
   const R=Tg.I.R,o=w.mv.S.a==="head"?R.head:R.spine;Tg.I.g.updateMatrixWorld(true);const p=o.localToWorld(V().set(0,w.mv.S.a==="head"?.5:.74,0)),n=V().copy(sh).sub(p).setY(0).normalize(),h=cast(rootsOf(Tg),A1.copy(p).addScaledVector(n,1.2),A2.copy(n).negate(),1.4),q=h?h.p.clone():p.addScaledVector(n,.3);MI.copy(o.matrixWorld).invert();w.at={o,p:q.applyMatrix4(MI),n:n.clone().transformDirection(MI)};w.wd=w.mv.S.a==="head"?1:1.45}
  else if(w.kind==="give"){const wc=w.key.c,p=wc.A.I.g.position,q=g.position,d=hyp(p.x-q.x,p.z-q.z),h=Math.min(2.05,Math.min(H1(c.A),H1(wc.A))*.6);w.mt=free({p:new T.Vector3(q.x+(p.x-q.x)*.5,Math.max(q.y,p.y*.6)+h,q.z+(p.z-q.z)*.5),n:new T.Vector3(0,1,0)});w.at=w.mt;w.dist=d}
  else if(w.kind==="place"){const k=w.key,p=(k.p||w.cp).slice(),b=w.M?w.M.box:{x0:-.2,x1:.2,y0:0,y1:.3,z0:-.2,z1:.2};w.at=free({p:new T.Vector3(p[0],p[1],p[2]),n:new T.Vector3(0,1,0)});const card=w.M&&w.M.hold==="card"&&!w.M.stand,a=k.a!=null?k.a:k.n?Math.atan2(k.n[0],k.n[2]):g.rotation.y,hh=(b.y1-b.y0)/2;w.pq=new T.Quaternion();
   // (swung up onto something high: his hands go up over his head with it, and it goes on by itself)
   if(k.toss){const q=toW(c,0,2.35,.5,V());w.at=free({p:q,n:new T.Vector3(0,1,0)});p[0]=q.x;p[1]=q.y;p[2]=q.z}
   // (where its middle ends up, and turned which way: as model3 will stand it there)
   w.pm=new T.Vector3(p[0],p[1]+(card?(b.z1-b.z0)*.5:hh),p[2]);if(k.pr){const n=k.n,l=hyp(n[0],n[2])||1;w.pm.set(p[0]+n[0]/l*(card?.02:(b.z1-b.z0)/2),p[1],p[2]+n[2]/l*(card?.02:(b.z1-b.z0)/2))}else w.pm.y=p[1]+hh;
   if(card&&k.pr){A0.set(Math.cos(a),0,-Math.sin(a));basis(A0,A1.set(Math.sin(a),0,Math.cos(a)),A2.set(0,-1,0),w.pq)}else w.pq.setFromAxisAngle(UP,a);
   const wd=(b.x1-b.x0)/2,dp=(b.z1-b.z0)/2,da=Math.abs(Math.sin(a-g.rotation.y))>.7;w.hw=da?dp:wd;w.hd=da?wd:dp;w.gy=0;if(k.sink)w.pm.y+=k.sink+.12;else if(k.m==="at"&&!k.mi)k.snap=1;w.two=w.M?carryAt(c,w.x,w.M).two:false;if(!w.two&&w.hw>.34&&w.hw<.62)w.two=true}
  else if(/^(dig|sweep)$/.test(w.kind)){// on the floor in front of him, before the thing (or on it, where it lies flat)
   fwd(c,A0);const reach=w.M&&LONG.test(w.M.key)?1.25:.95;let p=new T.Vector3(g.position.x+A0.x*reach,g.position.y,g.position.z+A0.z*reach);if(Tg&&!Tg.per){const B=W.box(Tg),y0=g.position.y,dx=g.position.x-B.x,dz=g.position.z-B.z,l=hyp(dx,dz)||1;let hi=0;for(const k of[0,.3,-.3]){const h=cast(rootsOf(Tg),A1.set(B.x+k,y0+4,B.z+k*.5),A2.set(0,-1,0),4);if(h)hi=Math.max(hi,h.p.y-y0)}
    // (it lies there low, or in pieces: he works right on it, on the near side)
    if(hi<(w.kind==="sweep"?1:.6)||w.kind==="sweep"&&W.FLAT.test(Tg.k)){const e=W.ext(B,dx/l,dz/l),far=w.M&&LONG.test(w.M.key)?1.15:.75,q=Math.max(-e*.6,Math.min(l-far,e*(w.kind==="sweep"?.45:.8)));p.set(B.x+dx/l*q,y0,B.z+dz/l*q)}
    else if(L0.z>1.7){const e=W.ext(B,dx/l,dz/l)+.15;p.set(B.x+dx/l*e,y0,B.z+dz/l*e)}}const h=Tg?cast(rootsOf(Tg),A1.set(p.x,g.position.y+1.6,p.z),A2.set(0,-1,0),1.62):null;w.at=h&&h.p.y<.6&&h.n.y>.5?pin(Tg,h):free({p,n:new T.Vector3(0,1,0)})}
  else{let h=w.re||null;const pd0=Tg&&Tg.I.anim&&Tg.I.anim.grow&&Tg.I.anim.grow.m,/* (turned over, it has no stain left lying on it) */pud=pd0&&(()=>{pd0.updateWorldMatrix(true,false);if(!pd0.geometry.boundingBox)pd0.geometry.computeBoundingBox();const b=pd0.geometry.boundingBox.clone().applyMatrix4(pd0.matrixWorld);return b.max.y-b.min.y<.3&&b.max.y-g.position.y<.8})()?pd0:null,roots=Tg?rootsOf(Tg,w.kind):[];
   if(!h&&w.kind==="rub"&&pud&&pud.visible){// the stain itself: the part of it he can get at
    pud.updateWorldMatrix(true,false);if(!pud.geometry.boundingBox)pud.geometry.computeBoundingBox();const bb=pud.geometry.boundingBox.clone().applyMatrix4(pud.matrixWorld),q=bb.getCenter(V()),r=Math.min(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2;q.y=bb.max.y;const L=toL(c,q),d=hyp(L.x,L.z);if(d>1.02){const m=Math.min(r*.8,d-1.02);A0.copy(g.position).sub(q).setY(0).normalize();q.addScaledVector(A0,m)}h={p:q,n:new T.Vector3(0,1,0)};w.pud=pud;w.rr=Math.min(.24,r*.5)}
   if(!h&&Tg){const B=W.box(Tg),top=B.y1-g.position.y,flat=B.y1-B.y0<.4;
    if(/^(rub|cut|stir)$/.test(w.kind)&&top<2.35||flat||w.kind==="strike"&&top<1.15){// from above, as near to him as it is still well on it
     const cc=new T.Vector3(B.x,0,B.z),d=V().copy(g.position).sub(cc).setY(0),l=d.length()||1;d.multiplyScalar(1/l);const e=W.ext(B,d.x,d.z);for(const k of w.kind==="stir"?[0,.3]:[Math.max(0,1-.34/Math.max(.35,e)),.5,.2,0]){const q=cc.clone().addScaledVector(d,e*k);h=cast(roots,A1.set(q.x,B.y1+.6,q.z),A2.set(0,-1,0),B.y1-B.y0+.7);if(h&&h.n.y>.35&&h.p.y>B.y0+(B.y1-B.y0)*.35)break;h=null}}
    if(!h){// from his shoulder straight to it
     // (he pushes at the height of his chest, or as near to it as it goes: at the top of the tailgate, not at the bumper)
     if(w.kind==="push"&&!Tg.per&&!Tg.ani){const gy=g.position.y,f0=fwd(c,V()),b0=V().copy(g.position);for(const y of[1.5,1.32,1.14,.96,.8,.64]){let ok=null;for(const s of[0,.2,-.2]){const o=A1.set(b0.x-f0.x*.1+f0.z*s,gy+y,b0.z-f0.z*.1-f0.x*s),r=cast(roots,o,f0,1.7);if(r&&r.n.dot(f0)<-.5){ok=r;break}}if(ok){h=ok;break}}}
     if(!h)for(const q of[cp,new T.Vector3(B.x,cl(cp.y,B.y0+.1,B.y1-.1),B.z),new T.Vector3(B.x,(B.y0+B.y1)/2,B.z),new T.Vector3((B.x+cp.x)/2,cl(1.5,B.y0+.1,B.y1-.1),(B.z+cp.z)/2)]){const o=A1.set(sh.x,mix(q.y,sh.y,.35),sh.z),d=A2.copy(q).sub(o).normalize();h=cast(roots,o,d,4);if(h)break}}}
   if(!h&&Tg)h=skin(roots,cp,sh);
   if(!h&&!Tg)h={p:cp,n:fwd(c,V()).negate()};if(!h)return false;
   w.at=Tg&&!w.pud?pin(Tg,h):free(h);frameOf(w,FR);const C=FR.C.clone(),N=FR.N.clone(),U=FR.U.clone(),S=FR.S.clone(),near=(x,y)=>{const p=C.clone().addScaledVector(S,x).addScaledVector(U,y);const q=Tg&&!w.pud?cast(roots,A1.copy(p).addScaledVector(N,.5),A2.copy(N).negate(),1.1):null;return q&&q.n.dot(N)>.3?q:null};
   if(w.kind==="rub"){const r=w.rr||.22;w.ring=[];for(let i=0;i<8;i++){const a=i*PI/4,x=Math.cos(a)*r,y=Math.sin(a)*r*.75,q=near(x,y);w.ring.push(q?pin(Tg,q):w.pud?free({p:C.clone().addScaledVector(S,x).addScaledVector(U,y),n:N}):w.at)}}
   if(/^(push|grip|lift)$/.test(w.kind)){const pair=(l)=>{for(const x of l){const a=near(-x,0),b=near(x,0);if(a&&b&&Math.abs(a.p.y-b.p.y)<.4)return[a,b]}return null};let q=null;
    if(w.kind==="lift"&&Tg){// by its two sides, or (too wide for his arms) by its front edge from below
     const B=W.box(Tg),hw=W.ext(B,S.x,S.z);if(hw<.72){const y=cl(B.y0+(B.y1-B.y0)*.45,B.y0+.08,B.y0+1.1),f0=V().copy(FR.F).setY(0);const mk=k=>{const o=new T.Vector3(B.x,y,B.z).addScaledVector(S,k*(hw+.6));for(const z of[0,-.15,.15,-.3]){const r=cast(roots,A1.copy(o).addScaledVector(f0,z),A2.copy(S).multiplyScalar(-k),hw+.6);if(r)return r}return null},a=mk(-1),b=mk(1);if(a&&b)q=[a,b]}}
    q=q||pair(w.kind==="grip"?[.2,.1,.3]:[.36,.24,.48,.14])||[{p:C.clone().addScaledVector(S,-.12),n:N},{p:C.clone().addScaledVector(S,.12),n:N}];w.side=q.map(z=>Tg?pin(Tg,z):free(z));w.hs=w.kind==="lift"&&q[0].n.dot(S)<-.5&&q[1].n.dot(S)>.5?Math.min(.7,Math.abs(A0.copy(q[1].p).sub(q[0].p).dot(S))/2):0;w.side.reverse&&0}
   else if(/^(rub|strike|cut|stir|wind|sew)$/.test(w.kind)){const x=w.kind==="wind"?.05:.42;for(const [a,b] of w.kind==="wind"?[[.02,-.02],[.1,0]]:[[x,0],[.32,-.1],[.5,.1],[.26,.1]]){const q=near(a,b);if(q){w.lh=pin(Tg,q);break}}}}
  if(w.kind==="free"){frameOf(w,FR);const C=FR.C.clone(),N=FR.N.clone(),U=FR.U.clone(),S=FR.S.clone(),o=w.at.o||null;w.pl={};w.tp=V();w.tn=V();if(o)MI.copy(o.matrixWorld).invert();for(const k in IMP.ON){const [l,u,d]=IMP.ON[k],p=C.clone().addScaledVector(S,l*(w.wd||1)).addScaledVector(U,u);let n=N.clone();if((l||u)&&d<.1&&Tg&&!w.pud){const q=cast(rootsOf(Tg),A1.copy(p).addScaledVector(N,.5),A2.copy(N).negate(),1.1);if(q&&q.n.dot(N)>.25){p.copy(q.p);n=q.n.clone()}}p.addScaledVector(N,d);w.pl[k]=o?{o,p:p.applyMatrix4(MI),n:n.transformDirection(MI)}:{p,n}}}
  // (his other hand steadies it only where he gets to it without bending over for it; a blow is thrown with that arm out for balance)
  if(w.lh){const p=toL(c,at(w.lh,A0));if(w.kind==="strike"&&toL(c,at(w.at,A1)).y>1||hyp(p.x-.3,Math.max(0,Math.abs(p.y-1.9)-.35))>9||Math.sqrt((p.x-.3)*(p.x-.3)+p.z*p.z+Math.pow(p.y-2.1,2)*.5)>1.12)w.lh=null}
  // (it comes off, or goes its own way: from then on his hands have nothing on it)
  if(Tg&&/^(grip|apply|pat|press|strike|cut|wind)$/.test(w.kind)&&w.at.o){base(w.t0+.1);const a=at(w.at,V()).clone();for(let q=w.t0+.3;q<w.t1;q+=.1){base(q);if(at(w.at,A0).distanceTo(a)>.45){w.t1=Math.max(w.t0+.45,q+.12);break}}}
  // how he stands to it, at a few moments of it (what he lifts goes up, and he with it)
  w.St=[];const ts=/^(lift|grip|push|place|give)$/.test(w.kind)?[.12,.35,.6,.85]:[.3,.55];/* (a blow: as he stands when it lands) */const ts1=w.kind==="strike"?(()=>{const h=w.hz||3.6,p=w.hp==null?.82:w.hp,n=Math.ceil((w.t0+.2)*h-p),a=(n+p)/h;return[a,a+1/h].map(t=>(Math.min(t,w.t1-.1)-w.t0)/(w.t1-w.t0))})():w.kind==="free"?[0,1].map(n=>cl((w.mv.beats[n%w.mv.beats.length]+(n&&w.mv.beats.length<2?w.mv.l:0)+.001)/(w.t1-w.t0),.08,.9)).sort((a,b)=>a-b):ts;for(const u of ts1){const t=w.t0+(w.t1-w.t0)*u;base(t);c.A.I.g.updateMatrixWorld(true);w.S=null;run(w,t);const tg=[];for(const [H,s] of[[OUT.R,-1],[OUT.L,1]]){if(!H)continue;const p=toL(c,H.p);if(H.N&&!H.D){A0.copy(H.n);const a=-c.A.I.g.rotation.y,x=A0.x*Math.cos(a)+A0.z*Math.sin(a),z=-A0.x*Math.sin(a)+A0.z*Math.cos(a);/* (the wrist is behind the palm) */const l=.11;p.x+=x*l*.6;p.y+=A0.y*l*.6+(Math.abs(A0.y)>.6?0:-.06);p.z+=z*l*.6-(Math.abs(A0.y)>.6?.1:0)}tg.push({s,p})}
   w.TG=w.TG||[];w.TG.push(tg.map(q=>({s:q.s,p:toW(c,q.p.x,q.p.y,q.p.z,V())})));if(!w.St.length)map(c,c.A.I.g.position.x+f0x(c)*.5,c.A.I.g.position.z+f0z(c)*.5);
   const S=stance(c,tg,[],LEG[w.kind]||{});w.St.push(Object.assign({t},S))}
  w.short=Math.max(...w.St.map(s=>s.sh));const bad=q=>Math.max(...q.map(s=>s.co));
  if((w.short>.1||bad(w.St)>2.2||bowQ(w,w.St)>.12||c===X.hero()&&Math.cos(g.rotation.y)<-.45&&!(w.T&&(w.T.slot||w.T.sup&&w.T.sup.slot)))&&!w.re&&!c.A.sup&&!moves(c,w))closer(w,c,g,bad);
  w.S=w.St[0];w.short=Math.max(...w.St.map(s=>s.sh));
  // (what he fits up there goes on the near side of it, not in the middle, where nobody gets to from a ladder)
  // (on top of it is on top of it: the last bit it goes by itself, in a small arc out of his hands)
  if(w.short>.3&&w.kind==="place"&&w.key.rs&&w.key.up&&!w.key.toss&&w.key.d==null){w.key.d=.42;w.key.h=.32}
  if(w.short>.3&&w.kind==="place"&&Tg&&w.key.p&&!(w.key.rs&&w.key.up)&&!w.near&&(c.A.I.g.position.y>.4||w.key.p[1]>c.A.I.g.position.y+1.2)){base(tm);g.updateMatrixWorld(true);const h=nigh(c,rootsOf(Tg));if(h){w.near=1;const p0=w.key.p,hh=w.M?w.M.box.y1-w.M.box.y0:.3,sh0=w.short;w.key.p=[h.p.x+h.n.x*.1,h.p.y-hh*.55,h.p.z+h.n.z*.1];w.TG=null;if(aim2(w,c,g,Tg,tm)&&w.short<sh0-.1)return true;w.key.p=p0;w.TG=null;return aim2(w,c,g,Tg,tm)}}
  // (still out of his reach, too high or too far in: then the part of it that is right in front of him)
  if(w.short>.14&&!w.re&&Tg&&!w.pud&&/^(wind|sew|strike|push|cut|grip|apply|press|pat|free)$/.test(w.kind)){base(tm);g.updateMatrixWorld(true);const h=ahead(c,rootsOf(Tg))||nigh(c,rootsOf(Tg));if(h){const K=["at","side","lh","ring","pl","St","TG","short","S"],o={};K.forEach(k=>{o[k]=w[k]});w.re=h;w.TG=null;w.side=w.lh=w.ring=null;let ok=false;try{ok=aim2(w,c,g,Tg,tm)}catch(e){}if(ok&&w.short<o.short-.05)return true;K.forEach(k=>{w[k]=o[k]})}}
  // (this very stance is what everybody else, and the camera, takes him to be in from here on)
  const M=w.St[w.St.length>>1],nm="wk"+(++SEQ),st=M,T0=w.TG[w.TG.length>>1];PPL.POSE[nm]=(P,t)=>{PPL.POSE.work(P,t);bend(P,st,{lk:.3});P.L=[.2,.55+st.b*.8,0];P.Rr=[.2,.55+st.b*.8,0];P.eL=P.eR=.45};names.push(nm);w.nm=nm;c.Q.forEach(q=>{if(q.t>w.t0-.12&&q.t<w.t1-.05&&q.v==="work")q.v=nm});return true}
 // (all arms and air, like a chandelier: the bit of it nearest to his hands)
 const nigh=(c,roots)=>{const o=toW(c,-.1,1.95,.75,V()),h=skin(roots,o,o),y=c.A.I.g.position.y;return h&&h.p.distanceTo(o)<1.7&&h.p.y>y+.2&&h.p.y<y+3.2?h:null};
 function ahead(c,roots){const f=fwd(c,V()),a0=Math.atan2(f.x,f.z);let b=null;for(const y of[2.1,1.7,1.3,.95,.6])for(const a of[0,.35,-.35,.75,-.75])for(const v of[0,-.45,.35]){const o=toW(c,0,y,.05,V()),d=A2.set(Math.sin(a0+a),v,Math.cos(a0+a)).normalize(),h=cast(roots,o,d,2.1);if(!h||h.p.y>c.A.I.g.position.y+3.1||h.p.y<c.A.I.g.position.y+.1)continue;const l=hyp(h.p.x-o.x,h.p.z-o.z),q=Math.abs(l-.75)*1.4+Math.abs(a)*.5+Math.abs(h.p.y-c.A.I.g.position.y-1.45)*.7+(h.n.dot(d)>-.3?.4:0);if(!b||q<b.q)b={q,h}}return b&&b.h}
 const names=[],f0x=c=>Math.sin(c.A.I.g.rotation.y),f0z=c=>Math.cos(c.A.I.g.rotation.y),PE=1e-3;
 const moves=(c,w)=>{const a=CF.posAt(c,w.t0+.05),b=CF.posAt(c,w.t1-.05);return hyp(a.x-b.x,a.z-b.z)>.03||(a.y||0)>.05};
 // (behind something as high as he is when he kneels, nobody sees what he does)
 const hideQ=(w,x,z)=>{if(!w.T||w.T.per||w.T.ani)return 0;const B=W.box(w.T);return (/^(broken|spill|fallen|dirty|exploded|torn)$/.test(w.T.I.st||"")?W.lowY(w.T):B.y1)-(w.T.y||0)>1.2&&z<B.z-.15?1.6:0};
 // (and what he works on is before him, not behind his back: the floor right at his feet would do for his hands wherever he looked)
 const offQ=(w,x,z,a)=>{if(!w.T||w.T.per||w.T.ani||!/^(sweep|dig|rub)$/.test(w.kind))return 0;const B=W.box(w.T),d=W.cdist(B,x,z);if(d<-.2)return 0;return Math.max(0,Math.abs(Math.atan2(Math.sin(a-Math.atan2(B.x-x,B.z-z)),Math.cos(a-Math.atan2(B.x-x,B.z-z))))-.75)*2.6};
 const blocked=(x,z)=>{const m=(HN-1)/2,u=(x-HF.x)/HG+m,v=(z-HF.z)/HG+m;for(let j=Math.max(0,Math.ceil(v-2));j<=Math.min(HN-1,v+2);j++)for(let i=Math.max(0,Math.ceil(u-2));i<=Math.min(HN-1,u+2);i++)if(HF.f[j*HN+i]>.3)return true;return false};
 /* a step nearer (or to the side) if his arms do not get there, or he has no room to bend */
 // (to somebody who stands there he goes up close, and does not lay himself across him from a step away)
 const bowQ=(w,St)=>w.T&&w.T.per&&w.at&&at(w.at,BW).y-w.c.A.I.g.position.y>1.15?Math.max(0,Math.max(...St.map(s=>s.b))-.3)*2.6:0,BW=V();
 function closer(w,c,g,bad){const p0=CF.posAt(c,w.t0+.05),x0=g.position.x,z0=g.position.z,yw=g.rotation.y,C=w.TG[w.TG.length>>1];let tx=0,tz=0;C.forEach(q=>{tx+=q.p.x/C.length;tz+=q.p.z/C.length});const a0=Math.atan2(tx-x0,tz-z0),D=hyp(tx-x0,tz-z0),SS=W.poseSl(c.A.I,"stand"),/* (never with his back to us, if there is a way) */inW=w.T&&(w.T.slot||w.T.sup&&w.T.sup.slot),bk=a=>inW?0:Math.max(0,-.1-Math.cos(a))*2.4;let best={q:bad(w.St)-.15+bk(yw)+bowQ(w,w.St),St:w.St};
  // (first where there is room, then among the thing itself, and then where somebody stands who can step aside)
  const busy=busyOf(),mv=c===X.hero()?F.cues.map(d=>({d,fr:idle(d,w,busy)})).filter(o=>o.fr&&hyp(o.fr.p.x-tx,o.fr.p.z-tz)<2.4):[];
  // (no further than he gets to at a walk, or a trot, in the time there is before it)
  let rch=null;{const P=c.P,sm=(k,q)=>hyp(k.x-q.x,k.z-q.z)<.02;let i=0;for(let j=0;j<P.length;j++)if(P[j].t<=w.t0+.05)i=j;if(!sm(P[i],p0)&&P[i+1]&&sm(P[i+1],p0))i++;while(i>0&&sm(P[i-1],p0))i--;const v=P[i-1];if(v&&sm(P[i],p0)&&P[i].t<w.t0+.3){let h=i-1;while(h>0&&sm(P[h-1],v))h--;const tb=Math.max(-1,...works.filter(q=>q!==w&&q.c===c&&q.St&&q.t1<w.t0+.05).map(q=>q.t1)),ts=Math.max(P[h].t,Math.min(v.t,tb+.04));rch={x:v.x,z:v.z,d:Math.max(1,(P[i].t-ts)*3)}}}
  // (and what is lying there is going to get up while he still stands at it: not where it will be then)
  let up=null;{const T0=w.T,q=T0&&!T0.per&&!T0.ani&&F.cueOf(T0);if(q){const P=c.P;let e=w.t1;for(const k of P)if(k.t>w.t0&&hyp(k.x-p0.x,k.z-p0.z)<.02)e=Math.max(e,k.t);if(e-w.t1<4)q.S.forEach((s,i)=>{if(s.t<=w.t0+.05||s.t>=e+.1||s.skin)return;const o=CF.posAt(q,s.t+.6),a=CF.yawAt(q,s.t+.6);up=(up||[]).concat(W.stateSl(T0,s.v).concat(W.morphSl(T0,i?q.S[i-1].v:T0.st0,s.v)).filter(Boolean).map(b=>W.obbR(b,o.x,o.z,a,.1,o.y||0)))})}}
  const rises=(x,z,a)=>{if(!up)return false;const m=W.sepA(null,null,0,0,SS.filter(Boolean).map(b=>W.obbR(b,x,z,a,0,0)),up);return!!m&&m.o>.12};if(up&&rises(x0,z0,yw))up=null;
  for(const own of[[c.A],w.T?[c.A,w.T]:null,mv.length?[c.A].concat(w.T||[],mv.map(o=>o.d.A)):null]){if(!own||own.length>1&&(best.x!=null&&best.q<1.2)||own.length>(w.T?2:1)&&(best.x!=null?best.q:bad(w.St))<1.6)continue;const nT=own.length>1&&w.T;for(const r of w.T&&w.T.per?[.95,1.1,1.25,1.4]:[.62,.75,.9,1.05])for(const e of[0,.3,-.3,.6,-.6,.95,-.95,1.3,-1.3]){const a=a0+e,x=tx-Math.sin(a)*r,z=tz-Math.cos(a)*r,st=hyp(x-x0,z-z0);if(st>(own.length>1?3.6:1.5)||st<.08||rch&&st>.5&&hyp(x-rch.x,z-rch.z)>rch.d||hideQ(w,x,z)&&!hideQ(w,x0,z0))continue;
   if(!W.posedFree(x,z,a,SS,own)||rises(x,z,a))continue;if(!W.clear(x0,z0,x,z,.3,own.concat(w.T||[])))continue;g.position.x=x;g.position.z=z;g.rotation.y=a;g.updateMatrixWorld(true);map(c,x+Math.sin(a)*.5,z+Math.cos(a)*.5);
   // (its box is much bigger than it is: a tent and its ropes. There is room for him where there is nothing of it above his ankles)
   if(nT){if(w.T.per){const q=w.T.I.g.position;if(hyp(q.x-x,q.z-z)<1.42)continue}else if(blocked(x,z))continue}
   const St=w.TG.map((C,i)=>Object.assign({t:w.St[i].t},stance(c,C.map(q=>({s:q.s,p:toL(c,q.p)})),[],{}))),q=bad(St)+st*.12+bk(a)+hideQ(w,x,z)+offQ(w,x,z,a)+bowQ(w,St);if(q<best.q)best={q,St,x,z,a,own}}}
  g.position.x=x0;g.position.z=z0;g.rotation.y=yw;if(best.x==null)return;
  for(const o of mv)if(hyp(o.fr.p.x-best.x,o.fr.p.z-best.z)<1.15&&!aside(o.d,w,o.fr,(x,z)=>hyp(x-best.x,z-best.z)<1.3||hyp(x-x0,z-z0)<.9))return;
  w.St=best.St;
  // (all the while he stands there: he stands here instead)
  const P=c.P;let i=0;for(let j=0;j<P.length;j++)if(P[j].t<=w.t0+.05)i=j;const same=k=>hyp(k.x-p0.x,k.z-p0.z)<.02;if(!same(P[i])&&!(P[i+1]&&same(P[i+1])))return;let a=same(P[i])?i:i+1,b=a;while(a>0&&same(P[a-1]))a--;while(b+1<P.length&&same(P[b+1]))b++;
  // (what else he does from that same place stays where it was: he steps over just for this)
  const ta=P[a].t,tb=b+1<P.length?P[b].t:1e9,oth=works.some(q=>q!==w&&q.c===c&&q.t0<tb&&q.t1>ta&&q.St),far=hyp(best.x-p0.x,best.z-p0.z),dur=Math.max(.4,far/1.45);
  if(!oth){const K=P.slice(a,b+1),t1=w.t1,on=K.filter(k=>k.t<=t1).map(k=>Object.assign({},k,{x:best.x,z:best.z}));
   // (done with it and in no hurry: he steps back to where he had room, instead of standing on top of it to the end)
   if(tb-t1>dur+1&&on.length){const y=p0.y||0;P.splice(a,b+1-a,...on,{t:t1-.02,x:best.x,z:best.z,y},{t:t1+dur,x:p0.x,z:p0.z,y,ez:1},...K.filter(k=>k.t>t1+dur+.02))}else P.splice(a,b+1-a,...K.map(k=>Object.assign({},k,{x:best.x,z:best.z})));}
  else{const y=p0.y||0,O=works.filter(q=>q!==w&&q.c===c&&q.St),t9=Math.min(w.t0-.32,Math.max(ta,w.t0-.02-dur,...O.filter(q=>q.t1<=w.t0+.02).map(q=>q.t1+.08))),t8=Math.max(w.t1+.26,Math.min(tb,w.t1-.02+dur,...O.filter(q=>q.t0>=w.t1-.02).map(q=>q.t0-.08)));
   const k0=[{t:t9,x:p0.x,z:p0.z,y},{t:w.t0-.02,x:best.x,z:best.z,y,ez:1},{t:w.t1-.02,x:best.x,z:best.z,y}],rest=P.filter(k=>k.t<t9-.01||k.t>t8+.02);P.length=0;P.push(...rest,...k0,{t:t8,x:p0.x,z:p0.z,y,ez:1});P.sort((a,b)=>a.t-b.t)}
  const d=Math.atan2(Math.sin(best.a-yw),Math.cos(best.a-yw));if(Math.abs(d)>.06){c.Y.push({t:w.t0-.28,v:yw+d,d:.28,f:yw});c.Y.sort((a,b)=>a.t-b.t)}stroll(c,w,best,own1(best.own,w));c.gs=null;W.gen=(W.gen||0)+1}
 const own1=(o,w)=>(o||[]).concat(w.T||[]),angD=a=>Math.atan2(Math.sin(a),Math.cos(a));
 /* he gets there and away again on his feet: straight there if the way is free, looking where he walks, and only a pace back when it is done */
 function stroll(c,w,b,own){const P=c.P,same=(k,q)=>hyp(k.x-q.x,k.z-q.z)<.02,O=works.filter(q=>q!==w&&q.c===c&&q.St),flat=k=>(k.y||0)<.05;
  const turn=(t0,t1,s,e,v1)=>{const d=hyp(e.x-s.x,e.z-s.z),now=CF.yawAt(c,t0),dir=Math.atan2(e.x-s.x,e.z-s.z),q0=(CF.stepAt(c.Q,t0+.01)||{}).v,q1=(CF.stepAt(c.Q,t1+.01)||{}).v;c.Y=c.Y.filter(k=>k.t<t0-.02||k.t>t1+.02);const te=Math.max(t0+.12,t1-.16);c.Y.push({t:t0,v:now+angD(dir-now),d:Math.min(.22,te-t0),f:now},{t:te,v:v1,d:.28,f:v1-angD(v1-dir)});c.Y.sort((a,b)=>a.t-b.t);
   c.Q=c.Q.filter(k=>k.t<t0-.02||k.t>t1);c.Q.push({t:t0,v:/^(walk|run)$/.test(q0)?q0:"walk"});if(!c.Q.some(k=>Math.abs(k.t-t1)<.03))c.Q.push({t:t1,v:/^(walk|run)$/.test(q1)?"stand":q1});c.Q.sort((a,b)=>a.t-b.t)};
  let i0=0;for(let j=0;j<P.length;j++)if(P[j].t<=w.t0+.05)i0=j;if(!same(P[i0],b)){if(P[i0+1]&&same(P[i0+1],b))i0++;else return}let i1=i0;while(i0>0&&same(P[i0-1],b))i0--;while(i1+1<P.length&&same(P[i1+1],b))i1++;
  // away from it (a place he only passes through, too far for the moment there is to get to it, he leaves out: he walks on to where he stops)
  {const a=P[i1],q=P[i1+1];let n=i1+1;while(q&&P[n]&&same(P[n],q))n++;const r=P[n],z=P[n-1],d=q&&hyp(q.x-b.x,q.z-b.z);if(q&&r&&!q.y&&!r.y&&flat(a)&&d>.85&&d>(z.t-a.t)*2.4&&!O.some(o=>o.t0>w.t1-.05&&o.t0<r.t)&&W.clear(b.x,b.z,r.x,r.z,.3,own))P.splice(i1+1,n-i1-1)}
  const nx=P[i1+1];if(nx&&flat(nx)&&flat(P[i1])){let e=i1+1;while(e+1<P.length&&same(P[e+1],nx))e++;const last=e===P.length-1,t0=P[i1].t,t9=Math.min(last?1e9:P[e].t,...O.filter(q=>q.t0>w.t1-.05).map(q=>q.t0-.06));let d=hyp(nx.x-b.x,nx.z-b.z);
   if(last&&d>.8&&!O.some(q=>q.t0>w.t1-.05)){const k=.8/d,x=b.x+(nx.x-b.x)*k,z=b.z+(nx.z-b.z)*k;for(let j=i1+1;j<=e;j++){P[j].x=x;P[j].z=z}d=.8}
   if(d>.3){const t1=Math.max(P[i1+1].t,Math.min(t9,t0+d/(d>.85?2:1.3))),q=Object.assign({},P[i1+1],{t:t1});P.splice(i1+1,e-i1,...[q].concat(P.slice(i1+1,e+1).filter(k=>k.t>t1+.02)));if(d>.85&&t1-t0>.4)turn(t0,t1,b,q,CF.yawAt(c,t1+.3))}}
  // to it
  const pv=P[i0-1];if(!pv||!flat(pv)||!flat(P[i0]))return;let h=i0-1;while(h>0&&same(P[h-1],pv))h--;const tb=Math.max(-1,...O.filter(q=>q.t1<w.t0+.05).map(q=>q.t1)),vF=CF.yawAt(c,w.t0+.04),s0=P[h-1];
  let s=pv,ts=Math.max(P[h].t,Math.min(pv.t,tb+.04)),cut=0;if(s0&&flat(s0)&&s0.t>=tb&&hyp(s0.x-pv.x,s0.z-pv.z)>.3&&W.clear(s0.x,s0.z,b.x,b.z,.3,own)){s=s0;ts=s0.t;cut=1}
  const d=hyp(b.x-s.x,b.z-s.z),t1=P[i0].t;if(d<=.45&&!cut||t1-ts<.2)return;const arr=Math.min(t1,ts+Math.max(.25,d/cl(d/(t1-ts),2,3.4))),k1=Object.assign({},P[i0],{t:arr});delete k1.ez;const mid=cut?[]:P.slice(h,i0).filter(k=>k.t<ts-.02).concat({t:ts,x:s.x,z:s.z,y:s.y||0});
  P.splice(h,i0-h,...mid,...(arr<t1-.03?[k1]:[]));if(d>.45)turn(ts,Math.min(arr,w.t0-.13),s,b,vF)}
 const H1=A=>(A.I.h||3.4)*(A.I.g.scale.x||1);
 function run(w,t){OUT.R=OUT.L=OUT.it=null;IT.off=0;HR.aim=0;const f=frameOf(w,FR);DO[w.kind](w,t,f);return OUT}
 /* ---- how much of him the work has at t ---- */
 const wt=(w,t)=>ez((t-w.t0+.06)/.32)*(1-ez((t-w.t1+.2)/.3));
 function now(c,t){let b=null,k=0;for(const w of list(c)){if(t<w.t0-.1||t>w.t1+.15)continue;const e=wt(w,t);if(e>k){k=e;b=w}}return b?{w:b,k}:null}
 const stAt=(w,t)=>{const L=w.St;if(t<=L[0].t)return L[0];for(let i=1;i<L.length;i++)if(t<L[i].t){const u=ez((t-L[i-1].t)/(L[i].t-L[i-1].t)),a=L[i-1],b=L[i];return{y:mix(a.y,b.y,u),b:mix(a.b,b.b,u),pz:mix(a.pz,b.pz,u),q:mix(a.q,b.q,u),sf:mix(a.sf,b.sf,u)}}return L[L.length-1]};
 /* ---- the body behind the hands: nobody works with his arms alone. What the hands are doing at t (the same clock as DO above) is done by his back,
    his hips and his knees too: a blow is wound up and thrown with the whole of him, a load is heaved in pulls with a breath between them ---- */
 const HEAVE=1.05;// (heaves in a second)
 // a heave: -1 gathering himself … 1 all his weight in it
 const heave=u=>{if(u<0)return 0;const q=(u*HEAVE)%1;return q<.24?-.55*Math.sin(q/.24*PI/2):q<.4?mix(-.55,1,ez((q-.24)/.16)):q<.8?1-.12*(q-.4)/.4:mix(.88,0,ez((q-.8)/.2))};
 const MO={b:0,tw:0,y:0,px:0,pz:0,lk:0,hy:0,rl:0};
 function mech(w,t,S){const m=MO,u=t-w.t0,low=S.q>.5?.45:1;m.b=m.tw=m.y=m.px=m.pz=m.lk=m.hy=m.rl=0;
  if(w.kind==="strike"){const h=hz(w,t),big=/^(hit|smash)$/.test(w.k)?1.5:1,l=h<.12?0:h<.68?ez((h-.12)/.56):1-Math.pow((h-.68)/.32,2),jar=h<.12?Math.sin(h/.12*PI):0;m.b=mix(.13,-.17,l)*big+jar*.03;m.tw=mix(.26,-.42,l)*Math.min(1.25,big);m.y=(mix(-.07,.03,l)-jar*.025)*big*low;m.px=mix(.05,-.06,l);m.pz=mix(.04,-.08,l)*low;m.lk=-m.b*.6;m.hy=-m.tw*.35;m.rl=mix(-.03,.06,l)}
  else if(w.kind==="rub"){const a=t*6.2;m.tw=.1+Math.cos(a)*.17;m.b=Math.sin(a)*.075;m.px=Math.cos(a)*.05*low;m.y=-Math.abs(Math.sin(a))*.02;m.rl=-Math.cos(a)*.04}
  else if(w.kind==="cut"){const q=Math.sin(t*8.5);m.b=q*.06;m.tw=.06+q*.12;m.pz=q*.03*low}
  else if(w.kind==="stir"){const a=t*6.5;m.tw=Math.cos(a)*.1;m.b=Math.sin(a)*.05;m.px=Math.cos(a)*.03*low}
  else if(w.kind==="wind"){const a=t*7.5;m.tw=Math.cos(a)*.2;m.b=-Math.sin(a)*.05;m.px=Math.cos(a)*.06*low;m.y=Math.sin(a)*.025*low;m.rl=-Math.cos(a)*.05}
  else if(w.kind==="sew"){const v=Math.max(0,Math.sin(t*6));m.tw=-v*.24;m.b=-v*.05;m.rl=v*.05}
  else if(w.kind==="dig"){const k=(t*DIG)%1,dn=k<.4?ez(k/.4):1-ez((k-.4)/.6);if(w.M&&LONG.test(w.M.key)){const x=1-dn;m.b=mix(.16,-.1,x);m.tw=mix(.08,-.34,x);m.y=mix(-.1,.02,x)*low;m.pz=mix(.05,-.05,x)*low;m.rl=x*.07}
   else{const q=Math.sin(k*2*PI);m.tw=q*.2;m.b=.04+Math.abs(q)*.05;m.px=-q*.04;m.rl=q*.05}}
  else if(w.kind==="sweep"){const q=Math.sin(t*5.2);m.tw=q*.3;m.px=q*.08*low;m.b=.03+Math.abs(q)*.03;m.rl=-q*.05;m.y=-Math.abs(q)*.03*low}
  else if(w.kind==="push"){const e=heave(u-.15);m.b=e*.15;m.y=(e>0?-.09*e:.03*-e)*low;m.pz=e*.09;m.tw=e*.05;m.lk=-.12*Math.max(0,e);if(e>.7){m.b+=Math.sin(t*31)*.008;m.rl=Math.sin(t*27)*.01}}
  else if(w.kind==="grip"){const e=heave(u-.15);m.b=e>0?-e*.3:-e*.12;m.y=(e>0?-.12*e:0)*low;m.pz=(e>0?-.12*e:-.04*e)*low;m.lk=e>0?.1*e:0;if(e>.7)m.rl=Math.sin(t*29)*.012}
  else if(w.kind==="lift"){const d=u<.45?Math.sin(u/.45*PI):0,v=ez((u-.45)/.5);m.b=d*.1-v*.13;m.y=-d*.09;m.pz=-v*.05;if(u>.5)m.rl=Math.sin(t*24)*.012*v}
  else if(w.kind==="press"){const o=.5+.5*Math.cos(u*PI*2/Math.max(.55,(w.t1-w.t0)/3));m.tw=mix(.2,.02,o);m.b=mix(.07,-.03,o);m.pz=mix(.04,0,o)*low}
  else if(w.kind==="pat"){const q=Math.max(0,Math.sin(t*6));m.b=-q*.03;m.tw=.08-q*.08}
  else if(w.kind==="free")IMP.mech(w.mv,u,m);
  else if(w.kind==="apply"){const q=Math.sin(t*5);m.b=-.03*(1+q);m.tw=.06+q*.05}
  else if(w.kind==="place"&&w.tk){const v=t-w.tk;if(v<0){m.b=.05*ez(u/Math.max(.2,w.tk-w.t0));m.y=-.03*ez(u/Math.max(.2,w.tk-w.t0))*low}else{const r=ez(v/.45);m.b=.05-r*.12;m.y=-.03+r*.04}}
  else if(w.kind==="give"&&w.tk){const v=1-Math.min(1,Math.abs(t-w.tk)/.55);m.b=.1*ez(v);m.lk=-.08*ez(v)}
  return m}
 /* people3d asks, for every pose it works out: how does he stand to it */
 function body(c,P,t){const t0=t-(c.A.I.ph||0),n=now(c,t0);if(!n||!on)return;const {w,k}=n,S=stAt(w,t0),B=PPL.poseCopy(P),hL=P.hL,hR=P.hR,N0=PPL.newP();N0.ox=N0.oz=N0.fl=0;
  const m=mech(w,t0,S);N0.px=m.px;const bk=w.bk!=null?w.bk:c.back||0;bend(N0,{y:cl(S.y+m.y,-1.02,.06),b:cl(S.b+m.b-bk*.42,-.42,1.3),pz:S.pz+m.pz-bk*.42,q:S.q,sf:S.sf},{tw:m.tw,lk:.3+m.lk,hy:m.hy});N0.sp[2]=m.rl;
  if(!w.lh&&/^(strike|cut|wind|sew|stir)$/.test(w.kind)&&S.q<.6){N0.L=w.kind==="strike"?[.62-m.tw*.5,.18-m.tw*.55,.1]:[.42+m.b*-.6,.5-m.tw*1.1,.15];N0.eL=P.eL=.85}
  for(const f of["sp","hd","L","Rr","gL","gR"])P[f]=N0[f];["y","px","pz","pw","pr","rx","rz","lx","ly","lap"].forEach(f=>{P[f]=N0[f]});P.gr=1;P.air=B.air;if(w.kind==="free"){const T=IMP.arms(w.mv,t0-w.t0,N0);for(const f of["L","Rr"])P[f]=N0[f];P.eL=N0.eL;P.eR=N0.eR;P.ex=T.ex}if(k<1)PPL.poseLerp(P,B,k,1);P.hL=hL;P.hR=hR;if(w.kind==="free"&&k>.5){P.hL=N0.hL;P.hR=N0.hR}P.prop=null}
 /* a free arm (s: R or L) that would go into T stops where it meets it, the palm flat on it: k how much it has to, p and n where (it is settled before
    the film plays, once for all of a piece of work: worked out afresh at every frame his hand would hop from one side of the thing to the other) */
 const QF0=V(),QF1=V(),QF2=V();
 function restAt(c,R,s,T0){let k=1;const a=s==="L"?R.aL:R.aR,B=W.box(T0),g=c.A.I.g;if(!a||!a.sh||!a.wr)return null;a.sh.updateMatrixWorld(true);a.sh.getWorldPosition(QF0);a.wr.getWorldPosition(QF1);
  if(W.cdist(B,QF1.x,QF1.z)>.3||QF1.y>B.y1+.25||QF1.y<B.y0-.2)return null;QF2.copy(QF1).sub(QF0);const l=QF2.length()||1;QF2.multiplyScalar(1/l);let h=cast(rootsOf(T0),QF0,QF2,l+.2),fr=l+.2;/* (it takes hold of him little by little, the farther in his hand would be) */const deep=()=>{k*=ez((fr-h.p.distanceTo(QF0))/.34)};if(h)deep();
  // (or only his fingers would: on from the elbow, as far as they reach)
  if(!h&&a.el){a.el.getWorldPosition(QF0);QF2.copy(QF1).sub(QF0);const m=QF2.length()||1;h=cast(rootsOf(T0),QF0,QF2.multiplyScalar(1/m),m+.32);fr=m+.32;if(h)deep()}
  // (his shoulder is over it already: from behind his back, then)
  if(!h){fwd(c,QF2);a.sh.getWorldPosition(QF0);QF0.addScaledVector(QF2,-.8);QF2.copy(QF1).sub(QF0);const m=QF2.length()||1;h=cast(rootsOf(T0),QF0,QF2.multiplyScalar(1/m),m-.03);fr=m-.03;if(h)deep()}if(!h||k<.1)return null;
  // (it is right before his shoulder: an arm folded that tight sticks its elbow into it. It hangs down by his side)
  a.sh.getWorldPosition(QF0);const u=s==="L"?1:-1,down=h.p.distanceTo(QF0)<.72;
  // (where that is, as seen from himself)
  g.updateMatrixWorld(true);if(down)return{k,p:g.worldToLocal(toW(c,u*.72,1.32,.02,V())),n:null};MI.copy(g.matrixWorld).invert();return{k,p:g.worldToLocal(h.p.clone().addScaledVector(h.n,.02)),n:h.n.clone().transformDirection(MI)}}
 const restTo=(c,R,s,o,k)=>{if(k<.004)return;const g=c.A.I.g;QF0.copy(o.p);g.localToWorld(QF0);if(o.n)QF1.copy(o.n).transformDirection(g.matrixWorld);PPL.armTo(R,s==="L"?1:-1,QF0,o.n?QF1:null,null,k)};
 /* ---- the hands themselves, once everybody and everything stands where it is ---- */
 const HO=new Map(),PM=V();const G0=V(),G1=V(),G2=V(),DN=V();
 // (a thing that goes from one man's hand into another's, with no work of its own for it: he holds it out, the other reaches for it, and for a
 // moment both have it in the middle between them)
 function passes(c,t){for(const x of items){if(!x.M)continue;const K=x.it.keys;for(let i=1;i<K.length;i++){const k=K[i],p=K[i-1];if(k.t-t>.65)break;if(t-k.t>.6||k.m!=="hand"||k.h==="L"||k.h==="2"||k.h==="B")continue;
    const c0=p.m==="pop"?X.hero():p.m==="hand"?p.c:null;if(!c0||c0===k.c||p.h==="L"||p.h==="2"||p.h==="B"&&p.m==="hand"||c!==c0&&c!==k.c||!c0.A.per||!k.c.A.per||works.some(w=>w.kind==="give"&&w.x===x&&Math.abs(w.tk-k.t)<.4))continue;
    const a=CF.posAt(c0,k.t),b=CF.posAt(k.c,k.t);if(hyp(a.x-b.x,a.z-b.z)>2.5)continue;return{out:c===c0,x,M:x.M,tk:k.t,key:k,mt:{p:PM.set((a.x+b.x)/2,((a.y||0)+(b.y||0))/2+Math.min(2.05,Math.min(H1(c0.A),H1(k.c.A))*.6),(a.z+b.z)/2)}}}}return null}
 // (his back bends down to the work only as far as there is room for his head: not into whoever or whatever he is bending over)
 const HDF=V();
 function headRoom(t){if(typeof TOUCH==="undefined")return;for(const c of cars()){const I=c.A.I,g=I.g,R=I.R;c.back=0;if(!g.visible||R.seated||!R.spine)continue;const n=now(c,t);if(!n||n.w.bk!=null)continue;const T=n.w.T;fwd(c,HDF);const d=TOUCH.back(I,X.F.cues.filter(q=>q!==c&&q.A.per&&q.A.I.g.visible&&q.A.I.R.spine&&hyp(q.A.I.g.position.x-g.position.x,q.A.I.g.position.z-g.position.z)<2.6),T&&!T.per&&T.I.g.visible?T:null,HDF);
   if(n.w.col&&n.k>.9)n.w.bc=Math.max(n.w.bc||0,d/(g.scale.x||1));if(d>.015){c.back=d/((g.scale.x||1)*Math.max(.25,n.k));MD3.upd(I,t);c.back=0}}}
 function frame(t){if(!on)return;HO.clear();headRoom(t);
  // (what he wipes goes, under his cloth)
  for(const w of works)if(w.pud&&t>w.t0){const u=cl((t-w.t0-.25)/(w.t1-w.t0-.4),0,1),f=1-u*(w.good===false?.4:.96);w.pud.scale.x*=f;w.pud.scale.z*=f}for(const c of cars()){const g=c.A.I.g,R=c.A.I.R;if(!g.visible||R.seated)continue;const n=now(c,t);
   // (an arm that is not aimed at anything does not go through the thing he works on, or has just worked on: it comes to rest on it)
   // (only while he stands still at it: as he bends down to it, and as he gets up from it, his arms go with him)
   for(const w of works)if(w.c===c&&(w.ro||w.ra)&&t>w.t0&&t<w.t1+1.5){g.updateMatrixWorld(true);R.g_s=g.scale.x||1;
    if(w.ro&&t<w.t1+.1)for(const s in w.ro)restTo(c,R,s,w.ro[s],ez((t-w.t0-.05)/.45)*(1-ez((t-w.t1+.25)/.3))*w.ro[s].k);
    if(w.ra&&t>w.t1)for(const s in w.ra){const L=w.ra[s],x=(t-w.t1)/.3,i=Math.floor(x),f=x-i,a=i>0?L[i-1]:null,b=L[i];if(i>4||!a&&!b)continue;const k=mix(a?a.k:0,b?b.k:0,f);if(k<.004)continue;if(a&&b){A5.copy(a.p).lerp(b.p,f);restTo(c,R,s,{p:A5,n:a.n&&b.n?(f<.5?a.n:b.n):null},k)}else restTo(c,R,s,a||b,k)}}
   const H=holding(c,t),gv=n?null:works.find(w=>w.kind==="give"&&w.mt&&w.key.c===c&&t>w.tk-.6&&t<w.tk+.55)||(q=>q&&!q.out&&t>q.tk-.6&&t<q.tk+.55?q:null)(passes(c,t)),go=n||gv?null:(q=>q&&q.out?q:null)(passes(c,t)),free1=gv&&t>=gv.tk?1:go?Math.max(freeK(c,t),ez((t-go.tk+.6)/.4)):freeK(c,t);if(!n&&!H.R&&!H.L&&!gv)continue;
   const tg={R:null,L:null};let it=null,itx=null;const sc=g.scale.x||1;R.g_s=sc;g.updateMatrixWorld(true);
   // what he carries
   const car={};for(const s of["R","L"])if(H[s]&&H[s].pv&&free1>0){const C=carryAt(c,H[s].pv.x,H[s].pv.x.M,s==="L"),k1=free1*H[s].pv.k;PPL.armTo(R,s==="L"?1:-1,C[s].p,C[s].n,C[s].d,k1);if(s==="R"&&C.two&&!(H.L&&H.L.pv))PPL.armTo(R,1,C.L.p,C.L.n,C.L.d,k1*(1-ez((t-H.R.t)/.3)))}if(H.R&&free1>0){const C=carryAt(c,H.R.x,H.R.x.M);const kk=free1*ez((t-H.R.t)/.3)*(H.R.te!=null?1-ez((t-H.R.te)/.34):1);car.R={p:C.R.p.clone(),n:C.R.n&&C.R.n.clone(),d:C.R.d&&C.R.d.clone(),k:kk};if(C.two)car.L={p:C.L.p.clone(),n:C.L.n&&C.L.n.clone(),d:C.L.d&&C.L.d.clone(),k:kk};if(H.R.te==null)car.it={x:H.R.x,p:C.p.clone(),q:C.q.clone(),lay:C.lay,k:kk,two:C.two}}
   if(H.L&&free1>0&&!(car.R&&car.it&&car.it.two)){const C=carryAt(c,H.L.x,H.L.x.M,true),kk=free1*ez((t-H.L.t)/.3)*(H.L.te!=null?1-ez((t-H.L.te)/.34):1);car.L={p:C.L.p.clone(),n:C.L.n&&C.L.n.clone(),d:C.L.d&&C.L.d.clone(),k:kk};if(H.L.te==null)HO.set(H.L.x,{p:C.p.clone(),q:C.q.clone(),lay:C.lay,k:kk,sq:1})}
   // (what is handed to him: he reaches out for it, takes it, and draws it in)
   if(gv){const F1=fwd(c,V()),u=t<gv.tk?ez((t-gv.tk+.6)/.5):1-ez((t-gv.tk-.05)/.45),M=gv.M,r=M?Math.min(.3,(M.box.z1-M.box.z0)/2):0;at(gv.mt,G0);G0.addScaledVector(F1,-r-.03);
    if(!car.R||!car.it){// (his hand goes to where he is going to hold it by, as it will be in his hand)
     if(M&&gv.x&&t<gv.tk){const C=carryAt(c,gv.x,M),m0=mid(M,C),dv=G0.addScaledVector(F1,r+.03).sub(m0);car.R={p:C.R.p.clone().add(dv),n:C.R.n&&C.R.n.clone(),d:C.R.d&&C.R.d.clone(),k:u};if(C.two&&!car.L)car.L={p:C.L.p.clone().add(dv),n:C.L.n&&C.L.n.clone(),d:C.L.d&&C.L.d.clone(),k:u}}
     else car.R={p:G0.clone(),n:F1.clone().negate(),d:null,k:u}}
    else{car.R.k=1;const m0=mid(car.it.x.M,car.it),dv=G0.addScaledVector(F1,r+.03).sub(m0).multiplyScalar(u);car.R.p.add(dv);if(car.L)car.L.p.add(dv),car.L.k=1;car.it.p.add(dv);car.it.k=1;if(gv.gq)car.it.q.slerp(gv.gq,u);if(car.it.lay!=="mid"){car.it.p.copy(m0).add(dv);car.it.lay="mid"}}}
   // (and he who hands it over holds it out to him, and lets go of it there)
   if(go&&car.R&&(!car.it||car.it.x===go.x)){const u=t<go.tk?ez((t-go.tk+.6)/.52):1;if(car.it){const m0=mid(car.it.x.M,car.it),dv=G0.copy(go.mt.p).sub(m0).multiplyScalar(u);car.R.p.add(dv);if(car.L)car.L.p.add(dv);car.it.p.copy(m0).add(dv);car.it.lay="mid"}else car.R.p.lerp(go.mt.p,u)}
   if(car.it)keepOut(c,car.it.x.M,car.it,car.it.two?[car.R,car.L]:[car.R]);
   for(const s of["R","L"])if(car[s])PPL.armTo(R,s==="L"?1:-1,car[s].p,car[s].n,car[s].d,car[s].k);
   if(car.it)HO.set(car.it.x,Object.assign(car.it,{sq:1}));
   if(n){const {w,k}=n;w.S=stAt(w,t);const O=run(w,t);let sh=0;/* (a hammer swings back over his hand, not into his chest: it turns about his fist) */if(O.it&&w.M&&w.kind!=="place")keepOut(c,w.M,O.it,[O.R,O.L===HL&&(w.kind==="give"&&CC.get(c)&&CC.get(c).two||w.M.hold==="pole"||LONG.test(w.M.key))?O.L:null],w.kind!=="strike",w);for(const s of["R","L"]){const h=O[s];if(!h)continue;const a=s==="L"?R.aL:R.aR,m=PPL.armTo(R,s==="L"?1:-1,h.p,h.N?h.n:null,h.D?h.d:null,k*(h.k==null?1:h.k));sh=Math.max(sh,m);if(w.col&&k*(h.k==null?1:h.k)>.5)w.ar[s]=1;if(k*(h.k==null?1:h.k)>.4)grip(R,a,h.g);
     // (he does not get there: then what he holds does not either)
     if(m>.03&&s==="R"&&O.it){a.sh.getWorldPosition(G0);G1.copy(G0).sub(h.p).setLength(m);O.it.p.add(G1)}}
    w.miss=sh;if(w.M&&w.x){const h0=HO.get(w.x);if(O.it){const q=O.it;if(k<1&&h0){// (from how he carried it to how he uses it)
        const m0=mid(w.M,h0),m1=mid(w.M,q);HO.set(w.x,{p:m0.lerp(m1,k),q:h0.q.clone().slerp(q.q,k),lay:"mid",k:Math.max(h0.k,k),sq:mix(1,q.sq,k)})}else HO.set(w.x,{p:q.p.clone(),q:q.q.clone(),lay:q.lay,k,sq:q.sq})}
     else if(IT.off&&k>.5)HO.set(w.x,{hide:1})}}}}
 /* ---- what is in his hands is never in his body ----
    he himself, roughly: his head, his chest, the skirt of his thobe. A long thing turns about the end that is where it has to be (the hammer's face
    on the nail, the broom's bristles on the floor, the string of a balloon in his fist) until the rest of it passes beside him; a lump is moved out */
 const BWS=V(),BM=V(),BP=Array.from({length:6},V),BQ=V(),BD=V(),BN=V(),BR=V(),BE=V(),BF=V(),BU=V(),BV=V(),QT=new T.Quaternion();
 let BC=null;function bodyOf(c){const R=c.A.I.R,g=c.A.I.g,m=R.spine.matrixWorld.elements,k=hyp(m[4],m[5],m[6]);R.spine.localToWorld(BP[0].set(0,.12,0));R.spine.localToWorld(BP[1].set(0,.95,.02));R.head.localToWorld(BP[2].set(0,.42,0));R.head.localToWorld(BP[3].set(0,.62,0));BP[4].copy(BP[0]);BP[5].copy(g.position);BP[5].y+=.3;const a=g.rotation.y;BR.set(-Math.cos(a),0,Math.sin(a));BC=R;return k}
 // how far the point q (r round it) is inside him, and which way is out (BN)
 function inHim(k,q,r,head){let b=0;BWS.set(0,0,0);for(let i=0;i<3;i++){const A=BP[i*2],B=BP[i*2+1],R=(i===1?.5:i===0?.4:.36)*k+r;BD.copy(B).sub(A);const u=cl(BQ.copy(q).sub(A).dot(BD)/(BD.lengthSq()||1),0,1);BQ.copy(q).sub(A).addScaledVector(BD,-u);const d=BQ.length(),e=R-d;if(e>0){b=Math.max(b,e);BWS.addScaledVector(BQ,e*e/(d||1)).addScaledVector(BR,.75*e*e)}}
  // (and by his real shape: his scarf, his skirt as it hangs)
  if(BC&&typeof TOUCH!=="undefined"){const e=TOUCH.depth(BC,q,r,BM);if(e>0){b=Math.max(b,e);BWS.addScaledVector(BM,e*e).addScaledVector(BR,.75*e*e)}}if(b>0){BN.copy(BWS);BN.y*=.4;BN.normalize()}return b}
 // (free: the end that moves, piv: the end that stays, r: how thick)
 // (always to the side of the hand that holds it, by the smallest turn that clears him: the same way round from one moment to the next)
const SW=V(),SD=V(),SS=V(),SWN=17;
function swing(c,k,free,piv,r,sd,w){const L=SW.copy(free).sub(piv).length()||.01;SD.copy(SW).multiplyScalar(1/L);
 const pen=a=>{BF.copy(SD).multiplyScalar(Math.cos(a)).addScaledVector(SS,Math.sin(a));let w=0;for(let j=1;j<=8;j++){BU.copy(piv).addScaledVector(BF,L*(.25+j/8*.75));const e=inHim(k,BU,r);if(e>w)w=e}return w};
 SS.set(0,0,0);if(w&&w.sw===0)return null;if(!w&&pen(0)<.01)return null;const a=c.A.I.g.rotation.y;SS.copy(BR).multiplyScalar(sd);SS.x+=Math.sin(a)*.2;SS.z+=Math.cos(a)*.2;SS.addScaledVector(SD,-SS.dot(SD));if(SS.lengthSq()<.01){SS.set(0,1,0);SS.addScaledVector(SD,-SS.dot(SD))}SS.normalize();
 // (at work he holds it one way from beginning to end: the least turn that clears him through all of it, see steady)
 if(w){if(w.col){for(let i=0;i<SWN;i++){const e=pen(i*.14);if(e>(w.col[i]||0))w.col[i]=e}w.cn++;return null}if(w.sw==null)return null;BF.copy(SD).multiplyScalar(Math.cos(w.sw)).addScaledVector(SS,Math.sin(w.sw));return QT.setFromUnitVectors(SD,BF)}
 let lo=0,hi=-1,b=0,bw=pen(0);for(let x=.14;x<2.4;x+=.14){const w=pen(x);if(w<.01){hi=x;break}if(w<bw){bw=w;b=x}lo=x}
 if(hi>=0)for(let n=0;n<5;n++){const m=(lo+hi)/2;if(pen(m)<.01)hi=m;else lo=m}else hi=b;if(hi<1e-3)return null;
 BF.copy(SD).multiplyScalar(Math.cos(hi)).addScaledVector(SS,Math.sin(hi));return QT.setFromUnitVectors(SD,BF)}
const about=(v,piv,q)=>v.sub(piv).applyQuaternion(q).add(piv);
 const X0=V(),X1=V(),EP=(M,h,x,y,z,o)=>{const g=M.grip,b=M.box;if(h.lay==="mid")o.set(x-(b.x0+b.x1)/2,y-(b.y0+b.y1)/2,z-(b.z0+b.z1)/2);else o.set(x-g[0],y-g[1],z-g[2]);return o.applyQuaternion(h.q).add(h.p)};
 /* h: where the thing is {p,q,lay}; hs: the hands on it; work: he is using it (its working end stays), else he carries it (his fist stays) */
 function keepOut(c,M,h,hs,work,w){if(!M||!h||h.hide||M.wear&&h.lay==="wear")return;const b=M.box,k=bodyOf(c),long=(h.lay==="grip"||h.lay==="mid"&&M.air)&&(M.hold==="tool"||M.hold==="pole"||M.hold==="aim"||M.air);
  if(long){let free,piv,r=.05;const my=(b.y0+b.y1)/2,mz=(b.z0+b.z1)/2;
   if(M.air){EP(M,h,(b.x0+b.x1)/2,b.y1-(b.x1-b.x0)/2,mz,X0);EP(M,h,M.grip[0],M.grip[1],M.grip[2],X1);r=(b.x1-b.x0)/2;free=X0;piv=X1}
   else{const tp=tipOf(M),bk=tp.p[0]>M.grip[0]?b.x0:b.x1;if(work){free=EP(M,h,bk,M.grip[1],M.grip[2],X0);piv=EP(M,h,tp.p[0],tp.p[1],tp.p[2]||0,X1)}else{free=EP(M,h,tp.p[0],tp.p[1],tp.p[2]||0,X0);piv=X1.copy(h.p)}}
   const q=swing(c,k,free,piv,r,hs.length&&!hs[0]&&hs[1]||hs.left?-1:1,w);if(!q)return;about(h.p,piv,q);h.q.premultiply(q);for(const H of hs)if(H){about(H.p,piv,q);if(H.D||H.d&&!H.hasOwnProperty("N"))H.d&&H.d.applyQuaternion(q)}return}
  // (a lump: straight out)
  const m0=mid(M,h),r=Math.min(b.x1-b.x0,b.y1-b.y0,b.z1-b.z0)*.5*(h.sq||1);let mv=0;for(let n=0;n<3;n++){const e=inHim(k,X0.copy(m0),Math.min(.3,r));if(e<.01)break;m0.addScaledVector(BN,e);X1.copy(BN).multiplyScalar(e);h.p.add(X1);for(const H of hs)if(H)H.p.add(X1);mv+=e}}
 const KQ0=new T.Quaternion(),mid=(M,h)=>{const b=M.box,g=M.grip,o=V();if(h.lay==="mid")return h.p.clone();if(h.lay==="foot")o.set(0,(b.y1-b.y0)/2*(h.sq||1),0);else o.set((b.x0+b.x1)/2-g[0],(b.y0+b.y1)/2-g[1],(b.z0+b.z1)/2-g[2]);return o.applyQuaternion(h.q).add(h.p)};
 const grip=(R,a,g)=>{if(PPL.meas||a.st===g)return;a.st=g;a.h.geometry=PPL.handGeo(g,R.hc)};
 // what is in his hands at t
 function holding(c,t){const o={R:null,L:null};for(const x of items){if(!x.M)continue;const k=keyAt(x,t);if(!k)continue;const mine=k.m==="pop"&&c===X.hero()||k.m==="hand"&&k.c===c;if(!mine||k.h==="2"||k.h==="B"&&k.m==="hand")continue;const s=k.h==="L"?"L":"R",K=x.it.keys;let t0=k.t;/* (told twice to hold the same thing in the same hand: he has held it since the first time) */for(let j=K.indexOf(k)-1;j>=0;j--){const p=K[j];if(!(p.m==="pop"&&c===X.hero()||p.m==="hand"&&p.c===c)||(p.h==="L"?"L":"R")!==s||p.h==="2"||p.h==="B"&&p.m==="hand")break;t0=p.t}o[s]={x,t:t0}}
  // (it has just gone out of his hand, and his hand was not at work then: the arm comes down from where it held it)
  for(const x of items){if(!x.M)continue;const K=x.it.keys;let i=-1;for(let j=0;j<K.length;j++)if(K[j].t<=t)i=j;if(i<1||t-K[i].t>=.34)continue;const p=K[i-1],k=K[i],own=q=>q.m==="pop"&&c===X.hero()||q.m==="hand"&&q.c===c;if(!own(p)||own(k)&&(p.h==="L")===(k.h==="L")||p.h==="2"||p.h==="B"&&p.m==="hand")continue;const s=p.h==="L"?"L":"R",n=now(c,k.t);if(!o[s]&&!(n&&n.k>.3))o[s]={x,t:p.t,te:k.t};
   // (one thing out of his hand and the next into it: his hand goes on from where it held the first)
   else if(o[s]&&o[s].te==null&&o[s].x!==x&&t-o[s].t<.34&&o[s].t>=k.t-.05&&o[s].t-k.t<.3&&!(n&&n.k>.3))o[s].pv={x,k:1-ez((o[s].t-k.t)/.34)}}return o}
 // how free his arms are at t (1: he only carries)
 function freeK(c,t){const Q=c.Q;let i=0;for(let j=0;j<Q.length;j++){if(Q[j].t<=t)i=j;else break}const h=c===X.hero(),lg=()=>{const q=holding(c,t).R;return q&&q.x.M&&/^(tool|pole|aim)$/.test(q.x.M.hold)},f=j=>Q[j]&&(h?FREE.test(Q[j].v)||Q[j].v==="angry"&&lg():!BUSY.test(Q[j].v))?1:0,u=i>0?ez((t-Q[i].t)/.3):1;return mix(i>0?f(i-1):f(i),f(i),u)}
 // cine3d.js asks where a held thing is: null (as its hand has it), or its place, turned how, held by what
 const held=x=>HO.get(x)||null;
 // (he is busy with something else, cheering, running: a long thing in his fist still passes beside him)
 const KH={p:null,q:null,lay:"grip"},keep=(c,x,P,Q,lay)=>{if(on&&x.M&&(x.M.air||/^(tool|pole|aim)$/.test(x.M.hold))){KH.p=P;KH.q=Q;KH.lay=lay;keepOut(c,x.M,KH,[],false)}};
 // (his arm had to go round his own body, touch3d.js: what is in that hand goes with it)
 const nudge=(c,t)=>{const m=c.A.I.R._mv;if(!on||!m||m.R.lengthSq()+m.L.lengthSq()<1e-5)return;const H=holding(c,t);for(const s of["R","L"]){const h=H[s]&&H[s].te==null&&HO.get(H[s].x);if(h&&h.p&&!h.hide)h.p.add(m[s])}};
 // where his hands are at work at t (the camera asks)
 const touch=(c,t)=>{const n=c&&now(c,t);if(!n||n.k<.6)return null;const {w}=n;if(!w.at)return null;if(w.at.o)return w.cw||(w.cw=(()=>{const p=w.TG[w.TG.length>>1][0].p;return[p.x,p.y,p.z]})());return[w.at.p.x,w.at.p.y,w.at.p.z]};
 return{prep,prepG,steady,room,frame,held,keep,nudge,works,list,now,touch,heave,dispose(){names.forEach(n=>{delete PPL.POSE[n]})},get on(){return on},set on(v){on=v}}}
/* the kind of work a verb is, done in this pose (null: he does it with his whole self: a hug, a kick, a bite) */
const kindOf=(k,p)=>{const mv=typeof IMP!=="undefined"?IMP.pose(p):null;if(mv)return mv.hands?"free":null;const b=String(p||"").replace(/_k$/,"");if(/^(tickle|smell|think|bite|hug|kick|sorry|windup|throw|shoot|stand|cheer|climb|spray|pump|write|seek|hugk)$/.test(b)&&!/^(wash|dry|sew|calm|heal)$/.test(k))return null;return KIND[k]||BYPOSE[b]||null};
return{make,kindOf,KIND,TIP}})();
