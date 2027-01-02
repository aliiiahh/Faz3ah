"use strict";
/* ===== LEX: how the game reads a plan =====
   A plan is free Saudi text, so the same thing arrives in many spellings: «بالمناديل» / «المناديل» / «منديل» / «كلينكس»,
   «الملعقه» / «ملعقة» / «معلقة», «ارميها» / «أرمي» / «برمي» / «رميته». Everything goes through one normaliser, then each
   word is tried with its prefixes (و ف ب ل ك ال لل س) and suffixes (ها ه هم ك ي ات ين…) peeled off, against:
   - the picked items: their own words, a synonym table, broken plurals, and one typo of slack for longer words;
   - ACTS: 100-odd actions, each with its present stem (أ/ي/ت/ن + stem are generated), its other forms and English words.
   Every action has a 3D base move (t: launch/attach/pull/jump/spray/spin) and its own flavour (k), which the stage acts out. */
const LEX=(()=>{
 let ready=false;   // (the sentence rules, plain() below, need the whole table)
 const norm=x=>{const s=base(x);return ready&&/[\u0621-\u064a]\s+[\u0621-\u064a]/.test(s)?plain(s):s};
 const base=x=>String(x||"").toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/[ىی]/g,"ي").replace(/[ةہە]/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/ک/g,"ك").replace(/گ/g,"ق").replace(/پ/g,"ب").replace(/ڤ/g,"ف")
  .replace(/[\u064B-\u0652\u0640\u0670]/g,"").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/(.)\1{2,}/g,"$1");   // أرمييييه = ارميه
 // the words of a normalised text, with where each starts (so actions and items can be put in the order they were said)
 const words=low=>{const W=[],re=/[a-z0-9\u0621-\u064a]+/g;let m;while((m=re.exec(low)))W.push({w:m[0],at:m.index});return W};
 const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
 // a word with its prefixes peeled: وبالمناديل -> بالمناديل, المناديل, مناديل ; للبيت -> بيت
 function peel(w,verb){const out=new Set([w]);let s=[w];
  const step=(re,min)=>{const n=[];s.forEach(x=>{const y=x.replace(re,"");if(y!==x&&y.length>=min){out.add(y);n.push(y)}});s=s.concat(n)};
  step(/^[وف]/,2);if(!verb)step(/^(?:بال|كال|فال|لل|ال)/,2);   // a verb never takes ال: «القطه» is a cat, not «قط» (throw)
  if(verb){s=s.filter(x=>!/^بال/.test(x));step(/^(?:ب|راح)/,2);step(/^س/,3)}else step(/^[بلك]/,3);
  const suf=verb?/(?:وها|وهم|وه|ون|ين|وا|ها|هم|هن|كم|نا|ني|ه|ك|و)$/:/(?:ات|ين|ون|هم|ها|كم|نا|ه|ي|ك)$/;[...out].forEach(x=>{const y=x.replace(suf,"");if(y!==x&&y.length>=2)out.add(y);
   // «سحبناها، ربطناه، يسحبونها»: whoever does it, and then what it is done to
   if(verb){const o=x.replace(/(?:ها|هم|هن|كم|ني|ه|ك)$/,"");if(o!==x){if(/..و$/.test(o))out.add(o);const z=o.replace(/(?:نا|ون|ين|وا|و)$/,"");if(z!==o&&z.length>=3)out.add(z)}}});
  return out}
 /* ---- the items ----
    A name is found as a RUN of words: «يد ألعاب» is in «ويد الالعاب», «بيد الألعاب» and «يد حق الألعاب», although «يد» and «ألعاب»
    alone are far too common to count. Every written word is opened into all the words it can stand for: و/ف in front, the article
    (ال بال وال لل كال فال), ب/ل/ك, possessive and plural endings, «شنطتي» -> شنطه, «غطاء» -> غطا, ظ = ض. A long word may carry one typo
    («السنودويتش» = سندويتش). One distinctive word of the name is enough («بالمناديل» = علبة مناديل); synonyms count as the name. */
 const SYN=[["مناديل","منديل","كلينكس","فاين","محارم","مناديل ورق","tissue","tissues","kleenex"],["ماء","مويه","موي","مويا","ماي","مياه","مايه","water"],
  ["جوال","تلفون","تليفون","موبايل","هاتف","ايفون","سامسونج","جوالات","phone","cellphone","mobile","iphone"],
  ["شراب","جورب","جوارب","شرابات","sock","socks"],["حذاء","جزمه","كندره","نعال","جوتي","شوز","حذا","shoe","shoes"],["ملعقه","ملاعق","معلقه","ملعقات","spoon"],["دلو","سطل","جردل","دلاء","bucket"],["حبل","حبال","حبله","rope"],
  ["لزق","لاصق","سلوتيب","تيب","شطرطون","شطرطن","سيلوتيب","لزقه","tape","ducttape"],["مظله","شمسيه","مظلات","umbrella"],["مروحه","مهفه","مراوح","مهفات","fan"],["ثلج","ايس","ice"],["ملفات","ملف","اوراق","ورق","ورقه","files","papers"],
  ["خيط","صوف","خيوط","yarn"],["قميص","تيشيرت","بلوزه","shirt","tshirt"],["كرك","شاي","شاهي","karak","tea"],["تمر","تمور","تمرات","تمره","dates"],["طوبه","طابوقه","طابوق","بلك","بلكه","حجر","brick","stone"],["علكه","لبان","علك","gum"],
  ["عدسه","مكبره","عدسات","lens"],["دبدوب","دبدوبه","teddy"],["طبله","طبل","طبول","drum"],["مقلاه","طاوه","مقالي","pan"],["فرشاه","فرشه","فرش","brush"],["صبار","صباره","cactus"],["عسل","honey"],["عصا","عصاه","عصايه","stick","wand"],
  ["بالونه","بالون","نفاخه","بلونه","بلون","balloon"],["ريال","فلوس","فلس","coin","riyal"],["مغناطيس","مغنطيس","مقناطيس","magnet"],["منبه","ساعه منبه","منبهات","alarm"],["قفاز","قفازات","جوانتي","glove","gloves"],["بصله","بصل","onion"],
  ["مصاصه","شفاط","مضخه","سيفون","سباكه","مصاصه حمام","plunger"],["رايه","علم","بيرق","flag"],["كتاب","كتب","book"],["فانوس","فوانيس","lantern"],
  ["يد بلايستيشن","يد بلاستيشن","يد العاب","يد اللعب","يد سوني","يد التحكم","عصا التحكم","عصا العاب","يد اكس بوكس","يد بلاي","يد كمبيوتر","بلايستيشن","بلاستيشن","سوني","جويستك","جوستيك","جوي ستك","دراعه","ذراع تحكم","كنترولر","قيم باد","controller","gamepad","joystick","joypad"],
  ["بيضه","بيض","egg"],["مرايه","مراه","مرايا","مرآه","mirror"],["سلم","درج","سلالم","ladder"],["بوق","زماره","هرن","بواق","مكبر","ميكروفون","مايكروفون","horn","megaphone","speakerphone","loudspeaker","bullhorn"],["منشفه","فوطه","بشكير","مناشف","خاوليه","فوط","towel"],["بطانيه","لحاف","بطانيات","فروه","blanket"],
  ["طفايه","طفايه حريق","طفايات"],["كشاف","ليت","فلاش","اضاءه","كشافات","torch","flashlight"],["مفتاح","مفاتيح","key"],["مطرقه","شاكوش","مطارق","hammer"],["مفك","درنفيس","مفكات"],["كرتون","كرتونه","كراتين","box","carton"],
  ["قماش","خرقه","خرق","قماشه"],["اسفنج","اسفنجه","سفنج"],["ممسحه","مساحه","مماسح","مقشه"],["رمل","تراب","رملي","sand"],["خرطوم","هوز"],["جاك","رافعه","عفريته","jack"],["كرسي","كراسي","chair"],
  ["سجاده","زوليه","سجاد"],["غطا","غطاء","غطاه","lid"],["شنطه","حقيبه","شنط","bag","briefcase"],["منفاخ","منافيخ","pump"],["وساده","مخده","مخدات","pillow"],["صحن","صحون","plate"],["كوب","كاس","فنجان","كاسه","cup","mug"],
  ["مكنسه","مكانس","broom"],["زيت","زيوت","oil"],["كيس","اكياس","كيسه"],["سلك","اسلاك"],["لوح","الواح","خشبه","خشب","plank"],["سمكه","سمك","fish"],["عظمه","عظم","bone"],["قناع","ماسك","mask"],["مضرب","مضارب","bat"],["مسطره","مساطر","ruler"],
  ["شماغ","غتره","شماغات","شال","طرحه","shmagh"],["كبسه","رز","عيش","rice","kabsa"],["سي دي","سيدي","سيديات","cd"],["ريموت","ريموتات","remote"],["صابون","صابونه"],["كمامه","كمامات"],
  ["سندويتش","سندويش","ساندويتش","ساندويش","سندوتش","ساندوتش","سندويتشه","سندويشه","sandwich"],["خبز","صامولي","تميس","bread"],["مذربورد","مازربورد","ماذربورد","بورده","لوحه الكترونيه","motherboard"],
  ["مفتاح ربط","سبانه","سبانا","مفتاح انجليزي","wrench"],["مفتاح انابيب","مفتاح بايب"],["شاحن","شواحن","charger"],["شمعه","شموع","candle"],["مسمار","مسامير","nail"],["وتد","اوتاد","peg"],["كماشه","زرديه","pliers"],["حطب","حطبه","wood"],
  ["فحم","فحمه","charcoal"],["بوصله","compass"],["موقد","دافور","stove"],["فرن","افران","oven"],["سكر","sugar"],["هيل","cardamom"],["منظف","منظفات","كلوركس","cleaner"],["سكين","سكاكين","knife"],["كريمه","cream"],["حليب","لبن","milk"],
  ["قطن","cotton"],["زميل","colleague"],["ناقه","جمل","بعير","حاشي","camel"],["لمبه","لمبات","bulb"],["نظاره","نظارات","glasses"],["عطر","عطور","perfume"],["مبخره","مباخر","بخور","bakhoor"],["دله","دلال","dallah"],
  ["زهره","ورده","ورد","flower"],["كوره","كره","كرات","كور","ball"],["نوكيا","nokia"],["جرايد","جريده","newspaper"],["قهوه","coffee"],["قاروره","قزازه","bottle"],["مايك","ميكروفون","مايكروفون","مكرفون","ميكرفون","مايكات","mic","microphone"]].map(g=>g.map(norm));
 const STOP=new Set(["علبه","كيس","قطعه","كبير","كبيره","صغير","صغيره","احتياطي","بلاستيك","بدون","مع","من","في","على","لحاله","قديم","قديمه","جديد","جديده","حق","نص","كيف","تكسب",
  "اصدقاء","الاصدقاء","مكسور","مكسوره","باردة","بارده","ضخم","ضخمه","قوي","قويه","مثقوب","ممضوغه","سحريه","سكري","سدر","يرن","مسلوقه","مهرج","استسلام","رمضان","مكبره","العاب","حريق","يد",
  "ملاكمه","مطبخ","ربط","انابيب","الكترونيه","بطاريه","the","of","and","with","pack","piece","big","small","old","new","spare","some","bit","a","an"].map(norm));
 const FILL=new Set(["من","في","على","مع","حق","حقت","تبع","مال","او"].map(norm));   // never part of a name: «كيس من الثلج» = كيس ثلج
 const GAP=new Set(["حق","حقت","حقه","حقها","حقي","حقنا","تبع","تبعت","تبعه","تبعي","مال","مالت","من","حقة","of","the"].map(norm));   // may sit inside a name: «يد حق الألعاب»
 const SUIT=/^[وف]?(?:ب|ال|بال)?بدل(?:ه|تي|تين)$/,PLACEW=/^[وف]?(?:ب|ل|في)?(?:مكان|بدال|محل|عوض)(?:ه|ها|هم|ي|ك|نا)?$/;   // («مكانها» is no «مكنسة»)
 const fold=w=>w.replace(/ظ/g,"ض");
 const formCache=new Map();
 // every dictionary word a written word can stand for
 function forms(w){let out=formCache.get(w);if(out)return out;out=new Set();const add=x=>{if(x&&x.length>=2)out.add(fold(x))};
  if(/^[وف]?(?:ال|بال|لل|ب|ل)?مايك$/.test(w))add("مايك");   // («المايك» is no «ماي» of his)
  else if(/^[a-z0-9]+$/.test(w)){[w,w.replace(/(?:es|s)$/,""),w.replace(/ies$/,"y")].forEach(add)}
  else{let s=[w];if(/^[وف]./.test(w)&&w.length>=3)s.push(w.slice(1));
   const pre=[];s.forEach(x=>{let m=x.match(/^(?:بال|كال|فال|وال|لل|ال)(..+)$/);if(m)pre.push(m[1]);m=x.match(/^[بلك](..+)$/);if(m)pre.push(m[1])});s=s.concat(pre);
   s.forEach(x=>{add(x);const t=x.match(/^(..+)ت(?:ي|ه|ها|هم|هن|ك|كم|نا)$/);if(t)add(t[1]+"ه");   // شنطتي -> شنطه
    const y=x.replace(/(?:ات|ين|ون|هم|ها|هن|كم|نا|ه|ي|ك)$/,"");if(y!==x&&y.length>=3)add(y);
    if(/اء$/.test(x)&&x.length>=4)add(x.slice(0,-1))})}
  if(formCache.size>5000)formCache.clear();formCache.set(w,out);return out}
 // one typo of slack: only when one of the words is long («لباب» is not «لبان»), never on the first letter
 const near=(a,b)=>a===b||a[0]===b[0]&&Math.min(a.length,b.length)>=4&&Math.max(a.length,b.length)>=5&&lev(a,b)<=(Math.min(a.length,b.length)>=7?2:1);
 // do two written words meet? the same reading (at least `min` letters long), or two long readings one typo apart
 function meet(A,B,min){for(const a of A)if(a.length>=min&&B.has(a))return true;for(const a of A){if(a.length<4)continue;for(const b of B)if(near(a,b))return true}return false}
 const exact=(A,B,min)=>{for(const a of A)if(a.length>=min&&B.has(a))return true;return false};
 const tokCache=new Map();
 function toks(low){let T=tokCache.get(low);if(T)return T;T=words(low).map(({w,at})=>({w,at,f:forms(w)}));if(tokCache.size>80)tokCache.clear();tokCache.set(low,T);return T}
 /* What people here call each thing of the bag, by the key of its picture (icons.js), next to the synonyms above: «مخده», «تكايه», «سطل», «شمسيه», «بوري».
    After the bar: words that mean something else just as often («ساعه» = an hour, «عده» = several, «سير» = go). Those count only for a thing he has with him,
    and only when he says he handles it: «جبت ساعه», «بالعده». */
 const BAG={news:"صحيفه صحف|",fan:"هفافه مهفه مهافه|",cup:"بياله بيالات قلاص قلاصات كبايه اكواب كيسان كاسات|مق",coffee:"فناجيل فناجين فنجال كهوه كوفي|",bucket:"سطول تنكه تنكات|بكت",shmagh:"شماق اشمغه شمغ غتر|",
  tape:"لزاق لصق لزقات شرطون|",pillow:"مخاد مخدات وسايد تكايه تكايات تكيه مركي مراكي كوشن كوشيه خداديه خداديات|مسند مساند",stick:"عصي مشعاب خيزرانه خيزران عجرا باكوره عكاز عكازه|عود",broom:"مقشه مقشات|",
  sock:"دلاغ دلاغات دلاغه جوارب شرابين|",towel:"تاول فوط بشاكير|",perfume:"دهن_عود كلونيا بارفان برفيوم برفان معطر|عود",bakhoor:"مدخنه مداخن|",torch:"تورش مصباح_يدوي مصباح|بيل لايت",
  lantern:"سراج اتريك قنديل قناديل|",spoon:"خاشوقه خواشيق ملاس قفشه مغرفه كفشه|",bat:"بيسبول|بات",ball:"طابه|",phone:"|جهازي جهاز",alarm:"الارم|ساعه ساعتي",dallah:"ترمس ترامس زمزميه ابريق|براد",
  book:"كتيب|",ruler:"|متر",lens:"مكبره ناظور دربيل|",balloon:"بوالين نفيخه|",water:"قوارير غرشه مويه|ميه",dates:"خلاص_القصيم|رطب سكري خلاص",drum:"طبلات طيران|دف طار زير",remote:"كنترول ريموت_كنترول|",
  nokia:"ابو_كشاف|",fish:"حوته هامور اسماك سمج|",yarn:"خيطان|بكره",mirror:"مناظر|منظره",rope:"سلبه حبايل|سير رشا",ladder:"سيبه|",plank:"ابلكاش خشبه|",jack:"جك كريك|",
  glove:"قلوف قلفز|بوكس",horn:"بوري بواري زامور مكرفون ميكروفون مكبر_صوت مكبر سماعه صفاره|",bone:"عظام عظمات|",pump:"كمبروسر كمبريسر طرمبه نفاخ_كفرات|نفاخ",bag:"علاقيه علاقي خيشه علاقيات|",
  shoe:"شبشب شباشب زنوبه زنوبات زنانيب صندل زبيريه زبيري نعله نعول نعلي جزم كنادر كوتشي مداس جوتي|",ice:"ثلوج|",shirt:"قميص تيشيرت بلوزه فنيله تي_شيرت دشداشه قمصان|ثياب ثيابي",mask:"وجه_مهرج اقنعه براقع|",
  charger:"سلك_الشحن سلك_شحن باور_بانك بور_بانك كيبل_شحن كيبل_الشحن كيبل|",coin:"قرش قروش دراهم مصاري زلط بيزات|كاش عمله",plate:"طبق اطباق تبسي صينيه صواني|",flower:"ورود بوكيه باقه_ورد|فل",
  teddy:"دميه دباديب عروسه_لعبه دب_محشي دميه_دب|دب لعبه لعبته",sand:"رمال بطحا بطحاء|نفود",chair:"مقعد ماصه|",box:"صندوق صناديق كراتين|بوكس",hammer:"شواكيش جاكوج مدقه مطراق|",pliers:"كماشه كماشات بنسه زراديه زرديه|قلاب كلابه",peg:"|سكه",
  nail:"براغي برغي مسمارين|",facemask:"ماسك_طبي كمام|ماسك",briefcase:"شناط شنط شنطه|بيق عده",oil:"|دهن سمن",stone:"حجر احجار حصاه حصي حجاره صخره صخر طوفه حصوه حصاوي|",charcoal:"|جمر",wood:"غضي حطبات|سمر",
  sandwich:"شاورما شاورم برقر برجر همبرقر همبرجر سندويشات|",lid:"غطي غطايه|",bread:"رغيف قرصان توست خبزات صامولي|عيش",stove:"بوتقاز بوتوجاز شوله طباخه_غاز غاز_صغير طباخه|",oven:"مايكرويف تنور|",
  cleaner:"صابون صابونه ديتول تايد مسلك_مجاري مطهر فلاش_منظف|",knife:"خوصه مشرط ساطور|موس",cream:"قشطه قيمر|",paper:"|صفحه",folder:"فايل دوسيه|",files:"فايلات معاملات دوسيهات|",cotton:"قطنتين|",
  pipe:"ماسوره مواسير مفتاح_السباك|",colleague:"زميل زميلك زميلي|خويي خوي خويك صديقي صاحبي",camel:"ذلول بعارين نوق|جمال",mobo:"لوحه_ام اللوحه_الام مذربورد مازربورد لوحه_الكترونيه داير_كهرباييه دايره_كهربائيه بورد|",cd:"اسطوانه دي_في_دي|قرص",gum:"علوك|",
  plunger:"مسلكه سلاكه سليك شفاط_مجاري|",flag:"اعلام|",pad:"يد_قيمنق يد_قيمنج يد_سوني_قيمنق|",egg:"بيضتين بيضات|",cactus:"صبير|",rice:"مندي برياني مضغوط بخاري تمن|",bulb:"نيون ليدات|",glasses:"قزازات|",brick:"بلوك طابوق|"};
 // (_ joins the words of one name: «دهن_عود»)
 const bagOf=s=>base(s).split(" ").filter(Boolean).map(w=>w.split("_"));
 const kiC=new Map(),keyIn=name=>{if(!kiC.has(name))kiC.set(name,keyOf0(name));return kiC.get(name)},keyOf0=name=>{if(typeof IC==="undefined"||!IC.cat)return null;const n=base(name);for(const k in IC.cat)if(base(IC.cat[k][0])===n)return k;try{return IC.idFor(name)}catch(e){return null}};
 const HANDLE=/^(?:[وف]?[اينت]?(?:حط|جب|جيب|ستخدم|ستعمل|خذ|اخذ|عط|عطي|مسك|رم|رمي|طلع|شغل|لبس|ضرب|قدم|هدي|شر|شري|شتري|شتر|فتح|ركب|علق|ربط|فرش|ولع|رن|صب|سكب|لف|غطي|قص|اكل|وزع|دخل|نفخ|دور|لقي|معي|عندي|عط|حضر|جهز|سوي|رش|دهن|ضبط|وقت)(?:ت|نا|يت|ينا|ي|وا|ه|ها|هم|يته|يتها|يتهم|ته|تها|تهم|تلك|يله|تله|تلهم|له|لهم)*|ب|مع|معي|واخذت|استخدم)$/;
 const keyCache=new Map();
 // the word runs that name an item: the whole name, each distinctive word alone, and every synonym of either
 function keys(name){if(keyCache.has(name))return keyCache.get(name);
  const n=base(name),ws=words(n).map(x=>x.w).filter(w=>!/^\d+$/.test(w)&&!FILL.has(w)),pats=[],seen=new Set();
  const weak=w=>w.length<3||[...forms(w)].some(x=>STOP.has(x));
  let bagN=false;const add=(m,force)=>{const k=m.join(" ");if(!m.length||seen.has(k))return;if(m.length===1&&!force&&weak(m[0]))return;seen.add(k);const P=bagN?m.map(w=>new Set([fold(w)])):m.map(forms);P.min=m.length>1||m[0].length<3?2:3;pats.push(P)};
  if(ws.length>1)add(ws);
  const heads=ws.filter(w=>!weak(w));heads.forEach(w=>add([w]));if(ws.length===1)add(ws,true);
  const seq=m=>{for(let i=0;i+m.length<=ws.length;i++)if(m.every((t,j)=>exact(forms(t),forms(ws[i+j]),2)))return true;return false};
  SYN.forEach(g=>{const G=g.map(s=>words(s).map(x=>x.w));
   if(G.some(m=>m.length>1?seq(m):heads.some(h=>exact(forms(h),forms(m[0]),3))||ws.length===1&&exact(forms(ws[0]),forms(m[0]),2)))G.forEach(m=>add(m))});
  const bk=BAG[keyIn(name)];if(bk){const [A,B]=bk.split("|"),m0=pats.length;bagN=true;bagOf(A).forEach(m=>add(m,true));const n0=pats.length;bagOf(B).forEach(m=>add(m,true));for(let i=n0;i<pats.length;i++)pats[i].weak=1;for(let i=m0;i<pats.length;i++)pats[i].x=1}
  const K={pats,words:new Set(heads)};keyCache.set(name,K);return K}
 // where (if anywhere) the plan names this item: -1 when it does not. The earliest place, so items line up in the order said.
 function itemAt(text,name,low,loose){low=low||norm(text);const T=toks(low).filter((t,i,Q)=>!(/^[وف]?(?:ب|ل|بال|لل|ال)?كرات$/.test(t.w)&&/كرتون|كراتين/.test(name))&&/* («كرات»: balls, no cartons) */!PLACEW.test(t.w)&&!(SUIT.test(t.w)&&(/^[وف]?(?:[اني]?لبس|[اني]?خيط|[اني]?كوي)/.test((Q[i-1]||{}).w||"")||/^(?:ال)?(?:فضا|فضاء|رايد|غوص|سباحه|رسميه|عرس|حريق|سوبر|سبايدر|باتمان|عسكريه|مهرج)/.test((Q[i+1]||{}).w||"")))),K=keys(name);let best=-1;
  for(const P of K.pats)for(let i=0;i<T.length;i++){if(best>=0&&T[i].at>=best)break;if(!(P.x?exact(T[i].f,P[0],P.min):meet(T[i].f,P[0],P.min)))continue;
   if(P.weak&&(!loose||!(exact(T[i].f,P[0],2)&&(/^[وف]?ب/.test(T[i].w)&&!/^بالميه$/.test(T[i].w)&&P[0].has(T[i].w.replace(/^[وف]?ب(?:ال)?/,"").replace(/(?:ي|ه|ها|هم)$/,q=>P[0].has(T[i].w.replace(/^[وف]?ب(?:ال)?/,""))?q:""))||i&&(HANDLE.test(T[i-1].w)||i>1&&/^(?:له|لها|لهم|عليه|عليها|فيه|معي|انا)$/.test(T[i-1].w)&&HANDLE.test(T[i-2].w))))))continue;
   let j=i,ok=true;
   for(let q=1;q<P.length&&ok;q++){if(j+1<T.length&&meet(T[j+1].f,P[q],2)){j++;continue}
    if(j+2<T.length&&GAP.has(T[j+1].w)&&meet(T[j+2].f,P[q],2)){j+=2;continue}ok=false}
   if(ok){best=T[i].at;break}}
  return best}
 /* ---- the actions ----  k: id · t: the 3D base move · e: emoji · l: chip label · p: present stems (ا/ي/ت/ن are added) · x: other forms · en: English · w: the pop word in 3D */
 //   a form ending in + is a stem as «I» and «we» say it, now and then: «ضحك+» = اضحك نضحك ضحكت ضحكنا (what somebody else does is read by WHO, 02b)
 const PLUS=f=>{if(!/\+$/.test(f))return[f];f=f.slice(0,-1);const q=f.length===2?f+"ي":f;return["ا"+f,"ن"+f,q+"ت",q+"نا"]};
 const A=(k,t,e,l,p,x,en,w)=>({k,t,e,l,p:p?p.split(" "):[],x:x?x.split(" ").flatMap(PLUS):[],en:en?en.split(" "):[],w:w.split("|")});
 const ACTS=[
  A("throw","launch","🎯","ترمي","رمي قط حذف","ارم ارمي رميت رمينا رماها رمي رميه رمى قط قطيت قطها اقط حذف احذف حذفت حذفها طير طيرت رجم+ زتيت زتينا","throw toss fling chuck lob hurl","خذها!|طيّر!"),
  A("hit","launch","👊","تضرب","ضرب طق","اضرب ضربت ضربه ضربها ضرب طق طقيت اطق طقها لطم اكف لكمت لكمنا صفع+ كفخ+ جلد+","hit smack whack punch slap bonk strike beat","طااخ!|كفّ!"),
  A("kick","launch","🦶","ترفس","رفس ركل شوت","ارفس رفست اركل ركلت ركله شوت شوت اشوت شوتت ادعس دعس دعست دست دسنا ادوس ندوس","kick boot punt stomp","شوووت!|رفسة!"),
  A("smash","launch","💥","تكسّر","كسر حطم دمر","اكسر كسرت تكسير كسرها حطم حطمت تحطيم دمر دمرت تدمير هدم+ فقع+ فرقع+","smash break shatter wreck crush destroy","تكسّر!|كراش!"),
  A("shoot","launch","🏹","تطلق","طلق صوب قذف نشن","اطلق اطلقت صوب صوبت قذف اقذف قذفت نشن نشنت انشن","shoot launch aim snipe","بيووو!|نشّن!"),
  A("roll","launch","🎳","تدحرج","دحرج","دحرج دحرجت دحرجه","roll bowl","دحرجة!"),
  A("tape","attach","🩹","تلزق","لزق لصق شطرطن","الزق الصق لزقت لصقت لزقها لصقها لزق لصق تلزيق","tape glue stick","زززق!|لزّق!"),
  A("tie","attach","🪢","تربط","ربط عقد","اربط ربطت ربطها ربط اعقد عقدت","tie knot bind strap lash","اربط!|عقدة!"),
  A("cover","attach","🛡️","تغطّي","غطي","غط غطي غطيت غطها غطيها تغطيه","cover blanket smother","غطّيناها!"),
  A("plug","attach","⛔","تسدّ","سد","سد سديت سدها اسد سدينا","plug block seal clog","سدّيناها!"),
  A("insert","attach","📥","تدخّل","دخل","ادخل دخلت دخلها ادخال ادخاله دخل","insert stuff","دخلت!|بلوب!"),
  A("hang","attach","🪝","تعلّق","علق","علق علقت علقها تعليق","hang hook","علّقناها!"),
  A("repair","attach","🔧","تصلّح","صلح ركب صين","صلح صلحت صلحها تصليح ركب ركبت ركبها تركيب صين صينت صيانه عدل+ ضبط+ زبط+ ظبط+","fix repair patch mend install","صلّحناها!|تك تك!"),
  A("hold","attach","✊","تمسك","مسك ثبت ضغط","امسك مسكت مسكها اثبت ثبت ثبتها تثبيت اضغط ضغطت اكبس كبست حبس+ سند+ قبضت قبضنا","hold grab press catch pin","امسك!|ثبّت!"),
  A("wrap","attach","🎁","تغلّف","غلف لفلف طوق","غلف غلفت تغليف لفلف لفلفت طوق","wrap","غلّفناها!"),
  A("hammer","attach","🔨","تدق","دق طرق سمر","دق دقيت ادق دقها طرق اطرق طرقت سمر سمرت","hammer nail knock","دق دق!|طق طق!"),
  A("close","attach","🔒","تسكّر","سكر قفل","سكر سكرت اسكر سكرها قفل قفلت اقفل قفلها","close lock shut","سكّرناها!"),
  A("bury","attach","⛏","تدفن","دفن","ادفن دفنت دفنها","bury","دفنّاها!"),
  A("put","attach","📦","تحط","حط","حط حطيت حطها حطه حطينا حطيناها رصيت رصينا فرش+ كوم+ زدت زدنا ازيد نزيد ازود نزود زودت زودنا ضفت اضفت اضفنا اضيف نضيف حجز+","put place set","حطّيناها!"),
  A("give","attach","🤲","تعطي","عطي","اعط اعطي عطيت اعطيه عطه اكله اوكله قدمت قدمنا اقدم نقدم وزع+ ضيفت ضيفنا اهديت اهدينا","give feed offer","تفضّل!"),
  A("pull","pull","🪢","تسحب","سحب جر شد","اسحب سحبت سحبها جر اجر جريت جرها شد اشد شديت شدها","pull drag tug yank haul tow","هيييلا!|شدّ!"),
  A("push","pull","🫸","تدف","دف دفع زق","دف ادف دفيت دفها ازحلق نزحلق زحلقت زحلقنا يدفون يدفونها يدفونه يدفوها يدفوه ادفع دفعت دفعها زق ازق زقيت زقها دز ادز ندز يدز تدز دزيت دزينا دزيتها دزيته يدزها يدزه ادزها ادزه دزها دزه","push shove nudge","دفّة!|يلا!"),
  A("lift","pull","🏋️","ترفع","رفع شيل","ارفع رفعت رفعها شيل اشيل شلت شيلها شالها","lift raise carry pick jack","هوووب!|ارفع!"),
  A("remove","pull","📤","تطلّع","طلع خرج","طلع طلعت طلعها اطلع اخرج خرجت اخرجها نزع+ خلع+ قلع+ شلع+ استخرجت","remove extract","طلعت!"),
  A("open","pull","🚪","تفتح","فتح فك","افتح فتحت فتحها فك فكيت فكها حرر+","open unlock untie","انفتحت!"),
  A("sweep","pull","🧹","تكنس","كنس","اكنس كنست كنسها جمعت جمعنا اجمع نجمع جمعتها لميت لمينا الملم لملمت","sweep","كنس كنس!"),
  A("dig","pull","🪣","تحفر","حفر","احفر حفرت حفرها","dig shovel","حفر حفر!"),
  A("jump","jump","🦘","تنطّ","نط قفز","نط انط نطيت اقفز قفزت نطه","jump hop leap bounce","هوب!|نطّة!"),
  A("run","jump","🏃","تركض","ركض شرد هرب","اركض ركضت اشرد شردت اهرب هربت ركض هرول+ انحشت انحشنا نحشت","run escape flee dash sprint","يا فكّة!|شرود!"),
  A("climb","jump","🪜","تتسلّق","تسلق","تسلق اتسلق تسلقت","climb","تسلّق!"),
  A("dance","jump","🕺","ترقص","رقص دبك","ارقص رقصت رقص ادبك دبكت دبكه","dance","يا سلام!|رقصة!"),
  A("hide","jump","🙈","تتخبّى","تخبي تخبا","اختبي اختبيت تخبيت تخبيت اتخبى خبيت خبينا اخبي نخبي دسيت دسينا","hide","وين راح؟"),
  A("scare","jump","😱","تخوّف","خوف خرع","خوف خوفت خرع خرعت","scare spook frighten","بخ!|فززززع!"),
  A("spray","spray","💦","ترش","رش بخ","رش رشيت ارش رشها بخ بخيت ابخ رشه بخر+ عطر+","spray squirt mist sprinkle hose","فششش!|رشّة!"),
  A("pour","spray","🫗","تصب","صب كب سكب دلق","صب صبيت اصب صبها كب كبيت اكب كبها زيتت زيتنا ازيت نزيت زيتها زيته شحمت شحمنا اشحم نشحم اسكب سكبت دلق ادلق دلقت نثر+ فضيت فضينا افضي نفضي فرغ+","pour dump spill","شلّخ!|بلق بلق!"),
  A("extinguish","spray","🧯","تطفي","طفي","طف اطف اطفي طفيت طفها اطفاء","extinguish douse","انطفت!|ششش!"),
  A("dry","spray","🧽","تنشّف","نشف مسح","نشف نشفت نشفها امسح مسحت مسحها","dry wipe mop dab","نشّفناها!"),
  A("wash","spray","🫧","تغسل","غسل نظف","اغسل غسلت غسلها نظف نظفت نظفها تنظيف شطف+ عقم+ طهر+ لمع+","wash clean rinse scrub","بلبلة!|نظيف!"),
  A("cool","spray","❄️","تبرّد","برد ثلج","برد بردت بردها ثلج ثلجت تبريد","cool chill ice","برّدت!|تشششش!"),
  A("blow","spray","🌬️","تنفخ","نفخ هوي ضخ","انفخ نفخت نفخها هوي هويت تهويه هفيت هفينا اهف نهف هف هفهفت مروحت مروحنا امروح نمروح ضخ ضخيت ضخينا اضخ نضخ ضخها","blow inflate pump","فووووو!"),
  A("suck","spray","🌪️","تشفط","شفط","اشفط شفطت شفطها","suck vacuum","شفط!|سلللورب!"),
  A("paint","spray","🎨","تدهن","دهن لون صبغ","ادهن دهنت دهنها لون لونت اصبغ صبغت","paint color colour coat","دهان!"),
  A("squeeze","spray","🍋","تعصر","عصر","اعصر عصرت عصرها","squeeze wring","اعصر!"),
  A("fill","spray","🫗","تعبّي","عبي ملي","عب عبي عبيت عبها املي ملي","fill refill","عبّيناها!"),
  A("spin","spin","🌀","تدوّر","دور لف","دور دورت دورها لف لفيت الف لفها","spin turn twirl rotate swing","ووووش!|دوّر!"),
  A("switch","spin","💡","تشغّل","شغل نور ولع رن","ارن نرن رنيت رنينا رننت شغل شغلت شغلها نور نورت ولع ولعت ولعها شبيت شبينا اشب نشب شبيتها","switch light ignite start","تشغيل!|نوّرت!"),
  A("unplug","spin","🔌","تفصل","فصل","افصل فصلت فصلها اوطي نوطي وطيت وطينا اخفض نخفض خفضت اقصر نقصر قصرت","unplug disconnect","فصلنا!"),
  A("shake","spin","🎲","تهز","هز خض حرك","هز هزيت هزها خض خضيت حرك حركت حركها نفض+","shake jiggle wiggle","هززز!"),
  A("heat","spin","♨️","تسخّن","سخن دفي","سخن سخنت سخنها دفي دفيت","heat warm","سخّنّاها!"),
  A("cut","spin","✂️","تقص","قص قطع نشر","قص قصيت اقص قصها قطع قطعت قطعها نشر مزق+ خرم+ ثقب+ قصقص+","cut saw slice chop","قص قص!|تشك!"),
  A("mix","spin","🥄","تخلط","خلط","اخلط خلطت خلطها","mix stir","خلطة!"),
  A("call","spin","📞","تتصل","تصل كلم","اتصل اتصلت كلم كلمت اكلم ارسلت ارسلنا ارسل نرسل راسلت","call phone ring dial","ألو؟!"),
  A("shout","spin","📢","تصرخ","صرخ صيح ناد","اصرخ صرخت صيح صيحت نادي ناديت ناد","shout yell scream","يا ناااس!"),
  A("sing","spin","🎵","تغنّي","غني طبل زمر","غن غنيت طبل طبلت زمر زمرت عزف+","sing drum honk","🎵 لا لا!|دم دم!"),
  A("pray","spin","🙏","تدعي","دعي توكل","ادعي دعيت توكل اتوكل توكلت صليت صلينا نصلي رقيت رقينا سجدت استغفرت","pray","يا رب!"),
  A("eat","jump","😋","تاكل","اكل بلع","ابلع نبلع بلعت بلعنا اكلت اكلها اكلناها اكلوا كلوا التهم التهمت التهمها ذقت ذقنا اذوق نذوق تذوق+ طعمت مصيت قضمت لحست لحسنا الحس نلحس لحسها علكت","eat munch chew devour taste swallow gulp","يمّي!|هام هام!"),
  A("drink","jump","🥤","تشرب","شرب","شربت شربها شربه اشربها","drink sip","قلب قلب!|آآه!"),
  A("play","spin","🎮","تلعب","لعب","لعبت لعبنا لعبها","play gaming","قيم أون!|لعبة!"),
  A("use","attach","🛠️","تستعمل","ستعمل ستخدم","استعمل استعملت استعملها استعمال استخدم استخدمت استخدمها استخدام بواسطه واسطه جرب+","use using utilize","شغل معلّمين!"),
  A("wear","jump","👕","تلبس","لبس","لبست لبسها البسها","wear","كشخة!"),
  A("read","spin","📖","تقرا","قرا","قريت قراها اقراها قراءه","read","اقرا!"),
  A("film","spin","📸","تصوّر","صور","صورت صورها تصوير","film photo record selfie","كليك!|تصوير!"),
  A("distract","jump","🤹","تلهّي","","لهيت لهيه لهيها الهيه الهيها تلهيه يلهيه الهاء شتت شتته اشتت يشتت","distract","هيه! هنا!"),
  A("sit","jump","🪑","تجلس","جلس قعد","جلست جلسنا قعدت قعدنا","sit","جلسة!"),
  A("sleep","jump","😴","تنام","نام","نمت نمنا انسدح ننسدح انسدحت انسدحنا تمددت تمددنا اتمدد نتمدد","sleep nap","خخخخ…"),
  A("cook","spin","🍳","تطبخ","طبخ","طبخت طبخها عجن+ اشوي نشوي شويت شوينا اقلي نقلي قليت قلينا اغلي نغلي غليت غلينا سلق+ خبزت خبزنا اخبز نخبز خبزتها","cook fry bake","تششش!"),
  A("rise","jump","⏫","ترتفع","رتفع صعد","ارتفاع الارتفاع ارتفعت ارتفعنا صعدت صعدنا","rise ascend","فوووق!"),
  /* the second wave: where he goes, what he brings, what he says and feels, and more ways to work on a thing */
  A("ride","jump","🐎","تركب","","اسوق نسوق سقت سقنا قدت قدنا اقود ركوب","ride rode drive drove mount","هيييا!|يلااا!"),
  A("trip","jump","🚶","تروح","","اروح نروح رحت رحنا رايح رايحين مشيت مشينا امشي نمشي تمشيت تمشينا اتمشي نتمشي توجه+ اتوجه انطلق+ انطلقت سافر+ اذهب نذهب ذهبت ذهبنا ارجع نرجع رجعت رجعنا","go goes went walk walked travel return","جاي جاي!|دقيقة وأرجع!"),
  A("fetch","jump","🛍️","تجيب","","اجيب نجيب جبت جبنا احضر نحضر احضرت احضرنا اشتري نشتري اشتريت اشترينا شريت شرينا لقيت لقينا استعرت استعرنا استعير نستعير تسلفت استلفت استلفنا استلف نستلف اطلب نطلب طلبت طلبنا استرجعت استرجعنا استرجع نسترجع","bring brought fetch buy bought","جبته!|تفضّلوا!"),
  A("take","pull","🤏","تاخذ","","ناخذ اخذت اخذنا خذيت خذينا سرق+ خطف+ نلقط لقطت لقطنا صدت صدنا اصطدت اصطدنا اصطاد نصطاد اصيد نصيد","take took steal stole snatch","خذيته!|لي أنا!"),
  A("seek","jump","🔍","تفتّش","","بحث+ فتش+ تفتيش","search seek find found","وينه؟|همممم…"),
  A("wait","spin","⏳","تنتظر","","انتظر ننتظر انتظرت انتظرنا انتظار استني نستني استنيت استنينا صبر+","wait waited","تك… تك…|صبرررر!"),
  A("expel","spin","👉","تطرد","","طرد+ هش+ كش+ ابعد نبعد ابعدت ابعدنا","expel shoo banish evict","برّا!|يلا برّا!"),
  A("say","spin","💬","تقول","","اقول نقول قلت قلنا شكرت شكرنا اشكر نشكر اسال نسال سالت سالنا ودعت ودعنا اودع نودع عزمت عزمنا اعزم نعزم رحبت رحبنا ارحب نرحب سلمت سلمنا نسلم خبر+ اخبرت اخبرنا اقنع نقنع اقنعت اقنعنا نصح+ شرح+ سولف+ احكي نحكي حكيت حكينا اتكلم نتكلم تكلمت تكلمنا اتكلمت اتكلمنا وصيت وصينا همس+ رديت","say said tell told talk talked speak spoke explain convince persuade","اسمعني!|الزبدة…"),
  A("sorry","spin","🥺","تعتذر","","اعتذر نعتذر اعتذرت اعتذرنا اعتذار تاسفت اتاسف اسف اسفين سامحني سامحوني سامحونا","apologize apologise apologized sorry","آسف!|سامحوني!"),
  A("hug","attach","🤗","تحضن","","حضن+ ضم+ عانق+ ابوس نبوس بست بسنا بوسه","hug hugged kiss cuddle","يا قلبي!|موواه!"),
  A("calm","spin","😌","تهدّي","","اهدي نهدي هديت هدينا طمن+ اواسي نواسي واسيت واسينا طبطب+ اراضي نراضي راضيت راضينا","calm comfort soothe console","هدّ أعصابك!|كل شي تمام!"),
  A("bite","launch","🦷","تعض","عض","عضيت عضينا عضه","bite","كرششش!|عضّة!"),
  A("write","spin","✍️","تكتب","","كتب+ رسم+ رسمه طبع+ سجلت سجلنا","write wrote draw drew","خربش خربش!|مكتوب!"),
  A("sew","attach","🧵","تخيّط","","اخيط نخيط خيطت خيطنا خياطه رقع+ ترقيع","sew sewed stitch","غرزة غرزة!|خيّطناها!"),
  A("swap","attach","🔄","تبدّل","","ابدل نبدل بدلت بدلنا تبديل اغير نغير غيرت غيرنا تغيير استبدل نستبدل استبدلت استبدلنا","swap change replace","جديد لنج!|تم التبديل!"),
  A("connect","attach","🔋","توصّل","","شبك+ تشبيك شحن+ اوصل نوصل توصيل","connect charge","زززت!|اتوصّل!"),
  A("build","attach","🧱","تبني","","نبني بنيت بنينا شيد+","build built","طق طق!|ابنيها!"),
  A("move","pull","🚚","تنقل","","انقل ننقل نقلت نقلنا حمل+ اودي نودي وديت ودينا","move relocate transport","وسّعوا!|طريق طريق!"),
  A("tidy","spin","✨","ترتّب","","ارتب نرتب رتبت رتبنا ترتيب انظم ننظم نظمت نظمنا نلم الم المم لميت لمينا الملم لملمت لملمنا","tidy organize organise arrange","مرتّب!|يلمع!"),
  A("burn","spray","🔥","تحرق","","حرق+ احرقت احرقنا","burn burnt","ولعت!|فوووش!"),
  A("blast","launch","💣","تفجّر","","افجر نفجر فجرت فجرنا تفجير نسف+","explode blast detonate bomb","بوووم!|طرررااخ!"),
  A("smell","jump","👃","تشم","","شم+ شمه","smell sniff","شم شم!|وش هالريحة؟!"),
  A("touch","attach","👆","تلمس","","لمس+ لمسه تحسست تلمست قرص+ نكز+ نغز+","touch poke","بوب!|لمسة!"),
  A("check","spin","📋","تشيّك","","شيك+ تشييك فحص+ اكشف نكشف كشفت كشفنا تفقد+ اتفقد اقيس نقيس قست قسنا","check inspect examine measure","همممم…|كله تمام؟"),
  A("stop","spin","🛑","توقّف","","اوقف نوقف وقفت وقفنا اوقفت منع+","stop halt prevent","قف!|ستووووب!"),
  A("whistle","spin","😗","تصفّر","","نصفر صفرت صفرنا تصفير","whistle","فيييت!|فووويت!"),
  A("fly","jump","🪽","تطير","","اطير نطير طرت طرنا احلق نحلق حلقت حلقنا","fly flew hover","وييييي!|أنا أطير!"),
  A("swim","jump","🏊","تسبح","","سبح+ سباحه غطس+ اغوص نغوص غصت غصنا","swim swam dive","بلبلبل!|شلّب شلّب!"),
  A("crawl","jump","🐛","تزحف","","زحف+ تسلل+ اتسلل انبطح ننبطح انبطحت انبطحنا تسحبت","crawl sneak creep","بهدوووء…|زحف زحف!"),
  A("breathe","jump","🧘","تتنفّس","","اتنفس نتنفس تنفست تنفسنا استرخي نسترخي استرخيت استرخينا اتامل تاملت","breathe relax meditate","هووووف…|شهيييق…"),
  A("pay","spin","💵","تدفع الحساب","","حاسب+ اسدد نسدد سددت سددنا رشوه","pay paid bribe","كاش!|الحساب عليّ!"),
  A("sell","spin","💰","تبيع","","ابيع نبيع بعت بعنا","sell sold","مبيوع!|صفقة!"),
  A("laugh","jump","😂","تضحك","","ضحك+ نكت+ استهبلت","laugh giggle joke","هههههه!"),
  A("cry","jump","😭","تبكي","","ابكي نبكي بكيت بكينا","cry cried weep sob","اهئ اهئ!|يا حسافة!"),
  A("clap","jump","👏","تصفّق","","صفق+ تصفيق","clap applaud","كفو كفو!"),
  A("cheer","jump","🎉","تحتفل","","احتفل نحتفل احتفلت احتفلنا احتفال فرحت فرحنا شجع+ انبسطت انبسطنا زغرطت","cheer celebrate","يا سلام!|كفو!"),
  A("angry","jump","😡","تعصّب","","عصب+ زعل+ هاوش+ هدد+ خاصم+ تهاوشت","argue threaten","يا خي!|خلاص!"),
  A("wave","jump","👋","تلوّح","","لوحت لوحنا نلوح تلويح","wave waving","ياااهووو!|شوفوني!"),
  A("look","spin","👀","تطالع","","اشوف نشوف شفت شفنا طالع+ ناظر+ راقب+ اتفرج نتفرج تفرجت تفرجنا","look watch stare","همم؟|أشوفك!"),
  A("chase","jump","🐾","تلحق","","نلحق لحقت لحقنا طارد+ لاحق+","chase follow","تعال هنا!|امسكوه!"),
  A("help","attach","🤝","تساعد","","ساعد+ عاون+ افزع نفزع فزعت فزعنا انقذ ننقذ انقذت انقذنا مساعده","help rescue assist","فزعة!|معك معك!"),
  A("fall","jump","🤕","تطيح","","اطيح طحت طحنا تزحلقت تزحلقنا انزلقت انزلقنا تعثرت","fall fell slip","طاااح!|آخ!"),
  A("heal","attach","💊","تعالج","","عالج+ اداوي نداوي داويت داوينا ضمد+ اسعف نسعف اسعفت اسعفنا","heal treat cure","سلامات!|ما تشوف شر!"),
  A("tickle","attach","🪶","تدغدغ","","دغدغ+ كركر+","tickle","غرغر غرغر!|هههاااي!"),
  A("wake","spin","⏰","تصحّي","","اصحي نصحي صحيت صحينا ايقظ+ ايقظت ايقظنا قومت قومنا نبهت نبهنا","wake woke awaken","قومواا!|اصحواااا!"),
  A("panic","jump","😨","تخاف","","اخاف خفت خفنا ارتبكت ارتعبت انفجعت","panic panicked","يمّه!|بسم الله!"),
  /* the third wave: what can be done to a thing that nobody can do outside of this game (cine3d-rig.js acts them out) */
  A("grow","launch","🐘","تكبّر","كبر ضخم عملق","","grow grew enlarge embiggen supersize","كبررر!|ضخممم!"),
  A("shrink","launch","🤏","تصغّر","صغر قزم","","shrink shrank shrunk minimize","صغررر!|نتفة!"),
  A("squash","launch","🥞","تفعّص","فعص هرس","اسطح نسطح سطحت سطحنا","squash squish flatten crush","بطططط!|فعععص!"),
  A("stretch","pull","📏","تمدّد","مط مدد","اطول نطول طولت طولنا امد نمد مديت مدينا امط نمط مطيت مطينا","stretch lengthen","مطططط!|طوييييل!"),
  A("flip","spin","🙃","تقلب","شقلب","اقلب نقلب يقلب تقلب قلبت قلبنا يقلبون انقلب ننقلب","flip overturn capsize","انقلللب!|فوق تحت!"),
  A("split","launch","🪓","تقسم","شطر شق","اقسم نقسم قسمت قسمنا","split halve","شقققق!|نصين!"),
  A("freeze","spray","🧊","تجمّد","جمد","تجميد","freeze froze frozen","برررد!|تجمّدت!"),
  A("melt","spray","🫠","تذوّب","ذوب صهر","","melt melted","ذاااب!|يسيح!"),
  A("vanish","spin","🫥","تخفي","","اختفي نختفي يختفي تختفي اختفيت اختفينا اخفي نخفي يخفي تخفي اخفيت اخفينا اخفاء اختفاء","vanish disappear","اختفى!|بفففف!"),
  A("become","spin","🪄","تحوّل","","احول نحول يحول حولت حولنا يحولون اتحول نتحول يتحول تتحول تحولت تحولنا تحويل امسخ مسخت مسخنا","transform convert","أبرا كدابرا!|تشكّل!"),
  A("copy","spin","📑","تنسخ","نسخ استنسخ كرر ضاعف","","copy clone duplicate","نسخ… لصق!|واحد ثاني!"),
  A("sink","pull","⚓","تغرّق","غرق","","sink sank drown submerge","بلللوب!|غرررق!"),
  A("enter","jump","🚪","تدخل فيه","","انزل ننزل نزلت نزلنا انحشر ننحشر انحشرت انحشرنا اسكن نسكن سكنت سكنا","enter","داخل!|هوووب!"),
  /* the fourth wave: each of them is a score of its own in cine3d-improv.js */
  A("massage","attach","💆","تمسّج","","دلك+ مسج+ مساج تدليك","massage","آآآه… يمين شوي!|ارتخِ!"),
  A("iron","attach","♨️","تكوي","","اكوي نكوي كويت كوينا كويته كويتها","iron ironing","تشششش!|ولا كسرة!"),
  A("comb","attach","💇","تمشّط","","مشط+","comb brush","تسريحة ملوك!|مشّط مشّط!"),
  A("shave","spin","🪒","تحلق له","","حلاقه","shave shaving","نعيماً!|زززز!"),
  A("peel","pull","🍌","تقشّر","","قشر+ تقشير","peel","قشّر قشّر!"),
  A("knead","attach","🥖","تعجن","","عجنته عجنتها","knead","عجّن عجّن!|هب!"),
  A("measure","attach","📐","تقيس","","قايست","measure","متر وشبرين!|مضبوط بالملّي!"),
  A("weigh","attach","⚖️","توزن","","اوزن نوزن وزنت وزنته وزنتها","weigh","ثلاثة كيلو ونص!|متساوي!"),
  A("stamp","launch","🔖","تختم","","ختم+ بصم+","stamp","دُم! معتمد!|ختمنا!"),
  A("karate","launch","🥋","تسوّي كاراتيه","","كاراتيه كراتيه تايكوندو تكواندو جودو كونغفو","karate","هااايّاااه!|كيااا!"),
  A("somersault","jump","🤸","تتشقلب","","تشقلبت تشقلبنا اتشقلب نتشقلب جمباز","somersault cartwheel backflip","هوووبلا!|هبطت سليم!"),
  A("hypno","spin","🌀","تنوّمه مغناطيسياً","","مغناطيسيا","hypnotize hypnotise hypnotized","طالع يدي…|نعسااان…"),
  A("bargain","jump","🤝","تفاصل","","فاصل+ ساوم+ كاسر+ فاوض+ مفاصله","haggle bargain negotiate","آخر كلام!|بنص القيمة!"),
  A("threaten","jump","☝️","تهدّد","","انذر+","threaten warn","آخر تحذير!|ترى أزعل!"),
  A("scold","jump","😤","توبّخ","","عاتب+ لمته لمتها","scold","عيب عليك!|كم مرة قلت؟!"),
  A("handshake","attach","🤝","تصافح","","صافح+ تصافحنا مصافحه","handshake","حيّاك الله!|اتفقنا!"),
  A("kiss","attach","💋","تبوس","","بوسه","kiss","مواااه!|بوسة!"),
  A("highfive","jump","🙌","تعطي كفّك","","كفك هايفايف فايف","highfive","طراااخ!|كفّك!"),
  A("wrestle","launch","🤼","تصارع","","صارع+ تصارعت تصارعنا مصارعه","wrestle","تثبيت!|واحد… اثنين…"),
  A("boxing","launch","🥊","تلاكم","","لاكم+ بكس+ ملاكمه","punch box jab","بوم بوم!|بكس يمين!"),
  A("juggle","launch","🤹","تلعب خفّة","","خفه","juggle","هوب هوب هوب!|ولا وحدة طاحت!"),
  A("balance","jump","⚖️","تتوازن","","توازنت توازنا اتوازن نتوازن توازن","balance","لا أطيييح…|ثااابت!"),
  A("workout","jump","💪","تتمرّن","","تمرنت تمرنا اتمرن نتمرن تمارين سكوات تمرين","exercise workout","واحد… اثنين…|باقي عدّة!"),
  A("yoga","jump","🧘","تسوّي يوغا","","يوغا يوجا","yoga meditate","أوووم…|سلام داخلي!"),
  A("sneeze","jump","🤧","تعطس","","عطس+ عطسه","sneeze","هااا… تشوووو!|يرحمكم الله!"),
  A("yawn","jump","🥱","تتثاوب","","تثاوبت تثاوبنا اتثاوب نتثاوب","yawn","هااااه…"),
  A("cough","jump","😷","تكحّ","","اكح نكح كحيت كحينا كحه سعلت","cough","كح كح!|احم احم!"),
  A("snap","jump","🫰","تطقطق أصابعك","","طقطق+","snap","طق!|طق طق!"),
  A("count","jump","🔢","تعدّ","","عديتها عديتهم عديته احسب نحسب حسبتها احصي","count calculate","واحد… اثنين… ثلاثة!"),
  A("think","jump","🤔","تفكّر","","فكر+ خطط+ ركزت اركز تفكير","think plan","اممم…|لقيتها!"),
  A("code","spin","💻","تهكّر","","هكر+ برمج+ اخترق+ تهكير برمجه","hack code program","تك تك تك!|دخلت النظام!"),
  A("salute","jump","🫡","تأدّي التحية","","تحيه","salute","حاضر سيدي!"),
  A("bowdown","jump","🙇","تنحني","","انحنيت انحنينا انحني ننحني","bow","تفضّلوا يا سادة!"),
  A("skate","jump","⛸️","تتزلّج","","تزلجت تزلجنا اتزلج نتزلج تزلج","skate ski","وووييي!|سلاسة!"),
  A("disguise","jump","🥸","تتنكّر","","تنكرت تنكرنا اتنكر نتنكر","disguise","ما أحد عرفني!|مين أنا؟"),
  A("imitate","jump","🦜","تقلّد","","قلد+ تظاهرت تظاهرنا اتظاهر نتظاهر","imitate mimic pretend","نفسه بالضبط!|شوفوا مين أنا!"),
  A("incense","spray","🪔","تبخّر","","بخورته","cense","يا طيب العود!|بخّرناه!"),
  A("perfume","spray","🌸","تعطّر","","عطور","perfume","فششش! يا طيبها!"),
  A("strum","jump","🎸","تعزف","","دندن+","strum","دندن دندن!|دررررن!"),
  A("rap","jump","🎤","تغنّي راب","","راب بيتبوكس فريستايل","rap beatbox","يو! يو!|بوم تشك بوم!"),
  A("rub","attach","✋","تفرك","","فرك+ دعك+ احك نحك","rub scratch","فرك فرك!|دعك!"),
  A("polish","spray","✨","تلمّع","","تلميع","polish","يلمع لمعان!|تشوف وجهك فيها!"),
  A("plant","attach","🌱","تزرع","","زرع+ غرس+ بذر+ زراعه","plant","اكبري يا حلوة!|زرعناها!"),
  A("milk","attach","🥛","تحلب","","حلب+","milk","تششش… تششش!"),
  A("paddle","pull","🚣","تجدّف","","جدف+ تجديف","paddle row","هيلا هوب!|جدّف!"),
  A("inject","attach","💉","تحقن","","حقن+","inject vaccinate","تكّة وتروح!|آي!"),
  A("cpr","attach","🫀","تنعش","","انعش+ انعاش","revive resuscitate cpr","واحد اثنين ثلاثة!|تنفّس!"),
  A("show","jump","📷","توري","","وريت وريته وريتها وريتهم وريتكم ورينا وريناه وريناهم اوري اوريه اوريها اوريهم نوري نوريه نوريهم توريه توريهم يوري يوريه يوريهم توري اعرض عرضت عرضنا نعرض","show showed","شوف شوف!|هذا هو!"),
  A("lecture","jump","👨‍🏫","تشرح","","حاضرت حاضرنا شرح+ فهمته فهمتها فهمتهم علمته علمتها علمتهم اعلمه اعلمها اعلمهم درسته درستهم","explain teach","يعني يا جماعة…|فهمتوا؟"),
  A("speech","jump","📢","تخطب فيهم","","خطاب خطبه","lecture preach","يا جماعة الخير!|والسلام عليكم!"),
  A("praise","jump","🥰","تمدح","","مدح+ جامل+ تغزلت تغزلنا اتغزل نتغزل","compliment praise flatter","ما شاء الله عليك!|أنت أفضل واحد!"),
  A("wink","jump","😉","تغمز","","غمز+ غمزه","wink","تِك!|فاهمني؟"),
  A("rps","jump","✊","تلعب حجرة ورقة","","حجره","rockpaperscissors","حجرة… ورقة… مقص!|فزت!"),
  A("spit","launch","💦","تتفل","","تفل+ بصق+","spit","تفووو!"),
  A("season","spray","🧂","تملّح","","ملح+ تبل+ بهر+","season salt","رشّة ملح!|يا سلام على النكهة!"),
  A("decorate","attach","🎀","تزيّن","","زين+ زخرف+ تزيين","decorate","يا جمالها!|لمسة أخيرة!"),
  A("pluck","pull","🪶","تنتف","","نتف+ قطف+","pluck pick","نتفة!|طقّت!"),
  A("grind","spin","⚙️","تطحن","","طحن+","grind","طررررر!|صارت بودرة!"),
  A("flex","jump","💪","تستعرض","","استعرض+ عضلاتي","flex","شوف العضلات!|حديييد!"),
  A("beg","jump","🥺","تترجّى","","ترجيت ترجينا اترجي نترجي توسلت توسلنا اتوسل نتوسل ترجيته ترجيتها ترجيتهم","beg plead","تكفى تكفى!|طلبتك!"),
  A("whisper","attach","🤫","تهمس","","همس+ وشوش+","whisper","بس بس بس…|سرّ بيننا!"),
  A("shrug","jump","🤷","تطنّش","","طنش+ تجاهل+ سفهته سفهتها سفهتهم طنشته","ignore shrug","عادي…|ما شفت شي!"),
  A("poke","attach","👉","تنكز","","نغز+","poke prod nudge","نكزة!|هيه!"),
  A("lick","attach","👅","تلحس","","لحس+","lick","سلللرب!|امممم!"),
  A("propose","jump","💍","تخطب","","خطب+ تزوجت تزوجنا اتزوج نتزوج","propose marry","تتزوّجيني؟|وافقت؟!"),
  A("lasso","launch","🤠","ترمي الأنشوطة","","انشوطه","lasso","يييهاااا!|صدناه!"),
  A("sculpt","attach","🗿","تنحت","","نحت+","sculpt carve","لمسة فنان!|تحفة!"),
  A("spinme","spin","💫","تدور حول نفسك","","","","ووووش!|دايخ…")];
 /* how the HERO acts each action out in 3D (m): proj = the item flies (throw/shoot/roll), kick = he kicks it, melee = he walks up and
    works on the problem with the item in his hand, place = he presses the item onto it, drag = he pushes/lifts it, body = his own body
    does it (dance, jump, pray, shout…), stream = a jet from the item, orbit = the item whirls. p: his pose while doing it. */
 const HOW={wake:["body","shout"],throw:["proj"],shoot:["proj","point"],roll:["proj","put"],kick:["kick","kick"],hit:["melee","hit"],smash:["melee","hit"],hammer:["melee","hammer"],repair:["melee","hammer"],
  cut:["melee","cut"],mix:["melee","stir"],shake:["melee","shake"],heat:["melee","give"],dry:["melee","wipe"],wash:["melee","wipe"],squeeze:["melee","squeeze"],switch:["melee","press"],unplug:["melee","press"],
  dig:["melee","dig"],sweep:["melee","sweep"],tape:["place","reach"],tie:["place","tie"],cover:["place","put"],plug:["place","push"],insert:["place","push"],hang:["place","lift"],hold:["place","push"],
  wrap:["place","tie"],close:["place","push"],bury:["place","dig"],put:["place","put"],give:["place","give"],pull:["drag","pull"],push:["drag","push"],lift:["drag","lift"],remove:["drag","pull"],open:["drag","pull"],
  jump:["body","hop"],run:["body","run"],climb:["body","climb"],dance:["body","dance"],hide:["body","hide"],scare:["body","scare"],call:["body","phone"],shout:["body","shout"],sing:["body","sing"],pray:["body","pray"],
  spray:["stream","spray"],pour:["stream","pour"],extinguish:["stream","spray"],cool:["stream","spray"],blow:["stream","shout"],suck:["stream","spray"],paint:["stream","spray"],fill:["stream","pour"],spin:["orbit","spin"],
  eat:["body","eat"],drink:["body","eat"],play:["body","press"],use:["melee","give"],wear:["body","put"],read:["body","phone"],film:["body","film"],distract:["body","wave"],sit:["body","sit"],sleep:["body","sleep"],cook:["melee","stir"],rise:["body","climb"],
  ride:["body","climb"],trip:["body","run"],fetch:["body","run"],take:["drag","pull"],seek:["body","wave"],wait:["body","phone"],expel:["body","point"],say:["body","point"],sorry:["body","pray"],hug:["melee","give"],calm:["melee","give"],
  bite:["melee","give"],write:["body","phone"],sew:["place","tie"],swap:["place","push"],connect:["place","push"],build:["melee","hammer"],move:["drag","push"],tidy:["melee","wipe"],burn:["melee","give"],blast:["body","shout"],smell:["melee","give"],
  wave:["body","wave"],touch:["melee","press"],check:["melee","give"],stop:["body","point"],whistle:["body","sing"],fly:["body","climb"],swim:["body","dance"],crawl:["body","hide"],breathe:["body","pray"],pay:["place","give"],sell:["place","give"],laugh:["body","dance"],
  cry:["body","hide"],clap:["body","dance"],cheer:["body","dance"],angry:["body","shout"],look:["body","point"],chase:["body","run"],help:["drag","push"],fall:["body","sleep"],heal:["melee","give"],panic:["body","scare"],tickle:["melee","shake"],
  grow:["stream","spray"],shrink:["stream","spray"],squash:["melee","hammer"],stretch:["drag","pull"],flip:["drag","lift"],split:["melee","hammer"],freeze:["stream","spray"],melt:["stream","spray"],vanish:["stream","spray"],become:["stream","spray"],
  copy:["stream","spray"],sink:["melee","dig"],enter:["body","hop"]};
 // (the fourth wave: at the thing with his hands, or he alone)
 "massage iron comb shave peel knead measure stamp kiss handshake wrestle rub polish plant milk inject cpr decorate pluck grind poke lick sculpt whisper".split(" ").forEach(k=>{HOW[k]=["melee","press"]});
 "weigh karate somersault hypno bargain threaten scold highfive boxing juggle balance workout yoga sneeze yawn cough snap count think code salute bowdown skate disguise imitate strum rap paddle lecture speech praise wink rps spit flex beg shrug propose lasso spinme".split(" ").forEach(k=>{HOW[k]=["body","dance"]});
 HOW.incense=HOW.perfume=HOW.season=["stream","spray"];HOW.show=["melee","give"];
 ACTS.forEach(a=>{const h=HOW[a.k]||["proj"];a.m=h[0];a.pose=h[1]||null});
 const byK={},FORM=new Map(),EN=new Map();ACTS.forEach(a=>{byK[a.k]=a;const put=f=>{f=norm(f);if(f.length>=2&&!FORM.has(f))FORM.set(f,a)};
  a.p.forEach(s=>{s=norm(s);put(s);["ا","ي","ت"].concat(/^(قط|طق)$/.test(s)?[]:["ن"]).forEach(q=>put(q+s));if(/..ي$/.test(s)){const b=s.slice(0,-1);[b+"و","ي"+b+"ون","ي"+b+"و"].forEach(put)}   // (نحط، نجر; رموها، يرمونها. «نقط، نطق» are words of their own)
   put(s+"ت");put(s+"ي");if(s.length>2)put("ا"+s+"ي")});a.x.forEach(f=>{put(f);f=norm(f);if(/^[\u0621-\u064a]{2,}ت$/.test(f))put(f.slice(0,-1)+"نا")});a.en.forEach(w=>EN.set(w,a))});   // (شلت، شلنا)
 /* what people here really say for them. A word that is there already keeps what it means */
 Object.entries({throw:"نطل+ قذف+ زتيت",roll:"دربي+ دحدر+ دعبل+",write:"شخبط+ خربش+",smash:"طرقع+ نتشت",climb:"شعبط+ تشعبطت",eat:"قزقز+ مضغ+",split:"فصفص+",decorate:"دندش+ كشخ+",run:"برطع+ سابق+ تسابقنا فحط+",tie:"كلبش+ خنق+",
  insert:"كربس+ حشر+ نقع+",rub:"خمش+ خرمش+",pull:"جرجر+ سحسح+ زعطت",push:"زحلف+",take:"لقف+ كمش+",tape:"دبق+ صمغ+ غريته غريتها",tidy:"صفف+",open:"فكك+",mix:"خفق+",cook:"حمس+",cut:"شقق+ مزع+ فتق+",hit:"نطح+",repair:"سمكر+ برغي+ لحم+",hammer:"مسمر+",
  wash:"جلي+",spray:"بلل+",call:"رسل+ واتسبت",say:"غرد+ وعدته وعدتهم وعدتها حلف+ كذب+ تحدي+",laugh:"مزح+",give:"تبرع+ تصدق+ سلفته سلفتهم كرم+",fetch:"استاجر+ استاجرت استاجرنا اجرت",calm:"سامح+ سكت+ نومته نومتها نومتهم",sleep:"شخر+ حلم+",
  check:"دقق+ راجع+ تاكدت تاكدنا اتاكد نتاكد تحققت تحققنا",
  remove:"فصخ+ شلح+",dance:"تمايلت تمايلنا اتمايل",cheer:"فزت فزنا احتفلت احتفلنا",somersault:"تدحرجت تدحرجنا اتدحرج",bargain:"راهن+",look:"تجسس+ تجسست تجسسنا تنصتت",sit:"تربعت تربعنا",spinme:"درت درنا",count:"حسبت حسبنا",imitate:"مثلت مثلنا",pay:"رشيته رشيتهم"})
  .forEach(([k,l])=>l.split(" ").flatMap(PLUS).forEach(f=>{f=norm(f);if(!FORM.has(f))FORM.set(f,byK[k])}));
 const enStem=w=>[w,w.replace(/(?:ing|ed|es|s)$/,""),w.replace(/(?:ing|ed)$/,"e"),w.replace(/(.)\1(?:ing|ed)$/,"$1")];
 const LONG=[...FORM.keys()].filter(f=>f.length>=6);   // one typo of slack only for long words: «عليها» is not «علقها»
 // little words that look like a verb once peeled (عليها -> علي, لين, بعد…): never an action
 const STOPV=new Set(["علي","عليه","عليها","عليهم","فيه","فيها","منه","منها","معه","معها","عنه","عنها","لين","بعد","بعدين","عشان","هذا","هذي","كذا","كل","كله","كلها","شوي","زين","طيب","بس","يعني","مره","ثم","اذا","لو","وش","ليش","هنا","هناك","حيل","مافي","يوم","الحين","الى","الي","اللي","عصري","عصريه","فزعه","فزعتك","فزعتي","بكبره","بكبرها","بكبرهم","كبيره","صغيره","نصين","نصفين","قسمين"].map(norm));
 const FOOD=["سندويتش","سندويش","ساندويتش","برجر","همبرجر","شاورما","بيتزا","كبسه","رز","عيش","تمر","تمره","تمور","خبز","بيض","بيضه","عسل","موز","موزه","تفاح","تفاحه","برتقال","كيك","كيكه","بسكويت",
  "شوكولاته","شوكولا","حلاوه","حلا","لقمه","اكل","وجبه","عشا","غدا","فطور","سمك","سمكه","دجاج","لحم","بصل","بصله","فول","جبن","لبنه","كريمه","حلوى","حلويات","مكسرات","فصفص","شيبس","بطاطس","سلطه","تميس","صامولي","كعك","علكه","صبار"].map(norm);
 const DRINK=["شاي","شاهي","كرك","قهوه","عصير","حليب","نسكافيه","كابتشينو","لبن","سحلب","زنجبيل"].map(norm);
 /* words that mean two things: the ones beside them decide.
    «ركبت الجمل» rides it, «ركبت الكفر» fits it · «دورت على المفتاح» searches, «دورت العجلة» turns it · «دفعت الحساب» pays, «دفعت السيارة» pushes ·
    «طلعت من البيت» leaves, «طلعت الغرض» takes it out · «حلقت شعره» shaves, «حلقت فوق» flies · «سويت كبسة» cooks · «وصلت السلك» connects it */
 const RIDES=new Set("بالون بالونه غيمه سحابه بساط طائر طاير ببغاء ناقه سياره موتر ونيت جيب جمس شاص لاندكروزر باترول هايلوكس كامري باص حافله تاكسي تكسي اوبر كريم ليموزين دباب دبابه دراجه سيكل سكوتر قطار مترو طياره طايره هليكوبتر هيلوكوبتر مروحيه صاروخ منطاد درون سفينه قارب مركبه شاحنه تريله وايت اسعاف ونش سطحه شيول رافعه كرين حصان خيل فرس جمل ناقه بعير هجن حمار ثور بقره تيس خروف كلب اسد نعامه فيل زرافه بساط زلاجه عربيه عربه car taxi cab bus bike bicycle motorbike motorcycle truck pickup jeep suv helicopter plane rocket ufo balloon horse camel donkey cow bull goat sheep dog lion train boat scooter".split(" ").map(norm)),
  PARTS=new Set("كفر كفرات اطار اطارات عجل عجله عجلات لمبه لمبات بطاريه باب زجاجه زجاج مرايه مكيف قطعه قطع سلك كيبل حنفيه ماسوره انبوب انابيب محرك مكينه موتور سستم برنامج رف رفوف ستاره ستاير جرس قفل مسمار لوحه مروحه تيب شاشه كاميرا سماعه".split(" ").map(norm)),
  WIRE=/^(?:ال)?(?:سلك|اسلاك|كيبل|كيابل|فيش|كهرب|كهربا|كهرباء|شاحن|بطاري|بطاريه|خرطوم|هوز|انبوب|ليات|نت|واي|شبكه|انترنت|تيار|حبل|بلك|افياش)/,
  CASH=/^(?:ال|ب|بال|لل)?(?:حساب|فلوس|فاتوره|مبلغ|ريال|ريالات|غرامه|مخالفه|كاش|مصاري|قيمه|ثمن|رسوم|دراهم|رشوه|مليون|الف|الفين|ميه|دولار|[0-9]+)/,
  OUT=/^(?:برا|بره|خارج|للشارع|للسوق|للبيت|الشارع|ادور|اجيب|من)$/,PLACE=/^(?:ال|لل)?(?:سياره|بيت|مكتب|مجلس|باب|غرفه|مول|خيمه|مطبخ|شباك|نافذه|مكان|محل|مدرسه|دوام|قاعه|ورشه|مزرعه|حديقه|هنا|موقف|باركنق)$/,HAIR=/^(?:ال)?(?:شعر|ذقن|لحيه|راس|شنب|شنبه|شوشه)/;
 const isRide=w=>{for(const v of peel(w))if(RIDES.has(v)||/ت.?$|تي$/.test(v)&&RIDES.has(v.replace(/ت(?:ي|ه|ها|نا|هم|ك)?$/,"ه")))return true;return false},isPart=w=>{for(const v of peel(w))if(PARTS.has(v))return true;return false},
  bare=w=>w.replace(/^[وف](?=...)/,"").replace(/^(?:راح|ب(?=[اين])|س(?=[اين]))/,"");
 const RELS=/^(?:علي|في|فوق|تحت|جنب|ورا|قدام|داخل)$/;
 const BRING=/^[وف]?ب?(?:جبت|جبنا|[اني]?جيب|احضرت|احضرنا|[اني]?حضر|اشتريت|اشترينا|[اني]?شتري|شريت|شرينا|لقيت|لقينا|استعرت|استعرنا|تسلفت)$/;
 function sense(k,w,i,L){const n=j=>L[i+j]?L[i+j].w:"",x=bare(w);
  // «عبيته هوا» is blowing it up, not pouring something in; «شديت البراغي» is a job for a spanner, not for pulling
  if(k==="fill"&&[1,2,3,4].some(j=>/^(?:ب|بال|ال)?(?:هوا|هواء|air)$/.test(n(j))))return"blow";
  // «نفض الهواء بمروحة اليد», «شتت الدخان بالمروحة», «هزيت المروحة»: with a fan (or done to the air itself) it is fanning
  if(/^(?:shake|spin|move|push|expel|distract|remove|wave|sweep|wash)$/.test(k)){const Q=[1,2,3,4,5].map(n),e=Q.findIndex(q=>/^و..+(?:ت|نا)$|^(?:ثم|بعدين)$/.test(q)),R=e<0?Q:Q.slice(0,e),air=R.some(q=>/^(?:ال|لل|ب|بال)?(?:هوا|هواء|air)$/.test(q)),smk=R.some(q=>/^(?:ال|لل)?(?:دخان|دخاخين|ريحه|غبار|بخور|حر|حراره|smoke|dust)$/.test(q)),fan=R.some(q=>/^(?:ال|ب|بال)?مروح(?:ه|تي|ة)$/.test(q)||q==="fan");
   if(fan&&(air||smk)||air&&/^(?:shake|spin|move|push)$/.test(k)||k==="shake"&&fan)return"blow"}
  if(/^(?:pull|open|lift|tie|remove)$/.test(k)&&[1,2].some(j=>/^(?:ال|لل)?(?:براغي|برغي|صواميل|صاموله|مسامير|bolts?|screws?|nuts?)$/.test(n(j))))return"repair";
  // «ركبت بالون على السيارة»: it goes onto something else, he does not get on it
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب/.test(x)&&n(1)&&!RELS.test(n(1))&&RELS.test(n(2))&&n(3)&&!/^(?:ظهر|انا)/.test(n(3))&&!/^ال/.test(n(1)))return"put";
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب(?:ت|نا)?$/.test(x)&&/^(?:ال)?(?:نخله|شجره|جبل|سطح|عمود|سور|جدار|صخره|كثيب|تل|طعس|برج|سلم|درج)$/.test(n(1)))return"climb";
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب/.test(x)){const rode=()=>{for(let j=i-1;j>=0;j--){if(isPart(L[j].w))return false;if(isRide(L[j].w))return true}return false};
   if(/^[ايتن]?ركب(?:ت|نا|ناه?|وا?)?(?:ها|ه|هم)$/.test(x))return rode()?"ride":"repair";
   for(let j=1;j<4&&n(j);j++){const q=n(j);if(/^(?:علي|في|مع|فوق|ظهر|ب|انا|احنا|علي ظهر)$/.test(q))continue;if(/^(?:علي|في|مع|فوق|ل)(?:ه|ها|هم)$/.test(q))return rode()?"ride":"repair";
    if(isPart(q))return"repair";if(isRide(q)||/^ظهر/.test(n(j-1))||typeof WHO!=="undefined"&&(WHO.info((WHO.noun(L,i+j,true)||{}).c)||{}).m==="odd")return"ride";if(j>1&&/^(?:علي|فوق)$/.test(n(j-1)))return"climb";if(/^و/.test(q)&&j===1)return rode()||/^و(?:رح|مشي|هرب|انطلق|طل?ع|سق)/.test(q)?"ride":"repair";return"repair"}
   return rode()?"ride":"repair"}
  // «لفيت السيارة بالبلاستيك» wraps it, «وقفت على الطاولة» gets up on it, «وصدت الجوال» catches it, «ركبت النخلة» climbs it
  if(k==="spin"&&/^[ايتن]?لف/.test(x))for(let j=1;j<4&&n(j);j++){if(/^(?:ب(?:ال)?|في )(?:بلاستيك|نايلون|قصدير|شاش|قماش|بطاني|ورق|شماغ|غتر|لحاف|سجاد|فوط|منشف|كيس|مناديل|كلينكس|جاكيت|فرو)/.test(n(j)))return"cover";if(/^ب(?:ال)?(?:حبل|حبال|سلك|شريط|لزق|تيب|سلسل)/.test(n(j)))return"wrap"}
  if(k==="stop"&&/^[ايتن]?وقف(?:ت|نا)?$/.test(x)&&/^(?:فوق|علي)$/.test(n(1))&&n(2)&&!/^(?:ال)?(?:راس|رجل|حيل|طابور|جنب|يد|اعصاب|بعد|حق|اشاره|باب|طرف|خط)/.test(n(2)))return"climb";
  if(k==="close"&&/^وصد(?:ت|نا)$/.test(w))return"take";
  // «نلقى العدة بالكشاف»: found, not thrown («ألقي الكرة على الكلب» is thrown)
  if(k==="throw"&&/^[وف]?(?:نلقي|القي|تلقي|يلقي|لقينا|نلقاه|نلقاها|القاه|القاها)$/.test(w)&&!/^(?:علي|في|عليه|عليها|بعيد|ل[^ا].*)$/.test(n(1))&&!/^(?:علي|عليه|عليها|بعيد|برا|تحت|فوق)$/.test(n(2)))return"seek";
  // «soak up the paint», «clean the paint off»: the paint is what is wiped, nobody paints
  if(/^(?:paint|burn|cut|milk|smell|weigh)$/.test(w)&&/^(?:the|this|that|of|his|her|my|a)$/.test(n(-1)))return null;
  // «weigh the table down with the stone», «throw the shmagh over the hole», «hold the bag over the burner», «أعدل طعم القهوة بالسكر»
  if(w==="weigh"&&[1,2,3,4].some(j=>n(j)==="down"))return"put";
  if((k==="throw"||k==="hold")&&/^[a-z]/.test(w))for(let j=2;j<5&&n(j);j++)if(n(j)==="over"&&/^(?:shmagh|towel|blanket|cloth|sheet|bag|shirt|umbrella|tissues?|newspaper|lid|box|pillow|thobe|coat|jacket)$/.test(n(j-1)))return"cover";
  if(k==="repair"&&/^(?:ال)?(?:طعم|طعمه|طعمها|نكهه|مذاق)$/.test(n(1)))return"mix";
  // «فكيت المكيف»: off the wall with it
  if(k==="open"&&/^[وف]?[ايتن]?فك(?:يت|ينا)?$/.test(w)&&/^(?:ال)?(?:مكيف|كفر|كفرات|عجله|شاشه|تلفزيون|ساعه|لوحه|ثريا|ستاره|لمبه|محرك|مروحه)$/.test(n(1)))return"remove";
  // «طلعت الثلاجة فوق السطح»: up there with it
  if(k==="remove"&&/^[اني]?طلع(?:ت|نا)?$/.test(x)&&/^ال/.test(n(1))&&(/^(?:فوق|علي)$/.test(n(2))&&n(3)&&!/طريق|شارع|رصيف|اسفلت|خط|رمل|ارض|حساب/.test(n(3))||/^لل(?:سطح|سقف|جبل)$/.test(n(2))))return"put";
  // «أدوره بالدربيل», «أدور عليها»: he looks for somebody («ألفه» would be turning him)
  if(k==="spin"&&/^[ايتن]دور(?:ه|ها|هم)$/.test(x))return"seek";
  // «أصعد السلم»: up its steps, he does not float · «أحط سكر» is sugar, nothing is shut · «ألم الملابس» gathers them, «ألم الاسنان» is a toothache
  if(k==="rise"&&/^(?:ال|علي|لل|ب)?(?:سلم|درج|جبل|نخله|شجره|عمود|سور|برج|سطح)$/.test(/^(?:علي|فوق)$/.test(n(1))?n(2):n(1)))return"climb";
  if(k==="close"&&x==="سكر"&&(i&&/^[وف]?(?:[اني]?حط|حطيت|حطينا|[اني]?زيد|[اني]?زود|زدت|زودت|[اني]?ضيف|ا?ضفت|[اني]?صب|صبيت|[اني]?رش|رشيت|ملعقه|ملعقتين|شوي|شويه|كيس|قطعه|قطع|حبه|مكعب|مع|بدون|من|عط.*)$/.test(L[i-1].w)||/^و(?:حليب|شاي|هيل|زعفران|ملح|قهوه|ماء|مويه)$/.test(n(1))))return null;
  if(k==="tidy"&&/^(?:ال?م|المم)$/.test(x)&&!(/^(?:ال|كل|اغراض|ملابس)/.test(n(1))&&!/^ال(?:اسنان|ضرس|راس|بطن|ظهر|معده|رجل|يد|جرح|حرق|فراق|شمل)$/.test(n(1))))return null;
  // «أطفيها وأشغلها», «أطفي الطابعة»: a machine is switched off; only what burns is put out
  if(k==="extinguish"&&(/^و?(?:[اني]?شغل|شغلت|[اني]?رجع|رجعت)/.test(n(1))||/^(?:ال|لل)?(?:طابعه|جهاز|كمبيوتر|لابتوب|مكيف|راوتر|مودم|جوال|سماعه|سماعات|مايك|ميكروفون|تلفزيون|شاشه|محرك|سياره|انوار|لمبات|لمبه|نور|ثلاجه|غساله|موتور|كهرب|كهربا|كهرباء)$/.test(n(1)))&&![1,2,3,4].some(j=>/^ب(?:ال)?(?:طفايه|مويه|ماء|رمل|بطانيه|سطل|دلو)/.test(n(j))))return"unplug";
  // «وأرجعها في الشنطة», «رجعت الملابس مكانها»: back in its place with it, he does not go home
  if(k==="trip"&&/^[اني]?رجع(?:ت|نا)?(?:ها|ه|هم)?$/.test(x)&&(/(?:ها|ه|هم)$/.test(x)&&/^(?:في|داخل|فوق|علي|تحت|جنب|لل..+|مكان(?:ها|ه|هم))$/.test(n(1))||/^ال/.test(n(1))&&/^(?:في|داخل|فوق|علي|مكان(?:ها|ه|هم)|لل..+)$/.test(n(2))))return"put";
  // «أوطي الصوت»: only a sound (or a light, a fire) is turned down · «أطلب أكل»: a meal is sent for; whoever else he sends for is WHO's (js/02b-who.js)
  if(k==="unplug"&&/وطي|خفض|قصر/.test(x)&&!/^(?:ال)?(?:صوت.*|سماع.*|نغم.*|مايك|ميكروفون|اضاء.*|نور|نار|حرار.*|مكيف|شعل.*)$/.test(n(1)))return null;
  if(k==="fetch"&&/طلب/.test(x)&&!/^(?:ال|له|لهم|لها)?(?:اكل|عشا|غدا|فطور|بيتزا|برجر|شاورما|كبسه|وجب.*|سندويش.*|ساندويتش.*|كيك.*|قهوه|شاي|كرك|حلا|حلى|حلويات|ورد|توصيل)$/.test(/^(?:له|لهم|لها|لنا|لي|من)$/.test(n(1))?n(2):n(1)))return null;
  // «أطلب أكل», «أجيب أكل»: a meal is ordered, nobody eats yet
  if(k==="eat"&&/^[اي]كل$/.test(x)&&x==="اكل"&&i&&/^[وف]?(?:[اني]?طلب|طلبت|طلبنا|[اني]?جيب|جبت|جبنا|[اني]?شتري|اشتريت|شريت|[اني]?سوي|سويت|[اني]?وصي|وصيت|[اني]?حضر|[اني]?عطي(?:ه|ها|هم)?|عطيت(?:ه|ها|هم)?|[اني]?وزع|وزعت|بعض|شوي|شويه|احلي|احسن)$/.test(L[i-1].w))return null;
  if(k==="spin"&&/^[ايتن]?دور/.test(x)&&/^(?:علي|عن|ورا|وراء|في|تحت|داخل|بين)$/.test(n(1)))return"seek";
  // «دورت الملف بالعدسة» looks for it; «دورت العجلة» turns it (what turns: a wheel, a key, a tap…)
  if(k==="spin"&&/^[ايتن]?دور(?:ت|نا)?$/.test(x)&&/^ال/.test(n(1))&&!/^ال(?:عجل|كفر|دركسون|مقود|كرس|مروح|مسمار|برغي|براغي|طاول|قرص|مفتاح|صنبور|حنفي|محبس|صامول|بكر|كره|كور|اسطوان|غطا|غطاء|مقبض|يد|سيار|باب|كيك|شاش|تلفزيون|لمب|بلف|مكين|محرك|كام)/.test(n(1)))return"seek";
  // «زدت الحليب على الشاي» pours it in; «دفعت بالجوال» pays with it; «طلعت السلم» goes up it
  if(k==="put"&&/^(?:[اني]?زود|زدت|زدنا|زودت|زودنا|ا?ضفت|اضفنا|[اني]ضيف)/.test(x)&&[1,2].some(j=>/^(?:ال)?(?:مويه|ماء|حليب|زيت|شاي|كرك|عصير|قهوه|خل|لبن|صابون|كريمه|عسل|بنزين)$/.test(n(j))))return"pour";
  if(k==="push"&&/^[ايتن]?دفع(?:ت|نا)?$/.test(x)&&/^ب(?:ال)?(?:جوال|بطاق|فيزا|مدى|محفظ|تطبيق|ابل|اونلاين|تحويل|شيك|عربون)/.test(n(1)))return"pay";
  if(k==="remove"&&/^[اني]?طلع(?:ت|نا)?$/.test(x)&&/^ال(?:سلم|درج|جبل|نخله|شجره|عمود|سور|برج)$/.test(n(1))&&!/^(?:من|ب.*)$/.test(n(2)))return"climb";
  if(k==="push"&&/^[ايتن]?دفع/.test(x)&&(CASH.test(n(1))||/^(?:له|لهم|لها|لل.*|كل)$/.test(n(1))&&(!n(2)||CASH.test(n(2)))&&!(/^لل/.test(n(1))&&THING(n(1))&&!somebody(n(1)))))return"pay";
  if(/^(?:remove|trip|climb)$/.test(k)&&/طلع/.test(x)&&/^(?:ال)?(?:شمس|قمر|فجر|صبح|صباح|نهار|نور|ضو|ريحه|روحي|روحه|دخان|موضه|سالفه)$/.test(n(1)))return null;
  if(k==="remove"&&/^[ان]?طلع(?:ت|نا)?$/.test(x)){if(!n(1)||/^و(?:رح|مشي|هرب|انطلق|ركض|جبت|شري|اشتري|نادي|اتصل|كلم)/.test(n(1)))return/^[وف]/.test(w)||!n(1)?"trip":k;if(/^(?:فوق|للسطح|السطح)$/.test(n(1))||/^(?:علي)$/.test(n(1))&&n(2))return"climb";if(OUT.test(n(1))&&(n(1)!=="من"||PLACE.test(n(2))&&!n(3).replace(/^(?:و|ثم|بعدين).*$/,"")))return"trip"}
  if((k==="hit"||k==="hammer")&&/^(?:ال|علي)?(?:طبل|طبله|دف|طار|بيانو|جيتار|عود)$/.test(n(1)==="علي"?n(2):n(1)))return"sing";
  if(k==="pour"&&/كب/.test(x)&&/^(?:بال|في)$|^بال(?:بحر|زباله|شارع|حفره)/.test(n(1)==="في"?"بالبحر":n(1))&&/(?:ها|ه|هم)$/.test(x))return"throw";
  if(k==="fly"&&/حلق/.test(x)&&HAIR.test(n(1)))return"cut";
  // «اكبر» = bigger, «اطول» = longer, unless a thing is named right after it; «اقسم بالله» swears; «حولت له فلوس» pays
  if(/^(grow|shrink|stretch)$/.test(k)&&/^(?:اكبر|اصغر|اضخم|اطول|طولت|طولنا|تطول|كبر|صغر)$/.test(x)&&(/^من(?:ها|ه|هم)?$/.test(n(1))||!/^(?:ال..|نفسي|حجم)|..(?:ها|هم|ه|ي)$/.test(n(1))))return null;
  if(k==="stretch"&&/^(?:يدي|ايدي|يديني|رجلي|لسان.*|بوز.*)$/.test(n(1)))return null;
  if(k==="split"&&/قسم/.test(x)&&/^(?:بالله|ب|بالعظيم|لك|لكم|له|لهم|ان|اني)$/.test(n(1)))return null;
  if(k==="become"&&(CASH.test(n(1))||/^(?:له|لهم|لها|لل.*)$/.test(n(1))&&CASH.test(n(2))))return"pay";
  if(k==="trip"&&/^نكشت(?:ها|ه)?$/.test(x)&&!/^(?:في|بر|بالبر|للبر|مع|$)/.test(n(1)))return null;/* («نكشت المكيف»: poked at it; «نكشت بالبر»: out to the desert) */
  if(k==="enter"&&/^(?:من|عن)$/.test(n(1)))return"trip";
  if(k==="remove"&&/^[ان]?طلع(?:ت|نا)?$/.test(x)&&/^من(?:ها|ه|هم)$/.test(n(1)))return"trip";
  if(k==="write"&&/^سجل/.test(x)){if(/^(?:ال)?(?:فيديو|فديو|مقطع|صوت|صوتي|موقف|كل|سناب|ستوري|تيك|لايف|بث)$/.test(n(1)))return"film";if(/^(?:ال)?(?:هدف|قول|جول|نقطه)$/.test(n(1)))return"kick"}
  return k}
 const PAIRS=[[/\b(?:turn|turned|switch|switched) on\b|\blight up\b|\blit up\b/,"switch"],[/\b(?:turn|turned|switch|switched) off\b/,"unplug"],[/\bput out\b/,"extinguish"],[/\b(?:blow|blew|blows) up\b/,"blast"],[/\b(?:look|looked|looking) for\b/,"seek"],[/\b(?:kick|kicked|chase|chased|send|sent) (?:(?:him|her|it|them|the \w+) )?(?:out|away)\b/,"expel"],
  [/\b(?:get|got|hop|hopped|jump|jumped|climb|climbed) (?:in|into|on) (?:the |a |my )?(?:car|taxi|cab|bus|bike|truck|pickup|jeep|helicopter|plane|horse|camel|rocket|balloon)\b/,"ride"],[/\b(?:plug|plugged) (?:it |them )?in\b/,"connect"],[/\b(?:take|took) a (?:deep )?breath\b/,"breathe"],[/\b(?:take|took) (?:a |some )?(?:photo|photos|picture|pictures|selfie)\b/,"film"],[/\b(?:make|made|cook|cooked) (?:some |a )?(?:tea|coffee|food|lunch|dinner|rice|kabsa|sandwich)\b/,"cook"],
  [/\b(?:turn|turned|transform|transformed|change|changed) (?:(?!on\b|off\b|around\b)\w+ ){1,4}into\b/,"become"],[/\b(?:flip|flipped|turn|turned) (?:\w+ ){1,3}(?:over|upside down)\b/,"flip"],[/\b(?:cut|split|slice|sliced|break|broke|saw|sawed|chop|chopped) (?:\w+ ){1,3}in(?:to)? (?:half|halves|two)\b/,"split"],
  [/\b(?:make|made) (?:\w+ ){1,3}(?:bigger|big|huge|giant|enormous|massive)\b/,"grow"],[/\b(?:make|made) (?:\w+ ){1,3}(?:smaller|small|tiny|little|mini)\b/,"shrink"],[/\b(?:make|made) (?:\w+ ){1,3}(?:disappear|vanish|invisible)\b/,"vanish"],[/\b(?:make|made) (?:\w+ ){1,3}(?:fly|float|levitate|hover)\b/,"fly"],
  [/\b(?:make|made) (?:a |two |three |some )?(?:copy|copies|clone|clones) of\b/,"copy"],[/\b(?:get|got|climb|climbed|jump|jumped|go|went|hop|hopped|dive|dived) (?:inside|into)\b/,"enter"]];
 /* «خليت السيارة صغيرة», «صرت عملاق»: said with a word for how it is now */
 const MAKE=/^[وف]?(?:[ان]?خلي|خليت|خلينا|خليت(?:ها|ه|هم)|خلي(?:ها|ه|هم)|خل(?:ها|ه|هم)?|[ان]?خلي(?:ها|ه|هم)|[ان]?سوي(?:ها|ه|هم)|سويت(?:ها|ه|هم))$/,BECAME=/^[وف]?(?:اصير|نصير|صرت|صرنا|اصبحت|اصبح|[يت]صير(?:ون)?)$/,
  ADJ=[["grow",/^(?:كبير|كبيره|اكبر|عملاق|عملاقه|ضخم|ضخمه|اضخم)$/],["shrink",/^(?:صغير|صغيره|اصغر|صغيرون|صغيرونه|صغنون|صغنونه|قزم|قزمه)$/],["vanish",/^(?:مخفي|مخفيه|شفاف|شفافه|خفي|خفيه)$/],["flip",/^مقلوبه?$/],["freeze",/^(?:مجمده?|متجمده?|جليد)$/],["squash",/^(?:مسطحه?|مفعوصه?)$/],
   ["paint",/^(?:احمر|حمرا|حمراء|ازرق|زرقا|زرقاء|اخضر|خضرا|خضراء|اصفر|صفرا|صفراء|ابيض|بيضا|بيضاء|اسود|سودا|سوداء|وردي|ورديه|بنفسجي|بنفسجيه|برتقالي|برتقاليه|ذهبي|ذهبيه|فضي|فضيه|رمادي|رماديه|بني|بنيه|سماوي|سماويه|زهري|زهريه|فوشي)$/]],
  // what a noun names, if it is a thing the films can show (scenespec.js, odds3d.js, the items); not whoever comes to help
  thC=new Map(),THING=w=>{const all=typeof SSPEC!=="undefined"&&typeof ODD!=="undefined"&&typeof IC!=="undefined";if(all&&thC.has(w))return thC.get(w);const k=thing0(w);if(all){if(thC.size>4000)thC.clear();thC.set(w,k)}return k},thing0=w=>{let k=null;try{if(typeof SSPEC!=="undefined")k=SSPEC.kindOf(w);if(!k&&typeof ODD!=="undefined"){const o=ODD.find(w);k=o&&o.k}if(!k&&typeof IC!=="undefined"&&IC.cat&&w.length>2)for(const q in IC.cat)if(base(IC.cat[q][0])===w||w.length>3&&alias(IC.cat[q][0],w))return"c_"+q}catch(e){}return k};
  /* ---- the rest of Arabic ----
     The table above speaks Saudi. The same deeds in formal Arabic, Egyptian, Levantine and Iraqi: k: present stems | past with I (ت) and whole
     words | the name of the deed (its masdar). A masdar is often a noun of its own («قلب», «وضع», «عصر»), so it only counts where a deed is
     named: at the head of a sentence, after «قمت بـ», «عن طريق», «يجب», «لـ». Forms the table above has already stay as they are. */
  const MORE={
   throw:"لقي طرح حدف شمر زت|القيت حدفت شمرت|القاء رمي طرح حذف",hit:"لكم لطم صفع خبط لطش|لطمت صفعت خبطت لطشت|ضرب لكم لطم صفع خبط",kick:"ركل||ركل رفس شوت",smash:"هشم كسر فتت||تحطيم تكسير تدمير تهشيم هدم كسر تفتيت",
   shoot:"صوب||اطلاق تصويب قذف",roll:"||دحرجه",tape:"لصق||لصق الصاق تلصيق",tie:"وثق قيد كبل|اوثقت قيدت كبلت|ربط توثيق تقييد تكبيل",cover:"غطي ستر|سترت|تغطيه ستر",plug:"||سد",
   close:"غلق وصد|اغلقت اوصدت غلقت|اغلاق غلق اقفال تسكير قفل",insert:"حشر قحم ولج|حشرت|ادخال حشر اقحام",hang:"||تعليق",repair:"صلح رمم|اصلحت رممت ظبطت سلكت سلكنا اسلك نسلك يسلك تسليك|اصلاح تصليح ترميم صيانه تركيب",hold:"قبض|امسكت|امساك تثبيت مسك",
   wrap:"||تغليف لف",hammer:"||طرق دق",bury:"دفن طمر ردم|طمرت ردمت|دفن طمر ردم",put:"ضع وضع رص|وضعت|وضع حط",give:"منح ناول|اعطيت منحت ناولت اهديت اديته اديتها|اعطاء منح اهداء مناوله",
   pull:"جذب سحل|جذبت سحلت|سحب جر شد جذب",push:"دفش زيح|دفشت ازحت|دفع زق دف ازاحه دفش",lift:"رفع حمل|حملت حملنا|رفع شيل",remove:"زيل نزع ستخرج قتلع نتشل نتزع خرج|ازلت ازلنا استخرجت انتزعت اقتلعت انتشلت|ازاله نزع خلع استخراج انتشال اخراج اقتلاع انتزاع",
   open:"||فتح فك",sweep:"||كنس",dig:"نبش|نبشت|حفر نبش",jump:"||قفز نط",run:"جري هرول فر|فررت هرولت|ركض جري هروب فرار",climb:"تسلق تشعبط||تسلق",dance:"||رقص",hide:"ختبي ستخبي|استخبيت|اختباء",
   scare:"خيف رعب فزع|اخفت ارعبت افزعت|اخافه تخويف ارعاب",spray:"||رش بخ",pour:"سكب فرغ|افرغت|سكب صب تفريغ افراغ",extinguish:"خمد|اطفات اطفانا اخمدت|اطفاء اخماد",dry:"جفف||تجفيف تنشيف مسح",wash:"||غسل تنظيف غسيل",
   cool:"||تبريد",blow:"||نفخ",suck:"متص|امتصيت|شفط امتصاص",paint:"طلي|طليت|دهن صبغ طلاء تلوين دهان",squeeze:"||عصر",fill:"ملا|ملات ملانا|تعبيه ملء",spin:"دير|ادرت|تدوير لف",switch:"ضيء شعل وقد|اضات اشعلت اوقدت|تشغيل اشعال اضاءه",
   unplug:"||فصل",shake:"رج|رجيت رججت|هز رج تحريك",heat:"||تسخين تدفيه",cut:"قطع||قطع قص تقطيع نشر",mix:"مزج|مزجت|خلط مزج",call:"هاتف|هاتفت رنيت|اتصال",shout:"صيح زعق|زعقت|صراخ صياح",sing:"نشد|انشدت|غناء",pray:"بتهل||دعاء صلاه",
   eat:"بتلع تناول لتهم|ابتلعت تناولت|اكل التهام ابتلاع تناول",drink:"||شرب",play:"||لعب",wear:"رتدي|ارتديت|لبس ارتداء",read:"قرا تلو||قراءه",film:"||تصوير",distract:"شتت لهي||الهاء تشتيت",sit:"||جلوس",
   sleep:"رقد غفو ستلقي|رقدت غفوت استلقيت|نوم",cook:"طهو طهي|طهوت طهيت|طبخ طهي",rise:"صعد||صعود",ride:"متطي عتلي قود ستقل|امتطيت اعتليت استقليت|ركوب امتطاء قياده",trip:"توجه غادر سير نصرف عود|توجهت غادرت سرت عدت|ذهاب توجه مغادره",
   fetch:"جلب بتاع حصل|جلبت ابتعت حصلت|احضار جلب شراء",take:"خذ لتقط قتني اخد|اخذ اخد اخدت خدت التقطت|اخذ خطف سرقه التقاط",seek:"نقب||بحث",wait:"||انتظار",expel:"بعد||طرد ابعاد",say:"بلغ حدث خبر|ابلغت حدثت|اخبار اقناع",
   hug:"حتضن|احتضنت|احتضان عناق",calm:"هدي طمين||تهديه طمانه",bite:"||عض",write:"دون نقش|دونت نقشت|كتابه رسم",sew:"||خياطه",swap:"ستبدل||تبديل استبدال تغيير",connect:"|اوصلت|توصيل ايصال شحن",
   build:"بني شيد نشي صنع نصب|انشات صنعت نصبت|بناء انشاء تشييد صنع نصب",move:"زحزح نقل|زحزحت|نقل حمل زحزحه",tidy:"||ترتيب",burn:"حرق ضرم|احرقت اضرمت|حرق احراق",blast:"فجر نسف نفجر|انفجرت|تفجير نسف",smell:"ستنشق|استنشقت شممت|شم",touch:"||لمس",
   check:"عاين|عاينت|فحص تفقد معاينه",stop:"وقف||ايقاف منع توقيف",fly:"||طيران تحليق",swim:"عوم||سباحه غوص",crawl:"||زحف",pay:"||تسديد",sell:"||بيع",laugh:"قهقه||ضحك",cry:"عيط|عيطت|بكاء",clap:"||تصفيق",
   angry:"غضب وبخ|غضبت وبخت|توبيخ",look:"نظر شاهد حدق بص باوع تطلع|نظرت شاهدت حدقت بصيت باوعت اتطلعت|مشاهده مراقبه نظر",chase:"تبع|تبعت|مطارده ملاحقه",help:"||مساعده انقاذ",fall:"|سقطت سقطنا|سقوط",heal:"||علاج معالجه",
   wake:"وقظ فيق|ايقظت|ايقاظ",grow:"||تكبير تضخيم",shrink:"قلص|قلصت|تصغير تقليص",squash:"سحق دهس|سحقت دهست|سحق هرس دهس",stretch:"||تمديد مط",flip:"||قلب شقلبه",split:"نصف||تقسيم شطر شق",melt:"ذيب|اذبت|اذابه تذويب صهر",
   vanish:"||اخفاء",become:"||تحويل",copy:"||نسخ استنساخ تكرار",sink:"|اغرقت|اغراق تغريق",enter:"هبط|هبطت|نزول دخول"};
  const MAS=new Map();for(const k in MORE){const a=byK[k],[p,x,m]=MORE[k].split("|").map(s=>s?s.split(" ").map(norm):[]),put=f=>{if(f.length>=2&&!FORM.has(f)&&!STOPV.has(f))FORM.set(f,a)};
   p.forEach(s=>{["ا","ن","ي","ت"].forEach(q=>put(q+s));if(/..ي$/.test(s)){const b=s.slice(0,-1);["ي"+b+"ون","ي"+b+"وا"].forEach(put)}else{put("ي"+s+"ون");if(s.length>2)["ت","نا","وا"].forEach(q=>put(s+q))}});
   x.forEach(f=>{put(f);if(/..ت$/.test(f))put(f.slice(0,-1)+"نا")});(m||[]).forEach(f=>{if(!MAS.has(f))MAS.set(f,a)})}
 // (the fifth wave: the other words people here have for the same deeds. A form that is known already keeps what it means)
 const WAVE5={fill:"ترست ترسنا ترسته ترستها شحن+ متر+",pour:"غرف+ سقي+ طشي+ طش+ سقيت سقينا دلقت سكب+ هرق+ فرغ+ فض+",put:"ركن+ بسط+ ركي+ صفط+ رص+ كفي+ كدس+ عفط+",throw:"طوح+ لح+ كشح+ نبل+ فل+ لقف+ زقل+ شلح+ كب+",
  give:"بخشش+ رشوت رشينا اكرم+ وهب+ عيدت عيدنا",take:"نشل+ لقف+ احتفظ+",remove:"نشب+ كشط+ قشط+ قحط+ شلع+ شيل+ جرد+ استأصل+ نتش+",fetch:"دبر+ استعر+ حصل+ تسلف+ وفر+",
  wash:"بلي+ جلي+ عقم+ روش+ غسلت شطفت كشط+",sweep:"قم+ كرف+ جرف+ لملم+ كنس+",tie:"كتف+ حزم+ قيد+ وثق+ عصب+ كلبش+",tape:"الصق+ رقع+ عزل+",repair:"صن+ جبر+ سنعت سنعنا سنعتها جدد+ سلك+ دبر+ عالج+ وزن+ شغلته زبط+ ضبطت",connect:"شبك+ كبل+ قرن+",
  switch:"لع+ ضوي+ سرج+ ريستر+ فرمت+ نقر+ رسل+ حدث+",heat:"حمي+ حمص+ دفي+",cook:"كشن+ طهي+ حمس+ طه+",blow:"هب+ نفث+ روح+ هوي+",cut:"فرم+ بشر+ خرط+ بتر+ شرح+ قلم+ فصص+ حلق+",hammer:"غرز+ دقدق+ مسمر+",
  hit:"رضخ+ هبد+ صك+ شبط+ لبخ+ سطر+ لكد+ كفف+",smash:"فلع+ دشدش+ فقش+ فتت+ هشم+ دغدغته",kick:"دفر+ رمح+",push:"زح+ دحم+ زاح+",pull:"كد+ جبذ+ نتع+ شفط+ سحبل+ قود+ جرجر+",lift:"زل+ علي+ جك+ نهض+ وقفته وقفتها",
  open:"شرع+ فتحته فلل+",close:"صك+ طبق+ وصد+",cover:"دثر+ لحف+ كفن+ خفي+ ستر+ غلل+ حجب+ كسي+",plug:"كتم+ بلك+ سدد+ حشر+ لبخ+",hide:"اندس+ انخش+ تغطي+ تلثم+ انصد+ تواري+ تنكر+ تخش+ اختفي+ انزوي+",
  run:"طفش+ فز+ هج+ انقلع+ فحط+ سبق+ استعجل+ انحاش+ شرد+ نحش+ انحشت انحشنا انحزت فلتت",climb:"تعلق+ تشعبط+ تسلق+ اعتلي+",sit:"ارتز+ تربع+ ريح+ تربع+ اتكي+ انثبر+ انطق+",sleep:"غفي+ تمدد+ غط+ رقد+ نعس+",
  say:"علم+ فهم+ وضح+ جاوب+ اعترف+ اعلن+ خبر+ نصح+ اقترح+ اقنع+ سوالف+ برر+ وعد+ حلف+ تعذر+ تحجج+ كذب+ مدح+",shout:"هزا+ لعلع+ زاعق+ نهم+ عيط+",call:"طلب+ راسل+ بلغ+ هاتف+ استنجد+",write:"وقع+ شخبط+ خط+ ملي+",
  sing:"شلي+ هيجن+ زغرد+ غطرف+ انشد+ عزف+ شيل+ هلهل+",play:"تسلي+ العب+",distract:"سلي+ الهي+ نسي+ وسعت وسعنا ونس+ شغلتهم اشغل+",calm:"روق+ ساير+ طيب+ هون+ سكن+ طبطب+ راضي+ لاطف+",scare:"فجع+ روع+ نقز+ خرع+ فزع+ ارعب+",
  expel:"كرش+ نش+ حش+ زحلق+ وخر+ طفش+",seek:"تلقط+ تفقد+ حوس+ نقب+ دربح+",look:"لمح+ خز+ راقب+ حدق+ طل+ عاين+ بحلق+ رمق+",check:"تفقد+ جس+ تاكد+ دقق+ شيك+ شخص+",film:"بث+ سنب+ وثق+",
  eat:"طفح+ تعشي+ تغدي+ تفطر+ افطر+ لهط+ نقنق+ قرمش+ تسحر+ لقم+",drink:"رشف+ كرع+ تقهوي+ ارتوي+ شفط+",wear:"تلبس+ تنقب+ تكشخ+ تنكر+ ارتدي+",swap:"قايض+ عوض+ استبدل+ بادل+",mix:"لت+ خفق+ مزج+ ذوب+ دوب+",
  shake:"خضخض+ رجرج+ مخض+ لوح+",squeeze:"عفس+ قرص+ كبس+ دعبل+",dig:"نبش+ حفحف+",bury:"غمر+ طم+ دسدس+ دفن+",hang:"شنق+ دلي+ دندل+ عقل+",insert:"اولج+ زرق+ شك+ حشر+ ادخل+ ركز+",wrap:"لثم+ كفن+ برم+ لفلف+ عصب+ ضمد+",
  hold:"دعم+ تمسك+ اسند+ تشبث+ كمش+ زقم+",spray:"نفث+ بخبخ+ رشرش+ نضح+ معط+",paint:"بوي+ لون+ طلي+ دهن+ بخيت",sew:"دبس+ رفي+ طرز+ خيط+ شلل+",sell:"روج+ سوق+ دلل+ حرج+",wait:"ارتاح+ تريث+ استني+ تاني+ صمد+ تحمل+ سكت+ طنش+ تجاهل+",
  sorry:"استسمح+ تاسف+ تعذر+",hug:"بوس+ حبيت حبينا",laugh:"ابتسم+ قهقه+ نكت+ تمسخر+ استهبل+",cry:"دمع+ نوح+ تباكي+ انتحب+",read:"تصفح+ ذاكر+",shade:"ظلل+",spin:"فتل+ لوي+ برم+ فر+",flip:"عكس+ شقلب+ كفي+",
  move:"وخر+ زحزح+ ازاح+ ابعد+ نقل+ قرب+ حول+",stop:"فرمل+ ردع+ منع+ كبح+ اعترض+",stretch:"فرد+ مط+ مدد+ مغط+",help:"فزع+ ساند+ عاون+ انقذ+ اسعف+ نجد+",use:"استفد+ استعن+ استغل+ اعتمد+",trip:"عبر+ توجه+ تسحب+ تسلل+ انسحب+",
  ride:"شخط+ امتطي+ ساق+ سق+ قد+ قود+",measure:"قيس+ كيل+",decorate:"زخرف+ زوق+ جمل+ كشخ+",massage:"دلك+ مسد+ همز+",polish:"لمع+ صقل+"};
 for(const k in WAVE5)if(byK[k])WAVE5[k].split(" ").flatMap(PLUS).forEach(f=>{f=norm(f);if(f.length>3&&!FORM.has(f)&&!STOPV.has(f))FORM.set(f,byK[k])});
 /* (the eighth: five hundred and sixty verbs of everyday talk were run through the game, and these it had never heard; what stands before the bar it had wrong) */
 const WAVE8={hit:"طس+ صدم+",poke:"لكز+ بخش+",pull:"نهز+",open:"رخي+ اعتق+",sit:"تسند+ تكي+",climb:"تدلي+",hide:"اندسيت اندسينا",tape:"غري+",sew:"رتق+",cut:"فلق+ شقيت شقينا ذبح+ سلخ+",squash:"معس+ بطط+ طمبس+",
  extinguish:"اطفيت اطفينا",melt:"سيح+",pour:"سرب+ لوث+ وسخت خبص+",call:"طرش+",take:"قنص+",shout:"صحت صحنا صارخ+ زفيت زفينا نهر+ زجر+",threaten:"توعد+",calm:"سكته سكتها سكتهم سكتته سكتناه سكتناها سكتناهم ربت+",imitate:"قلد+",use:"جرب+",count:"عديت عدينا",
  cover:"ظلل+",perfume:"تعطر+",wash:"توضي+|تسبح+",help:"خدم+",give:"قهوي+ علف+",laugh:"تبسم+",angry:"كشر+ عبس+ انفعل+",wait:"ركد+ هجد+ اجل+",stop:"كنسل+ الغي+ صديت صدينا",trip:"مرر+ طوف+ كشت+ فوت+ تجاوز+",sing:"بوق+",
  say:"بينت سيس+ وافقت وافقنا قبلت رفضت رفضنا احرج+ فضح+|شكي+ اشتكي+",wave:"اشر+",lecture:"دربت ربيت",build:"خيم+",shrink:"ضيق+ قصر+ جزيت جزينا",stretch:"طول+|وسع+",smash:"خرب+ عطل+ فتفت+",spray:"ندي+",repair:"جهز+ حضر+ تدبر+",code:"ابتكر+",hold:"سجن+",
  roll:"دردب+ كركب+",cough:"تمارض+",polish:"سنيت سنينا",tidy:"طوي+",insert:"غمس+",squeeze:"ثني+ طعج+ عوج+",cook:"فلفل+",eat:"|فطرت فطرنا",rub:"|صنفر+",run:"سرع+",shake:"لخبط+"};
 for(const k in WAVE8)if(byK[k])WAVE8[k].split("|").forEach((L,o)=>{if(L)L.split(" ").flatMap(PLUS).forEach(f=>{f=norm(f);if(f.length>=3&&!STOPV.has(f)&&(o||f.length>3&&!FORM.has(f)))FORM.set(f,byK[k])})});
  /* is this word the name of a deed here? «سحب السيارة»، «ثم وضعها فوق»، «لربط»، «عن طريق تكبير الكفر» */
  const AUX=/^(?:ابي|بس|راح|لازم|طريق|يتم|تم|الحل|حلي|اعاده|محاوله|من|خلال|بدل|ثم|بعدين|بعدها|وبعدها|وبعدين|وثم|بهدف|بغرض|قصد|اجل)$/;
  /* the bare order («ضع», «خذ», «حوّل», «فرّغ»): half of them are something else as well («حول» = around, «جيب» = a jeep), so they count
     at the head of a sentence only, before what they are done to */
  const ORD=new Map();Object.entries({put:"ضع ضعي ضعوا",take:"خذ خذي خذوا خد خدي خدوا اخطف",fetch:"هات هاتي هاتوا جب جيب جيبي جيبوا اشتر اجلب",remove:"ازل ازيلي ازيلوا ازل زيل زيلي",spin:"ادر اديري دور دوري لفلف",
   repair:"رمم رممي عدل عدلي ضبط ظبط",dry:"جفف جففي",wash:"لمع لمعي",tie:"قيد قيدي كتف كتفي",pour:"فرغ فرغي كب كبي صب",eat:"كلي كلوا",wear:"ارتد البسي",build:"ابن ابني ابنوا شيد",wake:"صحي صحوا ايقظ",rise:"قم قومي قوموا استيقظ انهض",
   sleep:"نم نامي ناموا",sink:"غطس غطسي غرق غرقي",fly:"طر طير طيري حلق",become:"حول حولي حولوا",squash:"امعس امعسي معس",split:"قسم قسمي",vanish:"اخف اخفي",swap:"بدل بدلي غير غيري استبدل",connect:"وصل وصلي",throw:"الق القي القوا",
   sell:"بع بيعي",give:"عط عطي اعط ناول ناولي",help:"ساعد ساعدي ساعدوا انقذ",calm:"هد هدي هدوا واس",look:"شوف شوفي شوفوا انظر",smell:"شم شمي",touch:"حس تلمس",seek:"فتش فتشي ابحث",pray:"ادع صل صلي صلوا",stretch:"مدد مط مطي",
   freeze:"جمد جمدي",melt:"ذوب ذوبي سيح",copy:"كرر كرري",say:"قل قولي قولوا",run:"اجر فر",climb:"تسلق",chase:"لاحق لاحقي طارد",flip:"اقلبي اقلبوا"}).forEach(([k,l])=>l.split(" ").forEach(w=>{if(byK[k]&&!ORD.has(w))ORD.set(norm(w),byK[k])}));
  function order(w,i,L,low){const p=L[i-1],n=L[i+1],j=/^[وف]/.test(w)&&!ORD.has(w)?w.slice(1):w,x=ORD.has(j)?j:j.replace(/(?:ها|هم|ه|ني)$/,"");if(x.length<2||!ORD.has(x))return null;const a=ORD.get(x);
   if(!(j!==w||!p||AUX.test(p.w)||/[،,.;!؟?\n]/.test(low.slice(p.at+p.w.length,L[i].at))))return null;if(p&&/^(?:من|بدل|بس|طريق|خلال)$/.test(p.w))return null;if(x!==j)return x.length>2||/^(?:ضع|خذ|خد|هد|شم|كب)$/.test(x)?a:null;
   if(n&&/[،,.;!؟?\n]/.test(low.slice(L[i].at+w.length,n.at)))return/^(?:rise|sleep|fly|run|pray|look)$/.test(a.k)?a:null;
   if(!n)return/^(?:rise|sleep|fly|run|pray|look|help)$/.test(a.k)?a:null;
   if(/^(?:دور|طير|كلي|عدل|حس|غير|بدل|حول|وصل|قل|صل|ادر|فر|قسم|قيد|ابني)$/.test(x)){if(!/^(?:ال|لل|لوح|جسر)/.test(n.w)&&!THING(n.w))return null;if(x==="ابني")return null;
    if(x==="حول"&&!L.slice(i+2,i+5).some(q=>/^(?:الي|ل(?!ل)..+)$/.test(q.w)))return null}
   if(/^(?:وصل|ساعد|لاحق|طارد|ناول)$/.test(x)&&somebody(n.w)&&!/^لاحق|^طارد|^ساعد/.test(x))return null;if(x==="وصل"&&!THING(n.w)&&!/^ال(?:كهرب|سلك|اسلاك|شاحن|فيش|تيار)/.test(n.w))return null;
   if(x==="جيب"&&(/^ال?(?:سياره|جيب)/.test(n.w)||FORM.has(n.w)))return null;
   return a}
  function deed(w,i,L,low){const od=order(w,i,L,low);if(od)return od;const pr=/^([وف]?)([لب]?)(..+)$/.exec(w),T=[];if(!pr)return null;for(const [pre,x] of [["",w],[w[0],/^[وفلب]/.test(w)?w.slice(1):""],[w.slice(0,2),/^[وف][لب]/.test(w)?w.slice(2):""]]){if(x.length<2)continue;T.push([pre,x]);const y=x.replace(/(?:ها|هم|ه)$/,"");if(y!==x&&y.length>=2){T.push([pre,y,1]);if(/ت$/.test(y))T.push([pre,y.slice(0,-1)+"ه",1])}}
   for(const [pre,x,suf] of T){const a=MAS.get(x);if(!a)continue;const n=L[i+1],p=L[i-1],br=!p||/[،,.;!؟?\n]/.test(low.slice(p.at+p.w.length,L[i].at)),head=br||AUX.test(p.w)||/^[وف]/.test(pre)||/[لب]$/.test(pre);
    if(!head||p&&/^و?بعد$/.test(p.w))continue;if(suf&&(/^[وفلب]/.test(pre)||br||AUX.test(p.w)))return a;if(n&&(/^(?:ال|لل|بال)..|^(?:كل|جميع|هذا|هذه|هذي|نفسي|بعض|احد)$|..(?:تي|ها|هم)$/.test(n.w)||THING(n.w))&&!(low.slice(L[i].at,n.at).match(/[،,.;!؟?\n]/)))return a;if(!n&&(!i||AUX.test(p&&p.w||"")))return a}
   return null}
  // «هربط، هيسحب، حنشيل»: Egyptian and Hijazi say what will be with a ه or a ح
  /* «نفض بمروحة اليد الهواء», «شبك السلك ورتب المكان»: the word as it stands in a dictionary, where a plan (or the next thing in it) begins. It is known by its
     «نفضت» and «ننفض»; the ones that are as often the name of a thing (جلد، سطح، ذهب، سجل…) have to be said in full */
  const NAMES=/^(?:لوح|جلد|سند|كوم|حبس|حجز|فرش|عطر|بخر|سلق|خبز|علك|طعم|ذهب|سجل|طبع|سطح|طول|حول|صفر|نزل|سكن|سلم|خبر|عزم|شكر|رقع|خيط|كشف|زعل|فرح|عصب|قوم|صبر|ثقب|خرم|دور|رنن|لقط|قرص|انك|ننك|اشت|يشت|اشو|اثب|اضف|استعر|اصطد|سافر|فجر|حضن|رجع|غير|بدل|قسم|ذيب)$/;
  function bareSay(w,i,L,low){const m=/^([وف]?)(...+)$/.exec(w);if(!m)return null;const first=!i||/^(?:ثم|بعدين|بعدها|وبعدين|قمت|قام|راح|عشان)$/.test(L[i-1].w)||/[،,.;!؟?\n]/.test(low.slice(L[i-1].at+L[i-1].w.length,L[i].at));
   for(const x of first?[w,m[2]]:m[1]&&/^(?:ال|ب|علي$|عن$|من$|كل$)/.test(L[i+1].w)?[m[2]]:[]){if(x.length<3||NAMES.test(x)||!FORM.has(x+"ت")||!FORM.has(x+"نا")||THING(x)||typeof WHO!=="undefined"&&(WHO.noun(L,i,true)||{}).c)continue;return FORM.get(x+"ت")}return null}
  const soon=w=>{const m=/^[وف]?[هحغ]([انيت]?..+)$/.exec(w);if(!m)return null;for(const x of /^[انيت]/.test(m[1])?[m[1]]:["ا"+m[1]])for(const v of peel(x,true))if(v.length>2&&FORM.has(v))return FORM.get(v);return null},NOTSOON=/^(?:هدف|هرم|حدف|حسد|حلم|حرم|حزم|حطب|حبل|حفله|حجر|هلال|هواء|حارس|هنا.*|حيث|حياه|حيوان.*|هات.*|حين|حنا|حنان)$/;
  /* ---- one way to say it ----
     Books, films and the other dialects say the same with other little words: «سوف أقوم بسحب المركبة بواسطة الجمل» is «راح ابي سحب السيارة بالجمل».
     A sentence is brought to the wording the rest of the game reads, word for word (as many words as before, so the player's own stay in their
     places). Only sentences: a single word is left as it is. */
  const SAME=new Map();[["راح","سوف رح غادي لقد قد عم حا"],["لازم","يجب ينبغي يلزم يتوجب يتعين المفروض"],["ابي","بدي ودي اريد اود ارغب نريد نود عايز عاوز عايزه عاوزه حابب حابه احاول نحاول ساحاول هحاول بحاول استطيع يمكنني اقترح قررت قررنا"],
   ["الي","نحو باتجاه تجاه صوب لحد"],["اللي","الذي التي الذين"],["جنب","بجوار بالقرب بمحاذاه بقرب بجانب"],["الكل","الجميع"],["عالي","عال مرتفع"],["النار","الحريق اللهب اللهيب النيران الحريقه"],["بالنار","بالحريق باللهب"],
   ["خلي","اجعل نجعل دع ادع"],["خليت","جعلت جعلنا"],["خليها","اجعلها نجعلها دعها"],["خليه","اجعله نجعله دعه"],["خليتها","جعلتها جعلناها"],["خليته","جعلته جعلناه"],["نفسي","ذاتي بنفسي"],["بعدين","بعدذلك"]].forEach(([k,l])=>l.split(" ").forEach(w=>SAME.set(w,k)));
  const VIA=/^(?:بواسطه|باستخدام|باستعمال|مستخدما|مستعملا|مستعينا|بمساعده|بالاستعانه|بفضل)$/,DOING=/^[سهح]?(?:اقوم|نقوم|قمت|قمنا)$/,HEDOES=/^(?:يقوم|تقوم|قام|قامت|يقومون|قاموا)$/,GET=/^[سهحب]?(?:[ان]?ستعين|استعنت|استعنا|[ان]جيب|جبت|جبنا|[ان]?حضر|احضرت|[ان]?ستدعي|استدعيت|[ان]?جلب|جلبت|[ان]?طلب|طلبت|[ان]?ستخدم|استخدمت|[ان]?ستعمل|استعملت)$/;
  const somebody=w=>{if(typeof WHO==="undefined")return false;try{const q=WHO.noun([{w,at:0}],0,true);return!!(q&&(q.c||q.k&&WHO.KIN&&WHO.KIN[q.k]))}catch(e){return false}};
  /* ---- which of its meanings ----
     «دورت بالكشاف» looks for something, «دورت العجلة» turns it; «دقيت على خويي» rings him up, «دقيت المسمار» hammers. One word, several deeds, and the words
     round it tell which. Here such a word gives way to the one that means only that, in the same person and with the same pronoun: everything that reads the
     sentence after this (the film, the judge, the card) reads one and the same deed.
     [past stem | present stem, what it means here (the same two), when: L = the words after it up to the end of its clause] */
  const vf=(p,q)=>new RegExp("^([وف]?)(?:(?:"+p+")(ت|نا)|([ان]?)(?:"+q+"))(ها|هم|هن|ه)?$"),bw=w=>String(w||"").replace(/^[وف](?=ال)/,"").replace(/^(?:بال|لل|كال|ال)(?=..)/,""),
   hs=(L,re,n)=>L.slice(0,n||6).some(w=>re.test(bw(w))||/^ب./.test(w)&&re.test(w.slice(1))),
   SOFT=/^(?:شماغ|غتره|غترتي|شماغي|فوطه|فوط|منشفه|كيس|اكياس|بلاستيك|نايلون|قصدير|شاش|قماش|بطانيه|ورق|لحاف|سجاده|مناديل|كلينكس|جاكيت|فروه|جرايد|شراشف|شرشف|ثوب|قطن|كرتون)$/,
   ROPE=/^(?:حبل|حبال|سلك|سلسله|خيط|حزام)$/,GLUE=/^(?:شريط|لزق|تيب|شطرطون|لاصق|سيلوتيب)$/,TURNS=/^(?:عجل|كفر|دركسون|مقود|كرس|مروح|مسمار|برغي|براغي|طاول|قرص|مفتاح|صنبور|حنفي|محبس|صامول|بكر|كره|كور|اسطوان|غطا|مقبض|يد|سيار|باب|كيك|شاش|تلفزيون|لمب|بلف|مكين|محرك|كام)/,
   PART=/^(?:ظهر|كتف|بطن|وجه|ايد|رجل|رجول|ركبه|فم|خشم|راس)$/,WIPED=/^[وف]?(?:[ان]?(?:مسح|نشف|نظف|غسل|لمع)|(?:مسح|نشف|نظف|غسل|لمع)(?:ت|نا))$/,
   FASTEN=/^(?:برغي|براغي|صاموله|صواميل|ماسوره|مواسير|سلسله|جنزير|مسمار|مسامير|محبس|حنفيه)$/,TOOLW=/^(?:سبانه|سبانا|مفتاح|زراديه|كماشه|مفك)$/,HIGHW=/^(?:سلم|السلم|سلالم|درج)$/,FLAGW=/^(?:رايه|علم|بيرق|راية)$/,
   IN=/^(?:في|داخل|وسط|جوا|جوه)$/,REL=/^(?:في|داخل|تحت|ورا|خلف|فوق|علي|بين|جنب|عند|قدام)$/,VEHW=/^(?:سياره|كفر|كفرات|تاير|باص|موتر|سيكل|دراجه|شاحنه|دباب|جيب|قطار|تاكسي)$/;
  const EATS=/^(?:اكل|تمر|تمرات|حلا|حلي|كيك|كيكه|شاي|قهوه|كرك|عصير|مويه|ماء|ساندويتش|ساندويتشات|سندويتش|خبز|رز|كبسه|لحم|دجاج|بيتزا|برجر|شاورما|بسكوت|فطاير|معمول|بيض|عسل|حليب|عشا|غدا|فطور|عشاء|غداء)$/,beast=w=>/^(?:لل|ال)?(?:قطه|كلب|كلاب|ناقه|جمل|خروف|غنم|عنز|حصان|ببغاء|قرد|نمل|قطط)$/.test(w),OUTW=/^(?:من|عن|برا|بره)$/;
  const HOMO=[
   [vf("دعك|فرك|ليف|لي?ف","دعك|فرك|ليف"),["مسح","مسح"],L=>!hs(L,/^(?:يدي|يديني|ايدي|عيوني|عيني|راسي)$/,1)],
   [vf("حكي","حك"),["وقف","وقف"],L=>hs(L,/^(?:رجل|رجلي|رجولي|نعالي|جزمتي|كعبي)$/,2)&&hs(L,/^(?:ارض|شارع|اسفلت|طريق)$/)],
   [vf("حكي","حك"),["مسح","مسح"],L=>hs(L,/^(?:بقعه|صدا|صبغه|دهان|وسخ|جدار|ارض|قدر)$/,2)],
   [vf("حشي|حشا","حشي|حش|احش"),["عطي","عطي"],L=>PART.test(bw(L[0]))&&somebody(L[1])||/^(?:فمه|فمها|حلقه)$/.test(L[0]),(T,i)=>{if(PART.test(bw(T[i+1].w)))T[i+1].w="بس"}],
   [vf("حشي|حشا","حشي|حش|احش"),["دخل","دخل"],L=>L.some(w=>IN.test(w)||/^ب/.test(w))],
   [vf("حشي|حشا","حشي|حش|احش"),["عبي","عبي"],L=>L.length>0],
   [vf("دسي","دس"),["حطي","حط"],L=>L.some(w=>/^(?:تحت|ورا|خلف|داخل|في|بين|جوا)$/.test(w))],
   [vf("شدي","شد"),["صلح","صلح"],L=>hs(L,FASTEN,2)||hs(L,TOOLW)],
   // («طلعت له جدول الإجازات»: he shows it to him)
   [vf("طلع","طلع"),["وري","وري"],L=>/^(?:له|لها|لهم|لهن|لل\S+)$/.test(L[0]||"")&&/^(?:جدول|ورق|ورقه|اوراق|عقد|بطاقه|هويه|رخصه|شهاده|صوره|صور|فاتوره|فواتير|ايصال|دليل|مستند|مستندات|ملف|ملفات|تقرير|كشف|تذكره|تذاكر|حجز|كرت|خريطه|اجازه|محضر|عذر|تعميم|استماره|باركود|ساعه|كرنيه)$/.test(bw(L[1]))],
   [vf("طلع","طلع"),["صعد","صعد"],L=>HIGHW.test(bw(L[0]))||/^(?:فوق|علي)$/.test(L[0])&&HIGHW.test(bw(L[1]))||HIGHW.test(String(L[0]||"").replace(/^ب/,""))],
   [vf("طلع|رفع|شهر|هزي","طلع|رفع|هز"),["لوح","لوح"],L=>FLAGW.test(bw(L[0]))],
   [vf("نزل|حط","نزل"),["صور","صور"],L=>hs(L,/^(?:سناب|سنابي|تيك|تويتر|انستا|انستقرام|ستوري|يوتيوب|قروب|واتس|منصه|اكس|فيس|حسابي)$/)],
   [vf("دقي","دق"),["اتصل","تصل"],L=>/^(?:علي|عليه|عليها|عليهم|ل|له|لهم)$/.test(L[0])&&(/^علي./.test(L[0])||hs(L.slice(1),/^(?:جوالي|جوال|رقم|رقمه|رقمي|نمره|تلفون|نمرته|شركه|بنك|سطحه|امن|طوارئ|دفاع|مرور|اسعاف|مطعم|صيانه|مدير)$/,2))],
   [vf("دقي|ضرب|ضربي","دق|ضرب"),["طبل","طبل"],L=>/^(?:بوري|هرن|بواري|زمور)$/.test(bw(L[0]))||/^(?:ب?بوري|ب?هرن)$/.test(L[0]),null,"زمر"],
   [vf("دور","دور"),["بحث","بحث"],L=>!L.length?false:!TURNS.test(bw(L[0]))||/^ب/.test(L[0])&&hs(L,/^(?:كشاف|عدسه|مكبره|فلاش|سراج|شمعه|جوال|نظاره|دربيل|ليت)$/,2)],
   [vf("لفي","لف"),["غلف","غلف"],L=>hs(L,SOFT,5)],
   [vf("لفي","لف"),["ربط","ربط"],L=>hs(L,ROPE,5)&&!hs(L,/^(?:صبعي|اصبعي|اصبع|يدي|رجلي|جرح|الجرح|راسي|ايدي)$/,4)&&!/^(?:حبل|حبال)$/.test(bw(L[0]))],
   [vf("لفي","لف"),["لزق","لزق"],L=>hs(L,GLUE,5)],
   [vf("رجع","رجع"),["ركب","ركب"],L=>/^(?:سلسله|جنزير|عجله|كفر|ستاره|باب|سلك|لمبه|برغي|شاشه|لوحه|رف|مقبض|كام)$/.test(bw(L[0]))&&/^ال/.test(L[0])],
   [vf("رجع","رجع"),["دخل","دخل"],L=>/^(?:حشوه|قطن|اسفنج)$/.test(bw(L[0]))],
   [vf("رجع","رجع"),["حطي","حط"],L=>/^ال/.test(L[0])&&L.slice(1,4).some(w=>/^(?:مكان|محل)(?:ها|ه|هم)$/.test(w))],
   [vf("طلع","طلع"),["مشي","مشي"],L=>/^بدون/.test(L[0])],
   [vf("غطس|غمس|نقع","غطس|غمس|نقع"),["حطي","حط"],(L,w)=>L.length>1&&!/^(?:في|ب|تحت|مع)$/.test(L[0])||/(?:ها|ه|هم)$/.test(w)&&L.length>0],
   [vf("لبس","لبس"),["عطي","عطي"],(L,w)=>/(?:ه|ها|هم)$/.test(w)&&!!L[0]&&!/^و/.test(L[0])||somebody(L[0])&&L.length>1&&!/^و/.test(L[1])],
   [vf("لقط|صد|صيد","لقط|صيد|صطاد"),["ربط","ربط"],L=>hs(L.slice(1),ROPE)&&VEHW.test(bw(L[0]))],
   [vf("سلك","سلك"),["شفط","شفط"],L=>hs(L,/^(?:شفاط|شفاطه|سيفون|مصاصه)$/)],
   [vf("سلك","سلك"),["فتح","فتح"],L=>hs(L,/^(?:مجاري|مجري|بالوعه|بلاعه|مغسله|ماسوره|مواسير|تصريف|مصرف|حوض)$/,2)],
   [vf("ركب","ركب"),["جلس","جلس"],L=>/^(?:كرتون|صندوق|لوح|سطل|طشت|بانيو|باب)$/.test(bw(L[0]))&&L.some(w=>/^(?:كانه|كانها|زي|مثل|كقارب|قارب|بلم|سفينه)$/.test(w))],
   [vf("طلب","طلب"),["طلب","طلب"],L=>/^(?:سياره|موتر|مشوار|توصيله|ليموزين)$/.test(L[0])&&!/^(?:ال|سحب|ونش|شرطه|اسعاف|مرور|اطفاء)/.test(L[1]||""),(T,i)=>{T[i+1].w="تاكسي"}],
   [vf("شقي","شق"),["قصي","قص"],L=>L.length>0&&!hs(L,/^طريق/,1)],
   [vf("وزع","وزع"),["حطي","حط"],L=>L.some((w,k)=>/^(?:علي|في|فوق|حول)$/.test(w)&&/^(?:طاوله|طاولات|ارض|زوايا|اركان|مكان|غرفه|مجلس|شارع|طريق|سفره|رف|رفوف|درج)$/.test(bw(L[k+1])))],
   [vf("شت|شتت|شو[تط]|شات","شوت|شتت|شت"),["شوت","شوت"],L=>/^(?:كوره|كره)$/.test(bw(L[0]))],
   [vf("قوم","قوم"),["وقف","وقف"],(L,w)=>/(?:ه|ها|هم)$/.test(w)||somebody(L[0])],
   // «عطيتها بالشاكوش»: he hits it with that
   [vf("عطي","عطي"),["ضرب","ضرب"],(L,w)=>/(?:ها|ه|هم)$/.test(w)&&/^ب(?:ال)?(?:شاكوش|مطرقه|عصا|عصى|بلكه|جزمه|نعال|مضرب|مكنسه|كف|طوبه|حجر|حصاه|قفاز|بوكس|رجل|راس)/.test(L[0]||"")],
   // «رحت للمدير بتمر»: he brings it to him
   [vf("رح|جي|مري|دخل|راح","روح|جي|مر|دخل"),["عطي","عطي"],L=>/^(?:لل|ل|على|علي)/.test(L[0])&&somebody(L[0]==="علي"?L[1]:L[0].replace(/^لل/,"ال"))&&L.slice(1,3).some(w=>/^ب..+/.test(w)&&THING(w.replace(/^ب/,""))),(T,i)=>{let k=i+1;if(T[k].w==="علي"){T[k].w="بس";k++}T[k].w=T[k].w.replace(/^لل/,"ال");for(let j=k+1;j<k+3&&T[j];j++)if(/^ب..+/.test(T[j].w)&&THING(T[j].w.slice(1))){T[j].w=T[j].w.slice(1);break}}],
   // «سحبت الفيش»: unplugged
   [vf("سحب|شل|شيل|نزع|طلع|فكي|قطع","سحب|شيل|نزع|طلع|فك|قطع"),["فصل","فصل"],L=>/^(?:فيش|فيشه|القابس|قابس|فيوز)$/.test(bw(L[0]))],
   // «كملت التقرير بالورقة»: writes it · «كملت الاجتماع», «كملت أصعد»: goes on with it, nothing of its own to see
   [vf("كمل|خلص|سوي|عدت|عيد","كمل|خلص|سوي|عيد"),["كتب","كتب"],L=>hs(L,/^(?:تقرير|عرض|واجب|بحث|كلام|ملف|رساله|حل)$/,2)&&hs(L,/^(?:ورقه|قلم|ورق|اوراق|دفتر|ورقتي)$/)],
   [vf("كمل|واصل","كمل|واصل"),["بس","بس"],L=>!L.some(w=>/^(?:ال)?(?:ناقه|جمل|بعير|حصان|سيكل|دراجه|دباب|بسكليت)$/.test(w))&&!/^(?:تقطيع|قص|تنظيف|كنس|غسيل|مسح)$/.test(L[0]||"")&&(!L[0]||FORM.has(L[0])||/^(?:ال)?(?:اجتماع|حفله|عرس|زواج|شغل|شغله|مباراه|دبكه|رقص|سوالف|طريق|طريقي|مشوار|دوام|عزيمه|عشا|غدا|فطور|كلام|كلامي|عليه|معه|معهم|عادي|يومي|رحله)$/.test(L[0])),(T,i)=>{T[i].x=1}],
   // «دفعت نص المبلغ»: pays
   [vf("دفع","دفع"),["سدد","سدد"],L=>hs(L,/^(?:مبلغ|فاتوره|حساب|فلوس|كاش|قسط|ثمن|سعر|ريال|ريالات|باقي|قيمه|مهر|غرامه|مخالفه|رسوم|تكلفه|بقشيش|مدى|فيزا|بطاقه|بطاقتي|حق|له|لهم|لها|عنه|عنهم)$/,3)],
   // «غطيت على الصوت بالطبل»: louder than it
   [vf("غطي|شوش","غطي|شوش"),["طبل","طبل"],L=>/^(?:علي|عن)$/.test(L[0])&&/^(?:صوت|صوته|صوتهم|ازعاج|طنين|صراخ|نغمه|كلامه|ضجه)$/.test(bw(L[1]))&&hs(L.slice(2),/^(?:طبل|طبله|سطل|قدر|صحن|غطا|ملعقه|طار|دف)$/)],
   [vf("غطي|شوش","غطي|شوش"),["غني","غني"],L=>/^(?:علي|عن)$/.test(L[0])&&/^(?:صوت|صوته|صوتهم|ازعاج|طنين|صراخ|نغمه|كلامه|ضجه)$/.test(bw(L[1]))],
   // «سوينا موسيقى»: plays
   [vf("سوي|عمل","سوي|اعمل|عمل"),["غني","غني"],L=>/^(?:موسيقي|طرب|شيله|اغنيه|جو|زفه|سامري)$/.test(bw(L[0]))],
   // «مديت حبل حول الطاولات»: ties it round them
   [vf("مدي|شدي|فرد","مد|شد|فرد"),["ربط","ربط"],L=>/^(?:حبل|خيط|سلك|شريط)$/.test(bw(L[0]))&&L.slice(1,3).some(w=>/^(?:حول|بين|حوالين|من)$/.test(w))],
   // «عكست الضوء بالمراية على العروس», «وجهت الكشاف عليها»: lights her up
   [vf("عكس|وجهي|وجه|سلط|صوب","عكس|وجه|سلط|صوب"),["نور","نور"],L=>hs(L,/^(?:ضوء|ضو|نور|شمس|ليت|كشاف|فلاش|اضاءه|سراج|فانوس|لمبه|اناره)$/,2),(T,i)=>{for(let j=i+1;j<i+3&&T[j];j++)if(/^(?:ال)?(?:ضوء|ضو|نور|شمس)$/.test(T[j].w)&&/^ب/.test((T[j+1]||{}).w||""))T[j].w="بس"}],
   // «شربت المدير موية»: gives him to drink · «شربت الموية بالكلينكس»: soaks it up
   [vf("شرب","شرب"),["عطي","عطي"],(L,w)=>somebody(L[0])&&L.length>1||/(?:ه|ها|هم)$/.test(w)&&!!L[0]&&!!THING(L[0])],
   [vf("شرب","شرب"),["نشف","نشف"],L=>hs(L.slice(1),/^(?:كلينكس|منديل|مناديل|فوطه|منشفه|اسفنجه|قطن|شماغ|جرايد|خبز|ورق|شراب)$/)],
   // «يدور غيري»: looks for somebody else
   [/^([وف]?)(?:(?!)()|([يت])(?:دور))(ه|ها|هم)?$/,["روح","روح"],L=>/^(?:غيري|غيره|غيرنا|احد|واحد|حد)$/.test(L[0]||"")],
   // «طلبت السماح»: says sorry
   [vf("طلب","طلب"),["اعتذر","عتذر"],L=>/^(?:سماح|سموحه|عذر|معذره|عفو|مغفره)$/.test(bw(L[0]))],
   // «احتمينا تحت الشمسية»: opens it over himself
   [vf("احتمي|درع|تدرع|استظل|استظلي|تخبي|تظلل|توقي|دخل|قعد|جلس|وقف","حتمي|ستظل|دخل|قعد|جلس|وقف"),["فتح","فتح"],L=>/^(?:تحت|ب.+)$/.test(L.find(w=>w!=="كلنا")||"")&&hs(L,/^(?:شمسيه|مظله|شمسيتي)$/),(T,i)=>{for(let j=i+1;j<i+4&&T[j];j++)if(T[j].w==="تحت")T[j].w="بس"}],
   // «غرفت لهم أكل»: gives out · «سقيتهم موية»: to drink
   [vf("غرف","غرف"),["قدم","قدم"],L=>/^(?:لهم|له|لها|للضيوف|للناس|للكل)$/.test(L[0]||"")],
   [vf("سقي|سق","سقي|سق"),["عطي","عطي"],(L,w)=>/(?:هم|ه|ها)$/.test(w)||somebody(L[0]||"")||beast(L[0]||"")],
   [vf("طلع|نزل|غرف|سوي","طلع|نزل"),["قدم","قدم"],L=>/^(?:لهم|له|لها|للضيوف|للناس|للضيف|للمعازيم)$/.test(L[0]||"")&&!!THING(L[1]||"")&&EATS.test(bw(L[1]))],
   // «طلعت البوصلة», «طلعت صحن ثاني»: out of his bag
   [vf("طلع","طلع"),["جب","جيب"],L=>!!THING(L[0]||"")&&!OUTW.test(L[1]||"")&&!/^(?:ال)?(?:سلم|درج|جبل|نخله|شجره|عمود|سور|برج|سطح|مسمار|قرد|قطه|ثعبان|حمار|كلب|ورقه|خبز|توست|خبزه|جوال|يد|مفتاح|سياره|ناقه|جمل)/.test(L[0])&&(/^(?:ثاني|ثانيه|جديد|جديده)$/.test(L[1]||"")||L.length<2&&/^ال(?:بوصله|عدسه|كشاف|خريطه|نظاره|كتاب)$/.test(L[0]))],
   // «قلبت البطاطس بعصا»: turns what is cooking · «قلبتها كرك»: makes it into that
   [vf("قلب","قلب"),["حرك","حرك"],L=>/^(?:ال)?(?:بطاطس|لحم|دجاج|بيض|شاورما|اكل|رز|عجه|كباب)$/.test(L[0]||"")&&L.some(w=>/^ب..+/.test(w))],
   [vf("قلب","قلب"),["سوي","سوي"],(L,w)=>/ها$/.test(w)&&/^(?:كرك|شاي|قهوه|عصير|حلا|كابتشينو|لاتيه)$/.test(L[0]||"")],
   [vf("عدل","عدل"),["سوي","سوي"],L=>/^(?:ال)?(?:كرك|شاي|قهوه)$/.test(L[0]||"")],
   // «أدفع عني», «بكرة أدفع»: money
   [vf("دفع","دفع"),["سدد","سدد"],(L,w,P)=>/^(?:عني|عنك|عنه|عنهم|عنا|كاش|نقد|نقدي)$/.test(L[0]||"")||!L.length&&/^(?:بكره|غدا|بعدين|راح|ابي|ابغي|ادفعلك)$/.test(P||"")],
   // «نفست الكفرات»: lets the air out
   [vf("نفس|نسم|فضي|فرغ|خفف|نقص|طلع","نفس|نسم|فرغ|خفف|نقص|طلع"),["نفخ","نفخ"],(L,w0)=>{const k=L.findIndex(w=>/^(?:ال)?(?:كفر|كفرات|كفرين|عجلات|عجله|كفره|كفراتها|كفراته|تواير)$/.test(w));return k===0&&/نفس|نسم|فضي/.test(w0)||k>0&&k<5&&L.slice(0,k).some(w=>/^(?:ال)?(?:هوا|هواء|ضغط)$/.test(w))||/^(?:ال)?(?:بالون|بالونه)$/.test(L[0]||"")},(T,i)=>{for(let j=i+1;j<i+6&&T[j]&&!/كفر|عجل|تواير|بالون/.test(T[j].w);j++)T[j].w="بس"}],
   // «دعست ومشت»: on the gas · «دعست النمل»: treads on them
   [vf("دعس|دوس","دعس|دوس"),["سق","سوق"],L=>!L.length||/^(?:بنزين|علي)$/.test(L[0])&&(L[0]!=="علي"||/بنزين/.test(L[1]||""))],
   // «ثقلت الطاولة بحصاة»: puts it on her
   [vf("توسع|وسع","توسع|وسع"),["كبر","كبر"],L=>/^(?:ال)?(?:جزمه|حذا|حذاء|كندره|نعال|بوت)/.test(L[0]||"")],
   [vf("ثقل","ثقل"),["ثبت","ثبت"],L=>L.some(w=>/^ب..+/.test(w))],
   // «دقيت على الغطا بالملعقة»: makes a drum of it
   [vf("دقي|ضرب|خبط|طرق","دق|ضرب|خبط|طرق"),["طبل","طبل"],L=>/^(?:علي|فوق)$/.test(L[0]||"")&&/^(?:ال)?(?:غطا|غطاء|قدر|صحن|سطل|طاسه|صينيه|دله|تنكه|برميل)$/.test(L[1]||"")&&hs(L,/^(?:ال)?(?:ملعقه|عصا|ملاعق|خاشوقه|قفشه|كفشه|عصايه)$/,5)],
   // «نزلت من الشباك بالحبل»: down the rope
   [vf("نزل|طلع|هرب","نزل|طلع|هرب"),["تسلق","تسلق"],(L,w)=>!/(?:هم|ه|ها)$/.test(w)&&/^(?:من|ب.+)$/.test(L[0]||"")&&hs(L,/^(?:ال)?(?:حبل|حبال)$/,4)&&!L.some(w=>somebody(w))],
   // «طيرت الورق بالمهفة»
   [vf("طير","طير"),["هوي","هوي"],L=>hs(L,/^(?:ال)?(?:مهفه|مروحه|هفافه|كرتونه|مهفتي)$/,4)],
   [vf("انسحب|تسلل|انسليت","نسحب|تسلل"),["هرب","هرب"],()=>true],
   [vf("مدي","مد"),["اخذ","اخذ"],L=>/^(?:يدي|ايدي|يديني)$/.test(L[0]||"")],
   [vf("قرب","قرب"),["حطي","حط"],L=>L.slice(1,3).includes("من"),(T,i)=>{for(let j=i+1;j<i+4&&T[j];j++)if(T[j].w==="من")T[j].w="عند"}],
   [vf("اعترض","عترض"),["تكلم","تكلم"],()=>true],
   [vf("اشتغل|شتغل","شتغل"),["استخدم","ستخدم"],L=>/^ب..+/.test(L[0]||"")&&!!THING(bw(L[0]))],
   [vf("رغي|رغو","رغي|رغو"),["غسل","غسل"],L=>L.length>0],
   [vf("صفي","صفي"),["صبي","صب"],L=>/^(?:ال)?(?:قهوه|شاي|كرك|حليب|مويه|عصير|لبن)$/.test(L[0]||"")],
   [vf("كمل|واصل","كمل|واصل"),["نم","نام"],L=>/^(?:ال)?(?:نوم|نومي|نومتي|نومه)$/.test(L[0]||""),(T,i)=>{T[i+1].w="شوي"}],
   [vf("حطي","حط"),["نور","نور"],L=>/^(?:ال)?(?:فلاش|كشاف|ليت|نور)$/.test(L[0]||"")&&/^(?:قدام|علي|صوب|امام)$/.test(L[1]||"")],
   // «ربطت حبل بدال السلسلة»: the chain is what he has not got
   [vf("ربط|ثبت","ربط|ثبت"),["ربط","ربط"],L=>L.slice(1,4).some((w,j,a)=>/^(?:بدال|بدل|مكان)$/.test(w)&&/^(?:ال)?(?:سلسله|مسمار|برغي|صمغ|حبل|لزق|مشبك)$/.test(a[j+1]||"")),(T,i)=>{for(let j=i+1;j<i+5&&T[j];j++)if(/^(?:بدال|بدل|مكان)$/.test(T[j].w)){T[j].w="علي";break}}],
   // «كفيت السطل على الثعلب»: over him
   [vf("كفي|كبي","كف"),["حطي","حط"],L=>/^(?:ال)?(?:سطل|كرتون|صندوق|قدر|صحن|كوب|كاس|سله)$/.test(L[0]||"")&&/^(?:علي|فوق)/.test(L[1]||"")],
   // «تلثمت بالشماغ»: wears it · «دفيتهم بالفوط»: covers them
   [vf("تلثم|تلطم|تلفلف","تلثم|تلطم"),["لبس","لبس"],L=>/^ب/.test(L[0]||""),(T,i)=>{T[i+1].w=T[i+1].w.replace(/^ب(?=ال)|^ب/,"")}],
   [vf("دفي","دفي"),["غطي","غطي"],L=>hs(L,/^(?:ال)?(?:فوط|فوطه|فوطتي|بطانيه|بطانيات|شماغ|شماغي|جاكيت|فروه|بشت|لحاف|شمغ)$/,2)],
   // «قومتهم بالمكبر»: wakes them
   [vf("قوم","قوم"),["صحي","صحي"],L=>hs(L,/^(?:ال)?(?:مكبر|طبل|طبله|منبه|بوري|صوت|جرس|مويه|هز)$/,2)],
   // «رجعنا السفرة»: sets it up again
   [vf("رجع","رجع"),["رتب","رتب"],L=>/^(?:ال)?(?:سفره|ترتيب|صفوف)$/.test(L[0]||"")],
   // «شلت المحروق»: cuts the burnt part off
   [vf("شل|شيل|كشط|كحت","شيل|شل|كشط"),["قص","قص"],L=>/^(?:ال)?(?:محروق|محترق|حرق|محروقه|طبقه)$/.test(L[0]||"")],
   // «سكرت الشق باللزق»: tapes it
   [vf("سكر|قفل","سكر|قفل"),["لزق","لزق"],L=>/^(?:ال)?(?:شق|خرم|فتحه|ثقب|حفره|شقوق)$/.test(L[0]||"")&&hs(L,/^(?:ال)?(?:لزق|لاصق|تيب|شطرطون|شريط|علك|علكه|لبان)$/,5)],
   // «علقت اللوحة بشريط بدال المسمار»: tapes it up; there is no nail
   [vf("علق","علق"),["لزق","لزق"],L=>hs(L,/^(?:ال)?(?:شريط|لزق|لاصق|تيب|شطرطون|علك|علكه|لبان|صمغ)$/,4),(T,i)=>{for(let j=i+1;j<i+6&&T[j];j++)if(/^(?:بدال|بدل|مكان)$/.test(T[j].w)){T[j].w="شوي";if(T[j+1])T[j+1].w="شوي"}}],
   // «دفيت الموية بالمكنسة»: sweeps it off
   [vf("دف|دفي|طرد","دف|طرد"),["كنس","كنس"],L=>/^(?:ال)?(?:مويه|ماء|مطر|رمل|تراب|وصخ|قزاز|زجاج|غبار)$/.test(L[0]||"")&&hs(L,/^(?:ال)?(?:مكنسه|ممسحه|مكشطه)$/,7),(T,i)=>{for(let j=i+2;j<i+5&&T[j];j++)if(/^(?:اللي|الي)$/.test(T[j].w))T[j].w="شوي"}],
   // «كبست المغسلة بالشفاط»
   [vf("كبس","كبس"),["شفط","شفط"],L=>hs(L,/^(?:ال)?(?:شفاط|شفاطه|مكبس|كباسه|سلاكه)$/,4)],
   [vf("سلك","سلك"),["فتح","فتح"],L=>/^(?:ال)?(?:مغسله|مجري|بالوعه|ماسوره|انبوب|حمام)$/.test(L[0]||"")||/^ب/.test(L[0]||"")],
   // «ربطت الماسورة بالحبل»: with a rope there is nothing to screw
   [vf("وقف","وقف"),["تسلق","تسلق"],L=>/^(?:علي|فوق)$/.test(L[0]||"")&&/^(?:ال)?(?:لوح|خشب|خشبه|كرسي|صندوق|بلكه|طوبه|طاوله|سطل|كرتون)$/.test(L[1]||"")],
   // «كملت تقطيع»: goes on cutting
   [vf("كمل|واصل|بدي","كمل|واصل|بدي"),["قطع","قطع"],L=>/^(?:ال)?(?:تقطيع|قص)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   [vf("كمل|واصل|بدي","كمل|واصل|بدي"),["نظف","نظف"],L=>/^(?:ال)?(?:تنظيف|كنس|غسيل|مسح)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   // «كملنا المشوار على الناقة», «لحقتهم على الناقة»
   [vf("كمل|لحق|روح|رح|جي|مشي|سافر|وصل|طلع|هرب","كمل|لحق|روح|رح|جي|مشي|سافر|وصل"),["ركب","ركب"],L=>{const j=L.findIndex(w=>/^(?:علي|فوق)$/.test(w));if(L.some(w=>somebody(w)&&!beast(w)))return false;return j>=0&&j<3&&/^(?:ال)?(?:ناقه|جمل|بعير|حصان|سيكل|دراجه|دباب|بسكليت)$/.test(L[j+1]||"")},(T,i)=>{let j=i+1;while(T[j]&&!/^(?:علي|فوق)$/.test(T[j].w))j++;if(j===i+1||!T[j+1])return;const a=T[j+1].w;for(let z=i+3;z<=j+1;z++)T[z].w="شوي";T[i+1].w="علي";T[i+2].w=a}],
   // «برّكت الناقة على طرفها»: brings her there to sit
   [vf("برك|نوخ","برك|نوخ"),["جب","جيب"],L=>/^(?:ال)?(?:ناقه|جمل|بعير)$/.test(L[0]||"")],
   [vf("ضيف","ضيف"),["عطي","عطي"],L=>L.length>1&&L.some(w=>EATS.test(bw(w)))&&/^(?:ال|كل)/.test(L[0])],
   [vf("قهوي","قهوي"),["عطي","عطي"],()=>true],
   // «وسويت لهم مهرج»: he is the clown
   [vf("سوي|عمل","سوي|اعمل|عمل"),["رقص","رقص"],L=>L.slice(0,3).some(w=>/^(?:ال)?(?:مهرج|اراجوز|مهرجين)$/.test(w)),(T,i)=>{for(let j=i+1;j<i+4&&T[j];j++)if(/مهرج|اراجوز/.test(T[j].w))T[j].w="بس"}],
   // «أتكلم بالجوال»: on the phone
   [vf("تكلم|سولف|كلم","تكلم|سولف"),["اتصل","تصل"],L=>/^ب(?:ال)?(?:جوال|تلفون|هاتف|نوكيا)(?:ي)?$/.test(L[0]||"")],
   // «... وفكيت», nothing after it: he got away
   [/^([وف]?)(?:(?:فكي|شرد|انحاش|انحش|نحش)(ت|نا)|([ان]?)(?:نحاش|شرد))$/,["هرب","هرب"],L=>!L.length||/^(?:منه|منها|منهم)$/.test(L[0])],
   // «دخلت داخل الكرتون»: hides in it
   [vf("دخل|نطي","دخل"),["تخبي","تخبي"],L=>/^(?:داخل|في|وسط|تحت)$/.test(L[0]||"")&&/^(?:كرتون|صندوق|سطل|كيس|برميل|طاوله|سرير|بطانيه)$/.test(bw(L[1]))||/^(?:ال|لل|ب)?(?:كرتون|صندوق|برميل)$/.test(L[0]||"")&&L.length<2],
   // «جيت بالناقة»: on her back
   [vf("جي|رح|مشي|وصل|لحق|سافر","جي|روح|مشي"),["ركب","ركب"],L=>/^ب(?:ال)?(?:ناقه|جمل|بعير|حصان|سيكل|دراجه|دباب|بسكليت|تاكسي)$/.test(L[0]||""),(T,i)=>{T[i+1].w=T[i+1].w.replace(/^ب/,"")}],
   [vf("دهن","دهن"),["زيت","زيت"],L=>L.slice(0,3).some(w=>/^(?:ب?ال|ب)?زيت$/.test(w))&&!/^زيت/.test(L[0])],
   // ---- what two hundred and forty answers in everyday Saudi got wrong ----
   // «قطعت الإشارة»: drives through the red, nobody cuts the light down
   [vf("قطع|كسر|فوت|تجاوز|عدي","قطع|كسر|فوت|تجاوز|عدي"),["سق","سوق"],L=>/^(?:ال)?(?:اشاره|اشارات)$/.test(L[0]||"")&&!/^ب/.test(L[1]||""),(T,i)=>{T[i+1].w="بس"}],
   // «اصرف السيارات بالعلم»: directs them · «صرفته بأدب»: sends him off · «صرفت ألف»: pays
   [vf("صرف|مشي|سير","صرف|مشي|سير"),["نظم","نظم"],L=>/^(?:ال)?(?:سيارات|سير|مرور|زحمه|ناس|طابور|صفوف|دور)$/.test(L[0]||"")],
   [vf("صرف","صرف"),["سدد","سدد"],L=>hs(L,/^(?:ال)?(?:فلوس|ريال|ريالات|الف|الاف|راتب|مبلغ|كاش|ميه|خمسين)$/,3)],
   [vf("صرف","صرف"),["طرد","طرد"],(L,w)=>/(?:ه|ها|هم)$/.test(w)||somebody(L[0]||"")],
   // «ضغطت الزر»: presses it · «دقيت على الدعم الفني»: rings them up
   [vf("ضغط|كبس|دعس|دس|داس|ضرب|دقي","ضغط|كبس|دعس|دوس|ضرب|دق"),["شغل","شغل"],L=>{const k=/^(?:علي)$/.test(L[0]||"")?1:0;return/^(?:ال)?(?:زر|زرار|ازرار|زراير|بوتون|سويتش)$/.test(L[k]||"")},(T,i)=>{const k=T[i+1].w==="علي"?i+2:i+1;if(k>i+1)T[i+1].w="بس";T[k].w=T[k+1]&&/^(?:ال)?(?:طوارئ|مصعد|اصنصير|جرس|تشغيل|مكيف|باب|جهاز|ماكينه)$/.test(T[k+1].w)&&/^(?:ال)?(?:مصعد|اصنصير|مكيف|باب|جهاز|ماكينه)$/.test(T[k+1].w)?"بس":"بس"}],
   [vf("دقي|رنن|رني","دق|رن"),["اتصل","تصل"],L=>L[0]==="علي"&&!!L[1]&&!THING(L[1])&&!/^(?:ال)?(?:باب|بيبان|طاوله|خشب|خشبه|لوح|شباك|زجاج|قزاز|جدار|مسمار|كبوت|غطا|ارض|راس|صدر|ظهر|كتف|تلفزيون|شاشه|جهاز|مكيف|مكينه|صحن|سطح|كرسي|سياره|جرس)/.test(L[1])],
   // «رفعت صوتي»: shouts · «صحت عليهم»
   // «ذريت رمل» sprinkles · «قشيت الزجاج» sweeps · «دحست اللوح تحت الكفر» shoves it in · «دوست على اللوح» steps on it · «غميت عيوني» covers them
   [vf("ذري|ذرذر|نثر","ذر|ذرذر|نثر"),["رش","رش"],L=>L.length>0&&!/^(?:ه|ها|دموع|دمع)$/.test(L[0])],
   [vf("قشي|قشقش|قمي","قش|قشقش|قم"),["كنس","كنس"],L=>L.length>0],
   [vf("دحس|دحش|دس|دسي","دحس|دحش|دس"),["حطي","حط"],L=>L.slice(1,4).some(w=>/^(?:تحت|تحته|تحتها|في|فيه|فيها|بين|ورا|داخل|جوا)$/.test(w))],
   [vf("دوس","دوس"),["وقف","وقف"],L=>/^(?:علي|فوق)$/.test(L[0]||"")&&/^(?:ال)?(?:لوح|خشب|خشبه|سجاده|فوطه|منشفه|كرتون|ثلج)$/.test(L[1]||"")],
   [vf("غمي","غم"),["غطي","غطي"],L=>L.length>0],
   [vf("زلق","زلق"),["زيت","زيت"],L=>L.slice(0,3).some(w=>/^ب?(?:ال)?زيت$/.test(w))],
   [vf("رفع|علي","رفع|علي"),["صرخ","صرخ"],L=>/^(?:صوتي|صوتنا|حسي|حسنا)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   [/^([وف]?)(?:(?:صح)(ت|نا)|([ان])(?:صيح))()$/,["صرخ","صرخ"],L=>!L.length||/^(?:علي|عليه|عليهم|عليها|ب.+|في|فيه|فيهم|لل.+|ل.+|يا)$/.test(L[0])],
   // «حكيت ثوبه بالثلج»: rubs it
   [vf("حكي","حك"),["فرك","فرك"],L=>!/^(?:له|لها|لهم|لل.+|مع|معه|معها|معهم|عن|قصه|نكته|سالفه)$/.test(L[0]||"")&&(/^(?:ال)?(?:ثوب|ثوبه|ثوبي|فستان|فستانها|قماش|قميص|بقعه|طبقه|محروق|صدا|عدسه|زجاج)$/.test(L[0]||"")||L.slice(1,4).some(w=>/^ب..+/.test(w)&&THING(w.replace(/^ب/,""))))],
   // «وزعت النور عليهم»: lights them up
   [vf("وزع|نشر|رمي|لف","وزع|نشر|رمي"),["نور","نور"],L=>/^(?:ال)?(?:نور|ضوء|ضو|اضاءه|ليت)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   // «خضت بالموية», «عديت عليه»: walks
   [vf("خضي|خض|خاض","خوض|خاض"),["مشي","مشي"],L=>/^(?:ب|في|وسط|داخل)/.test(L[0]||"")&&hs(L,/^(?:ال)?(?:مويه|ماء|بركه|سيل|وحل|طين|مطر|زحمه|رمل)$/,2)],
   [vf("عدي","عدي"),["مشي","مشي"],L=>!L.length||/^(?:علي|عليه|عليها|من|فوق|فوقه|فوقها|جنب|بين|بالسلامه|ال(?:شارع|طريق|رمل|مويه|بركه|حفره|زحمه|باب|جسر|سيل))/.test(L[0])],
   // «احتميت بالغطاء», «درعت بالصينية»: holds it up between him and it
   [vf("احتمي|درع|تدرع|توقي","حتمي|درع|توقي"),["غطي","غطي"],L=>/^ب(?:ال)?(?:غطا|غطاء|غطاه|صينيه|صحن|طوفريه|لوح|لوحه|باب|كرتون|كرتونه|مخده|شنطه|كرسي|منشفه|فوطه|بشت|بطانيه|ترس)$/.test(L[0]||"")],
   // «خففتها بالحليب»: milk into it
   [vf("خفف","خفف"),["صبي","صب"],L=>/^ب(?:ال)?(?:مويه|ماء|حليب|لبن|عصير|كريمه|ثلج)$/.test(L[0]||""),(T,i)=>{T[i+1].w=T[i+1].w.replace(/^ب(?:ال)?/,"")}],
   // «خففت القهوة بالموية»: water into the coffee
   [vf("خفف","خفف"),["حطي","حط"],L=>L.length>1&&/^ب..+/.test(L[1])&&/^(?:ال)?(?:قهوه|كرك|شاي|عصير|حليب|مرق|شوربه|ملح|صبغه|دهان|لبن)$/.test(L[0]),(T,i)=>{const y=T[i+2].w.replace(/^ب(?:ال)?/,"");T[i+2].w="ب"+T[i+1].w;T[i+1].w=y}],
   [vf("خفف|وطي|قصر","خفف|وطي"),["سكر","سكر"],L=>/^(?:ال)?(?:صوت|سماعه|سماعات|مكبر)$/.test(L[0]||"")],
   [vf("خفف|هدي","خفف|هدي"),["وقف","وقف"],L=>/^(?:ال)?(?:سرعه)$/.test(L[0]||"")],
   // «ضبطت لهم الإيقاع بالطبل»: plays it
   [vf("ضبط|زبط|مشي|مسك|سوي","ضبط|زبط|مشي|مسك|سوي"),["طبل","طبل"],L=>L.slice(0,2).some(w=>/^(?:ال)?(?:ايقاع|ايقاعات|لحن|نغمه|دقه)$/.test(w)),(T,i)=>{for(let j=i+1;j<i+3;j++)if(T[j]&&/ايقاع|لحن|نغمه|دقه/.test(T[j].w))T[j].w="بس"}],
   // «رقيت الجيب فوق لوح»: he puts it up there; only people are prayed over
   [vf("رقي|ارقي","رقي"),["رفع","رفع"],L=>!!L[0]&&/^ال/.test(L[0])&&(VEHW.test(bw(L[0]))||!somebody(L[0]))&&!/^ال(?:سلم|درج|سطح|جبل|شجره|نخله|عمود)/.test(L[0])],
   [vf("رقي","رقي"),["صعد","صعد"],L=>/^(?:علي|فوق|ال(?:سلم|درج|سطح|جبل|شجره|نخله|عمود))/.test(L[0]||"")],
   // «وصلت أسطوانة جديدة»: fits it
   [vf("وصل","وصل"),["ركب","ركب"],L=>/^(?:ال)?(?:اسطوانه|انبوبه|منظم|خرطوم|لي|ليور|انبوب|ماسوره|دبه|دافور)$/.test(L[0]||"")],
   [vf("وصل","وصل"),["شبك","شبك"],L=>/^(?:ال)?(?:سلك|اسلاك|كيبل|كيابل|شاحن|فيش|فيشه|بطاريه|اشتراك|كهرب|كهربا|جهاز|لابتوب|سماعه|مايك|جوال|بروجكتر|باور|باوربانك|نت|واي)$/.test(L[0]||"")],
   // «سكّته بحلاوة»: gives him one
   [vf("سكت|هدي|راضي|رضي|سلي|لهي|الهي|طيب","سكت|هدي|راضي|سلي|لهي"),["عطي","عطي"],(L,w)=>/(?:ه|ها|هم)$/.test(w)&&/^ب..+/.test(L[0]||"")&&(EATS.test(bw(L[0]))||/^ب(?:ال)?(?:حلاوه|حلاوي|حلويات|شوكولاته|شيبس|علكه|علك|ايسكريم|لعبه|دبدوب|ببسي|كاكاو)$/.test(L[0])),(T,i)=>{T[i+1].w=T[i+1].w.replace(/^ب(?:ال)?/,"")}],
   [vf("سكت|هدي|راضي|رضي","سكت|هدي|راضي"),["عطي","عطي"],L=>somebody(L[0]||"")&&/^ب..+/.test(L[1]||"")&&(EATS.test(bw(L[1]))||/^ب(?:ال)?(?:حلاوه|حلاوي|حلويات|شوكولاته|شيبس|علكه|علك|ايسكريم|لعبه|دبدوب|ببسي|كاكاو)$/.test(L[1])),(T,i)=>{T[i+2].w=T[i+2].w.replace(/^ب(?:ال)?/,"")}],
   // «صفيت السيارة على جنب»: parks · «صفيت الكراسي»: in a row
   [vf("صفي|صف","صف"),["وقف","وقف"],L=>VEHW.test(bw(L[0]||""))],
   [vf("صفي|صف","صف"),["رتب","رتب"],L=>/^ال/.test(L[0]||"")&&!EATS.test(bw(L[0]))],
   [vf("رفع|رجع|شغل|ريست","رفع|رجع|شغل"),["شغل","شغل"],L=>/^(?:ال)?(?:قاطع|قواطع|فيوز|فيوزات|بريكر|طبلون)$/.test(L[0]||"")],
   [vf("نزل|طفي|سكر","نزل|طفي|سكر"),["طفي","طفي"],L=>/^(?:ال)?(?:قاطع|قواطع|فيوز|فيوزات|بريكر|طبلون)$/.test(L[0]||"")],
   // «عطيتها كف»: slaps it · «رجعت الملف من السلة»: gets it back · «غمضت عيوني» · «مشيت على النجوم»: reads them
   [vf("عطي|اعطي","عطي"),["كفخ","كفخ"],L=>/^(?:كف|كفخه|كفين|صفعه|طراق|بوكس|بكس|ضربه|لكمه|خبطه)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   [vf("عطي|اعطي","عطي"),["رفس","رفس"],L=>/^(?:رفسه|شوته|ركله|جلته|دعسه)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   [vf("رجع|استرجع|استعد","رجع|سترجع"),["جب","جيب"],L=>/^ال(?:ملف|ملفات|صور|رساله|ايميل|عرض|نسخه|حساب)$/.test(L[0]||"")],
   [vf("غمض","غمض"),["غطي","غطي"],L=>/^(?:عيوني|عيني)$/.test(L[0]||"")],
   [vf("مشي|تبع|اهتدي|استدل","مشي|تبع|هتدي|ستدل"),["طالع","طالع"],L=>L.slice(0,2).some(w=>/^(?:ب)?ال(?:نجوم|نجمه|بوصله|خريطه|قمر)$/.test(w))],
   // «وخرت الطاولة عن المكيف»: moves it, nobody is sent away
   [vf("وخر|زحي|زح|بعد|ابعد|زاح|ازح","وخر|زح|بعد|زيح"),["نقل","نقل"],L=>/^ال/.test(L[0]||"")&&!somebody(L[0])&&!beast(L[0])&&L.slice(1,3).some(w=>/^(?:عن|من)$/.test(w))&&!/^ال(?:رمل|تراب|غبار|مويه|ثلج|قزاز|زجاج)$/.test(L[0])],
   [vf("وخر|زحي|زح|بعد|ابعد|زاح|ازح","وخر|زح|بعد|زيح"),["كنس","كنس"],L=>/^ال(?:رمل|تراب|غبار|ثلج|قزاز|زجاج)$/.test(L[0]||"")],
   // ---- and what two hundred and sixty more, in heavier talk, got wrong ----
   // «نقزت من بلكة لبلكة»: jumps; he frightens nobody · «سحبت» and nothing after it: he is off · «افتكيت»: free at last
   [vf("نقز|نقزي","نقز"),["نطي","نط"],(L,w)=>!/(?:ه|ها|هم)$/.test(w)&&(!L.length||/^(?:من|علي|فوق|في|عن|لل?.+|بعيد|تحت|بال.+|مع|الي)$/.test(L[0])&&!somebody(L[0]))],
   [vf("سحب","سحب"),["هرب","هرب"],(L,w)=>!L.length&&!/(?:ه|ها|هم)$/.test(w)],
   [vf("افتكي|افتك|ارتح","فتك|رتاح"),["فرح","فرح"],L=>!L.length||/^(?:منه|منها|منهم)$/.test(L[0])],
   [vf("شري|اشتري","شري|شتري"),["سدد","سدد"],L=>/^(?:منه|منها|منهم)$/.test(L[0]||""),(T,i)=>{T[i+1].w={"منه":"له","منها":"لها","منهم":"لهم"}[T[i+1].w]}],
   // «دفعت بالقطارة»: paid · «جربت البطاقة»: pays again
   [vf("دفع","دفع"),["سدد","سدد"],L=>/^ب..+/.test(L[0]||"")&&!/^ب(?:ال)?(?:يد|ايد|قو|كل|كتف|رجل|رجول|ظهر|شوي|هدو|راح|راس|جسم|عصا|جدار|لوح|خشب|عمود|دركسون|سياره)/.test(L[0])],
   [vf("جرب","جرب"),["سدد","سدد"],L=>/^(?:ال)?(?:بطاقه|بطاقتي|بطاقات|شبكه|مدي|فيزا)$/.test(L[0]||"")],
   // «نزلت السرعة بالقير»: brakes · «سحبت الجلنط»
   [vf("نزل|هدي|بطي","نزل|هدي"),["وقف","وقف"],L=>/^(?:ال)?سرعه$/.test(L[0]||"")],
   [vf("سحب|رفع|شدي|شد|ضرب|مسك","سحب|رفع|شد"),["وقف","وقف"],L=>/^(?:ال)?(?:جلنط|هندبريك|هاندبريك|هندبرك|جلنطي)$/.test(L[0]||"")||L[0]==="بريك"&&/^ال?يد$/.test(L[1]||""),(T,i)=>{T[i+1].w="السياره";if(T[i+2]&&/^ال?يد$/.test(T[i+2].w))T[i+2].w="بس"}],
   // «ناديت على السواقين واحد واحد», «رصيت الأطفال في صف»: puts them in order
   [vf("نادي|اشر|صفر|لوح","نادي|اشر|صفر|لوح"),["نظم","نظم"],L=>L.slice(0,2).some(w=>/^(?:ال|لل)(?:سواقين|سيارات|سايقين|سواويق)$/.test(w))],
   [vf("رصي|رص|صفي|صف|رتب|وقف","رص|صف|رتب|وقف"),["نظم","نظم"],L=>/^(?:ال)(?:اطفال|بزران|عيال|ناس|ضيوف|معازيم|زباين|زبائن|سيارات|ورعان|موظفين|شباب)$/.test(L[0]||"")&&L.slice(1,4).some(w=>/^(?:صف|طابور|سرا|بالدور|بالصف|بالطابور|دور|صفوف|ورا)$/.test(w)),(T,i)=>{for(let j=i+2;j<i+5&&T[j];j++)if(/^(?:في|علي|ب|صف|طابور|سرا|دور|صفوف|بالصف|بالدور|بالطابور)$/.test(T[j].w))T[j].w="بس"}],
   // «دقيت لهم على الطبل»
   [vf("دقي|ضرب|خبط|طرق","دق|ضرب|خبط|طرق"),["طبل","طبل"],L=>L.slice(0,4).some((w,k,a)=>/^(?:ب)?(?:ال)?(?:طبل|طبله|طار|دف|زير)$/.test(w)&&(/^ب/.test(w)||/^(?:علي|ب)$/.test(a[k-1]||"")||k===0))],
   // «مشيت عليهم بتمر»: hands it round
   [vf("مشي|دري|در|لفي|مري|طفي|دور","مشي|دور|لف|مر|طوف"),["قدم","قدم"],L=>/^(?:علي|عليهم|عليه)$/.test(L[0]||"")&&L.slice(1,3).some(w=>/^ب..+/.test(w)&&EATS.test(bw(w))),(T,i)=>{for(let j=i+1;j<i+4&&T[j];j++){if(T[j].w==="عليهم")T[j].w="لهم";else if(T[j].w==="عليه")T[j].w="له";else if(T[j].w==="علي"){T[j].w="بس";if(T[j+1])T[j+1].w=T[j+1].w.replace(/^ال/,"لل")}else if(/^ب..+/.test(T[j].w)){T[j].w=T[j].w.replace(/^ب/,"");break}}}],
   // «دليت الناس على المخرج بالكشاف»: lights their way
   [vf("دلي|دل|ارشد|وجه","دل|رشد|وجه"),["نور","نور"],(L,w)=>(somebody(L[0]||"")||/^(?:ال)?(?:ناس|ضيوف|الكل|زباين)$/.test(L[0]||"")||/هم$/.test(w))&&hs(L,/^(?:كشاف|فلاش|شمعه|فانوس|سراج|ليت|نور|لمبه|جوال)$/,6)],
   // «شغلت الشفاط»: the fan in the wall, not the plunger
   [vf("شغل|فتح|ولع","شغل|فتح"),["شغل","شغل"],L=>/^(?:ال)?شفاط$/.test(L[0]||"")&&!hs(L,/^(?:مغسله|بالوعه|حمام|مجاري)$/),(T,i)=>{T[i+1].w="المروحه"}],
   // «شديت على الأنبوب باللزق»: tapes it · «تعلقت بالخيمة»: holds on · «شردت الكلاب»: sends them off
   [vf("شدي|شد|ثبت","شد|ثبت"),["لزق","لزق"],L=>hs(L,GLUE,5),(T,i)=>{if(T[i+1].w==="علي")T[i+1].w="بس"}],
   [vf("تعلق|تشبث|تشعبط","تعلق|تشبث"),["مسك","مسك"],L=>/^ب(?:ال)?(?:خيمه|عمود|باب|حبل|يد|ثوب|كرسي|طاوله|سياره|بشت)/.test(L[0]||""),(T,i)=>{T[i+1].w=T[i+1].w.replace(/^ب/,"")}],
   [vf("شرد|هجج|طير|طفش|كش","شرد|هجج|طير|طفش|كش"),["طرد","طرد"],L=>beast(L[0]||"")||/^(?:ال)?(?:كلاب|كلب|ثعلب|قطط|حمام|طيور|نمل|ذبان|غنم|قرود)$/.test(L[0]||"")],
   // «دسيت الفتق بالمخدة»: covers it · «نكشت الورقة العالقة»: pulls it out · «رميت»…
   [vf("دسي|دس|خبي|اخفي|خفي|ضيع","دس|خبي|خفي"),["غطي","غطي"],L=>/^(?:ال)?(?:فتق|شق|بقعه|خرم|جرح|كسر|فتحه|قهوه|وصخ)$/.test(L[0]||"")&&L.slice(1,4).some(w=>/^(?:ب.+|تحت|ورا)$/.test(w))],
   [vf("نكش","نكش"),["سحب","سحب"],L=>/^(?:ال)?(?:ورق|ورقه|اوراق)$/.test(L[0]||"")],
   [vf("طلع|هرب","طلع|هرب"),["تسلق","تسلق"],L=>L[0]==="من"&&/^(?:ال)?(?:سقف|فتحه|منور)$/.test(L[1]||"")],
   // «حطيته صامت»
   [vf("حطي|خلي|سوي","حط|خلي|سوي"),["طفي","طفي"],(L,w)=>{const k=/(?:ه|ها)$/.test(w)?0:1;return/^(?:صامت|سايلنت|هزاز|مود|ميوت)$/.test(L[k]||"")||L[k]==="علي"&&/^(?:ال)?(?:صامت|سايلنت|هزاز)$/.test(L[k+1]||"")},(T,i)=>{for(let j=i+1;j<i+4&&T[j];j++)if(/^(?:ال)?(?:صامت|سايلنت|هزاز|ميوت|علي)$/.test(T[j].w))T[j].w="بس"}],
   // «تكلمت بصوت عالي بدون مايك»
   [vf("تكلم|سولف|كمل|قل|قدم","تكلم|سولف|كمل"),["صرخ","صرخ"],L=>L.slice(0,4).some((w,k,a)=>/^ب?صوت$/.test(w)&&/^(?:عالي|قوي|مرتفع)$/.test(a[k+1]||"")||/^(?:بصوتي|بحسي)$/.test(w))||L[0]==="بدون"&&/^(?:ال)?(?:مايك|ميكروفون|سماعه)$/.test(L[1]||""),(T,i)=>{for(let j=i+1;j<i+7&&T[j];j++)if(/^(?:بدون|من|غير|(?:ال)?(?:مايك|ميكروفون|سماعه)|ب?صوت|عالي|قوي|مرتفع|بصوتي)$/.test(T[j].w))T[j].w="بس"}],
   [vf("كمل|واصل","كمل|واصل"),["تكلم","تكلم"],L=>/^(?:ال)?(?:كلام|كلامي|سالفه|سالفتي|حكي)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس";if(T[i+2]&&/^(?:عادي|طبيعي)$/.test(T[i+2].w))T[i+2].w="بس"}],
   // «بعدت يدي»: pulls it away · «حجزت الموقف»
   [vf("بعد|ابعد|شل|وخر|رفع","بعد|شيل|وخر"),["سحب","سحب"],L=>/^(?:يدي|ايدي|يديني|رجلي)$/.test(L[0]||"")],
   // «رفعت السكينة» at the electrical panel: the breaker · «دعست البريك» · «بعدت السلك بعصا» · «لميت كسر الصحن» · «لبست الكيكة كريمة»
   [vf("رفع|طلع|شغل|فتح|رجع","رفع|طلع|شغل"),["شغل","شغل"],(L,w,P,s)=>/^(?:ال)?سكينه$/.test(L[0]||"")&&/طبلون|كهرب|قاطع|عداد/.test(s),(T,i)=>{T[i+1].w="القاطع"}],
   [vf("دعس|ضغط|دسي|دس|كبس","دعس|ضغط|دوس"),["وقف","وقف"],L=>/^(?:ال)?(?:بريك|بريكات|فرامل)$/.test(L[L[0]==="علي"?1:0]||""),(T,i)=>{if(T[i+1].w==="علي"){T[i+1].w="بس";T[i+2].w="السياره"}else T[i+1].w="السياره"}],
   [vf("بعد|ابعد|وخر","بعد|وخر"),["دفي","دف"],L=>/^(?:ال)?(?:سلك|اسلاك|كيبل|واير)$/.test(L[0]||"")&&/^ب/.test(L[1]||"")],
   [vf("لمي|لم|جمع|كنس|قشي|شل","لم|جمع|كنس|شيل"),["كنس","كنس"],L=>/^(?:كسر|كسور|شظايا|فتافيت)$/.test(L[0]||"")&&/^ال/.test(L[1]||""),(T,i)=>{T[i+1].w="بس"}],
   [vf("لبس","لبس"),["غطي","غطي"],L=>/^ال(?:كيك|كيكه|تورته|كعكه|طاوله|كرسي|سياره|صحن|مكيف)$/.test(L[0]||"")&&!!L[1],(T,i)=>{if(!/^ب/.test(T[i+2].w))T[i+2].w="ب"+T[i+2].w}],
   [vf("دفي","دفي"),["عطي","عطي"],(L,w)=>/^ب(?:ال)?(?:كرك|قهوه|شاي|حليب|شوربه|بطانيه|بطانيات|فروه|فروات|شماغ|ثوب|زنجبيل)$/.test(L[/هم$/.test(w)?0:1]||"")&&(/هم$|ه$|ها$/.test(w)||somebody(L[0]||"")),(T,i)=>{for(const j of[i+1,i+2])if(T[j]&&/^ب/.test(T[j].w)){T[j].w=T[j].w.replace(/^ب(?:ال)?/,"");break}}],
   [vf("كمل","كمل"),["جلس","جلس"],L=>/^(?:ال)?(?:سهره|جلسه|عشا|حفله|عزيمه|سمره|قعده|طلعه)$/.test(L[0]||""),(T,i)=>{T[i+1].w="بس"}],
   // «دزينا السيارة», «زقيتها»: pushed
   [vf("دزي|دز|زقي|لزي","دز|لز"),["دفي","دف"],()=>true],
   // «شحنا الجيب بسيارة ثانية»: on a flatbed, it is towed
   [vf("شح|شحن|شيل|نقل|سطح","شحن|نقل"),["سحب","سحب"],L=>VEHW.test(bw(L[0]||""))&&L.slice(1,5).some(w=>/^(?:ب|علي)?(?:ال|لل)?(?:سياره|سطحه|ونش|شاحنه|وانيت|تريله|جيب)$/.test(w))],
   [vf("حجز","حجز"),["اتصل","تصل"],L=>/^(?:ال)?(?:موعد|تذكره|تذاكر|رحله|فندق|غرفه|طاوله)$/.test(L[0]||"")],
   [vf("حجز","حجز"),["وقف","وقف"],(L,w)=>/^(?:ال)?(?:موقف|مكان|باركنق|مكانه|مكاني)$/.test(L[0]||"")&&!/^ب/.test(L[1]||"")||!L.length&&/(?:ه|ها)$/.test(w)],
   [vf("هوي|هفي","هوي|هف"),["هوي","هوي"],()=>false]
  ];
  const ASKW=/^(?:وين|كيف|ليش|ليه|وش|ايش|متي|كم|شلون)$/;
  function sense1(T,s){const N=T.length,clause=i=>{const L=[];for(let j=i+1;j<N&&L.length<7;j++){if(/[،,.;:!؟?\n]/.test(s.slice(T[j-1].at+T[j-1].n,T[j].at)))break;const w=T[j].w;if(/^(?:ثم|بعدين|بعدها|لين|عشان|علشان|حتي)$/.test(w)||/^[وف].{3,}/.test(w)&&(FORM.has(w.slice(1))||/^[وف](?:ت|ا|ن)?..+(?:ت|نا)(?:ها|ه|هم)?$/.test(w)&&!THING(w)&&!THING(w.slice(1))))break;L.push(w)}return L};
   for(let i=0;i<N;i++){const w=T[i].w;if(w.length<3||i&&w==="البسه")continue;
    // «مع بعض»: together, nobody bites · «وقلت بكرة أدفع»: tomorrow, no ball
    if(/^بعض(?:نا|هم|ها|ه)?$/.test(w)){T[i].w="بس";continue}if(w==="بكره"&&i&&!/^(?:لعب|رمي|ضرب|شات|لهي|ركل|نلعب|العب|شغل|سجل)/.test(T[i-1].w)&&(/^[وف]?(?:قل|اقول|قول|وعد)/.test(T[i-1].w)||T[i+1]&&FORM.has(T[i+1].w)&&!/^[وف]/.test(T[i+1].w))){T[i].w="غدا";continue}
    // «ناديت اللي لقى جزمة يرجعها»: which one, and what he is asked for
    if(/^(?:اللي|الي|يلي)$/.test(w)&&i&&!/^(?:ال)?(?:رجل|انسان|حساب)$/.test(T[i-1].w)&&T[i+1]&&/^(?:لقي|شاف|عنده|يلقي|يشوف|معه|يعرف)$/.test(T[i+1].w)){T[i+1].w="بس";for(let j=i+2;j<i+5&&T[j];j++)if(/^[وف]?ي..+/.test(T[j].w)&&!THING(T[j].w))T[j].w="بس";continue}
    // «وقلت لازم أمشي», «قلت لهم بكرة أدفع»: that is what he says, and none of it is done
    if(/^[وف]?(?:قلت|قلنا|قال|قالت|قالوا)(?:له|لها|لهم)?$/.test(w)){let on=0;for(let j=i+1;j<N&&j<i+8;j++){const x=T[j].w;if(/^(?:ثم|بعدين|بعدها|لين|عشان|علشان)$/.test(x)&&j>i+1||/^[وف]..+(?:ت|نا)(?:ها|ه|هم)?$/.test(x)&&FORM.has(x.slice(1)))break;if(/^(?:لازم|غدا|بكره|انا|احنا|حنا|راح|ابي|ابغي|ودي|بعدين|الحين|بصير)$/.test(x))on=1;else if(on&&/^(?:ا|ن|ب).../.test(x)&&FORM.has(x)&&!THING(x))T[j].w="بس"}if(on)continue}
    // «لين توسعت», «وانسل الشماغ»: what came of it, all by itself
    if(i&&/^(?:لين|الين|لحد|لما)$/.test(T[i-1].w)&&/^..+ت$/.test(w)&&!FORM.has(w)){T[i].w="بس";continue}
    if(i&&/^[وف]?ان(?:سل|فك|حل|فتح|كسر|طفي|طفا|قطع|فصل|قلع|زاح|شال)(?:ت)?$/.test(w)&&T[i+1]&&/^ال/.test(T[i+1].w)){T[i].w="بس";T[i+1].w="بس";continue}
    // «جبت كيكة غيرها»: another one, nobody is changed
    if(i&&/^غير(?:ه|ها|هم)$/.test(w)&&!/^(?:ثم|بعدين|بعدها)$/.test(T[i-1].w)&&(THING(T[i-1].w)||T[i-1].w.length>2&&!/^ال/.test(T[i-1].w))){T[i].w="جديد"+(/ها$/.test(w)?"ه":"");continue}
    // «قعدت أمسح», «رجعت شغلتها»: went on wiping, switched it on again; he neither sits nor walks back
    if(/^[وف]?(?:قعد|جلس|قم|ظلي|ظل|تمي|صر|بدي|بد|استمر|رجع)(?:ت|نا)$/.test(w)&&T[i+1]&&!/[،,.;!؟?\n]/.test(s.slice(T[i].at+T[i].n,T[i+1].at))){const x=T[i+1].w,pr=!(/^[وف]?(?:قعد|جلس)/.test(w)&&/^[ان](?:شرب|كل|اكل|قرا|طالع|تفرج|نتظر|ستني|لعب|دردش|سولف|كتب|راقب|شوف)/.test(x))&&/^[ان](?!ا)..+/.test(x)&&FORM.has(x.replace(/(?:ها|هم|ه)$/,""))&&!THING(x)&&!/^(?:انا|احنا|نفسي|اللي|الين|انت|امام|اخر)$/.test(x),ps=/^[وف]?رجع/.test(w)&&/..(?:ت|نا)(?:ها|هم|ه)?$/.test(x)&&FORM.has(x.replace(/(?:ها|هم|ه)$/,""))&&!THING(x);if(pr||ps){T[i].w="بس";continue}}
    // «وقلت كسرنا الشر»: a thing one says
    if(/^(?:كسرنا|انكسر|كسر|خذ|خذت|اخذت)$/.test(w)&&T[i+1]&&/^(?:ال)?شر$/.test(T[i+1].w)){T[i].w="بس";T[i+1].w="بس";continue}
    // «رجل الكرسي»: its leg, no man
    if(/^(?:ال|ب|ل)?رج(?:ل|ول)$/.test(w)&&T[i+1]&&/^ال(?:كرسي|كراسي|طاوله|سرير|كنب|كنبه|مكتب|دولاب|سلم)$/.test(T[i+1].w)&&i){T[i].w="بس";continue}
    // «شق الخيمة» after a verb: the tear in her
    if(w==="شق"&&i&&FORM.has(T[i-1].w)&&T[i+1]&&/^ال/.test(T[i+1].w)){T[i].w="الشق";const m=vf("سكر|قفل|سدي","سكر|قفل|سد").exec(T[i-1].w),z=[1,2,3,4].some(j=>T[i+j]&&/^ب(?:ال)?(?:لزق|لاصق|تيب|شطرطون|شريط|علك|علكه|لبان)$/.test(T[i+j].w));if(m&&z){T[i-1].w=m[1]+(m[2]?"لزق"+m[2]:(m[3]||"ا")+"لزق")+(m[4]||"")}T[i].w="بس";continue}
    // «شفت وين علق»: he saw where, he hangs nothing
    if(ASKW.test(w)&&T[i+1]&&FORM.has(T[i+1].w)&&!/^[وف]/.test(T[i+1].w)){T[i+1].w="بس";continue}
    // «آخر قطعة», «نسخة من الملف», «توصيل», «وجه لوجه»: names of things, nobody cuts, copies, plugs in or gives orders
    if(i&&(w==="قطعه"&&!/^(?:و|ثم)$/.test(T[i-1].w)||w==="طالع"&&/^(?:ل)?(?:واحد|احد|ناس|سياره|شخص)$/.test(T[i-1].w)||/^نسخه$/.test(w)&&FORM.has(T[i-1].w)||/^(?:توصيل|دليفري)$/.test(w)||/^(?:لوجه|بوجه)$/.test(w)&&T[i-1].w==="وجه")){T[i].w="بس";if(w==="لوجه")T[i-1].w="بس";continue}
    // «قلبت السطل وصار كرسي»: and he sits on it
    if(/^[وف]?(?:صار|سار|يصير|صارت)$/.test(w)&&i>1&&T[i+1]&&/^(?:كرسي|مقعد|كنبه|كرسى)$/.test(T[i+1].w)){T[i].w="وجلس";T[i+1].w="عليه";continue}
    // «مسحت ظهر الضيف»: his back; nobody appears
    if(/^(?:ظهر|كتف|بطن)$/.test(w)&&i&&T[i+1]&&somebody(T[i+1].w)&&(FORM.has(T[i-1].w)||REL.test(T[i-1].w))){T[i].w=WIPED.test(T[i-1].w)?"ثوب":"بس";continue}
    // «حطيته بجيبي»: in his pocket. No jeep drives up
    if(/^(?:ب|في)?(?:جيبي|جيوبي|مخباتي|مخباي)$/.test(w)){let k=i-1;if(/^(?:في|داخل)$/.test((T[k]||{}).w||"")){T[k].w="بس";k--}const m=T[k]&&vf("حطي|دخل|دسي|خبي|شل|رجع","حط|دخل|دس|خبي|رجع").exec(T[k].w);if(m)T[k].w=m[1]+(m[2]?"خبي"+m[2]:(m[3]||"ا")+"خبي")+(m[4]||"");T[i].w="بس";continue}
    let L=null;for(const r of HOMO){const m=r[0].exec(w);if(!m||!m[2]&&!m[3]&&(i&&!/^(?:ثم|بعدين|بعدها|لازم|راح)$/.test(T[i-1].w)&&!m[1]))continue;L=L||clause(i);if(!r[2](L,w,i?T[i-1].w:"",s))continue;const t=r[4]?[r[4],r[4]]:r[1];if(r[3])r[3](T,i);if(T[i].x){T[i].w="بس";break}T[i].w=m[1]+(m[2]?t[0]+m[2]:(m[3]?m[3]+t[1]:(FORM.has(t[1])?t[1]:"ا"+t[1])))+(t[0]==="ركب"?"":m[4]||"");if(t[0]==="ركب")T[i].w=T[i].w.replace(/نا$/,"ت");break}}}
  function plain(s){const T=[...s.matchAll(/[\u0621-\u064a]+/g)].map(m=>({w:m[0],at:m.index,n:m[0].length})),N=T.length;if(N<2)return s;const g=i=>T[i]?T[i].w:"",by=i=>{if(T[i]&&!/^ب/.test(T[i].w))T[i].w="ب"+T[i].w.replace(/^لل/,"ال")},he=x=>{const m=/^(?:لل?|ب|ان)?(..+)$/.exec(x);if(!m)return null;for(const y of[m[1],x])if(FORM.has("ي"+y))return"ي"+y;return null};
   for(let i=0;i<N;i++){const w0=T[i].w,j=/^[وف]..../.test(w0)?w0[0]:"",w=j?w0.slice(1):w0;let r=null;
    if(w.length>3&&/[^اويه]ا$/.test(w)&&!/^(?:بابا|ماما|عصا|دنيا|هنا|هذا|كذا|(?:ال|ب|بال)?(?:بيضا|حمرا|سودا|خضرا|زرقا|صفرا|شقرا|نا))$/.test(w)&&(THING(w.slice(0,-1))||somebody(w.slice(0,-1)))&&!FORM.has(w)&&(!THING(w)||THING(w)===THING(w.slice(0,-1))))r=w.slice(0,-1);   // «لوحاً»، «جملاً»
    else if(w==="ابني"&&i+1<N&&!/^[يو]/.test(g(i+1))&&(THING(g(i+1).replace(/ا$/,""))||/^(?:ال|لل)?(?:قلعه|كوخ|جسرا?|سور|سورا|برجا?|قصرا?|منصه|نفقا?|سدا?|حاجزا?)$/.test(g(i+1))))r="بنيت";   // «ابني جسر» builds, «ابني يدفع» is his son
    else if(/^لي...+$/.test(w)&&!THING(w)&&[...peel(w.slice(1),true)].some(v=>FORM.has(v)))r=w.slice(1);   // «ليسحب»
    else if(DOING.test(w)&&/^ب..+/.test(g(i+1)))r="ابي";
    else if(HEDOES.test(w)){for(let k=i+1;k<i+4&&k<N;k++)if(/^ب..+/.test(g(k))&&!somebody(g(k))){const h=he(g(k));if(h){T[k].w=h;r=k===i+1?"راح":"خل"}break}}
    else if(/^(?:[سه]?[ان]?لقي|القيت|القينا|[ان]مسك|امسكت|مسكت|[ان]قذف|قذفت|[ان]دفع|دفعت|[ان]رمي|رميت)$/.test(w)&&/^بال..+/.test(g(i+1))&&!/^ال/.test(g(i+2))&&THING(g(i+1).slice(1))&&!(/دفع/.test(w)&&/^بال(?:جوال|بطاق|فيزا|مدى|محفظ|تطبيق|شيك|تحويل)/.test(g(i+1)))&&!/^(?:بالحبل|باليد)$/.test(g(i+1)))T[i+1].w=g(i+1).slice(1);
    else if(VIA.test(w)&&i+1<N&&somebody(g(/^ب$/.test(g(i+1))?i+2:i+1))){r="بس";by(/^ب$/.test(g(i+1))?i+2:i+1)}
    else if(w==="طريق"&&g(i-1)==="عن"&&i+1<N){if(!MAS.has(g(i+1))){T[i-1].w="بس";by(i+1)}r="بس"}
    else if(w==="خلال"&&g(i-1)==="من"&&i+1<N&&!MAS.has(g(i+1))){T[i-1].w="بس";by(i+1);r="بس"}
    else if(w==="متن"&&/علي$/.test(g(i-1))){T[i-1].w="بس";r="فوق"}
    else if(/^(?:باللون|بلون|بالوان)$/.test(w))r="بس";
    else if(GET.test(w)){const k=g(i+1)==="من"?i+2:i+1,q=g(k),b=/^ب(?=..)/.test(q)?q.replace(/^ب/,""):q,who=somebody(b)||somebody(q);
     if(who){const u=/ست(?:خدم|عمل)/.test(w),v=T[k+1]&&(/^(?:ل|ان$)/.test(g(k+1))||/طلب/.test(w)&&MAS.has(g(k+1)))?g(k+1)==="ان"?k+2:k+1:-1,h=v>0&&!/^ي/.test(g(v))?he(g(v)):null;
      if(h)T[v].w=h;else if(v>0&&/^لي../.test(g(v)))T[v].w=g(v).slice(1);
      if(u){if(h||v>0){r="خل";T[k].w=b}}else if(/ستع/.test(w)){r="اجيب";T[k].w=b}else if(/طلب/.test(w)&&k===i+2)r="طلبت"}
     else if(/ستع[ين]/.test(w)&&/^ب/.test(q)&&!u2(w))r="استخدم"}
    else if(SAME.has(w)&&!(/^(?:عم|حا|قد|رح)$/.test(w)&&!/^(?:ب(?!ال)|ا(?!ل)|ن).../.test(g(i+1)))&&!(w==="عم"&&i&&!/^(?:انا|احنا|نحن)$/.test(g(i-1)))&&!(w==="بدي"&&/^(?:ال)?جي/.test(g(i+1)))&&!(/^(?:نحو|صوب|تجاه)$/.test(w)&&!i)&&!(w==="النار"))r=SAME.get(w);
    if(r!=null)T[i].w=j+r}
   sense1(T,s);let o="",p=0;for(const t of T){o+=s.slice(p,t.at)+t.w;p=t.at+t.n}return o+s.slice(p)}
  const u2=w=>/ستعمل/.test(w);ready=true;
 // the actions a plan says, in the order it says them (one entry per action word)
 /* is the i-th word written with a ة at its end? */
 const TAA=(text,w,i,n)=>{const R=String(text).match(/[\p{L}\p{N}\p{M}\u0640]+/gu)||[];return R.length===n?/ة[\p{M}]*$/u.test(R[i]):R.some(q=>/ة[\p{M}]*$/u.test(q)&&norm(q)===w)};
 function acts(text,low){low=low||norm(text);const out=[],L=words(low);
  for(let i=0;i<L.length;i++){const {w,at}=L[i];let a=null;
   if(/^[a-z]+$/.test(w)){for(const s of enStem(w))if(EN.has(s)){a=EN.get(s);break}}
   else if(!STOPV.has(w)){for(const v of peel(w,true))if(FORM.has(v)){a=FORM.get(v);break}
    if(!a&&w.length>=6)for(const v of peel(w,true)){if(v.length<6)continue;const f=LONG.find(f=>f[0]===v[0]&&lev(v,f)<=1);if(f){a=FORM.get(f);break}}}
    if(!a&&!/^[a-z]/.test(w)&&!STOPV.has(w)){a=deed(w,i,L,low)||(i+1<L.length?bareSay(w,i,L,low):null);if(!a&&w.length>=3&&!NOTSOON.test(w)&&!THING(w))a=soon(w)}
   // «ارسلت قطة», «الدلة هدية», «شغلت شيلة»: what is written with a ة is a name, and nobody's order
   if(a&&/^[وف]?(?:قطه|هديه|شيله)$/.test(w)&&(TAA(text,w,i,L.length)||i&&!/^[وف]/.test(w)&&(w==="قطه"&&BRING.test(L[i-1].w)||/^(?:قطه|هديه)$/.test(w)&&/^[وف]?(?:ارسلت|ارسلنا|خليت|شفت|عندي|فيه|في|هذي|هذه|الدله|كانت|هي|من|علي|شغلت|سمعت)$/.test(L[i-1].w)||w==="شيله"&&/^[وف]?(?:شغلت|شغلنا|شغل|اشغل|سمعت|غنيت|غنينا|سمعتهم|حطيت)$/.test(L[i-1].w))))continue;
   // «سويت شقلبة», «did a flip»: it is he who turns over; «سويت حركة كاراتيه»: a move, he shakes nothing
   if(i&&(/^شقلب(?:ه|ات)$/.test(w)&&/^[وف]?(?:[ان]?سوي(?:ت|نا)?|[ان]?عمل(?:ت|نا)?|ضربت|كم|حركه)$/.test(L[i-1].w)||/^flips?$/.test(w)&&/^(?:a|some|back|front|few)$/.test(L[i-1].w)))a=byK.somersault;
   if(a&&/^حرك(?:ه|ات)$/.test(w)&&i&&/^[وف]?(?:[ان]?سوي(?:ت|نا)?|[ان]?عمل(?:ت|نا)?|كم)$/.test(L[i-1].w))continue;
   // «نزلت حبل»: he lets it down, and stays where he is
   // («أنزل القطة»: she comes down, not he)
   if(a&&a.k==="enter"&&(/^[وف]?[اني]?نزل(?:ت|نا)?(?:ه|ها|هم)$/.test(w)||/^[وف]?[اني]?نزل(?:ت|نا)?$/.test(w)&&L[i+1]&&/^ال(?:قطه|قط|بس|بسه|بزون|كلب|خروف|طير|عصفور|حمامه|ببغاء|قرد|جمل|ثعلب|طفل|ولد|بنت|رجال|عم|ضيف|عامل|شنطه|كيكه|بالونه|بالون|صحن|كرسي)$/.test(L[i+1].w)))a=byK.remove;
   if(a&&a.k==="enter"&&/^[وف]?[اني]?نزل(?:ت|نا)?$/.test(w)&&L[i+1]&&/^(?:ال)?(?:حبل|سلك|خيط|سلم|دلو|سطل|صناره|شبكه|مغناطيس|كاميرا|سله|كلاب|ملقط)$/.test(L[i+1].w))a=byK.put;
   // «قريت لهم قصة», «قصة طويلة»: a story, nobody cuts («خذ المقص وقصه» cuts)
   if(a&&a.k==="cut"&&(/^ال(?:قصه|قصص)$/.test(w)||w==="بقصه"&&(TAA(text,w,i,L.length)||/^(?:طويله|قصيره|مضحكه|حلوه|قديمه|رعب|عن|من)$/.test((L[i+1]||{}).w||""))||w==="قصه"&&(TAA(text,w,i,L.length)||i&&!/^ال/.test(L[i-1].w)&&!/[،,.;!؟?\n]/.test(low.slice(L[i-1].at,at))||L[i+1]&&/^(?:طويله|قصيره|مضحكه|حلوه|رعب|حزينه|عن|من|قبل)$/.test(L[i+1].w))))continue;
   // «جبل ثلج», «صندوق ثلج»: ice, not «cool it»
   if(a&&w==="ثلج"&&i&&!/[،,.;!؟?\n]/.test(low.slice(L[i-1].at,at))&&!/^(?:ثم|بعدين|بعدها)$/.test(L[i-1].w))continue;
   // «جبت طبل»: right after «جبت» comes a thing, whatever else that word can mean
   if(a&&i&&a.k!=="fetch"&&BRING.test(L[i-1].w)&&!/^[وف]|(?:ت|نا|وا|ها|هم)$/.test(w))continue;
   // «دقيت على الباب» knocks, «دقيت على الشرطة» rings them up
   if(a&&a.k==="hammer"&&/^[وف]?[ايتن]?دق/.test(w)&&typeof WHO!=="undefined"){if(L[i+1]&&/^(علي|لل?.*)$/.test(L[i+1].w)){const j=L[i+1].w==="علي"?i+2:i+1,q=L[j]&&WHO.noun(L,j,true);if(q&&(q.c||q.k&&WHO.KIN[q.k]&&WHO.KIN[q.k][1]!=="car"))a=byK.call}}
   // «رشيتهم بموية» sprinkles, «رشيته بخمسين» pays him off
   if(a&&a.k==="pay"&&/^[وف]?رشي/.test(w)&&L.slice(i+1,i+4).some(q=>/^(?:ب|بال|ال)?(?:مويه|مويا|ماء|ماي|ما|عطر|رمل|منظف|صابون|زيت|عصير|قاروره|ملح|سكر)$/.test(q.w)))a=byK.spray;
   const nx=L[i+1],isF=(q,F)=>!!q&&F.some(f=>meet(forms(q.w),forms(f),2));
   if(!a&&/^[وف]?كل$/.test(w)&&isF(nx,FOOD))a=byK.eat;
   // «بدل الكفر», «غير الزيت»: said as an order, first thing in the sentence («بدل» = instead of, «غير» = other than, anywhere else)
   if(!a&&nx&&/^[وف]?(?:بدل|غير)$/.test(w)&&/^ال/.test(nx.w)&&(!i||/^[وف]/.test(w)||/[،,.;!؟?\n]/.test(low.slice(L[i-1].at+L[i-1].w.length,at))))a=byK.swap;   // «وكل السندويتش» = eat it; «كل الناس» = everyone
   if(a){const k=sense(a.k,w,i,L);if(k!==a.k)a=k?byK[k]:null;if(!k)continue}
   else if(nx&&(MAKE.test(w)||BECAME.test(w))){const me=BECAME.test(w);for(let j=1;j<(me?3:4)&&L[i+j]&&!a;j++){if(low.slice(L[i+j-1].at,L[i+j].at).match(/[،,.;!؟?\n]/))break;const h=ADJ.find(q=>q[1].test(L[i+j].w));if(h)a=byK[h[0]];else if(FORM.has(L[i+j].w)||/^ي/.test(L[i+j].w))break;
     // («صرت طيارة», «خليت السيارة قارب»)
     else if((me?j===1:j>1&&/^ال/.test(L[i+1].w)||j===1&&/(?:ها|ه|هم)$/.test(w))&&!/^(?:ال|و|ب|ل|ف)/.test(L[i+j].w)&&(THING(L[i+j].w)||typeof WHO!=="undefined"&&(WHO.noun(L,i+j,true)||{}).c))a=byK.become}}
   else if(nx){const x=bare(w);
    if(/^[اينت]?ركب/.test(x)){const k=sense("ride",w,i,L);if(k!=="repair")a=byK[k]}
    else if(/^[وف]?(?:وصلت|وصلنا|وصلتها|وصلته)$/.test(w)&&(WIRE.test(nx.w)||[1,2,3].some(j=>L[i+j]&&/^ب(?:ال)?/.test(L[i+j].w)&&WIRE.test(L[i+j].w.replace(/^ب(?:ال)?/,"")))))a=byK.connect;
    else if(/^(?:اخذت|اخذنا|اخذ|ناخذ|خذيت|خذينا|خذ)$/.test(x)&&/^(?:نفس|انفاس)$/.test(nx.w))a=byK.breathe;
    else if(/^(?:سويت|سوينا|اسوي|نسوي|جهزت|جهزنا|اجهز|نجهز|حضرت|حضرنا|عملت|عملنا|اعمل|نعمل)$/.test(x)){
     if(nx.w==="من"&&/^(?:نفسي|حالي|روحي|انفسنا)$/.test((L[i+2]||{}).w||"")&&L[i+3])a=byK.become;else   // «عملت من نفسي كيكة»
     if(/^(?:نفسي|حالي|روحي|انفسنا)$/.test(nx.w)&&L[i+2])a=byK[/^(?:نايم|نايمه|نايمين)$/.test(L[i+2].w)?"sleep":/^(?:ميت|ميته|مغمي|دايخ|تعبان|مريض)$/.test(L[i+2].w)?"fall":"distract"];
     else if(/^(?:نسخه|نسختين|نسخ|توام|شبيه)$/.test(nx.w)||L[i+2]&&/^(?:نسخ|نسخه)$/.test(L[i+2].w))a=byK.copy;
     else if(isF(nx,FOOD)||isF(nx,DRINK)||/^(?:له|لهم|لها|للضيوف|للناس)$/.test(nx.w)&&(isF(L[i+2],FOOD)||isF(L[i+2],DRINK)))a=byK.cook;
     else if(!/^(?:ال|و|ف|ب|ل)/.test(nx.w)&&(THING(nx.w)||/^(?:قلعه|كوخ|جسر|كوبري|سور|برج|قصر|منصه|مصعد|درج|نفق|طريق|عش|رصيف|حاجز|سد)$/.test(nx.w)))a=byK.build}   // «سويت سلم»
    else if(/^(?:صنعت|صنعنا|اصنع|نصنع|اخترعت|اخترعنا|اخترع|نخترع|ابتكرت|ابتكرنا|صممت|صممنا|اصمم)$/.test(x))a=byK.build}
   if(a&&a.k==="take"&&nx&&/^(?:نفس|انفاس)$/.test(nx.w))a=byK.breathe;
   if(nx&&/^[وف]?ال?تنفس|^[وف]?ب?تنفس$/.test(w)&&/^ال?صناعي|^صناعي$/.test(nx.w))a=byK.cpr;
   if(a&&a.k==="copy"&&/^نسخ(?:ه|تين)?$/.test(w)&&out.length&&out[out.length-1].k==="copy")continue;   // «سويت نسختين», «نسختها ثلاث نسخ»: said once
   // («حسبت انه نايم»: he thought so. «درت على المحلات»: he went round them. «مثلت فيلم»: acts it, and that is what imitating is)
   if(a&&(a.k==="count"&&nx&&/^(?:ان|انه|انها|انهم|اني|انك|نفسي|حالي)$/.test(nx.w)||a.k==="think"&&nx&&nx.w==="ان"))continue;if(a&&a.k==="spinme"&&/^[وف]?در(?:ت|نا)$/.test(w)&&!(nx&&/^(?:حول|علي)$/.test(nx.w)&&/^(?:نفسي|حالي|روحي|انفسنا)$/.test((L[i+2]||{}).w||"")))a=nx&&nx.w==="حول"?byK.run:byK.seek;
   // «لعبت حجرة ورقة», «غنيت راب», «دقيت له تحية»: one deed, and the second word says which
   if(a&&out.length){const q=out[out.length-1],G={play:/^(?:juggle|rps|yoga|karate|workout|rap|balance|boxing|wrestle|somersault|strum)$/,sing:/^(?:rap|strum)$/,hammer:/^salute$/,hit:/^(?:salute|karate|boxing|somersault)$/,throw:/^(?:lasso|somersault|speech|salute)$/,give:/^(?:highfive|massage|kiss|speech|salute)$/,put:/^(?:kiss|stamp)$/}[q.k];if(G&&G.test(a.k)&&L.filter(z=>z.at>q.at&&z.at<at).length<3&&!/[،,.;!؟?\n]/.test(low.slice(q.at,at))){a._=q.at;out.pop()}else if(q.k===a.k&&a.k==="flex")continue}
   if(a){const from=a._;delete a._;out.push(from==null?{k:a.k,t:a.t,a,at}:{k:a.k,t:a.t,a,at:from,too:at})}}
  // English in two words («turn on», «look for»): the pair is one action, not what its first word says
  if(/[a-z]/.test(low))for(const [re,k] of PAIRS){const m=low.match(re);if(!m)continue;const at=m.index,e=at+m[0].length;for(let i=out.length;i--;)if(out[i].at>=at&&out[i].at<e)out.splice(i,1);out.push({k,t:byK[k].t,a:byK[k],at})}
  return out.sort((x,y)=>x.at-y.at)}
 // where the plan names a picked item: its Arabic name, or (playing in English) the English name the player sees
 function item(text,it,low){low=low||norm(text);const n=it&&(it.n||it.label);if(!n)return-1;let at=itemAt(text,n,low,!it.x);
  // «مسكت اليد ولعبت»: when he picked the gamepad, a bare «اليد» is the gamepad («يدي» is still his hand)
  if(at<0&&/^يد (العاب|بلايستيشن|سوني)/.test(norm(n))){const q=words(low).find(q=>/^[وف]?(?:ب?ال|لل)يد$/.test(q.w));if(q)at=q.at}
  if(at<0&&typeof I18N!=="undefined"&&I18N.en()){const e=String(I18N.tr(n)||"");if(e&&e!==n)at=itemAt(text,e,low)}return at}
 /* what a player means when they name an item and no verb: its natural use. A phone calls, a sandwich is eaten, a controller is
    played, a rope ties, water is poured. Nothing is ever thrown unless the plan says so. First list that names the item wins. */
 const AFF=[["switch","كشاف فانوس لمبه شمعه منبه ريموت"],["call","جوال نوكيا تلفون موبايل هاتف زميل خويك"],["play","بلايستيشن جويستك سوني العاب سيدي كوره كره"],
  ["eat","سندويتش ساندويتش خبز تمر كبسه رز بيضه بصله عسل علكه"],["drink","كرك شاي قهوه حليب"],["extinguish","طفايه"],["pour","ماء مويه قاروره دلو سطل زيت رمل دله كوب كاس فنجان فنجال"],
  ["tie","حبل خيط كبه سلك"],["tape","لزق شريط لاصق"],["cover","مظله شمسيه بطانيه غطاء غطا كرتون كيس جرايد قماش شماغ ورقه"],["hit","ملاكمه"],["check","عدسه مسطره"],["connect","شاحن كيبل"],["look","مرايه مراه"],["blow","مروحه مهفه منفاخ بالونه بالون"],
  ["hammer","مطرقه شاكوش مسمار وتد"],["repair","مفتاح ربط سبانه مفك كماشه زراديه انابيب مواسير مذربورد بورده لوحه"],["sweep","مكنسه ممسحه"],["suck","مصاصه سباكه شفاط"],
  ["dry","منشفه فوطه مناديل قطن اسفنج فرشاه فرشه"],["cool","ثلج"],["pull","مغناطيس"],["lift","جاك رافعه"],["climb","سلم كرسي"],["wear","حذاء جزمه جورب شراب قفاز جوانتي قناع كمامه نظاره قميص"],
  ["sing","طبله بوق مكبر"],["spin","سحريه"],["hit","مضرب عصا"],["read","كتاب ملف ملفات بوصله"],["spray","عطر مبخره منظف"],["give","دبدوب دميه جمل ناقه ريال سمكه عظمه زهره ورده"],
  ["mix","ملعقه سكر هيل كريمه"],["cut","سكين"],["cook","مقلاه موقد دافور فرن"],["open","مفتاح"],["shake","رايه"],["put","لوح طوبه بلكه حجر حصاه حطب فحم صبار صباره صحن وساده مخده شنطه"]]
  .map(([k,w])=>[k,w.split(" ").map(x=>fold(norm(x)))]);
 function afford(it){const n=typeof it==="string"?it:it&&(it.n||it.label)||"",low=norm(n),T=toks(low);if(/(^| )سي ?دي( |$)|\bcd\b/.test(low))return"play";
  for(const [k,ws] of AFF)if(T.some(t=>ws.some(w=>t.f.has(w))))return k;return"use"}
 // the actions, once each, in the order said: the verdict card and the live «اللعبة فاهمة» box show these
 const uniq=(text,low)=>{const seen=new Set();return acts(text,low).filter(x=>!seen.has(x.k)&&seen.add(x.k)).map(x=>x.k)};
 /* ---- goals: what he is after, where he does not say how («اتحكم بالمرور», «انظم الطابور», «اسلي الضيوف»). cine3d-goals.js acts them, js/02d-logic.js judges them ----
    GOAL.L = [key, emoji, label, does this sentence say so?, the deeds that are only another word for it] */
 const GOAL=(()=>{
 const V=st=>"(?:^| )(?:و|ف|ب|بـ|و?ب)?[اني]?(?:ت)?(?:"+st+")(?:ت|نا|ي|و|وا)?(?:ه|ها|هم|هن|ني)?(?= |$)";
 const PEOPLE="الناس|ناس|الضيوف|ضيوف|الضيف|الحضور|المعازيم|المعزومين|الجمهور|الموظفين|الزباين|الزبائن|الركاب|العمال|الطلاب|الاطفال|اطفال|البزران|العيال|الجميع|الكل|كلهم|الزملاء|العايله|العائله|الاهل|اهل العرس|المصلين|المتفرجين|السواقين|الحاضرين|الواقفين|المنتظرين|everyone|everybody|people|guests?|crowd|kids|children|customers|passengers|audience|employees|coworkers|workers|family|drivers|them all";
 const CARS="المرور|مرور|السير|حركه السير|حركه المرور|الحركه|السيارات|سيارات|السواقين|السايقين|الزحمه|الازدحام|المواتر|traffic|cars|drivers|vehicles|the intersection|the junction";
 const CTRL="تحكم|نظم|رتب|دير|وجه|مشي|سير|ضبط|سيطر|قود|حرك|فك|وقف|شر|شير|لوح|هدي|نبه|حذر|نذر|دل|رشد|خلي|صف|سيس|warn|alert|control|controll?ing|direct|directing|manage|managing|guide|guiding|conduct|conducting|organi[sz]e|organi[sz]ing|regulate|regulating|coordinate|handle|run|move|clear|stop|wave|signal|lead";
 const re=s=>new RegExp(s),has=(s,r)=>re("(?:^| )(?:و|ب|ل|لل|ع|عال|بال)?(?:"+r+")(?= |$)").test(s);
 const HELP=/(?:مساعده|فزعه|النجده|نجده|للي يمرون|للماره|لاحد|help|rescue|sos|passing cars?|someone|somebody|come back)/;
 const WHOM=re("(?:^| )(?:و|ب|ل|لل|ع)?(?:"+PEOPLE+")(?= |$)"),PRON=/(?:^| )(?!(?:و?(?:معهم|منهم|المهم|مهم|افهم|درهم))(?= |$))[^ ]{2,}(?:هم|هن)(?= |$)|(?:^| )them(?= |$)/,ppl=s=>WHOM.test(s)||PRON.test(s),v=(st,s)=>re(V(st)).test(s);
 const ONE="المدير|مديري|الصراف|الكاشير|العم|عمي|العريس|العروسه|الجار|جاري|الشرطي|البايع|boss|manager|cashier|uncle|groom|bride|neighbor|cop|salesman",one=s=>has(s,ONE)||ppl(s);
 const traffic=s=>!HELP.test(s)&&(re(V(CTRL)).test(s)&&has(s,CARS)||has(s,"شرطي مرور|شرطه مرور|رجل مرور|رجل المرور|شرطي المرور|traffic (?:cop|police|policeman|warden|officer|controller|guard|light)")&&re(V("سوي|صير|صرت|مثل|مثلت|لعب|كون|شتغل|تنكر|act|be|become|pretend|play|dress|acting")).test(s)||has(s,"مكان الاشاره|بدل الاشاره|instead of the (?:traffic )?light")&&!has(s,"احط|اركب")||/(?:^| )(?:و)?(?:اصير|صرت|نصير|اكون|كنت|امثل|مثلت|اشتغل|اسوي نفسي|سويت نفسي|be|become|act as|act like|play|pretend to be|i am|im) (?:انا |the |a |human )*(?:الاشاره|اشاره|traffic light|the light|signal)/.test(s)||re(V("سوي|حط|make|set up|create")).test(s)&&/نظام|دور|system|turns|order/.test(s)&&has(s,CARS)||/(?:^| )(?:خلي|اخلي|let|make|tell|get) .*(?:السيارات|السواقين|cars|drivers|traffic).*(?:تمشي|يمشون|تتحرك|يتحركون|تطلع|يطلعون|تعبر|يعبرون|ترجع|تفسح|تبعد|يبعدون|leave|wait|بالدور|يعدون|تعدي|توقف|يوقفون|go|move|pass|drive|stop|turns)/.test(s)||/(?:يفتحون|يفتح|تفتح|افتح|فتحت|clear|open).*(?:الطريق|the road|the way)/.test(s)||/(?:السيارات|cars).*(?:توقف|تمشي|تنتبه|stop|go|move)/.test(s)&&(re(V("رفع|لوح|شر|شير|نفخ|زعق|صفر|wave|raise|hold|blow|signal")).test(s)));
 const L=[
  ["g_traffic","🚦","تنظّم السير",traffic,"tidy shake stop use switch say wave distract pull move wait push whistle shout blow sing go call lift imitate guide drive"],
  ["g_line","📏","ترتّب الطابور",s=>v("نظم|رتب|صف|صفصف|يصفو|وقف|سوي|خلي|دير|organi[sz]e|arrange|form|make|line|put|manage|control|tell",s)&&has(s,"الطابور|طابور|بالدور|الدور|صف واحد|السره|السرا|queue|line|in line|a line|the line|line up")&&!has(s,"clothes"),"tidy use stop say spin shake"],
  ["g_warn","⚠️","تحذّر الناس",s=>v("حذر|نبه|نذر|warn|warning|alert|notify",s)&&(one(s)||has(s,CARS)),"threaten say use"],
  ["g_serve","🍽️","تضيّف الناس",s=>v("ضيف|قدم|وزع|عشي|غدي|طعم|كرم|رشو|عزم|serve|feed|offer|bribe|treat|hand out|give out|pass out|distribute",s)&&one(s),"give use eat pay"],
  ["g_amuse","🎭","تونّس الناس",s=>one(s)&&(v("سلي|لهي|ونس|رفه|ضحك|رقص|متع|حمس|فرفش|بسط|طبل|غني|شغل|entertain|entertaining|amuse|impress|hype",s)||/keep .*(?:busy|happy|entertained)|cheer .* up|make .*(?:laugh|dance|smile|happy)|get .*(?:dancing|laughing)|distract/.test(s))||/(?:^| )(?:و)?(?:احكي|حكيت|اقول|اقرا|tell|read) (?:ل[^ ]+ |them |the [a-z]+ |everyone )?.*(?:قصه|قصص|سالفه|نكته|نكت|story|stories|jokes?)/.test(s)||/(?:^| )و?(?:اسوي|سويت|اشغل) (?:موسيقي|حفله|جو)|be the dj|(?:play|make) (?:some )?music/.test(s),"distract sing dance laugh use read say play give spin cut pour fill"],
  ["g_gather","🤗","تجمع الناس",s=>v("جمع|لم|gather|collect|round up|assemble",s)&&ppl(s),"take tidy use say"],
  ["g_lead","🧭","تقود الناس",s=>v("قود|رشد|دل|وجه|طلع|خرج|مرر|وصل|guide|lead|escort|evacuate|usher",s)&&ppl(s)&&/(?:للمخرج|المخرج|برا|بره|للخارج|الباب|للباب|مكان امن| out|exit|safety|door|evacuate)/.test(s),"expel remove leave use guide take open"],
  ["g_peace","🤝","تصالحهم",s=>one(s)&&(v("صالح|تصالح|صادق|ستسلم|راضي|surrender|befriend|reconcile",s)||/make peace|make friends|(?:اسوي|سويت) صلح/.test(s))||/(?:^| )و?(?:ارفع|رفعت) (?:الرايه|العلم) (?:البيض|الابيض)|(?:raise|wave) (?:the|a) white flag(?: |$)/.test(s),"use lift calm wave say"],
  ["g_talk","💬","تقنعهم بالكلام",s=>one(s)&&(v("قنع|تفاهم|تفاوض|ترجي|فاوض|سولف|convince|persuade|negotiate|reason",s)||/talk .* into/.test(s)),"say spin use bargain beg"],
  ["g_signal","🆘","تطلب الفزعة",s=>v("شر|شير|لوح|عطي|سوي|رسل|طلب|صيح|صرخ|نادي|signal|wave|waving|send|flag|scream|shout|yell",s)&&HELP.test(s),"wave say shout help give use fetch call"]];
 const flat=low=>" "+String(low||"").replace(/[،؛.!؟?,;:«»"“”()\n]/g," ")+" ";
 return{V,PEOPLE,CARS,CTRL,re,has,HELP,traffic,L,by:Object.fromEntries(L.map(g=>[g[0],g])),of:low=>{const s=flat(low);if(!s.trim())return[];const G=L.filter(g=>g[3](s)).map(g=>g[0]);return G[0]==="g_traffic"?G.filter(k=>!/line|warn/.test(k)):G}}})();
 // what the card and the live «اللعبة فاهمة» box show: his goals first, then the deeds that are not just another word for them
 const read=(text,low)=>{low=low||norm(text);const g=GOAL.of(low).slice(0,2),eat=new Set(g.flatMap(k=>GOAL.by[k][4].split(" ")));return g.concat(uniq(text,low).filter(k=>!eat.has(k)))};
 const chip=(k,its)=>GOAL.by[k]?GOAL.by[k][1]+" "+GOAL.by[k][2]:k==="blow"&&(its||[]).some(i=>/مروح|مهف/.test(i&&i.n||""))?byK.blow.e+" تهوّي":byK[k]?byK[k].e+" "+byK[k].l:"";   // (with a fan in the hand it is fanning)
 // another everyday name for an item («موية» = قارورة ماء); not the ones that mean something else just as often
 const NOAL=new Set(["درج","علم","عيش","ليت","فلاش","اضاءه","سوني","كاس","حجر","خشب","خشبه","شفاط","سيفون","فرش","فرشه","ورق","اوراق","ملف","كتب","عظم","ايس","جمل","بعير","صوف","ماسك","لوح","تيب","box","tape","fan","key","bat","jack","plate","rice","tea","bag","light"].map(norm));
 const alC=new Map(),alSet=name=>{let S=alC.get(name);if(S)return S;S=new Set();const H=keys(name).words,k=keyIn(name);SYN.forEach(g=>{if(g.some(s=>H.has(s)))g.forEach(s=>S.add(s))});if(BAG[k])bagOf(BAG[k].split("|")[0]).forEach(m=>m.length===1&&S.add(m[0]));alC.set(name,S);return S};
 const alias=(name,w)=>{const S=alSet(name);if(S.has(w)&&!NOAL.has(w))return true;for(const x of peel(w))if(!NOAL.has(x)&&S.has(x))return true;return false};
 return{GOAL,read,verb:w=>FORM.has(w),names:SYN,aliases:n=>[...alSet(n)],stop:w=>STOPV.has(w),norm,base,words,peel,lev,forms,itemAt,item,alias,keys,acts,uniq,chip,afford,ACTS,byK}})();
