"use strict";
/* ===== CINE3D · THE LAST LAUGH =====
   Nothing here is random: what happens to the hero after the verdict comes from the very thing he used. LOGIC (js/02d-logic.js) names it in plan.gag
   (glue sticks, water makes slippery, a drum hurts everybody's ears…), and it is acted out here, right after the verdict, on the same set, with the same people.
     GAG.play(X)  the act: gives back how many seconds it lasts (0: there is no room for it, or nothing to laugh about)
     GAG.talk(F,…) the commentator: a football commentator who takes all of this far too seriously. His lines follow what is really done (F.comm; cine3d.js draws them)
   A new gag: add it to G. s: when it begins, x: what play() has. */
const GAG=(()=>{
const pick=(L,h)=>L[(h>>>0)%L.length];
const G={
 // it will not come off his hand: he shakes it, he pulls at it, and now it is on his head
 stick(x,s){const {F,hc,K}=x;x.hold(s,"R");x.act(hc,s,"shake");x.pop(s+.25,"لزقت بيدي!");F.snd(s+.2,"snap");x.act(hc,s+1.1,"pull");x.pop(s+1.3,"فكّيييي!",.9,"#ff8a1e");F.snd(s+1.3,"snap");
  x.item(s+2.1,{m:"head",c:hc});F.snd(s+2.15,"pop");F.addFx("burst",s+2.1,s+2.7,x.head,{s:.5,col:0xffe14d});x.act(hc,s+2.2,"shocked");x.all(s+2.45,"laugh");x.pop(s+2.45,"صارت موضة!",1,"#ff8ad8");x.act(hc,s+3.2,"clasp");return 4},
 // good food does not go to waste: they eat the evidence
 food(x,s){const {F,hc}=x;x.hold(s,"R");x.act(hc,s,"show");x.pop(s+.15,"باقي منها…");x.all(s+.8,"smell");x.say(s+.7,s+2,0,"هذي تنأكل؟");x.item(s+1.7,{m:"poof"});x.all(s+1.6,"eat");F.addFx("debris",s+1.8,s+3,x.head,{s:.35,col:0xe8c078});F.snd(s+1.8,"pop");F.snd(s+2.2,"snap");F.snd(s+2.6,"pop");
  x.act(hc,s+2.1,"shocked");x.pop(s+2.2,"أكلوا الدليل!",1,"#ff8a1e");F.addFx("hearts",s+2.8,s+4,x.headOf(0),{s:.7});return 4},
 // it is still going, and it is LOUD
 noise(x,s){const {F,hc}=x;x.hold(s,"R");F.addFx("notes",s,s+3.4,x.hand,{s:1.4});for(let i=0;i<4;i++){F.addFx("wave1",s+.2+i*.75,s+1.1+i*.75,x.hand,{s:1.2});F.snd(s+.2+i*.75,i%2?"horn":"drum");F.shk.push([s+.25+i*.75,.18,.3])}x.act(hc,s,"dance");x.all(s+.45,"ears");x.pop(s+.4,"طفّوووه!",1,"#ff4b5c");x.pop(s+1.7,"ما يطفي!",1);x.act(hc,s+2.9,"oops");return 4},
 // wet floor: up go his feet
 slip(x,s){return x.flop(s,"زززلقت!","splash1")},
 wet(x,s){const {F,hc}=x;for(let i=0;i<3;i++)F.addFx("splash1",s+i*.35,s+.9+i*.35,x.head,{s:.7});F.snd(s,"water");F.addFx("drip",s+.4,s+4,x.head,{s:1});x.act(hc,s,"shocked");x.pop(s+.2,"شلللخ!",1,"#7ff0ff");x.act(hc,s+1,"shiver");x.all(s+.9,"laugh");x.say(s+1.3,s+2.8,0,"نعيماً!");return Math.max(3.4,1.9+x.flop(s+1.9,"وبعدها زلقت!","splash1"))},
 // the wind he made blows everything about
 wind(x,s){const {F,hc}=x;x.hold(s,"R");for(let i=0;i<4;i++)F.addFx("wave1",s+i*.6,s+1+i*.6,x.at(-2.4+i*.5,1.6),{s:1.4,col:0xdff4ff});F.addFx("bills",s+.2,s+3.4,x.at(-1,2.4),{s:1});F.snd(s,"whoosh");F.snd(s+1.1,"whoosh");x.all(s+.3,"clasp");const p=x.pos(s+1.1);x.item(s+1.1,{m:"fly",to:[p.x+(p.x>0?-7:7),4.6,p.z-1.5],t1:s+2.3,h:1.2});x.item(s+2.4,{m:"poof"});x.act(hc,s+1.05,"reach");x.pop(s+1.2,"ارجعي هنااا!",1,"#ff8a1e");x.act(hc,s+2.5,"wave");x.pop(s+2.6,"مع السلامة…",1);return 3.8},
 // everybody smells it but him; then he does
 smell(x,s){const {F,hc}=x;F.addFx("smell",s,s+4.2,x.hand,{s:1.5});x.act(hc,s,"hips");x.all(s+.35,"cough");x.say(s+.6,s+2,0,"وش هالريحة؟!");x.act(hc,s+1.7,"smell");x.pop(s+1.9,"مني أنا؟",1);return 2.9+x.flop(s+2.9,"أغمى على نفسه!","puff1")},
 // his thobe caught a little fire
 hot(x,s){const {F,hc}=x;F.addFx("smoke",s,s+3.9,x.feet,{s:.9});F.addFx("fire",s+.35,s+2.3,x.feet,{s:.45});F.snd(s,"whoosh");x.act(hc,s,"smell");x.pop(s+.25,"ريحة شواء؟",1);x.all(s+.7,"point");x.say(s+.75,s+2,0,"ثوبك!!");x.act(hc,s+1.15,"panic");x.pop(s+1.3,"حااار حاااار!",1,"#ff4b5c");x.hops(hc,s+1.3,3);
  for(let i=0;i<3;i++)F.addFx("splash1",s+2.35+i*.12,s+3.1+i*.12,x.feet,{s:.9});F.addFx("steam",s+2.4,s+4.2,x.feet,{s:1});F.snd(s+2.35,"water");x.act(hc,s+2.6,"clasp");x.pop(s+2.7,"استوى!",1,"#ffe14d");return 4.1},
 // it was heavier than it looked: straight on to his foot
 heavy(x,s){const {F,hc}=x,p=x.pos(s);x.act(hc,s,"cheer");x.item(s+.35,{m:"drop",from:[p.x+.3,4.4,p.z+.42],to:[p.x+.34,0,p.z+.5],t1:s+.85});F.snd(s+.35,"whoosh");F.snd(s+.62,"boom");F.shk.push([s+.62,.3,.5]);F.addFx("puff1",s+.62,s+1.8,x.feet,{s:.8,col:0xe8e0d0});F.addFx("stars",s+.7,s+3.6,x.head,{s:1});
  x.act(hc,s+.66,"ouch");x.pop(s+.75,"رجليييي!",1,"#ff4b5c");x.hops(hc,s+.85,5);x.all(s+1,"laugh");x.act(hc,s+3,"cry");return 4},
 // a sound of cloth tearing, and everybody looks away (or does not)
 sharp(x,s){const {F,hc}=x;x.act(hc,s,"hips");F.snd(s+.6,"snap");F.addFx("debris",s+.6,s+1.6,x.at(0,1.3),{s:.6,col:0xf8f6f0});x.pop(s+.62,"شررررط!",1.1,"#ff4b5c");x.act(hc,s+.8,"shocked");x.act(hc,s+1.5,"clasp");x.pop(s+1.7,"لا أحد يتحرّك!",1);x.all(s+1.2,"film");x.say(s+2.2,s+3.6,0,"صوّرتها 😂");return 3.9},
 // the rope went round him too: he hops, he sways, down he goes
 tangle(x,s){const {F,hc}=x;x.act(hc,s,"stiff");F.addFx("whirl",s,s+1.1,x.at(0,1),{to:null,s:1});F.snd(s,"snap");x.pop(s+.2,"التفّ عليّ!",1);x.hops(hc,s+1,3);x.pop(s+1.2,"نط… نط…",1);x.all(s+1.4,"laugh");return 2.3+x.flop(s+2.3,"تيمممبر!","puff1")}};
/* X: {F,W,hc,ppl,te,gag,ik,it,win,h0,H} — the film as it stands at the verdict */
function play(X){const {F,W,hc,ppl,gag,ik,it,h0}=X,K=CF.K,s=X.te;if(!G[gag]||!hc||hc.gone||hc.off||CF.posAt(hc,s).y>.06||(hc.ride||[]).length)return 0;
 const now=(CF.stepAt(hc.Q,s)||{}).v||"";if(/^(sleep|faint|sitf|sit|ride|stuck)$/.test(now)&&gag!=="stick"){K.pose(hc,s-.5,"stand")}
 const crowd=ppl.filter(A=>{const c=F.cueOf(A);return c&&!c.gone&&!W.LYING.test((CF.stepAt(c.Q,s)||{}).v||"")&&!(A.sup&&!c.off)}),pos=t=>CF.posAt(hc,t),P=pos(s);
 // (an audience: they look at him, and we see their faces. Nobody turns his back on a joke)
 crowd.forEach((A,i)=>{const c=F.cueOf(A),t=s+.1+i*.1,p=CF.posAt(c,t),y=CF.yawAt(c,t),to=Math.max(-.85,Math.min(.85,Math.atan2(P.x-p.x,Math.max(.4,P.z-p.z+1.6))));if(Math.abs(K.angL(y,to,1)-y)<.35)return;const Y0=c.Y.slice();K.face(c,t,K.angL(y,to,1),.45);const CK=CF.mkCheck(F,W);for(let u=t;u<t+.7;u+=.1)if(CK.clash(c,u,CK.at(c,u),null,1)){c.Y=Y0;break}});
 // (a pose is tried first with the bodies everybody has then; what does not fit is left out)
 const act=(c,t,v)=>{const Q0=c.Q.slice();for(const q of[v].concat(CF.FALL&&CF.FALL[v]||[])){c.Q=Q0.slice();K.pose(c,t,q);const CK=CF.mkCheck(F,W);let bad=false;for(let u=t+.05;u<t+.95&&!bad;u+=.12)bad=!!CK.clash(c,u,CK.at(c,u),null,1);if(!bad)return q}c.Q=Q0;return null};
 const x={F,W,hc,K,P,pos,act,crowd,head:{a:"head",c:hc},hand:{a:"hand",c:hc},feet:{a:"feet",c:hc},
  at:(dx,y)=>({a:"world",p:[P.x+dx,y,P.z+.3]}),headOf:i=>crowd[i]?{a:"head",c:F.cueOf(crowd[i])}:{a:"head",c:hc},
  item:(t,k)=>{if(it)ik(it.id,t,k)},hold:(t,h)=>{if(it)ik(it.id,t,{m:"hand",c:hc,h:h||"R"})},
  pop:(t,w,dy,col)=>F.pop(t,w,{a:"head",c:hc,dy:dy||.95},col||"#ffe14d"),
  say:(t0,t1,i,w)=>{if(crowd[i])F.bub(t0,t1,crowd[i],w)},
  all:(t,v)=>crowd.forEach((A,i)=>act(F.cueOf(A),t+i*.13,v)),
  hops:(c,t,n)=>{K.holdP(c,t);const p=CF.posAt(c,t);for(let i=0;i<n;i++)c.P.push({t:t+(i+1)*.34,x:p.x,z:p.z,y:p.y||0,arc:.3})},
  // up in the air, and flat on his back
  flop:(t,w,fx)=>{const p=CF.posAt(hc,t);x.pop(t+.1,w,1,"#ff8a1e");act(hc,t,"panic");K.holdP(hc,t+.1);hc.P.push({t:t+.55,x:p.x,z:p.z,y:p.y||0,arc:.75});F.snd(t+.1,"whoosh");F.addFx(fx,t+.05,t+1,{a:"feet",c:hc},{s:.7});const got=act(hc,t+.42,"faint")||act(hc,t+.42,"sitf");F.snd(t+.55,"boom");F.shk.push([t+.55,.3,.5]);F.addFx("puff1",t+.55,t+1.8,{a:"feet",c:hc},{s:.9,col:0xe8e0d0});F.addFx("stars",t+.7,t+3.4,{a:"head",c:hc},{s:1});x.all(t+.8,"laugh");return got?2.7:2.2}};
 const n=G[gag](x,s+.25)+.25;F.gag=gag;F.gagT=s;return n}

/* ---------- the commentator ---------- */
const DEED=[[/^(dry|wash|sweep|tidy)$/,["يمسح! يمسح! مهارة ما وراها لأهله!","تنظيف على مستوى عالمي!"]],[/^dress$/,["تبديل! ينزل الثوب القديم ويدخل الجديد!"]],[/^(throw|shoot|roll)$/,["يسدّد من بعييييد!!","رماها… والله أعلم وين!"]],
 [/^(tie|wrap)$/,["عقدة كشّافة! تعلّمها من مقطع!","يربط! الحين لو يعرف يفك!"]],[/^(tape|repair|hammer|plug)$/,["ترقيع! الهندسة السعودية الأصيلة!","يصلّح! والكتالوج في بيتهم!"]],[/^(pull|remove|take|lift)$/,["يسحب! ظهره راح بس الروح عالية!","شدّ! شدّ! شدّ!"]],[/^(push|move|climb)$/,["يدفّ! وين النادي عن هالموهبة؟!","قوة ما توقّعناها من هالجسم!"]],
 [/^(hit|smash|kick|crash|cut)$/,["ضررربة! والحكم ما شاف شي!","عنف! بس عنف له هدف!"]],[/^(give|pay|feed)$/,["تمريرة حريرية!","يعطي بدون ما يسأل! كرم!"]],[/^(pour|spray|fill|extinguish|cool)$/,["صبّ! صبّ! ما يهمّه الفاتورة!","رشّة معلّم!"]],[/^(call|shout|order|say|sorry)$/,["يستعين بصديق!","قرر يتكلم! وهذي خطة بعد!"]],
 [/^(sing|dance|play|cheer|laugh)$/,["استعراض! الجمهور على أعصابه!"]],[/^(cover|put|hang|insert|stake)$/,["حطّها في الصميم!","في المكان المضبوط… إن شاء الله!"]],[/^(blow|fan|suck)$/,["هوااااء! التكييف وصل!"]],[/^(eat|drink)$/,["استراحة بين الشوطين!"]],[/^(lure|distract|scare|chase|catch)$/,["مراوغة! شوف المراوغة!"]],[/^(come|help)$/,["دكّة الاحتياط تتحرّك!"]]];
const ANY=["شوف الحركة! شوووف الحركة!","ما فهمنا الخطة، بس متحمسين!","هذي ما درّسونا إياها!"],
 IN=["نزل أرض الملعب! والجمهور ما يدري ليش!","يتقدّم بثقة ما لها أي سبب!","وصلت الفزعة! الله يستر على الأثاث!"],
 IDEA=["لحظة… عنده فكرة! وهذي أخطر لحظة!","اللمبة ولّعت! غريبة!","يفكّر… أول مرة نشوفها!"],
 END={saved:["قوووووووول!! انحلّت!!","يا سلااااام! وين كنت من زمان؟!","الله عليييك! ارفع راسك!"],absurd_win:["دخلت! شكلها غلط بس دخلت!","محسوبة! الحكم يقول محسوبة!"],chaotic_fail:["يا ساااتر! ضاااعت!","فرصة ضايعة! فرصة ضاااايعة!"],backfire:["في مرماااه! سجّلها في مرماه!!","لا لا لا لا لاااا!"]},
 AFTER={stick:"إصابة لزقيّة نادرة!",food:"الدليل انأكل! القضية انتهت!",noise:"المدرّجات تطالب بالهدوء!",wet:"ملعب مبلول! المباراة خطرة!",slip:"سقط بدون أي احتكاك!",wind:"الطقس يتدخّل في النتيجة!",smell:"إخلاء المدرّجات فوراً!",hot:"اللاعب يشتعل حماس… حرفياً!",heavy:"إصابة في أغلى إصبع!",sharp:"القطات ما تنعرض قبل ١٢ الليل!",tangle:"عرقل نفسه بنفسه!"};
/* o: {who, tIn, tIdea, ops: [[t, op]…], tHit, oc, gag, gt, h0, dur} — never two lines at once, never one that flashes by */
function talk(F,o){const L=[],h=o.h0>>>0,put=(t,s,d)=>{const p=L[L.length-1];if(p&&t<p.t0+1.25)return;if(p&&p.t1>t-.08)p.t1=t-.08;L.push({t0:t,t1:t+(d||2.5),txt:s})};
 put(o.tIn,pick(IN,h));if(o.tIdea-o.tIn>1.3)put(o.tIdea,pick(IDEA,h>>>2));
 const used=new Set();o.ops.forEach(([t,q],i)=>{const e=DEED.find(d=>d[0].test(q.k)),S=e?e[1]:ANY,s=S.find((z,j)=>!used.has(S[(j+h+i)%S.length])),k=s==null?null:S.map((_,j)=>S[(j+h+i)%S.length]).find(z=>!used.has(z));if(k){used.add(k);put(t,k,2.7)}});
 while(L.length&&L[L.length-1].t0>o.tHit-.6)L.pop();if(L.length)L[L.length-1].t1=Math.min(L[L.length-1].t1,o.tHit-.05);
 L.push({t0:o.tHit,t1:o.tHit+2.6,txt:pick(END[o.oc]||END.saved,h>>>3),big:1});if(o.gag&&AFTER[o.gag]){L[L.length-1].t1=Math.min(o.tHit+2.6,o.gt+.6);L.push({t0:o.gt+.7,t1:o.gt+3.6,txt:AFTER[o.gag]})}
 F.comm=L}
return{play,talk,G,DEED,AFTER,END,IN,IDEA,ANY}})();
if(typeof module!=="undefined")module.exports=GAG;
