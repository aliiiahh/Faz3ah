"use strict";
/* ===== FACE3D: a face that moves =====
   One mesh per face, worked out anew whenever something in it moves: eyeballs, lids that slide over them, irises that look about, two brows that
   bend, cheeks that rise, a mouth with lips, teeth and a tongue. A face is a list of numbers (FP); an expression sets some of them (EMO), and any two
   expressions can be mixed, so a smile grows, an eye narrows and a lip starts to tremble instead of one picture being swapped for another.
   · FACE3.make(L)            the mesh for a person of look L (people3d.js)     · FACE3.vec(ex)   an expression's numbers: a name ("shock") or the
     old three letters ["w","o","up"]                                           · FACE3.live(v,t,ph,say) breathing life into them: blinks, glances, speech
   · FACE3.draw(F,v,t)        puts the numbers on the face                      · FACE3.tri(ex)   the three letters again, for a face of lights (the robot)
   Everything is a pure function of time. Loaded after bake3d.js, before people3d.js */
const FACE3=(()=>{
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,max=Math.max,min=Math.min,acos=Math.acos,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const rnd=i=>{const x=sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
/* uL uR upper lid (1 up out of sight … -1 down), lL lR lower lid (-1 down … 1), es size of the eyes, is of the irises, rl the lids' slant (+ angry, - sad),
   bL bR how high the brows are, tL tR how they slant (+ angry), ba their arch, bi drawn together, mw half the mouth's width, mc its corners (+ up), mo how far open,
   mr how round, ms one corner up, mt teeth (1 the upper ones, 2 clenched), mg tongue, to tongue out at the corner, my the mouth up, ck cheeks up, pf cheeks blown up, bl red cheeks,
   gx gy where he looks, xe knocked out, tr a trembling lip, te tears */
const FP=["uL","uR","lL","lR","es","is","rl","bL","bR","tL","tR","ba","bi","mw","mc","mo","mr","ms","mt","mg","to","my","ck","pf","bl","gx","gy","xe","tr","te"],NP=FP.length,I={};FP.forEach((k,i)=>{I[k]=i});
const REST={uL:.56,uR:.56,lL:-.84,lR:-.84,es:1,is:1,rl:0,bL:0,bR:0,tL:0,tR:0,ba:.4,bi:0,mw:.1,mc:.1,mo:0,mr:.35,ms:0,mt:0,mg:0,to:0,my:0,ck:0,pf:0,bl:0,gx:0,gy:0,xe:0,tr:0,te:0};
// (u, l, b, t: both sides at once)
const EMO={
 neutral:{},content:{mc:.5,ck:.12},smile:{mc:.95,mw:.13,ck:.45,l:-.62,b:.012},warm:{mc:.85,mw:.125,ck:.5,u:.34,l:-.5,b:.03,t:-.16},
 grin:{mc:1,mo:.42,mw:.155,mr:.05,mt:1,mg:.5,ck:.75,u:.52,l:-.42,b:.035},joy:{u:.96,l:-.58,es:1.07,is:1.1,mc:1,mo:.72,mw:.155,mr:.1,mt:1,mg:1,ck:.7,b:.075,ba:.7},
 laugh:{u:.7,l:.67,mc:1,mo:.86,mw:.168,mr:.08,mt:1,mg:1,ck:1,b:.055,ba:.6},giggle:{u:.66,l:.63,mc:1,mo:.26,mw:.13,mr:.1,mt:1,ck:.95,bl:.4,b:.04},
 proud:{u:.62,l:.59,mc:1,mw:.135,ck:.6,b:.055,ba:.55},smirk:{ms:1,mc:.35,mw:.115,uL:.4,uR:.24,l:-.6,bL:.06,bR:-.012,tR:.2,ck:.3},sly:{ms:.8,mc:.6,mw:.13,u:.14,l:-.42,rl:.12,t:.35,b:-.005,ck:.45},
 shock:{u:1,l:-1,es:1.15,is:.56,mo:1.05,mr:1,mw:.1,mc:0,mt:.8,mg:.6,b:.085,ba:.75},gasp:{u:1,l:-.96,es:1.1,is:.72,mo:.5,mr:1,mw:.064,mc:0,b:.08,ba:.7,t:-.12},
 fear:{u:1,l:-.9,es:1.12,is:.56,b:.07,t:-.55,ba:.3,mo:.42,mw:.15,mr:0,mt:2,mc:-.55,tr:1},worry:{u:.74,l:-.8,b:.04,t:-.5,ba:.25,mc:-.6,mw:.09,is:.9,bi:.012},
 disbelief:{uL:1,uR:.62,l:-.8,bL:.085,bR:-.005,tR:.28,mo:.34,mr:.85,mw:.075,mc:-.1,ms:.35,is:.8},awe:{u:.98,l:-.9,es:1.09,is:1.24,mo:.34,mr:.95,mw:.07,mc:.3,b:.07,ba:.7},
 sad:{u:.26,l:-.74,rl:-.26,b:.016,t:-.62,ba:.2,mc:-1,mw:.092,gy:-.22},pout:{u:.4,l:-.7,rl:-.12,t:-.4,b:.0,mc:-.7,mw:.058,my:.012,ck:.2},
 cry:{u:-.42,l:-.45,rl:-.24,b:.012,t:-.72,mo:.62,mr:.12,mc:-.95,mw:.142,mt:1,mg:.7,te:1,tr:.7,bl:.55,ck:.3},sob:{u:.66,l:-.5,rl:-.2,t:-.74,b:.03,mc:-1,mw:.075,tr:1,te:.75,is:1.15},
 annoyed:{u:.26,l:-.6,b:-.022,t:.34,mc:-.55,ms:-.5,mw:.09,gx:.25},angry:{u:.5,l:-.52,rl:.3,t:.68,b:-.034,ba:.15,bi:.016,mc:-1,mw:.1,is:.86},
 furious:{u:.62,l:-.42,rl:.34,t:.8,b:-.04,ba:.1,bi:.022,mc:-.75,mo:.42,mr:0,mw:.158,mt:2,is:.6,bl:.9,ck:.3},shout:{u:.7,l:-.5,rl:.26,t:.7,b:-.03,ba:.15,bi:.016,mo:1,mr:.42,mw:.125,mc:-.35,mt:1,mg:.9,is:.7,bl:.4},
 strain:{u:-.08,l:-.1,rl:.12,t:.55,b:-.034,bi:.018,mo:.3,mr:0,mw:.14,mc:-.25,mt:2,ck:.7,bl:.7},grit:{u:.34,l:-.4,rl:.24,t:.6,b:-.03,bi:.014,mo:.28,mr:0,mw:.145,mc:.35,mt:2,ck:.45},
 focus:{u:.36,l:-.56,t:.32,b:-.016,bi:.012,mc:.1,mw:.075,to:1},aim:{uL:.3,uR:-.14,lL:-.5,lR:-.16,tL:.2,tR:.5,bL:.02,bR:-.035,mc:0,mw:.075,to:.9,ms:.4},
 think:{u:.5,l:-.76,bL:.055,bR:-.012,tR:.2,mc:-.15,ms:-.8,mw:.075,gx:.55,gy:.6},doubt:{uL:.72,uR:.24,l:-.62,bL:.08,bR:-.03,tR:.4,mc:-.3,ms:.7,mw:.09},
 confused:{uL:.8,uR:.5,bL:.07,bR:.0,tL:-.3,tR:.15,mc:-.35,ms:-.6,mw:.085,mo:.12,mr:.4},hope:{u:.86,l:-.72,is:1.16,t:-.42,b:.05,mc:.55,mw:.105,ck:.25},
 disgust:{u:.16,l:-.24,t:.45,b:-.026,bi:.016,mc:-.9,ms:.7,mo:.26,mr:.1,mw:.125,mt:1,ck:.75,to:.0},pain:{u:0,l:-.02,rl:-.1,t:.4,b:-.03,bi:.02,mo:.42,mr:0,mw:.15,mc:-.6,mt:2,ck:.9},
 wince:{uL:.1,lL:.06,uR:.5,lR:-.4,tL:.4,tR:.1,bL:-.035,bR:.02,mo:.2,mr:0,mw:.13,mc:-.4,ms:.8,mt:2,ck:.8},ow:{u:.95,l:-.8,t:-.6,b:.06,es:1.08,is:.6,mo:.75,mr:.6,mw:.11,mc:-.4,mt:1,mg:.7,te:.35},
 relief:{u:-.45,l:-.48,b:.045,t:-.22,mo:.24,mr:1,mw:.05,mc:.2,ck:.2},calm:{u:-.4,l:-.43,b:.02,mc:.8,mw:.115,ck:.4},bored:{u:.06,l:-.84,b:-.012,ba:.15,mc:-.3,mw:.085,gx:-.4},
 sleepy:{u:-.02,l:-.7,b:.03,ba:.6,mo:.12,mr:.8,mw:.06,mc:-.1},asleep:{u:-.52,l:-.55,b:-.004,mo:.24,mr:1,mw:.055},yawn:{u:-.25,l:-.22,b:.06,t:-.1,mo:1,mr:1,mw:.085,mg:.6},
 dizzy:{xe:1,u:0,l:-.02,b:.03,t:-.25,mo:.46,mr:.8,mw:.075,mc:-.2,mg:1.2},puff:{pf:1,mw:.045,mr:1,mo:.14,u:.9,b:.05,ba:.7,bl:.5},whistle:{pf:.35,mw:.038,mr:1,mo:.24,b:.05,ba:.7,u:.5,ck:.2},
 shy:{u:.4,l:-.6,t:-.42,b:.036,mc:.5,mo:.2,mr:0,mw:.135,mt:2,bl:1,gx:.6,gy:-.35,ck:.4},deadpan:{u:.22,l:-.72,b:-.014,ba:.08,mc:-.06,mw:.092},
 smelly:{u:.05,l:-.1,t:.5,b:-.03,bi:.02,mc:-.85,mw:.07,ck:.8,pf:.45,my:.012},cold:{u:.8,l:-.62,t:-.5,b:.035,mo:.24,mr:0,mw:.13,mt:2,mc:-.3,tr:1.6,bl:.5},hot:{u:.14,l:-.6,t:-.4,b:.03,mo:.42,mr:.5,mw:.09,mg:1.3,mc:-.2,bl:.8},
 chew:{u:.4,l:-.55,mc:.6,mw:.085,ck:.6,pf:.35,b:.02},talk:{b:.02,mc:.2}};
/* the old three letters (eyes, mouth, brows) as numbers, for whoever still speaks that way */
const EY={o:{},w:{u:1,l:-.95,es:1.12,is:.66},c:{u:-.42,l:-.45},h:{u:.68,l:.65,ck:.6},x:{xe:1,u:0,l:-.02}},MO={n:{},flat:{mc:-.1,mw:.12},smile:{mc:.95,mw:.13,ck:.4},frown:{mc:-1,mw:.1},sad:{mc:-1,mw:.092},o:{mo:.6,mr:1,mw:.08},grin:{mc:1,mo:.62,mw:.16,mr:.06,mt:1,mg:.9,ck:.7},talk:{mc:.25},say:{mc:.25}},BR={n:{},up:{b:.055,ba:.6},angry:{t:.62,b:-.03,bi:.014,rl:.2},sad:{t:-.6,b:.02,rl:-.16}};
const ALT={"w,o,up":"shock","h,grin,up":"laugh","o,frown,angry":"angry","c,frown,angry":"strain","o,grin,angry":"grit","w,frown,sad":"worry","c,o,n":"asleep","x,o,n":"dizzy","w,o,angry":"shout","o,n,angry":"focus","h,smile,up":"warm","c,smile,up":"calm","o,smile,n":"content"};
const VC={},put=(v,o)=>{for(const k in o){const x=o[k];if(I[k]!=null)v[I[k]]=x;else if(k==="u")v[I.uL]=v[I.uR]=x;else if(k==="l")v[I.lL]=v[I.lR]=x;else if(k==="b")v[I.bL]=v[I.bR]=x;else if(k==="t")v[I.tL]=v[I.tR]=x}return v},V0=put(new Float32Array(NP),REST);
function vec(ex){const key=typeof ex==="string"?ex:ex?ex.join():"neutral";let v=VC[key];if(v)return v;v=new Float32Array(V0);
 if(EMO[key])put(v,EMO[key]);else if(typeof ex==="string"&&!ex.includes(","))put(v,{});else{const a=key.split(",");if(ALT[key])put(v,EMO[ALT[key]]);else{put(v,EY[a[0]]||{});put(v,MO[a[1]]||{});put(v,BR[a[2]]||{});if(a[0]==="h")v[I.ck]=max(v[I.ck],.6)}}return VC[key]=v}
const TRI={};function tri(ex){if(!ex)return["o","n","n"];if(typeof ex!=="string")return ex;if(TRI[ex])return TRI[ex];const v=vec(ex),u=(v[I.uL]+v[I.uR])/2,l=(v[I.lL]+v[I.lR])/2,b=(v[I.bL]+v[I.bR])/2,s=(v[I.tL]+v[I.tR])/2;
 return TRI[ex]=[v[I.xe]>.5?"x":u-l<.12?u>.1?"h":"c":u>.9?"w":"o",v[I.mo]>.2?v[I.mc]>.5?"grin":v[I.mr]>.5?"o":v[I.mc]<-.3?"frown":"grin":v[I.mc]>.4?"smile":v[I.mc]<-.4?"frown":"n",s>.25?"angry":s<-.25?"sad":b>.035?"up":"n"]}
/* what somebody feels while he does something: the first is what everybody would, the others are how it looks on other people, or on him a moment later.
   "stand:x" is just standing there while x: before anything went wrong (calm), in the middle of the trouble (bad), after it was solved (good) or was not (lost) */
const W1=s=>s.split(" ");
const FEEL={bench:W1("strain hot strain"),idea:W1("joy awe proud"),sabr:W1("annoyed doubt deadpan"),wesh:W1("confused disbelief doubt"),khashm:W1("proud warm"),heart:W1("warm smile"),palm:W1("pain wince"),yes:W1("joy grin"),ardah:W1("proud smile joy"),gossip:W1("sly doubt giggle"),selfie:W1("grin smile joy"),peek:W1("fear wince"),thumb:W1("proud grin smile"),stand:W1("content neutral warm smile"),"stand:calm":W1("content smile warm neutral giggle smirk bored"),"stand:bad":W1("worry think confused doubt disbelief fear"),"stand:good":W1("smile grin warm awe proud"),"stand:lost":W1("disbelief annoyed deadpan bored sad doubt"),
 panic:W1("fear shock disbelief worry"),cry:W1("cry sob cry sad"),laugh:W1("laugh giggle laugh grin"),angry:W1("furious angry shout annoyed"),shocked:W1("shock gasp disbelief fear"),sweat:W1("hot worry wince"),oops:W1("worry shy fear wince"),faint:["dizzy"],sleep:["asleep"],
 cross:W1("doubt annoyed smirk bored"),hips:W1("doubt annoyed think"),clasp:W1("hope worry warm"),chin:W1("think doubt think"),scratch:W1("confused think"),watch:W1("annoyed bored"),wait:W1("annoyed bored annoyed doubt"),point:W1("shout disbelief shock"),
 dance:W1("joy laugh grin"),dance2:W1("laugh joy grin"),clap:W1("grin joy laugh smile"),cheer:W1("joy laugh joy"),wave:W1("grin smile"),sing:W1("joy warm"),drum:W1("joy grin"),show:W1("proud grin smirk"),step:W1("proud smirk grin"),talk:W1("talk hope doubt"),phone:W1("talk worry think"),film:W1("grin awe giggle"),sorry:W1("shy sad"),
 cough:W1("pain ow"),smell:W1("smelly disgust"),shiver:W1("cold cold fear"),stuck:W1("fear strain pain"),trapped:W1("fear shout strain"),hide:W1("fear wince"),ears:W1("pain wince"),ouch:W1("ow pain"),scare:W1("sly shout"),
 pull:W1("strain grit"),push:W1("strain grit"),lift:W1("strain grit"),squeeze:W1("strain grit"),plunge:W1("grit strain"),pump:W1("grit focus"),climb:W1("grit focus"),dig:W1("grit focus"),hit:W1("grit furious"),kick:W1("grit furious"),punch:W1("furious grit"),windup:W1("sly grit"),throw:W1("grit ow"),bite:W1("strain grit"),
 hammer:W1("focus aim"),cut:W1("aim focus"),tie:W1("focus aim"),sew:W1("aim focus"),turn:W1("focus grit"),write:W1("focus think"),read:W1("think talk"),spray:W1("focus sly"),pour:W1("focus content"),stir:W1("content focus"),press:W1("focus hope"),wipe:W1("focus content"),sweep:W1("content focus"),put:W1("focus content"),reach:W1("focus hope"),carry:W1("grit focus"),shine:W1("focus content"),fan:W1("content focus"),work:["focus"],
 inspect:W1("doubt think awe"),look:W1("doubt focus"),seek:W1("doubt worry think"),think:W1("think doubt think"),stop:["shout"],shout:["shout"],whistle:["whistle"],blowup:["puff"],give:W1("warm smile"),hug:["calm"],hugk:["calm"],tickle:W1("sly giggle"),pray:W1("calm hope"),breathe:W1("relief calm"),eat:["chew"],
 hop:W1("joy grin"),ride:W1("joy laugh"),surf:W1("joy laugh"),fly:W1("joy grin"),float:W1("joy awe"),steer:W1("focus joy"),swim:W1("grit puff"),crawl:W1("focus worry"),shade:W1("smile warm"),run:W1("grit worry fear"),open:W1("grin joy"),stiff:["shy"],spin:W1("joy grin"),shake:W1("joy grit")};
/* his face at t, since `since` in the thing he does (st), in the given tone; X: what the pose or the film says itself. Written into o */
const EA=new Float32Array(NP);
function show(o,X,st,tone,t,since,seed){let k=null;if(typeof X==="string"&&X[0]==="@")k=X.slice(1);else if(typeof X!=="string"||!EMO[X])k=String(st||"").replace(/_k$/,"").replace(/^sitf?$|^walk$/,"stand");/* (the way he holds his arms says nothing about him while all is well) */if(k&&(tone==="calm"||tone==="good")&&/^(cross|hips|clasp|chin|scratch|watch|wait)$/.test(k))k="stand";
 const L=k&&(FEEL[tone&&k==="stand"?"stand:"+tone:k]);if(!L){o.set(vec(X));return o}if(L.length<2){o.set(vec(L[0]));return o}
 const D=2.3+rnd(seed*3.1)*1.3,u=Math.max(0,t-since)/D,n=Math.floor(u),at=n=>{const h=n*5.3+seed*7.7;return n<0?0:n===0?(rnd(h)<.55?0:1+Math.floor(rnd(h+1.3)*(L.length-1))):rnd(h)<.34?0:1+Math.floor(rnd(h+2.9)*(L.length-1))},f=(u-n)*D;
 o.set(vec(L[at(n)]));if(n>0&&f<.4){EA.set(vec(L[at(n-1)]));lerp(o,EA,o,ez(f/.4))}return o}
const lerp=(o,a,b,k)=>{for(let i=0;i<NP;i++)o[i]=a[i]+(b[i]-a[i])*k;return o};
/* what no expression says: he blinks (each in his own time, sometimes twice), his eyes jump from one thing to the next, his brows are never quite still;
   and when he speaks his lips make the sounds, whatever the face around them feels */
function live(v,t,ph,say){const P=ph||0;
 const c=(t+P*3.7)/3.1,n=Math.floor(c),f=(c-n)*3.1-rnd(n+P)*1.7,b1=x=>x<0||x>.2?0:x<.07?ez(x/.07):1-ez((x-.07)/.13);let b=b1(f);if(rnd(n*3.3+P)>.76)b=max(b,b1(f-.27));
 if(b>0&&v[I.xe]<.5)for(const s of["L","R"]){const u=I["u"+s],l=I["l"+s],m=min(v[u],-.3);if(v[u]-v[l]>.2){v[u]=mix(v[u],m,b);v[l]=mix(v[l],max(v[l],m-.04),b)}}
 const g=(t+P*1.9)/1.35,k=Math.floor(g),e=ez((g-k)*14);v[I.gx]+=mix(rnd(k*1.7+P)-.5,rnd(k*1.7+1.7+P)-.5,e)*.3;v[I.gy]+=mix(rnd(k*2.3+P)-.5,rnd(k*2.3+2.3+P)-.5,e)*.16;
 const w=sin(t*1.3+P)*.5+sin(t*.57+P*2)*.5;v[I.bL]+=.005*w;v[I.bR]+=.005*sin(t*.9+P*3);v[I.mc]+=.05*w;
 if(say>.02&&v[I.xe]<.5){const s=abs(sin(t*10.7+P)*cos(t*3.9+P*.6)),q=.5+.5*sin(t*6.7+P*2),o=(.1+.62*s)*say;v[I.mo]=mix(v[I.mo]*.55,1,0)+o*(1-v[I.mo]*.45);v[I.mr]=mix(v[I.mr],.15+.8*q,say*.8);v[I.mw]=mix(v[I.mw],.075+.055*(1-q),say*.7);v[I.mt]=max(v[I.mt]>1.2?1:v[I.mt],say);v[I.mg]=max(v[I.mg],.7*say);v[I.to]*=1-say;v[I.bL]+=.02*say*sin(t*2.3+P);v[I.bR]+=.02*say*sin(t*2.3+P+.4)}
 return v}
/* ---------- the shape ---------- */
const NF=11,NR=5,NM=15,EC=[.155,.462,.342],ER=[.119,.126,.07],YAW=.24,MY=.236;
const CF=[],SF=[];for(let i=0;i<NF;i++){const a=PI*i/(NF-1);CF.push(cos(a));SF.push(sin(a))}
/* how far forward the skin (or the beard) is at x, y */
function skinOf(L){const bt=L.beard?L.bt||"full":"none",full=bt==="full"||bt==="long",go=bt==="goatee"||bt==="curl",E=[[0,.42,0,.42,.4368,.42],[0,.2,.09,.3,.216,.285],full?[0,.21,.325,.2,.11,.082]:[0,.25,.325,.21,.15,.075]];
 if(full)E.push([0,.4,0,.44,.45,.43,.285],[0,.18,.095,.312,.234,.297]);if(bt==="long")E.push([0,.02,.22,.27,.21,.205]);if(bt==="stubble")E.push([0,.18,.095,.312,.234,.297]);if(go)E.push([0,.1,.33,.1365,.1235,.081]);
 return(x,y)=>{let z=0;for(const e of E){if(e[6]&&y>e[6])continue;const a=1-(x-e[0])*(x-e[0])/(e[3]*e[3])-(y-e[1])*(y-e[1])/(e[4]*e[4]);if(a>0){const q=e[2]+e[5]*sqrt(a);if(q>z)z=q}}return z}}
let T=null;
const HATY={cap:.612,helmet:.61,toque:.63,beret:.625,taqiyah:.635,own:.7,phones:.72,hair:.66,shemagh:.69,ghutra:.69,hijab:.71,veil:.71};
function make(L){T=T||MD3.T;const {vmat,mixC}=BK3,shade=(c,k)=>mixC(c,k<0?0:0xffffff,abs(k)),H=MD3.H,sk=L.sk,Z=skinOf(L),lash=!!L.lash,bw=L.bw||1,P=[],C=[],X=[],S={};let n=0;
 const col=c=>{const q=new T.Color(H.hex?H.hex(c):c);return[q.r,q.g,q.b]},vtx=(k,c)=>{const o=n;for(let i=0;i<k;i++){P.push(0,0,-9);C.push(c[0],c[1],c[2])}n+=k;return o};
 const grid=(o,r,c,flip,loop)=>{for(let i=0;i<r-1;i++)for(let j=0;j<(loop?c:c-1);j++){const a=o+i*c+j,b=o+i*c+(j+1)%c,d=a+c,e=b+c;flip?X.push(a,b,d,b,e,d):X.push(a,d,b,b,d,e)}};
 const ink=col(0x2a1712),w0=[1,1,1],sc=col(sk),sd=col(shade(sk,-.16)),lid=col(shade(sk,-.07)),brow=col(lash?0x2a1a14:L.beard||L.hair||0x422d1e),lip=col(lash?mixC(sk,0xb02c3c,.72):mixC(sk,0x6a1f22,.86)),mou=col(0x3a0d12),tng=col(0xd0555f),tth=col(0xfffdf6);
 S.shades=!!L.shades;
 if(!L.shades){S.ball=vtx(2*NF*9,w0);for(const e of[0,1])grid(S.ball+e*NF*9,9,NF);
  S.iris=vtx(2*37,ink);for(const e of[0,1]){const o=S.iris+e*37,cs=[col(0x080506),col(0x080506),col(L.eye||0x6b3f1c),col(0x24130a)];for(let r=0;r<3;r++)for(let j=0;j<12;j++){const q=o+1+r*12+j,c=cs[r+(r>0?1:0)];C[q*3]=c[0];C[q*3+1]=c[1];C[q*3+2]=c[2]}for(let j=0;j<12;j++)X.push(o,o+1+j,o+1+(j+1)%12);for(let r=0;r<2;r++)for(let j=0;j<12;j++){const a=o+1+r*12+j,b=o+1+r*12+(j+1)%12;X.push(a,a+12,b,b,a+12,b+12)}}
  S.hl=vtx(2*2*7,[1.5,1.5,1.5]);for(let q=0;q<4;q++){const o=S.hl+q*7;for(let j=0;j<6;j++)X.push(o,o+1+j,o+1+(j+1)%6)}
  S.lid=vtx(4*NF*NR,lid);for(let q=0;q<4;q++){const o=S.lid+q*NF*NR;grid(o,NR,NF);for(let j=0;j<NF;j++){C[(o+j)*3]=sd[0];C[(o+j)*3+1]=sd[1];C[(o+j)*3+2]=sd[2]}}
  S.lash=vtx(2*NF*4,ink);for(const e of[0,1])grid4(S.lash+e*NF*4,NF);S.xe=vtx(2*2*2*5,ink);for(let q=0;q<4;q++){const o=S.xe+q*10;for(let j=0;j<5;j++){const a=o+j,b=o+(j+1)%5;X.push(a,b,a+5,b,b+5,a+5)}X.push(o,o+2,o+1,o,o+3,o+2,o,o+4,o+3,o+5,o+6,o+7,o+5,o+7,o+8,o+5,o+8,o+9)}}
 function grid4(o,k){for(let i=0;i<k-1;i++)for(let j=0;j<4;j++){const a=o+i*4+j,b=o+i*4+(j+1)%4;X.push(a,a+4,b,b,a+4,b+4)}}
 S.brow=vtx(2*8*6,brow);for(const e of[0,1]){const o=S.brow+e*48;for(let i=0;i<7;i++)for(let j=0;j<6;j++){const a=o+i*6+j,b=o+i*6+(j+1)%6;X.push(a,a+6,b,b,a+6,b+6)}for(const c of[0,42])for(let j=1;j<5;j++)c?X.push(o+c,o+c+j,o+c+j+1):X.push(o,o+j+1,o+j)}
 S.cav=vtx(5*NM,mou);grid(S.cav,5,NM,1);S.up=vtx(2*NM,tth);grid(S.up,2,NM,1);S.lo=vtx(2*NM,tth);grid(S.lo,2,NM);S.tg=vtx(3*NM,tng);grid(S.tg,3,NM);
 {const k=2*NM-2;S.lip=vtx(k*6,lip);for(let i=0;i<k;i++)for(let j=0;j<6;j++){const a=S.lip+i*6+j,b=S.lip+i*6+(j+1)%6,d=S.lip+((i+1)%k)*6+j,e=S.lip+((i+1)%k)*6+(j+1)%6;X.push(a,d,b,b,d,e)}}
 S.to=vtx(9*6,tng);grid(S.to,6,9,0,1);S.ck=vtx(2*9*6,sc);for(const e of[0,1])grid(S.ck+e*54,6,9,0,1);
 S.te=vtx(4*7*5,col(0xa8e2ff));for(let q=0;q<4;q++)grid(S.te+q*35,5,7,0,1);
 const g=new T.BufferGeometry(),pos=new Float32Array(P),nor=new Float32Array(n*3),cc=new Float32Array(C);for(let i=0;i<n;i++)nor[i*3+2]=1;
 g.setAttribute("position",new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute("normal",new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));g.setAttribute("color",new T.BufferAttribute(cc,3).setUsage(T.DynamicDrawUsage));g.boundingSphere=new T.Sphere(new T.Vector3(0,.42,.2),.75);
 const m=new T.Mesh(g,vmat(""));m.castShadow=m.receiveShadow=false;m.userData.nb=1;m.userData.nt=1;
 const hy=L.head==="hijab"&&L.hair?.65:HATY[L.head]||.7,out={m,g,S,Z,pos,nor,cc,n,lash,bw,sk:sc,red:col(mixC(sk,0xff3b3b,.55)),old:new Float32Array(NP).fill(-99),v:new Float32Array(V0),by:min(.632,hy-.02),bmax:hy,k:lash?.6:1};
 // (which side of every triangle is its outside: seen once, on a face with everything in it showing)
 const key=L.shades?1:0;if(!TURN[key]){const a=new Float32Array(V0),X2=new Int8Array(X.length/3);put(a,{mo:.7,mt:1.9,mg:1,ck:1,pf:1,te:1,xe:1});for(const p of[0,1]){if(p)put(a,{mo:0,to:1,te:.7,xe:0});draw(out,a,.4);for(let i=0;i<X.length;i+=3){const[q,b,c]=[X[i]*3,X[i+1]*3,X[i+2]*3],ux=pos[b]-pos[q],uy=pos[b+1]-pos[q+1],uz=pos[b+2]-pos[q+2],vx=pos[c]-pos[q],vy=pos[c+1]-pos[q+1],vz=pos[c+2]-pos[q+2],d=(uy*vz-uz*vy)*(nor[q]+nor[b]+nor[c])+(uz*vx-ux*vz)*(nor[q+1]+nor[b+1]+nor[c+1])+(ux*vy-uy*vx)*(nor[q+2]+nor[b+2]+nor[c+2]);if(abs(d)>1e-9&&(!X2[i/3]||p&&X[i]>=S.to&&X[i]<S.ck))X2[i/3]=d<0?-1:1}}
  TURN[key]=X2;out.old.fill(-99)}
 const X2=TURN[key];for(let i=0;i<X.length;i+=3)if(X2[i/3]<0){const q=X[i+1];X[i+1]=X[i+2];X[i+2]=q}g.setIndex(X);return out}
const TURN={};
const E3=new Float64Array(3);let F=null;
const pt=(i,x,y,z,a,b,c)=>{const p=F.pos,q=F.nor;i*=3;p[i]=x;p[i+1]=y;p[i+2]=z;const l=sqrt(a*a+b*b+c*c)||1;q[i]=a/l;q[i+1]=b/l;q[i+2]=c/l};
/* a point of the eye of side s: (x,y,z) on the unit ball, k times its size, turned by the slant r */
function eyeP(i,s,x,y,z,k,es,r,w){const c=cos(r),d=sin(r),x1=x*c-y*d,y1=x*d+y*c,rx=ER[0]*es*k,ry=ER[1]*es*k,rz=ER[2]*k,X=x1*rx,Y=y1*ry,Q=z*rz,cy=cos(YAW*s),sy=sin(YAW*s),n0=x1/rx,n1=y1/ry,n2=z/rz;
 pt(i,EC[0]*s+X*cy+Q*sy,EC[1]+Y,EC[2]+Q*cy-X*sy,(n0*cy+n2*sy)*(w||1),n1*(w||1),(n2*cy-n0*sy)*(w||1))}
const diff=(a,b,k)=>{for(const i of k)if(abs(a[i]-b[i])>.0016)return true;return false},ix=s=>s.split(" ").map(k=>I[k]),KE=ix("uL uR lL lR es is rl gx gy xe"),KB=ix("bL bR tL tR ba bi"),KM=ix("mw mc mo mr ms mt mg to my tr"),KC=ix("ck pf bl"),KT=ix("te");
function eyes(v){const S=F.S,es=v[I.es],is=v[I.is],xe=v[I.xe]>.5;
 for(let e=0;e<2;e++){const s=e?-1:1,k=e?"R":"L",u=cl(v[I["u"+k]],-1,.9),l=cl(v[I["l"+k]],-1,u),rl=v[I.rl]*s,o=S.ball+e*NF*9,open=u-l;
  for(let r=0;r<9;r++){const a=-.35+r/8*(PI+.7),c=cos(a),d=sin(a);for(let j=0;j<NF;j++)eyeP(o+r*NF+j,s,CF[j]*.999,SF[j]*c,SF[j]*d,1,es,0)}
  // the iris on it, a little toward the nose; the lights in it stay where they are
  const gx=cl(v[I.gx]*.42-s*.07,-.62,.62),gy=cl(v[I.gy]*.36,-.5,.5),cx=sin(gx)*cos(gy),cy=sin(gy),cz=cos(gx)*cos(gy),io=S.iris+e*37,hid=open<.05?-4:0;
  const lx=sqrt(cz*cz+cx*cx),ax=cz/lx,az=-cx/lx,bx=cy*az,by=cz*ax-cx*az,bz=-cy*ax,R=[.33*is,.36*is,.6*is];
  eyeP(io,s,cx,cy,cz,1.035+hid,es,0);for(let r=0;r<3;r++){const q=min(1.15,R[r]),c=cos(q),d=sin(q);for(let j=0;j<12;j++){const w=j/12*2*PI,m=cos(w)*d,n=sin(w)*d;eyeP(io+1+r*12+j,s,cx*c+ax*m+bx*n,cy*c+by*n,cz*c+az*m+bz*n,(r<2?1.034:1.022)+hid,es,0,hid?-1:1)}}
  for(let h=0;h<2;h++){const ho=S.hl+(e*2+h)*7,q=(h?.1:.2)*mix(.8,1,is),hx=cx+(h?-.2:.2)*is,hy=cy+(h?-.24:.27)*is,vis=!hid&&hy+q<u+.12&&hy>l+.02&&!xe?1.05:-4,z=hz=>sqrt(max(.05,1-hz));eyeP(ho,s,hx,hy,z(hx*hx+hy*hy),vis,es,0,vis<0?-1:1);for(let j=0;j<6;j++){const w=j/6*2*PI,x=hx+cos(w)*q,y=hy+sin(w)*q;eyeP(ho+1+j,s,x,y,z(x*x+y*y),vis,es,0,vis<0?-1:1)}}
  // the lids: half a shell over the ball, turned about the corners of the eye
  const au=acos(cl(u,-.999,.999)),al=acos(cl(l,-.999,.999)),k1=1.085;
  for(let q=0;q<2;q++){const o=S.lid+(e*2+q)*NF*NR,a0=q?al:au,a1=q?PI+.75:-.75;for(let r=0;r<NR;r++){const a=q?mix(a1,a0,1-r/(NR-1)):mix(a0,a1,r/(NR-1)),c=cos(a),d=sin(a);for(let j=0;j<NF;j++){const jj=q?NF-1-j:j;eyeP(o+r*NF+j,s,CF[jj],SF[jj]*c,SF[jj]*d,q?1.075:k1,es,rl)}}}
  // the line of his lashes, thicker as the eye closes
  const sh=1-cl(open/.5,0,1),lr=v[I.xe]>.5?.001:(F.lash?.095:.072)+.055*sh,ca=cos(au),sa=sin(au);
  for(let j=0;j<NF;j++){const f=F.lash?CF[j]*s>0?1+.7*CF[j]*s:.75:1,rr=lr*f*(.45+.55*SF[j]),x=CF[j]*1.0,y=SF[j]*ca,z=SF[j]*sa,fl=F.lash&&CF[j]*s>.93?.2:0;for(let i=0;i<4;i++){const w=i*PI/2+PI/4,p=cos(w)*rr,q2=sin(w)*rr;const Y=y+p*sa*.9+fl,Zz=z+q2+.02,X2=x*(1+q2*.4+fl*.55);eyeP(S.lash+(e*NF+j)*4+i,s,X2,Y,Zz,k1+.01,es,rl)}}
  for(let q=0;q<2;q++){const a=q?-.75:.75,c=cos(a),d=sin(a),o=S.xe+(e*2+q)*10;for(let h=0;h<2;h++)for(let j=0;j<5;j++){const w=j/5*2*PI,g=(h?1:-1)*.085,n=cos(w)*.02,zz=sin(w)*.018;pt(o+h*5+j,EC[0]*s+g*c-n*d,EC[1]+g*d+n*c,xe?EC[2]+ER[2]*1.12-abs(g*c)*.12-(g*c*s>0?.022:0)+zz:-.2,-cos(w)*d,cos(w)*c,sin(w)+.2)}}}}
function brows(v){const S=F.S,Z=F.Z;for(let e=0;e<2;e++){const s=e?-1:1,k=e?"R":"L",h=v[I["b"+k]],tl=v[I["t"+k]],ar=v[I.ba],bi=v[I.bi],o=S.brow+e*48,n=8,up=F.bmax-F.by,y0=F.by+(h>0?min(h,up+h*.12):h)+(v[I.es]-1)*.1;
  for(let i=0;i<n;i++){const q=i/(n-1)*2-1,/* -1 at the nose */x=s*(.158-bi+q*.088),yy=y0+tl*.075*q+ar*.034*(1-q*q)-.012+(tl<0?tl*.02*max(0,q):0),th=F.k*F.bw*(q<0?.024:.024*(1-q*.62))*(i===0?.72:i===n-1?.4:1),z=Z(x,yy)+.012,dy=tl*.075/.088-ar*.068*q/.088,l=sqrt(1+dy*dy);
   for(let j=0;j<6;j++){const w=j/6*2*PI,a=cos(w),b=sin(w);pt(o+i*6+j,x-s*dy/l*a*th,yy+a*th/l,z+b*.018,-s*dy/l*a+x*.8,a/l,b+.25)}}}}
const UX=new Float64Array(NM),UY=new Float64Array(NM),LY=new Float64Array(NM);
function mouth(v,t){const S=F.S,Z=F.Z,w=v[I.mw],mc=v[I.mc],mo=max(0,v[I.mo]),mr=v[I.mr],ms=v[I.ms],mt=v[I.mt],mg=v[I.mg],tr=v[I.tr],H=mo*.205,y0=MY+v[I.my]+mo*(.012-.034*mr);
 for(let i=0;i<NM;i++){const s=sin((i/(NM-1)-.5)*PI),S1=abs(s),p=mix(3,2,mr),f=Math.pow(max(0,1-Math.pow(S1,p)),mix(.62,.5,mr)),c=mc*.075*(s*s-.32)*(w/.12)+ms*.026*s*(.35+S1)+(tr?tr*.005*sin(t*27+s*6):0);UX[i]=s*w+ms*.012;const o=H*f;UY[i]=y0+c+o*mix(mc>0?.12:.3,.5,mr);LY[i]=y0+c-o*mix(mc>0?.88:.7,.5,mr)}
 const fn=(i,x,y,o)=>pt(i,x,y,Z(x,y)+o,x*1.1,(y-.3)*.9,.42);
 for(let i=0;i<NM;i++){const x=UX[i],a=UY[i],b=LY[i],op=a-b;for(let r=0;r<5;r++)fn(S.cav+r*NM+i,x,mix(a,b,r/4),.009);
  const gap=mt>1?op*.46*(mt-1):0,u=min(op*.94,mt>0?max(.036*min(1,mt),gap):0)*(op>.012?1:0),l=min(op-u,gap);fn(S.up+i,x*.97,a,.015);fn(S.up+NM+i,x*.97,a-u,u>0?.017:-.03);fn(S.lo+i,x*.97,b,.015);fn(S.lo+NM+i,x*.97,b+l,l>0?.017:-.03);
  const q=i/(NM-1)*2-1,tw=.72,k=mg>0&&op>.02?sqrt(max(0,1-q*q)):0,hh=op>.02?min(H*.5*min(1.2,mg)*k,op*.86):0,xx=q*w*tw,ii=cl((Math.asin(cl(xx/w,-1,1))/PI+.5)*(NM-1),0,NM-1),i0=min(NM-2,ii|0),bb=mix(LY[i0],LY[i0+1],ii-i0);
  const zt=hh>.002?.019:-.04;fn(S.tg+i,xx+ms*.012,bb+.002,zt);fn(S.tg+NM+i,xx+ms*.012,bb+hh*.55,zt+(hh>.002?.012:0));fn(S.tg+2*NM+i,xx+ms*.012,bb+hh,zt-.004)}
 // the lips: one soft tube all the way round, thinner at the corners
 const k=2*NM-2,cls=1-cl(H/.03,0,1);for(let i=0;i<k;i++){const lo=i>=NM,j=lo?k-i:i,x=UX[j],y=lo?LY[j]:UY[j],pj=i?i-1:k-1,nj=(i+1)%k,X=q=>UX[q>=NM?k-q:q],Y=q=>q>=NM?LY[k-q]:UY[q];let dx=X(nj)-X(pj),dy=Y(nj)-Y(pj);const dl=sqrt(dx*dx+dy*dy)||1;dx/=dl;dy/=dl;const e=abs(j/(NM-1)*2-1),th=(F.lash?(lo?.0185:.0155):lo?.0135:.012)*(1-.42*e*e)*(1+.25*cls),z=Z(x,y)+.009+(lo&&cls?-.002:0);
  for(let q=0;q<6;q++){const a=q/6*2*PI,ca=cos(a),sa=sin(a);pt(S.lip+i*6+q,x-dy*ca*th,y+dx*ca*th,z+sa*th*.95,-dy*ca+x*.6,dx*ca,sa+.2)}}
 // the tip of his tongue, out at the corner while he concentrates
 const to=v[I.to]*(1-cl(mo*5,0,1)),tx=w*.55+ms*.012,ti=Math.round((NM-1)*.72),ty=LY[ti]-.012;ball(S.to,9,6,tx,ty,Z(tx,ty)+.004,.026*to,.026*to,.024*to,to<.05)}
function ball(o,c,r,x,y,z,a,b,d,off){for(let i=0;i<r;i++){const p=PI*i/(r-1),sp=sin(p),cp=cos(p);for(let j=0;j<c;j++){const w=j/c*2*PI,nx=cos(w)*sp,nz=-sin(w)*sp;pt(o+i*c+j,x+nx*a,y+cp*b,off?-.2:z+nz*d,nx/(a||1),cp/(b||1),nz/(d||1))}}}
function cheeks(v){const S=F.S,ck=cl(v[I.ck],0,1.2),pf=cl(v[I.pf],0,1),bl=cl(v[I.bl],0,1);for(const e of[0,1]){const s=e?-1:1,x=s*mix(.235,.215,pf),y=mix(.3+ck*.045,.285,pf),a=.085+.035*pf,z=F.Z(x,y);ball(S.ck+e*54,9,6,x,y,z-.07+.028*ck+.062*pf,a,.062+.04*pf,.07+.012*pf,ck+pf<.04&&bl<.04)}
 const c=F.cc,r=F.red,k=F.sk;for(let i=S.ck*3;i<(S.ck+108)*3;i+=3)for(let j=0;j<3;j++)c[i+j]=mix(k[j],r[j],.12+.88*bl);F.g.attributes.color.needsUpdate=true}
function tears(v,t){const S=F.S,te=cl(v[I.te],0,1);for(let q=0;q<4;q++){const s=q&1?-1:1,h=q>>1,u=(t*.85+h*.5+(s>0?.13:0))%1,x=s*(.17+.035*sin(u*2.6)),y=h&&te<.8?.352:mix(.36,.17,u*u),r=te*(h&&te<.8?.03:.026*min(1,u*5)*min(1,(1-u)*6));ball(S.te+q*35,7,5,x,y,F.Z(x,y)+.012,r*(h&&te<.8?1.6:.85),r*(h&&te<.8?.6:1.3),r*.7,r<.004)}}
function draw(f,v,t){if(!f)return;F=f;const o=f.old,first=o[0]<-9;let any=false;
 if(!f.S.shades&&(first||diff(v,o,KE))){eyes(v);any=true}if(first||diff(v,o,KB)||abs(v[I.es]-o[I.es])>.002){brows(v);any=true}if(first||diff(v,o,KM)||v[I.tr]>.03){mouth(v,t);any=true}if(first||diff(v,o,KC)){cheeks(v);any=true}if(first||v[I.te]>.02||o[I.te]>.02){tears(v,t);any=true}
 if(any){f.g.attributes.position.needsUpdate=true;f.g.attributes.normal.needsUpdate=true;o.set(v)}}
return{FP,I,EMO,FEEL,show,vec,tri,lerp,live,make,draw,NP,ez,rnd}})();
if(typeof module!=="undefined")module.exports=FACE3;
