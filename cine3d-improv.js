"use strict";
/* ===== IMP: a deed nobody has animated before =====
   Every verb used to need its own pose, written by hand; what had none was acted as «he touches it». Here a move is a small score instead, and
   anybody can write one: the library below (massage, karate, ironing, a somersault…), the server's director for a word the game has never met,
   and, with no server at hand, the game itself out of the sound of the word and what he has in his hand.

   A score:  {m: where he stands (touch|near|face|self), u: how long it lasts, l: seconds in one round, k: "frame / frame / …", f: his face,
              h: what the thing does at every beat, c: effects while it lasts, b: effects at every beat, s: its sound, r: what somebody it is done to
              makes of it, p: 1 (it is done to a person), w: [words that pop up]}
   A frame:  "L=<place> R=<place> B=<both> body words … !"   (!: here it lands: the beat)
     places on the thing (hands really go there, cine3d-reach.js): on onL onR onU onD, and off offL offR offU offD: a hand's breadth away from it
     places on himself and in the air: see PL
     body words: crouch squat kneel lean bow back twistl twistr tiltl tiltr nod chin lookl lookr jump flip turn lunge wide knee kick stepl stepr
   Everything is a pure function of the time since he began. */
const IMP=(()=>{
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,ez=u=>{u=cl(u,0,1);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u;
/* where a hand can be: [out, forward, inward, forearm, wrist, elbow, hand] */
const PL={down:[.13,.04,0,0,0,.2,"r"],low:[.12,.62,.08,0,0,.16,"o"],fwd:[.08,1.45,0,0,0,.16,"o"],high:[.12,2.15,0,0,0,.24,"o"],up:[.28,2.85,0,0,0,.18,"o"],wide:[1.42,.12,0,0,0,.12,"o"],upout:[.78,2.5,0,0,0,.22,"o"],
 across:[-.42,1.3,.4,0,0,.35,"o"],out:[.85,1.15,0,0,0,.3,"o"],back:[.32,-.62,0,0,0,.5,"f"],pull:[.24,-.4,0,0,0,1.75,"f"],guard:[.12,1.0,.55,0,0,2.05,"f"],fist:[.06,1.5,.05,0,0,.12,"f"],fistup:[.5,2.3,.3,0,0,.6,"f"],
 chest:[.12,.72,1.02,0,0,1.78,"o"],cross:[-.3,.84,1.24,0,0,1.34,"f"],hip:[.77,-.25,1.04,0,0,1.83,"f"],belly:[.17,.34,1.03,0,0,1.69,"o"],mouth:[.03,1.63,.9,0,0,1.66,"o"],ear:[.63,2.19,.66,0,0,2.04,"o"],brow:[.3,2.43,.98,0,0,1.23,"o"],
 eye:[-.03,1.77,.61,0,0,1.54,"o"],cheek:[.38,1.79,.62,0,0,1.97,"o"],head:[.68,2.47,.9,0,0,1.81,"o"],palm:[.01,.93,.71,1.35,0,1.83,"o"],plate:[-.05,.66,.8,.6,0,1.72,"o"],pad:[.02,.59,.72,0,0,1.71,"f"],stir:[-.06,.79,.81,0,0,1.31,"f"],
 bowl:[.02,.58,.72,.6,0,1.42,"o"],lap:[.15,.14,.69,0,0,1.5,"o"],knee:[.37,-.07,.43,0,0,1.45,"o"],point:[.05,1.5,0,0,0,.08,"p"],finger:[.3,1.15,.35,0,0,1.55,"p"],type:[.06,.72,.42,0,0,1.25,"o"],wing:[1.15,.3,0,0,0,.9,"o"]};
/* on the thing: to his left, up, away from it */
const ON={on:[0,0,0],onl:[.24,0,0],onr:[-.24,0,0],onu:[0,.26,0],ond:[0,-.24,0],off:[0,.08,.42],offl:[.34,.06,.3],offr:[-.34,.06,.3],offu:[0,.42,.3],offd:[0,-.24,.34],hold:[-.2,.5,.5]};
/* feet: [left out, left forward, right out, right forward, hips, left up, right up, left heel, right heel] */
const FT={stand:[.21,.06,.21,-.05,-.03,0,0,0,0],crouch:[.26,.12,.26,-.1,-.24,0,0,0,.14],squat:[.36,.08,.36,-.04,-.44,0,0,0,0],lunge:[.22,.42,.2,-.38,-.24,0,0,0,.42],wide:[.42,.02,.42,-.02,-.1,0,0,0,0],kneel:[.24,.3,.23,-.36,-.64,0,.03,0,.75],knee:[.12,-.02,.2,.3,-.02,0,.6,0,.25],kick:[.13,-.03,.16,.92,-.03,0,.82,0,-.25]};
/* sp0 sp1 sp2 hd0 hd1 hd2 px air turn flip */
const BD={lean:[.34,0,0,-.1],bow:[.92,0,0,-.05],back:[-.24,0,0,-.16],twistl:[0,.5,0],twistr:[0,-.5,0],tiltl:[0,0,.2,0,0,.1],tiltr:[0,0,-.2,0,0,-.1],nod:[0,0,0,.36],chin:[-.05,0,0,-.36],lookl:[0,0,0,0,.6],lookr:[0,0,0,0,-.6],stepl:[0,0,0,0,0,0,.2],stepr:[0,0,0,0,0,0,-.2],jump:[0,0,0,0,0,0,0,.55],hop:[0,0,0,0,0,0,0,.24],turn:[0,0,0,0,0,0,0,0,1],flip:[0,0,0,0,0,0,0,.7,0,1]};
const FACE={focus:["h","n","angry"],happy:["o","grin","up"],angry:["o","frown","angry"],sad:["o","sad","up"],wow:["w","o","up"],calm:["c","smile","n"],strain:["c","frown","angry"],sly:["h","smile","up"],talk:["o","talk","up"],proud:["c","grin","up"]};
const HITS=/^(shake|hop|spin|tilt|squash|stretch|swell|nudge)$/,FXC=/^(steam|smoke|fire|water|bubbles|foam|sparks|electric|stars|hearts|confetti|dust|sand|leaves|notes|sparkle|whirl|smell|breath|sweat|bills|zzz|tears|juggle)$/,FXB=/^(puff1|wave1|spark1|debris|burst|ring|splash1|zap1|shock|flare|sparkle)$/;
/* ---------- a score, read ---------- */
const PLK=Object.keys(PL).concat(Object.keys(ON)).filter(k=>k!=="hold"),place=s=>{s=String(s||"").toLowerCase().replace(/[^a-z]/g,"");return PL[s]||ON[s]?s:null};
function parse(k){return String(k||"").split("/").slice(0,8).map(fr=>{const F={L:null,R:null,b:[],hit:0,w:1};fr.trim().split(/\s+/).forEach(q=>{if(q==="!"){F.hit=1;return}const m=/^([LRB])=(\w+)$/.exec(q);if(m){const p=place(m[2]);if(p){if(m[1]!=="R")F.L=p;if(m[1]!=="L")F.R=p}return}const n=/^x([\d.]+)$/.exec(q);if(n){F.w=cl(+n[1],.3,4);return}q=q.toLowerCase();if(BD[q]||FT[q])F.b.push(q)});return F})}
/* all the numbers of a frame, so that two of them can be mixed: arms 12, body 10, feet 9 */
function vec(F,prev){const a=F.L&&PL[F.L]||PL.low,b=F.R&&PL[F.R]||PL.low,v=[...a.slice(0,6),...b.slice(0,6)],B=[0,0,0,0,0,0,0,0,0,0];let ft=FT.stand;F.b.forEach(q=>{if(FT[q])ft=FT[q];if(BD[q])BD[q].forEach((x,i)=>{B[i]+=x})});return v.concat(B,ft)}
const REG=new Map();
/* registers a score as something that can be acted: the verb gets its place among the others (VB), its pose, its effects. → its name */
function reg(S,name){const Z=clean(S);if(!Z)return null;const id=name||"im"+hash(JSON.stringify([Z.m,Z.u,Z.l,Z.k,Z.h,Z.c,Z.b,Z.f,Z.r,Z.w,Z.p]));if(REG.has(id)&&!name)return id;
 const F=parse(Z.k);if(!F.length)return null;let L=null,R=null;for(let r=0;r<2;r++)F.forEach(f=>{if(f.L)L=f.L;else f.L=L;if(f.R)R=f.R;else f.R=R});F.forEach(f=>{f.L=f.L||"down";f.R=f.R||"down"});
 const tot=F.reduce((s,f)=>s+f.w,0);let q=0;F.forEach(f=>{f.t=q/tot;q+=f.w;f.v=vec(f)});
 const M={id,S:Z,F,l:Z.l,beats:F.filter(f=>f.hit).map(f=>f.t*Z.l),hands:F.some(f=>ON[f.L]||ON[f.R]),pose:"im_"+id};if(!M.beats.length)M.beats=[Z.l*.5];REG.set(id,M);
 PPL.POSE[M.pose]=(P,t,R)=>act(M,P,R&&R._qt!=null&&!PPL.meas?t-R._qt:t,R);PPL.POSE[M.pose].rel=1;PPL.POSE[M.pose+"_n"]=(P,t,R)=>act(M,P,R&&R._qt!=null&&!PPL.meas?t-R._qt:t,R,1);PPL.POSE[M.pose+"_n"].rel=1;if(CW.STROKE)CW.STROKE[M.pose]=CW.STROKE[M.pose+"_n"]=Z.l;
 const m=Z.m;CF.VB[id]={m,p:M.pose,h:Z.i===0?0:"R",d:m==="touch"?.28:m==="near"?1.05:m==="face"?1.25:1.4,u:Z.u,f:"k",x:"im",mv:M};CF.FX2.im=fx;
 return id}
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36).replace(/\d/g,d=>"qwrtypsdfg"[d])};
/* (a score may come over the wire: only what is known gets through) */
function clean(o){if(!o||typeof o!=="object")return null;const s=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,n):"",m=/^(touch|near|face|self)$/.test(o.m)?o.m:"touch",k=Array.isArray(o.k)?o.k.map(f=>typeof f==="string"?f:"").join("/"):s(o.k,600),l=cl(+o.l||1,.3,4);
 if(!parse(k).some(f=>f.L||f.R||f.b.length))return null;const Z={m,u:cl(+o.u||2.6,1.2,5),l,k,f:FACE[o.f]?o.f:"focus"};if(HITS.test(o.h||""))Z.h=o.h;if(FXC.test(o.c||""))Z.c=o.c;if(FXB.test(o.b||""))Z.b=o.b;if(/^(me|hand|head|it)$/.test(o.at||""))Z.at=o.at;if(/^[a-z]{2,8}$/.test(o.s||""))Z.s=o.s;if(/^[a-z]{2,9}$/.test(o.r||""))Z.r=o.r;if(o.p)Z.p=1;if(o.a==="head")Z.a="head";if(o.i===0)Z.i=0;
 if(/^#?[0-9a-f]{6}$/i.test(o.col||""))Z.col=o.col;const w=(Array.isArray(o.w)?o.w:String(o.w||"").split("|")).map(x=>s(x,26)).filter(Boolean).slice(0,4);if(w.length)Z.w=w;if(o.say)Z.say=s(o.say,50);return Z}
/* which two frames he is between u seconds after he began, and how far */
function between(M,u){const F=M.F,n=F.length;let q=(u/M.l)%1;if(q<0)q+=1;let i=n-1;while(i>0&&F[i].t>q)i--;const a=F[i],b=F[(i+1)%n],e=i+1<n?F[i+1].t:1,k=(q-a.t)/Math.max(1e-6,e-a.t);/* (into the beat fast, out of it slow) */return{a,b,i,k:b.hit?Math.pow(cl(k,0,1),1.7):ez(k),raw:k}}
/* ---------- his body ---------- */
const TMP=[];
/* (tight: with people on both sides of him he does it with his arms in, and on his feet) */
const tighten=v=>{for(const i of[0,6])v[i]=Math.min(v[i],.34);for(const i of[1,7])v[i]=v[i]>1.2&&v[i]<2?1.05:v[i];for(const i of[5,11])v[i]=Math.max(v[i],v[i-4]>2?.3:1.1);v[18]*=.3;if(v[21]){v[21]=0;v[20]=v[20]||0}for(const i of[23,25])v[i]=cl(v[i],-.24,.3);v[28]=Math.min(v[28],.3)};
function act(M,P,u,R,tight){if(M.F.length===1){const f=M.F[0],v=f.v.slice();if(tight)tighten(v);pose(P,v,f,f,0,R,M,u);return}const {a,b,k}=between(M,u),n=a.v.length;for(let i=0;i<n;i++)TMP[i]=a.v[i]+(b.v[i]-a.v[i])*k;
 // (a whole turn is one round of it: it ends where it began)
 const tn=turns(M,u);TMP[20]=tn[0];TMP[21]=tn[1];if(tight)tighten(TMP);pose(P,TMP,a,b,k,R,M,u)}
function turns(M,u){const F=M.F,n=F.length;let q=(u/M.l)%1;if(q<0)q+=1;let a=0,b=0;for(let i=0;i<n;i++){const T=F[i].v[20],Q=F[i].v[21];if(!T&&!Q)continue;const t0=F[i].t,e=i+1<n?F[i+1].t:1,x=ez((q-t0)/Math.max(.05,e-t0));if(T)a+=T*x;if(Q)b+=Q*x}return[a%1,b%1]}
function pose(P,v,a,b,k,R,M,u){const sm=R&&R.L&&R.L.dress!=="pants";
 P.L=v.slice(0,5);P.eL=v[5];P.Rr=v.slice(6,11);P.eR=v[11];const hd=(f,s)=>{const q=f[s];return PL[q]?PL[q][6]:"o"};P.hL=hd(k<.5?a:b,"L");P.hR=hd(k<.5?a:b,"R");
 const br=Math.sin(u*2.2)*.012;P.sp=[v[12]+br,v[13],v[14]];P.hd=[v[15]+.05,v[16],v[17]];P.px=v[18];P.air=v[19];P.pw=v[20]*2*PI;
 const f=v.slice(22);if(sm){f[3]*=.72;f[6]*=.62}P.feetv=0;PPL.feet(P,f[0],f[1],f[2],f[3],f[4]-(P.air>.02?0:Math.max(0,P.air)),f[5],f[6],f[7],f[8]);if(P.air>.05)P.toe=.1;
 /* (how much room a somersault takes: a ball of him, in the air) */if(v[21]&&PPL.meas){P.air=.8;P.L=[.2,1.4,0,0,0];P.Rr=[.2,1.4,0,0,0];P.pw=0}
 else if(v[21]){const q=v[21]*2*PI,c=1.55;P.rx=q;P.gr=0;P.y=-.12;P.ly=c-c*Math.cos(q)+Math.sin(Math.min(1,v[21])*PI)*1.05;P.lz=-c*Math.sin(q);P.air=0}
 P.ex=FACE[M.S.f]||FACE.focus;if(M.S.f==="talk"&&Math.sin(u*13)<0)P.ex=["o","n","up"];if(M.S.f==="strain")P.fx="sweat"}
/* what his hands do on the thing itself: for cine3d-reach.js. → {R:{a,b,k,w},L:{…}}: between which two places on it, how far, and how much of the hand is on it at all
   (a tool stays at the work between two strokes: "hold") */
function hands(M,u,held){const {a,b,k}=M.F.length>1?between(M,u):{a:M.F[0],b:M.F[0],k:0},one=s=>{let p=ON[a[s]]?a[s]:null,q=ON[b[s]]?b[s]:null;if(held&&s==="R"){p=p||"hold";q=q||"hold"}if(!p&&!q)return null;return{a:p||q,b:q||p,k,w:(p?1-k:0)+(q?k:0)}};return{R:one("R"),L:one("L")}}
/* how his arms are where they are not on it, and what his back does meanwhile */
function arms(M,u,P){const T=PPL.newP();T.ox=T.oz=T.fl=0;act(M,T,u,null);P.L=T.L;P.Rr=T.Rr;P.eL=T.eL;P.eR=T.eR;P.hL=T.hL;P.hR=T.hR;P.ex=T.ex;return T}
function mech(M,u,m){const F=M.F,q=F.length>1?between(M,u):{a:F[0],b:F[0],k:0},v=i=>mix(q.a.v[i],q.b.v[i],q.k);m.b=v(12)*.55;m.tw=v(13)*.7;m.rl=v(14)*.7;m.lk=v(15)*.6;m.hy=v(16)*.6;m.px=v(18)*.6;m.y=Math.max(-.3,(v(26)+.03)*.5)}
/* ---------- what comes of it ---------- */
const COL=["#ffe14d","#7ff0ff","#ff8ad8","#3ddc84","#ff8a1e"];
function fx(F,q){const V=CF.VB[q.k]||{},M=V.mv||(REG.get(q.k));if(!M)return;const S=M.S,T=q.T,on={a:"world",p:q.cp},me={a:"head",c:q.c,dy:.9},hand={a:"hand",c:q.c},at=S.at==="me"||S.at==="head"?{a:"head",c:q.c}:S.at==="hand"?hand:M.hands||S.m!=="self"?on:hand,W=q.w&&q.w.length?q.w:S.w||wordsOf(q.k);
 const B=[];for(let n=0;n<12;n++)M.beats.forEach(b=>{const t=q.ta+n*M.l+b;if(t>q.ta+.18&&t<q.te-.08)B.push(t)});B.sort((a,b)=>a-b);
 if(S.c==="juggle"){/* (the real thing is in the air three times) */const n=key(q.kit),E=JUG[n]||JUG.ball;F.addFx("juggle",q.ta+.1,q.te,hand,{toL:1,s:1.05,r:E.r,cols:E.c,egg:n==="egg"})}else if(S.c)F.addFx(S.c==="water"?"splash":S.c,q.ta+.2,q.te,at,{s:.75});
 B.forEach((t,i)=>{if(S.b)F.addFx(S.b,t,t+(/wave|puff/.test(S.b)?1.3:.8),at,{s:/wave/.test(S.b)?.8:.5,col:S.col?parseInt(String(S.col).replace("#",""),16):0xffffff});F.snd(t,S.s||"pop");
  if(S.h&&T&&(!T.per||/^(hop|spin|shake|tilt|nudge)$/.test(S.h))&&!(T.riders||[]).length&&!F.W.FLAT.test(T.k)&&!T.slot)(F.wob=F.wob||[]).push({A:T,t0:t,t1:t+Math.min(.85,M.l*(M.beats.length>1?.6:1)+.25),k:"im",r:S.h,s:T.per?.5:Math.min(1,1.5/Math.max(.6,size(F.W,T)))})});
 W.slice(0,3).forEach((w,i)=>{const t=B.length>i?B[Math.min(B.length-1,Math.round(i*(B.length-1)/Math.max(1,W.length-1)))]:q.ta+(q.te-q.ta)*(.12+i*.34);F.pop(t+.02,w,i%2&&T&&S.m!=="self"?{a:"world",p:[q.cp[0],q.cp[1]+.35,q.cp[2]]}:me,COL[(q.i+i)%COL.length])});
 if(S.say)F.bub(q.ta+.1,q.te,q.c.A,S.say);
 if(q.tc&&T){const r=S.r||(q.good?"laugh":"shocked"),t=B[0]||q.ta+.5;CF.K.pose(q.tc,t+.12,T.ani?(q.good?"happy":"scared"):PPL.POSE[r]?r:"laugh")}}
const key=it=>it?String(it.icon||it.id||"").replace(/^(?:x:|c_)/,""):"",JUG={ball:{r:.17,c:[0xff4b5c,0xffd23a,0x3aa8ff]},egg:{r:.13,c:[0xfff6e4,0xf6dfc0,0xffffff]},orange:{r:.17,c:[0xff8a1e,0xff9d35,0xf77a10]},apple:{r:.17,c:[0xe0302f,0xc8202a,0x8fc23a]},lemon:{r:.15,c:[0xffe14d,0xffd21f,0xf5e97a]},tomato:{r:.17,c:[0xe33b2e,0xd12c25,0xf0543f]},onion:{r:.17,c:[0xb0578f,0xd9b46a,0xc47aa8]},dates:{r:.09,c:[0x6b3a1e,0x7d4524,0x58301a]},stone:{r:.16,c:[0x9a948a,0xb0a99e,0x857f76]}},size=(W,T)=>{const b=W.box(T);return Math.max(b.x1-b.x0||0,b.y1-b.y0||0,1)},wordsOf=k=>typeof LEX!=="undefined"&&LEX.byK[k]&&LEX.byK[k].w||["هوب!"];
/* the thing itself, at a beat (cine3d.js, wobAt): x y z shift, rz ry tilt, sx sy stretch */
function wob(r,u,s){const e=Math.exp(-4.5*u);if(r==="hop")return{y:u<.34?.42*s*Math.sin(u/.34*PI):0,sy:1-Math.exp(-14*Math.abs(u-.36))*.14*s};if(r==="spin")return{ry:ez(u/.6)*2*PI,y:.12*s*Math.sin(cl(u/.6,0,1)*PI)};if(r==="tilt")return{rz:Math.sin(u*11)*e*.24*s};
 if(r==="squash")return{sy:1-e*Math.cos(u*15)*.22*s};if(r==="stretch")return{sy:1+e*Math.cos(u*13)*.2*s};if(r==="swell")return{sy:1+Math.sin(cl(u/.5,0,1)*PI)*.13*s,sw:1};if(r==="nudge")return{x:Math.sin(u*13)*e*.16*s};return{x:Math.sin(u*38)*e*.09*s,rz:Math.sin(u*31)*e*.05*s}}

/* ---------- the library ---------- */
const S=(m,u,l,k,o)=>Object.assign({m,u,l,k},o),BANK={
 massage:S("touch",3.2,.9,"L=on R=offr lean tiltl ! / L=offl R=on lean tiltr !",{h:"squash",b:"puff1",r:"clap",f:"focus",p:1,i:0}),
 iron:S("touch",3,1.5,"R=onr L=belly twistr lean / R=onl L=belly twistl lean !",{c:"steam",f:"focus",s:"whoosh"}),
 comb:S("touch",3,.9,"R=offu L=chest / R=onu L=chest ! / R=ond L=chest lean",{b:"sparkle",s:"tick",f:"focus",p:1,a:"head"}),
 shave:S("touch",3,1,"R=onu L=offl tiltl / R=ond L=offl tiltl lean ! / R=offr L=offl",{b:"debris",s:"scrib",f:"focus",p:1,a:"head"}),
 peel:S("touch",2.8,.8,"L=onl R=onu / L=onl R=ond lean ! / L=onl R=offd",{b:"debris",s:"scrib",f:"focus"}),
 knead:S("touch",3,1,"L=on R=on lean crouch ! / L=offl R=onr back / L=on R=on lean crouch ! / L=onl R=offr back",{h:"squash",b:"puff1",f:"strain",i:0}),
 measure:S("touch",3.2,1.6,"L=on R=on / L=onl R=offr stepr ! / L=onu R=ond crouch ! / L=pad R=pad nod",{s:"tick",f:"focus",b:"ring"}),
 weigh:S("self",2.8,1.4,"L=palm R=bowl tiltl ! / L=bowl R=palm tiltr !",{f:"focus",s:"tick"}),
 stamp:S("touch",2.4,.8,"R=offu L=offl back / R=on L=onl lean !",{h:"squash",b:"ring",s:"boom",f:"proud"}),
 karate:S("near",3,2,"L=guard R=fist lunge ! / L=fist R=guard lunge ! x.7 / L=guard R=guard crouch x.6 / L=wing R=guard kick back !",{h:"tilt",b:"wave1",s:"whoosh",f:"angry",r:"shocked"}),
 somersault:S("self",2.6,1.3,"B=low crouch x.5 / B=up flip x1.6 / B=wide crouch ! x.5 / B=wide stand",{b:"puff1",s:"whoosh",f:"happy",at:"me"}),
 hypno:S("face",3.4,1.7,"R=fwd L=hip tiltl lookl ! / R=out L=hip tiltr lookr !",{c:"whirl",f:"sly",s:"tick",r:"stand",p:1}),
 bargain:S("face",3.2,1.6,"L=palm R=finger lean ! / L=out R=out back / L=chest R=point nod !",{f:"talk",s:"pop",r:"angry",p:1}),
 threaten:S("face",2.6,.7,"R=finger L=hip lean ! / R=point L=hip lean",{f:"angry",b:"wave1",s:"tick",r:"panic",at:"head",p:1}),
 scold:S("face",3,1.2,"L=hip R=finger lean nod ! / L=out R=out back / L=hip R=point lean !",{f:"angry",s:"pop",r:"sorry",p:1}),
 handshake:S("touch",2.4,.5,"R=fwd L=down lean ! / R=low L=down lean",{f:"happy",r:"laugh",p:1,i:0}),
 kiss:S("touch",2.4,2.4,"L=onl R=onr lean / L=onl R=onr lean bow ! x1.4 / L=chest R=chest back",{c:"hearts",f:"calm",s:"pop",r:"laugh",p:1,i:0,a:"head"}),
 highfive:S("face",2.2,1.1,"R=pull L=down back / R=high L=down lean hop ! / R=high L=fistup",{b:"burst",s:"snap",f:"happy",r:"cheer",p:1}),
 wrestle:S("touch",3.2,1.2,"L=onl R=onr lunge lean ! / L=onu R=ond lunge twistl / L=ond R=onu lunge twistr !",{h:"tilt",c:"dust",f:"strain",s:"boom",r:"panic",i:0}),
 boxing:S("near",3,1.2,"L=guard R=fist twistl lunge ! / L=fist R=guard twistr lunge ! / L=guard R=guard hop / L=guard R=fistup crouch !",{h:"nudge",b:"burst",s:"snap",f:"angry",r:"panic"}),
 juggle:S("self",3,.6,"L=palm R=fwd lookl chin ! / L=fwd R=palm lookr chin !",{f:"happy",c:"juggle",s:"pop",i:0,at:"head"}),
 balance:S("self",3,1.6,"B=wide knee tiltl / B=wide knee tiltr !",{f:"wow",s:"tick"}),
 workout:S("self",3.2,.9,"B=fwd squat ! / B=up stand hop",{f:"strain",s:"hum"}),
 yoga:S("self",3.4,3.4,"B=chest knee / B=up knee chin ! x2 / B=palm knee",{f:"calm",c:"sparkle",s:"ding",at:"head"}),
 sneeze:S("self",2.4,2.4,"L=chest R=mouth back chin x1.4 / L=chest R=mouth back chin / L=back R=mouth bow hop ! / L=knee R=mouth lean",{b:"puff1",f:"strain",s:"boom",at:"head"}),
 yawn:S("self",2.8,2.8,"L=low R=mouth / L=up R=mouth back chin ! x2 / L=down R=belly",{f:"calm",c:"zzz",s:"hum",at:"head"}),
 cough:S("self",2.4,.8,"L=chest R=mouth lean nod ! / L=chest R=mouth back",{b:"puff1",f:"strain",s:"pop",at:"head"}),
 snap:S("face",2.2,.8,"R=out L=hip tiltr / R=high L=hip tiltl !",{b:"spark1",s:"snap",f:"sly",at:"hand"}),
 count:S("self",3,2.1,"R=finger L=pad ! / R=high L=pad ! / R=finger L=pad nod !",{f:"focus",s:"tick",at:"head"}),
 think:S("self",3,2.4,"R=cheek L=cross tiltr chin x1.6 / R=head L=cross tiltl / R=point L=hip hop !",{f:"focus",s:"ding",b:"sparkle",at:"head"}),
 code:S("self",3.2,.5,"L=type R=pad lean ! / L=pad R=type lean !",{f:"focus",c:"electric",s:"tick",at:"hand"}),
 salute:S("face",2.4,2.4,"B=down back / R=brow L=down back ! x2 / B=down",{f:"proud",s:"snap",r:"clap"}),
 bowdown:S("face",2.4,2.4,"R=out L=back / R=belly L=back bow ! x2 / R=out L=out",{f:"calm",s:"whoosh",r:"clap"}),
 skate:S("self",3,1.2,"L=wide R=back lunge lean tiltl stepl / L=back R=wide lunge lean tiltr stepr !",{c:"dust",f:"happy",s:"whoosh",at:"me"}),
 disguise:S("self",2.8,2.8,"B=cross crouch / B=wide turn ! x1.6 / R=brow L=hip lookl / R=mouth L=hip lookr",{b:"puff1",f:"sly",s:"magic",at:"me"}),
 imitate:S("face",3,1.5,"B=hip tiltl lookl ! / B=wing tiltr lookr !",{f:"happy",s:"pop",r:"angry"}),
 incense:S("near",3.2,1.6,"R=fwd L=belly tiltl lean ! / R=out L=belly tiltr / R=high L=belly",{c:"smoke",f:"calm",s:"whoosh",at:"hand"}),
 perfume:S("near",2.6,.8,"R=fwd L=hip lean ! / R=out L=hip",{b:"puff1",c:"sparkle",f:"proud",s:"whoosh",r:"laugh"}),
 strum:S("self",3.2,.5,"L=out R=belly tiltl nod ! / L=out R=lap tiltr !",{c:"notes",f:"happy",s:"ding",at:"hand"}),
 rap:S("face",3.2,1,"R=mouth L=out crouch nod ! / R=mouth L=point tiltl / R=mouth L=high tiltr nod !",{c:"notes",f:"talk",s:"drum",r:"laugh",at:"head"}),
 rub:S("touch",2.8,.45,"L=onl R=onu lean ! / L=onl R=ond lean !",{h:"shake",b:"spark1",f:"strain",s:"scrib"}),
 polish:S("touch",2.8,.7,"L=belly R=onl lean ! / L=belly R=onu / L=belly R=onr !",{b:"sparkle",c:"sparkle",f:"proud",s:"tick"}),
 plant:S("near",3,1.6,"L=low R=low kneel lean ! / L=low R=palm kneel / L=low R=low kneel lean !",{b:"puff1",c:"leaves",f:"calm",s:"pop"}),
 milk:S("touch",2.8,.7,"L=onu R=ond crouch ! / L=ond R=onu crouch !",{b:"splash1",f:"focus",s:"water",i:0}),
 paddle:S("self",3,1.2,"L=across R=high twistl lean ! / L=low R=pull twistl back / L=high R=across twistr lean ! / L=pull R=low twistr back",{c:"water",f:"strain",s:"water",at:"me"}),
 inject:S("touch",2.6,2.6,"R=offr L=onl back / R=on L=onl lean ! x1.4 / R=offr L=offl",{b:"spark1",f:"focus",s:"tick",r:"cry",p:1,h:"nudge"}),
 cpr:S("touch",3.2,.6,"L=on R=on lean crouch ! / L=off R=off crouch",{h:"squash",b:"wave1",f:"strain",s:"drum",p:1,i:0}),
 lecture:S("face",3.4,1.7,"R=high L=pad ! / R=out L=pad tiltr / R=point L=pad lean !",{f:"talk",s:"scrib",r:"look"}),
 speech:S("face",3.4,1.7,"R=fistup L=chest chin ! / L=out R=out back / R=chest L=fistup lean !",{f:"talk",b:"wave1",s:"pop",r:"clap",at:"head"}),
 praise:S("face",3,1.5,"R=chest L=chest nod ! / L=out R=out lean ! / R=mouth L=chest back",{c:"hearts",f:"happy",s:"pop",r:"laugh",p:1}),
 wink:S("face",2.2,1.1,"R=point L=hip tiltr nod ! / R=cheek L=hip tiltl",{b:"sparkle",f:"sly",s:"ding",r:"laugh",at:"head"}),
 rps:S("face",3,1,"R=fist L=palm / R=pad L=palm ! / R=fist L=palm / R=point L=palm lean !",{f:"wow",s:"tick",r:"shocked"}),
 spit:S("near",2.2,2.2,"B=hip back chin x1.4 / B=hip lean ! / B=hip",{b:"splash1",f:"angry",s:"pop",r:"shocked"}),
 season:S("near",3,.6,"R=high L=hip tiltr back ! / R=up L=hip tiltr back",{c:"sand",f:"sly",s:"tick",at:"it"}),
 decorate:S("touch",3,1.2,"L=onl R=onu chin ! / L=chest R=chest back / L=onu R=onr chin !",{c:"confetti",b:"sparkle",f:"happy",s:"pop"}),
 pluck:S("touch",2.8,.7,"L=onl R=on lean / L=onl R=offu back !",{h:"nudge",b:"debris",f:"strain",s:"snap",r:"shocked"}),
 grind:S("touch",3,.7,"L=onl R=onu lean / L=onl R=onr lean ! / L=onl R=ond lean / L=onl R=on lean",{h:"shake",b:"puff1",f:"strain",s:"scrib"}),
 flex:S("self",2.8,1.4,"B=fistup back ! / L=hip R=fistup tiltl ! / B=guard crouch",{f:"proud",b:"flare",s:"boom",at:"head"}),
 beg:S("face",3,1,"B=chest kneel lean ! / B=palm kneel back chin",{c:"tears",f:"sad",s:"pop",r:"look",at:"head"}),
 whisper:S("touch",2.6,1.3,"R=mouth L=chest lean lookl ! / R=mouth L=chest lean",{f:"sly",s:"hum",r:"shocked",i:0,a:"head"}),
 show:S("face",3.2,1.6,"R=fwd L=hip lean ! x1.4 / R=out L=low tiltr nod / R=fwd L=point lean !",{c:"sparkle",f:"talk",s:"pop",r:"look",at:"hand",p:1}),
 shrug:S("self",2.4,1.2,"B=palm / B=out back tiltl chin ! x1.4",{f:"calm",s:"pop",at:"head"}),
 poke:S("touch",2.2,.55,"R=off L=hip / R=on L=hip lean !",{h:"nudge",b:"ring",f:"sly",s:"pop",r:"shocked"}),
 lick:S("touch",2.4,.8,"L=onl R=onr lean bow / L=onl R=onr lean !",{b:"splash1",f:"happy",s:"pop",r:"shocked",a:"head"}),
 propose:S("face",3,3,"R=low L=chest kneel / R=fwd L=chest kneel chin ! x2 / R=fwd L=palm kneel",{c:"hearts",f:"happy",s:"magic",r:"shocked",p:1}),
 lasso:S("near",3,.6,"R=up L=hip tiltl ! / R=upout L=hip tiltr",{c:"whirl",f:"focus",s:"whoosh",at:"hand"}),
 sculpt:S("touch",3,1,"L=onl R=onr / L=onu R=ond crouch ! / L=offl R=offr back tiltl",{b:"debris",f:"focus",s:"scrib",h:"swell"}),
 spinme:S("self",2.6,1.3,"B=wide turn ! x3 / B=wide tiltl",{c:"whirl",f:"wow",s:"whoosh",at:"me"})};
/* the words that say it more exactly than the verb the game heard («قست» is no mere look at it, «بست راسه» no hug) */
const FINE=[["show",/(?:^| )[وف]?[اينت]?وري(?:ت|نا)?(?:هم|كم|ها|ه|له|لهم)?(?= |$)|(?:^| )show(?:s|ed|ing)?(?= |$)/,/^(use|touch|look|say|give|check|shout|call)$/],["measure",/(?:^| )[وف]?[ايتن]?(?:قيس|قس|قست|قسنا|قاس)(?:ها|ه)?(?= |$)|measur/,/^(check|look|use)$/],["spinme",/(?:درت|لفيت|دورت|درنا) (?:حول|علي) (?:نفسي|حالي|روحي)/,/^(spin|seek|run)$/],["lecture",/(?:^| )[وف]?[ايتن]?شرح|علم(?:ت|نا)(?:ه|ها|هم)|explain/,/^(say)$/],["whisper",/همس|وشوش|whisper/,/^(say)$/],["speech",/خطب(?:ت|نا) (?:في|ب|ع)|خطاب|خطبه/,/^(propose|throw|say|give|read)$/],["cpr",/تنفس صناعي|انعش|انعاش/,/^(breathe|give|help)$/],["inject",/(?:ضرب|عطي|دق)\S* .*(?:ابره|حقنه)/,/^(hit|give|hammer)$/],["season",/رش\S* .*(?:ملح|بهار|فلفل|سكر|هيل)/,/^(spray|throw|pour)$/],["snap",/(?:فرقع|طقطق|طق)\S* (?:ب)?(?:اصابع|اصبع)/,/^(hit|smash|snap)$/],["rps",/حجره? (?:و)?ورقه? (?:و)?مقص/,/^(play|use)$/],["knead",/عجن|knead/,/^(cook|mix)$/],["shave",/حلق(?:ت|نا)?(?:ه|ها)? .*(?:شعر|لحي|دقن|راس|شنب)|حلق(?:ت|نا)? ل|shav/,/^(cut|fly)$/],["threaten",/هدد|تهديد|threat/,/^(angry|say)$/],["scold",/وبخ|هزا|عاتب|انب|scold/,/^(angry|say)$/],
 ["kiss",/(?:^| )[وف]?[ايتن]?(?:بوس|بست|بسنا|باس|قبل)(?:ت|نا)?(?:ها|ه)?(?= |$)|بوسه|kiss/,/^(hug|say)$/],["incense",/بخر|بخور/,/^(spray)$/],["perfume",/عطر|perfum/,/^(spray)$/],["strum",/(?:عزف|دندن).*(?:عود|قيتار|جيتار|بيانو|كمان|ربابه|سمسميه)|strum|guitar/,/^(sing|play)$/],["polish",/لمع|polish/,/^(wash|dry)$/],
 ["poke",/نكز|نغز|قرص|poke|pinch/,/^(touch)$/],["lick",/لحس|lick/,/^(eat)$/],["salute",/تحيه|salut/,/^(hit|say|wave)$/],["yoga",/يوغا|تامل|yoga|meditat/,/^(breathe|play)$/],["hypno",/مغناطيسي|hypnot/,/^(sleep|say|use|magic)$/],["handshake",/صافح|handshake|shake(?:s|d)? hands/,/^(say|shake|hug|touch)$/]];
/* what he needs for it and did not say: everybody knows a comb is combed with */
const PROP={iron:["iron","مكواة"],comb:["comb","مشط"],shave:["scissors","مقص"],peel:["knife","سكين"],measure:["ruler","مسطرة"],strum:["guitar","جيتار"],rap:["mic","مايك"],speech:["mic","مايك"],show:["phone","صورة"],code:["laptop","لابتوب"],lecture:["book","كتاب"],polish:["towel","فوطة"],propose:["ring","خاتم"],plant:["flower","وردة"],
 incense:["bakhoor","مبخرة"],perfume:["perfume","عطر"],paddle:["shovel","مجداف"],season:["sugar","ملح"],lasso:["rope","حبل"],sculpt:["hammer","شاكوش"],decorate:["flower","وردة"],inject:["pencil","إبرة"],knead:null};
const ME_P=/^(?:strum|rap|speech|code|lecture|juggle|propose|paddle|lasso|incense|perfume|season)$/;
function boot(){if(boot.d||typeof CF==="undefined"||typeof PPL==="undefined")return;boot.d=1;for(const k in BANK)reg(BANK[k],k)}
/* the plan, once it is read: a deed said more exactly is acted more exactly */
function refine(L){boot();L.forEach(o=>{if(o.rig&&o.rig!=="act"||o.by&&o.by.ani||!o.cap||CF.VB[o.k]&&CF.VB[o.k].mv)return;const c=LEX.norm(o.cap),f=FINE.find(f=>f[2].test(o.k)&&f[1].test(c));if(f&&!o.rig&&!o.rel){o.was=o.k;o.k=f[0]}});
 L.forEach(o=>{const q=PROP[o.k];if(q&&!o.it&&!o.by&&!o.rig)o.it={id:"x:"+q[0],label:q[1],icon:"c_"+q[0],ext:1,quiet:1}});return L}
/* ---------- made up on the spot ----------
   a word nobody knows. What he holds, what it is done to and the word itself (the same word always gives the same move) decide */
const TOOLISH={long:/^(stick|broom|bat|sword|flag|umb|rod|plank|shovel|mop|wand|hammer|racket|plunger|ruler)$/,flat:/^(towel|paper|news|file|book|tissue|shirt|shmagh|blanket|cd|card|mirror)$/,round:/^(ball|balloon|orange|onion|egg|brick|stone|drum|lantern)$/,food:/^(dates|honey|sandwich|icecream|cake|rice|tea|coffee|water|juice|spice|sugar|fish|gum)$/};
const MOODS=[["L=onl R=offu back / L=onl R=on lean ! / L=onr R=ond twistl crouch / L=offl R=onu twistr !","tilt","burst","snap"],["R=onl L=offl twistl lean ! / R=onr L=offl twistr lean ! / R=offu L=onl hop","shake","spark1","whoosh"],["L=on R=offr crouch ! / L=offl R=on crouch ! / B=fistup hop","squash","puff1","boom"],["L=onl R=onr lunge ! / L=offu R=offu back / L=onr R=onl lunge twistl !","stretch","ring","pop"],["R=onu L=onl tiltl ! / R=onr L=ond tiltr crouch ! / R=ond L=onr tiltl ! / R=onl L=onu tiltr !","spin","sparkle","magic"],["B=offu back hop / B=on lean crouch ! / B=off tiltl / B=on lean !","hop","debris","boom"]],
 SOLO=[["L=high R=low tiltl stepl ! / L=low R=high tiltr stepr ! / B=wide turn x1.6 / B=fistup hop !","wave1","whoosh"],["B=chest crouch / B=upout hop ! / L=across R=wide twistl / L=wide R=across twistr !","puff1","pop"],["B=guard crouch ! / L=wing R=high knee tiltl / B=wing hop ! / R=head L=hip tiltr","sparkle","drum"],["L=out R=mouth lean ! / L=mouth R=out back / B=up knee chin ! / B=low bow","ring","magic"]];
function guess(word,o){const h=hash(LEX.norm(word)),n=[...h].reduce((s,c)=>s*7+c.charCodeAt(0)>>>0,3),key=o.key||"",per=!!o.per,solo=o.solo;const q=solo?SOLO[n%SOLO.length]:MOODS[n%MOODS.length];let k=q[0];
 if(!solo&&TOOLISH.long.test(key))k=["R=offu L=onl back / R=on L=onl lean ! / R=onr L=offl twistr / R=onl L=offl twistl !","R=offr L=hip twistr / R=onl L=hip twistl lunge ! / R=offu L=hip hop / R=ond L=hip crouch !"][n%2];else if(!solo&&TOOLISH.flat.test(key))k=["R=onl L=belly twistl lean ! / R=onu L=belly / R=onr L=belly twistr lean ! / R=offu L=belly back","R=offu L=offl back / R=on L=onl lean ! / R=onr L=onl tiltr / R=offr L=offl back !"][n%2];
 const w=String(word).replace(/^و(?=[\u0621-\u064a]{4})/,"").slice(0,18);return{m:solo?"self":"touch",u:2.8+(n>>>3)%3*.2,l:1.5+(n>>>5)%4*.15,k,h:solo?undefined:per?"nudge":q[1],b:solo?q[1]:q[2],s:solo?q[2]:q[3],f:["focus","happy","strain","proud"][(n>>>7)%4],r:per?["laugh","shocked","clap"][(n>>>9)%3]:undefined,at:solo?"me":undefined,w:[w+"!",["تشك تشك!","هوبااا!","طرااخ!","بررر!"][(n>>>4)%4],["كذا تمام!","زبطت!","يا سلام عليّ!"][(n>>>6)%3]]}}
/* does this word, that the game has never met, say that something is done? «فصفصت»، «ادعبلها»، «ونكشناه». (A name of a thing does not end like that) */
const NOUNY=/^(?:ال|لل|بال|وال|فال|كال)|^(?:بيت|وقت|موت|صوت|زيت|بنت|اخت|تحت|كبريت|توت|حوت|تابوت|سكوت|انت|نحن|احنا|هنا|عندنا|معنا|لنا|كنا|كنت|صرت|صار|قمت|قام|قمنا|رحت|رحنا|جيت|جينا|حاولت|حاولنا|بديت|بدات|بدينا|خليت|خلينا|خليته|خليتها|سويت|سوينا|استخدمت|استعملت|اخترت|قررت|قررنا|لقيت|لقينا|ابي|ابغي|اريد|لازم|احد|اخر|اول|اكبر|اصغر|اقوي|احسن|افضل|انا|اني|نفسي|نفسه|نفسها|نفسهم|انفسنا|نايم|نايمه|نايمين|نعسان|ناشف|نازل|ناقص|نظيف|نظيفه|نظام|نجار|نتيجه|نسخه|نقطه|نافذه|انسان|اطفال|اغراض|اشياء|اصبع|اصابع|اخوان|اهل|احمر|ازرق|اخضر|ابيض|اسود|اصفر|انه|انها|الي|يعني|يمكن|يصير|يكون|اكون|تكون|نكون|اخوي|ابوي|امي|يمين|يسار|نار|نور|ناس|نفس|نص|نوع|تمر|تيس|ايس|باب)$/;
function verbish(w,head){w=LEX.norm(w);if(/^[a-z]+$/.test(w))return/..(?:ed|ing)$/.test(w)&&w.length>4;const x=w.replace(/^[وف](?=.{4})/,"");if(x.length<4||NOUNY.test(x)||/ه$/.test(x)&&!/(?:ت|نا)(?:ه)$/.test(x)&&!/^[انيت]/.test(x))return false;try{if(SSPEC.kindOf(x)||SSPEC.kindOf(w))return false}catch(e){}
 return/^[ء-ي]{2,}[^اوي]ت(?:ه|ها|هم|لي|له|لها|لهم)?$|^[ء-ي]{2,}يت(?:ه|ها|هم|له|لها|لهم)?$/.test(x)||/^[ء-ي]{3,}نا(?:ه|ها|هم|له|لها)$/.test(x)||/^[ء-ي]{3,}نا$/.test(x)||head!==false&&/^[ان][ء-ي]{3,}(?:ه|ها|هم)$/.test(x)||head!==false&&/^[ان][ء-ي]{3,4}$/.test(x)&&x.length<=5&&!/^ا[ء-ي]{2}[اي]/.test(x)}
/* a plan with such a word in it: the deed it was read as («he uses it», «he touches it») gives way to a move of its own */
function fill(ops,text,W,props){boot();if(!Array.isArray(ops)||ops.ai)return ops;const T0=LEX.norm(String(text||"")).split(/\s+/),
  // («انكش», «نلخبطه»: a deed only where a sentence begins; «شريت اصبع» has a finger there)
  first=w=>{const n=LEX.norm(w),i=T0.findIndex(q=>q.replace(/[^\u0621-\u064aa-z]/g,"")===n);return i<=0||/^[وف]/.test(n)||/[،,.!؟:]$/.test(T0[i-1])||/^(?:ثم|بعدين|بعدها|عشان|علشان|راح|لازم|ابي|ابغي|ودي|بس|اروح|رحت|قمت|حاولت|قررت)$/.test(T0[i-1])};
  const wd=(ops.miss||[]).filter(w=>verbish(w,first(w))&&!(typeof READ!=="undefined"&&/(?:هم|ها|ه)$/.test(LEX.norm(w))&&READ.word(w))).slice(0,2);if(!wd.length)return ops;const said=ops.said,at=w=>String(text||"").indexOf(w),known=w=>{const n=LEX.norm(w);return/^[وف]?[انت]?طلب/.test(n)?"call":/^[وف]?[اينت]?وري(?:ت|نا)?(?:هم|كم|ها|ه|له|لهم)?$/.test(n)?"show":/^[وف]?[ان]?(?:ستلف|ستعير|استلف|تسلف|استعر)/.test(n)?"fetch":null};
 wd.forEach(w=>{const vague=o=>!o.rig&&!o.by&&!o.aux&&(o.nat||o.un||/^(use|touch)$/.test(o.k)||o.k==="shout"&&o.cap===String(text||"").slice(0,40))&&!(CF.VB[o.k]&&CF.VB[o.k].mv),near=o=>o.cap&&LEX.norm(o.cap).includes(LEX.norm(w));let o=ops.find(o=>vague(o)&&near(o))||ops.find(vague),T=o&&o.tgt||null;const after=String(text).slice(at(w)+w.length).trim(),alone=!after||/^(?:[،,.!؟]|و[ء-ي]{3})/.test(after)&&!/(?:ه|ها|هم)$/.test(LEX.norm(w)),it=o&&o.it||null,key=it?String(it.icon||"").replace(/^c_/,""):"",solo=alone&&!it,who=T||W.focus,k=known(w)||reg(guess(w,{key,per:!solo&&who&&who.per,solo}));if(!k)return;
  if(o){o.k=k;o.nat=o.un=0;o.im=w;if(!o.cap||o.cap[0]==="«")o.cap=w+(it?" "+it.label:"");if(o.tgt==null&&!solo)o.tgt=W.focus}
  else if(ops.length<5&&!ops.some(q=>q.im)){let i=ops.findIndex(q=>q.cap&&at(q.cap.split(" ")[0])>at(w));if(i<0)i=ops.length;ops.splice(i,0,{k,it:null,tgt:solo?null:W.focus,cap:w+(after?" "+after.split(/\s+/).slice(0,2).join(" "):""),w:-1,im:w})}});
 ops.said=said;return ops}
/* a move out of the director's hands: {at, k, h, pop} */
function made(m,s){if(!m)return null;const n=String(m.k||"").split("/").length;return reg({m:m.at,u:Math.max(2.4,Math.min(4.2,n*.95)),l:n*.42,k:m.k,h:m.h,b:m.at==="self"?"ring":"burst",s:m.h==="spin"?"magic":m.h==="squash"?"boom":"snap",f:"focus",w:m.pop?[m.pop]:[],at:m.at==="self"?"me":undefined})}
boot();
return{fill,made,verbish,PL,ON,BANK,FINE,HITS,parse,clean,reg,act,hands,arms,mech,fx,wob,refine,guess,boot,get:k=>{boot();return REG.get(k)||null},pose:p=>{const m=/^im_([a-z]+)/.exec(String(p||""));return m?REG.get(m[1])||null:null},places:PLK,body:Object.keys(BD).concat(Object.keys(FT))}})();
