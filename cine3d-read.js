"use strict";
/* ===== READ: the complete reader, and the referee =====
   Every plan is read clause by clause into one small language, «steps» {do, a, b, rel, with, by, say} (cine3d-mean.js writes them, the server's
   director writes the same ones, cine3d-rig.js acts them). Until 7.7 a clause with one word nobody knew fell back to the oldest reader, which only
   looks at the verb and at whatever stands nearest: that was four clauses in ten, and nearly every film that made no sense.
   Here is what closes that gap:
   - noun():  what people call a part, a flaw, a role («الثقب», «المفصلات», «أمه», «الطابور», «القاطع»), found on the set
   - tail():  where a clause stops being a deed and only says why («عشان…», «لين…», «قبل لا…»)
   - frame(): a clause whose shape is no pattern of cine3d-mean.js still becomes the plain deed it speaks of: this verb, on that, with this
   - score(): the referee. Several readings of one clause (the server's, the old reader's, the frame): the one that uses what he named, does what
     he said and makes nothing up is the one that is acted
   - tidy():  the last look at the whole film: no deed twice, nothing done to a thing he never spoke of */
const READ=(()=>{
 const live=A=>!!A&&(A.per||A.ani);
 /* ---- names ---- [what is said, what it is here (kinds in the order they are tried, or a test), extra] */
 const st=re=>A=>re.test(String(A.st0||""));
 const BADST=/^(broken|exploded|torn|flat|fallen|dirty|spill|leaking|melted|jammed|off|empty|smoking|burning|hot|frozen|open|stuck|flooded|shaking)$/;
 const FOCUS=c=>live(c.focus)?c.pool.find(A=>!live(A)&&BADST.test(A.st0))||null:c.focus;
 const kinds=s=>{const L=s.split(" ");return c=>{for(const k of L){const A=c.focus.k===k?c.focus:c.pool.find(A=>A.k===k);if(A)return A}return null}};
 const folk=s=>{const L=s?s.split(" "):[];return c=>{for(const k of L){const A=c.pool.find(A=>A.k===k);if(A)return A}/* (nobody of that name is there, but people are stuck up on it: it is one of them he means) */return L.length&&c.focus&&/^(escalator|elevator|ladder|roof|tree)$/.test(c.focus.k)&&c.pool.find(A=>A.per&&(A.sup||A.o&&A.o.on!=null))||null}};
 const crowd=c=>c.pool.find(A=>A.per&&A.k==="guest")||c.pool.find(A=>A.per&&A!==c.focus)||c.pool.find(A=>A.per)||null;
 const CAR="sedan suv pickup bus taxi police_car truck",N=(re,f,x)=>[new RegExp("^(?:"+re+")$"),f,x||{}];
 const NAMES=[
  // a flaw: it is where the trouble is
  N("ثقب|ثقوب|شق|شقوق|فتق|فتحه|فتحات|خرق|تسريب|تسرب|تهريب|تنقيط|صدع|خراب|عطل|عطب|ضرر|خلل|عيب|انسداد|سده|كسر|حرق|حروق|محروق|محروقه|مكسور|مكسوره|خربان|خربانه|عالق|العالق|جهاز|جهازي|hole|crack|leak|tear|damage",FOCUS,{part:"hole"}),
  N("زلق|زلقه|زحليقه|slippery",kinds("puddle paint_can milk juice")),
  N("لحام|براغي|صواميل|برغي|screws?|bolts?",FOCUS),
  N("مفصلات|مفصله|مفاصل|مقبض|مقبضه|اكره|اوكره|عتبه|قفل|hinges?|handle|lock",kinds("door elevator fridge window atm")),
  N("كبوت|مكينه|ماتور|محرك|دركسون|مقود|فرامل|بريك|بريكات|دعاسه|شكمان|رديتر|صدام|hood|engine|brakes?",kinds(CAR+" bike motorbike")),
  N("كفر|كفرات|عجله|عجلات|تاير|تواير|اطار|اطارات|استبنه|سبير|احتياطي|wheel|tire|spare",kinds("tire "+CAR+" bike")),
  N("سلسله|جنزير|ترس|دواسه|بدال|بدالات|مقودها|chain|pedals?",kinds("chain bike motorbike")),
  N("قاطع|قواطع|فيوز|فيوزات|طبلون|عداد|كهرب|كهربا|كهرباء|تيار|breaker|fuse|power",kinds("fuse_box cable chandelier lamp drill ac")),
  N("فيش|سلك|اسلاك|كيبل|كيابل|توصيله|وصله|plug|cord|wire",kinds("cable fuse_box")),
  N("نت|انترنت|واي|راوتر|برنامج|ملف|ايميل|شاشه|داتا|عرض|screen|file|email|wifi",kinds("screen laptop monitor phone atm")),
  N("ماسوره|مواسير|انبوب|انابيب|بايب|محبس|صنبور|حنفيه|بزبوز|سيفون|pipe|tap|valve",kinds("pipe sink washer toilet ac")),
  N("بالوعه|بلاعه|مجاري|تصريف|مصرف|drain",kinds("manhole sink puddle")),
  N("ثريا|نجفه|لمبات|لمبه|انوار|اضاءه|اضواء|نور|ليت|ليتات|light|lights",kinds("chandelier lamp bulb traffic_light lamp_post")),
  N("صواريخ|صاروخ|طراطيع|مفرقعات|العاب|شماريخ|fireworks",kinds("fireworks")),
  N("بطاطس|بطاطا|بطاط|قلي|مقلي|fries",kinds("pan pot food")),
  N("عشا|عشاء|غدا|غداء|فطور|اكل|اكله|اكلات|طعام|طبخه|طبخ|طبخي|كبسه|رز|لحم|مرق|شوربه|عزيمه|سفره|food|dinner|meal",kinds("food pot rice_tray pan fridge cake plate round_table")),
  N("خشبه|خشب|خشبات|لوح|الواح|wood|board",kinds("plank")),
  N("حطب|جمر|جمره|فحم|شبه|شبهه|ضو|لهب|نار|fire|coals?",kinds("fire_pit grill stove firewood")),
  N("فرش|فراش|مفرش|موكيت|زوليه|سجاد|سجاده|بساط|حصير|rug|mat",kinds("carpet blanket tent sofa")),
  N("طاوله|طاولات|مكتب|مكتبي|سفره|table|desk",kinds("table round_table desk")),
  N("كرسي|كراسي|مقعد|مقاعد|جلسه|كنب|كنبه|seat|chairs?",kinds("chair sofa")),
  N("درج|سلم|سلالم|stairs?|ladder",kinds("escalator ladder")),
  N("مكبس|ملزمه|كباس|press|vise",kinds("vise")),N("ريشه|منشار|شفره|blade",kinds("saw drill knife")),
  N("ورق|اوراق|ورقه|ملفات|مستندات|تقرير|papers?|report",kinds("papers printer")),
  N("فاتوره|فواتير|حساب|bill",kinds("papers cashier")),
  N("قهوه|بن|دله|دلال|dallah",kinds("dallah finjan cup coffee")),N("شاي|كرك|براد|ابريق|tea",kinds("teapot dallah cup")),
  N("فنجان|فنجال|فناجيل|فناجين|فناجيلهم|فناجينهم|اكواب|كاسات|كوب|كاس|بيالات|بياله|cups?",kinds("finjan cup")),
  N("مويه|ماء|موي|بلل|رطوبه|water",kinds("puddle sink pipe ac"),{wet:1}),
  N("بقعه|بقع|لطخه|صبغه|بويه|وصخ|وصاخه|وساخه|كومه|stain|spill",c=>c.pool.find(A=>A.per&&A.o&&A.o.stain)||(st(/^(spill|leaking|splash|dirty)$/)(c.focus)?c.focus:c.pool.find(st(/^(spill|leaking|splash|dirty)$/)))||FOCUS(c)),
  N("غبار|غبره|تراب|نشاره|دخان|دخنه|ريحه|ريحته|ريحتها|dust|smoke|smell",c=>{const A=c.pool.find(st(/^(smoking|burning|dirty)$/));return A||(c.focus.per?null:c.focus)},{air:1}),
  N("صوت|ضجه|ازعاج|رنه|نغمه|صفير|طنين|noise|sound",kinds("speaker mic phone clock dj_booth"),{air:1}),
  N("جزمه|جزم|حذاء|جوتي|نعال|نعله|نعلي|كعب|shoes?",kinds("shoe")),
  N("اشاره|traffic",kinds("traffic_light")),N("محطه|موقف|station|stop",kinds("bus_stop")),
  N("ثوب|ثوبه|فستان|فستانها|بشت|قميصه|ملابسه|هدومه|dress|thobe",c=>c.pool.find(A=>A.per&&A.o&&(A.o.stain||A.o.link))||c.pool.find(A=>/^(bride|groom)$/.test(A.k))),
  // somebody
  N("ام|امه|امها|امي|والدته|والده|حرمه|مره|mother|mom",folk("woman grandma"),{who:1}),N("اب|ابوه|ابوها|ابوي|والد|والده|father|dad",folk("man elder"),{who:1}),
  N("جده|جدته|عجوز|عجيز",folk("grandma woman elder"),{who:1}),N("جد|شايب|عم|عمي|خال|خالي|عود|uncle",folk("elder man"),{who:1}),
  N("عروس|عروسه|عروستنا|bride",folk("bride woman"),{who:1}),N("عريس|معرس|groom",folk("groom man"),{who:1}),
  N("ولد|طفل|بزر|ورع|صبي|ولدها|kid|boy|child",folk("boy girl"),{who:1}),N("اطفال|بزران|عيال|ورعان|اولاد|kids|children",folk("boy girl"),{who:1}),
  N("مدير|مديري|رئيس|boss|manager",folk("boss elder"),{who:1}),N("مفتش|inspector",folk("boss worker"),{who:1}),
  N("محاسب|محاسبه|كاشير|cashier",c=>c.pool.find(A=>A.k==="cashier")||c.pool.find(A=>A.k==="boss"),{who:1}),
  N("موظف|موظفه|بايع|بياع|employee|seller",folk("worker man boss"),{who:1}),N("حارس|سكيورتي|سكرتي|امن|رجل الامن|guard|security",folk("security police"),{who:1}),
  N("عامل|عمال|worker",folk("worker"),{who:1}),N("طباخ|شيف|chef|cook",folk("chef"),{who:1}),
  N("مصور|مصوره|photographer",c=>c.pool.find(A=>A.per&&/^(film|phone)$/.test(A.st0))||null,{who:1}),
  N("زبون|عميل|ضيف|customer|client|guest",folk("guest man elder"),{who:1}),
  N("ضيوف|معازيم|زباين|زبائن|زبايني|عملا|طابور|صف|سرا|جمهور|ناس|حضور|جماعه|شباب|ربع|كل|جميع|كلهم|متفرجين|بنات|حريم|حاضرين|موجودين|واقفين|جيران|عالم|everyone|guests|people|queue|crowd|customers",crowd,{who:1})
 ];
 const BODYP=/^(راس|روس|صدر|خصر|كتف|اكتاف|يد|ايد|ايدين|ايدي|رجل|رجول|رجلين|ظهر|وجه|وجيه|خشم|خشوم|عين|عيون|فم|اذن|اذان|رقبه|جبهه|كرش|بطن|شعر|اصبع|حلق|قدام)$/;
 /* the word, the set: {A, part} or null. c: {focus, pool, him} */
 function noun(b,w,c){if(!b||b.length<2)return null;const m=/^(.{2,}?)(هم|ها|ه|ي)$/.exec(w.replace(/^[وف](?=..)/,"").replace(/^[بل](?=...)/,""));
  if(m&&BODYP.test(m[1])&&m[2]!=="ي"){const h=c.him&&c.him(m[2],"who")||{A:c.pool.find(A=>A.per&&!A.ext&&(m[2]!=="ها"||/woman|bride|girl|mum|mom|lady|aunt|grandma/.test(A.k+" "+(A.look||""))))};if(h&&h.A)return{A:h.A,body:m[1]}}
  const own=w.replace(/^(?:بال|ال)(?=..)/,"").replace(/(?:هم|ها)$/,"");for(const [re,f,x] of NAMES)if(re.test(b)||re.test(own)){const A=f(c);return A?Object.assign({A},x):null}return null}
 // (is it one of those names at all?)
 const word=w=>{const b=LEX.norm(w).replace(/^[وف](?=...)/,"").replace(/^(?:بال|لل|ال)(?=..)/,""),c=b.replace(/(?:هم|ها|ه)$/,"");const e=LEX.norm(w).replace(/(?:هم|ها|ه)$/,"");return NAMES.some(q=>q[0].test(b)||q[0].test(e)||c.length>2&&q[0].test(c))||BODYP.test(c)};
 /* ---- why he does it, and what is to come of it: no deed ---- */
 const TAILW=/^و?(?:عشان|علشان|لاجل|لجل|لين|حتي|لحد|لحتي|قبل|لان|لانه|لانها|لانهم|كي|لكي|كان|كانه|كانها|كانهم|كاني|وهي|وهو|وهم|هي|هو|بدون|بدل|بدال|عن|until|till|so|because|before|like|while)$/;
 const RES=/^(?:ي(?!د$|دي|مين|سار|وم|من|خ$)|تت|نت|ت(?=طير|طيح|فتح|نشف|طلع|خرب|حرك|وقف|سكت|هدا|برد|صلح|رجع))[\u0621-\u064a]{2,}$/;   // «يحجز لي», «يطلعوننا», «نتظلل»: what others do then, or what it is good for
 const HOWW=/^(?:زياده|مكان(?:ه|ها|هم|ي)?|بشويش|شوي|شويه|بس|وبس|لحالي|لحاله|مره|كلها|كله|كلهم|جاهز|جاهزه|محترم|برا|بره|جوا|هنا|هناك|شمال|يمين|يسار|جنوب|بسرعه|بهدوء|صح|تمام|زين|مضبوط|كمان|بعد|برضو|مثلهم|زيهم|مثله|حافي|سوا|دقيقه|دقيقتين|ساعه|شكرا|مجانا|ببلاش|again|now|here|there|too|only)$/;
 /* ---- the plain deed ---- */
 const FOLKV=/^(give|calm|hug|heal|wake|tickle|scare|say|shout|order|distract|expel|chase|pay|help|sorry|convince|entertain|lure|praise|threaten|scold|handshake|kiss|highfive|wrestle|boxing|whisper|beg|bargain|hypno|lecture|speech|imitate|propose|treat|show)$/,
  SELFV=/^(run|jump|dance|climb|rise|hide|sit|sleep|laugh|cry|cheer|clap|pray|breathe|wait|whistle|sing|panic|fall|stand|faint|wear|eat|drink|read|play|swim|crawl|fly|trip|ride|fetch|build|write|call|look|seek|film|think|wave|strum|rap|yoga|workout|smell|stop|enter)$/;
 /* c: {k, P (the phrases), ob, ob2, tools, dr, dst, src, to, focus, pool, him, needy, sfx, its, fitsVerb, S} -> steps written with S */
 function frame(c){const {k,S,TI,TA,focus,pool,its}=c,items=c.P.map(p=>p.r).filter(r=>r&&r.it),things=c.P.map(p=>p.r).filter(r=>r&&r.A&&!r.self);
  const bag=its.filter(x=>x.w<0&&!x.p.ext),mineB=bag.find(x=>c.fits(x.p,k))||null;
  let x=TI[0]||items[0]||null,a=c.ob&&c.ob.A&&!c.ob.self?c.ob:things.find(r=>!TA.includes(r))||null;
  if(!a&&c.sfx){const h=c.him(c.sfx,FOLKV.test(k)?"who":"what")||c.him(c.sfx);if(h&&h.A)a=h;else if(h&&h.it&&!x)x=h}
  if(!x&&mineB)x={it:mineB.p};
  // (after the bus: it is the bus that is getting away, not the man at the stop)
  if(k==="chase"){const v=[a&&a.A,focus].find(A=>A&&(A.fam==="vehicle"||A.ani||A.k==="tent"||A.k==="balloon"));if(v){S({do:k,a:{A:v},with:x&&!x.it?null:x&&items.includes(x)?x:null});return true}}
  if(FOLKV.test(k)){if(!a||!live(a.A)){const n=c.needy(null,null);a=n?{A:live(focus)?focus:n}:null}if(!a)return false;S({do:k,a,with:x});return true}
  if(SELFV.test(k)){if(/^(trip|ride|fetch|build|write|call|look|seek|enter|stop)$/.test(k))return false;S({do:k,a:x&&!/^(sit|climb|hide|sleep)$/.test(k)?null:a&&!live(a.A)?a:null,with:x});return true}
  // (done to a thing, and he does not say to which: to the one that is in trouble)
  if(!a){const f=!live(focus)?focus:pool.find(A=>!live(A)&&BADST.test(A.st0))||null;if(!f)return false;a={A:f}}
  if(/^(put|hang|throw|insert|bury|drop|roll)$/.test(k)){if(!x)return false;S({do:k,a:x,b:a,rel:c.dst?c.dst.rel==="around"?"beside":c.dst.rel:k==="throw"?"":k==="insert"||k==="bury"?"in":k==="hang"?"on":live(a.A)?"beside":"on"});return true}
  if(k==="use")return false;
  S({do:k,a,with:x,part:a.part&&a.part!=="hole"?a.part:null});return true}
 /* ---- the referee ---- */
 const FAMS=["put insert hang bring stack throw drop bury stick","remove pull take lift open pluck fish vanish","hit kick smash hammer break","wash dry sweep clean tidy rub polish wipe suck","tape glue sew repair connect fit plug insert","cover shade wrap hide close plug","switch unplug connect open close press extinguish","give pay show treat feed sell","say shout order call whisper sorry lecture speech praise threaten scold convince beg","blow inflate cool spray","heat cook burn mix blast switch melt","run trip go leave ride climb rise cross enter","distract entertain lure sing dance play laugh imitate wave calm strum","tie drag tow pull hang wrap","stretch grow size put cover","pour fill spray put drink","cut split peel grind saw","look check read seek film smell"].map(s=>new Set(s.split(" ")));
 const same=(k,q)=>k===q||FAMS.some(F=>F.has(k)&&F.has(q));
 /* L: the ops of one reading of the clause; c: {k, named: [{A|it}], bag: [what of his bag is named nowhere in the plan]} */
 function score(L,c){if(!L||!L.length)return-9;let s=0;const used=x=>L.some(o=>x.it?o.it===x.it||o.it2===x.it||o.obj===x.it||o.with===x.it:[o.a,o.b,o.tgt,o.tgt2].includes(x.A)||o.by&&o.by.i===x.A.i||o.to&&(o.to===x.A||o.to.i===x.A.i));
  const good=L.filter(o=>same(c.k,o.k)||same(c.k,o.rig||"")).length;s+=good?3:-1;s-=Math.max(0,L.filter(o=>o.k!=="come").length-1)*1.5;
  for(const n of c.named)s+=used(n)?2:-2;/* (up the ladder, and there it is in his hands) */if(L.some(o=>o.k==="climb"&&o.then&&o.it))s+=2;/* (bought: he pays, and has it) */if(/^(pay|fetch|sell)$/.test(c.k)&&L.length>1&&L[0].k==="pay"&&L[0].it)s+=4;if(!SELFV.test(c.k)&&L.some(o=>o.tgt||o.a||o.by||o.to))s+=1;
  const N=x=>c.named.some(n=>n.A===x||n.it===x);
  for(const o of L){if(/^im/.test(o.k))s-=2;const T=o.tgt&&o.tgt!=="hero"?o.tgt:null;if(T&&T.ext&&!N(T)&&!T.cast)s-=2;if(T&&c.named.some(n=>n.A)&&!N(T)&&!N(o.a)&&!N(o.b))s-=1.5;if(o.it&&o.it.ext&&!o.it.quiet&&!N(o.it))s-=1;if(o.it&&!o.it.ext&&!N(o.it)&&!c.bag.includes(o.it))s-=1.5}
  return s}
 /* ---- turns of phrase ----
    What is said in two words and means one deed («سويت نفسي عندي مكالمة», «كملوا الدبكة», «صرنا أصحاب», «جبت لوح جديد بداله») is put as that deed. The words
    under the picture stay his own (ownWords in cine3d-film.js). [what he says, how it is told; $c is the «و» before it] */
 let WW=null;const J="(^|[\\s،,.])([وف]?)",ID=(re,to)=>[new RegExp(J+re+"(?=$|[\\s،,.!؟])","g"),to],
  MSD={"تقطيع":"قطع","التقطيع":"قطع","قص":"قص","طبخ":"طبخ","الطبخ":"طبخ","طبخه":"طبخ","مشي":"مشي","المشي":"مشي","مشوار":"مشي","تنظيف":"نظف","التنظيف":"نظف","غسيل":"غسل","كنس":"كنس","تصوير":"صور","التصوير":"صور","لعب":"لعب","اللعب":"لعب","رقص":"رقص","الرقص":"رقص","رقصه":"رقص","الرقصه":"رقص","الدبكه":"رقص","دبكه":"رقص","العرضه":"رقص","غنا":"غني","الاغنيه":"غني","كتابه":"كتب","الكتابه":"كتب","قراءه":"قري","سواقه":"سق","القياده":"سق","طريقي":"مشي","الطريق":"مشي","طريقنا":"مشي","عرضي":"تكلم","العرض":"تكلم","الاجتماع":"تكلم","كلامي":"تكلم","سوالف":"سولف","السوالف":"سولف","القصه":"تكلم","اكلي":"اكل","الاكل":"اكل","نومي":"نم","نوم":"نم","صلاتي":"صلي","شغلي":"اشتغل","الشغل":"اشتغل"},
  // (whom «him» or «her» is, by name: whoever is in trouble)
  NAMED={guest:"الضيف",man:"الرجال",elder:"العم",boss:"المدير",worker:"العامل",boy:"الولد",girl:"البنت",bride:"العروس",groom:"المعرس",woman:"الحرمه",grandma:"الجده",chef:"الطباخ",cashier:"الكاشير"},HERS=/^(woman|bride|girl|grandma)$/,
  HIMN=s=>{const L=WW?WW.A.filter(A=>A.per&&NAMED[A.k]&&(s==="ها")===HERS.test(A.k)):[],A=L.find(A=>A===WW.focus)||L[0];return A?NAMED[A.k]:"الضيف"},
  CROWDN=()=>WW&&WW.A.some(A=>A.k==="guest")?"الضيوف":WW&&WW.A.some(A=>A.per&&A!==(WW.hero&&WW.hero.A))?"الناس":"الضيوف",
  IDIOMS=[
   ID("(?:كمل|واصل|رجعت كمل|تابع)(ت|نا) ("+Object.keys(MSD).join("|")+")",(m,a,c,p,n)=>a+c+MSD[n]+(/ي$/.test(MSD[n])||MSD[n].length>2?"":"")+p),
   ID("(?:كمل|واصل|تابع)وا? ("+Object.keys(MSD).join("|")+")",(m,a,c,n)=>a+c+({"رقص":"خليت الضيوف يرقصون","غني":"خليت الضيوف يغنون","اكل":"خليت الضيوف ياكلون","مشي":"خليت الضيوف يمشون"}[MSD[n]]||"خليت الضيوف يصفقون")),
   ID("(?:صرنا|صار|صاروا|صرت) (?:انا وياه |وياه |معه )?(?:اصحاب|اصدقاء|ربع|اخويا|اخوان|احباب|صديقه|صاحبه|اخوه)",(m,a,c)=>a+c+"حضنته"),
   ID("(?:سوي|عمل|مثل|تظاهر)(?:ت|نا) (?:نفسي |روحي |اني |نفسنا )+(?:عندي |عندنا |جاني |جاتني |اكلم|بكلم|ارد علي )(?:مكالمه|اتصال|تلفون|جوال)?(?: مهمه?| ضروريه?| شغل)?",(m,a,c)=>a+c+"اتصلت بالجوال"),
   ID("(?:سوي|عمل|مثل|تظاهر)(?:ت|نا) (?:نفسي |روحي |اني |نفسنا )+(?:نايم|نايمه|نمت|راقد)",(m,a,c)=>a+c+"نمت"),
   ID("(?:سوي|عمل|مثل|تظاهر)(?:ت|نا) (?:نفسي |روحي |اني |نفسنا )+(?:مغمي علي|اغمي علي|مغمي|ميت|طحت|طايح|دايخ)",(m,a,c)=>a+c+"طحت على الارض"),
   ID("(?:سوي|عمل|مثل|تظاهر)(?:ت|نا) (?:نفسي |روحي |اني |نفسنا )+(?:ما ادري|ما شفت شي|ما شفت|ما صار شي|عادي|مو انا|بريء|مدري)",(m,a,c)=>a+c+"صفرت"),
   ID("(?:سوي|عمل|مثل|تظاهر)(?:ت|نا) (?:نفسي |روحي |اني |نفسنا )+(?:تمثال|صنم|جماد)",(m,a,c)=>a+c+"وقفت ثابت"),
   ID("(?:سوي|عمل)(ت|نا) (?:له |لها |لهم )?(?:ال)?(?:ضجه|ازعاج|صراخ|هوشه|فوضي)",(m,a,c,p)=>a+c+"صرخ"+p),
   ID("(?:سوي|عمل)(ت|نا) (?:له |لها |لهم )?(?:مساج|تدليك)",(m,a,c,p)=>a+c+"دلك"+p),
   ID("(?:سوي|عمل)(ت|نا) (?:ال)?(?:جسر|كوبري|سد|حاجز|سور|كوخ|خيمه|عشه|ملجا)",(m,a,c,p)=>m.replace(/(?:سوي|عمل)(?=ت|نا)/,"بني")),
   ID("(?:سوي|عمل)(ت|نا) (?:لهم |له |لها |للضيوف |للكل )?(قهوه|شاي|كرك|عشا|غدا|حلا|كيك|كيكه|سندويتش|عصير|اكل|كبسه|بيض|شوربه)",(m,a,c,p,n)=>a+c+"طبخ"+p+" "+n),
   ID("(?:سوي|عمل)(ت|نا) (?:بث|سناب|ستوري|تيك توك|مقطع|فيديو|سيلفي|صوره)",(m,a,c,p)=>a+c+"صور"+p),
   ID("(?:سوي|عمل)(ت|نا) (?:ريستارت|رستارت|اعاده تشغيل)",(m,a,c,p)=>a+c+"طفي"+p+" الجهاز وشغل"+p+"ه"),
   ID("(?:سوي|عمل)(ت|نا) (?:ال)?(?:فتحه|خرم|ثقب|فتحات|خروم) (?:ب|في )",(m,a,c,p)=>a+c+(/في $/.test(m)?"ثقب"+p+" ":"دق"+(p==="ت"?"يت":"ينا")+" ب")),
   ID("(?:سوي|عمل)(ت|نا) (?:ال)?(?:فتحه|خرم|ثقب|فتحات|خروم) (بال|ب)(\\S+)",(m,a,c,p,b,n)=>a+c+"دق"+(p==="ت"?"يت":"ينا")+" "+b+n),
   ID("(?:اخذ|خذي|لقط)(ت|نا) (?:له |لها |لهم |معه |معهم )?(?:ال)?(?:صوره|صور|سيلفي|لقطه)",(m,a,c,p)=>a+c+"صور"+p),
   ID("(?:عطي|اعطي)(ت|نا)(ه|ها|هم)? ?(?:كف|كفخه|صفعه|طراق)",(m,a,c,p,s)=>a+c+"كفخ"+p+(s||"")),
   ID("(?:عطي|اعطي)(ت|نا)(ه|ها|هم)? ?(?:بوسه|حضن|ضمه)",(m,a,c,p,s)=>a+c+"حضن"+p+(s||"")),
   ID("(?:جب|جبت|حطي|حط|خذي|ركب|وضع)(ت|نا)? ([^\\s،,.]+(?: (?:جديد|جديده|ثاني|ثانيه|غيره|نظيف|نظيفه|سليم|احتياطي))?) (?:بدال|بدل|عوض)(ه|ها|هم)",(m,a,c,p,x,s)=>/^ال/.test(x)?m:a+c+"بدلت"+s+" ب"+x),
   ID("(?:رجع)(ت|نا) (ال)?(قاطع|فيوز|كهرب|كهربا|كهرباء|تيار|طبلون|نور)",(m,a,c,p,l,n)=>a+c+"شغل"+p+" ال"+n),
   ID("(?:رجع|رد)(?:ي)?(ت|نا) (ال)(خروف|غنم|كلب|قطه|ناقه|جمل|نعجه|طلي|خرفان)",(m,a,c,p,l,n)=>a+c+"سحب"+p+" ال"+n),
   ID("(?:مشي|تبع|لحق)(ت|نا) (?:علي |ورا |مع )?(ال)(بوصله|خريطه|نجوم|نجمه)",(m,a,c,p,l,n)=>a+c+"طالع"+p+" ال"+n+" ومشي"+p),
   ID("(?:استعن|استفد|استعمل|استخدم)(ت|نا) (?:من |ب)(ال)?(\\S+)",(m,a,c,p,l,n)=>a+c+"استخدم"+p+" "+(l||"")+n),
   ID("طلب(ت|نا) (?:من )?(?:ال)?(?:مطعم|بوفيه|مطبخ)",(m,a,c,p)=>a+c+"اتصل"+p+" على المطعم"),
   ID("(?:دخل|وقف|ركن)(ت|نا) (?:مكانها|مكانه|في الموقف|بالموقف|السياره في الموقف)",(m,a,c,p,...z)=>a+c+"ركب"+p+" السياره"),
   ID("(?:نشر|نزل|شير)(ت|نا) (ال)?(صوره|صور|فيديو|مقطع|خبر|اعلان|مشكله)",(m,a,c,p,al,n)=>a+c+"ارسل"+p+" "+(al||"")+n),
   ID("ركب(ت|نا) (?:ال)?(?:كفر|اطار|سبير|استبنه)(?: (?:ال)?(?:جديد|ثاني|احتياطي|سليم))",(m,a,c,p)=>a+c+"بدل"+p+" الكفر"),
   ID("تغطي(ت|نا) (ب\\S+)",(m,a,c,p,x)=>a+c+"غطي"+p+" راسي "+x),
   ID("(?:ت)?(?:قاسم|شارك)(ت|نا)(?:هم| معهم| معه| معاهم) ",(m,a,c,p)=>a+c+(p==="ت"?"عطيتهم":"عطيناهم")+" "),
   // («خضت بالموية»: through it, no bottle · the lost boy is found first, then carried)
   ID("(?:مشي|خضي|خض|عدي|ركض|عبر)(ت|نا) (?:ب|وسط |في |داخل )(?:ال)?(مويه|ماء|سيل|مطر)",(m,a,c,p,x)=>a+c+"مشي"+p+" وسط البركه"),
   ID("(?:شل|شلي|حمل|رفع)(ت|نا)(ه|ها) علي (?:كتفي|ظهري|اكتافي|راسي)(?: ووديته?ا?)?(?: (?:ل|لل|الي ))?(?:امه|ابوه|اهله)?",(m,a,c,p,s)=>{const b=WW&&WW.A.find(A=>/^(boy|girl)$/.test(A.k)&&/lost|gone|missing|ghost/.test((A.st0||"")+" "+(A.o&&A.o.st||"")));return b?a+c+"لقي"+p+" الولد":m}),
   ID("رمي(ت|نا) (ال(?:شاي|كرك|قهوه|حليب|مرق)) (ال(?:قديم|قديمه|خربان|خربانه|محروق|بايت|بارد|بارده|فاسد))",(m,a,c,p,x,y)=>a+c+"كبي"+p+" "+x+" "+y),
   ID("رجع(ت|نا)(ه|ها)$",(m,a,c,p,s)=>c?a+c+(p==="ت"?"حطيت":"حطينا")+s+" علي الطاوله":m),
   [/ (?:لين|حتي|لحد) ن\S{2,}(?: \S+)?$/,""],
   // («لين شافونا»: what came of it)
   [/ (?:لين|حتي|لحد|عشان|علشان) (?:ما )?[يت]?(?:شاف|سمع|لقي|لق|وقف|عرف|فهم|حس|درو|انتبه)\S*(?:ونا|وني|ني|ون|وا?)(?: علينا| لنا| لي)?$/,""],
   ID("نزل(ت|نا) (?:مع )?(?:ال)?(?:درج|سلالم)",(m,a,c,p)=>a+c+"مشي"+p+" مع الدرج"),
   ID("(?:ابتعد|بعد|وخر)(ت|نا)$",(m,a,c,p)=>c?a+c+"مشي"+(p==="ت"?"ت":"نا"):m),
   ID("وجه(ت|نا) (?:ال)?(ناس|زوار|زباين|ضيوف|سيارات)(?: ينزلون| يطلعون| يمشون| يرجعون)?((?: ب\\S+)?)(?: ينزلون| يطلعون| يمشون| يرجعون)?(?: واحد واحد| بالدور)?",(m,a,c,p,n,t)=>a+c+"نظم"+p+" ال"+n+t),
   ID("مشي(ت|نا) (?:قدام|مع|قبل) (ال\\S+|هم) (ب(?:ال)?(?:فانوس|كشاف|كشاف الجوال|شمعه|لمبه|سراج))",(m,a,c,p,n,t)=>a+c+"نور"+p+" "+t),
   ID("فضي(ت|نا) (?:ال)?(?:مغسله|حوض|مجلي|بركه) (ب(?:ال)?(?:سطل|كاس|كوب|قدر|جيك))",(m,a,c,p,t)=>a+c+"غرف"+p+" المويه "+t),
   ID("(دف|سحب|مسك|رفع|شال|جر) (خويي|صديقي|صاحبي|زميلي|اخوي|رفيقي)",(m,a,c,v,n)=>a+c+"خليت "+n+" ي"+({"شال":"شيل"}[v]||v)),
   ID("غطي(ت|نا) (يدي|ايدي|يديني|كفي|راسي|وجهي|رجلي) (ب\\S+)",(m,a,c,p,n,t)=>a+c+"لفي"+p+" "+n+" "+t),
   ID("خلص(?:ت|نا)$",(m,a,c)=>c?"":m),
   ID("مدي(ت|نا) ((?:ال)?(?:لوح|خشبه|حبل|سجاده|زوليه|كرتون|كيس|بطانيه|شرشف|شماغ|فوطه|سلم|بساط))((?: [^\\s]+)?) (علي|فوق|بين|تحت|من فوق)",(m,a,c,p,x,y,r)=>a+c+"حطي"+p+" "+x+y+" "+r),
   ID("(جذب|اغري|غري|استدرج|لفت)(ت|نا) (ال(?:ولد|طفل|بزر|قطه|كلب|ثعلب|خروف|ناقه|بنت))",(m,a,c,v,p,n)=>a+c+"استدرج"+p+" "+n),
   ID("(?:لقي|شف|اكتشف|عرف)(ت|نا) (?:ال)?(?:غلط|خطا|سبب|مشكله|عيب|حل|خلل)",(m,a,c)=>a+c+"فرحت"),
   ID("اشتغل(ت|نا) (بال|ب)(\\S+)",(m,a,c,p,b,n)=>a+c+"دق"+(p==="ت"?"يت":"ينا")+" "+b+n),
   ID("كب(?:يت|ينا)(ها|ه) (?:برا|بره|بعيد|في الشارع|في الحوش|في البلاعه)",(m,a,c,s)=>c?a.trim():m),
   // (free again; tightened is mended, not pulled; the wound is on his own hand; the boy goes to his mother; he sat him down)
   ID("(?:تحررت|افتكيت|فلت|افلتت|انفكيت|تخلصت منه|فكيت نفسي|طلعت نفسي|حررت نفسي)",(m,a,c)=>a+c+"فرحت"),
   ID("شدي(ت|نا) (ال)?(انبوب|ماسوره|مواسير|برغي|براغي|صواميل|مسامير|حنفيه|محبس|سلسله|فرامل|وصله|وصلات|كفر|لمبه)",(m,a,c,p,l,n)=>a+c+"صلح"+p+" "+(l||"")+n),
   ID("(?:لفي|ربط|غطي|ضمد|عالج|سكر|سدي|ضغط علي)(ت|نا) (?:علي )?(?:ال)?(?:جرح|جرحي|نزيف|دم|اصبعي|صبعي)",(m,a,c,p)=>a+c+"عالج"+p+" يدي"),
   ID("(عالج|لفي)(ت|نا) (يدي|رجلي|اصبعي) (بال|ب)(\\S+) و(?:بال|ب|ال)?(\\S+)$",(m,a,c,v,p,n,b,x,y)=>a+c+v+p+" "+n+" "+b+x),
   ID("(?:عطي|اعطي|سلم|رجع|ودي|رد|جب)(ت|نا)(ه|ها|هم)? (?:ال)?(?:ل|الي |عند )?(امه|ابوه|اهله|امها|ابوها|اهلها|امهم|اهلهم)",(m,a,c,p,s,n)=>a+c+"جبت الولد عند "+n),
   // (he puts a cushion down and seats him on it: on the cushion)
   ID("((?:حطي|فرش|جب|مدي|نزل|قرب|قلب)(?:ت|نا) (?:له |لها |لهم )?)((?:ال)?[^\\s]{2,})((?: [^\\s]+){0,4}) و(?:(?:جلس|قعد)(ت|نا)(ه|ها|هم)|(خلي)(ت|نا)(ه|ها|هم) (?:يجلس|تجلس|يجلسون|يقعد|تقعد|يقعدون)) (?:علي(?:ه|ها)|فوق(?:ه|ها))",(m,a,c,v,x,r,p1,s1,_,p2,s2)=>{const p=p1||p2,h=s1||s2,X=/^ال/.test(x)?x:"ال"+x;return a+c+v+x+r+" و"+(h==="هم"?"خلي"+p+" الضيوف يجلسون علي "+X:"جلس"+p+" "+HIMN(h)+" علي "+X)}),
   ID("طلع(?:ت)? في(ها|ه) (?:ال)?(غلط|خطا|غلطه|خلل|لعب|زياده)",(m,a,c,s,x)=>a+c+"قلت في"+s+" "+x),
   ID("رقع(ت|نا) (ال(?:كيكه|كيك|خبز|خبزه|بيتزا|فطيره|معمول|حلا)) (ب\\S+)",(m,a,c,p,n,b)=>a+c+"غطي"+p+" "+n+" "+b),
   ID("سوي(ت|نا)(ها|ه) (?:من جديد|من اول وجديد|مره ثانيه)",(m,a,c,p,s)=>c?a+c+"صلح"+p+s:m),
   ID("جلس(ت|نا)(ه|ها|هم) (علي|فوق|في|جنب)",(m,a,c,p,s,r)=>a+c+(s==="هم"?"خلي"+p+" الضيوف يجلسون ":"جلس"+p+" "+HIMN(s)+" ")+r),
   ID("علقنا(ها|ه) (بالسقف|في السقف|علي السقف|فوق)",(m,a,c,s)=>a+c+"علقت"+s+" بالسقف"),
   ID("(?:قوم|نهض|وقف)(ت|نا)(ه|ها)(?= |$)",(m,a,c,p,s)=>WW&&WW.A.some(A=>A.per)?a+c+"سحب"+p+" "+HIMN(s):m),
   ID("(?:نقل|حول|طلع|شل)(ت|نا) (ال(?:اكل|طعام|عشا|غدا|فواكه|خضار|لحم|حليب|كيكه|حلا)) (?:ل|الي |في |الي ال|لل)(?:ال)?(صندوق|كرتون|كرتونه|بوكس|سطل|شنطه|كيس|ترمس)(?: (?:فيه|فيها|مليان|كله|معبي))?(?: (ثلج|بالثلج))?",(m,a,c,p,n,b,i)=>a+c+"حطي"+p+" "+n+" في "+(i?b+" ثلج":"ال"+b)),
   ID("(قص|قطع)(يت|ينا|ت|نا) (?:طرف|راس|حته من|شوي من|جزء من) (ال(?:شماغ|غتره|ثوب|فستان|عبايه|بشت))",(m,a,c,v,p,n)=>a+c+v+p+" "+n),
   // (what people say every day, in the words the reader knows)
   ID("فكي(ت|نا) (?:ال)?(شماغ|غتره)",(m,a,c,p,x)=>WW&&WW.A.some(A=>A.per&&A.o&&A.o.link!=null)?a+c+"سحب"+p+" ال"+x:m),
   ID("خلي(ت|نا) (?:ال)?(?:كلب|كلبي) (?:يشم|يشمشم|يتشمم|يدور|يبحث)(?: علي| عن)? (?:ريحه |ريحت )?(?:ال)?(\\S+)(?: ولحقناه| ولحقته| ومشينا وراه)?",(m,a,c,p,x)=>a+c+"نادي"+p+" الكلب وشم الريحه ولقي ال"+x),
   ID("بعد(ت|نا) (ال\\S+) (?:عن|من) (?:عند )?(ال\\S+)",(m,a,c,p,x)=>a+c+"سحب"+p+" "+x+" بعيد"),
   ID("(?:لمي|جمع|حطي|كب|كبي)(ت|نا)(ه|ها|هم) (?:في|ب) ?(?:ال)?(زباله|قمامه|سله)",(m,a,c,p,s,x)=>a+c+"رمي"+p+s+" في ال"+x),
   ID("رجع(ت|نا)(ها|ه)? ?(?:ال(?:سلسله|جنزير) )?علي ال(?:ترس|تروس|مسننات)",(m,a,c,p)=>a+c+"صلح"+p+" الدراجه"),
   ID("طلب(ت|نا) (بيتزا|برجر|شاورما|عشا|غدا|اكل|مندي|كبسه|مضغوط|بروستد)(?: جاهز| من المطعم| توصيل| من (?:هنقرستيشن|جاهز|التطبيق))*(?= و|$)",(m,a,c,p,x)=>a+c+"اتصل"+p+" وجاب المندوب "+(x==="كبسه"?"كبسة":/^(?:اكل|برجر)$/.test(x)?"عشا":x)),
   ID("ساعد(ت|نا) (ال\\S+|ابو \\S+|ام \\S+) (?:ي|ت)(?:قوم|وقف|نهض|طلع)(?:ون)?",(m,a,c,p,x)=>a+c+"سحب"+p+" "+x),
   ID("(?:شغل|فتح|ولع|نور)(ت|نا) (?:فلاش|فلاشات|كشاف|كشافات|نور|انوار|اضاءه) (?:ال)?(?:جوال|جوالات|جوالاتنا|جوالي|تلفون|تلفونات)",(m,a,c,p)=>a+c+"شغل"+p+" الجوال"),
   ID("(?:بدل|غير)(?:ت|نا)? (ال\\S+) (?:ثوبه|ملابسه|لبسه)",(m,a,c,x)=>a+c+"عطيت "+x+" ثوب جديد"),
   ID("(?:بدل|غير)(?:ت|نا) (?:ثوب|ملابس|لبس) (ال\\S+)",(m,a,c,x)=>a+c+"عطيت "+x+" ثوب جديد"),
   ID("رشي(?:ناه|ته|تها|ناها|ناهم|تهم) (?:ب)?(?:ال)?(عطر|معطر|دهن عود)",(m,a,c,x)=>a+c+"رشيت عليه "+x),
   ID("نشر(ت|نا) (?:ال)?(رمل|ملح|تراب|سكر|نشاره|طحين)",(m,a,c,p,x)=>a+c+"رش"+(p==="نا"?"ينا":"يت")+" "+x),
   ID("ضحك(?:ت|نا) ((?:ال)?(?:عروس|عروسه|عريس|معرس|عم|ضيف|ولد|طفل|بزر|ام|مدير)) وعطي(ت|نا)(ه|ها) (\\S+)(?: (?:بدال|بدل|مكان) \\S+)?",(m,a,c,x,p,s,y)=>a+c+"عطي"+p+" "+x+" "+y),
   ID("(?:ومسك|مسك|تمسك)(ت|نا) (?:بال|في ال|ب)(\\S+) ونزل(ت|نا)(?: (?:شوي شوي|بشويش|بهدوء|شوي|بالراحه))?",(m,a,p,x)=>a+"نزل"+p+" من السلم بال"+x),
   ID("(?:وفاز|فاز) (?:واحد|احدهم|ولد)(?: منهم)? ب(?:ال)?(\\S+)",(m,a,x)=>a+"وعطيت الولد ال"+x),
   ID("رجع(ت|نا) (?:ال)?(عربه|عربيه|طاوله|سياره|كرسي|دراجه) علي (?:كفرات|رجول|ارجل|عجلات)(?:ها|ه)",(m,a,c,p,x)=>a+c+"عدل"+p+" ال"+x),
   ID("دفع(ت|نا) (?:عن طريق|من|عبر) (?:ال)?(جوال|ساعه|تطبيق|ابل باي)",(m,a,c,p)=>a+c+"دفع"+p+" بالجوال"),
   ID("(?:بعد|شل|رفع|وخر)(?:ت|نا) (?:يدي|يديني|ايدي)(?: عنها| عنه| من الزيت| عن الزيت)?(?= و)",(m,a,c)=>a+c+"رجعت ورا"),
   ID("(?:نقل|حول|خلي|دخل)(ت|نا) ((?:ال)?(?:اكل|طعام|لحم|عشا|خضار)) (?:فيه|داخله|جواه|جوا|داخل)",(m,a,c,p,x)=>a+c+"حطي"+p+" "+x+" فيه"),
   ID("(?:وطلع|وكمل|ومشي|ومش|وتحرك|وكملنا طريق)(?:ت|نا|ينا)(?: من الرمل| الطريق| طريقنا| طريقي)?$",(m,a)=>WW&&WW.focus&&WW.focus.fam==="vehicle"&&/^(stuck|flat)$/.test(WW.focus.st0||"")?a+"وشغلت السياره":m),
   ID("رمي(ت|نا) ((?:ال|لهم |له |لها )?(?:عظمه|عظم|لحم|لحمه|دجاج|ساندويتش|اكل)) بعيد(?: عشان| علشان| لين)? (?:ال)?(كلاب|كلب)(?: \\S+)?(?: وتترك \\S+| ويترك \\S+| وتخلي \\S+)?",(m,a,c,p,x,d)=>a+c+"رمي"+p+" "+x.replace(/^(?:لهم|له|لها) /,"")+" لل"+d),
   ID("(?:دور|بحث|فتش)(ت|نا) (?:في|ب) ?(?:ال)?(?:سله|سلة) (?:ال)?(?:محذوفات|مهملات)(?: ولقيته| ورجعته| ولقيت الملف| ورجعت الملف)?",(m,a,c,p)=>a+c+"دور"+p+" في الجهاز ولقيت الملف"),
   ID("(?:استلف|استعر|تسلف|اخذ|طلب)(ت|نا) (?:ال)?(شاحن|شاحنه|سلك|سلك شاحن|باور|باوربانك) (?:من|عند) (?:ال)?(\\S+)(?: وشبكته| وشحنته| وشحنت الجوال| وشبكت الجوال)?",(m,a,c,p,x)=>a+c+"شبك"+p+" الشاحن في الجوال"),
   ID("شف(ت|نا) (?:نور|انوار|اضواء|ضو) (?:ال)?(\\S+)",(m,a,c,p,x)=>a+c+"شف"+p+" ال"+x),
   ID("قم(ت|نا) (?:من|عن) (?:ال)?(?:كرسي|كرسيي|مكاني)(?:ي)? و(?:عطيته|عطيت الضيف|خليته ياخذ|جلسته)(?: اياه| ياه| الكرسي| عليه| مكاني)?",(m,a,c,p)=>a+c+"قم"+p+" وعطيت الضيف الكرسي"),
   ID("(?:رجع|استرجع|جب|خذ|اخذ)(ت|نا) (?:ال)?(?:اكل|عشا|لحم)(?: منه)?$",(m,a,c,p)=>WW&&WW.A.some(A=>A.k==="fox")?a+c+"سحب"+p+" الاكل من الثعلب":m),
   ID("(?:وقف|وقفن)(ت|نا|ا)? (?:علي|ع) (?:جنب|الجنب|اليمين|طرف(?: الطريق)?)(?= و)",(m,a,c)=>a+c+"نزلت من السياره"),
   ID("وقف(ت|نا) (?:ال)?(?:دراجه|سيكل|دباب)(?= و|$)",(m,a,c,p)=>a+c+"مسك"+p+" الدراجه"),
   ID("(?:جب|نسخ|سحب|طلع|نزل|فتح)(ت|نا) (?:ال)?(?:نسخه|ملف|عرض|شرايح|باوربوينت)(?: الثانيه| الاحتياطيه)? (?:من|علي) (?:ال)?(?:فلاش|فلاشه|يو اس بي)(?: ميموري)?",(m,a,c,p)=>a+c+"شبك"+p+" فلاشه في الجهاز"),
   ID("زيت(نا|ه|ها)? (ال\\S+)",(m,a,c,p,x)=>a+c+"صبيت زيت علي "+x),
   ID("زيت(ها|ه)",(m,a,c,p)=>a+c+"صبيت زيت علي"+(p==="ها"?"ها":"ه")),
   ID("(?:قلت|قلنا) (?:لل|لـ?|له |لها |لهم )(\\S*) ?(?:نكته|نكت|نكتتين|طرفه)",(m,a,c,x)=>a+c+(x?"ضحكت ال"+x+" بنكته":"قلت نكته")),
   ID("(?:قسط)(ت|نا)(?: المبلغ| الفاتوره| السعر| الدفع)?(?: (?:مع|عند|علي) (?:ال)?(\\S+))?",(m,a,c,p,x)=>a+c+"دفع"+p+(x?" لل"+x:" الفاتوره")),
   ID("رجع(ت|نا) (?:شكل(ها|ه)|شكل (ال\\S+))",(m,a,c,p,s,x)=>a+c+"صلح"+p+(x?" "+x:s)),
   ID("(?:مشي|رح|تقدم)(ت|نا) (?:قدام|جنب|مع) (ال\\S+) ب(ال(?:كشاف|شمعه|فانوس|لمبه|جوال|نور|شموع))",(m,a,c,p,x,l)=>a+c+"نور"+p+" طريق "+x+" ب"+l),
   ID("(?:كبي|صبي|سكب|دلق|فضي)(ت|نا) (?:ال)?(?:سطل|دلو|جيك|جك|قدر|طشت)(?: (?:مويه|مويا|ماء|ما|المويه))? (علي|فوق)",(m,a,c,p,r)=>a+c+"كبي"+p+" مويه "+r),
   ID("(?:سوي|طبخ|عمل|جهز)(ت|نا) (?:حلا|حلي|حلاوه|ساندويتش|اكل|وجبه|خلطه) (?:من|ب)(?: )?(?:ال)?(\\S+) و(?:ال)?(\\S+)",(m,a,c,p,x,y)=>a+c+"خلط"+p+" ال"+x+" مع ال"+y),
   ID("(?:رفع)(ت|نا) (?:ال)?(بالونه|بالون|بالونات|علم|رايه)(?: فوق)?(?= عشان| علشان| لين| فوق| عاليه| و|$)",(m,a,c,p,x)=>a+c+"لوح"+p+" بال"+x),
   ID("(?:وقف|رجع|قوم)(ت|نا) (?:ال)?(طاوله|عربه|عربيه|كرسي|سله)(?= و|$| زي| مثل| مكان)",(m,a,c,p,x)=>WW&&WW.A.some(A=>A.st0==="fallen"&&/table|cart|chair|desk/.test(A.k))?a+c+"عدل"+p+" ال"+x:m),
   ID("(?:حطي|لصق|لزق|ركب)(ت|نا) (?:لزقه|لصقه|بلاستر|لاصق|ضماد|شاش)(?: طبي)?(?:ه)? علي (الجرح|رجلي|رجولي|كعبي|اصبعي|صبعي|يدي|جرحي)",(m,a,c,p,x)=>a+c+"ضمد"+p+" "+(x==="الجرح"?"جرحي":x)),
   ID("رجع(ت|نا) (?:ال)?(?:كهرب|كهربا|كهرباء|نور|انوار)",(m,a,c,p)=>a+c+"شغل"+p+" الكهرب"),
   ID("ضغط(ت|نا) علي(ها|ه)(?: زين| بقوه)?",(m,a,c,p,s)=>c?a+c+"مسك"+p+s:m),
   ID("لقي(ت|نا)(ها|ه|هم) (?:تحت|ورا|جنب|في|فوق|داخل) (\\S+)",(m,a,c,p,s)=>c?a+c+"لقي"+p+s:m),
   ID("دعس(ت|نا)(?: (?:بنزين|علي البنزين|بقوه))?(?= و|$)",(m,a,c,p)=>WW&&WW.A.some(A=>A.fam==="vehicle")?a+c+"شغل"+p+" السياره":m),
   ID("ثبت(?:ت|نا)?(ها|ه) (?:بال|ب)(?:حجاره|حجار|حصي|حصا|حصوات|صخور|صخر|طوب|حجر)(?: من ال(?:اطراف|جوانب|زوايا))?",(m,a,c,s)=>a+c+"حطيت حجر جنب"+s),
   ID("(?:نصب|حطي|سوي|ركب)(?:ت|نا) (?:له |لها )?(?:ال)?(?:فخ|مصيده|كمين)(?: لل?(\\S+))?(?: وحطي(?:ت|نا) (?:فيه|فيها|له|لها)? ?(?:ال)?(\\S+))?",(m,a,c,x,y)=>{const n=WW&&WW.A.find(A=>A.ani);return n?a+c+"اغريت ال"+(x||{fox:"ثعلب",dog:"كلب",cat:"قطه",ants:"نمل"}[n.k]||"حيوان")+(y?" ب"+(/^(?:اكل|طعم|طعام|لحم|عشا)$/.test(y)?"الاكل":y):""):m}),
   ID("وقف(ت|نا) (?:سياره|احد|واحد|سواق)(?: (?:ماره|مار|معدي|معديه|في الطريق|بالطريق|علي الطريق))+",(m,a,c,p)=>a+c+"نادي"+p+" واحد من الطريق"),
   ID("(?:سلف|اعار|عطا|اعطا)ني (?:ال)?(جاك|كفر|حبل|كيبل|بنزين)",(m,a,c,x)=>a+c+"عطاني "+x),
   ID("نزل(ت|نا) (?:بال|مع ال|علي ال)سلم",(m,a,c,p)=>a+c+"نزل"+p+" من السلم"),
   ID("(?:وكل|اكل|لقم|طعم)(ت|نا) (ال(?:عم|ضيف|ضيوف|عريس|معرس|عروس|ولد|طفل|بزر|قطه|كلب|مدير|موظف|جده|اطفال|عيال)) ",(m,a,c,p,n)=>a+c+"عطي"+p+" "+n+" "),
   ID("(?:دخل|حطي|حشر|دف)(ت|نا) (ال)?(\\S+) (?:ب|في )(?:فم|حلق|ثم) ?(ال\\S+)",(m,a,c,p,l,x,n)=>a+c+"عطي"+p+" "+n+" "+x),
   ID("زد(ت|نا) (?:علي |في )?(ال(?:قهوه|كرك|شاي|دله|طبخه|رز|مرق|شوربه|ابريق)) (?!ب)(\\S+(?: و\\S{2,5})?)(?= و\\S+(?:ت|نا)|$)",(m,a,c,p,n,x)=>a+c+"حطي"+p+" "+x+" في "+n),
   ID("رجع(ت|نا)(ه|ها) (?:ل|الي |في |ب)?(?:مكان|محل)(?:ه|ها) (ب\\S+)",(m,a,c,p,s,t)=>a+c+"ركب"+p+s+" "+t),
   // («صبيت له فنجال»: to whom; «نورت عليهم»: on whom; «طبطبت عليه»)
   ID("(?:صبي|سكب|قدم|مدي|سلم|شربه|غرف|قهوي)(ت|نا) (له|لها|لهم) (?:من )?((?:ال)?(?:فنجال|فنجان|بياله|كاس|كوب|كاسه|قهوه|شاي|كرك|مويه|ماء|عصير|لبن|حليب|ببسي|تمر|حلا|اكل|كيك|كيكه)\\S*)",(m,a,c,p,w,x)=>a+c+"عطي"+p+w.slice(1)+" "+x),
   ID("(?:نور|ولع|ضوي)(ت|نا) علي(هم|ه|ها)",(m,a,c,p,w)=>a+c+"نور"+p+" علي "+(w==="هم"?CROWDN():HIMN(w))),
   // («اغريت البسة بسمكة»: she gets it)
   ID("(?:جذب|جذبي|اغري|غري|استدرج|لفت|راضي)(ت|نا) ((?:ال)?(?:بسه|بس|قطو|قطوه|قطه|هر|كلب|كلاب|ثعلب|خروف|تيس|عنز|ناقه|قرد|قطط|بساس)) ب(?:ال)?(سمكه|سمك|عظمه|عظم|لحمه|لحم|دجاجه|دجاج|تونه|اكل|علف|موزه|خبز|خبزه|جبن|حليب)",(m,a,c,p,n,x)=>a+c+"عطي"+p+" "+n+" "+x),
   ID("لفي(ت|نا) (?:ال)?(?:رجل|رجول|ساق|سيقان)(?= ب(?:ال)?(?:لزق|لاصق|تيب|شريط|شطرطون|حبل))",(m,a,c,p)=>{const A=WW&&[WW.focus].concat(WW.A).find(A=>A&&/^(chair|table|desk|sofa|bed|stool)$/.test(A.k));return A&&!WW.A.some(q=>q.per&&/pain|hurt|limp/.test(q.st0||""))?a+c+"لزق"+p+" "+{chair:"الكرسي",table:"الطاوله",desk:"المكتب",sofa:"الكنب",bed:"السرير",stool:"الكرسي"}[A.k]:m}),
   ID("(?:حطي|لصق|لزق|ركب)(ت|نا) (?:لزقه|لصقه|بلاستر|شاشه?|لزقات) (?:جروح|جرح|طبيه|طبي) علي (الجرح|رجلي|رجولي|كعبي|اصبعي|صبعي|يدي|جرحي)",(m,a,c,p,x)=>a+c+"ضمد"+p+" "+(x==="الجرح"?"جرحي":x)),
   ID("لزق(ت|نا) علي (رجلي|رجولي|كعبي|اصبعي|صبعي|يدي|جرحي)(?: (?:لزقه|لصقه|بلاستر|لزقه جروح|لصقه جروح))?",(m,a,c,p,x)=>a+c+"ضمد"+p+" "+x),
   ID("(دور|بحث|فتش)(ت|نا)((?: علي| عن)?(?: (?:ال)?[^\\sب]\\S+)?) ب(ال(?:سياره|شنطه|درج|دولاب|مجلس|بيت|غرفه|صندوق|كيس|ادراج|شنطه|حوش|مستودع|كراج))(?: كلها| كله)?",(m,a,c,v,p,x,n)=>a+c+v+p+x+" في "+n),
   ID("سحب(ت|نا)(?: (ال\\S+))? (?:ب|مع )(?:ال)?(?:جيب|سياره|موتر|وانيت|شاص|هايلكس|جمس|ددسن|لاندكروزر|باترول)(?: (?:خويي|خوي|صاحبي|ولد عمي|جارنا|ثاني|ثانيه|واحد|اخوي|العم|الشباب|قوي|قويه|دفع رباعي|الجيران))*",(m,a,c,p,x)=>{const V=WW&&WW.A.find(A=>A.fam==="vehicle"&&/stuck|flat|broken|off|idle/.test(A.st0||""));return V?a+c+"خليت الجيب يسحب "+(x||"السياره"):m}),
   ID("(?:ودي|نقل|شل|رحل|اخذ|خذي|حطي|دخل)(ت|نا) (ال\\S+) (?:ل|لل|الي |في |ب|عند )ثلاج(?:ه|ة) (?:ال)?(\\S+)",(m,a,c,p,x,n)=>/^(?:جيران|جار|جيراننا|جارنا|جيرانا|عمي|خالي|خويي|اهلي)$/.test(n)?a+c+"ودي"+p+" "+x+" للجيران":m),
   // («مسكت البزران وقعدتهم»)
   ID("(?:جلس|قعد)(ت|نا)(هم)(?= و|$)",(m,a,c,p)=>a+c+"خلي"+p+" "+(WW&&WW.A.some(A=>A.k==="boy"||A.k==="girl")&&/boy|girl/.test((WW.A.find(A=>A.per&&/^(boy|girl)$/.test(A.k))||{}).k||"")?"الاطفال":CROWDN())+" يجلسون"),
   // («جبت علبة حلاوة»: sweets, not a tin. «شريت كرتون موية»)
   ID("(جب|شري|اشتري|حضر|احضر|طلب|دبر|اخذ|لقي|طلع)(ت|نا)((?: له| لها| لهم| لي)?) (علبه|كيس|بكت|باكيت|كرتون|كرتونه|قطعه|حبه|حبتين|صندوق|كيلو|نص كيلو|ربع|نص|كم|كم حبه|شويه|شوي|صحن|طبق) ((?:حلاوه|حلاوي|حلا|حلويات|بن|قهوه|هيل|كيك|كيكه|مويه|ماء|ببسي|تمر|بسكوت|شيبس|شوكولاته|رز|فحم|ثلج|مناديل|كلينكس|سكر|شاي|كرك|حليب|خبز|بيض|عسل|عصير|رمل|ملح|بيتزا|كنافه|معمول|ايسكريم))(?= |$)",(m,a,c,v,p,t,b,x)=>WW&&WW.bag&&WW.bag.some(k=>({box:/كرتون|صندوق|علب/,bag:/كيس/,plate:/صحن|طبق/}[k]||/^$/).test(b))?m:a+c+v+p+t+" "+x),
   ID("(?:ودي|رجع|وصل|سلم|عطي)(ت|نا)(ه|ها)? (?:ل|الي |عند )(امه|ابوه|اهله|امها|ابوها|اهلها)",(m,a,c,p,s,n)=>a+c+"جبت الولد عند "+n),
   ID("بقي(?:ت|نا) (?:ال)?(?:زين|نظيف|سليم|باقي|بقيه|صالح)(?:ه|ين)?$",(m,a,c)=>c?a.trim():m),
   ID("(?:عطتني|عطاني|علمتني|علمني|قالتلي|قالت لي|ملتني|ارسلت لي|وصفت لي|قال لي) (?:ال)?(?:وصفه|وصفتها|طريقه|مقادير)",(m,a,c)=>a+c+"كتبت الوصفه")
  ];
 // («وستر الفتق», «وراح الألم»: what came of it, after a deed of his own. The ending of the film shows that)
 const CAME=/^و(?:رجع|انفتح|انطفي|انفك|ستر|غطي|خف|زان|ضبط|زبط|نجح|صلح|انحل|اشتغل|زال|انسد|وقف|برد|نشف|التصق|ثبت)$/;
 function idiom(text,W){WW=W||null;const low=LEX.base(text).replace(/\s+/g," ");let o=low;for(const[re,to]of IDIOMS)o=o.replace(re,to);o=o.replace(/\s+/g," ").trim();if(low.trim()===o)o=low;
  // («رميت الخربان», «كبيت القديم»: what is bad here, said without its name)
  if(W&&W.A){const has=re=>[W.focus].concat(W.A).some(A=>A&&re.test(A.k)),n=has(/^(teapot)$/)?"الشاي":has(/^(dallah|finjan)$/)?"القهوه":has(/^cake$/)?"الكيكه":has(/^(fridge|food|pot|rice_tray)$/)?"الاكل":"";
   if(n)o=o.replace(/(^| )([وف]?)(رمي|كب|كبي|شل|شلي|طلع|جمع|لمي|تخلص|ازل|بدل|غير)(ت|نا)( من)? (ال(?:خربان|فاسد|قديم|عفن|معفن|منتهي|بايت|محترق|حارق|وسخ|تالف))(?= |$)/g,(m,a,b,v,t,f,j)=>a+b+(v==="رمي"&&/^(?:الشاي|القهوه)$/.test(n)?"كبي":v)+t+(f||"")+" "+n+" "+j)}
  // («ناديت السواق»: the one at the wheel of what is driving off, not the man at the stop)
  if(W&&W.focus&&W.focus.fam==="vehicle"&&W.focus.st0==="moving"&&/^(bus|truck|taxi)$/.test(W.focus.k))o=o.replace(/(^| )([وف]?)(?:ال|لل)سواق(?= |$)/g,"$1$2الباص");
  const w=o.split(" ");for(let i=1;i<w.length;i++)if(CAME.test(w[i])&&/(?:ت|نا)(?:ه|ها|هم)?$/.test(w[0])&&(i+2>=w.length||!/^[وف].*(?:ت|نا)(?:ه|ها|هم)?$/.test(w.slice(i+1).join(" ")))&&w.length-i<=3){o=w.slice(0,i).join(" ");break}
  if(o===low)return text;
  /* (what was not reworded stays as he wrote it: «القهوة», not «القهوه», when he says it aloud) */
  {const T0=String(text).trim().split(/\s+/),L0=low.trim().split(" "),N=o.split(" ");if(T0.length===L0.length){let a=0;while(a<N.length&&a<L0.length&&N[a]===L0[a]){N[a]=T0[a];a++}let b=0;while(b<N.length-a&&b<L0.length-a&&N[N.length-1-b]===L0[L0.length-1-b]){N[N.length-1-b]=T0[L0.length-1-b];b++}o=N.join(" ")}}
  return o}
 /* ---- the last look ---- */
 /* c: {text, props}: ops → ops. One deed once; no deed for a thing in his bag that he never spoke of, when what he did speak of is there to be seen */
 // (food he names and did not pick: what it looks like in his hand)
 const DISH=[[/^(?:لحم|لحمه|ذبيحه|مشوي|كباب|meat|steak)/,"meat"],[/^(?:دجاج|دجاجه|chicken)/,"chicken"],[/^(?:سمك|سمكه|ربيان|fish)/,"fish"],[/^(?:خبز|خبزه|صامولي|تميس|bread)/,"bread"],[/^(?:بيض|بيضه|eggs?)/,"egg"],[/^(?:تمر|تمره|رطب|dates)/,"dates"],[/^(?:حلا|حلاوه|كيك|كيكه|cake)/,"cake"],[/^(?:تفاح|تفاحه|فاكهه|فواكه|apple|fruit)/,"apple"],[/^(?:بصل|بصله|onion)/,"onion"]],
  dish=w=>{const q=DISH.find(q=>q[0].test(w));return q?{id:"x:"+q[1],label:w,icon:"c_"+q[1],ext:1}:null};
 function tidy(L,c){const low=LEX.norm(String(c.text||"")),mine=o=>!o.by||o.by==="hero",said=p=>!!p&&(p.ext?true:LEX.item(low,{n:p.label})>=0),me=L.filter(mine),real=me.filter(o=>o.k!=="come"&&!o.un&&!(o.wit&&o.it&&!said(o.it)));
  let R=L.filter(o=>!(mine(o)&&real.length&&!real.includes(o)&&o.it&&!said(o.it)&&(o.un||o.wit)&&!(o.it2&&said(o.it2))&&o.k!=="come"));
  const TN=o=>o.tgt||o.a||null,ITS=o=>[o.it,o.it2].filter(Boolean);
  for(let i=0;i<R.length;i++)for(let j=R.length;j-->i+1;){const p=R[i],o=R[j];if(!mine(p)||!mine(o))continue;const a=ITS(p),b=ITS(o),sub=(x,y)=>x.every(q=>y.includes(q));
   // (warmed on the coals: that is the deed, not first in his hands and then once more on the fire)
   if(p.link==="cook"&&j===i+1&&/^(heat|cook|put)$/.test(o.k)&&b.length&&a.includes(b[0])&&!o.rig&&o.tgt&&/^(fire_pit|grill|stove)$/.test(o.tgt.k)){R.splice(i,1);i--;break}
   if(/^(wrap|stick)$/.test(p.link||"")&&j===i+1&&o.k==="heal"&&sub(b,a)){R.splice(i,1);i--;break}
   const st=TN(p)===TN(o)||!TN(o)||!TN(p);if(!st)continue;
   // the very same deed again; or a nail driven home twice, a car pulled twice
   if(o.k===p.k&&(o.rig||"")===(p.rig||"")&&o.k!=="use"&&(a.length&&sub(b,a)&&sub(a,b)||!b.length&&TN(p)&&TN(p)===TN(o))&&!/^(hit|kick|say|shout|throw)$/.test(o.k)){R.splice(j,1);continue}
   if(b.length&&sub(b,a)&&j===i+1&&/^(use|repair|hammer|hit)$/.test(p.k)&&/^(repair|hammer|hit|hold|connect)$/.test(o.k)&&(p.link==="drive"||p.k==="repair"&&o.k==="hammer")){if(p.link==="drive"){if(o.rig){p.tgt=p.tgt||o.tgt}R.splice(j,1)}else R.splice(i,1),i--;break}
   if(!b.length&&a.length&&o.k===p.k&&TN(p)&&TN(p)===TN(o)&&/^(remove|pull|take|lift|sweep|dry|wash|cut|open|repair|cover)$/.test(o.k)){R.splice(j,1);continue}
   // (what the two of them do together is done: not each of them once more)
   if(p.link&&j===i+1&&(p.link==="fan"&&/^(blow|put)$/.test(o.k)||p.link==="tip"&&o.k==="put"&&b.length&&sub(b,a)&&!(o.tgt&&(o.tgt.per||o.tgt.ani||o.rel==="in"))||p.link==="fill"&&/^(throw|put)$/.test(o.k)&&b.length&&sub(b,a))&&!o.rig){R.splice(j,1);j=R.length;continue}
   if(p.link==="tip"&&/^(tape|tie|wrap)$/.test(o.k)&&b.length&&sub(b,a)&&!o.rig&&!(o.tgt&&(o.tgt.per||o.tgt.ani))){R.splice(j,1);continue}
   if(o.k===p.k&&/^(drag|tow)$/.test(o.rig||"")&&/^(drag|tow)$/.test(p.rig||"")){R.splice(j,1);continue}}
  const key=p=>String(p&&(p.icon||p.id)||"").replace(/^(?:x:|c_)+/,"");
  // («شلت اللعبة وحطيت مكانها لحم»: the meat goes into the dish the toy came out of; the dish does not turn into anything)
  for(let i=1;i<R.length;i++){const o=R[i],p=R[i-1],DS=/^(rice_tray|pot|pan|plate|bowl|cup|table|round_table|desk|shelf|box|crate|fridge)$/;if(!mine(o)||!mine(p)||!/^(lift|take|remove|pull)$/.test(p.k)||!TN(o))continue;let into=TN(o);if(o.rig==="become"){if(TN(p)===into)continue}else if(o.k!=="put"||TN(p)!==into||o.rel&&o.rel!=="on")continue;else into=c.W&&(DS.test(c.W.focus.k)?c.W.focus:c.W.A.find(A=>DS.test(A.k)&&A!==TN(p)));if(!into||!DS.test(into.k))continue;
   const w=(/(?:^| )(?:مكانها?|بدالها?|محلها?) (?:ال)?([^\s]{2,})/.exec(LEX.norm(String(o.cap||"")))||[])[1];if(!w)continue;const it=(c.props||[]).find(q=>LEX.item(LEX.norm(String(o.cap||"")),{n:q.label})>=0)||dish(w);if(!it)continue;Object.assign(o,{k:"put",it,rig:null,a:null,b:null,th:null,tgt:into,rel:/^(table|round_table|desk|shelf)$/.test(into.k)?"on":"in"})}
  // («حطيت المخدة وجلسته عليها»: he sits down on what was just laid there for him; it is not handed to him once more, nor is a chair fetched)
  for(let i=1;i<R.length-1;i++){const o=R[i],p=R[i-1],n=R[i+1];if(!mine(p)||!p.it||p.k!=="put"||!n.by||n.k!=="sit"||!mine(o)||!(o.rig==="bring"&&o.a&&o.a!=="hero"&&!o.it||o.k==="give"&&o.it===p.it))continue;R.splice(i,1);n.it=p.it;if(p.rel!=="floor"&&!(TN(p)&&TN(p).per)){p.rel="floor"}break}
  // («حطيت حصاة تحت الجاك ورفعت السيارة»: the stone goes under the jack that stands there, and the jack lifts the car)
  {const WA=(c.W&&c.W.A)||[],J=WA.find(A=>A.k==="jack"),m=J&&/(?:^|\s)[وف]?(?:حطي|ركب|دخل|ثبت)(?:ت|نا)\s+(?:\S+\s+){1,2}تحت\s+(?:ال)?(?:جاك|رافعه)(?=$|\s)/.exec(low),i=m?R.findIndex(o=>mine(o)&&o.it&&(key(o.it)==="jack"&&o.it2||o.it2&&key(o.it2)==="jack")):-1;
   if(i>=0){const o=R[i],st=key(o.it)==="jack"?o.it2:o.it,jk=key(o.it)==="jack"?o.it:o.it2,car=WA.find(A=>A.fam==="vehicle"),caps=String(o.cap||"").split(/\s+(?=و(?:رفع|شل))/),up=car&&/(?:^|\s)و?(?:رفع|شل)(?:ت|نا)/.test(low);
    const L1=[{k:"put",it:st,it2:null,tgt:J,a:null,b:null,rel:"under",cap:caps[0]||o.cap,w:o.w,own:1}];if(up&&!R.some((q,j)=>j!==i&&q.k==="lift"))L1.push({k:"lift",rig:"jack",it:jk,it2:null,tgt:car,a:car,b:null,rel:null,cap:caps[1]||"ورفعت السيارة",w:o.w+.5,own:1});R.splice(i,1,...L1)}}
  // («قصيت طرف الشماغ»: the one that is caught on the nail, on his head; not another one out of nowhere)
  {const M=((c.W&&c.W.A)||[]).find(A=>A.per&&A.o&&A.o.link!=null);if(M)R.forEach(o=>{if(mine(o)&&!o.rig&&(o.tgt&&o.tgt.k==="c_shmagh"&&/^(cut|pull|remove|lift|hold|wash|tie)$/.test(o.k)||/^(cut|pull|remove|lift|open|take)$/.test(o.k)&&(!o.tgt||/^(sofa|nail)$/.test(o.tgt.k))&&/(?:^| )(?:ال|لل|بال)?(?:شماغ|شماغه|شماغي|غتره|غترته|غترتي)(?: |$)/.test(LEX.norm(String(o.cap||""))))){if(o.k==="open"||o.it&&key(o.it)==="shmagh"){o.k="pull";o.it=null}o.tgt=M;if(o.a)o.a=M}})}
  // (what he picked and never spoke of is not forced on a deed that wants no tool: no window is opened with a phone, no lamp changed with a rope)
  if(!/^[a-z]/.test(low.trim())||1){const NAT={remove:/pliers|tongs|spoon|stick|magnet|hook|knife|wrench|hammer|glove|tissue|rod|rope|net|plunger|fork|driver|screw|gum/,cut:/knife|scissors|saw|ruler|card|spoon|axe/,chase:/horse|bike|scooter|stick|broom|horn|dog/,run:/horse|bike|scooter/,sorry:/flower|coffee|karak|dates|gift|teddy|cand|sweet/,fetch:/rod|hook|net|bag|stick|magnet|bucket|box|rope/,cheer:/flag|horn|drum|balloon/,pour:/water|oil|milk|coffee|karak|tea|bucket|cup|dallah|sand|soap|perfume|cleaner|honey|sugar|cream|cardamom|juice|cola|laban|paint|ice|bottle|pot|jug|salt|flour|rice/,put:/^$/,give:/^$/,read:/book|phone/,say:/horn|mic|phone|nokia/,shout:/horn|mic/,order:/horn|mic|flag|whistle/,scare:/horn|stick|drum|alarm|torch|mask|broom|speaker/,expel:/horn|stick|broom|drum|alarm|water|cleaner|fan/,swap:/battery|bulb|tire|charger|phone|cable|wire/,switch:/torch|candle|fan|phone|nokia|lamp|alarm|battery|generator|lantern|light|cd|radio|speaker|remote|pad/,open:/wrench|key|driver|knife|plunger|hammer|pipe|pliers|scissors|umb|coin/,hold:/rope|tape|stone|glue|magnet|stick|peg|brick|umb|glove/,repair:/wrench|driver|hammer|pliers|tape|glue|pipe|needle|nail|mobo|battery|bulb|wire|cable|gum|stick|plank|rope/,fall:/^$/,stop:/flag|horn|stone|brick|stick|rope|cone|wood|plank/,wait:/^$/,spin:/^$/,unplug:/glove|stick|pliers|scissors|knife/,cook:/oven|stove|wood|charcoal|pot|pan|lid|spoon/,seek:/torch|phone|lantern|candle|glasses|lens|magnet|compass|dog/};
   const any=(c.props||[]).some(said),deeds=R.filter(mine).length;for(let i=R.length;i--;){const o=R[i],n=NAT[o.k];if(!n||!mine(o)||o.rig&&o.rig!=="crowd"||!o.it||o.it.ext||said(o.it)||o.it2&&said(o.it2))continue;const k=key(o.it);if(n.test(k)&&!(o.k==="scare"&&deeds>1&&!/خوف|فزع|طرد|هش|روع|scare/.test(low))&&!(o.k==="switch"&&TN(o)&&TN(o).k!==k&&/^(torch|fan|candle)$/.test(k)))continue;if(TN(o)&&(TN(o).k===k))continue;
    if(/^(put|give)$/.test(o.k)){if(!o.link&&R.some(q=>q!==o&&mine(q)&&q.it&&(said(q.it)||q.k===o.k)&&q.it!==o.it)&&(/^(oven|stove|fridge)$/.test(k)||o.k==="give"&&R.some(q=>q!==o&&q.k==="give"&&mine(q)&&TN(q)===TN(o))))R.splice(i,1);continue}
    if(o.un||o.k==="cook"||o.k==="spin"||o.k==="scare"){if(deeds>1||R.length>1){R.splice(i,1);continue}}
    if(any||TN(o)||/^(say|fall|wait|shout|order)$/.test(o.k))o.it=null}}
  for(let i=R.length;i--;)if(mine(R[i])&&R[i].k==="spin"&&!TN(R[i])&&R.length>1&&(!R[i].it||R[i].it.ext&&!/(?:^| )[وف]?(?:لفي|دور|لوي|برم|فر)/.test(low)))R.splice(i,1);
  for(const o of R)if(mine(o)&&o.k==="call"&&!o.rig&&TN(o)&&!TN(o).per&&!TN(o).ani&&!TN(o).c&&!/^(atm|elevator|phone|cashier|intercom)$/.test(TN(o).k)){o.tgt=o.a=null}
  // (swept up is what lies there, not the bin it goes into; what he filled the bucket for gets the water)
  for(let i=0;i<R.length;i++){const o=R[i],p=R[i-1],f=c.W&&c.W.focus;if(mine(o)&&/^(sweep|tidy)$/.test(o.k)&&o.tgt&&o.tgt.k==="trash"&&f&&!f.per)o.tgt=f;if(mine(o)&&o.k==="pour"&&o.wit&&p&&p.link==="fill"&&p.tgt&&o.tgt&&o.tgt!==p.tgt&&(typeof o.tgt==="string"||o.tgt.ext||o.tgt.k==="puddle"))o.tgt=p.tgt;
   // («كنست الصحن المكسور» with a plate in the bag as well: the plate is what is swept, the broom sweeps)
   if(mine(o)&&/^(sweep|collect)$/.test(o.k)&&o.it&&!TN(o)){const A=((c.W&&c.W.A)||[]).find(A=>A.k===key(o.it)),b=(c.props||[]).find(q=>/^(broom|vacuum|shovel|dustpan)$/.test(key(q)));if(A){o.tgt=A;o.it=b||null}}}
  if(R.filter(mine).length>1)for(let i=R.length;i--;)if(mine(R[i])&&R[i].un&&!R[i].it&&!TN(R[i])&&/^(cook|use|spin|look|hold)$/.test(R[i].k))R.splice(i,1);
  // (his own words make a film already: nothing is thought up for what he left in the bag)
  {let I2="";try{I2=LEX.norm(idiom(String(c.text||""),c.W)||"")}catch(e){}const TX=" "+low+" "+I2+" ",his=o=>{const w=LEX.norm(String(o.cap||"")).trim().split(/\s+/).slice(0,2).join(" ");return!!w&&TX.includes(" "+w)},real1=o=>o.k!=="come"&&!o.un&&(his(o)||!mine(o));
   for(let i=R.length;i--;){const o=R[i];if(!mine(o)||/^(come|say|call|run|trip|seek|look)$/.test(o.k)||o.rig==="duo"||o.rig==="arrive"||his(o)||!(o.it?(c.props||[]).includes(o.it)&&!said(o.it):o.wit))continue;if(R.some(q=>q!==o&&real1(q)))R.splice(i,1)}
   // (one deed of his with every tool of the bag in turn: once will do)
   for(let i=R.length;i-->1;){const o=R[i],p=R[i-1];if(mine(o)&&mine(p)&&o.k===p.k&&o.cap===p.cap&&o.it&&p.it&&o.it!==p.it&&!said(o.it)&&TN(o)===TN(p)){const NT={cut:/knife|scissors|saw|card/,sweep:/broom/,dry:/tissue|towel|sponge/,throw:/ball|stone/}[o.k];if(NT&&NT.test(key(o.it))&&!NT.test(key(p.it)))R.splice(i-1,1);else R.splice(i,1)}}
   // («رميت الجوال من الدريشة»: the phone, not what is in the bag)
   for(const o of R)if(mine(o)&&/^(throw|push|pull|drop)$/.test(o.k)&&!o.rig&&o.it&&!o.it.ext&&!said(o.it)){const w=LEX.norm(String(o.cap||"")).split(/\s+/)[1]||"",A=/^ال/.test(w)&&((c.W&&c.W.A)||[]).find(A=>!A.per&&!A.ani&&TN(o)!==A&&(()=>{try{return SSPEC.kindOf(w)===A.k}catch(e){return false}})());if(A){const b=TN(o);Object.assign(o,o.k==="throw"?{rig:"toss",a:A,b,tgt:A,it:null,rel:/ (?:من|في|داخل) /.test(o.cap)?"in":null}:{tgt:A,it:null})}}
   // (what it is for is not one more deed of his)
   for(let i=R.length;i--;){const o=R[i],w=LEX.norm(String(o.cap||"")).split(/\s+/)[0]||"";if(R.length>1&&/^[يت]/.test(w)&&w.length>3&&!/^ت\S*(?:ت|نا)$/.test(w)&&new RegExp("(?:^| )(?:عشان|علشان|لجل|قبل لا|قبل ما|بدون ما) (?:ما |لا )?(?:ال\\S+ )?"+w.replace(/[^\u0621-\u064a]/g,"")+"(?: |$)").test(low)&&(mine(o)||/^(chase|go|run)$/.test(o.k)))R.splice(i,1)}
   // («سكرت شق الخيمة»: the slit is there already, he does not make one)
   if(/(?:سكر|لزق|لصق|سد|خيط|خيطت|رقع|غطي)\S* (?:ال)?(?:شق|فتق|فتحه)/.test(low)&&R.length>1)for(let i=R.length;i--;)if(mine(R[i])&&R[i].k==="split"&&R.some(q=>q!==R[i]&&mine(q)&&TN(q)===TN(R[i]))){const it=R[i].it;R.splice(i,1);const q=R.find(q=>mine(q)&&!q.it&&/^(tape|sew|cover)$/.test(q.k));if(q&&it)q.it=it}
   // (up on his friend's shoulders: the friend is what he stands on, whatever is in the bag)
   if(/(?:كتوف|كتف|اكتاف|ظهر) (?:خويي|خوي|صاحبي|زميلي|اخوي|الشباب)/.test(low)){const o=R.find(o=>mine(o)&&/^(climb|stand|sit)$/.test(o.k));if(o&&!(o.it&&/colleague/.test(key(o.it)))){o.it=(c.props||[]).find(p=>/colleague/.test(key(p)))||{id:"x:colleague",label:"خويّك",icon:"c_colleague",ext:1}}if(o){delete o.rig;o.it2=null;for(let i=R.length;i--;)if(R[i].k==="come"&&/^(man|colleague)$/.test(String((R[i].cs||[])[0])))R.splice(i,1)}}
   // («وردة بدال البالونة»: the balloon is what he leaves)
   {const m=/(?:^| )(?:بدال|بدل|مكان|عوض عن) (?:ال)?(\S+)/.exec(low);if(m)for(let i=R.length;i--;){const o=R[i];if(R.length>1&&mine(o)&&o.it&&(c.props||[]).includes(o.it)&&/^(give|put)$/.test(o.k)&&LEX.item(m[1],{n:o.it.label})>=0&&R.some(q=>q!==o&&mine(q)&&q.k===o.k&&q.it&&q.it!==o.it&&TN(q)===TN(o)))R.splice(i,1)}}
   // (sand, salt, sugar on the wet floor: strewn over the wet)
   {const P=((c.W&&c.W.A)||[]).find(A=>A.k==="puddle"&&!A.ext);if(P)for(const o of R)if(mine(o)&&/^(spray|pour|season|put|throw)$/.test(o.k)&&o.rig!=="strew"&&(!o.rig||o.k!=="put")&&/^(sand|salt|sugar|flour|rice)$/.test(key(o.it||{}))&&(!TN(o)||TN(o)===P)&&/(?:ارض|ارضيه|مويه|ماء|بقعه|زلق|بلل|بلاط)/.test(LEX.norm(String(o.cap||""))))Object.assign(o,{k:"put",rig:"strew",rel:"on",tgt:P,a:null,b:null})}
   // (his own rope is the rope)
   for(const o of R)if(mine(o)&&o.it&&o.it.ext&&o.it.quiet){const p=(c.props||[]).find(p=>key(p)===key(o.it));if(p)o.it=p}
   for(const o of R)if(o.k==="say"&&o.say&&/^(?:لين|الين|حتي|حتى|عشان|علشان)(?: |$)/.test(LEX.norm(String(o.say))))delete o.say;
   // (pliers for the paper that is stuck, paper for the tray)
   for(const o of R)if(mine(o)&&o.rig!=="duo"&&o.it&&o.it2&&said(o.it)&&said(o.it2)&&/^(remove|insert|fill|pull|open|cut)$/.test(o.k)){const cp=LEX.norm(String(o.cap||"")),h=p=>LEX.item(cp,{n:p.label})>=0,a=h(o.it),b=h(o.it2);if(a&&!b)o.it2=null;else if(b&&!a){o.it=o.it2;o.it2=null}}
   /* (but the one he puts on the other in his own words, that is seen: «ثبت الجوال على العصا») */const joined=o=>{if(o.link!=="tip")return false;const cp=LEX.norm(String(o.cap||""));return[o.it,o.it2].every(p=>LEX.item(cp,{n:p.label})>=0)};
   for(let i=R.length;i--;){const o=R[i];if(o.rig==="duo"&&/^(wrap|tip|both|loud)$/.test(o.link||"")&&!joined(o)&&o.it2&&[o.it,o.it2].every(p=>R.some(q=>q!==o&&mine(q)&&!q.un&&(q.it===p||q.it2===p)&&his(q))))R.splice(i,1)}}
  // (no word of his for the deed and none for the thing: nobody asked for it)
  if(R.filter(mine).length>1){let K=[];try{K=LEX.acts(low).map(a=>a.k)}catch(e){}for(let i=R.length;i--;){const o=R[i];if(mine(o)&&/^(tie|tape|put|insert|throw|hit|give|sing|sweep|hold|cover)$/.test(o.k)&&!o.rig&&o.it&&!o.it.ext&&!said(o.it)&&(!K.includes(o.k)&&(c.props||[]).length>1&&R.some((q,j)=>j<i&&mine(q)&&q.cap===o.cap)||R.some(q=>q!==o&&mine(q)&&q.k===o.k&&q.it&&q.it!==o.it&&/^(sing|sweep)$/.test(o.k)&&!(o.k==="sing"&&key(o.it)==="drum"&&/طبل|دق/.test(low))))&&R.filter(mine).length>1)R.splice(i,1)}}
  for(let i=R.length;i-->1;){const o=R[i];if(mine(o)&&/^(open|sweep|dry|wash|unplug|switch|close|lift|pay)$/.test(o.k)&&R.slice(0,i).some(p=>mine(p)&&p.k===o.k&&(p.rig||"")===(o.rig||"")&&(p.it===o.it||o.k==="pay"&&o.it&&!said(o.it))&&TN(p)===TN(o)))R.splice(i,1)}
  // (one call to the restaurant is one call)
  for(let i=R.length;i-->1;){const o=R[i];if(mine(o)&&o.k==="call"&&!o.it&&!TN(o)&&R.slice(0,i).some(p=>mine(p)&&p.k==="call")&&(R[i-1].k==="call"||R.slice(i+1).some(q=>q.rig==="deliver")))R.splice(i,1)}
  // («حطيت الجوال تحت المخدة», «وحطيت عليه مخدة»: two things of his, one laid on the other)
  for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.k!=="spin"||!o.it||!/(?:^| )[وف]?(?:حطي|ركب|خلي)(?:ت|نا)/.test(LEX.norm(String(o.cap||""))))continue;const cp=LEX.norm(String(o.cap||"")),two=(c.props||[]).filter(p=>LEX.item(cp,{n:p.label})>=0),other=two.find(p=>p!==o.it)||null,bot=/ تحت /.test(cp)?two.find(p=>p!==o.it):o.it,top=bot===o.it?other:o.it,prev=R.slice(0,i).reverse().find(q=>mine(q)&&q.it===bot&&q.k==="put");
   const A=((c.W&&c.W.A)||[]).find(A=>A.k===key(bot)||A.k==="c_"+key(bot));if(top&&A){Object.assign(o,{k:"put",it:top,it2:null,tgt:A,a:null,b:null,rel:"on",rig:null});const n=R[i+1];if(n&&mine(n)&&n.k==="sit"){n.it=/pillow|box|chair|bucket|carpet/.test(key(top))?top:n.it;n.it2=null}}
   else if(prev){R.splice(i,1);const n=R[i];if(n&&n.k==="sit"&&mine(n)&&/box|chair|bucket|cooler/.test(key(bot)))n.it=bot;i--}}
  // (ice in front of the fan: the cold goes where he points it)
  {const o=R.find(o=>mine(o)&&o.rig==="duo"&&o.link==="both"&&o.it2&&[o.it,o.it2].some(q=>key(q)==="fan")&&[o.it,o.it2].some(q=>key(q)==="ice"));if(o){const fan=key(o.it)==="fan"?o.it:o.it2,ice=fan===o.it?o.it2:o.it,P=((c.W&&c.W.A)||[]).find(A=>A.per&&/^(sweat|panic|angry|shocked|faint|cry)$/.test(A.st0))||((c.W&&c.W.A)||[]).find(A=>A.per);if(P)R.splice(R.indexOf(o),1,{k:"put",it:ice,it2:null,tgt:P,a:null,b:null,rel:"front",cap:o.cap,w:o.w,own:1},{k:"blow",it:fan,it2:null,tgt:P,a:P,b:null,rel:null,cap:o.cap,w:o.w+.3,own:1})}}
  // («دهنت الخبز بالعسل»: the honey goes on the bread, once; the empty dish has nothing to do with it)
  for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.rig!=="duo"||!o.it2||!/^(spread|sweeten|stir|fill|pack|cook)$/.test(o.link||""))continue;const n=R[i+1];if(n&&mine(n)&&!n.it2&&/^(paint|pour|fill|mix|cook|cover|put)$/.test(n.k)&&(!n.tgt||n.tgt===o.tgt)&&n.it&&(n.it===o.it||n.it===o.it2)&&Math.abs((n.w||0)-(o.w||0))<1)R.splice(i+1,1)}
  // («جلست على خويي بدال الكرسي»: the friend is the chair; he does not come to mend it)
  {const m=/(?:^|\s)[وف]?(?:جلست|قعدت|جلسنا|قعدنا|نجلس|اجلس|اقعد)\S*\s+(?:علي|فوق)\s+(?:ظهر\s+)?(خويي|خوي|خويك|صديقي|صاحبي|زميلي|الزميل|زميل)(?=$|\s)/.exec(low),o=m&&R.find(o=>mine(o)&&o.k==="sit"&&(!o.it||key(o.it)==="colleague"));
   if(o){const it=(c.props||[]).find(p=>key(p)==="colleague")||{id:"x:colleague",label:"خويي",icon:"c_colleague",ext:1};Object.assign(o,{it,tgt:null,a:null,rig:null,to:null,no:0,cap:o.cap||m[0].trim()});R=R.filter(q=>!(q!==o&&(q.k==="come"&&(q.cs||[]).length<2||q.by&&q.auto||mine(q)&&q.it===it)))}}
  // («حطيت المخدة على الكرتون وجلسته عليها»: the two of them made one seat; down it goes, and down he sits)
  for(let i=1;i<R.length-1;i++){const o=R[i],p=R[i-1],n=R[i+1];if(!mine(p)||p.link!=="pack"||!p.it2||!n.by||n.k!=="sit"||n.it||!mine(o)||o.rig!=="bring"||o.it)continue;const q=[p.it,p.it2].find(q=>/^(box|chair|bucket|cooler)$/.test(key(q)))||p.it;Object.assign(o,{k:"put",it:q,rig:null,a:null,b:null,rel:"floor",tgt:TN(p)||n.by});n.it=q}
  for(let i=0;i<R.length-1;i++){const p=R[i],n=R[i+1];if(mine(p)&&p.it&&p.k==="put"&&!p.rig&&/^(floor|beside|front)$/.test(p.rel||"floor")&&n.by&&n.k==="sit"&&!n.it&&/^(pillow|chair|box|bucket|carpet|towel|cushion|blanket|tire|cooler|stool|book|plank|brick|stone)$/.test(key(p.it))){n.it=p.it;n.tgt=null}}
  // (nothing is laid on a table that lies on its back: it is set on its feet first)
  for(let i=0;i<R.length;i++){const o=R[i],T=TN(o);if(!mine(o)||!T||!/^(table|round_table|desk|chair|shelf)$/.test(T.k)||T.st0!=="fallen"||!/^(put|give|cover)$/.test(o.k)||!/^(on|in)$/.test(o.rel||"on")||!o.it)continue;if(R.slice(0,i).some(q=>TN(q)===T&&/^(repair|lift|flip|hold|pull|push|help)$/.test(q.k)))continue;R.splice(i,0,{k:"repair",it:null,it2:null,tgt:T,a:T,b:null,rel:null,cap:o.cap,w:o.w-.01,n:0,own:1});i++}
  for(const o of R){if(!mine(o)||o.rig&&o.rig!=="mount")continue;const k=o.it?key(o.it):"";
   // (nobody rings with a sandwich, and what he never spoke of is no part of getting in or up)
   if(o.k==="call"&&o.it&&!/^(phone|nokia|phonelight|horn|laptop|mic|radio|alarm)$/.test(k)){const n=R[R.indexOf(o)+1];if(n&&mine(n)&&!n.it&&/^(say|show|give)$/.test(n.k))n.it=o.it;o.it=null}
   if(/^(ride|climb|trip|run|sit)$/.test(o.k)&&o.it&&!o.it.ext&&!said(o.it)&&!/^(ladder|chair|rope|box|stool|carpet)$/.test(k))o.it=null;
 // (sugar goes into the pot, not beside it)
   if(/^(put|use|spread|throw)$/.test(o.k)&&!o.rig&&/^(sugar|cardamom|milk|honey|salt|spice|coffee|karak|rice|egg|butter|cream|lemon)$/.test(k)&&TN(o)&&/^(teapot|dallah|pot|pan|cup|finjan|kettle|rice_tray)$/.test(TN(o).k)&&!/(?:^| )(?:جنب|جمب|تحت|حول|قدام|عند|beside|near|under)(?: |$)/.test(low)&&!/^(broken|fallen)$/.test(TN(o).st0||"")){o.tgt=TN(o);o.a=o.b=null;o.k="pour";o.rel="in"}
   if(o.k==="remove"&&/^(broom|brush|vacuum)$/.test(k))o.k="sweep";
   if(o.k==="say"&&!o.say&&/مكالم|يدق علي|يتصل|اتصل/.test(low)&&R.some(q=>q.k==="call"))o.say="عندي مكالمة!";
   // (wood is gathered, it is no broom)
   if(/^(sweep|tidy)$/.test(o.k)&&o.it&&/^(wood|charcoal|stone|flower|dates|coin|nail|peg|egg|onion|rice|sand|sandwich)$/.test(k)){o.k="take";o.tgt=o.a=null;o.rel=null}
   // (poured, pinned, stuck on nothing that he names: on what he turns to next, or on what is in trouble)
   if(/^(pour|spray|connect|cover|plug|tape|sew)$/.test(o.k)&&o.it&&!TN(o)&&!o.b&&!o.rel&&c.W){const n=R.slice(R.indexOf(o)+1).find(q=>mine(q)&&q.tgt&&q.tgt!=="hero"&&!q.tgt.per),f=c.W.focus;if(!(!n&&f.per&&/^(pour|spray)$/.test(o.k))&&!/^(coffee|karak|dallah|milk|bucket|cup|plate)$/.test(k)&&!/(?:هم|كم)$/.test(LEX.norm(String(o.cap||"")).split(" ")[0])&&!(o.k==="pour"&&/ارض|بلاط|floor|ground/.test(low)))o.tgt=n?n.tgt:f}
   // (what he swept into the bag is thrown away, not onto the fridge)
   {const p=R[R.indexOf(o)-1];if(o.k==="throw"&&p&&mine(p)&&/^(sweep|tidy|clean|collect)$/.test(p.k)&&p.it===o.it&&o.it&&TN(o)&&!TN(o).per&&!TN(o).ani){o.tgt=o.a=null;o.rel=null}}
   if(/^(tape|tie|cover)$/.test(o.k)&&/^(towel|shmagh|cotton|tissue|cloth)$/.test(k)&&TN(o)&&TN(o).per&&/(?:^| )[وب]?(?:يدي|ايدي|يديني|كفي|رجلي|اصبعي|صبعي)(?: |$)/.test(low))o.k="heal";
   if(o.k==="distract"&&TN(o)&&TN(o).k==="hole")o.k="dig";
   // (a nail goes into the wall or the wood he has just worked on, never into the drill that is dead)
   if(/^(insert|put|hammer)$/.test(o.k)&&/^(nail|peg)$/.test(k)&&TN(o)&&/^(drill|phone|laptop|mic|camera|cable|fuse_box|toolbox|puddle)$/.test(TN(o).k)&&!o.rig){const q=R.slice(0,R.indexOf(o)).reverse().find(q=>mine(q)&&TN(q)&&/^(wall|plank|table|crate|door|desk|shelf)$/.test(TN(q).k));if(q){o.k="hammer";o.tgt=TN(q);o.a=o.b=null;o.rel=null}}
   // («شديت الأنبوب ولفيته باللزق»: made tight with the tool that is for it, and taped after that)
   if(o.k==="repair"&&!o.rig&&/^(tape|glue|gum)$/.test(k)&&/(?:^| )[وف]?(?:ال)?(?:شدي?ت|صلحت|ركبت|فكيت|شدين|صلحنا)/.test(low)&&/(?:^| )[وف](?:لفي|لزق|لصق|غطي)/.test(low)){const p=(c.props||[]).find(p=>/^(pipe|wrench|pliers|hammer|screwdriver)$/.test(key(p)));if(p&&!said(p)&&!R.some(q=>q.it===p)){R.splice(R.indexOf(o),0,Object.assign({},o,{it:p}))}o.k="tape"}
   // (a dressing on his own hand is one deed, with both of them)
   {const n=R[R.indexOf(o)+1];if(o.k==="heal"&&n&&mine(n)&&/^(tape|wrap|heal)$/.test(n.k)&&TN(n)===TN(o)&&n.it&&n.it!==o.it){o.it2=n.it;R.splice(R.indexOf(n),1)}}
   // (up the ladder to it: one deed, done up there)
   {const n=R[R.indexOf(o)+1];if(o.k==="climb"&&!o.then&&k==="ladder"&&n&&mine(n)&&(!n.it||n.it===o.it)&&!n.rig&&n.tgt&&n.tgt!=="hero"&&!n.tgt.per&&/^(hold|take|remove|pull|switch|repair|open|hang|cut|unplug)$/.test(n.k)){o.then=n.k;o.aim=o.tgt=n.tgt;o.cap=[o.cap,n.cap].filter(Boolean).join(" ");R.splice(R.indexOf(n),1)}}
   // (sand is spread over the spill, it is no lump on top of the can)
   if(/^(pour|spray|throw|put|spread|cover)$/.test(o.k)&&/^(sand|salt|flour|sugar)$/.test(k)&&TN(o)&&/^(spill|leaking|fallen|slippery|wet)$/.test(TN(o).st0||"")&&!TN(o).per&&!TN(o).ani&&(!o.rel||o.rel==="on")&&!o.rig){o.tgt=TN(o);o.a=o.b=null;o.k="pour";o.rel=null}
   // (it drips on the table: what goes under it goes on the table)
   if(/^(put|use)$/.test(o.k)&&o.it&&o.rel==="under"&&c.W&&TN(o)&&/^(ac|pipe)$/.test(TN(o).k)&&TN(o).st0==="leaking"&&!o.rig){const t=c.W.A.find(A=>/^(table|desk|round_table)$/.test(A.k)&&!A.ext);if(t&&!c.W.A.some(A=>A.per&&/^(sit|sleep)$/.test(A.st0))){o.tgt=t;o.a=o.b=null;o.rel="on"}}
   // (what he said, in his own words)
   if(/^(say|shout)$/.test(o.k)&&!(R[R.indexOf(o)+1]||{}).by){
    const T=" "+String(c.text||"").replace(/[إأآ]/g,"ا")+" ",DEV=/\sب(?:ال)?(?:مكبر|ميكروفون|مايك|بوق|سماعه|سماعة|جوال)(?: الصوت)?(?=\s)/g,m=/\sو?قل(?:ت|نا)(?:له|لها|لهم)?\s+(?:(?:له|لها|لهم|لهن|لا?ا?بو\s+\S+|لام\s+\S+|(?!لازم|لما|لو\s|ليش|ليه)لل?\S{3,})\s+)?(.+?)(?=\s+و\S+(?:ت|نا)(?:ه|ها|هم)?\s|\s+(?:عشان|علشان)\s|\s*$)/.exec(T.replace(DEV,""));
    const x=m&&m[1].trim().replace(/[.!،؟]+$/,""),old=String(o.say||"").replace(/[!؟.]+$/,"").replace(/[إأآ]/g,"ا").trim();
    // (his whole sentence, but for a line that is no part of it)
    if(x&&x.length>1&&x.length<40&&(!old||x!==old&&(x.includes(old)||old.includes(x)||DEV.test(" "+old+" ")))){const raw=String(c.text||""),k=raw.replace(/[إأآ]/g,"ا").indexOf(x);o.say=(k>=0?raw.substr(k,x.length):x)+"!"}}
   // (one talks to somebody)
   if(/^(say|sorry|whisper|order)$/.test(o.k)&&o.tgt&&o.tgt!=="hero"&&!o.tgt.per&&!o.tgt.ani&&o.tgt.fam!=="vehicle")o.tgt=c.W&&c.W.A.find(A=>A.per&&!A.ext&&A!==(c.W.hero&&c.W.hero.A))||null}
  // (said is said: what he tells them is not acted out as well)
  for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.k!=="say"||!o.say)continue;const T=" "+LEX.norm(String(o.say)).replace(/[!؟?.،]/g," ")+" ";for(let j=R.length;j-->i+1;){const q=R[j],w=LEX.norm(String(q.cap||"")).replace(/^و/,"").split(" ")[0];if(!q.by&&q.k!=="come")continue;/* (told to do it, he does it) */if(/^[يت]/.test(w))continue;if(q.auto&&!R.some(r=>r.k==="come"&&r!==q)||w&&T.includes(w)||q.auto&&R.some((r,x)=>x===j-1&&r.k==="come"&&T.includes(LEX.norm(String(r.cap||"")).split(" ")[0])))R.splice(j,1)}}
  // (whoever brings it to the door comes to the door first)
  // (what a friend is only now bringing is not in his hand yet: it is used once it is here)
  for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.rig||!o.it||!o.it.ext||!/^(connect|put|insert|use|swap)$/.test(o.k))continue;const j=R.findIndex((q,x)=>x>i&&q.rig==="deliver"&&q.by&&q.it&&q.it.id===o.it.id);if(j<0)continue;R.splice(i,1);o.w=(R[j-1].w||0)+.2;R.splice(j,0,o);const k=R.findIndex((q,x)=>x>j&&q.auto&&q.by);if(k>=0)R.splice(k,1);break}
  for(let i=0;i<R.length;i++){const o=R[i];if(o.rig==="deliver"&&o.by&&o.by.c&&!R.some(q=>q.k==="come"&&(q.cs||[]).includes(o.by.c)))R.splice(i++,0,{k:"come",cs:[o.by.c],cap:o.cap,w:(o.w||0)-.05})}
  // (the burnt bit is peeled off the cake it is on)
  for(const o of R)if(mine(o)&&/^(peel|cut|shave)$/.test(o.k)&&!TN(o)&&!o.rig&&c.W&&c.W.focus&&/^(food|kitchen|party)$/.test(c.W.focus.fam))o.tgt=c.W.focus;
  // («سخنت القهوة على النار»: on the fire it goes, and the fire is lit)
  // («انتظرت لين طلعت سيارة ووقفت مكانها» where the car park is full: somebody drives off, and in goes his car)
  {const f=c.W&&c.W.focus,rid=A=>(A.riders||[]).length>0||c.W.A.some(B=>B.o&&B.o.on!=null&&(B.o.on===A||c.W.A[B.o.on]===A)),oth=f&&f.fam==="vehicle"&&rid(f)?c.W.A.filter(A=>A!==f&&A.fam==="vehicle"&&!A.per&&!A.ext&&!rid(A)):[];
   if(oth.length>1&&/(?:^| )[وف]?(?:لين |حتي |الين |عشان |علشان )?[يت]?(?:طلع|فضي|فضا|حرك|مشي|روح|خرج)(?:ت|وا|ون)?(?: |$)/.test(low)&&/(?:نتظر|ستني|صبر|راعي|صاحب|سياره|سيارته|سيارتهم|احد|واحد|وحده|مكان|موقف|باركن|بوري|هرن)/.test(low)&&!/(?:^| )[وف]?(?:شل|رفع|دف|سحب|قلب|ضرب|كسر|رمي|طير)(?:ت|نا)/.test(low)){
    const I=[];R.filter(mine).forEach(o=>ITS(o).concat(o.more||[]).forEach(i=>{if(i&&(said(i)||!o.wit&&!o.un)&&!I.includes(i)&&!/car|sedan/.test(key(i)))I.push(i)}));const h=R.find(mine)||{},P=Object.assign({},h,{k:"wait",rig:"park",a:f,b:null,tgt:f,tgt2:null,rel:null,it:I[0]||null,it2:null,more:[],link:null,un:0,wit:0,cap:String(c.text||h.cap||"").trim()});R=[P].concat(R.filter(o=>!mine(o)&&!/^(go|leave|come|trip)$/.test(o.k)))}}
  // («مسكت الخيمة بحبل وربطته في حصاة كبيرة»: one rope, from the one to the other; and the stone he ties it to lies there, as big as it takes)
  {const ST=/(?:^| )(?:ال)?(?:حجر|حجار|حصا|حصي|صخر|بلك|طوب|طابوق|stone|rock|brick)/,isS=it=>!!it&&ST.test(LEX.norm(it.label||"")),rock=()=>{let A=c.W&&c.W.A.find(A=>A.k==="rock");if(!A&&c.W&&typeof CRG!=="undefined"){A={i:c.W.A.length,k:"rock",n:"صخرة",ext:1,fam:"thing",per:false,ani:false,riders:[],st0:"idle"};c.W.A.push(A)}return A||null};
   for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.rig!=="tie"||!o.a||o.a==="hero"||o.b)continue;const q=R[i+1];
    if(isS(o.it2)){o.b=rock();if(o.b)o.it2=null}
    else if(q&&mine(q)&&q.k==="tie"&&(!TN(q)||TN(q)===o.a)&&(q.b&&q.b!==o.a&&q.b!=="hero"||isS(q.it)||isS(q.it2))){o.b=q.b||rock();if(o.b){o.cap=[o.cap,q.cap].filter(Boolean).join(" ");R.splice(i+1,1)}}
    else if(new RegExp("(?:^| )(?:ب|في |علي )(?:ال)?(?:حجر|حجار|حصا|صخر|بلك|طوب)").test(LEX.norm(String(o.cap||""))))o.b=rock()}}
  // («شلت العجوز ونزلت بها الدرج»: down she comes with him)
  for(let i=1;i<R.length;i++){const o=R[i],q=R[i-1];if(mine(o)&&!o.rig&&!TN(o)&&!o.it&&/^(enter|climb|walk|run|trip)$/.test(o.k)&&mine(q)&&TN(q)&&TN(q).per&&/^(lift|hold|carry|take)$/.test(q.k)&&/(?:^| )[وف]?(?:نزل|طلع|مشي|رح|رحت|وصل)\S* (?:به|بها|بهم|فيه|فيها|معه|معها)(?: |$)/.test(LEX.norm(String(o.cap||"")))){Object.assign(o,{k:"remove",tgt:TN(q)})}}
  // («طلعت الأكل الخربان ورميته»: what he has just taken out goes, not the fridge it was in; and a sack he has filled goes in the bin, not at anybody)
  {const F=c.W&&c.W.focus,WA=(c.W&&c.W.A)||[];for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.k!=="throw")continue;const v=LEX.norm(String(o.cap||"")).split(/\s+/)[0]||"",P=R.slice(0,i).reverse().find(q=>mine(q)&&TN(q)&&/^(remove|take|lift|pull|sweep|collect|put|fetch|tidy|hold)$/.test(q.k)),A=P&&TN(P);
   if(o.rig==="toss"&&F&&TN(o)===F&&A&&A!==F&&!A.per&&!A.ani&&/(?:ه|ها|هم)$/.test(v)){o.a=o.tgt=A}
   // (what stands in a cupboard or a fridge is not heaved over his head: it goes from there into the bin)
   {const A=TN(o);if(o.rig==="toss"&&A&&!A.per&&!A.ani&&A.o&&A.o.at&&A.k!==(F&&F.k)&&/^(fridge|oven|shelf|cupboard|cart|box|safe)$/.test((WA[A.o.on]||{}).k||"")&&(!o.b||o.b.k==="trash"||o.b===WA[A.o.on])){let H=WA.find(B=>B.k==="trash");if(!H){H=o.b&&o.b.k==="trash"?o.b:{i:WA.length,k:"trash",n:"زبالة",ext:1,fam:"thing",per:false,ani:false,riders:[],st0:"idle"};if(!WA.includes(H))WA.push(H)}Object.assign(o,{k:"remove",rig:"pluck",a:A,tgt:A,b:H,rel:"in",it:null});const p=R[i-1];if(p&&mine(p)&&TN(p)===A&&/^(remove|take|lift|pull)$/.test(p.k)){o.cap=(p.cap||"")+" "+(o.cap||"");R.splice(i-1,1);i--}continue}}
   if(!o.rig&&o.it&&!TN(o)&&/كيس|زبال|قمام/.test(LEX.norm(String(o.it.label||"")))&&WA.length&&!(F&&F.per)){let H=WA.find(B=>B.k==="trash");if(!H){H={i:WA.length,k:"trash",n:"زبالة",ext:1,fam:"thing",per:false,ani:false,riders:[],st0:"idle"};WA.push(H)}o.tgt=H;o.rel="in"}}}
  // («كملت الطبخ على الدافور»: the little stove is set down and lit, and the pot moves over onto it)
  /* («جبت قهوة», «شريت كيكة», «جبت موية», where the pot is empty, the cake is on the floor and the juice is spilled: what he brings is new. Nobody carries
     the empty pot round) */
  {const NEWT=[[/^(?:مويه|ماء|مويا|water)$/,"water"],[/^(?:قهوه|فنجال|coffee)$/,"coffee"],[/^(?:بن|هيل)$/,"cardamom"],[/^(?:كرك|شاي|tea)$/,"karak"],[/^(?:كيك|كيكه|تورته|cake)$/,"cake"],[/^(?:عصير|juice)$/,"juice"],[/^(?:خبز|خبزه|تميس)$/,"bread"],[/^(?:حليب)$/,"milk"],[/^(?:تمر)$/,"dates"],[/^(?:دله|دلات)$/,"dallah"],[/^(?:حلا|حلاوه|حلاوي|حلويات|شوكولاته)$/,"sweets"],[/^(?:بيض)$/,"egg"],[/^(?:رز|كبسه|مندي|عشا|غدا|اكل)$/,"food"]],cat=typeof IC!=="undefined"&&IC.cat||{};
   for(const o of R)if(mine(o)&&!o.it&&/^(put|fetch|give|move)$/.test(o.k)&&(o.k==="fetch"||!o.rig||o.rig==="bring")){const A=o.a||TN(o);if(!A||A==="hero"||A.per||A.ani||!/^(empty|spill|fallen|broken|dirty|melted|burning|burnt|spoiled|off|cold|idle|torn|exploded)$/.test(A.st0||"idle"))continue;
    const w=LEX.norm(String(o.cap||"")).split(/\s+/);if(!/^[وف]?(?:جب|شري|اشتري|احضر|طلب|دبر|استلف|تسلف)(?:ت|نا)$|^[وف]?[انا](?:جيب|شتري|طلب|حضر)$/.test(w[0]||""))continue;const n=w[1]||"",q=NEWT.find(q=>q[0].test(n));if(!q)continue;/* (an idle thing he names may well be the one that is there) */if((A.st0||"idle")==="idle"&&A!==F&&!/^(juice|milk|dallah|teapot|cake)$/.test(A.k))continue;
    const k=cat[q[1]]?q[1]:null,g=(c.W&&c.W.A||[]).find(P=>P.per&&!P.ext&&P!==(c.W.hero&&c.W.hero.A));if(k){o.it={id:"x:"+k,label:n==="بن"?"بن":cat[k][0],icon:"c_"+k,ext:1};o.rig=null;o.a=null;const P=o.b&&o.b.per?o.b:g;o.b=null;if(o.k==="fetch"){o.tgt=null;o.what=o.what||cat[k][0]}else if(P){o.k="put";o.tgt=P;o.rel="beside"}}
    else if(typeof SSPEC!=="undefined"&&c.W&&c.W.A){let H=c.W.A.find(B=>B.k===q[1]&&B.ext);if(!H){H={i:c.W.A.length,k:q[1],n:n,ext:1,fam:SSPEC.FAMOF[q[1]]||"thing",per:false,ani:false,riders:[],st0:"idle"};c.W.A.push(H)}if(o.a===A)o.a=H;if(o.tgt===A)o.tgt=H}}}
  // («غطيت عيوني ولبست النظارة»: his own eyes)
  for(const o of R)if(mine(o)&&o.k==="cover"&&o.tgt&&/(?:^| )(?:عيوني|عيني|وجهي|راسي|اذاني|خشمي)(?: |$)/.test(LEX.norm(String(o.cap||"")).replace(/غمض/,"غطي"))){o.tgt=null;o.a=o.b=null;o.rig=null}
  // («رفعت القاطع»: the panel on the wall, and its switch thrown: not the lamp that has no power)
  {const PNL=/(?:^| )[وف]?(?:ال|لل|ب?ال|ل)?(?:طبلون|قاطع|قواطع|فيوز|فيوزات|بريكر|العداد)(?= |$)/,P=q=>PNL.test(" "+LEX.norm(String(q.cap||""))+" "),H0=()=>{let A=c.W&&c.W.A.find(A=>A.k==="fuse_box");if(!A&&c.W&&c.W.A){A={i:c.W.A.length,k:"fuse_box",n:"الطبلون",ext:1,fam:"thing",per:false,ani:false,riders:[],st0:"off",want:"off"};c.W.A.push(A)}return A};
   if(PNL.test(" "+low+" ")&&!(c.W&&c.W.A.some(A=>A.fam==="vehicle"))){const L=R.filter(o=>mine(o)&&P(o)),D=L.filter(o=>/^(switch|repair|open|close|check|hit|connect|unplug|touch|push|lift|look|extinguish|swap|stop|remove)$/.test(o.k));
    if(D.length){const A=H0();for(const o of D){if(!TN(o)||TN(o)!==A){o.tgt=o.a=A;o.b=null;o.rel=null;if(/^(lift|touch|push|extinguish|stop)$/.test(o.k))o.k="switch";if(/^(swap|remove)$/.test(o.k))o.k="repair";o.rig=null}}R=R.filter(o=>!(o.k==="trip"&&mine(o)&&P(o)&&D.some(q=>q.w>o.w)))}
    else{const o=L.find(o=>o.k==="trip");if(o&&R.some(q=>q.w>o.w&&mine(q)&&/^(switch|repair)$/.test(q.k)&&!q.it)){const q=R.find(q=>q.w>o.w&&mine(q)&&/^(switch|repair)$/.test(q.k)&&!q.it);if(q.k==="repair"&&/شغل/.test(String(q.cap||"")))q.k="switch";q.tgt=q.a=H0();q.b=null;q.rel=null;q.rig=null;R=R.filter(z=>z!==o)}}}}
  {const j=R.findIndex(o=>mine(o)&&!o.rig&&/^(cook|heat|boil)$/.test(o.k)&&/ (?:علي|ب)(?: ?ال| ?ل)?(?:دافور|موقد)/.test(" "+LEX.norm(String(o.cap||"")))),it=(c.props||[]).find(p=>key(p)==="stove"),WA=(c.W&&c.W.A)||[],P=WA.find(A=>/^(pot|pan|kettle|dallah|teapot)$/.test(A.k)&&!A.ext);
   if(j>=0&&it&&P&&typeof CRG!=="undefined"&&CRG.campStove){const o=R[j],H=CRG.campStove(c.W,it);R=R.filter((q,i)=>i===j||!(mine(q)&&(q.it===it||/^(cook|heat|boil)$/.test(q.k)&&i>j)));const k=R.indexOf(o);R.splice(k,1,{k:"switch",it:null,it2:null,tgt:H,a:H,b:null,rel:null,cap:o.cap,w:o.w,own:1},{k:"put",rig:"bring",it:null,it2:null,tgt:P,a:P,b:H,rel:"on",cap:o.cap,w:o.w+.3,own:1})}}
  // («كملت الطبخ على الفحم»: what is cooked is the pot that stands there)
  for(const o of R)if(mine(o)&&!o.rig&&/^(cook|heat|boil)$/.test(o.k)&&!TN(o)){const P=((c.W&&c.W.A)||[]).find(A=>/^(pot|pan|kettle)$/.test(A.k)&&!A.ext);if(P)o.tgt=P}
  for(let i=0;i<R.length;i++){const o=R[i];if(!mine(o)||o.rig||!/^(heat|cook|boil|melt)$/.test(o.k)||!TN(o)||!/^(dallah|teapot|pot|kettle|pan|food|cup|finjan)$/.test(TN(o).k)||!/ علي (?:ال)?(?:نار|جمر|حطب|فحم|فرن|غاز|بوتجاز|شواي\S*)(?: |$)/.test(" "+LEX.norm(String(o.cap||""))+" "))continue;const A=TN(o),gas=/فرن|غاز|بوتجاز/.test(LEX.norm(String(o.cap||""))),PIT=B=>/^(fire_pit|grill|campfire)$/.test(B.k);let H=((c.W&&c.W.A)||[]).find(B=>B!==A&&(gas?/^stove$/.test(B.k):PIT(B)));
   // (coals and wood with no fire in the set: he makes one, and the pot goes on it)
   if(!H&&!gas&&c.W&&c.W.A&&!/^(burning|exploded|broken|spill)$/.test(TN(o).st0||"")&&typeof CRG!=="undefined"){H={i:c.W.A.length,k:"fire_pit",n:"نار",ext:1,fam:"thing",per:false,ani:false,riders:[],st0:"off",want:"off"};c.W.A.push(H)}
   if(!H)continue;
   const lit=!/^(off|broken|dead|out)$/.test(H.st0||"")||R.slice(0,i).some(q=>TN(q)===H),n={k:"put",rig:"bring",it:null,it2:null,tgt:A,a:A,b:H,rel:"on",cap:o.cap,w:o.w,own:1};if(lit)R.splice(i,1,n);else{const fuel=(c.props||[]).find(p=>/^(lighter|wood|charcoal|candle|matches)$/.test(key(p)));R.splice(i,1,{k:"switch",it:fuel||null,it2:null,tgt:H,a:H,b:null,rel:null,cap:o.cap,w:o.w,own:1},Object.assign(n,{w:o.w+.3}));i++}}
  // («ووزعتها على الشباب»: a pot is not handed round, the cups are)
  for(const o of R)if(mine(o)&&o.k==="put"&&o.rig==="bring"&&TN(o)&&/^(dallah|teapot)$/.test(TN(o).k)&&o.b&&(o.b.per||o.b==="guest")&&/(?:^| )[وف]?(?:وزع|قدم|عط|ضيف|سق|شرب)/.test(LEX.norm(String(o.cap||"")))){const d=TN(o).k==="dallah",own=(c.props||[]).find(p=>(d?/^(coffee|cup)$/:/^(karak|tea|cup)$/).test(key(p)));Object.assign(o,{k:"wave",rig:"crowd",style:"serve",it:own||{id:"x:coffee",label:d?"فنجال قهوة":"شاي",icon:d?"c_coffee":"c_karak",ext:1},tgt:null,a:null,b:null,rel:null,goal:"serve",more:[]})}
  // (it is the dog's nose that is wanted)
  {const d=R.findIndex(o=>o.k==="come"&&(o.cs||[]).includes("dog"));if(d>=0)for(let i=d+1;i<R.length;i++)if(mine(R[i])&&R[i].k==="smell"&&!R[i].it)R[i].by={c:"dog"}}
  // («لين يجون»: until they come, and they have come already)
  if(R.some(o=>o.k==="come"))for(let i=R.length;i--;){const o=R[i];if(o.k==="go"&&o.by&&!o.by.c&&/^(?:ل?ي|ل?ت)?(?:يجون|يجي|تجي|يوصلون|يوصل|توصل|جو|وصلو|وصلوا)$/.test(LEX.norm(String(o.cap||""))))R.splice(i,1)}
  return R.length?R:L}
 /* ---- words that look like a deed and are none ----  «رشيت عطر يخفي الريحة», «نظارة سباحة», «قلت هذا طبخي» */
 const PREP=/^(?:من|في|علي|عند|فوق|تحت|جنب|قدام|ورا|بين|داخل)$/,FLAWY=/^(?:فتحه|فتحات|شق|كسر|حرق|لصقه|ضربه|قطعه)$/;
 const GER=/^(?:ال)?(?:سباحه|رياضه|طبخ|غوص|حلاقه|قياده|لحام|نوم|تصوير|رسم|كتابه|غسيل|تنظيف|تقطيع|قص|ركض|مشي|لعب|شوي|قلي|زراعه|صيد|حفر)$/;
 function nodeed(acts,ws,mine){const own=a=>mine.some(m=>m.w===a.w);
  for(let i=acts.length;i--;){const a=acts[i],w=ws[a.w].w,pv=a.w?ws[a.w-1].w:"",p=acts.filter(b=>b.w<a.w).pop();if(p&&FLAWY.test(w)&&PREP.test(pv)){acts.splice(i,1);continue}if(!p||/^[a-z]/.test(w)||own(a))continue;
   if((/^ي/.test(w)||/^ت/.test(w)&&/(?:ت|نا)(?:ه|ها|هم)?$/.test(ws[p.w].w)&&!/(?:ت|نا)(?:ه|ها|هم)?$/.test(w)&&/^(?:عشان|علشان|حتي|لين)$/.test(pv)===false)&&a.w-p.w>1&&!acts.some(b=>b.w===a.w-1)&&!/^[وف]?(?:خلي|قل|طلب|امر|نادي)/.test(ws[p.w].w)){acts.splice(i,1);continue}
   if(GER.test(w)&&!acts.some(b=>b.w===a.w-1)&&!/^(?:قمت|بديت|بدات|رحت|عن|طريق)$/.test(pv)&&pv.length>2){acts.splice(i,1);continue}
   // (what he says is no deed, up to the next «و…ت»)
   if(/^[وف]?[ان]?قل(?:ت|نا)$/.test(ws[p.w].w)&&a.w-p.w<=6&&!/^[وف]..+(?:ت|نا)(?:ه|ها|هم)?$/.test(w)&&!/^(?:قم|تعال|روح|اجلس|اسكت|ابعد)/.test(w)&&/(?:ي|ه)$/.test(w)){acts.splice(i,1)}}}
 return{nodeed,word,idiom,tidy,IDIOMS,noun,TAILW,RES,HOWW,BODYP,frame,score,same,FOLKV,SELFV,NAMES,BADST}})();
