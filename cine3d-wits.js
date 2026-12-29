"use strict";
/* ===== WIT: common sense =====
   The player says what he wants; he does not say everything. «استخدمت العلكة» for a lost child does not mean that the hero chews it, and
   «اسحب الولد بالبالونات» does not mean a rope round the child. This file decides what a sensible person would mean, before the film is made:

     HOW     what an item is for in each of the 100 problems, as a full sentence. A plan that only names the item is read as that sentence.
     mind()  the deeds of a plan, put right: food goes to whoever needs it, a toy in the hand calls a child over (it does not tow him),
             a bucket goes under the drip. What he really said is never changed: only what he left out is filled in.
     gone()  who is missing in this problem. He is not there: he strays off in the problem's film, a chalk outline is left where he stood,
             and he only comes in once somebody finds him or calls him (cine3d-lure.js acts that out).

   Nothing here draws anything. cine3d-film.js calls it while it compiles a film. */
const WIT=(()=>{
const nrm=s=>LEX.norm(String(s||""));
const keyOf=it=>typeof CT!=="undefined"&&it?CT.icOf(it)||"":"";

/* ---------- the item's name inside a sentence ---------- */
const NAME={"علبة مناديل":"المناديل","ورق جرايد":"الجرايد","مروحة يد":"المروحة","فنجان قهوة":"القهوة","لزق قوي":"اللزق","كشاف قوي":"الكشاف","كشاف الجوال":"كشاف الجوال","عدسة مكبّرة":"العدسة","قارورة ماء":"الماء","شاي كرك":"الكرك",
 "كبّة خيط":"الخيط","لوح خشب":"اللوح","مفتاح ربط":"المفتاح","قفاز ملاكمة":"القفاز","كيس ثلج":"كيس الثلج","قناع مهرّج":"القناع","عسل سدر":"العسل","مفتاح أنابيب":"المفتاح","لوحة إلكترونية":"اللوحة","سي دي":"السي دي","عصا سحرية":"العصا السحرية","يد ألعاب":"يد الألعاب","جوانتي مطبخ":"الجوانتي"};
const named=it=>{const l=String(it&&it.label||"").trim();return NAME[l]||(/^ال|^[a-z]/i.test(l)?l:"ال"+l)};

/* ---------- what each item is for, problem by problem («%»: the item) ----------
   An item of the same family (tissues, a towel…) is used the same way. */
const HOW={
"الدلة انكبت على السجادة":"tissue:مسحت القهوة ب%|news:حطيت % على القهوة",
"المكيف يقطر على رأس العم":"bucket:حطيت % تحت المكيف|umb:فتحت % فوق العم",
"الكنب انفتق قدام الضيوف":"tape:لزقت الكنب ب%|pillow:حطيت % على الكنب",
"الضيف جلس على دلة القهوة":"towel:مسحت ثوب الضيف ب%|coffee:عطيت الضيف %",
"الأطفال حطوا لعبة في صحن الرز":"spoon:طلعت اللعبة ب%|tissue:مسحت صحن الرز ب%",
"العم يحكي قصة طويلة جداً":"phone:اتصلت ب% وقلت للعم «عندي مكالمة مهمة!»|alarm:شغلت % قدام العم",
"الشماغ علق في مسمار الكنب":"ruler:سحبت الشماغ من المسمار ب%|lens:فحصت المسمار ب%",
"الدلة فاضية والضيوف ينتظرون":"karak:عطيت الضيف %|dates:عطيت الضيف %",
"جوالك رن بنغمة محرجة":"tissue:غطيت الجوال ب%|cup:حطيت % فوق الجوال",
"الحذاء اختفى من عند الباب":"fish:عطيت القط % ورجع الحذاء|yarn:رميت % للقط ورجع الحذاء",
"الستارة طاحت على أبو سعود":"rope:سحبت الستارة ب%",
"السيارة غرزت في الرمل":"rope:سحبت السيارة ب%|plank:حطيت % تحت الكفر",
"الكفر انفجر في الطريق السريع":"wrench:فكيت الكفر ب%",
"الجوال طاح في البالوعة":"magnet:طلعت الجوال ب%|rope:نزلت % في البالوعة وطلعت الجوال",
"الكلب طارد الدراجة بتاعتك":"bone:رميت % للكلب|ball:رميت % للكلب",
"الإطار الاحتياطي فاضي":"balloon:نفخت % وحطيته في الكفر",
"ماطر والشارع غرقان":"bag:غطيت الحذاء ب%",
"الصراف الآلي أكل بطاقتك":"paper:كتبت على % «عطلان!»",
"الشنطة طاحت من فوق السيارة":"stick:جمعت الأوراق ب%|magnet:جمعت الأوراق ب%",
"الباص فات عليك قدام عينك":"phone:اتصلت ب% ووقف الباص|shoe:لبست % ولحقت الباص",
"الإسفلت ذايب والنعال لزقت فيه":"ice:حطيت % على الحذاء|water:صبيت % على الحذاء",
"الطابعة علقت قبل اجتماع المدير":"ruler:سحبت الورقة من الطابعة ب%",
"المكيف مات والاجتماع في أحر وقت":"fan:هويت على المدير ب%|ice:عطيت المدير %",
"القهوة انكبت على ثوب المعرس":"tissue:مسحت ثوب المعرس ب%|shirt:لبست المعرس %",
"الملف اختفى من الجهاز":"lens:دورت على الملف ب%",
"المصعد علق بين الدورين":"ruler:ضغطت زر المصعد ب%",
"الإيميل انرسل للجميع بالغلط":"phone:اتصلت على المدير ب%",
"الكرسي انكسر تحتك في الاجتماع":"tape:لزقت الكرسي ب%|plank:حطيت % تحت الكرسي",
"الزميل يطلب منك إجازة مكانه":"paper:كتبت على % «جدولي مليان!»",
"الفاتورة وصلت بمبلغ خرافي":"coin:دفعت الفاتورة ب%|phone:اتصلت على المدير ب%",
"الكيكة طاحت قبل التصوير":"spoon:جمعت الكيكة ب%|plate:حطيت الكيكة على %",
"البالونة فرقعت بوجه العروس":"tissue:مسحت وجه العروس ب%|flower:عطيت العروس %",
"الميكروفون عوّى وسط الكلام":"cotton:سديت أذاني ب%",
"الضيف ما لقى كرسي":"pillow:عطيت الضيف % يجلس عليها|ladder:عطيت الضيف % يجلس عليه|chair:عطيت الضيف % يجلس عليه",
"الفستان انفتق من الخلف":"tape:لزقت فستان العروس ب%|shmagh:غطيت العروس ب%",
"القهوة العربية خلصت":"karak:عطيت الضيف %|dates:عطيت الضيف %",
"الألعاب النارية ولعت بدري":"water:صبيت % على الألعاب النارية|bucket:كبيت % على الألعاب النارية",
"الحلاوة خلصت قبل العروس":"dates:عطيت العروس %|honey:عطيت العروس %",
"الدبكة ما تمشي والأرض زلقة":"sand:رشيت % على الأرض|towel:نشفت الأرض ب%",
"الأطفال ركضوا بين الطاولات":"tissue:مسحت فستان العروس ب%|chair:حطيت % قدام الطاولة",
"الكاميرا انتهت بطاريتها":"phone:صورت بالجوال",
"السلم الكهربائي وقف وأنت في النص":"rope:نزلت الناس ب%",
"الطفل ضاع من عند أمه":"balloon:لوحت للولد ب%|teddy:ناديت الولد ب%",
"عربة التسوق انقلبت بالزبائن":"bag:جمعت الأغراض في %|tissue:مسحت الحليب ب%",
"الكاشير سكّر والطابور طويل":"phone:دفعت ب%|coin:دفعت ب%",
"الحذاء الجديد عضّ رجلك":"sock:عطيت الرجال %|tape:لزقت رجل الرجال ب%",
"المصعد زجاجي وأنت تخاف المرتفعات":"shmagh:غطيت الرجال ب%|phone:عطيت الرجال %",
"الكوب الكبير سقط على الأرض":"tissue:مسحت الأرض ب%|towel:مسحت الأرض ب%",
"الباركنق فاضي ما لقيت مكان":"phone:دورت على موقف ب%",
"الدي جي نسي الأغنية":"phone:شغلت أغنية من %",
"البالون الكبير طار من إيد الطفل":"stick:سحبت البالون ب%|rope:سحبت البالون ب%",
"الدفع لا يشتغل والدور عليك":"coin:دفعت ب%|phone:دفعت ب%",
"المسمار انثنى والخشبة كبيرة":"pliers:سحبت المسمار ب%|hammer:دقيت المسمار ب%",
"المثقاب ما يشتغل والكهرب فصل":"torch:نورت المثقاب ب%",
"الصبغة انسكبت على الأرض":"towel:مسحت الصبغة ب%|news:حطيت % على الصبغة",
"السلم ينزلق وأنت فوق":"peg:دقيت % تحت السلم",
"الريشة الكهربائية قطعت الخشبة بالخطأ":"tape:لزقت الخشبة ب%|nail:دقيت % في الخشبة",
"الباب انخلع من الجلسة":"nail:دقيت % في الباب|hammer:دقيت الباب ب%",
"الغبار ملا الورشة والعامل يسعل":"fan:هويت على العامل ب%|facemask:عطيت العامل %",
"الأنبوب يقطر والأرض غرقت":"shmagh:لفيت % على الأنبوب|tape:لفيت % على الأنبوب",
"العدة ضاعت منك قبل المشروع":"torch:دورت على العدة ب%|briefcase:جمعت العدة في %",
"المكبس انحشر ويدك داخله":"oil:صبيت % على المكبس",
"المكيف يقطر على الطاولة":"bucket:حطيت % تحت المكيف|towel:مسحت الطاولة ب%",
"الخيمة طارت مع الريح":"rope:ربطت الخيمة ب%|stone:حطيت % على الخيمة",
"الجيب غرز في الرمل والعشا ينتظر":"rope:سحبت الجيب ب%|plank:حطيت % تحت الكفر",
"الجمر انطفى والعشا ما استوى":"fan:هويت على الجمر ب%|charcoal:حطيت % على النار",
"الشاي انسكب على السفرة":"towel:مسحت السفرة ب%|bag:فرشت % على السفرة",
"الكلاب ركضت وراء الخروف":"bone:رميت % للكلب|ball:رميت % للكلب",
"السماء غيمت والمطر نزل على الخيمة":"bag:غطيت الفرشة ب%|bucket:حطيت % قدام الخيمة",
"القهوة الباردة قبل الصبح":"dallah:حطيت % على النار|wood:حطيت % على النار",
"الثعلب سرق الأكل":"sandwich:رميت % للثعلب|bone:رميت % للثعلب",
"الإطار ثقب في وسط الصحرا":"wrench:فكيت الكفر ب%",
"الريح قلبت الطاولة":"towel:مسحت الأكل ب%|plate:جمعت الأكل في %",
"الحليب فار على الغاز":"towel:مسحت الحليب ب%|lid:غطيت القدر ب%",
"الرز احترق والضيوف جاهزين":"bread:حطيت % على القدر|water:صبيت % على القدر",
"الزيت يطرطش على يدك":"lid:غطيت المقلاة ب%|kglove:لبست % وشلت المقلاة",
"الغاز خلص والبيت مليان ضيوف":"phone:اتصلت ب% وطلبت غداء جاهز",
"الثلاجة ما تبرد والأكل يفسد":"ice:حطيت % على الأكل|fan:هويت على الثلاجة ب%",
"السكين انزلقت وأنت تقطع البصل":"tape:لزقت إصبع الرجال ب%|onion:شميت %",
"الصحن طاح والضيوف سمعوا":"broom:كنست الصحن ب%|tape:لزقت الصحن ب%",
"القهوة بنت عمتي ما ضبطت":"sugar:حطيت % في الدلة|cardamom:حطيت % في الدلة",
"الخبز علق في المحمصة":"spoon:طلعت الخبز ب%|water:صبيت % على المحمصة",
"المغسلة انسدت والماء يطلع":"cleaner:صبيت % في المغسلة",
"الطباخ ضاعت وصفته":"phone:دورت على الوصفة ب%|book:عطيت الطباخ %",
"الكيك احترق من فوق":"knife:قصيت الكيكة ب%|cream:حطيت % على الكيكة",
"الشاي كرك ما ضبط والكل عطشان":"karak:عطيت الضيف %|cardamom:حطيت % في الإبريق"};
const HOWS=new Map(Object.entries(HOW).map(([t,s])=>[t,s.split("|").map(q=>{const i=q.indexOf(":");return[q.slice(0,i),q.slice(i+1)]})]));
/* items that are used alike */
const ALIKE=[["tissue","news","towel","cotton","shmagh","sock","shirt","paper","brush"],["tape","gum"],["dates","sandwich","bread","rice","honey","gum"],["karak","coffee","milk","water"],["phone","nokia"],["torch","phonelight","lantern","candle"],["bone","fish","sandwich"],["ball","yarn"],
 ["balloon","teddy"],["wrench","pliers","pipe"],["bucket","cup","dallah"],["stick","broom","umb","ruler"],["wood","charcoal"],["sand","sugar"],["plank","brick","stone"],["facemask","mask"],["glove","kglove"],["hammer","stone"],["flower","teddy"],["coin","phone"]];
/* the sentence for this item in this problem (null: the problem's story says nothing about it) */
function how(sc,it){const L=sc&&HOWS.get(String(sc.t||"").trim()),k=keyOf(it);if(!L||!k)return null;let q=L.find(e=>e[0]===k);if(!q)for(const g of ALIKE)if(g.includes(k)&&(q=L.find(e=>g.includes(e[0]))))break;
 if(!q)return null;/* (what is said of the first item must be true of this one: nobody pours tissues) */if(q[0]!==k&&/صبيت|كبيت|كتبت|لبست/.test(q[1])&&!/^(water|bucket|milk|karak|coffee|cup|dallah|kglove|glove|shoe|sock)$/.test(k))return null;
 return q[1].replace("ب%","ب"+named(it)).replace("%",named(it))}

/* ---------- classes of items ---------- */
const FOOD=/^(sandwich|dates|bread|rice|honey|egg|gum|cream|sugar|onion)$/,DRINK=/^(karak|coffee|milk|water)$/,TREAT=/^(gum|dates|honey|balloon|teddy|ball|flower|sandwich|cream|pad|cd|milk|egg|bread|sugar|yarn|flag|drum|wand|horn|mask|coin|phone|umb)$/,
 BEASTLY=/^(bone|fish|sandwich|bread|dates|ball|yarn|teddy|egg|milk|rice|gum|balloon)$/,TOY=/^(balloon|teddy|ball|flower|pad|yarn|flag|wand|cd)$/,CATCH=/^(bucket|cup|dallah|plate|box|bag|briefcase)$/,SOAK=/^(tissue|towel|cotton|news|shirt|shmagh|sock|paper)$/,WEARS=/^(shirt|facemask|mask|glasses|glove|kglove|sock|shoe|shmagh)$/;
const KID=/^(boy|girl|child|kid|baby)$/,live=A=>!!A&&(A.per||A.ani);
/* who needs it most: a child who cries, then whoever cries, then whoever is badly off */
const NEED=[/^(cry|lost)$/,/^(panic|shiver|cough|faint)$/,/^(angry|sweat|shocked|hide)$/];
function needy(W,not){const L=W.A.filter(A=>A.per&&!A.ext&&A!==(W.hero&&W.hero.A)&&!(not&&not(A)));const kid=L.find(A=>KID.test(A.k)&&/^(cry|panic|lost)$/.test(A.st0));if(kid)return kid;for(const r of NEED){const A=L.find(A=>r.test(A.st0));if(A)return A}return L.find(A=>A.k==="guest")||L[0]||null}
const beast=W=>W.A.find(A=>A.ani&&!A.ext&&/^(run|angry|panic)$/.test(A.st0))||W.A.find(A=>A.ani&&!A.ext&&!/^(ants|sleep)$/.test(A.k))||null;

/* ---------- what he left out ----------
   o: one deed whose verb he never said (he only named the item, or «استخدمت»). Returns the deed a sensible person would do. */
function fill(o,c){const {W,f}=c,k=keyOf(o.it),st=re=>W.A.find(A=>!A.per&&!A.ani&&!A.ext&&re.test(A.st0)),set=(q)=>Object.assign(o,{rel:null},q,{wit:1});if(!k||o.by||o.rig)return o;
 const T=o.tgt&&o.tgt!==f&&!o.tgt.ext?o.tgt:null,fire=[f].concat(W.A).find(A=>A&&!A.per&&!A.ani&&/^(burning|smoking|hot|melted)$/.test(A.st0)&&!/^(fire_pit|grill)$/.test(A.k)),drip=[f].concat(W.A).find(A=>A&&!A.per&&!A.ani&&A.st0==="leaking");
 // an animal is the trouble: what it likes is thrown to it
 {const B=T&&T.ani?T:f.ani?f:beast(W);if(B&&BEASTLY.test(k)&&/^(run|angry|panic)$/.test(B.st0)&&!f.per)return set({k:"throw",tgt:B})}
 // something drips: what holds water goes under it
 if(CATCH.test(k)&&drip&&!T)return set({k:"put",tgt:drip,rel:W.box&&W.box(drip).y0>1.2||/^(ac|chandelier)$/.test(drip.k)?"under":"front"});
 if(k==="gum"&&!T){const A=/^(leaking|torn|broken|flat|cracked)$/.test(f.st0)&&!f.per&&!f.ani?f:null;if(A)return set({k:"tape",tgt:A})}
 if(k==="water"&&(fire||/^(off|empty|melted)$/.test(f.st0)&&!f.per))return o;
 if(/^(sugar|cream|cardamom|honey|milk|karak|coffee)$/.test(k)&&!T&&/^(dallah|teapot|pot|cake|cup|kettle|pan|finjan)$/.test(f.k)&&!/^(empty|spill|fallen|burning)$/.test(f.st0))return set({k:/^(milk|karak|coffee)$/.test(k)?"pour":"put",tgt:f,rel:/^(milk|karak|coffee)$/.test(k)?null:f.k==="cake"?"on":"in"});
 // food, drink and toys are for whoever needs them
 if(FOOD.test(k)||DRINK.test(k)||TOY.test(k)||k==="bone"||k==="fish"){const A=T&&live(T)?T:f.per?f:needy(W);if(A&&!/^(faint|sleep)$/.test(A.st0))return set({k:"give",tgt:A})}
 if(/^(facemask|shirt|glasses|shmagh|sock|shoe)$/.test(k)&&!T){const A=W.A.find(A=>A.per&&!A.ext&&(k==="facemask"?/^cough$/.test(A.st0):/^(shiver|cry)$/.test(A.st0)||k==="shirt"&&A.o&&A.o.stain));if(A)return set({k:"give",tgt:A})}
 if(k==="ice"){const A=T||W.A.find(A=>!A.ext&&/^(hot|melted|dirty|burning|off)$/.test(A.st0)&&!A.per&&W.box&&W.box(A).y1<2.6),B=W.A.find(A=>A.per&&!A.ext&&/^(sweat|cry)$/.test(A.st0));if(A&&!A.per&&!A.ani)return set({k:"put",tgt:A,rel:"on"});if(T||B)return set({k:"give",tgt:T||B})}
 if(SOAK.test(k)&&!T&&/^(ringing|loud)$/.test(f.st0))return set({k:"cover",tgt:f});
 if(/^(pillow|chair|box)$/.test(k)&&!T&&f.per&&/^(cry|stand|panic|sweat)$/.test(f.st0)&&/كرسي|يجلس|واقف|مقعد/.test(nrm(c.sc&&(c.sc.t+" "+(c.sc.s||"")))))return set({k:"give",tgt:f});
 if(o.k==="eat"||o.k==="drink"){const A=needy(W);if(A)return set({k:"give",tgt:A})}
 return o}

/* ---------- to be lured, not towed ---------- */
const TOW=/^(expel|pull|remove|take|move|catch|fetch|bring|open|lift|chase|hold|stop|use|distract|call|shake|wave)$/,CALLS=/^(call|shout|sing|whistle|distract|wave|order|say|scare|look|seek|find|chase|run|play|dance|film|give|pull|remove|take|move|hold|hug|calm|help|bring|fetch|lift|put|use|catch|shake|lure|stop|spin|hit|switch|blow|read|expel|tickle|heal|feed)$/;
const bait=(it,T)=>{const k=keyOf(it);return!!k&&(T.ani?BEASTLY:TREAT).test(k)};

/* ---------- who is missing ---------- */
const LOSTW=/ضاع|ضايع|تاه|تايه|اختف|مفقود|انخطف|lost|missing|vanish|disappear/,KIDW=/طفل|ولد|بنت|عيال|صغير|اخو|ابن|kid|child|boy|girl|son|daughter/;
/* the one who is not there any more: the story says so (a beat «^boy stray», or its title), and he is what it is all about */
function gone(W,sc){const f=W.focus,b=String(W.spec&&W.spec.beats||"").split(";").map(s=>/^\s*\^\s*(\S+)\s+stray/.exec(s)).filter(Boolean)[0];if(b){const A=W.A.find(A=>A.k===b[1]);return A||null}
 if(!f||!(f.per||f.ani)||f.sup)return null;const t=nrm(sc&&sc.t);return f.per&&KID.test(f.k)&&LOSTW.test(t)&&KIDW.test(t)&&W.A.some(A=>A!==f&&A.per)?f:null}
const parent=(W,A)=>W.A.find(B=>B!==A&&B.per&&/^(woman|mother|grandma)$/.test(B.k))||W.A.find(B=>B!==A&&B.per&&/^(cry|panic|shocked)$/.test(B.st0))||W.A.find(B=>B!==A&&B.per)||null;

/* ---------- what everybody knows ----------
   Small things nobody spells out: sweeping takes a broom, what fell down a drain comes up out of it and goes back to whoever lost it, a cab that
   was hailed is got into, neighbours who come to help do not push a laptop about. */
const ext=(k,l)=>({id:"x:"+k,label:l,icon:"c_"+k,ext:1}),HAUL=/magnet|rope|stick|hook|pliers|spoon|ruler|net|plunger|wand|umb|fishingrod|^rod$|kglove|glove|tape|gum/,OUTK=/^(pull|remove|take|fetch|lift|hold|catch|bring|seek)$/;
const opt3=c=>!!(c.W.hero&&typeof IC!=="undefined"&&IC.cat&&IC.cat.paper);
function right(L,c){const {W,f,win}=c,H=W.hero&&W.hero.A,me=o=>!o.by||o.by==="hero",cap=o=>nrm(o.cap||""),txt=nrm(c.plan&&c.plan.text||""),cat=k=>typeof IC!=="undefined"&&IC.cat&&IC.cat[k]?ext(k,IC.cat[k][0]):null;
 // down a hole: whatever he goes at it with, it is the thing down there he wants
 const Z=W.A.find(A=>!A.per&&!A.ani&&!A.ext&&A.sup&&(A.y||0)<-.3);
 if(Z&&win){const box=o=>!!o.it&&/^x:box/.test(o.it.id||""),at=o=>!o.tgt||o.tgt===f||o.tgt===Z||o.tgt===Z.sup||/^(rope|hole)$/.test(o.tgt.k||""),line=o=>!!o.it&&HAUL.test(keyOf(o.it)),out=[];let i0=-1,tool=null;
  /* (he sent a mouse for it: then the mouse does it) */let dive=0;L.forEach((o,i)=>{if(!me(o)||o.un&&!line(o)||o.rig==="act"&&o.a&&o.a!=="hero"&&o.a!==H&&o.a!==Z&&o.a!==Z.sup){return}const inn=/^(enter|insert|hide|hop|jump|climb|swim|dive)$/.test(o.k)&&(o.k!=="insert"||o.rig==="into")&&(!o.tgt||o.tgt===f||o.tgt===Z.sup||o.b===Z.sup);if(inn)dive=1;const down=/^(put|throw|insert|enter|spin|tie|use|connect|wrap|hang)$/.test(o.k)&&line(o)&&!(o.tgt&&(o.tgt.per||o.tgt.ani)),up=o.rig==="pluck"||OUTK.test(o.k)&&at(o)&&(!o.it||box(o)||line(o)||o.un);if(!down&&!up&&!inn)return;if(i0<0)i0=i;out.push(o);if(o.it&&!box(o)&&(!tool||/magnet|hook/.test(keyOf(o.it))&&!/magnet|hook/.test(keyOf(tool))))tool=o.it});
  if(out.length){const o=Object.assign({},out[0],{k:"remove",rig:"pluck",a:Z,b:null,tgt:Z,rel:null,it:tool,it2:null,obj:cat(Z.k),nat:0,un:0,th:null,cap:out.map(q=>q.cap).filter(Boolean).join(" ")});if(dive){o.k="enter";o.rig="into";o.a=null;o.b=o.tgt=Z.sup;o.z=Z;o.it=null}L=L.filter(q=>!out.includes(q));L.splice(Math.min(i0,L.length),0,o);
   // (and whoever lost it gets it back)
   const P=W.A.find(A=>A.per&&!A.ext&&A!==H&&/^(cry|panic|shocked)$/.test(A.st0));if(o.obj&&P&&L.length<6&&!L.some(q=>/^give$/.test(q.k)))L.splice(L.indexOf(o)+1,0,{k:"give",it:o.obj,tgt:P,cap:"",w:(o.w||0)+.01,wit:1})}}
 // he gets into the cab he hailed, and it is the cab that catches up
 {const e=L.findIndex(o=>o.k==="come"&&(o.cs||[]).length===1&&/^(taxi|sedan|bike|motorbike|suv|pickup)$/.test(o.cs[0]));if(e>=0){const k=L[e].cs[0],i=L.findIndex((o,j)=>j>e&&me(o)&&/^(chase|run|trip|go)$/.test(o.k)),r=L.findIndex(o=>o.k==="ride"&&me(o));if(i>=0&&r<0){const R={k:"ride",tgt:{c:k},it:null,cap:L[i].cap,w:L[i].w-.01};if(L[i].k==="chase"){L[i].it=null;L[i].tgt=L[i].tgt||f;L.splice(i,0,R)}else L[i]=Object.assign(R,{w:L[i].w})}
  if(i>=0||r>=0)L=L.filter(o=>!(o.auto&&o.by&&o.by.c===k))}}
 const hero=o=>o&&me(o),pl=/(?:^| )[وف]?(?:ا?نزل(?:ت|نا)?|ننزل|طلع(?:ت|نا)?|اطلع|نطلع|جبت|اجيب|نجيب)(?:هم|هن|ه|ها)(?= |$)/;
 for(let i=0;i<L.length;i++){const o=L[i],c1=cap(o);if(!hero(o))continue;
  // after it on a bicycle: he is on one
  if(o.k==="chase"&&!o.it&&/دراج|سيكل|دباب|بسكليت|bike|bicycle|motorcycle/.test(c1)&&!L.some(q=>q.k==="ride")){L.splice(i,0,{k:"ride",th:/دباب|motor/.test(c1)?"motorbike":"bike",tgt:null,it:null,cap:o.cap,w:o.w-.01});o.tgt=o.tgt||f;i++;continue}
  if(o.k==="ride"&&!o.th&&!o.tgt&&/قارب|مركب|لنش|boat|canoe/.test(c1)){o.th="boat";o.no=0}
  // somebody to help him: somebody comes, he does not turn into the helper
  if(o.k==="help"&&i&&hero(L[i-1])&&/^(shout|call)$/.test(L[i-1].k)&&/يساعد|يعاون|يفزع|help/.test(c1+" "+cap(L[i-1]))){L.splice(i,1,{k:"come",cs:["crowd"],it:null,tgt:null,cap:o.cap,w:o.w},{k:"repair",by:{c:"crowd"},it:null,tgt:null,auto:1,called:0,cap:"",w:o.w+.1});i++;continue}
  // the ladder is climbed: to the people up there, or to the thing he takes down
  if(o.it&&keyOf(o.it)==="ladder"&&/^(enter|trip|go|put|use)$/.test(o.k)&&pl.test(" "+c1)){o.k="climb";o.rig=null;o.rel=null;o.tgt=f;o.then="pull";o.aim=f}
  if(o.k==="climb"&&hero(L[i+1])&&L[i+1].ref&&/^(pull|enter|trip|go|take)$/.test(L[i+1].k)&&pl.test(" "+cap(L[i+1]))&&!L[i+1].it){o.then="take";o.aim=f;if(o.it)o.tgt=f;o.cap=[o.cap,L[i+1].cap].filter(Boolean).join(" ");L.splice(i+1,1)}
  // «a mountain of ice», «a hill of sand»: the ice is what the mountain is made of, not something more he sets down
  if(i&&o.it&&/ثلج|جليد|رمل|ice|snow|sand/i.test(o.it.label||"")&&L[i-1].rig&&!o.rig&&/(?:جبل|تل|كومه|كثيب) (?:ال)?(?:ثلج|جليد|رمل)|(?:mountain|hill|pile) of (?:ice|snow|sand)|(?:ice|snow|sand) (?:mountain|hill)/.test(c1+" "+cap(L[i-1]))&&/^(mountain|dune|rock)$/.test((o.tgt&&o.tgt.k)||"")){L.splice(i--,1);continue}
  // a rug or a towel «on the water», «on the floor» is spread on the floor that got wet, not over the tap it came from
  if(o.it&&/^(rug|rugroll|quilt|quiltroll|towel|news|paper)$/.test(keyOf(o.it))&&/^(put|cover|use)$/.test(o.k)&&hero(o)&&(!o.tgt||o.tgt===f)&&!f.per&&!f.ani&&/(?:^| )(?:علي |فوق |ع )?ال(?:مويه|ماء|ما|ارض|ارضيه|بلاط|سيراميك|بلل|زلق|صبغه|زيت)(?= |$)|\b(?:water|floor|wet)\b/.test(c1)&&/^(leaking|flooded|spill|idle)$/.test(f.st0))Object.assign(o,{k:"put",rig:null,a:null,b:null,tgt:f,rel:"floor"});
  // held down with a stone: a real one, set down against it
  if(/^(hold|tie|plug|tape|cover|put|hit|lock|stop|use)$/.test(o.k)&&!o.it&&(!o.a||o.a===o.tgt)&&o.tgt!=="hero"&&!L.some(q=>q.a&&q.a.k==="rock")&&/(?:^| )ب(?:ال)?(?:صخر|حجر|حجار|طوب|طابوق|بلوك)|with (?:a |the |some )?(?:rock|stone|brick)/.test(c1)&&!(o.tgt&&o.tgt.per))Object.assign(o,{k:"put",rig:null,a:null,b:null,tgt:o.tgt||f,rel:/^(vehicle)$/.test((o.tgt||f).fam)?"under":"beside",it:/طوب|طابوق|بلوك|brick/.test(c1)?ext("brick","طوبة"):ext("stone","صخرة")});
  // what lies strewn about goes into the bag it came out of: gathered up, in, and shut
  if(/^(tidy|collect|put|take|lift|fetch|hold|sweep)$/.test(o.k)&&!o.it&&/شنط|حقيب|كرتون|صندوق|bag|suitcase|box/.test(c1+" "+(hero(L[i+1])?cap(L[i+1]):""))){const P=W.A.find(A=>/^(papers|clothes)$/.test(A.k)&&!A.sup),B=W.A.find(A=>/^(bag|chest|box)$/.test(A.k)&&!A.ext);if(P&&B&&opt3(c)){const n=L[i+1],two=hero(n)&&/شنط|حقيب|كرتون|صندوق|bag|suitcase|box/.test(cap(n))&&/^(put|insert|tidy|trip|go|fetch|move|bring)$/.test(n.k);Object.assign(o,{k:"tidy",rig:"pack",a:P,b:B,tgt:P,rel:"in",obj:cat("paper"),it:null});if(two){o.cap=[o.cap,n.cap].filter(Boolean).join(" ");L.splice(i+1,1)}continue}}
  // his clothes, his papers: the things that lie about, not the man they belong to
  if(/ملابس|اغراض|ثياب|هدوم|ورق|اوراق|عفش|clothes|papers|stuff/.test(c1+" "+(L[i+1]&&L[i+1].cap?cap(L[i+1]):""))||/شنط|bag/.test(c1)){const P=W.A.find(A=>/^(papers|clothes)$/.test(A.k)),B=W.A.find(A=>/^(bag|chest|box)$/.test(A.k));if(P){if(o.tgt&&o.tgt.per&&/^(tidy|collect|put|take|lift|pull|sweep|fetch|hold)$/.test(o.k)&&!/ل(?:ه|ها|هم)(?= |$)/.test(c1)){o.tgt=P;if(o.a&&o.a.per)o.a=P;if(B&&o.b==null&&o.rig==="bring")o.b=B}}}}
 L.forEach(o=>{const k=o.it?keyOf(o.it):"";
  // a floor is swept with a broom, a spill is wiped with a cloth
  if(me(o)&&!o.it&&!o.rig&&o.k==="sweep"&&/كنس|sweep|swept/.test(cap(o)))o.it=cat("broom");
  // cream, honey, chocolate: spread over it, it is no blanket and no ribbon
  if(me(o)&&o.it&&/^(cover|decorate|paint|wrap|tidy|put)$/.test(o.k)&&/^(cream|honey)$/.test(k)&&(!o.tgt||/^(cake|bread|rice_tray|pan|plate)$/.test(o.tgt.k))&&/^(cake|bread|rice_tray|pan|plate)$/.test((o.tgt||f).k)){o.k="pour";o.tgt=o.tgt||f;o.rel=null}
  // helpers who were only called do what helps here: they push a car, mend a machine, comfort somebody who cries
  if(o.auto&&o.by&&o.k==="push"&&!o.tgt&&!o.to){const heavy=f.fam==="vehicle"||/^(cart|sofa|fridge|rock|elevator|curtain|tree|palm|wardrobe|shelf|round_table|table|tent)$/.test(f.k);if(!heavy)o.k=f.per||f.ani?"calm":W.FLAT&&W.FLAT.test(f.k)||/^(spill|fallen|dirty|leaking)$/.test(f.st0)?"sweep":"repair"}
  // a tent peg is driven into the ground, whatever verb it came with; the hammer that goes with it is part of the same deed
  if(me(o)&&!o.rig&&(k==="peg"||o.tgt&&o.tgt.k==="c_peg"||/(?:^| )(?:و?ا?ل?)?(?:وتد|اوتاد|pegs?|stakes?)(?: |$)/.test(cap(o)))&&/^(put|hammer|hit|hold|repair|insert|push|press|use|smash|build|plant|dig|im[a-z0-9]+)$/.test(o.k)&&!f.per&&!f.ani){const i=L.indexOf(o),n=L[i+1],b=L.slice(0,i).filter(q=>!q.dead).pop();if(b&&b.k==="stake"){/* (said in two breaths: «أثبتها بأوتاد وأدقها بالشاكوش») */if(!/وتد|اوتاد|peg|stake/.test(cap(o))||o.it&&keyOf(o.it)!=="peg"){o.k="none";o.dead=1;b.cap=(b.cap||"")+" "+(o.cap||"");return}}
   if(n&&me(n)&&!n.rig&&/^(hammer|hit|smash|push|press)$/.test(n.k)&&(n.tgt===o.tgt||!n.tgt||n.tgt===f||n.tgt.k==="c_peg")){n.k="none";n.dead=1;if(n.it)o.it=n.it;if(n.cap&&o.cap!==n.cap)o.cap=(o.cap||"")+" "+n.cap}
   if(o.tgt&&o.tgt.k==="c_peg"){const A=o.tgt,j=W.A.indexOf(A);if(j>=0&&A.ext)W.A.splice(j,1)}
   if(!o.it||keyOf(o.it)==="peg")o.it=cat("hammer")||null;o.k="stake";o.tgt=f;o.rel=null;delete o.im;o.un=0}
  // the civil defence where nothing burns: no hose. They get the door open, or put the thing right
  if(o.auto&&o.by&&/^(firefighter|firetruck)$/.test(o.by.c||o.by)&&/^(spray|extinguish)$/.test(o.k)&&!W.A.some(A=>/* (their own camp fire is no blaze) */(A===f||!/^(fire_pit|candle|lantern|stove|shisha|grill)$/.test(A.k))&&(/^(burning|fire|smoke|smoking|hot|melted|boiling|overheated)$/.test(A.st0)||A.st0==="exploded"&&A.fam!=="vehicle")||/^(fireworks|volcano)$/.test(A.k)||/fire|smoke|heat|steam/.test(String(A.o&&A.o.fx||"")))&&!/نار|حريق|يحترق|احترق|دخان|حر |ولع|fire|smoke|burn/.test(nrm(cap(o))+" "+(f.text||""))){o.cold=1;o.k=/^(elevator|door|safe|cage|window|fridge|house)$/.test(f.k)?"open":f.per||f.ani?"calm":"repair"}});
 return L}

/* (whatever the sentence is about is in his hand while he does it, however it was read) */
const withAll=(R,its)=>{(R||[]).length&&its.forEach(x=>{if(R.some(o=>o.it===x||o.it2===x))return;const o=R.find(o=>!o.it&&!o.by&&!o.rig);if(o)o.it=x});return R};
/* ---------- the whole plan, put right ---------- */
/* c: {W, f, win, sc, plan, props, read(text, props) → deeds} */
function mind(ops,c){const {W,f,win,sc}=c,text=String(c.plan&&c.plan.text||""),low=nrm(text);let L=right(ops.slice(),c);const spoken=text.trim()?LEX.acts(text,low).map(a=>a.k).filter(k=>k!=="use"):[],
  // (he said it himself: «أكلت العلكة»)
  said=k=>spoken.includes(k);
 // (somebody was only sent for because nothing else was said: if the item has a use of its own here, that is what he meant)
 const phone=L.find(o=>o.it&&/^(phone|nokia)$/.test(keyOf(o.it)));if(phone&&!spoken.length&&how(sc,phone.it))L=L.filter(o=>!o.aux);
 // 1) an item whose use he never said is used the way the story means it
 const bare=o=>!o.by&&(!o.rig||o.rig==="tie"&&(o.un||o.nat))&&!!o.it&&!o.it.quiet&&(o.un||o.nat||/^(eat|drink)$/.test(o.k)&&!said(o.k)&&!said("bite"));
 if(!spoken.length&&L.length&&!L.some(o=>o.k==="stake")&&L.every(o=>bare(o)||!o.by&&!o.rig&&o.it)){const its=[...new Set(L.map(o=>o.it))].filter(x=>x&&!x.quiet&&!x.ext),S=its.map(x=>how(sc,x));if(its.length&&S.every(Boolean)){const n=W.A.length,R=withAll(c.read(S.join("، و"),its),its);if(R&&R.length&&its.every(x=>R.some(o=>o.it===x||o.it2===x)))return after(R.map(o=>Object.assign(o,{wit:1})),c);W.A.length=n}}
 L=L.flatMap(o=>{if(!bare(o)||o.wit||o.k==="stake")return[o];const s=how(sc,o.it);if(s&&(!o.tgt||o.tgt===f)){const n=W.A.length,R=withAll(c.read(s,[o.it]),[o.it]);if(R&&R.length&&R.some(q=>q.it===o.it)){R.forEach((q,i)=>{q.w=(o.w||0)+i*.01;q.wit=1});return R}W.A.length=n}return[fill(o,c)]});
 return after(L,c)}
/* ---------- whose trouble is it? ----------
   Coffee all over a man's thobe: whatever wipes, wipes HIM; clean clothes are for HIM, and he puts them on. The hero has nothing to clean and nothing to change. */
const WIPES=/^(dry|wash|sweep|tidy|cover|spray|suck|cool|pour|blow|extinguish|heal|remove|squeeze|heat|use|put|paint)$/,GARB=/^(shirt|shmagh)$/,DON=/^(wear|give|put|dry|wash|swap|use|hang|fetch|take|bring|hold|pay|cover|calm|change|sell|remove|repair|move|become)$/,ONHIM=/قميص|ثوب|ملابس|لبس|هدوم|ثياب|shirt|thobe|cloth|dress|wear|outfit/;
// (two things said in one breath become one deed: what stands under it is what he wrote himself, not both)
const CAPS=(txt,...a)=>{const q=a.filter(Boolean).filter((q,i,z)=>z.indexOf(q)===i),own=q.filter(s=>String(txt||"").includes(String(s).trim()));return(own.length?own:q).sort((a,b)=>b.length-a.length)[0]||""};
function forHim(L,c){const {W,f}=c,H=W.hero&&W.hero.A,V=[f].concat(W.A).find(A=>A&&A.per&&A!==H&&!A.ext&&A.I&&A.I.R&&A.I.R.stain);if(!V)return L;const txt=nrm(c.plan&&c.plan.text||""),mine=V===f;if(!mine&&!ONHIM.test(txt))return L;
 const me=o=>!o.by||o.by==="hero",g=(c.props||[]).find(p=>GARB.test(keyOf(p))),soak=(c.props||[]).find(p=>/^(tissue|towel|cotton|news|paper|cleaner|water|fan)$/.test(keyOf(p))),thing=A=>!A||A===H||A==="hero"||typeof A==="object"&&!A.per&&!A.ani;let don=null;
 for(const o of L){if(!me(o))continue;const k=o.it?keyOf(o.it):"",cp=nrm(o.cap||"");
  if(GARB.test(k)&&DON.test(o.k)&&!(k==="shmagh"&&/^(dry|wash|cover)$/.test(o.k))&&(o.tgt===V||thing(o.tgt))||/^(wear|swap|become)$/.test(o.k)&&!o.it&&(o.tgt===V||thing(o.tgt))||o.k==="give"&&!o.it&&ONHIM.test(cp)){if(don){o.dead=1;if(o.it&&!don.it)don.it=o.it;don.cap=CAPS(c.plan&&c.plan.text,don.cap,o.cap);continue}don=o;Object.assign(o,{k:"dress",tgt:V,rig:null,a:null,b:null,rel:null,un:0,wit:1});continue}
  if(WIPES.test(o.k)&&!GARB.test(k)&&(!o.rig||/^(act|bring|over|put)$/.test(o.rig))&&thing(o.tgt)&&(mine||ONHIM.test(cp))&&(!k||SOAK.test(k)||/^(water|cleaner|ice|sponge|spray|perfume|sand|fan|hairdryer|soda|sugar)$/.test(k))){Object.assign(o,{tgt:V,rig:null,a:null,b:null,rel:null});if(SOAK.test(k)&&!/^(cover)$/.test(o.k)||!k&&/^(sweep|suck|remove|tidy)$/.test(o.k))o.k="dry"}}
 if(don&&!don.it)don.it=g||ext("shirt","ثوب نظيف");
 // (one wipe, said in two breaths, is one wipe: with what he has for it)
 const w=L.filter(o=>!o.dead&&me(o)&&o.tgt===V&&/^(dry|wash)$/.test(o.k));if(w.length>1){const a=w.find(o=>o.it)||w[0];w.forEach(o=>{if(o!==a&&(!o.it||o.it===a.it)){o.dead=1;a.cap=CAPS(c.plan&&c.plan.text,a.cap,o.cap)}})}
 L.forEach(o=>{if(!o.dead&&me(o)&&o.k==="dry"&&o.tgt===V&&!o.it&&soak&&!L.some(q=>q.it===soak))o.it=soak});
 // (wiped first, changed after)
 return L}
function after(L,c){const {W,f,win}=c,Z=gone(W,c.sc);
 // 2) a treat in the hand calls somebody over: nobody is dragged by a balloon
 L.forEach((o,i)=>{if(o.by||!o.it)return;const T=o.rig&&o.a&&o.a!=="hero"?o.a:o.tgt||(Z&&!o.rig?Z:null);if(!live(T)||T===(W.hero&&W.hero.A)||!bait(o.it,T)||o.k==="call"||/^(phone|nokia|umb|coin)$/.test(keyOf(o.it))&&T!==Z)return;
  if(L.slice(0,i).some(p=>p.tgt===T&&/^(tie|wrap)$/.test(p.k)))return;/* (he tied it to him first: then he means it) */
  if(o.rig?/^(drag|tow|pull|bring|move|carry|act)$/.test(o.rig)&&TOW.test(o.k):TOW.test(o.k)&&!(o.k==="hold"||o.k==="use")||T===Z&&/^(give|hold|use|throw|put|play|blow|tie)$/.test(o.k)&&!o.rig){Object.assign(o,{k:"lure",rig:"lure",a:T,b:null,tgt:T,rel:null,then:null})}});
 // 3) whoever is lost comes in when he is called, looked for or lured; if nothing did it and all ends well, he turns up
 if(Z){let i=L.findIndex(o=>o.rig==="lure"&&o.a===Z);if(i<0){i=L.findIndex(o=>[o.tgt,o.a,o.to&&o.to.i!=null?W.A[o.to.i]:null].includes(Z)&&CALLS.test(o.k)||!o.by&&!o.tgt&&/^(call|shout|sing|whistle|seek|distract|play|order|switch|spin)$/.test(o.k));
   if(i>=0){const o=L[i];if(!o.by&&/^(pull|remove|take|move|hold|hug|bring|fetch|lift|catch|give|calm|help|find|tickle|heal|feed|seek|look|run|chase)$/.test(o.k)&&!o.it){/* (he goes and finds him) */L.splice(i,/^(give|calm|hug|tickle|heal|feed)$/.test(o.k)?0:1,{k:"seek",rig:"arrive",a:Z,b:null,tgt:Z,it:null,cap:o.cap,w:o.w,seek:1})}
    else if(!o.by&&!o.rig&&/^(shout|call|sing|whistle|distract|wave|order|say|play|dance)$/.test(o.k)&&!/^(phone|nokia)$/.test(keyOf(o.it))){Object.assign(o,{v0:o.k,k:"lure",rig:"lure",a:Z,b:null,tgt:Z,rel:null})}
    else L.splice(i+1,0,{k:"seek",rig:"arrive",a:Z,b:null,tgt:Z,it:null,cap:"",w:(o.w||0)+.01,with:o.by||null})}
   else if(win)L.push({k:"seek",rig:"arrive",a:Z,b:null,tgt:Z,it:null,cap:"",w:1e6})}
  // (before that he is not here: nothing is done to him)
  const k=L.findIndex(o=>o.rig==="lure"&&o.a===Z||o.rig==="arrive");const P=parent(W,Z);L.forEach((o,j)=>{if((k<0||j<k)&&!o.rig&&(o.tgt===Z||!o.tgt&&!o.by&&/^(give|calm|hug|say|sorry)$/.test(o.k)))o.tgt=P});
  if(k>=0&&/^(lure|arrive)$/.test(L[k].rig))L[k].first=1}
 // (balloons and a teddy: both of them are shown to him)
 const used=new Set(L.flatMap(o=>[o.it,o.it2]).filter(Boolean));L.forEach(o=>{if(o.rig!=="lure"||!o.it||o.it2)return;const p=(c.props||[]).find(p=>!used.has(p)&&bait(p,o.a));if(p){o.it2=p;used.add(p)}});
 L=forHim(L,c);
 const R=L.filter(o=>!o.dead);return R.filter((o,i)=>!(i&&R[i-1].k==="stake"&&(!o.by||o.by==="hero")&&!o.rig&&/^(hammer|hit)$/.test(o.k)&&(!o.tgt||o.tgt===f)))}
return{mind,right,gone,parent,how,HOW,named,keyOf,needy,fill,KID,TREAT,BEASTLY}})();
if(typeof module!=="undefined")module.exports=WIT;
