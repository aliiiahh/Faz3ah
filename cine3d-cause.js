"use strict";
/* ===== CINE3D · HOW IT HAPPENS =====
   A problem is not a photograph of the damage: it happens. The hand-written scenes (scenebank3d.js) say how, in their beats: a beat that starts
   with ^ comes BEFORE the hit, and is over by then:
     ^X drive dx,dz      a car comes from there on its wheels, and it happens to it as it rolls (it slides to a stop in its place)
     ^X loop             a car goes round the roundabout behind the stage before it comes out of it, onto the stage
     ^X from dx,dz [run] somebody walks (or runs) in from there
     ^X on Y [dx,dz,dy]  it stands on Y first; at the hit it slides over the edge and falls to its place
     ^X hand P           it is in P's hands first; at the hit it slips out of them and falls (or flies away)
     ^X toss P to Q      it is in P's hands; at the hit P trips, it flies out of them, and what was in it lands all over Q
     ^X above h          it hangs h higher; at the hit it comes down
     ^P sit S [down]     P sits on S (down: he stands next to it first, and sits down on it without looking); at the hit S gives way and P lands on the floor
     ^X wait             it has been so all along (they were asleep before it began)
     ^X use T [pose] [item]  (item: the tool in his hand) somebody goes up to T and does something with it (press, open, pull, pour, reach…): that is what sets it off; then he jumps back to his place
     ^X aim T [item]     he stands where he is and points a thing at it (the remote at the air conditioner)
     ^X as pose          what he is busy with before it happens (on his phone, his back turned)
     ^X flop             he drops onto what he sits on, with all his weight; it gives way at the hit
     ^X leap dx,dz       an animal comes running from there and jumps up onto what it ends up on
     ^X glide dx,dy      he is being carried along (an escalator) and stops dead at the hit
     ^X burst S          it is not there yet: at the hit it flies off S and lands in its place
     ^X grow             it is not there yet: it spreads from the hit on (a puddle)
     ^X shed P           (after ^P from) it comes off P's foot as he walks over that place: it stays where it is, he walks on
     ^X steal Y dx,dz    a thief (v=thief: he is in this film only) comes in from there, takes Y at the hit and is off with it, out of the picture
     ^X enter D|dx,dz    he is not in the picture yet: once it has happened he comes out of the door D (or from the side) and finds out
     ^X stray            somebody wanders off out of the picture before anybody notices: at the hit only a chalk outline is left of him (cine3d-lure.js)
     X leave dx,dz [s]   (without ^) it stands there first, and once it happens it drives (walks) off to its place (s: how long a car takes, or how late somebody sets off)
   Everybody and everything ends exactly where the layout has them, so the film of the fix starts from the picture the players were left with.
   A cause that would run through somebody is left out: then it simply happens in its place, as before. */
const CAUSE=(()=>{
const PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const PRE=/^(drive|loop|from|on|hand|toss|above|sit|wait|stray|use|aim|as|flop|leap|glide|burst|grow|shed|steal|enter)$/,POST=/^(leave)$/;
/* the beats of a scene: those that come before the hit, and the rest as they were */
function split(beats){const pre=[],post=[];String(beats||"").split(";").map(s=>s.trim()).filter(Boolean).forEach(b=>{const m=b.replace(/^\^\s*/,"").match(/^(\S+)\s+(\S+)\s*(.*)$/);
  if(m&&(b[0]==="^"&&PRE.test(m[2])||b[0]!=="^"&&POST.test(m[2])))pre.push({x:m[1],v:m[2],a:m[3].trim().split(/\s+/).filter(Boolean)});else if(b[0]!=="^")post.push(b)});return{pre,post}}
/* when it happens: soon if nothing leads up to it, later if something does */
const hitAt=pre=>!pre.length?1.25:pre.some(p=>p.v==="stray")?4:pre.some(p=>p.v==="loop")?3.6:pre.some(p=>/^(drive|from|use|steal|leap)$/.test(p.v))?2.7:2.2;
/* E: what intro() has: {W,F,hit,who,posAt,yawAt,walk,pose,face,state,holdP,mkCheck}
   → {land: when each thing has landed (its trouble shows then), pts: points the close-up must hold too, moved: who was somewhere else, busy: whose pose is already told, t0: when the close-up begins} */
function run(E,pre){const {W,F,hit,who,walk,pose,face,mkCheck}=E,out={land:new Map(),pts:[],moved:new Set(),busy:new Set(),lead:.08,late:0,skip:[]};
 const num2=s=>{const q=String(s||"").split(",").map(Number);return q.length===2&&q.every(isFinite)?q:null};
 const eng=(c,B,a,b)=>{(c.engs=c.engs||[]).push([a,b,[].concat(B)])};
 const riders=A=>(A.riders||[]).map(r=>F.cueOf(r)).filter(Boolean);
 // the keys of whoever rides on it, moved as it moves
 const carry=(A,c)=>riders(A).forEach(r=>{const x=r.A.x-A.x,z=r.A.z-A.z,y=r.A.y-A.y,ya=r.A.yaw;r.P=c.P.map(k=>{const a=k.w!=null?k.w-A.yaw:0,cs=Math.cos(a),sn=Math.sin(a);return Object.assign({},k,{x:k.x+x*cs+z*sn,z:k.z-x*sn+z*cs,y:(k.y||0)+y})});if(c.P.some(k=>k.w!=null))r.Y=c.Y.map(k=>Object.assign({},k,{v:k.v-A.yaw+ya}))});
 const clean=(c,t0,t1,ign)=>{const CK=mkCheck(F,W);for(let t=t0;t<=t1;t+=.09){const me=CK.at(c,t);for(const d of F.cues){if(d===c||ign&&ign.includes(d.A)||W.FLAT.test(d.A.k)||d.A.sup===c.A||c.A.sup===d.A)continue;const o=CK.at(d,t);if(!o||!o.length||!me.length)continue;const m=W.sepA(null,null,0,0,me,o);if(m&&m.o>.06)return d.A}}return null};
 // whoever stands in the road of what is coming stands back first, and steps up once it has stopped
 const aside=(c,t0,t1)=>{for(let n=0;n<4;n++){const B=clean(c,t0,t1);if(!B)return true;const d=F.cueOf(B);if(!B.per&&!B.ani||B.sup||d.back||out.moved.has(d))return false;d.back=1;const keep=[d.P,d.Y,d.Q,d.gs];let ok=false;
   for(const z of[3.3,2.7,3.9,-3.6]){for(const dx of[0,.8,-.8,1.8,-1.8]){const q={x:cl(B.x+dx,-9,9),z};if(!W.free(q.x,q.z,.7,[B]))continue;d.P=[{t:0,x:q.x,z:q.z,y:0}];d.Y=[{t:0,v:Math.atan2(c.A.x-q.x,c.A.z-q.z),d:0}];d.Q=[{t:0,v:"stand"}];d.gs=null;if(clean(c,t0,t1,W.A.filter(k=>k!==B)))continue;const pa=W.path(q,{x:B.x,z:B.z},[B]);if(!pa)continue;const te=walk(d,t1+.15,pa,2.6,"walk");pose(d,te,"stand");face(d,te,B.yaw,.3);out.moved.add(d);d.at=te;ok=true;break}if(ok)break}
   if(!ok){[d.P,d.Y,d.Q,d.gs]=keep;return false}}return !clean(c,t0,t1)};
 const undo=(c,k)=>{[c.P,c.Y,c.Q,c.S,c.roll]=k;riders(c.A).forEach(r=>{r.P=[{t:0,x:r.A.x,z:r.A.z,y:r.A.y}];r.Y=[{t:0,v:r.A.yaw,d:0}]})};
 // a fall to its place: down faster and faster, a hop as it lands
 const fall=(c,t,from,y0,over)=>{const A=c.A,h=Math.max(.05,y0-(A.y||0)),d=cl(Math.sqrt(h)*.34,.16,.62),P=[{t:0,x:from.x,z:from.z,y:y0},{t:t-(over?.3:0),x:from.x,z:from.z,y:y0}];if(over)P.push({t,x:over.x,z:over.z,y:y0,ei:1});
  P.push({t:t+d,x:A.x,z:A.z,y:A.y||0,g:1});if(h>.7){const b=Math.min(.28,h*.09);P.push({t:t+d+.22,x:A.x,z:A.z,y:A.y||0,arc:b})}c.P=P;return t+d};
 // (before it happens it is as it was)
 const calmBox=(S,f)=>{const s0=S.I.st,c0=S.I.ctx,t0=S.I.t0;S.I.ctx=Object.assign({},c0,{fx:null});S.I.set(W.RES.calm[S.st0]||S.st0);try{return f()}finally{S.I.set(s0);S.I.ctx=c0;S.I.t0=t0}};
 const len=(s,pa)=>{let l=0,q=s;pa.forEach(p=>{l+=hyp(p.x-q.x,p.z-q.z);q=p});return l},st1=A=>A.st0==="sit"&&!A.sup?"sitf":A.st0;
 for(const b of pre){const A=who(b.x),c=A&&F.cueOf(A);if(!c||out.moved.has(c)&&!/^(hand|as)$/.test(b.v)||!one(b,A,c))out.skip.push(b.x+" "+b.v)}
 return out;
 /* one of them, acted out (false: there is no room for it, and it simply happens in its place) */
 function one(b,A,c){const v=b.v,keep=[c.P,c.Y,c.Q,c.S,c.roll],x=A.x,z=A.z,y=A.y||0;
  if(v==="stray"){if(typeof LURE!=="undefined")LURE.stray(E,A,c,out)}
  else if(v==="drive"){const q=num2(b.a[0])||[-9,0],te=hit+.55;c.P=[{t:0,x:x+q[0],z:z+q[1],y},{t:te,x,z,y,eo:1}];c.roll=0;carry(A,c);if(!aside(c,0,te)){undo(c,keep);return false}
   out.moved.add(c);c.rollT=te;F.addFx("dust",hit-.05,te+.7,{a:"world",p:[x-Math.sign(-q[0]||1)*W.box(A).hx*.8,.05,z]},{col:0xcfc8bc,s:.8});F.snd(.1,"roar")}
  else if(v==="loop"){// (round the island behind the stage, from its far side: back, left, front, and out of it onto the stage, the tail sliding)
   const L=W.env.loop;if(!L)return false;const [cx,cz,r]=L,te=hit+.5,D=PI/180,a0=-40*D,a1=-228*D,q0={x:cx+Math.cos(a1)*r,z:cz+Math.sin(a1)*r},tx=Math.sin(a1),tz=-Math.cos(a1),k=hyp(x-q0.x,z-q0.z)*.42,q1={x:q0.x+tx*k,z:q0.z+tz*k},q2={x:x-Math.cos(A.yaw)*k,z:z+Math.sin(A.yaw)*k},pts=[];
   for(let i=0;i<=44;i++){const a=a0+(a1-a0)*i/44;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}
   for(let i=1;i<=22;i++){const u=i/22,m=1-u;pts.push([m*m*m*q0.x+3*m*m*u*q1.x+3*m*u*u*q2.x+u*u*u*x,m*m*m*q0.z+3*m*m*u*q1.z+3*m*u*u*q2.z+u*u*u*z])}
   const Lg=[0];for(let i=1;i<pts.length;i++)Lg.push(Lg[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=Lg[Lg.length-1],slow=7,vv=(T-slow+2*slow)/te,P=[],Y=[];let w0=null;
   // (at one speed, then the last seven metres slower and slower)
   const tm=l=>{const f=T-slow;if(l<=f)return l/vv;const u=(l-f)/slow;return f/vv+(1-Math.sqrt(1-u))*2*slow/vv};
   pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let w=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);if(i===pts.length-1)w=A.yaw;if(w0!=null)w=w0+(((w-w0)%(2*PI)+3*PI)%(2*PI)-PI);w0=w;P.push({t:tm(Lg[i]),x:p[0],z:p[1],y,w})});
   const sh=A.yaw-P[P.length-1].w;P.forEach((p,i)=>{p.w+=sh;Y.push(i?{t:P[i-1].t,v:p.w,d:p.t-P[i-1].t,lin:1}:{t:0,v:p.w,d:0})});
   c.P=P;c.Y=Y;c.roll=0;c.odo=1;carry(A,c);if(!aside(c,0,te)){undo(c,keep);c.odo=0;return false}out.moved.add(c);c.rollT=te;out.pts.push([x-2.4,.4,z-1]);F.addFx("dust",hit-.5,te+.7,{a:"world",p:[x-W.box(A).hx*.9,.05,z]},{col:0xcfc8bc,s:.9});F.snd(.1,"roar");F.snd(hit-.5,"screech")}
  else if(v==="from"){const q=num2(b.a[0])||[-5,0],run=b.a[1]==="run",mv=[0,.6,-.6,1.2,-1.2,2].flatMap(u=>[1,.88,.75].map(k=>({x:cl(x+q[0]*k,-10.8,10.8),z:cl(z+q[1]*k+u,-4,3.9)})));if(A.sup)return false;let s=null,pa=null;const sh=pre.find(q=>q.v==="shed"&&who(q.a[0])===A),SH=sh&&who(sh.x);for(s of mv){if(!W.free(s.x,s.z,.6,[A]))continue;if(SH){const u=W.path(s,{x:SH.x,z:SH.z},[A,SH]),w=W.path({x:SH.x,z:SH.z},{x,z},[A,SH]);pa=u&&w&&u.concat(w.slice(1))}else pa=W.path(s,{x,z},[A]);if(pa)break}if(!pa)return false;let L=0;for(let i=1;i<pa.length;i++)L+=hyp(pa[i].x-pa[i-1].x,pa[i].z-pa[i-1].z);const sp=run?4.4:2.5,t0=Math.max(.05,hit-L/sp-.1);c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:Math.atan2(pa[1].x-s.x,pa[1].z-s.z),d:0}];const te=walk(c,t0,pa,sp,run?"run":"walk");pose(c,te,"stand");face(c,te,A.yaw,.25);out.moved.add(c)}
  else if(v==="on"||v==="above"){let S=null,p={x,z},y0=y+(+b.a[0]||2);if(v==="on"){S=who(b.a[0]);if(!S||S===A)return false;const q3=String(b.a[1]||"").split(",").map(Number),q=q3.length>1&&q3.every(isFinite)?q3:[0,0],sb=W.box(S);p={x:S.x+q[0],z:S.z+q[1]};const s0=S.I.st,c0=S.I.ctx,t0=S.I.t0;S.I.ctx=Object.assign({},c0,{fx:null});S.I.set(W.RES.calm[S.st0]||S.st0);y0=Math.max(.3,W.topAt(S,p.x,p.z))-.01+(q[2]||0);S.I.set(s0);S.I.ctx=c0;S.I.t0=t0;
    // over which edge: the one nearer to where it ends up
    const dx=x-p.x,dz=z-p.z,l=hyp(dx,dz)||1,me=Math.max(W.box(A).hx,W.box(A).hz);let o={x:p.x,z:p.z};for(let k=0;k<60&&W.cdist(sb,o.x,o.z)<me*.35;k++){o.x+=dx/l*.08;o.z+=dz/l*.08}out.land.set(A,fall(c,hit,p,y0,o));eng(c,[S].concat(S.riders||[]),0,hit+1.2)}
   else out.land.set(A,fall(c,hit,p,y0));
   carry(A,c);out.moved.add(c);out.pts.push([p.x,y0+.9,p.z]);out.lead=Math.max(out.lead,.75)}
  else if(v==="hand"){const P=who(b.a[0]),pc=P&&F.cueOf(P);if(!pc||!P.per)return false;const k=A.I.g.scale.x,up=/^(balloon)$/.test(A.k)?0:-.32*Math.min(1,k),fly=A.st0==="flying",t2=hit+(fly?1.7:.5);c.held={c:pc,up,t1:hit,t2,g:fly?0:1,yaw:1};if(!out.busy.has(P))pose(pc,0,b.a[1]||"carry");pc.noBox=1;eng(c,[P].concat(P.sup||[],P.riders||[]),0,t2+.2);out.land.set(A,fly?hit:t2-.06);out.moved.add(c);out.pts.push([P.x,2.6,P.z]);out.lead=Math.max(out.lead,.75)}
  else if(v==="toss"){const P=who(b.a[0]),Q=who(b.a[2]||b.a[1]),pc=P&&F.cueOf(P);if(!pc||!P.per||!Q)return false;const k=A.I.g.scale.x,qb=W.box(Q),d=.34,cy=qb.y0+(qb.y1-qb.y0)*.5,yw=Math.atan2(Q.x-P.x,Q.z-P.z),l=hyp(Q.x-P.x,Q.z-P.z)||1,ch=[Q.x-(Q.x-P.x)/l*.42,cy,Q.z-(Q.z-P.z)/l*.42];
   c.held={c:pc,up:-.32*Math.min(1,k),t1:hit-d,t2:hit+.4,g:1,yaw:1};pc.Y=[{t:0,v:yw,d:0}];pose(pc,0,b.a[3]||"give");pose(pc,hit-d-.12,"oops");pose(pc,hit+.7,P.st0==="sit"&&!P.sup?"sitf":P.st0);pc.noBox=1;eng(c,[P,Q],0,hit+.6);
   const from={a:"world",p:[P.x+(Q.x-P.x)/l*.55,2.05*(P.I.g.scale.x||1),P.z+(Q.z-P.z)/l*.55]};F.addFx("stream",hit-d,hit+.16,from,{to:ch,col:0x7a4420,s:1.5});F.addFx("splash1",hit-.02,hit+1,{a:"world",p:ch},{s:1,col:0x7a4420});F.addFx("steam",hit+.1,hit+3,{a:"world",p:[ch[0],cy+.3,ch[2]]},{s:.7});F.snd(hit-.05,"water");
   out.land.set(A,hit+.34);out.moved.add(c);out.busy.add(P);out.pts.push([P.x,2.6,P.z]);out.lead=Math.max(out.lead,1)}
  else if(v==="sit"){const S=who(b.a[0]),sc=S&&F.cueOf(S),down=b.a[1]==="down";if(!S||!A.per||A.sup)return false;const s0=S.I.st,c0=S.I.ctx,t0=S.I.t0;S.I.ctx=Object.assign({},c0,{fx:null});S.I.set(W.RES.calm[S.st0]||S.st0);const top=Math.max(.3,W.topAt(S,S.x,S.z)),k=A.I.bs*A.I.g.scale.y;S.I.set(s0);S.I.ctx=c0;S.I.t0=t0;const y0=Math.max(0,top-k*.38);
   const bk=down?{x:S.x+Math.sign(x-S.x||1)*(W.box(S).hx+.55),z:S.z+.15}:null;
   c.P=(down?[{t:0,x:bk.x,z:bk.z,y:0},{t:hit-1.0,x:bk.x,z:bk.z,y:0},{t:hit-.35,x:S.x,z:S.z+.1,y:y0,ez:1}]:[{t:0,x:S.x,z:S.z+.1,y:y0}]).concat([{t:hit,x:S.x,z:S.z+.1,y:y0},{t:hit+.42,x,z,y:0,arc:down?.9:.35}]);c.Y=[{t:0,v:S.yaw,d:0},{t:hit,v:A.yaw,d:.42}];c.Q=(down?[{t:0,v:"stand"},{t:hit-.8,v:"sit"}]:[{t:0,v:"sit"}]).concat([{t:hit-.02,v:"panic"},{t:hit+.36,v:A.st0==="sit"?"sitf":A.st0}]);eng(c,[S].concat(S.riders||[]),0,hit+1);out.busy.add(A);out.moved.add(c);out.pts.push([S.x,3.2,S.z]);out.lead=Math.max(out.lead,.6);F.snd(hit+.4,"boom")}
  else if(v==="wait"){if(A.per||A.ani){c.Q=[{t:0,v:A.st0}];out.busy.add(A)}else{c.S=[{t:0,v:A.st0,md:0}];out.land.set(A,0)}}
  else if(v==="leave"){const q=num2(b.a[0])||[-6,0],d=cl(+b.a[1]||2.4,1,5),car=A.fam==="vehicle";if(car){c.P=[{t:0,x:x+q[0],z:z+q[1],y},{t:hit,x:x+q[0],z:z+q[1],y},{t:hit+d,x,z,y,ez:1}];c.roll=0;carry(A,c);if(!aside(c,0,hit+d)){undo(c,keep);return false}c.rollT=hit+d;F.snd(hit,"roar");F.addFx("puff1",hit,hit+1.6,{a:"world",p:[x+q[0]-Math.sign(-q[0]||1)*W.box(A).hx,.4,z+q[1]]},{col:0x6a6460,s:.9});out.moved.add(c);out.late=Math.max(out.late,d);out.go=c}
   else if(!A.sup){let s=null,pa=null;for(const u of[0,.5,-.5,1,-1,1.6]){for(const k of[1,.85,.7]){s={x:cl(x+q[0]*k,-9.4,9.4),z:cl(z+q[1]*k+u,-4,3.9)};pa=W.path(s,{x,z},[A]);if(pa)break}if(pa)break}if(!pa)return false;c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:Math.atan2(W.focus.x-s.x,W.focus.z-s.z+1),d:0}];const te=walk(c,hit+(b.a[1]?cl(+b.a[1]||.25,.25,3):.25),pa,4.4,"run");pose(c,te,A.st0==="run"?"panic":A.st0);face(c,te,A.yaw,.3);out.busy.add(A);out.moved.add(c);out.late=Math.max(out.late,te-hit)}}
  /* ---- somebody sets it off ---- */
  else if(v==="use"){const T=who(b.a[0]),p=b.a[1]||"press";if(!T||T===A||!A.per||A.sup)return false;const tb=W.box(T),home={x,z},opens=p==="open"&&T.I.R&&T.I.R.open,t9=hit-(opens?.75:.12),own=[T,T.sup].concat(T.riders||[],T.sup&&T.sup.riders||[]).filter(Boolean),mates=q=>W.A.some(B=>B!==A&&B!==T&&!B.ghost&&(B.per||B.ani)&&hyp(B.x-q.x,B.z-q.z)<1.25);
   // (where to stand for it: where he is, if it is within his reach; else round it, wherever he comes and goes without a bump)
   let L=W.cdist(tb,x,z)<=.95?[home]:[];for(const d of[.06,.3])L=L.concat(W.spots(T.sup&&T.sup!==A?T.sup:T,{d,from:home,ign:[A],n:8}).slice(0,8));L=L.filter(q=>q===home||!mates(q)).concat(L.filter(q=>q!==home&&mates(q)));/* (beside it, not with his back to us; and near the thing on the table that it is about) */{const ds=q=>(q===home?-1:0)+(T.sup?hyp(q.x-T.x,q.z-T.z)*.6:0)+(q.z-T.z>.75&&Math.abs(q.x-T.x)<.9?2.5:0)+(mates(q)?1.5:0),D=new Map(L.map((q,i)=>[q,ds(q)+i*.05]));L.sort((m,n)=>D.get(m)-D.get(n))}
   let done=null;for(const s of L.slice(0,14)){[c.P,c.Y,c.Q,c.S,c.roll]=keep;c.engs=null;c.gs=null;const yw=Math.atan2(T.x-s.x,T.z-s.z),pa=s===home?null:W.path(home,s,[A]),back=pa&&W.path(s,home,[A]);if(s!==home&&(!pa||!back))continue;
    // (from his place, if there is the time for it; else he is there already)
    const go=pa?len(home,pa)/3:0;let ta=.15;c.P=[{t:0,x:s.x,z:s.z,y}];c.Y=[{t:0,v:pa?yw:A.yaw,d:0}];c.Q=[{t:0,v:"stand"}];
    if(pa&&go+.9<t9){const p1=pa.find(k=>hyp(k.x-x,k.z-z)>.1)||s;c.P=[{t:0,x,z,y}];c.Y=[{t:0,v:Math.atan2(p1.x-x,p1.z-z),d:0}];ta=walk(c,.12,pa,3,"walk")}
    face(c,ta,yw,.28);const tp=Math.max(ta+.12,t9-1.15);pose(c,tp,p);
    // out of its way: he jumps, then he is back where he stands
    pose(c,hit+.04,p==="hammer"?"ouch":"oops");let te=hit+.5;eng(c,own,0,hit+1.6);if(pa)te=walk(c,hit+.55,back,3.4,"walk");pose(c,te,"shocked");face(c,te,A.yaw,.3);pose(c,te+.8,st1(A));
    const bump=clean(c,0,te,own);if(!bump){done={s,tp,te};break}}
   if(!done){undo(c,keep);c.engs=null;c.gs=null;return false}const {s,tp,te}=done;c.at=te;
   if(/^(press|open|pull|push|put|cut|stir|hammer|wipe|tie|sew|dig)$/.test(p)){const l=hyp(T.x-s.x,T.z-s.z)||1,e=Math.min(l,Math.max(tb.hx,tb.hz));F.works.push({c,t0:tp+.05,t1:hit+(opens?-.1:.04),k:"",kind:null,p,hz:p==="hammer"?2.3:0,hp:.82,T,cp:[T.x-(T.x-s.x)/l*e,tb.y1<2.4?tb.y1-.03:1.75,T.z-(T.z-s.z)/l*e],it:null,good:true})}
   // (with a tool of the scene in his hand: at the hit it jumps out of it, to where it will lie)
   if(b.a[2]){F.props.push({id:b.a[2],c,t0:0,t1:hit+.06});const H=who(b.a[2]),hc=H&&H!==A&&F.cueOf(H);if(hc&&!out.moved.has(hc)){hc.hid=(hc.hid||[]).concat([[0,hit+.06]]);hc.P=[{t:0,x:s.x,z:s.z+.3,y:1.7},{t:hit+.06,x:s.x,z:s.z+.3,y:1.7},{t:hit+.66,x:H.x,z:H.z,y:H.y||0,arc:1.1}];eng(hc,[A,T],0,hit+1);out.moved.add(hc);F.snd(hit+.66,"snap")}}
   if(opens){F.tracks.push({A:T,k:"open",L:[[0,0],[hit-.62,0],[hit+.05,1]]});out.land.set(T,hit-.6);F.snd(hit-.62,"snap");out.inside=T}
   out.busy.add(A);out.moved.add(c);const B=W.box(A);out.pts.push([s.x-.5,0,s.z],[s.x+.5,B.y1,s.z]);out.lead=Math.max(out.lead,1.15)}
  else if(v==="aim"){const T=who(b.a[0]);if(!T||!A.per)return false;const yw=Math.atan2(T.x-x,T.z-z);c.Y=[{t:0,v:A.yaw,d:0}];face(c,.35,cl(yw,A.yaw-2.4,A.yaw+2.4),.3);c.Q=[{t:0,v:"stand"},{t:.6,v:"point"}];F.props.push({id:b.a[1]||"remote",c,t0:.1,t1:1e9,aim:1});F.snd(hit-.25,"tick");F.snd(hit-.95,"tick");pose(c,hit+.12,"shocked");face(c,hit+.5,A.yaw,.3);pose(c,hit+1.1,st1(A));c.at=hit+.4;out.busy.add(A);out.moved.add(c)}
  else if(v==="as"){if(!A.per&&!A.ani)return false;if(!out.moved.has(c)){c.Q=[{t:0,v:b.a[0]}];const q=num2(b.a[1]);if(q){c.Y=[{t:0,v:Math.atan2(q[0],q[1]),d:0}];face(c,hit+.25,A.yaw,.25)}}else c.Q[0]={t:0,v:b.a[0]}}
  else if(v==="flop"){const S=A.sup;if(!S||!A.per)return false;const sb=W.box(S),fz=S.z+sb.hz+.75,sx=x,Pz=W.free(sx,fz,.45,[A,S])?fz:null;if(Pz==null)return false;const t1=hit-.04;
   c.P=[{t:0,x:sx,z:Pz,y:0},{t:t1-.62,x:sx,z:Pz,y:0},{t:t1,x,z,y,arc:.45}];c.Y=[{t:0,v:A.yaw,d:0}];c.Q=[{t:0,v:"hips"},{t:t1-.95,v:"stand"},{t:t1-.34,v:"sit"},{t:hit+.12,v:"shocked"},{t:hit+1.5,v:A.st0}];eng(c,[S].concat(S.riders||[]),0,hit+.5);out.busy.add(A);out.moved.add(c);out.pts.push([sx,3.2,Pz]);out.lead=Math.max(out.lead,.9);F.snd(t1,"boom")}
  else if(v==="leap"){const S=A.sup,q=num2(b.a[0])||[-6,1.4];if(!S||!A.ani)return false;let R=S;while(R.sup)R=R.sup;const rb=W.box(R),sd=Math.sign(q[0])||1,s={x:cl(x+q[0],-9.4,9.4),z:cl(z+q[1],-4,3.9)};let nr=null,pa=null;for(const [u,w] of[[rb.hx+1,.35],[rb.hx+.6,rb.hz+.4],[.5,rb.hz+1],[rb.hx+1.4,.7],[0,rb.hz+1.3]]){nr={x:cl(R.x+sd*u,-9,9),z:R.z+w};pa=W.path(s,nr,[A]);if(pa)break}if(!pa)return false;const t1=hit-.52,sp=cl(len(s,pa)/(t1-.15),2.5,7);
   c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:Math.atan2(-(pa[Math.min(1,pa.length-1)].z-s.z),pa[Math.min(1,pa.length-1)].x-s.x),d:0}];const te=walk(c,Math.max(.05,t1-len(s,pa)/sp-.1),pa,sp,"run");c.P.push({t:Math.max(te+.03,t1),x:nr.x,z:nr.z,y:0},{t:hit,x,z,y,arc:1.1});pose(c,te,"idle");face(c,hit+.5,A.yaw+PI/2,.3);pose(c,hit+.6,A.st0);eng(c,W.A.filter(B=>B!==A),0,hit+1);out.busy.add(A);out.moved.add(c);out.lead=Math.max(out.lead,.7);out.pts.push([nr.x,1.5,nr.z]);F.snd(t1,"pop")}
  else if(v==="glide"){const q=num2(b.a[0])||[-1,-.5];c.P=[{t:0,x:x+q[0],z,y:y+q[1]},{t:hit,x,z,y,lin:1}];c.slide=1;if(A.per)c.Q=[{t:0,v:"stand"},{t:hit+.02,v:"oops"},{t:hit+.7,v:A.st0}];eng(c,W.A.filter(B=>B!==A),0,hit+.4);out.busy.add(A);out.moved.add(c)}
  else if(v==="burst"){const S=who(b.a[0]);if(!S||S===A)return false;const sb=W.box(S),dx=x-S.x,dz=z-S.z,l=hyp(dx,dz)||1,e=Math.min(1,(Math.abs(dx)/l*sb.hx+Math.abs(dz)/l*sb.hz)/l);c.hid=(c.hid||[]).concat([[0,hit-.02]]);c.P=[{t:0,x:S.x+dx*e,z:S.z+dz*e,y:.35},{t:hit,x:S.x+dx*e,z:S.z+dz*e,y:.35},{t:hit+.62,x,z,y,arc:1.7},{t:hit+.92,x,z,y,arc:.35}];eng(c,[S].concat(S.riders||[]),0,hit+1);out.land.set(A,hit+.6);out.moved.add(c);out.pts.push([x,.8,z]);F.snd(hit+.62,"pop")}
  else if(v==="grow"){c.hid=(c.hid||[]).concat([[0,hit]]);c.swell=[hit,hit+1.5];if(A===W.focus)out.land.set(A,hit)}
  else if(v==="shed"){const M=who(b.a[0]),d=M&&F.cueOf(M);if(!d||d.P.length<2)return false;let bt=null,bd=1e9;for(let i=1;i<d.P.length;i++){const p=d.P[i-1],q=d.P[i];for(let k=0;k<=8;k++){const u=k/8,l=hyp(p.x+(q.x-p.x)*u-x,p.z+(q.z-p.z)*u-z);if(l<bd){bd=l;bt=p.t+(q.t-p.t)*u}}}if(bd>1.6)return false;c.hid=(c.hid||[]).concat([[0,bt+.12]]);eng(c,[M],0,bt+.6);out.land.set(A,Math.max(hit,bt+.3));F.snd(bt+.1,"pop")}
  else if(v==="steal"){const Y=who(b.a[0]),q=num2(b.a[1])||[7,1.4];if(!Y)return false;let RT=Y;while(RT.sup)RT=RT.sup;const yb=W.box(RT),sd=Math.sign(q[0])||1,s={x:cl(Y.x+q[0],-11.5,11.5),z:cl(Y.z+q[1],-4,3.9)},g=A.ani?yb.hx+.95:yb.hx+.6,nr=RT===Y?{x:Y.x+sd*g,z:Y.z+.1}:{x:RT.x+sd*(g+.12),z:RT.z+.35},ig=W.A.filter(B=>B.per||B.ani),pa=W.path({x:cl(s.x,-9.4,9.4),z:s.z},nr,ig);if(!pa)return false;
   const Q=[s].concat(pa),t1=hit-.32,yaw=(a,b)=>A.ani?Math.atan2(-(b.z-a.z),b.x-a.x):Math.atan2(b.x-a.x,b.z-a.z);c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:yaw(s,pa[Math.min(1,pa.length-1)]),d:0}];c.Q=[{t:0,v:"stand"}];
   const sp=cl(len(s,Q.slice(1))/(t1-.3),2.6,5.4);let te=walk(c,Math.max(.05,t1-len(s,Q.slice(1))/sp-.12),Q.slice(1),sp,sp>3.6?"run":"walk");face(c,te,Math.atan2(Y.x-nr.x,Y.z-nr.z),.2);pose(c,te,A.ani?"eat":"put");
   // off with it, the way it came in
   const out2=[...pa].reverse().slice(1).concat([{x:sd*12.2,z:s.z}]);const tl=walk(c,hit+.28,out2,6,"run");c.hid=(c.hid||[]).concat([[tl,1e9]]);F.props.push({id:b.a[2]||(Y.k==="shoe"?"shoe1":Y.k),c,t0:hit+.02,t1:tl,mouth:A.ani?1:0});out.land.set(Y,hit);eng(c,W.A.filter(B=>B!==A),0,1e9);out.busy.add(A);out.moved.add(c);A.ghost=1;out.lead=Math.max(out.lead,1.3);out.away=Math.max(out.away||0,tl);out.pts.push([nr.x+sd*.6,1.6,nr.z]);for(let t=.3;t<t1;t+=.3)F.snd(t,"tick")}
  else if(v==="enter"){const D=who(b.a[0]),q=num2(b.a[0]);if(!A.per&&!A.ani||A.sup||!D&&!q)return false;const n=out.ent=(out.ent||0)+1,t0=hit+.55+n*.75,home={x,z};let P0;
   if(D){const gt={x:D.x,z:D.z+1.15},pa=W.path(gt,home,[A,D]);if(!pa)return false;P0=[{x:D.x,z:D.z-1.3},gt].concat(pa.slice(1))}else{const s={x:x+q[0],z:cl(z+q[1],-4,3.9)},pa=W.path({x:cl(s.x,-9.4,9.4),z:s.z},home,[A]);if(!pa)return false;P0=[s].concat(pa)}
   const dir=Math.atan2(P0[1].x-P0[0].x,P0[1].z-P0[0].z);c.P=[{t:0,x:P0[0].x,z:P0[0].z,y:0}];c.Y=[{t:0,v:dir,d:0}];c.Q=[{t:0,v:"stand"}];const te=walk(c,t0,P0.slice(1),3.1,"walk"),f=W.focus;c.hid=(c.hid||[]).concat([[0,t0]]);
   face(c,te,Math.atan2(f.x-x,f.z-z),.28);pose(c,te+.12,"look");pose(c,te+.62,"shocked");face(c,te+1.3,A.ani?A.yaw+PI/2:A.yaw,.3);pose(c,te+1.6,st1(A));c.at=te;eng(c,D?[D]:[],0,te);out.busy.add(A);out.moved.add(c);out.came=Math.max(out.came||0,te);out.late=Math.max(out.late,te-hit-.4)}
  return true}}
return{split,hitAt,run}})();
if(typeof module!=="undefined")module.exports=CAUSE;
