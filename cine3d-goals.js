"use strict";
/* ===== GOALS: what he is after, not only what his hands do =====
   «اتحكم بالمرور بالعلم والبوق», «انظم الطابور», «اسلي الضيوف»: a plan often names what he wants to come of it, and leaves the how to common sense.
   1) read()  cuts his text into clauses and looks for a goal in each. A clause with a goal becomes a deed of its own below, or the sentence that
              says it with hands (which the ordinary reading then understands); every other clause goes the ordinary way. Without a goal: null.
              What stands after «عشان، لين، قبل، until, before, so» is what it is for: it is never acted as a deed.
   2) make()  the deeds: conduct (he directs the traffic and the queue drives off), crowd (he plays, reads, jokes, warns, makes peace before people,
              puts them in a line, gathers them round him).
   3) release() when a stuck light is put right in any other way, the queue drives off too. */
const CGOAL=(()=>{
const PI=Math.PI,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- words ---------- */
const nrm=s=>LEX.norm(String(s||"")).replace(/[،؛.!؟?,;:«»"“”()]/g," ").replace(/\s+/g," ").trim();
const AR=/[ء-ي]/;
// (the words of a goal live with the other words, js/02a-lex.js: the film, the judge and the card read them alike)
const{V,PEOPLE,CARS,CTRL,re,has,HELP,traffic:TRAFFIC}=LEX.GOAL;
const{THEN,WHY,clauses}=WISH;   // his text in clauses, one deed or one wish each (js/02e-wish.js)
/* ---------- whose, and with what ---------- */
const PERSON=[["العريس|groom","groom"],["العروسه|العروس|bride","bride"],["المدير|مديري|boss|manager","boss"],["الصراف|الكاشير|cashier","cashier_man"],["العم|عمي|uncle","elder"],["ابوي|dad|father","elder"],["امي|mom|mother","mother"],["الطفل|الولد|البزر|kid|child|boy|baby","boy"],["البايع|البياع|salesman|seller","seller"],["الجار|جاري|neighbor","neighbor"],["الشرطي|العسكري|cop|policeman","police"],["العامل|worker","worker"]];
function who(s,W){for(const[r,k]of PERSON)if(has(s,r)){const A=W.A.find(A=>A.k===k||A.k.includes(k));if(A)return A;const P=W.A.filter(A=>A.per&&!A.help);if(P.length===1)return P[0];/* (whoever he calls so is the one the problem is about) */return P.find(A=>A===W.focus)||null}return null}
const beast=(s,W)=>W.A.find(A=>A.ani&&has(s,({dog:"الكلب|الكلاب|كلب|كلاب|dogs?|puppy",cat:"القطه|القطوه|البسه|القط|cats?",camel:"الجمل|الناقه|camels?",sheep:"الخروف|الخرفان|الغنم|sheep",goat:"الماعز|التيس|goats?",fox:"الثعلب|fox",monkey:"القرد|القرود|monkeys?",bird:"الطير|العصفور|الحمام|birds?",hen:"الدجاجه|الدجاج|hen|chickens?"})[A.k]||A.k));
const key=it=>{try{return WIT.keyOf(it)}catch(e){return""}},lab=it=>String(it&&it.label||"").trim();
const LOUD=/horn|whistle|megaphone|drum|speaker|alarm|bell|بوق|صفار|طبل|منبه|جرس|مكب\u0651?ر|سماع/i,CLOTH=/flag|shmagh|towel|scarf|sign|cone|lantern|torch|flash|راية|علم|شماغ|فوط|لوح|فانوس|كشاف|مروحة|مضرب/i,isK=(r,it)=>r.test(key(it)+" "+lab(it));
const FOOD=/^(dates|juice|cake|kabsa|honey|gum|candy|lollipop|fish|coffee|tea)\b|تمر|كبس|كيك|عصير|كرك|شاي|قهوة|عسل|علك|مصاص|حلاو|سمبوس|خبز|رز|فشار|شيبس|ماي|موي|بيض|سندوي|برقر|بيتز/i;
/* his other names for what he picked: the horn he shouts through is a megaphone to one, a loudspeaker to another */
const CALLED=[[/بوق|مكبر/,"مكبر الصوت|مكبر|الميكروفون|مايك|speaker ?phone|megaphone|loud ?speaker|bull ?horn|speaker|horn"],[/راية/,"العلم|علم|الرايه|العلم الابيض|white flag|flag"],[/طبل/,"طبله|الطبله|الطبل|drum"],[/عظم/,"العظمه|bone"]];
const named=(s,it)=>{const l=nrm(lab(it));if(!l)return false;try{if(LEX.item(s,{n:lab(it)},s)>=0)return true}catch(e){}return CALLED.some(([r,w])=>r.test(l)&&has(s,w))};

/* ---------- the goals ----------
   [name, what the clause sounds like, (c) → a deed {rig…} | a sentence for the ordinary reading | null (not here)]
   c: {s the clause, W, f, its: the items it speaks of (else the ones nobody speaks of), P the person in it, B the animal, road: there is traffic, win} */
const say=(c,a,b)=>a+(b!=null?" "+b:"")+(c.its[0]?" "+withIt(c.its):""),withIt=L=>"بـ"+L.map(lab).join(" وبـ"),nm=(A,s)=>A?A.ani?({dog:"الكلب",cat:"القطة",camel:"الجمل",sheep:"الخروف",goat:"الماعز",fox:"الثعلب",monkey:"القرد",bird:"الطير",hen:"الدجاجة"})[A.k]||s:s:s;
const crowd=(st,o)=>c=>({rig:"crowd",k:({play:"play",read:"read",warn:"shout",peace:"wave",talk:"say",line:"wave",gather:"wave",joke:"dance",show:"wave",cheer:"cheer",hush:"say",guard:"shade"})[st]||"wave",style:st,a:c.P||null,...(o||{})});
const people=c=>c.W.A.some(A=>A.per&&A!==(c.W.hero&&c.W.hero.A)&&!/^(faint|sleep)$/.test(A.st0)),PPLW={test:s=>PPLR.test(s)||/(?:^| )(?!معهم$)[^ ]{2,}(?:هم|هن)(?= |$)|(?:^| )them(?= |$)/.test(s)},PPLR=re("(?:^| )(?:و|ب|ل|لل|ع)?(?:"+PEOPLE+")(?= |$)");
const styleOf=(c,d)=>{const i=c.its[0];if(!i)return d;if(isK(/drum|horn|oud|guitar|طبل|بوق|مكب\u0651?ر|عود/i,i))return"play";if(isK(/book|كتاب|جريد|مجل/i,i))return"read";if(isK(FOOD,i))return"serve";return d};
const G=[
 ["traffic",c=>c.road&&TRAFFIC(c.s),
  c=>({rig:"conduct",k:"wave"})],
 ["line",c=>people(c)&&(re(V("نظم|رتب|صف|صفصف|وقف|سوي|خلي|دير|organi[sz]e|arrange|form|make|line|put|manage|control")).test(c.s)&&has(c.s,"الطابور|طابور|بالدور|الدور|صف واحد|السره|السرا|queue|line|in line|a line|the line|lines?")&&!has(c.s,"اللي|clothes")),crowd("line")],
 ["lead",c=>people(c)&&re(V("قود|رشد|دل|وجه|طلع|خرج|خلي|سحب|مرر|وصل|guide|lead|escort|evacuate|direct|take|walk|usher")).test(c.s)&&PPLW.test(c.s)&&has(c.s,"للمخرج|المخرج|برا|بره|برى|للخارج|الباب|للباب|مكان امن|out|outside|exit|the exit|safety|door")||people(c)&&/(?:^| )(?:evacuate|اخلي المكان|اخلي القاعه)/.test(c.s),c=>c.W.A.filter(A=>A.per&&A!==c.f).length?{k:"expel",all:1,v:"lead"}:null],
 ["gather",c=>people(c)&&re(V("جمع|لم|تجمع|gather|collect|round up|assemble")).test(c.s)&&PPLW.test(c.s),crowd("gather")],
 ["busyself",c=>/(?:^| )(?:و)?(?:اشغل|شغلت|الهي|اسلي|نشغل) (?:نفسي|وقتي|عمري|روحي)|(?:keep|kept) (?:myself|me) busy|entertain myself|pass the time/.test(c.s),c=>{const i=c.its[0];return i?isK(/book|كتاب/i,i)?"اقرا "+lab(i):isK(/drum|طبل/i,i)?"اطبل بـ"+lab(i):"العب بـ"+lab(i):"اغني"}],
 ["feedbeast",c=>c.B&&c.its[0]&&re(V("شغل|لهي|هدي|صادق|صالح|رشو|تفاوض|تفاهم|قنع|غدي|عشي|طعم|كل|سكت|ونس|راضي|كسب|distract|calm|befriend|bribe|feed|tame|please|entertain|keep|negotiate|convince|persuade")).test(c.s)||c.B&&c.its[0]&&/make friends|be friends/.test(c.s),c=>isK(/ball|yarn|teddy|كو?رة|كب\u0651?ة|دبدوب/i,c.its[0])?"العب مع "+nm(c.B,"الكلب")+" بـ"+lab(c.its[0]):"اعطي "+nm(c.B,"الكلب")+" "+lab(c.its[0])],
 ["petbeast",c=>c.B&&!c.its[0]&&re(V("هدي|صادق|صالح|راضي|كسب|ونس|calm|befriend|tame|pet")).test(c.s),c=>"اهدي "+nm(c.B,"الكلب")],
 ["serve",c=>people(c)&&c.its[0]&&re(V("ضيف|قدم|وزع|عشي|غدي|طعم|كرم|اكل|رشو|شرب|serve|feed|offer|bribe|treat|hand out|give out|pass out|distribute")).test(c.s)&&(c.P||PPLW.test(c.s)),crowd("serve")],
 ["warn",c=>people(c)&&re(V("حذر|نبه|نذر|بلغ|علم|warn|warning|alert|notify")).test(c.s)&&(c.P||PPLW.test(c.s)||c.its[0]&&isK(LOUD,c.its[0])),crowd("warn")],
 ["amuse",c=>people(c)&&!c.B&&!/ و?(?:عطيت|عطينا|اعطيت|اهديت|جبت|قدمت)\S*(?: |$)/.test(c.s)&&re(V("سلي|لهي|شغل|ونس|رفه|ضحك|رقص|متع|حمس|شجع|فرفش|بسط|entertain|entertaining|distract|amuse|cheer|excite|occupy|keep|make|get|impress|hype|perform")).test(c.s)&&(c.P||PPLW.test(c.s))&&(AR.test(c.s)||/entertain|distract|amuse|occup|impress|hype|perform|keep .*(?:busy|happy|entertained|party)|cheer .* up|make .*(?:laugh|dance|smile|happy)|get .*(?:dancing|laughing)/.test(c.s)),
  c=>crowd(re(V("رقص|dance|dancing")).test(c.s)?"play":/(?:^| )[وب]?[اني]?ضحك|laugh/.test(c.s)?"joke":/(?:^| )[وب]?[اني]?(?:شجع|حمس)|hype|cheer/.test(c.s)?"cheer":styleOf(c,"joke"))(c)],
 ["letplay",c=>people(c)&&/(?:^| )(?:و)?(?:اخلي|خليت|نخلي|خلي)(?:هم)? .*(?:يلعبون|يضحكون|يرقصون|ينبسطون|يستانسون|يونسون)|(?:^| )(?:و)?(?:اخليهم|خليتهم|نخليهم) (?:يلعبون|يضحكون|يرقصون|ينبسطون)/.test(c.s),c=>crowd(styleOf(c,/يرقص/.test(c.s)?"play":"joke"))(c)],
 ["perform",c=>people(c)&&re(V("طبل|غني|رقص|عزف|sing|dance|play|drum|perform")).test(c.s)&&PPLR.test(c.s)||people(c)&&/(?:^| )(?:و)?(?:اسوي|سويت|اشغل) (?:موسيقي|حفله|جو)|be the dj|play (?:some )?music|make (?:some )?music/.test(c.s),crowd("play")],
 ["hail",c=>/(?:^| )(?:و)?(?:الوح|لوحت|اشر|اشرت|wave|waving|signal|hail) .*(?:للباص|للتاكسي|للسواق|للسايق|للحافله|the bus|a taxi|the driver|a cab)/.test(c.s),c=>({rig:"crowd",k:"wave",style:"signal"})],
 ["ladder",c=>/(?:^| )(?:و)?(?:اطلع|طلعت|اصعد|صعدت|نطلع) (?:فوق |علي )?(?:ب|علي |ع)?السلم/.test(c.s),c=>"تسلقت السلم"],
 ["party",c=>people(c)&&/(?:keep|get) the party|start the party|(?:اكمل|اشعل|احيي|احمي) (?:الحفله|الجو)/.test(c.s),crowd("play")],
 ["story",c=>people(c)&&(re(V("حكي|قص|قول|سولف|tell|read")).test(c.s)&&has(c.s,"قصه|قصص|سالفه|سوالف|حكايه|story|stories|jokes?|نكته|نكت")),c=>crowd(has(c.s,"نكته|نكت|jokes?")?"joke":"read")(c)],
 ["cover",c=>people(c)&&(/(?:^| )(?:و)?(?:اضيع|ضيعت|نضيع|اغير|غيرت|اصرف) (?:السالفه|الموضوع|الجو)|change the (?:subject|topic)|cover (?:up )?the (?:noise|sound|smell)|laugh it off/.test(c.s)),c=>crowd(styleOf(c,"joke"))(c)],
 ["peace",c=>people(c)&&(re(V("صالح|تصالح|صادق|ستسلم|اعتذر|عتذر|راضي|surrender|apologi[sz]e|befriend|reconcile")).test(c.s)||/make peace|make friends|say sorry|(?:اسوي|سويت) صلح|(?:^| )و?(?:ارفع|رفعت) (?:الرايه|العلم) (?:البيض(?:ا|اء)?|الابيض)|(?:raise|wave) (?:the|a) white flag$/.test(c.s))&&!c.B,c=>crowd("peace",{k:/عتذر|sorry|apolog/.test(c.s)?"sorry":"wave"})(c)],
 ["persuade",c=>people(c)&&(re(V("قنع|تفاهم|تفاوض|ترجي|فاوض|convince|persuade|negotiate|reason")).test(c.s)||/talk .* into/.test(c.s)||/(?:^| )(?:و)?(?:اسولف|سولفت|اتكلم|تكلمت|اهرج|اكلم|chat|talk|speak) (?:معهم|مع |with|to )/.test(c.s)&&PPLW.test(c.s.replace(/ معهم/," الناس")))&&!c.B,c=>crowd("talk",{k:/ترجي|ترجو|\bbeg/.test(c.s)?"beg":"say"})(c)],
 ["calmall",c=>people(c)&&re(V("هدي|طمن|روق|سكت|calm|reassure|quiet|hush|relax")).test(c.s)&&PPLW.test(c.s)&&!c.B,crowd("hush")],
 ["shield",c=>people(c)&&c.its[0]&&re(V("حمي|ستر|protect|shield|shelter")).test(c.s)&&PPLW.test(c.s)&&!c.B,crowd("guard")],
 ["signal",c=>re(V("شر|شير|لوح|لوح|عطي|سوي|رسل|طلب|signal|wave|waving|send|flag|call|ask|get|scream|shout|yell|صيح|صرخ|نادي|scream")).test(c.s)&&HELP.test(c.s)&&(c.its[0]||/اشاره|اشر|الوح|لوحت|signal|wave|sos|scream|shout|yell|اصيح|اصرخ|انادي/.test(c.s))&&!c.its.some(i=>/^(phone|nokia)$/.test(key(i))),c=>({rig:"crowd",k:"wave",style:"signal",then:/come back|يرجع/.test(c.s)?null:"وجا العامل وصلح المشكلة"})],
 ["cross",c=>/(?:^| )(?:و)?(?:اعبر|عبرت|نعبر|اعدي|عديت|اقطع|قطعت) (?:الشارع|الطريق|للجهه|الجهه)|cross the (?:street|road)/.test(c.s),c=>"امشي للجهة الثانية"],
 ["escape",c=>/(?:^| )(?:و)?(?:اتهرب|تهربت|اتسلل|تسللت|انحاش|انحشت|اتخبي منه)(?= |$)|sneak (?:out|away|off)|slip away|get out of (?:here|it)/.test(c.s),c=>"اهرب"],
 ["mute",c=>/(?:^| )(?:و)?(?:اكتم|كتمت|اسكت|اوقف) (?:صوت )?(?:الجوال|التلفون|المنبه|السماعه|الجهاز|الصوت)|mute|silence the/.test(c.s),c=>"اطفي "+(c.f.per?"الجوال":"الجهاز")],
 ["lookup",c=>/(?:^| )(?:و)?(?:ادور|دورت|ابحث|بحثت|اسال|اشوف|look up|search|google|find)(?: |$).*(?:وصفه|طريقه|حل|مقطع|يوتيوب|قوقل|recipe|tutorial|how to|solution|video)/.test(c.s),c=>"اقرا من "+(c.its[0]?lab(c.its[0]):"الجوال")],
 ["rescue",c=>/(?:^| )(?:و)?(?:انقذ|انقذت|ننقذ|اسعف|rescue|save)(?=ت?ه?ا?ه?م? )/.test(c.s)&&c.its[0],c=>{const t=typeof WIT!=="undefined"&&WIT.how(c.sc,c.its[0]);return t||null}],
 /* he says what should come of it, and not what his hands do: the thing does here what it is good for (js/02e-wish.js) */
 ["wish",c=>c.its[0]&&!c.known&&WISH.is(c.s,c.sc),c=>c.its.slice(0,2).map(i=>WIT.how(c.sc,i,c.s)).filter(Boolean).join(" ثم ")||null]];

/* the same goals as steps of the online director: (his thing, the one person it is for) -> a deed */
const STEP={conduct:()=>({rig:"conduct",k:"wave"})};Object.entries({entertain:"joke",lineup:"line",gather:"gather",warn:"warn",makepeace:"peace",convince:"talk",calmall:"hush",treat:"serve",signal:"signal"}).forEach(([k,st])=>{STEP[k]=(it,P)=>{const c={its:it?[it]:[],P};return crowd(k==="entertain"?styleOf(c,"joke"):st)(c)}});
/* ---------- the reading ---------- */
function find(cx,c){for(const[name,t,f]of G){let ok=false;try{ok=t(c)}catch(e){ok=false}if(!ok)continue;const r=f(c);if(r)return{name,r}}return null}
const ROAD=/^(street|parking)$/;
/* → the deeds, or null: there is no goal in it and the ordinary reading is right. rp(text, props) is that reading */
function read(plan,W,props,o){const text=String(plan&&plan.text||"").slice(0,240);if(!text.trim()||typeof LEX==="undefined")return null;const f=W.focus,L=WISH.plain(o.sc,props,text).q.filter(q=>!q.drop);if(!L.length)return null;
 const road=ROAD.test(W.spec&&W.spec.place||"")||W.A.some(A=>A.k==="traffic_light"),said=props.filter(p=>L.some(q=>named(q.s,p))),free=props.filter(p=>!said.includes(p));let any=0;
 L.forEach(q=>{const own=props.filter(p=>named(q.s,p)),c={s:q.s,W,f,sc:o.sc,win:o.win,road,its:own,P:who(q.s,W),B:beast(q.s,W),/* (words the reader knows as a deed of their own are no wish) */known:typeof READ!=="undefined"&&READ.idiom(q.txt,W)!==q.txt};let g=find(null,Object.assign({},c,{s:q.main}));if(!g&&q.s!==q.main){/* (what it is for is the goal: «ارفع الراية عشان السيارات توقف») */const h=G[0];if(h[1](c))g={name:h[0],r:h[2](c)}}
  // (an item he picked and says nothing about belongs to the goal)
  if(!g&&free.length&&!own.length){const c2=Object.assign({},c,{s:q.main,its:free});/* (the phone is for whoever he rings next) */g=find(null,c2);if(g)c.its=free}
  if(g){any=1;q.g=g;q.its=c.its.length?c.its:free.splice(0);if(!own.length&&L.length>1){const t=q.its.filter(p=>/^(phone|nokia)$/.test(key(p)));if(t.length){q.its=q.its.filter(p=>!t.includes(p));free.push(...t)}}}});
 // (up the ladder and then at it: one deed, and the ordinary reading knows it)
 if(!any||L.length>1&&L.every(q=>!q.g||q.g.name==="ladder"))return null;
 const out=[];let i=0,w=0;const push=R=>{(R||[]).forEach(x=>{x.w=w++;out.push(x)})};
 while(i<L.length){const q=L[i];if(!q.g){const run=[];while(i<L.length&&!L[i].g)run.push(L[i++]);const t=run.map(r=>r.txt).join(" ثم "),P=props.filter(p=>run.some(r=>named(r.s,p)));push(o.rp(t,P));continue}
  i++;const r=q.g.r,cap=q.txt.replace(/\s+/g," ").trim();
  if(typeof r==="string"){const n=W.A.length,G2=o.deep?null:read({text:r},W,q.its,{...o,deep:1}),R=(G2||o.rp(r,q.its)||[]).filter(x=>!x.un||x.it);if(!R.length){W.A.length=n;push(o.rp(q.txt,q.its));continue}R.forEach((x,j)=>{x.cap=j?"":cap;x.goal=q.g.name});R[0].cap=cap;push(R);continue}
  const op=Object.assign({it:q.its[0]||null,it2:q.its[1]||null,tgt:null,b:null,cap,goal:q.g.name,more:q.its.slice(2)},r);if(op.rig&&op.a===undefined)op.a=null;push([op]);
  if(r.then&&o.win&&i>=L.length){const R=o.rp(r.then,[]);(R||[]).forEach(x=>{x.aux=1});push(R)}}
 // (one performance said in two breaths is one performance)
 for(let j=out.length-1;j>0;j--){const a=out[j-1],b=out[j];if(!a.goal||a.goal!==b.goal||a.rig!==b.rig||a.style!==b.style||!/^(conduct|crowd)$/.test(a.rig||""))continue;const I=[a.it,a.it2,...(a.more||[]),b.it,b.it2,...(b.more||[])].filter((x,i,z)=>x&&z.indexOf(x)===i);[a.it,a.it2]=[I[0]||null,I[1]||null];a.more=I.slice(2);a.a=a.a||b.a;a.cap=a.cap+" و"+b.cap.replace(/^و/,"");out.splice(j,1)}
 if(!out.length)return null;out.goal=1;out.said={};return out}

/* ---------- the queue drives off ---------- */
/* car by car from t: each speeds up, and is out of the picture on the right. → when the last one is gone */
function drive(F,W,t,o){o=o||{};const jx=W.env.jx;if(!jx)return t;const L=W.A.filter(A=>A.fam==="vehicle"&&!A.help&&Math.abs(A.yaw||0)<.2&&Math.abs(A.z)<1&&A.x<jx[0]).sort((a,b)=>b.x-a.x);let te=t;F.go=t;F.goMine=t+L.length*1.25-.2;
 L.forEach((A,i)=>{const c=F.cueOf(A);if(!c||c.gone)return;const t0=t+.35+i*1.25,p=CF.posAt(c,t0),v=9,a=2.6,K=[];for(let u=0;u<5.2;u+=u<1.2?.12:.3){const s=u<v/a?a*u*u/2:v*(u-v/a/2);K.push([t0+u,s]);if(p.x+s>27)break}
  const rid=(A.riders||[]).map(r=>F.cueOf(r)).filter(q=>q&&!q.off);[c].concat(rid).forEach(q=>{const b=CF.posAt(q,t0);CF.K.holdP?CF.K.holdP(q,t0):0;while(q.P.length>1&&q.P[q.P.length-1].t>t0)q.P.pop();q.P.push({t:t0,x:b.x,z:b.z,y:b.y});K.forEach(([tt,s])=>{if(s>0)q.P.push({t:tt,x:b.x+s,z:b.z,y:b.y})})});
  const e=K[K.length-1][0];[c].concat(rid).forEach(q=>{(q.hid=q.hid||[]).push([e,1e9]);q.away=e});
  F.snd(t0,"roar");F.addFx("puff1",t0,t0+1.5,{a:"world",p:[p.x-W.box(A).hx,.4,p.z]},{col:0x9a9aa6,s:.8});rid.forEach((q,j)=>{if(j)return;const s=stepV(q,t0);if(s==="sleep")CF.K.pose(q,t0-.5,"shocked");CF.K.pose(q,t0+.35,"cheer");if(!o.mute)F.bub(t0+.25,t0+1.75,q.A,i?"وش صار؟ مشينا؟!":"كفوووو! مشينا!")});te=Math.max(te,e)});
 return te}
const stepV=(c,t)=>{const s=CF.stepAt(c.Q,t);return s?s.v:""};
/* whoever has left with his car is no longer among those the rest of the film looks at */
function gone(F,W,bump){W.A.slice().forEach(A=>{const c=F.cueOf(A);if(!c||c.away==null||A===W.focus)return;c.gone=1;const i=W.A.indexOf(A);if(i>=0)W.A.splice(i,1)});if(bump)bump()}
/* the light is right again, whoever did it: they all drive off (unless somebody stands in the road) */
function release(F,W,t,hc){const jx=W.env.jx;if(!jx||F.go!=null)return;const IN=(c,z0,z1)=>{for(let u=t+.6;u<t+7;u+=.4){const p=CF.posAt(c,u);if(p.z>z0&&p.z<z1&&p.x>-9)return true}return false},L=F.cues.filter(c=>c.A.per&&!c.gone&&!(c.A.sup&&!c.off));
 if(L.some(c=>IN(c,-6,-2.9)))return;const mine=L.some(c=>IN(c,-2.2,1.95));if(mine||W.A.some(A=>A.help&&A.fam==="vehicle")){F.go=t+1;F.goMine=Infinity;return}drive(F,W,t+1)}

/* ---------- the deeds ---------- */
function make(K){const{X,E,goTo,clean,best,free,result,squish,cq,at,dbg,bump,W,F,H,hc,f,win,ops,yaw0,P0}=K,{pose,face,holdP,posAt,yawAt}=P0,walk=CF.K.walk;
 const still=(P,t0,t1,yw,pt,who,k,key,co,dm)=>{const g=CF.fitD(P,yw,pt,32),l=[g.c[0],Math.min(g.c[1]*.96,2.6),g.c[2]],d=Math.max(dm||5.8,g.d*(k||1.06));F.shots.push({t0,t1,a:CF.goodShot(W,l,yw,pt,d*1.03,32,who),b:CF.goodShot(W,l,yw+3,pt-1,d*.97,32,who),who,co:co||[],key})};
 const its=op=>[op.it,op.it2].concat(op.more||[]).filter(p=>p&&!p.quiet&&X.IT[p.id]),hold=(it,t,h)=>{if(!it)return;X.ik(it.id,t,{m:"hand",c:hc,h:h||"R"});if(h==="L")X.held2=it.id;else X.held=it.id},tag=(it,t)=>F.tags.push({t0:t,t1:t+1.6,id:it.id,txt:lab(it)});
 const toot=(t,n,big)=>{for(let i=0;i<n;i++){const u=t+i*.42;F.snd(u,"horn");F.addFx("wave1",u,u+.8,{a:"head",c:hc},{s:big||1.2})}};
 const cur=c=>{const s=CF.stepAt(c.Q,1e8);return s?s.v:c.A.st0};

 /* ---- he directs the traffic ---- */
 function conduct(op,oi){if(at(X.t).y>.06)return false;const L=its(op),loud=L.find(i=>isK(LOUD,i)),cloth=L.find(i=>i!==loud)||null,J=W.env.jx,C=[];
  if(J)for(const[x,z]of[[5.5,2.7],[5.1,2.9],[5.9,2.9],[4.6,2.8],[6.3,2.6],[4.0,3.0],[3.4,3.0]])C.push({x,z,a:-1.05});
  const cars=W.A.filter(A=>A.fam==="vehicle"&&cq(A)),b=J?null:W.box(cars[0]||f);if(!J)for(const r of[2.2,2.8,3.4])for(const s of[1,-1])for(const dz of[1.4,2.2,.6,2.8])C.push({x:b.x+s*(b.hx+r-1),z:Math.min(3.1,b.z+dz),a:-s*.95});
  const sl=W.actSl(H.I,"wave"),D=C.filter(q=>Math.abs(q.x)<8.4&&W.free(q.x,q.z,.5,[])&&W.posedFree(q.x,q.z,q.a,sl,[]));if(!D.length){dbg("conduct: no place");return false}
  const r=best(Math.min(10,D.length),v=>{const q=D[v],t0=X.t;free(t0);const ta=goTo(H,hc,t0+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false);return ta==null?null:{bad:clean([hc],t0,ta+.3,2),t0,ta,q}});if(!r)return false;
  const{t0,ta,q}=r;let t=ta;const near=[];E.tall(hc,ta,ta+.5,near);near.push([q.x,4.5,q.z],[q.x+1.7,1,q.z]);if(J)near.push([-1.6,0,-.1],[.6,3.4,-.1]);else near.push([b.x-1.4,0,b.z],[b.x+1.4,b.y1+.3,b.z]);
  // 1) everybody looks here
  if(loud){hold(loud,t-.05,"R");tag(loud,t);pose(hc,t,"whistle",1);toot(t+.25,3,1.5);F.pop(t+.3,isK(/مكبر|megaphone/i,loud)?"انتبااااه!":"طووووط!",{a:"head",c:hc,dy:.9},"#ffe14d");F.bub(t+.95,t+2.3,H,"انتبهوا لي! أنا الإشارة!")}
  else{pose(hc,t,"shout",1);F.snd(t+.2,"pop");F.addFx("wave1",t+.1,t+1.2,{a:"head",c:hc},{s:1.4});F.bub(t+.15,t+1.6,H,"انتبهوا لي! أنا الإشارة!")}
  W.A.filter(A=>A.per&&A!==H&&cq(A)&&!/^(faint)$/.test(cur(cq(A)))).forEach((A,i)=>{const c=cq(A);if(!A.sup&&!A.I.R.seated)face(c,t+.5+i*.1,cl(Math.atan2(q.x-A.x,q.z-A.z),-1.45,1.45),.3);if(!A.sup)pose(c,t+.6+i*.1,"stand")});
  t+=2.0;
  // 2) those stop, and these come
  pose(hc,t,"stop",1);face(hc,t,J?cl(yawAt(hc,t)+1.7,-1.2,1.2):yawAt(hc,t),.3);F.pop(t+.1,"قف!",{a:"hand",c:hc},"#ff4b5c");F.snd(t+.1,"boom");if(win&&J)F.snd(t+.35,"screech");if(cloth&&!loud){hold(cloth,t-.02,"R")}
  still(near,t0,t+1,J?-8:cl(yaw0*.3,-18,18),11,[H],1.04,[ta,t+.9],[],7);t+=1.0;
  if(cloth){if(loud)hold(loud,t-.03,"L");hold(cloth,t-.03,"R");tag(cloth,t)}face(hc,t,q.a,.3);pose(hc,t,"wave",1);F.snd(t+.05,"whoosh");F.pop(t+.15,"أنت… امش!",{a:"head",c:hc,dy:.9},"#3ddc84");if(loud)toot(t+.1,1,1);
  const wide=[];E.tall(hc,t,t+1,wide);
  if(win){let te=t+2.4;const tg=t+.2;if(J){te=Math.max(te,drive(F,W,tg)-1.1);wide.push([-9,0,-.1],[-8,3.2,-.1],[8.5,0,-4],[8.5,3,-4],[4.7,5.6,-2])}else{const m=cars[0];wide.push([b.x-2.6,0,b.z],[b.x+2.6,b.y1+.6,b.z]);if(m)squish(m,t+.5,.08);cars.slice(0,3).forEach((A,i)=>{const w=W.box(A);F.snd(t+.7+i*.35,"horn");F.pop(t+.75+i*.35,"بيب بيب!",{a:"world",p:[w.x,w.y1+.6,w.z]},"#7ff0ff")})}
   for(let u=t+.9;u<te-.4;u+=1.5){pose(hc,u,"wave",1);if(loud)toot(u+.2,1,.9)}F.pop(t+1.9,"اللي بعده!",{a:"head",c:hc,dy:.9},"#ffe14d");W.A.filter(A=>A.per&&!A.sup&&A!==H&&cq(A)&&!A.I.R.seated).forEach((A,i)=>pose(cq(A),t+1.6+i*.15,"clap"));
   still(wide,t,te,J?4:cl(yaw0*.3,-16,16),J?15:11,[H],J?.98:1.04,[t+.1,te-.2],[],J?10:6);pose(hc,te-.1,"stand");if(J)gone(F,W,bump);result(f,te-.5,oi);X.t=te+.05;return true}
  // (nobody listens to him)
  if(J)wide.push([-7,0,-.1],[-6,3.2,-.1],[6,5,-2]);else wide.push([b.x-2.4,0,b.z],[b.x+2.4,b.y1+.6,b.z]);cars.slice(0,3).forEach((A,i)=>{const w=W.box(A);[.5,1.1].forEach(d=>{F.snd(t+d+i*.2,"horn");F.pop(t+d+i*.2,"بييييب!",{a:"world",p:[w.x,w.y1+.7,w.z]},"#ff8a1e")});squish(A,t+.6+i*.2,.06)});const m=W.A.find(A=>A.per&&A!==H&&cq(A));if(m)F.bub(t+1.0,t+2.5,m,"أنت منو أصلًا؟!");pose(hc,t+1.4,"shocked",1);
  still(wide,t,t+2.7,J?4:cl(yaw0*.3,-16,16),13,[H],1.0,[t+.1,t+2.5],[],J?9:6);result(f,t+2.0,oi);X.t=t+2.75;pose(hc,X.t,"stand");return true}

 /* ---- something for people: he plays, reads, jokes, warns, makes peace, puts them in a line ---- */
 const ST={play:{P:it=>it&&isK(/drum|طبل/i,it)?"drum":it&&isK(/horn|بوق|مكب\u0651?ر/i,it)?"whistle":"sing",fx:"notes",r:["dance","clap","dance2"],w:["يا سلااام!","هيّا كلنا!"],s:"drum",hi:"يلا يا جماعة!"},joke:{P:it=>"dance2",fx:"stars",r:["laugh"],w:["ههههههه!","شوفوني!"],s:"pop",hi:"اسمعوا هالنكتة!"},read:{P:it=>it?"read":"talk",fx:"sparkle",r:["look","clap"],w:["كان يا ما كان…","وبعدين؟"],s:"tick",hi:"اجلسوا أحكيكم سالفة"},show:{P:()=>"show",fx:"sparkle",r:["look","clap"],w:["شوفوا!"],s:"pop",hi:"شوفوا وش معي!"},cheer:{P:()=>"cheer",fx:"confetti",r:["cheer","clap"],w:["قدّها وقدود!"],s:"pop",hi:"أنتم قدّها!"},warn:{P:it=>it&&isK(LOUD,it)?"whistle":"shout",fx:"wave1",r:["shocked","stand"],w:["انتبهوا!"],s:"horn",hi:"ابعدوا! خطر!"},peace:{P:()=>"wave",fx:"hearts",r:["laugh","clap"],w:["السلام عليكم!"],s:"magic",hi:"خلاص نتصالح؟"},talk:{P:()=>"talk",fx:"sparkle",r:["think","laugh"],w:["اسمعني بس…"],s:"tick",hi:"خلّنا نتفاهم"},hush:{P:()=>"sorry",fx:"sparkle",r:["stand","clap"],w:["روقوا روقوا"],s:"magic",hi:"كل شي تحت السيطرة"},serve:{P:()=>"give",fx:"hearts",r:["eat","clap"],w:["سمّوا!"],s:"pop",hi:"تفضّلوا، حيّاكم!"},guard:{P:()=>"show",fx:"sparkle",r:["shiver","clap"],w:["ورايَ!"],s:"whoosh",hi:"خلّكم وراي!"},line:{P:it=>it&&isK(LOUD,it)?"whistle":"point",fx:"wave1",r:["stand"],w:["واحد ورا الثاني!"],s:"horn",hi:"كل واحد بدوره!"},gather:{P:()=>"wave",fx:"wave1",r:["stand"],w:["تعالوا تعالوا!"],s:"pop",hi:"تجمّعوا عندي!"},signal:{P:()=>"wave",fx:"wave1",r:["look"],w:["هنااا! فزعة!"],s:"horn",hi:"يا هووو! ساعدونا!"}};
 function crowdDo(op,oi){const S=ST[op.style]||ST.show,p0=at(X.t);if(p0.y>.06)return false;const L=its(op),it=L[0],lie=A=>/^(faint|sleep)$/.test(cur(cq(A))),all=W.A.filter(A=>A.per&&A!==H&&cq(A)&&!cq(A).gone&&!(cq(A).hid||[]).some(h=>h[1]>1e8)&&!lie(A)),GR=op.a&&cq(op.a)?[op.a]:all.slice(0,6);if(!GR.length&&op.style!=="signal")return false;
  const pos=A=>posAt(cq(A),X.t),M=GR.length?GR.map(pos):[{x:f.x,z:f.z}],cx=M.reduce((s,q)=>s+q.x,0)/M.length,cz=M.reduce((s,q)=>s+q.z,0)/M.length,PS=S.P(it),sl=W.actSl(H.I,PS),C=[];
  for(let r=1.7;r<=5;r+=.4)for(let k=0;k<20;k++){const a=k/20*2*PI,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r*.7;if(Math.abs(x)>8.2||z>3.1||z<-2.6)continue;const yw=op.style==="signal"?(x<0?-.5:.5):cl(Math.atan2(cx-x,cz-z),-1.3,1.3);if(!W.free(x,z,.5,[])||!W.posedFree(x,z,yw,sl,[]))continue;const back=Math.abs(Math.atan2(cx-x,cz-z))>1.7&&op.style!=="signal",hides=M.some(m=>Math.abs(m.x-x)<1&&z>m.z+.2);C.push({x,z,a:yw,s:(1-(W.seen?W.seen(x,z,[]):1))*4+(hides?3:0)+(back?2:0)+Math.max(0,.15-Math.cos(yw))*3+hyp(x-p0.x,z-p0.z)*.1+Math.abs(r-2.8)*.4})}
  C.sort((a,b)=>a.s-b.s);if(!C.length){dbg("crowd: no place");return false}
  const r=best(Math.min(12,C.length),v=>{const q=C[v],t0=X.t;free(t0,it&&it.id);const ta=goTo(H,hc,t0+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false);return ta==null?null:{bad:clean([hc],t0,ta+.4,2),t0,ta,q}});if(!r)return false;
  const{t0,ta,q}=r,D=3.0,P=[];E.tall(hc,ta,ta+.5,P);P.push([q.x,4.4,q.z]);
  L.slice(0,2).forEach((i,j)=>{hold(i,ta-.05,j?"L":"R");tag(i,ta+j*.3)});pose(hc,ta,PS,1);F.bub(ta+.1,ta+1.6,H,S.hi);for(let i=0;i<3;i++){F.snd(ta+.3+i*.6,S.s);if(S.fx!=="confetti")F.addFx(S.fx,ta+.2+i*.7,ta+1.4+i*.7,{a:S.fx==="wave1"||S.fx==="notes"?"head":"hand",c:hc},{s:1})}S.w.forEach((w,i)=>F.pop(ta+1.5+i*.6,w,{a:"head",c:hc,dy:.9},"#ffe14d"));if(PS!=="read"&&PS!=="talk")pose(hc,ta+1.5,PS,1);
  let te=ta+D;const can=A=>!A.sup&&!A.I.R.seated&&!A.slot&&!(A.y>.05);
  GR.forEach((A,i)=>{const c=cq(A),m=pos(A);if(can(A))face(c,ta+.35+i*.1,cl(Math.atan2(q.x-m.x,q.z-m.z),-1.5,1.5),.35);M[i]&&P.push([m.x-.5,0,m.z],[m.x+.5,(m.y||0)+3.4,m.z])});
  if(win){if(/^(line|gather)$/.test(op.style)){// (they walk to their places)
    const mv=GR.filter(can),K0=mv.map(A=>{const c=cq(A);return[c.P.slice(),c.Y.slice(),c.Q.slice()]}),slots=[];
    const tryAt=(ax,az,dx,dz)=>{const S2=mv.map((A,i)=>({x:ax+dx*i,z:az+dz*i}));if(S2.some(s=>Math.abs(s.x)>8.4||s.z>3.1||s.z<-3||!W.free(s.x,s.z,.45,mv)||hyp(s.x-q.x,s.z-q.z)<1.1))return false;const O=mv.slice().sort((a,b)=>pos(a).x*Math.sign(dx||1)-pos(b).x*Math.sign(dx||1));let t=ta+1.0,ok=true;O.forEach((A,i)=>{if(!ok)return;const c=cq(A),m=pos(A),w=W.path({x:m.x,z:m.z},S2[i],mv);if(!w){ok=false;return}const t1=walk(c,ta+.95+i*.25,w,2.7,"walk");pose(c,t1,"stand");face(c,t1,op.style==="line"?Math.atan2(-dx,-dz):cl(Math.atan2(q.x-S2[i].x,q.z-S2[i].z),-1.5,1.5),.25);t=Math.max(t,t1)});if(ok&&clean(O.map(cq),ta+.9,t+.3,3)<=3){O.forEach((A,i)=>{slots.push([A,S2[i]])});te=Math.max(te,t+.9);return true}mv.forEach((A,i)=>{const c=cq(A);[c.P,c.Y,c.Q]=K0[i].map(k=>k.slice())});return false};
    if(mv.length>1){let ok=false;const sx=q.x>cx?-1:1;for(const s of[sx,-sx])for(const z of[q.z,q.z-.7,q.z+.6,1.6,2.4,.6]){for(const g of[1.7,2.4,3.1])if(!ok)ok=op.style==="line"?tryAt(q.x+s*g,z,s*1.25,0):tryAt(q.x+s*g*.9,z,s*.75,.9)||tryAt(q.x+s*g*.9,z+.6,s*.75,-.9)}}
    slots.forEach(([A,s])=>{P.push([s.x-.4,0,s.z],[s.x+.4,3.3,s.z]);if(E.settle)E.settle(A,cq(A),te)});if(slots.length)bump()}
   GR.forEach((A,i)=>{const c=cq(A),t=(/^(line|gather)$/.test(op.style)?te-.7:ta+1.1)+i*.13;if(can(A)||A.at&&!A.sup)S.r.slice(0,2).forEach((v,j)=>{const u=S.r[(i+j)%S.r.length];pose(c,t+j*1.0,W.posedFree(posAt(c,t).x,posAt(c,t).z,yawAt(c,t),W.actSl(A.I,u),[A])?u:"stand")});A.st0=/^(angry|panic|cry|sweat|shocked)$/.test(A.st0)&&A!==f?"clap":A.st0});
   const m=GR[0];if(m&&op.style!=="signal")F.bub(ta+1.7,ta+3.0,m,F.say("crowd.yes"));if(op.style==="peace"||op.style==="serve")F.addFx("hearts",ta+1.4,ta+3,{a:"head",c:cq(GR[0]||H)},{s:.9})}
  else{GR.forEach((A,i)=>{if(can(A))pose(cq(A),ta+1.2+i*.13,i%2?"angry":"cross")});if(GR[0])F.bub(ta+1.5,ta+2.9,GR[0],F.say("crowd.no"));pose(hc,te-.7,"shocked",1)}
  // (he puts what he holds away again, or it is handed over)
  still(P,t0,te+.1,cl(yaw0*.3,-18,18),12,[H].concat(GR.slice(0,3)),1.04,[ta,te-.1]);pose(hc,te,"stand");result(op.a||f,te-.6,oi);X.t=te+.15;return true}
 /* ---- a place to park: he waits by one of the parked cars, it drives off, and in goes his car (round the corner, out of the picture, and back in from that side), he guiding it in ---- */
 function park(op,oi){if(at(X.t).y>.06)return false;const car=A=>A&&A.fam==="vehicle"&&cq(A)&&!cq(A).gone&&!A.sup,M=car(op.a)?op.a:car(f)?f:W.A.find(A=>car(A)&&A.riders.length);if(!M)return false;
  const bm=W.box(M),nose=Math.cos(M.yaw)>=0?1:-1,alone=(A,s)=>!W.A.some(B=>{if(B===A||B===M||B.per||W.FLAT.test(B.k)||B.sup)return false;const b=W.box(B),a=W.box(A);return Math.abs(b.z-a.z)<b.hz+a.hz-.1&&(b.x-a.x)*s>0});
  const C=[];W.A.filter(A=>car(A)&&A!==M&&!A.riders.length&&Math.abs(Math.sin(A.yaw))<.4).forEach(A=>{for(const s of[1,-1])if(alone(A,s)){const b=W.box(A);const out=(B,x,z)=>(x-B.x)*s<-(B.hx+.45)||Math.abs(z-B.z)>B.hz+.45;for(let x=-7.6;x<=7.6;x+=.55)for(let z=-1.6;z<=3;z+=.45){if(!out(b,x,z)||!out(bm,x,z))continue;const d=hyp(x-b.x,(z-b.z)*.8);if(d>7.5)continue;C.push({A,s,x,z,a:(x<b.x?1:-1)*.8,q:(s===nose?0:1.5)+Math.abs(d-3.4)*.5+(z<b.z?2:0)+Math.max(0,Math.abs(x)-6)*.5})}}});C.sort((p,q)=>p.q-q.q);
  const sl=W.actSl(H.I,"wave"),D=C.filter(q=>Math.abs(q.x)<8.4&&W.free(q.x,q.z,.45,[])&&W.posedFree(q.x,q.z,q.a,sl,[]));if(!D.length){dbg("park: no place");return false}
  const r=best(Math.min(10,D.length),v=>{const q=D[v],t0=X.t;free(t0);const ta=goTo(H,hc,t0+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false,1);return ta==null?null:{bad:clean([hc],t0,ta+.3,2),t0,ta,q}});if(!r)return false;
  const{t0,ta,q}=r,T=q.A,s=q.s,cT=cq(T),bT=W.box(T),wide=[];E.tall(hc,ta,ta+.5,wide);for(const b of[bT,bm])wide.push([b.x-b.hx,0,b.z],[b.x+b.hx,b.y1+.3,b.z]);
  // 1) he waits, and looks at his watch; and there: somebody gets in and is off
  pose(hc,ta,"watch",1);F.pop(ta+.2,"…",{a:"head",c:hc,dy:.9},"#cfd8ff");F.snd(ta+.2,"tick");F.snd(ta+.7,"tick");let t=ta+1.3;
  // (with what he has: a call to the owner, money for the place, a hoot, a sign)
  const it=its(op)[0];if(it){const ph=isK(/phone|جوال/i,it),mo=isK(/coin|ريال|فلوس|money/i,it),ld=isK(LOUD,it);t=ta+.8;hold(it,t-.05,"R");tag(it,t);pose(hc,t,ph?"phone":ld?"whistle":"wave",1);if(ld)toot(t+.2,2,1.4);F.bub(t+.15,t+1.9,H,ph?"ألو؟ تكفى طلّع سيارتك!":mo?"اللي يطلع له مني قهوة!":ld?"يا أهل الموقف! أحد طالع؟":"أحد طالع يا جماعة؟");t+=1.9}const top=[bT.x,bT.y1+.6,bT.z],keep=[M].concat(M.riders||[]);
  if(!win){[.1,.6].forEach(d=>{F.snd(t+d,"horn");F.pop(t+d,d>.3?"مو طالع اليوم!":"بيييب!",{a:"world",p:top},"#ff8a1e")});squish(T,t+.1,.06);pose(hc,t+.8,"shocked",1);still(wide,t0,t+2.4,cl(yaw0*.3,-14,14),12,[H],1.02,[ta,t+2.2]);result(M,t+1.8,oi);X.t=t+2.45;pose(hc,X.t,"stand");return true}
  const mk=typeof CEND!=="undefined"&&CEND.makeWay?(A,m)=>{const w=CEND.makeWay({F,W},A,t,m);return w?w.te:t}:()=>t;t=Math.max(t,mk(T,s*Math.sign(Math.cos(T.yaw))*12)-.2);
  F.snd(t,"snap");F.snd(t+.25,"roar");F.pop(t+.2,"طالع!",{a:"world",p:top},"#3ddc84");pose(hc,t+.15,"point",1);squish(T,t+.2,.06);for(let i=0;i<4;i++)F.addFx("puff1",t+.4+i*.2,t+1.6+i*.2,{a:"world",p:[bT.x-s*(bT.hx-i*1.4),.25,bT.z]},{col:W.ctx.dust||0xcfc4b0,s:.7});
  const tg=t+.35;holdP(cT,tg);cT.P.push({t:tg+1.9,x:s*15,z:T.z,y:T.y||0,ez:1});cT.roll=tg;(cT.engs=cT.engs||[]).push([tg,1e9,W.A.slice()]);(cT.hid=cT.hid||[]).push([tg+1.88,1e9]);cT.gone=1;T.gone=1;const i0=W.A.indexOf(T);if(i0>=0)W.A.splice(i0,1);bump();
  // 2) his own goes out of the picture on that side…
  t=Math.max(tg+.9,mk(M,s*nose*13)-.1);F.pop(t-.1,"فضى موقف! الحقوه!",{a:"head",c:hc,dy:.9},"#ffe14d");pose(hc,t-.2,"wave",1);F.snd(t,"horn");F.snd(t+.1,"roar");const flip=s===nose,t1=t+1.45,t2=t1+.45,t3=t2+2.1,Y1=M.yaw+(flip?PI:0);
  keep.forEach(A=>{const c=cq(A);if(!c)return;const p=(holdP(c,t),posAt(c,t)),ox=p.x-M.x,oz=p.z-M.z,k=flip?-1:1,y=p.y||0,yw=yawAt(c,t);c.P.push({t:t1,x:s*15+ox,z:M.z+oz,y,ez:1},{t:t2,x:s*15+k*ox,z:T.z+k*oz,y},{t:t3,x:T.x+k*ox,z:T.z+k*oz,y,ez:1});if(flip)c.Y.push({t:t2-.04,v:yw+PI,d:.03});if(A===M)c.roll=t;(c.engs=c.engs||[]).push([t,t3+.2,W.A.slice()])});
  for(let i=0;i<4;i++)F.addFx("puff1",t+.1+i*.2,t+1.3+i*.2,{a:"world",p:[bm.x-s*(bm.hx-i*1.4),.25,bm.z]},{col:W.ctx.dust||0xcfc4b0,s:.7});
  // 3) …and comes back in, into the empty place: left, right, and stop
  face(hc,t2,s*1.0,.3);pose(hc,t2,"wave",1);F.pop(t2+.25,"تعال تعال تعال…",{a:"head",c:hc,dy:.9},"#7ff0ff");F.snd(t2+.3,"horn");pose(hc,t3-.55,"stop",1);F.pop(t3-.5,"بس بس بس!",{a:"head",c:hc,dy:.9},"#ff4b5c");F.snd(t3-.12,"screech");squish(M,t3-.05,.07);F.addFx("sparkle",t3,t3+1.2,{a:"world",p:[T.x,bT.y1*.6,T.z+bT.hz]},{s:1.1});F.snd(t3+.05,"ding");F.pop(t3+.1,"ركنّا!",{a:"world",p:top},"#3ddc84");
  const dx=T.x-M.x,dz=T.z-M.z,mx=M.x,mz=M.z;keep.forEach(A=>{const k=flip?-1:1,ox=A.x-mx,oz=A.z-mz;A.x=T.x+k*ox;A.z=T.z+k*oz;if(flip)A.yaw+=PI});if(M===f){X.fC[0]+=dx;X.fC[2]+=dz;X.fp.x+=dx;X.fp.z+=dz}F.parked=M;bump();
  still(wide,t0,t3+.9,cl(yaw0*.3,-12,12),12,[H,M],1.0,[ta,t3+.7],[],9);pose(hc,t3+.45,"thumb");result(M,t3+.3,oi);X.t=t3+.95;return true}
 return{conduct,crowd:crowdDo,park}}
return{STEP,read,clauses,make,release,drive,G}})();
if(typeof module!=="undefined")module.exports=CGOAL;
