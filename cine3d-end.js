"use strict";
/* ===== what comes of it (used by cine3d-film.js) =====
   payoff:   the very moment it comes right: the thing gathers itself, springs back into shape past where it belongs and settles; what was stuck
             bursts out of its hole and is a good step further on; what lay on its side lands on its feet with a thud…
   epilogue: the last picture is not everybody standing there cheering: the thing he mended does what it is for (the car drives off, the fridge is
             opened and breathes cold, the door opens, the cake is eaten, the lights come on), and everybody has something of his own to do.
   Every move is tried first with the bodies everybody really has then (CF.mkCheck); what does not fit is made smaller, or left out. */
const CEND=(()=>{
const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const size=(W,A)=>{const b=W.box(A);return Math.max(b.hx*2,b.hz*2,b.y1-b.y0,.4)},isV=A=>A.fam==="vehicle"&&!A.per&&!A.ani;
// (which way it is headed)
const head=a=>[Math.cos(a),-Math.sin(a)];
// how far it can go that way from t0 on, d seconds long: nobody and nothing is touched
function roll(X,A,t0,d,dist,dir,pad){const {F,W}=X,K=CF.K,c=F.cueOf(A),p=CF.posAt(c,t0),P0=c.P.slice(),h=head(CF.yawAt(c,t0));if((A.riders||[]).some(r=>{const q=F.cueOf(r);return q&&!q.off})&&!X.along)return 0;
 for(const s of dir?[dir]:[1,-1])for(const m of dist){const x=p.x+h[0]*m*s,z=p.z+h[1]*m*s;if(Math.abs(x)>11.5||z<-4.6||z>3.4)continue;c.P=P0.filter(k=>k.t<t0);K.holdP(c,t0);const e=(pad||0)*s,end={t:t0+d,x:x+h[0]*e,z:z+h[1]*e,y:p.y||0,ez:1};c.P.push(end);
  const CK=CF.mkCheck(F,W);let bad=false;for(let q=t0+.05;q<=t0+d+.7&&!bad;q+=.08)bad=!!CK.clash(c,q,CK.at(c,q),null,1);if(!bad){end.x=x;end.z=z;return s*m}}
 c.P=P0;return 0}
// whoever stands where it is going walks out of its way first; gives back when the way is clear (null: it does not get clear)
function makeWay(X,A,t0,m,o){const {F,W}=X,K=CF.K,b=W.box(A),c0=F.cueOf(A),p0=CF.posAt(c0,t0),h=o?o.h:head(CF.yawAt(c0,t0)),n=[-h[1],h[0]],LN=o?o.l:b.hx,bk=[],back=S=>{S.c.P=S.P;S.c.Y=S.Y;S.c.Q=S.Q;S.c.engs=S.E};let te=t0;
 for(const c of F.cues){const q=c.A;if(!q.per||q.sup&&!c.off||c.gone)continue;const p=CF.posAt(c,t0),al=(p.x-p0.x)*h[0]+(p.z-p0.z)*h[1],pp=(p.x-p0.x)*n[0]+(p.z-p0.z)*n[1],w=o?o.w:Math.min(b.hx,b.hz)+.85;if((p.y||0)>.1||al*Math.sign(m)<0||Math.abs(al)>Math.abs(m)+LN+.9||Math.abs(pp)>w)continue;
  const S={c,P:c.P.slice(),Y:c.Y.slice(),Q:c.Q.slice(),E:c.engs};bk.push(S);let ok=false;
  for(const sd of(pp>=0?[1,-1]:[-1,1]))for(const e of[.35,.8,1.3]){if(ok)break;for(const dl of[0,.7,-.7]){const x=p0.x+h[0]*(al+dl)+n[0]*sd*(w+e),z=p0.z+h[1]*(al+dl)+n[1]*sd*(w+e);if(Math.abs(x)>9.5||z>3.3||z<-4.2)continue;
    c.P=S.P.slice();c.Y=S.Y.slice();c.Q=S.Q.slice();K.pose(c,t0,"stand");const t1=K.walk(c,t0+.05,[{x,z}],2.7,"walk");/* (he may have a hand on it now: only once he is there must he be clear of it) */c.engs=(S.E||[]).concat([[t0-.1,t1-.15,[A]]]);const CK=CF.mkCheck(F,W);let bad=false;for(let u=t0+.1;u<t1+.3&&!bad;u+=.09)bad=!!CK.clash(c,u,CK.at(c,u),null,1);if(bad)continue;
    K.face(c,t1,Math.atan2(p0.x+h[0]*m-x,p0.z+h[1]*m-z)*.6,.3);te=Math.max(te,t1);ok=true;break}if(ok)break}
  if(!ok){bk.forEach(back);return null}}
 return{te,undo:()=>bk.forEach(back),n:bk.length}}
function payoff(X){const {F,W,f,tc,L}=X;
 // (all eyes on it)
 if(!f.per&&F.cueOf(f))(F.eye=F.eye||[]).push({t0:tc-.35,t1:tc+1.15,c:F.cueOf(f)});
 // (its old burst tyre, lying there: nobody needs that one any more)
 if(!X.fake&&isV(f)&&f.st0==="flat")W.A.forEach(A=>{const c=F.cueOf(A);if(A.k!=="tire"||A===f||A.sup||!c||c.gone||!/^(broken|flat|exploded)$/.test(A.st0)||c.P.length>1||(c.tf||[]).length)return;c.shr=[tc+.1,tc+.55];c.hid=(c.hid||[]).concat([[tc+.55,1e9]]);F.addFx("puff1",tc+.3,tc+1.5,{a:"world",p:[A.x,.4,A.z]},{col:0xf4f8ff,s:.8})});L.forEach((A,i)=>{const c=F.cueOf(A);if(!c||A.per||A.ani||c.gone)return;const st=A.st0,t=tc+(A===f?0:.14*i),slot=A.slot||A.sup&&A.sup.slot,load=(A.riders||[]).some(r=>{const q=F.cueOf(r);return q&&!(q.off&&q.offT<t)}),s=cl(2.2/size(W,A),.28,1)*(slot?.45:1)*(load?.35:1);
  if(W.FLAT.test(A.k)||/^(tent|escalator|elevator|dune|tree|palm)$/.test(A.k))return;
  F.wob=(F.wob||[]).concat([{A,t,t0:t-.24,t1:t+1.7,k:"pay",s,v:isV(A)?1:0}]);if(A!==f)return;
  const b=W.box(A),h=head(A.yaw||0),foot=[b.x,.12,b.z+b.hz*.7],top=[b.x,b.y1*.7,b.z+b.hz*.5];
  if(st==="stuck"&&isV(A)){const col=W.ctx.sand||0xd2b07a;F.snd(t-.35,"roar");for(const k of[-1,1]){F.addFx("debris",t-.02,t+1.5,{a:"world",p:[b.x-h[0]*b.hx*.7,.25,b.z+k*b.hz*.8]},{s:1.1,col});F.addFx("puff1",t,t+1.6,{a:"world",p:[b.x-h[0]*b.hx*.8*k,.2,b.z+b.hz*.7]},{col,s:1.3})}F.shk.push([t,.16,.4]);
   // (he pushed: it leaves him behind; he pulled: it comes, as far as there is room)
   if(!X.fake){const p=CF.posAt(X.hc,t),sg=(b.x-p.x)*h[0]+(b.z-p.z)*h[1]>=0?1:-1;X.moved=roll(X,A,t+.05,.75,[1.5,1.2,.9,.6,.35],/^(push|move|kick|lift)$/.test(X.op.k)?sg:0,.55)}}
  else if(st==="fallen"){F.addFx("dust",t+.32,t+1.3,{a:"world",p:foot},{col:0xd8d0c0,s:1});F.snd(t+.34,"boom");F.shk.push([t+.34,.1,.25])}
  else if(/^(off|jammed|frozen)$/.test(st)){F.addFx("spark1",t,t+.7,{a:"world",p:top},{s:.7});F.snd(t+.05,"ding")}
  else if(/^(burning|smoking|hot)$/.test(st)){F.addFx("puff1",t,t+1.8,{a:"world",p:top},{col:0xf4f8ff,s:1.3});F.snd(t,"whoosh")}
  else if(/^(broken|torn|exploded|flat|melted)$/.test(st)){for(let k=0;k<3;k++)F.addFx("sparkle",t+k*.12,t+k*.12+.9,{a:"world",p:[b.x+(k-1)*b.hx*.8,cl(b.y1*(.35+.25*k),.3,3.2),b.z+b.hz]},{s:.7});F.snd(t+.02,"pop")}})}
// out of the lift they come, one behind the other (he steps out of the doorway first)
function comeOut(X,T){const {F,W,f,hc}=X,K=CF.K,b=W.box(f),L=(f.riders||[]).filter(r=>r.per&&r.I).map(r=>F.cueOf(r)).filter(c=>c&&!c.off&&!c.gone);if(!L.length)return 0;const keep=c=>({c,P:c.P.slice(),Y:c.Y.slice(),Q:c.Q.slice(),E:c.engs,off:c.off,offT:c.offT}),put=S=>{S.c.P=S.P.slice();S.c.Y=S.Y.slice();S.c.Q=S.Q.slice();S.c.engs=S.E;S.c.off=S.off;S.c.offT=S.offT},clean=(c,a,e,no)=>{const CK=CF.mkCheck(F,W);for(let u=a;u<e;u+=.09)if(CK.clash(c,u,CK.at(c,u),no||null,1))return false;return true};
 const S0=[hc].concat(L).map(keep);let t=T+.1;const h=CF.posAt(hc,T),fr=b.z+b.hz,
  // (whoever stands right before the door makes way for them: he himself, the man he sent for, a boss with his hands on his hips)
  way=makeWay(X,f,T,2.4,{h:[0,1],w:b.hx+.35,l:b.hz});if(way){if(way.n)t=Math.max(t,way.te-.35);if(hc.P[hc.P.length-1].t>T)K.pose(hc,hc.P[hc.P.length-1].t+.1,"clap")}
 else if(Math.abs(h.x-b.x)<b.hx+.7&&h.z<fr+3){let ok=false;for(const sd of h.x>b.x?[1,-1]:[-1,1]){for(const e of[1.2,1.7,2.3]){for(const dz of[0,.5,1.1]){put(S0[0]);const x=b.x+sd*(b.hx+e),z=Math.max(h.z,fr+.9)+dz;if(Math.abs(x)>9||z>3.3)continue;K.pose(hc,t,"stand");const t1=K.walk(hc,t,[{x,z}],2.6,"walk");K.face(hc,t1,-sd*.75,.3);if(clean(hc,t+.1,t1+.4)){K.pose(hc,t1+.1,"clap");t=t1-.2;ok=true;break}}if(ok)break}if(ok)break}if(!ok){put(S0[0]);return 0}}
 // (one after the other, and where the first one stops leaves room for the next: of the places he could go to, the one that lets most of them out)
 L.sort((p,q)=>CF.posAt(q,t).z-CF.posAt(p,t).z);const S9=L.map(c=>S0.find(s=>s.c===c)),out=[];
 const go=(i,t0)=>{if(i>=L.length)return{n:0,te:t0};const c=L[i],S=S9[i],p=CF.posAt(c,t);let best=null,k=0;for(const joy of/* (arms in the air if there is room for them) */["cheer","clap"])for(const[dx,dz]of i%2?[[1.3,1.5],[1.6,1.8],[1.1,2.2],[.75,1.5],[1.1,1.9],[.6,1.15],[.9,2.9],[.3,2.5],[-.75,1.6],[0,2.4]]:[[-1.2,1.8],[-1.5,1.5],[-.9,2.1],[-.7,1.7],[-.4,2.9],[-.6,1.3],[.6,1.6],[0,2.4],[0,1.4]]){if(best&&best.n===L.length-i)break;if(k>(joy==="clap"?5:2))break;
   put(S);const x=b.x+dx,z=fr+dz,a=t+.1+i*.75,m=a+Math.max(.35,(fr+.75-p.z)/2),e=m+hyp(x-b.x,z-fr-.75)/2;if(z>3.4)continue;K.pose(c,a-.25,"stand");K.face(c,a-.3,0,.3);K.holdP(c,a);c.P.push({t:a+.3,x:b.x+(p.x-b.x)*.3,z:p.z+.1,y:p.y||0},{t:m,x:b.x+dx*.3,z:fr+.75,y:0},{t:e,x,z,y:0,ez:1});c.off=1;c.offT=m-.1;c.engs=(S.E||[]).concat([[0,m+.35,[f].concat(L.map(q=>q.A))]]);K.pose(c,a+.05,"walk");K.pose(c,e,joy);if(!clean(c,m+.1,e+.8))continue;
   k++;const st=keep(c),r=go(i+1,Math.max(t0,e));if(!best||r.n+1>best.n)best={n:r.n+1,te:r.te,s:[st].concat(r.s||[])}}
  put(S);if(!best){const r=go(i+1,t0);return r.n?r:{n:0,te:t0}}best.s.forEach(put);return best};
 const R=go(0,t);if(!R.n){S0.forEach(put);if(way)way.undo();return 0}X.freed=new Set(R.s.map(q=>q.c.A));return R.te}
/* ---- the last picture ---- */
const DRINK=/^(dallah|teapot|kettle|coffee|pot|finjan|cup)$/,FOOD=/^(cake|rice_tray|sweets|burger|pizza|pan|egg|bread|plate|onion|food|watermelon|dates)$/,NOTES=/^(dj_booth|speaker|mic|oud|drum|tv|piano)$/;
function epilogue(X){const {F,W,f,hc,ppl,t0:T,win}=X,K=CF.K,c=F.cueOf(f),b=W.box(f),mid=[b.x,cl((b.y0+b.y1)/2,.5,2.6),b.z],top=[b.x,Math.min(b.y1+.7,4.2),b.z];let more=0,theirs=null,his=null,his0=0;if(!win||!c||c.gone||F.left===f||(c.hid||[]).some(h=>h[1]>T))return 0;
 const say=(s,at,col)=>F.pop(T+.35,s,at||{a:"world",p:top},col||"#ffe14d");
 if(isV(f)){// off it goes, and they wave after it
  // (forward if there is any room there, once whoever stands in front of it has walked out of its way; else back)
  let m=0,T1=T+.45;for(const d of[4.6,3.2]){const w=makeWay(X,f,T+.1,d);if(!w)continue;const t1=Math.max(T+.45,w.te-.15);m=roll(X,f,t1,1.9,[d,d*.75],1);if(m){T1=t1;break}w.undo()}
  if(!m)m=roll(X,f,T1,1.9,[4.2,3.3,2.5,1.8]);if(m){const T=T1-.45;const h=head(CF.yawAt(c,T));if(/^(cart|trolley|wheelchair|bike|scooter)$/.test(f.k)){F.snd(T+.1,"ding");F.snd(T+.42,"ding")}else{F.snd(T+.1,"horn");F.snd(T+.42,"horn");F.snd(T+.5,"roar")}say(/^(cart|trolley|wheelchair|bike|scooter)$/.test(f.k)?"ترن ترن!":"بيب بيب!");for(let k=0;k<4;k++)F.addFx("puff1",T+.5+k*.2,T+1.7+k*.2,{a:"world",p:[b.x-h[0]*(b.hx-k*m*.12)*Math.sign(m),.25,b.z-h[1]*b.hx*Math.sign(m)]},{col:W.ctx.dust||W.ctx.sand||0xcfc4b0,s:.75});more=.7+T1-X.t0-.45;X.go=T1;(F.eye=F.eye||[]).push({t0:T1-.3,t1:T1+3,c,who:ppl});theirs="wave";his="wave"}}
 else if(!f.per&&!f.ani){const k=f.k,open=f.I.R&&f.I.R.open,cur=K.stepAt?0:0;
  // (the food was taken somewhere cold and nobody laid a hand on the fridge: that one is as dead as it was, and it is the food that is cold)
  const fd=k==="fridge"&&!(X.ops||[]).some(o=>[o.tgt,o.tgt2,o.a,o.b].includes(f)||/^(repair|call|magic|swap|build)$/.test(o.k))&&W.A.find(A=>A.k==="food"&&!A.per&&F.cueOf(A)&&!F.cueOf(A).gone);
  if(fd){const p=CF.posAt(F.cueOf(fd),T+.3);for(let i=0;i<3;i++)F.addFx("puff1",T+.3+i*.4,T+2.1+i*.4,{a:"world",p:[p.x+(i-1)*.25,(p.y||0)+.6,p.z+.2]},{col:0xdff4ff,s:.8});F.snd(T+.3,"pop");say("بااارد!",{a:"world",p:[p.x,(p.y||0)+1.5,p.z]},"#7ff0ff");theirs="clap";more=.4}
  else if(k==="fridge"){K.state(c,T+.3,"open",.6);F.snd(T+.3,"pop");F.addFx("puff1",T+.55,T+2.4,{a:"world",p:[b.x,1,b.z+b.hz+.3]},{col:0xdff4ff,s:1.2});F.addFx("puff1",T+.95,T+2.9,{a:"world",p:[b.x+.3,.4,b.z+b.hz+.5]},{col:0xeaf8ff,s:1});say("بااارد!",null,"#7ff0ff");more=.5}
  else if(k==="elevator"&&(his0=comeOut(X,T))){if(open)K.state(c,T-.1,"open",.3);F.snd(T+.1,"ding");F.pop(his0-.5,"طلعنا!",{a:"world",p:[b.x,b.y1+.4,b.z+b.hz]},"#ffe14d");(F.eye=F.eye||[]).push({t0:T,t1:his0+.6,p:[b.x,1.3,b.z+b.hz]});more=Math.max(.4,his0-T-1.6);theirs="clap";his="-"}
  else if(/^(door|elevator)$/.test(k)&&open){K.state(c,T+.3,"open",.7);F.snd(T+.3,k==="door"?"whoosh":"ding");say(k==="door"?"تفضّلوا!":"طلعنا!");more=.5}
  else if(/^(ac|fan)$/.test(k)){for(let i=0;i<3;i++)F.addFx("puff1",T+.3+i*.45,T+2+i*.45,{a:"world",p:[b.x+(i-1)*.6,Math.max(1.2,b.y0-.3),b.z+b.hz+.5]},{col:0xdff4ff,s:.8});F.snd(T+.3,"whoosh");say("يا سلااام!",{a:"head",c:hc,dy:.9},"#7ff0ff");more=.4}
  else if(NOTES.test(k)){F.addFx("notes",T+.2,T+5,{a:"world",p:top},{s:1.3});F.snd(T+.3,"drum");theirs="dance";his="dance";more=.6}
  else if(/^(chandelier|lamp|lamp_post|lantern|bulb|candle|traffic_light|screen|monitor|laptop|atm|cashier|printer|camera|fuse_box)$/.test(k)){F.addFx("burst",T+.25,T+1,{a:"world",p:mid},{col:0xffe14d,s:.7});F.addFx("sparkle",T+.3,T+1.6,{a:"world",p:mid},{s:.9});F.snd(T+.25,/^(atm|cashier)$/.test(k)?"cash":"ding");theirs="clap";more=.2}
  else if(FOOD.test(k)&&!/^(broken|dirty)$/.test(f.st0)){F.addFx("sparkle",T+.2,T+1.4,{a:"world",p:top},{s:.8});theirs="eat";say("يمممي!");more=.6}
  else if(DRINK.test(k)){F.addFx("steam",T+.1,T+5,{a:"world",p:[b.x,b.y1+.1,b.z]},{s:.9});F.snd(T+.3,"water");say("سمّ يا ضيف!");theirs="clap";more=.4}
  else if(/^(bike|scooter|cart|wheelchair|trolley)$/.test(k)&&roll(X,f,T+.4,1.4,[2.4,1.6,1])){F.snd(T+.2,"ding");say("ترن ترن!");theirs="wave";more=.4}
  else{// (whatever it is: it is good as new, and shows it)
   if(!f.slot&&!f.aloft&&size(W,f)<3){F.wob=(F.wob||[]).concat([{A:f,t:T+.5,t0:T+.26,t1:T+2,k:"pay",s:.6}]);F.snd(T+.5,"pop");F.addFx("sparkle",T+.4,T+1.6,{a:"world",p:mid},{s:1})}theirs="clap"}}
 else theirs="dance";
 // everybody does something of his own, each a moment after the other
 const free=(q,t,v)=>{/* (nobody flings his arms about with somebody at his elbow) */if(/^dance/.test(v)){const p=CF.posAt(q,t);if(F.cues.some(c=>c!==q&&c.A.per&&!c.gone&&(p=>Math.hypot(p.x,p.z)<1.55)((a=>({x:a.x-p.x,z:a.z-p.z}))(CF.posAt(c,t)))))return false}const Q0=q.Q.slice();K.pose(q,t,v);const CK=CF.mkCheck(F,W);for(let u=t+.05;u<t+2.2;u+=.12)if(CK.clash(q,u,CK.at(q,u),null,1)){q.Q=Q0;return false}return true};
 // (three men or more, and nothing else to do: the ardah, side by side and all together, he with them)
 const men=ppl.filter(A=>CF.folk(A)==="man"&&!A.sup&&!A.help),ardah=men.length>1&&his==null&&(X.h0>>>4)%3===0&&!/eat/.test(theirs||"");if(ardah){his="ardah";F.addFx("notes",T+.7,T+4.5,{a:"head",c:hc},{s:.9});for(const q of[.7,1.55,2.4,3.25])F.snd(T+q,"drum");more=Math.max(more,.8)}
 // (or everybody into the picture: he holds the phone out, they put on a face for it, and click)
 const snap=!ardah&&his==null&&!/eat|wave/.test(theirs||"")&&ppl.length>0&&(X.h0>>>4)%3===1&&(!hc.off||CF.posAt(hc,T).y<.06);let shot=0;
 const alt=["clap","wave","cheer","dance"];ppl.concat(f.per?[f]:[]).forEach((A,i)=>{const q=F.cueOf(A);if(!q||X.freed&&X.freed.has(A)/* (just out of there: he walks, and then he cheers) */||A.sup&&!q.off||q.gone||W.LYING.test((CF.stepAt(q.Q,T)||{}).v)||/^(sit|sitf|ride)/.test((CF.stepAt(q.Q,T)||{}).v||""))return;const t=T+.35+i*.22+(X.go?X.go-T-.3:0);
  // (no backs in the last picture: round to where we see his face, still half turned to what he is looking at)
  {const y=CF.yawAt(q,t),y1=Math.atan2(Math.sin(y),Math.cos(y));if(Math.abs(y1)>1.25){const Y0=q.Y.slice(),to=Math.sign(y1)*.95;K.face(q,t-.25,K.angL(y,to,1),.4);const CK=CF.mkCheck(F,W);for(let u=t-.2;u<t+.5;u+=.1)if(CK.clash(q,u,CK.at(q,u),null,1)){q.Y=Y0;break}}}
  for(const v of[ardah&&CF.folk(A)==="man"?"ardah":null,snap?["thumb","wave","heart"][(i+X.h0)%3]:null,i%2&&theirs!=="eat"?null:theirs==="clap"||theirs==="dance"&&i%3===2?CF.moodOf(1,A,X.h0+i*2):theirs,theirs==="dance"&&i%2===0?"dance2":null,CF.moodOf(1,A,X.h0+i*3),alt[(i+X.h0)%4],"clap"])if(v&&free(q,t,v))return});
 if(!hc.off||CF.posAt(hc,T).y<.06){const now=(CF.stepAt(hc.Q,T)||{}).v;if(/^(cheer|stand|clap|yes|ardah)$/.test(now))if(his!=="-")for(const v of[snap?"selfie":null,his,["dance","khashm","ardah","thumb","dance2","heart"][(X.h0>>>5)%6],"dance","dance2","clap"])if(v&&free(hc,T+.75,v)){if(v==="selfie")shot=T+2.5;break}}
 if(shot){const p=CF.posAt(hc,shot),y=CF.yawAt(hc,shot),k=hc.A.I.h/2.6,at=[p.x+Math.sin(y)*k-Math.cos(y)*.25,(p.y||0)+hc.A.I.h*.95,p.z+Math.cos(y)*k+Math.sin(y)*.25];
  (F.eye=F.eye||[]).push({t0:T+1.2,t1:shot+.9,p:at,who:ppl.concat([hc.A])});F.pop(T+1.25,"قولوا: تشييييز!",{a:"head",c:hc,dy:.95},"#ffe14d");F.flash.push([shot,.42]);F.addFx("flare",shot-.05,shot+.7,{a:"world",p:at},{s:.6});F.snd(shot,"snap");more=Math.max(more,1)}
 return more}
/* ---- what is given to somebody is used by them: the cat gets its fish and eats it up, there and then ----
   A: the beast, t: from when; it + ik: something out of the bag (it is laid down before its mouth), or food: a thing of the set that is there already.
   Gives back when it has finished, or 0 (it cannot get at it) */
const EATS=/fish|bone|meat|bread|carrot|apple|date|cake|milk|water|cheese|chicken|egg|corn|lettuce|banana|watermelon|rice|burger|sweet|grass|hay|food|roast|sandwich|tomato|cucumber|orange|سمك|عظم|لحم|خبز|جزر|تفاح|تمر|حليب|موي|ماء|جبن|دجاج|بيض|برسيم|علف|اكل|أكل|طعام|موز|بطيخ|رز/;
const YUM={cat:["مياااو!","قرررر…"],dog:["هو هو!","هم هم!"],sheep:["مااااع!","هم هم!"],goat:["مااااع!","هم هم!"]};
function feed(X){const {F,W,A,t,hero}=X,K=CF.K,c=F.cueOf(A);if(!c||A.sup&&!c.off||c.gone)return 0;const p=CF.posAt(c,t);if((p.y||0)>.12)return 0;
 const SL=W.stateSl(A,"eat"),R=Math.max(...SL.filter(q=>q&&q.y0<.7).map(q=>q.x1))-.04,Y0=c.Y.slice(),P0=c.P.slice(),Q0=c.Q.slice(),back=()=>{c.Y=Y0.slice();c.P=P0.slice();c.Q=Q0.slice()},h=hero||{x:p.x+1,z:p.z},ah=Math.atan2(h.x-p.x,h.z-p.z);
 const okay=(a,b)=>{const CK=CF.mkCheck(F,W);for(let u=a;u<b;u+=.09){const k=CK.clash(c,u,CK.at(c,u),null,1);if(k)return false}return true},E0=c.engs;let at=null,t1=t;
 if(X.food){const fc=F.cueOf(X.food),f=CF.posAt(fc,t),b=W.box(X.food),r=R+Math.max(0,Math.min(b.hx,b.hz)-.12);c.engs=(E0||[]).concat([[t-.1,1e9,[X.food]]]);const C=[];for(let i=0;i<16;i++){const a=i*Math.PI/8,x=f.x-Math.sin(a)*r,z=f.z-Math.cos(a)*r;if(z>3.4||z<-4.5||Math.abs(x)>9)continue;C.push([hyp(x-p.x,z-p.z)+Math.abs(Math.cos(a))*.9,a,x,z])}C.sort((q,w)=>q[0]-w[0]);
  for(const[,a,x,z]of C){back();const d=hyp(x-p.x,z-p.z);let u=t;if(d>.12){K.face(c,u,Math.atan2(x-p.x,z-p.z),.3);K.holdP(c,u+.2);c.Q.push({t:u+.15,v:"walk"});u+=.2+d/1.7;c.P.push({t:u,x,z,y:0})}K.face(c,u-.1,a,.35);K.pose(c,u+.15,"eat");if(!okay(t,u+2.4))continue;at=[f.x,b.y0,f.z];t1=u+.25;break}
  if(!at){back();c.engs=E0;return 0}}
 else{const no=(x,z)=>W.A.some(B=>B!==A&&!W.FLAT.test(B.k)&&W.slabs(B).some(q=>q&&q.y0<.4&&q.y1>.05&&W.cdist(q,x,z)<.2));for(const e of[.6,-.6,.95,-.95,.3,-.3,0,1.4,-1.4,2,-2,Math.PI]){const a=ah+e,x=p.x+Math.sin(a)*R,z=p.z+Math.cos(a)*R;if(z>3.4||no(x,z))continue;back();K.pose(c,t,"idle");K.face(c,t+.1,a,.4);K.pose(c,t+.55,"eat");if(!okay(t+.1,t+2.6))continue;at=[x,0,z];break}
  if(!at){back();return 0}X.ik(X.it.id,t,{m:"at",p:at,d:.34,h:.3});t1=t+.6;F.snd(t+.34,"pop")}
 // four bites and it is gone
 const n=4,te=t1+n*.55,L=YUM[A.k]||["هم هم!","يمي يمي!"];for(let i=1;i<=n;i++){const u=t1+(i-.4)*.55,k=1-i/n*.85;F.addFx("debris",u,u+.5,{a:"world",p:[at[0],at[1]+.12,at[2]]},{s:.22,col:0xe8c078});F.snd(u,i%2?"snap":"pop");
  if(X.food){const fc=F.cueOf(X.food),b=W.box(X.food);const l=fc.tf&&fc.tf.length?fc.tf[fc.tf.length-1]:CF.TF0;(fc.tf=fc.tf||[]).push({t:u,d:.12,s:[k,k,k],rx:l.rx||0,rz:l.rz||0,y:l.y||0,ez:null})}else X.ik(X.it.id,u,i<n?{m:"at",p:at,d:.1,h:0,s:k}:{m:"poof"})}
 if(X.food){const fc=F.cueOf(X.food);fc.hid=(fc.hid||[]).concat([[te-.02,1e9]])}
 F.pop(t1+.2,L[1],{a:"head",c,dy:.7},"#ffe14d");F.addFx("hearts",te+.1,te+1.4,{a:"head",c},{s:.7});F.pop(te+.15,L[0],{a:"head",c,dy:.8},"#ff8ad8");K.pose(c,te+.1,"happy");if(!okay(te+.1,te+1.2)){c.Q.pop();K.pose(c,te+.1,"idle")}return te+.5}
/* ---- what was chased away is gone: the fox that got a fright runs for it, the ants he swept up file off ----
   (not whoever is wanted back: a falcon, a sheep; and not one he calmed down) */
const SHOO=/^(scare|expel|sweep|hit|kick|smash|chase|spray|shoot|tidy|wash|burn)$/,KEPT=/^(falcon|sheep|camel|parrot|chicken)$/;
function flee(X){const {F,W,ops,tc,hc}=X,K=CF.K;W.A.filter(A=>A.ani&&!A.ext&&!A.help&&!KEPT.test(A.k)&&(A.k==="ants"||/^(run|angry|scared|panic)$/.test(A.st0))&&ops.some(o=>(SHOO.test(o.k)||o.flee)&&(o.tgt===A||o.a===A))).forEach((A,i)=>{const c=F.cueOf(A);if(!c||c.gone||A.sup&&!c.off)return;const t=tc+.3+i*.2,p=CF.posAt(c,t);if((p.y||0)>.15)return;
 const P0=c.P.slice(),Q0=c.Q.slice(),Y0=c.Y.slice(),h=CF.posAt(hc,t),away=p.x>=h.x?1:-1,ant=A.k==="ants";
 for(const s of[away,-away])for(const z of[p.z,2.8,3.4,-1.6]){c.P=P0.slice();c.Q=Q0.filter(q=>q.t<t-.2);c.Y=Y0.slice();const e={x:s*(ant?11.6:10.9),z};let te;
  if(ant){if(z!==p.z)continue;K.holdP(c,t);te=t+Math.abs(e.x-p.x)/2.3;c.P.push({t:te,x:e.x,z:e.z,y:p.y||0});K.pose(c,t,"scared")}
  else{const pts=W.path({x:p.x,z:p.z},e,[A]);if(!pts)continue;K.pose(c,t-.15,"scared");te=K.walk(c,t+.15,pts,4.6,"run")}
  let bad=0;if(!ant){const CK=CF.mkCheck(F,W);for(let u=t+.1;u<te-.1;u+=.09)if(CK.clash(c,u,CK.at(c,u),null,1))bad++}
  if(bad>1)continue;c.hid=(c.hid||[]).concat([[te,1e9]]);c.fled=te;F.addFx("dust",t+.1,te,ant?{a:"at",c,p:[0,.1,0]}:{a:"feet",c},{s:ant?.5:.9});F.snd(t,"whoosh");if(!ant&&typeof CH!=="undefined"&&CH.CRY)F.pop(t+.1,CH.CRY[A.k]||"",{a:A.I.R.head?"head":"top",c,dy:.7});return}
 c.P=P0;c.Q=Q0;c.Y=Y0})}
return{payoff,epilogue,feed,flee,EATS,makeWay}})();
