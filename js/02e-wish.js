"use strict";
/* ===== WISH: from what he wants to what he does =====
   «اخلي الثلاجة تبرد بالثلج», «ما يوصل الماء للطاولة بالدلو», «make the crowd forget the dark with the drum»: half of all plans say what should come of it and
   leave the how to us. Every problem says here what each thing in the bag is good for in it, so that a wish becomes a deed:
     HOW     the story's own things, problem by problem (written by hand)
     KIND    any other thing, by the kind of trouble (a spill, a leak, a stuck car, a sad bride…); OFKIND says which problem is which
   WISH.sent(sc,key,name)       the deed for a thing in this problem, as a sentence the reader (js/02a-lex.js, cine3d-film.js) understands, or null
   WISH.clauses(text)           his text in clauses, one deed or one wish each
   WISH.is(clause,sc)           does it say what he wants, and not what his hands do?
   WISH.plain(sc,items,text)    the text with every such wish turned into its deed: the judge (js/02d-logic.js), the card and the film (cine3d-goals.js) read this,
                                and the player always sees his own words */
const WISH=(()=>{
const nrm=s=>LEX.norm(String(s||"")).replace(/[،؛.!؟?,;:«»"“”()]/g," ").replace(/\s+/g," ").trim();
const NAME={"مهفّة":"المهفة","فنجال قهوة":"القهوة","قارورة موية":"الموية","مفتاح سبانة":"السبانة","مفتاح مواسير":"المفتاح","مكبّر صوت":"المكبر","بوردة كمبيوتر":"البوردة","شفّاط مجاري":"الشفاط","راية بيضا":"الراية","يد سوني":"يد السوني","قفاز مطبخ":"القفاز","غطا قدر":"الغطا","خويّك":"خويي","شرّاب":"الشراب","صبّارة":"الصبارة","علبة مناديل":"المناديل","ورق جرايد":"الجرايد","مروحة يد":"المروحة","فنجان قهوة":"القهوة","لزق قوي":"اللزق","كشاف قوي":"الكشاف","كشاف الجوال":"كشاف الجوال","عدسة مكبّرة":"العدسة","قارورة ماء":"الماء","شاي كرك":"الكرك",
 "كبّة خيط":"الخيط","لوح خشب":"اللوح","مفتاح ربط":"المفتاح","قفاز ملاكمة":"القفاز","كيس ثلج":"كيس الثلج","قناع مهرّج":"القناع","عسل سدر":"العسل","مفتاح أنابيب":"المفتاح","لوحة إلكترونية":"اللوحة","سي دي":"السي دي","عصا سحرية":"العصا السحرية","يد ألعاب":"يد الألعاب","جوانتي مطبخ":"الجوانتي"};
const nameOf=l=>{l=String(l||"").trim();return NAME[l]||(/^ال|^[a-z]/i.test(l)?l:"ال"+l)};

/* ---------- what each item is for, problem by problem («%»: the item) ----------
   An item of the same family (tissues, a towel…) is used the same way. */
const HOW={
"الدلة انكبت على السجادة":"tissue:مسحت القهوة ب%|news:حطيت % على القهوة",
"المكيف يقطر على رأس العم":"bucket:حطيت % تحت المكيف|umb:فتحت % فوق العم",
"الكنب انفتق قدام الضيوف":"tape:لزقت الكنب ب%|pillow:حطيت % على الكنب",
"الضيف جلس على دلة القهوة":"towel:مسحت ثوب الضيف ب%|shirt shmagh:عطيت الضيف %|coffee:عطيت الضيف %|pillow chair box bucket carpet:جلست الضيف على %",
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
/* ---------- the same for every item, by the kind of trouble ----------
   A story lists two or three things; the bag may hold any of a hundred. So each problem says what kind of trouble it is and what its things are called
   (OFKIND), and each kind of trouble says what a sensible person does there with each item (KIND): {T} the thing, {P} the person, {L} «للـ» the thing, % the item. */
const CLT="tissue towel news shirt shmagh sock cotton paper",KIND={
spill:CLT+":مسحت {T} ب%|broom:كنست {T} ب%|sand rice bread sugar:حطيت % على {T}|cleaner perfume:رشيت % على {T}|bag box pillow plate folder files book:حطيت % على {T}|water:صبيت % على {T}|umb flag bucket lid:غطيت {T} ب%|fan:هويت على {T} ب%|brush:مسحت {T} ب%|pump:شفطت {T} ب%|cup spoon:جمعت {T} ب%|flower:حطيت % على {T}",
torn:"tape gum honey:لزقت {T} ب%|shmagh towel shirt bag flag news paper umb tissue flower:غطيت {T} ب%|pillow teddy book briefcase:حطيت % على {T}|yarn rope:ربطت {T} ب%|nail peg:دقيت % في {T}|glue:لزقت {T} ب%",
leak:"bucket cup plate box dallah pot briefcase:حطيت % تحت {T}|tape shmagh towel sock glove kglove yarn rope shirt bag cotton tissue:لفيت % على {T}|gum:لزقت {T} ب%|wrench pipe pliers hammer key:صلحت {T} ب%|umb:فتحت % تحت {T}|phone nokia:اتصلت ب% وجا العامل وصلح {T}|lid plank:حطيت % تحت {T}",
broken:"tape gum honey:لزقت {T} ب%|rope yarn:ربطت {T} ب%|nail:دقيت % في {T}|hammer:دقيت {T} ب%|plank brick stone box briefcase book wood jack:حطيت % تحت {T}|wrench pliers pipe key:صلحت {T} ب%|oil:صبيت % على {T}|phone nokia:اتصلت ب% وجا العامل وصلح {T}|shmagh towel:غطيت {T} ب%|broom:كنست {T} ب%",
dead:"charger:شبكت % في {T}|wrench pliers pipe mobo:صلحت {T} ب%|hammer stick bat:ضربت {T} ب%|phone nokia:اتصلت ب% وجا العامل وصلح {T}|tape:لزقت {T} ب%|oil:صبيت % على {T}|ruler knife key spoon:فتحت {T} ب%|remote:شغلت {T} ب%|brush tissue towel:مسحت {T} ب%",
dark:"torch phonelight lantern candle phone nokia:شغلت %|bulb:ركبت %|wood charcoal:ولعت %|drum horn:طبلت ب% للناس|charger:شبكت % في اللمبة|wrench pliers:صلحت اللمبة ب%|mirror:رفعت %",
car:"rope camel:سحبت {T} ب%|plank towel shmagh bag shirt brick stone wood box news paper pillow chair:حطيت % تحت الكفر|jack:رفعت {T} ب%|spoon plate broom lid shoe:حفرت تحت الكفر ب%|horn flag torch lantern mirror:أشرت ب% للي يمرون|phone nokia:اتصلت ب% وجو الربع ودفوا {T}|water:صبيت % تحت الكفر",
tire:"wrench pliers:فكيت الكفر ب%|jack:رفعت {T} ب%|pump:نفخت الكفر ب%|tape gum honey:لزقت الكفر ب%|balloon:نفخت % وحطيته في الكفر|plank stone brick box wood:حطيت % تحت {T}|phone nokia:اتصلت ب% وجا العامل وصلح الكفر|horn flag torch:أشرت ب% للي يمرون|rope:سحبت {T} ب%|sand cotton:عبيت الكفر ب%",
animal:"bone fish sandwich bread dates egg rice milk ball yarn teddy balloon gum shoe:رميت % {L}|horn drum alarm stick broom bat torch umb mask perfume:خوفت {T} ب%|rope:ربطت {T} ب%|water bucket:رشيت % على {T}|box bag:مسكت {T} ب%|phone nokia:شغلت صوت من % وخوفت {T}",
feed:"karak coffee water milk dates honey bread sandwich sugar cream egg rice dallah gum fish onion:عطيت {P} %|phone nokia:طلبت {N} ب%|coin:دفعت ب% وجبت {N}|drum horn:طبلت ب% للناس|book news:قريت للناس من %|mask ball balloon teddy:سليت الناس ب%|stove oven:طبخت على %|wood charcoal:حطيت % على النار",
sad:"flower teddy balloon ball dates honey gum cream sandwich karak coffee water milk coin pad cd mirror perfume cup candle:عطيت {P} %|tissue towel cotton shmagh:مسحت دموع {P} ب%|mask:لبست % قدام {P}|drum horn:طبلت ب% للناس|paper book:كتبت رسالة لـ{P}|wand:سويت سحر ب%|ice:عطيت {P} %",
hurt:"ice cream honey oil water glove kglove sock shoe pillow karak chair:عطيت {P} %|tape cotton tissue shmagh towel:لفيت % على {P}|fan:هويت على {P} ب%",
seek:"torch phonelight lantern candle lens compass glasses stick broom:دورت على {T} ب%|phone nokia:اتصلت ب% أسأل عن {T}|bag box briefcase:جمعت {T} في %|magnet:دورت على {T} ب%|coin:دفعت ب% وجبت {T}|horn drum flag:سألت الناس ب%",
noise:"cotton:سديت أذاني ب%|pillow tissue towel shmagh shirt sock box cup bag lid plate bucket briefcase pot:غطيت {T} ب%|tape gum:لزقت {T} ب%|water:صبيت % على {T}|remote:طفيت {T} ب%|pliers knife:قصيت السلك ب%|hammer:ضربت {T} ب%|drum horn:طبلت ب% للناس|charger:فصلت {T}",
fire:"water bucket ice cup milk dallah:صبيت % على {T}|sand:رميت % على {T}|lid towel shmagh pillow box umb pot:غطيت {T} ب%|phone nokia:اتصلت ب% وجت المطافي وطفت النار|kglove glove:لبست % وشلت {T}|horn flag:حذرت الناس ب%|pump:رشيت {T} ب%",
hot:"fan paper news book folder files plate lid:هويت على {P} ب%|ice water cup milk:عطيت {P} %|towel tissue shmagh:مسحت عرق {P} ب%|umb:فتحت % فوق {P}|coin:دفعت ب% وجبت ثلج",
cold:"wood charcoal news paper box:حطيت % على النار|dallah:حطيت % على النار|karak coffee shmagh shirt towel pillow sock glove:عطيت {P} %|candle lantern stove oven:سخنت {T} ب%|fan:هويت على النار ب%",
pay:"coin phone nokia:دفعت ب%|key:دفعت ب%|flower dates coffee karak sandwich honey gum:عطيت {P} %|horn drum:طبلت ب% للناس|chair pillow:عطيت الناس %|paper:كتبت على % «الدفع بعدين»|tape wrench pliers hammer:صلحت {T} ب%",
flee:"phone nokia:اتصلت ب% وقلت «عندي مكالمة»|alarm:شغلت % قدام {P}|mask shmagh glasses facemask box umb:تخبيت ب%|dates coffee karak sandwich gum coin book flower paper balloon ball water honey:عطيت {P} %|cotton:سديت أذاني ب%|horn drum:طبلت ب% قدام {P}|shoe:لبست % وهربت|news folder:غطيت وجهي ب%|pillow:نمت على %",
bus:"phone nokia:اتصلت ب% ووقف الباص|shoe:لبست % ولحقت الباص|horn:نفخت % ووقف الباص|flag umb torch shmagh mirror:لوحت ب% للسواق|coin:دفعت ب% للتاكسي|camel:ركبت % ولحقت الباص|book pad:قريت %",
pull:"spoon stick pliers magnet ruler glove kglove rope yarn plate broom tape gum:طلعت {T} ب%|oil water cleaner honey cream:صبيت % على {H}|torch lens phonelight:نورت {T} ب%|knife:قصيت {T} ب%|hammer:دقيت {H} ب%|wrench:فكيت {H} ب%",
trap:"oil water cleaner honey cream:صبيت % على {T}|wrench pliers stick hammer jack key pipe knife:فتحت {T} ب%|ice:عطيت {P} %|phone nokia:اتصلت ب% وجا العامل وفتح {T}|glove:لبست % وفتحت {T}",
tie:"rope yarn:ربطت {T} ب%|peg nail:دقيت % في {T}|stone brick box bag bucket sand chair briefcase wood plank jack:حطيت % على {T}|tape gum:لزقت {T} ب%|hammer:دقيت {T} ب%|umb:غطيت {T} ب%",
prop:"rope yarn:ربطت {T} ب%|peg nail:دقيت % تحت {T}|stone brick box sand plank wood book briefcase pillow towel shoe chair:حطيت % تحت {T}|tape gum:لزقت {T} ب%|hammer wrench:صلحت {T} ب%",
taste:"sugar cardamom honey milk cream water coffee karak:حطيت % في {T}|dates bread sandwich:عطيت {P} %|spoon stick:حركت {T} ب%|cup dallah:عطيت {P} %|stove:سخنت {T} ب%|phone nokia:طلبت قهوة ب%|coin:دفعت ب% وجبت قهوة",
clog:"plunger wrench pipe stick pliers yarn brush spoon rope:سلكت {T} ب%|cleaner water oil:صبيت % في {T}|bucket cup:حطيت % تحت {T}|pump:نفخت في {T} ب%|glove kglove:لبست % وفتحت {T}|broom sand towel:مسحت الماء ب%|phone nokia:اتصلت ب% وجا العامل وصلح {T}",
air:"fan paper news book folder files plate lid:هويت على {T} ب%|facemask shmagh towel tissue:عطيت {P} %|water ice:رشيت % على {T}|perfume:رشيت %|broom:كنست {T} ب%|umb box:غطيت {T} ب%|cleaner sand:رشيت % على {T}|pump:نفخت على {T} ب%",
seat:"pillow chair box bucket ladder briefcase brick stone drum plank ball teddy jack book wood camel towel:عطيت {P} % يجلس عليه",
wake:"horn drum alarm bell lid plate spoon cd:صحيت {P} ب%|phone nokia:شغلت المنبه من %|water ice bucket:رشيت % على {P}|torch phonelight lantern mirror:نورت على {P} ب%|coffee karak:عطيت {P} %|stick pillow:هزيت {P} ب%|perfume onion:شممت {P} %",
kid:"balloon teddy ball flag flower mask pad umb torch lantern mirror:لوحت للولد ب%|horn drum:ناديت الولد ب%|gum dates honey sugar cream sandwich milk egg:ناديت الولد ب%|phone nokia:اتصلت ب% على الأمن|ladder chair:طلعت على % ودورت على الولد|lens glasses compass:دورت على الولد ب%|paper book:كتبت على % «ولد ضايع»",
catch:"stick rope broom umb yarn bat:سحبت {T} ب%|ladder chair box plank:طلعت على % ومسكت {T}|balloon teddy ball flower gum dates honey pad coin:عطيت {P} %|magnet:سحبت {T} ب%",
tidy:"bag box briefcase plate bucket lid:جمعت {T} في %|broom stick brush spoon glove kglove magnet:جمعت {T} ب%|tissue towel news cloth shmagh:مسحت {T} ب%|stone brick:حطيت % على {T}|rope tape:ربطت {T} ب%|flower coin dates:عطيت {P} %",
nav:"compass:دورت على الطريق ب%|torch lantern phonelight horn flag mirror:أشرت ب% للي يمرون|charger:شبكت % في الجوال|paper book:قريت الخريطة من %|candle wood charcoal:ولعت % وشافونا الناس",
fear:"shmagh pillow towel tissue mask bag news shirt box:غطيت {P} ب%|glasses:عطيت {P} %|phone book pad remote cd teddy gum dates water umb karak:عطيت {P} %|cotton sock:عطيت {P} %|drum horn:طبلت ب% للناس",
shock:"kglove glove shoe karak pillow towel shirt sock water:عطيت {P} %|stick wood broom plank box:أبعدت السلك ب%|tape:لزقت السلك ب%|pliers knife:قصيت السلك ب%|charger:فصلت السلك|phone nokia:اتصلت ب% وجا العامل وصلح السلك"};
/* title: kind of trouble, {T}[/{P}[/{N} or {H}]] ; the next kind, where the first has nothing for the item */
const OFKIND=`الدلة انكبت على السجادة|spill القهوة
المكيف يقطر على رأس العم|leak المكيف/العم;hot المكيف/العم
الكنب انفتق قدام الضيوف|torn الكنب;seat الكنب/الضيف;prop الكنب
الضيف جلس على دلة القهوة|spill ثوب الضيف;hurt الضيف/الضيف;sad الضيف/الضيف
الكهرب فصل والمجلس مليان|dark الكهرب;feed الضيف/الضيف/أكل
الأطفال حطوا لعبة في صحن الرز|pull اللعبة/الولد/صحن الرز;spill صحن الرز;sad الولد/الولد
العم يحكي قصة طويلة جداً|flee العم/العم;sad العم/العم
الشماغ علق في مسمار الكنب|pull الشماغ/الرجال/المسمار
ريحة البخور خنقت المجلس|air البخور/الضيف;fire البخور
الدلة فاضية والضيوف ينتظرون|feed الضيف/الضيف/قهوة
جوالك رن بنغمة محرجة|noise الجوال
الحذاء اختفى من عند الباب|animal القط;seek الحذاء
الستارة طاحت على أبو سعود|catch الستارة/العم;broken الستارة;hurt العم/العم
القهوة انكبت على ثوب المعرس|spill ثوب المعرس;sad المعرس/المعرس
الفرامل انقطعت وأنت في الدوار|brake السيارة
الفرامل انقطعت!|brake السيارة
الكفر انفجر في الطريق السريع|tire السيارة
الدراجة سلسلتها طلعت|broken السلسلة
الإشارة علقت على الأحمر|signal الإشارة;dead الإشارة
الجوال طاح في البالوعة|pull الجوال/الرجال/البالوعة;clog البالوعة
الكلب طارد الدراجة بتاعتك|animal الكلب
الإطار الاحتياطي فاضي|tire السيارة
ماطر والشارع غرقان|flood الشارع
الصراف الآلي أكل بطاقتك|pull البطاقة/الرجال/الصراف;dead الصراف;pay الصراف/الرجال
الشنطة طاحت من فوق السيارة|tidy الأوراق/الرجال;tie الأوراق
الباص فات عليك قدام عينك|bus الباص
الإسفلت ذايب والنعال لزقت فيه|melt الحذاء/الرجال
الطابعة علقت قبل اجتماع المدير|pull الورقة/المدير/الطابعة;dead الطابعة;sad المدير/المدير
المكيف مات والاجتماع في أحر وقت|hot المدير/المدير;dead المكيف;sad المدير/المدير
الملف اختفى من الجهاز|seek الملف;dead الجهاز;sad المدير/المدير
المصعد علق بين الدورين|lift المصعد;dead المصعد;fear المصعد/الرجال
المصعد عالق|lift المصعد;dead المصعد;fear المصعد/الرجال
الإيميل انرسل للجميع بالغلط|sorry المدير/المدير;sad المدير/المدير;flee المدير/المدير
الميكروفون ما يشتغل في العرض|loud الميكروفون;dead الميكروفون
الكرسي انكسر تحتك في الاجتماع|broken الكرسي;seat الكرسي/الرجال
الماء انسكب على الكيبورد|spill الكيبورد;dead الكيبورد
الشاحن ما معك والجوال ١٪|dead الجوال;feed الجوال/الرجال/شاحن
الزميل يطلب منك إجازة مكانه|flee الزميل/الزميل;sad الزميل/الزميل
الفاتورة وصلت بمبلغ خرافي|pay الفاتورة/المدير;sad المدير/المدير;hot الرجال/الرجال
الكيكة طاحت قبل التصوير|cake الكيكة;tidy الكيكة/العروس;sad العروس/العروس
البالونة فرقعت بوجه العروس|sad العروس/العروس
الميكروفون عوّى وسط الكلام|noise الميكروفون;dead الميكروفون
الضيف ما لقى كرسي|seat الكرسي/الضيف;sad الضيف/الضيف
الدي جي نسي الأغنية|music الأغنية;dead السماعات
الفستان انفتق من الخلف|torn العروس;sad العروس/العروس
الإضاءة تعطلت في الرقصة|dark الإضاءة
القهوة العربية خلصت|feed الضيف/الضيف/قهوة
الألعاب النارية ولعت بدري|fire الألعاب النارية
الحلاوة خلصت قبل العروس|feed العروس/العروس/حلاوة;sad العروس/العروس
الدبكة ما تمشي والأرض زلقة|slip الأرض
الأطفال ركضوا بين الطاولات|spill فستان العروس;sad الولد/الولد
الكاميرا انتهت بطاريتها|film الكاميرا;dead الكاميرا
السلم الكهربائي وقف وأنت في النص|stairs السلم;dead السلم
الطفل ضاع من عند أمه|kid الولد
عربة التسوق انقلبت بالزبائن|tidy الأغراض/الضيف;spill الحليب;prop العربة
الكاشير سكّر والطابور طويل|pay الكاشير/العم;seat الكاشير/العم;sad العم/العم
الحذاء الجديد عضّ رجلك|hurt الرجال/الرجال
الأضواء نطفت والمول ظلام|dark الأضواء
المصعد زجاجي وأنت تخاف المرتفعات|fear المصعد/الرجال;lift المصعد
الكوب الكبير سقط على الأرض|spill الأرض;broken الكوب
موظف المحل يلاحقك للعرض|flee الموظف/الموظف;pay الموظف/الموظف
الباركنق فاضي ما لقيت مكان|park السيارة
البالون الكبير طار من إيد الطفل|catch البالون/الولد
الدفع لا يشتغل والدور عليك|pay الجهاز/الضيف;dead الجهاز
المسمار انثنى والخشبة كبيرة|nail المسمار;broken الخشبة
المثقاب ما يشتغل والكهرب فصل|drill المثقاب;dead المثقاب;dark المثقاب
الصبغة انسكبت على الأرض|spill الصبغة
السلم ينزلق وأنت فوق|prop السلم
الريشة الكهربائية قطعت الخشبة بالخطأ|broken الخشبة
الباب انخلع من الجلسة|broken الباب;prop الباب
الغبار ملا الورشة والعامل يسعل|air العامل/العامل;hurt العامل/العامل
الأنبوب يقطر والأرض غرقت|leak الأنبوب;spill الأرض
العدة ضاعت منك قبل المشروع|seek العدة
المكبس انحشر ويدك داخله|trap المكبس/الرجال
المكيف يقطر على الطاولة|leak المكيف;spill الطاولة
التيار الكهربائي لمسك قليلاً|shock السلك/الرجال
السيارة غرزت في الرمل|car السيارة
الخيمة طارت مع الريح|tie الخيمة
الجيب غرز في الرمل والعشا ينتظر|car الجيب;feed الرجال/الرجال/عشا
الجمر انطفى والعشا ما استوى|ember الجمر/الضيف;feed الضيف/الضيف/عشا;cold الجمر/الضيف
الشاي انسكب على السفرة|spill السفرة
الكلاب ركضت وراء الخروف|animal الكلب
السماء غيمت والمطر نزل على الخيمة|rain الخيمة/الرجال
الجوال انطفى والطريق ضايع|nav الطريق;dead الجوال
القهوة الباردة قبل الصبح|cold القهوة/الرجال;taste الدلة/الضيف
الثعلب سرق الأكل|animal الثعلب
الإطار ثقب في وسط الصحرا|tire السيارة
الكل نايم والمنبه ما اشتغل|wake الرجال/الرجال
الريح قلبت الطاولة|tidy الأكل/الضيف;prop الطاولة
الحليب فار على الغاز|boil القدر;spill الحليب
الرز احترق والضيوف جاهزين|burnt القدر/الضيف/عشا;fire القدر;feed الضيف/الضيف/عشا
الزيت يطرطش على يدك|splash المقلاة;hurt الرجال/الرجال
الغاز خلص والبيت مليان ضيوف|gas القدر;feed الضيف/الضيف/غداء
الثلاجة ما تبرد والأكل يفسد|fridge الثلاجة;dead الثلاجة
السكين انزلقت وأنت تقطع البصل|hurt الرجال/الرجال;air الرجال/الرجال
الصحن طاح والضيوف سمعوا|tidy الصحن/الضيف;broken الصحن;feed الضيف/الضيف/صحن
القهوة بنت عمتي ما ضبطت|taste الدلة/الضيف
الخبز علق في المحمصة|pull الخبز/الرجال/المحمصة;fire المحمصة;dead المحمصة
المغسلة انسدت والماء يطلع|clog المغسلة;leak المغسلة
الطباخ ضاعت وصفته|recipe الوصفة/الطباخ;feed الضيف/الضيف/أكل
الكيك احترق من فوق|cake الكيكة;sad الولد/الولد
الشاي كرك ما ضبط والكل عطشان|taste الإبريق/الضيف;feed الضيف/الضيف/كرك
المكيف يطلّع نار|fire المكيف;hot المدير/المدير
الغسالة تفيض|leak الغسالة;spill الماء
القطة فوق كيكة العرس|animal القطة;sad العروس/العروس
السيارة غرزت في الرمل|car السيارة
كلب الجيران يطاردك|animal الكلب`;
Object.assign(KIND,{
brake:"rope:سحبت السيارة ب%|tape:لزقت الفرامل ب%|pillow stone brick box sand wood plank chair bag briefcase:حطيت % قدام السيارة|horn flag drum:حذرت الناس ب%|phone nokia:اتصلت ب% على المرور|wrench pliers:صلحت الفرامل ب%|umb:فتحت % ورا السيارة|shoe:وقفت السيارة ب%",
signal:"horn flag stick torch glove drum lantern umb broom mask:نظمت السير ب%|paper:نظمت السير ب%",
flood:"shoe bag:لبست %|umb:فتحت %|plank brick stone chair box ladder:حطيت % على الماء|bucket cup:شفطت الماء ب%|broom towel:كنست الماء ب%|sand:حطيت % على الماء|pump:شفطت الماء ب%|phone nokia:اتصلت ب% وجا العامل وشفط الماء|shmagh:غطيت الحذاء ب%",
melt:"ice:حطيت % على {T}|water bucket cup milk oil:صبيت % على {T}|stick knife spoon ruler broom:سحبت {T} ب%|sock shoe bag:لبست %|towel box plank sand paper news shmagh:حطيت % تحت {T}|fan:هويت على {T} ب%|rope:سحبت {T} ب%",
lift:"ruler key stick:ضغطت زر المصعد ب%|horn drum:طلبت مساعدة ب%|jack knife plank:فتحت المصعد ب%|ladder:طلعت على %",
sorry:"flower dates coffee karak honey cup:عطيت {P} %|folder files paper:كتبت اعتذار على %|mask:لبست % قدام {P}|horn drum:قلت للكل «آسف» ب%|remote charger:طفيت اللابتوب ب%",
loud:"horn drum:ناديت الناس ب%|paper book folder lid cup pipe bucket plate:صرخت في %|phone nokia:شغلت الصوت من %|flag mask:لوحت للناس ب%",
cake:"spoon knife:قصيت {T} ب%|cream honey sugar flower dates candle:حطيت % على {T}|plate lid box:حطيت {T} على %|tissue towel:مسحت {T} ب%|phone nokia:طلبت كيكة جديدة ب%|coin:دفعت ب% وجبت كيكة|shmagh:غطيت {T} ب%",
music:"drum:طبلت ب% للناس|phone nokia cd pad:شغلت أغنية من %|horn:نفخت % للناس|spoon plate lid bucket cup stick pipe box:طبلت ب% للناس|book:غنيت من %",
slip:"sand rice sugar:رشيت % على {T}|tissue news towel cotton shmagh sock shirt paper broom:نشفت {T} ب%|box plank bag pillow:حطيت % على {T}|tape:لزقت % على {T}|shoe:لبست %",
film:"phone nokia phonelight:صورت بالجوال|charger:شبكت % في {T}|paper brush:رسمت العرسان على %|mirror:عطيت العروس %",
stairs:"rope:نزلت الناس ب%|ladder plank:حطيت % على {T}|horn:طلبت مساعدة ب%|shoe:لبست % ونزلت|torch:نورت {T} ب%",
park:"horn:نبهت السواقين ب%|phone nokia:دورت على موقف ب%|flag torch glove stick:أشرت للسيارات ب%|coin:دفعت ب% للبواب|rope jack camel:سحبت البيكب ب%|paper:كتبت على % «محجوز»|box chair brick peg stone plank bucket pillow:حطيت % في الموقف",
nail:"pliers magnet:سحبت المسمار ب%|hammer stone brick wrench:دقيت المسمار ب%|nail:دقيت % في الخشبة|tape rope:ربطت الخشبة ب%|knife key:طلعت المسمار ب%",
drill:"torch phonelight lantern candle:نورت المثقاب ب%|hammer nail:دقيت % في الخشبة|knife stick pliers:حفرت الخشبة ب%",
ember:"fan paper news book folder plate lid pump:هويت على {T} ب%|charcoal wood box:حطيت % على النار|candle torch:ولعت النار ب%|oil:صبيت % على النار",
rain:"bag towel shmagh:غطيت الفرشة ب%|umb:فتحت % فوق {P}|bucket cup plate:حطيت % قدام الخيمة|tape gum:لزقت الخيمة ب%|rope peg:ربطت الخيمة ب%|box lid plank:غطيت الخيمة ب%|shirt pillow karak:عطيت {P} %",
boil:"lid plate:غطيت القدر ب%|spoon stick:حركت القدر ب%|kglove glove:لبست % وشلت القدر|water ice:صبيت % على القدر|fan:هويت على القدر ب%",
burnt:"bread onion:حطيت % على القدر|water:صبيت % على القدر|phone nokia:طلبت {N} ب%|coin:دفعت ب% وجبت {N}|fan perfume bakhoor:هويت على القدر ب%|spoon:حركت القدر ب%",
splash:"lid plate box umb towel shmagh news:غطيت المقلاة ب%|kglove glove:لبست % وشلت المقلاة|glasses facemask shirt mask:لبست %|spoon stick:شلت المقلاة ب%",
gas:"stove oven wood charcoal candle:طبخت على %|wrench:صلحت الغاز ب%",
fridge:"ice:حطيت % على الأكل|fan:هويت على الثلاجة ب%|bag box bucket lid plate towel:حطيت % على الأكل|water:صبيت % على الأكل|cleaner tissue sock shmagh:مسحت الثلاجة ب%|coin:دفعت ب% وجبت ثلج|stove oven:طبخت الأكل على %",
recipe:"phone nokia:دورت على الوصفة ب%|book paper folder files news:عطيت الطباخ %|lens glasses torch:دورت على الوصفة ب%|spoon sugar cardamom onion rice egg water milk:حطيت % في القدر|dates bread:عطيت الضيف %"});
/* (whoever is upset or waits is cheered up with these, whatever the trouble; {P} is he) */
const MOOD=/ينس|انسي|تنس|مبسوط|يضحك|ترتاح|يرتاح|يهد|تهد|يرض|ارضي|يسامح|يفرح|تفرح|يستانس|ونس|وقت|forget|happy|laugh|calm|busy|cheer|smile|relax|feel better|forgive|time/,
 CHEER="mask:لبست % قدام {P}|drum horn:طبلت ب% للناس|book news:قريت للناس من %|phone nokia cd pad:شغلت أغنية من %|flower teddy balloon ball dates honey gum cream sandwich karak coffee water milk coin perfume candle ice cup:عطيت {P} %|wand:سويت سحر ب%";
const HOWS=new Map(Object.entries(HOW).map(([t,s])=>[t,s.split("|").flatMap(q=>{const i=q.indexOf(":");return q.slice(0,i).split(" ").map(k=>[k,q.slice(i+1)])})]));
const KM=new Map(Object.entries(KIND).map(([k,s])=>{const m=new Map();s.split("|").forEach(q=>{const i=q.indexOf(":");q.slice(0,i).split(" ").forEach(w=>m.has(w)||m.set(w,q.slice(i+1)))});return[k,m]}));
KM.set("cheer",(()=>{const m=new Map();CHEER.split("|").forEach(q=>{const i=q.indexOf(":");q.slice(0,i).split(" ").forEach(w=>m.set(w,q.slice(i+1)))});return m})());
const OK=new Map(OFKIND.split("\n").map(l=>{const[t,q]=l.split("|");return[t,q.split(";").map(x=>{const i=x.indexOf(" "),[T,P,N]=x.slice(i+1).split("/");return{k:x.slice(0,i),T,P:P||T,N:N||T}})]}));
/* items that are used alike */
const ALIKE=[["tissue","news","towel","cotton","shmagh","sock","shirt","paper","brush"],["tape","gum"],["dates","sandwich","bread","rice","honey","gum"],["karak","coffee","milk","water"],["phone","nokia"],["torch","phonelight","lantern","candle"],["bone","fish","sandwich"],["ball","yarn"],
 ["balloon","teddy"],["wrench","pliers","pipe"],["bucket","cup","dallah"],["stick","broom","umb","ruler"],["wood","charcoal"],["sand","sugar"],["plank","brick","stone"],["facemask","mask"],["glove","kglove"],["hammer","stone"],["flower","teddy"],["coin","phone"]];
const put=(s,n)=>s.replace("ب%","ب"+n).replace("%",n);
/* the story's own word on this thing in this problem (null: it says nothing about it) */
function own(sc,k,n){const L=sc&&HOWS.get(String(sc.t||"").trim());if(!L||!k)return null;let q=L.find(e=>e[0]===k);if(!q)for(const g of ALIKE)if(g.includes(k)&&(q=L.find(e=>g.includes(e[0]))))break;
 if(!q)return null;/* (what is said of the first item must be true of this one: nobody pours tissues) */if(q[0]!==k&&/صبيت|كبيت|كتبت|لبست/.test(q[1])&&!/^(water|bucket|milk|karak|coffee|cup|dallah|kglove|glove|shoe|sock)$/.test(k))return null;
 return put(q[1],n)}
/* what anybody would do with it in a trouble of this kind */
function kind(sc,k,n){const L=sc&&OK.get(String(sc.t||"").trim());if(!L||!k)return null;for(const q of L){const m=KM.get(q.k),s=m&&m.get(k);if(s)return put(s.replace(/\{L\}/g,"لل"+q.T.replace(/^ال/,"")).replace(/لـ\{P\}/g,"لل"+q.P.replace(/^ال/,"")).replace(/\{T\}/g,q.T).replace(/\{P\}/g,q.P).replace(/\{[NH]\}/g,q.N),n)}return null}
/* (its own entry; then its kind of trouble; then what a thing like it does) */
function sent(sc,k,n,said){if(said&&MOOD.test(said)){const L=OK.get(String(sc&&sc.t||"").trim()),q=L&&L.find(q=>q.P!==q.T)||L&&L[0],m=KM.get("cheer").get(k);if(m&&q&&!(L.some(x=>(KM.get(x.k)||new Map()).has(k)))&&!own(sc,k,n))return put(m.replace(/\{P\}/g,q.P),n)}
 const L=sc&&HOWS.get(String(sc.t||"").trim()),e=L&&L.find(q=>q[0]===k);return e?put(e[1],n):kind(sc,k,n)||own(sc,k,n)}

/* ---------- his text, clause by clause ----------
   [{txt: his own words, s: normalised, main: without what stands after «عشان، لين، قبل، until, so»}] */
const THEN=/^(ثم|بعدين|بعدها|وبعدين|وبعدها|then|afterwards|next)$/,WHY=/^(عشان|علشان|عشانهم|لين|الين|حتي|لكي|كي|لاجل|قبل|بدل|until|till|before|so|because|while)$/;
let GV=null;const gv=()=>GV||(GV=LEX.GOAL.re(LEX.GOAL.V("تحكم|نظم|رتب|وجه|قود|رشد|جمع|شغل|لهي|سلي|ونس|ضحك|حذر|نبه|صالح|صادق|ستسلم|قنع|تفاهم|ترجي|هدي|طمن|حمي|ضيف|وزع|قدم|رشو|نقذ|شجع|دل|انظف|control|direct|manage|guide|organi[sz]e|entertain|distract|warn|convince|persuade|protect|serve|rescue|lead|gather|calm")));
const starts=w=>/^و?(?:اخلي|خليت|نخلي)/.test(w);
function clauses(text){const T=String(text||"").replace(/[،؛;,.!؟?\n]+/g," ، ").split(/\s+/).filter(Boolean),L=[];let cur=[],tail=0;const flush=()=>{if(cur.length)L.push(cur);cur=[];tail=0};
 const verb=w=>{if(!w||/^ال|^لل|^بال/.test(w))return false;if(starts(w)||gv().test(" "+w+" "))return true;try{return/^(?:[انيتس]|.*ت$)|^[a-z]/.test(w)&&!/^(?:the|a|an|my|his|with|to|it)$/.test(w)&&LEX.acts(w,w).length>0}catch(e){return false}};
 for(let i=0;i<T.length;i++){const w=T[i],n=nrm(w),nx=nrm(T[i+1]||"");if(w==="،"){if(verb(nx.replace(/^و(?=[ان])/,""))||THEN.test(nx))flush();continue}
  if(THEN.test(n)){flush();continue}
  if((n==="and"||n==="و")&&verb(nx)&&!(tail&&/^ي/.test(nx))){flush();continue}
  if(/^و[انت]/.test(n)&&n.length>3&&verb(n.slice(1))||/^و.{2,}ت$/.test(n)&&verb(n.slice(1))||cur.length&&!tail&&/^(?:وما|ومحد)$/.test(n))flush();
  if(WHY.test(n))tail=1;cur.push(w)}
 flush();return L.map(q=>{const s=nrm(q.join(" "));let m=q.findIndex((w,i)=>i&&WHY.test(nrm(w)));return{txt:q.join(" "),s:" "+s+" ",main:" "+(m>0?nrm(q.slice(0,m).join(" ")):s)+" "}})}

/* ---------- a wish, or work? ---------- */
/* what he said of a thing he picked: «بالمكبر» is the horn to one, a loudspeaker to another */
const CALLED=[[/بوق|مكبر/,"مكبر الصوت|مكبر|الميكروفون|مايك|speaker ?phone|megaphone|loud ?speaker|bull ?horn|speaker|horn"],[/راية/,"العلم|علم|الرايه|العلم الابيض|white flag|flag"],[/طبل/,"طبله|الطبله|الطبل|drum"],[/عظم/,"العظمه|bone"]];
const nameIn=it=>String(it&&(it.n||it.label)||"").trim();
const named=(s,it)=>{const l=nameIn(it),q=nrm(l);if(!q)return false;try{if(LEX.item(s,{n:l},s)>=0)return true}catch(e){}return CALLED.some(([r,w])=>r.test(q)&&LEX.GOAL.has(s,w))};
const keyOf=it=>{if(!it)return"";try{if(it.sp!==undefined||it.cat!==undefined)return ikey(it)}catch(e){}try{const k=typeof CT!=="undefined"&&CT.icOf(it);if(k)return k}catch(e){}try{return window.IC&&IC.idFor(nameIn(it),it.sp||it.icon,it.id)||it.id||""}catch(e){return it.id||""}};
/* deeds that nobody does by wishing for something: with one of these the sentence means what it says (unless the trouble needs just that) */
const PLAY=new Set("throw kick eat drink sell run sleep dance sing pray cry swim crawl tickle bite karate somersault workout yoga sneeze skate disguise imitate strum rap wink flex propose lasso smash become fly swap break bury plant paint draw marry tie wear hug pay".split(" "));
/* (words that only name what should come of it) */
const WEAK=new Set("stop use help save protect repair calm hide take remove expel vanish go come leave trip burn look think say wait put bargain make have see find cool dry heat fill wash clean open close laugh cheer move level count build switch hold".split(" "));
const MAKE=/^ (?:و|ف|عشان |علشان |ابي |ابغي |اقدر |احاول |لازم )?(?:اخلي|خليت|نخلي|خلي|بخلي|نخليه|اخليه|اخليها|اخليهم|خليته|خليتها|خليتهم|خليه|خليها|خليهم|اضمن|احاول|اقدر|ابي|ابغي)(?= )/,
 NOT=/^ (?:و|ف|عشان |علشان )?(?:محد |ماحد |مافيه |مافي |(?:ما|لا|ولا|بدون|بدون ما) (?:احد|حد|فيه|(?!ادري|اعرف|ابي|ابغي|اقدر|ادبر|تقول)[ايتن][ء-ي]+(?<!ت) ))/,
 BACK=/^ (?:و|ف)?(?:ارجع|رجعت|نرجع|ارجعه|ارجعها|رجعته|رجعتها|اعيد|عدت)(?= )(?! (?:ل?لبيت|للبيت|البيت|ورا|انام))/,
 END=/^ (?:و|ف|عشان |علشان |كذا )?(?:ي[ء-ي]{2,}|(?:تن[ء-ي]{2,}|تت[ء-ي]{2,}|توصل|تحمي|تخلص|تضيع|تدخل|تصير|ترجع|تنحل|تنشف|توقف|تطفي|تنطفي|تبرد|تشتغل|تمشي|تسكت|تهدا|تهدي|تختفي|تنفتح|تطلع|تثبت|تتصلح|تنظف|تدفا|تخف|تروح|تبقي|تكون|تفرح|تنسي))(?= )/,
 AIM=/^ (?:و|ف)?(?:اتهرب|تهربت|انسي|نسيت|اكمل|كملت|نكمل|اعرف|نعرف|عرفت|اخلص|اسلم|اعوض|اكسب|اقنع|اسكت|اهدي|هديت|اكتم|كتمت|اوقف|وقفت|نوقف|اصلح|صلحت|نصلح|احل|حليت|نحل|اتخلص|تخلصت|اتفادي|امنع|منعت|احمي|حميت|استر|سترت|اخفي|خفيت|انقذ|انقذت|احافظ|اطمن|طمنت|اضبط|ضبطت|ازبط|زبطت|اتصرف|تصرفت|استخدم|استخدمت|استعمل|استعملت|نستخدم|اكسب|كسبت|اعالج|عالجت|اخفف|خففت|اساعد|ساعدت|ارضي|رضيت|اراضي|راضيت|اعوض|عوضت|نلقي|القي|لقيت|الاقي|اضيع|اخلص|خلصت|اقلل|اتاكد|انهي|احسن)(?= )/,
 ENG=/^ (?:and |so |then |i |we |to |will |ill |id |can |want to |would |just |try to |i want |we want )*(?:make|made|let|get|got|keep|kept|help|helped|stop|stopped|prevent|avoid|use|used|using|save|saved|solve|solved|fix|fixed|protect|turn|bring|ensure|restore|nobody|no one|noone|no more|somebody|someone|everyone|everybody|people|the|it|they|there|now|he|she|his|her|have|find|finds|show|hunt|free|calm|distract|forget|kill time|pass the time|see|know|survive|escape|soften|cheer|give (?:the|him|her|them) (?:[a-z]+ )?(?:a )?(?:break|time|chance|light|hope)|take (?:the )?(?:[a-z]+ )*(?:away|off|care)|with)(?= )/;
const SAFE=/(?:^| )و?(?:ناشف|مرتاح|دافي|دفيان|سالم|نظيف|مبسوط|سليم|هادي|بامان|بردان|منور)(?:ه|ين|ات)?(?= |$)|(?:^| )(?:dry|safe|warm|happy|calm|clean|comfortable|quiet) (?:again|now|with|and|$)/,
 THING=/^ ال[ء-ي]+ (?:ال[ء-ي]+ )?(?:ي|ت)[ء-ي]{2,}(?= )/;
const DID=/^ (?:the |it |they |he |she |his |her |now |i |we )*(?:[a-z]+ )?(?:is|was) /;
/* does this clause say what should come of it, and not what his hands do? */
function is(q,sc){const s=q.main||q;if(/ by [a-z]+ing /.test(s))return false;if(!(MAKE.test(s)||NOT.test(s)||BACK.test(s)||END.test(s)||AIM.test(s)||ENG.test(s)||DID.test(s)||THING.test(s)&&!LEX.acts(s.trim(),s.trim()).some(h=>!WEAK.has(h.k))||SAFE.test(s)))return false;
 if(END.test(s)&&/^ (?:و|ف|عشان |علشان |كذا )?ي/.test(s)||SAFE.test(s))return true;   // (it is somebody else who does that, once all is well: «يرقصون بالنور»)
 const v=typeof SENSE!=="undefined"&&sc?SENSE.of(sc).v:new Set(),low=s.trim();let H=[];try{H=LEX.acts(low,low)}catch(e){}
 if(/^و?[ء-ي]+ت(?= |$)/.test(low)&&H.some(h=>h.at<2&&PLAY.has(h.k)))return false;   // («تنكرت»: he has done it)
 return!H.some(h=>PLAY.has(h.k)&&!v.has(h.k)&&!(typeof SENSE!=="undefined"&&SENSE.not(low,h.at))&&!noun(low,h.at))}
/* («the burn», «a break»: a thing, not a deed) */
const noun=(low,at)=>/(?:^| )(?:the|a|an|his|her|my|their)\s*$/.test(low.slice(0,at));
const KIN=["put cover hide","dry wash rub sweep suck clean","give feed serve","pull remove fetch lift pluck","blow cool","tape repair wrap plug stick","tie wrap hold"].map(g=>g.split(" "));   // (as good as the same deed)
/* does he do with it what one does with it here? (the same deed as in the sentence above) */
function same(sc,it,K){const t=sent(sc,keyOf(it),nameOf(nameIn(it)));if(!t||/للناس$/.test(t)/* (music mends nothing by itself) */)return false;try{const l=nrm(t);return LEX.acts(t,l).some(h=>!/^(use|go|take)$/.test(h.k)&&K.some(k=>k===h.k||KIN.some(g=>g.includes(k)&&g.includes(h.k))))}catch(e){return false}}
/* -> {text, n: how many wishes, its: the things they are done with, q: [{txt,s,main,wish: the deed or null,its}]} */
function plain(sc,items,text){const L=clauses(text),E={text:String(text||""),n:0,its:[],q:L};if(!sc||!L.length||!items||!items.length)return E;
 L.forEach(q=>{q.own=items.filter(i=>named(q.s,i));q.is=is(q,sc);
  /* (a verb we have never met, with a thing that is good for this: what else would he do with it?) */if(!q.is&&/^ (?:[انيت][ء-ي]{2,}|[ء-ي]{2,}ت|[a-z]{3,}) /.test(q.main))try{const l=q.main.trim();q.is=q.guess=!LEX.acts(l,l).length&&!SENSE.more(l).length}catch(e){}});const free=items.filter(i=>!L.some(q=>q.own.includes(i)));let work=0;
 const goals=q=>{try{const v=SENSE.of(sc).v;return LEX.GOAL.of(q.main.trim()).some(k=>v.has(k))}catch(e){return false}};
 L.forEach(q=>{q.wish=null;if(!q.is||goals(q)){work++;return}let I=q.own;if(!I.length)I=L.length>1&&L.some(r=>r!==q&&r.own.length)?[]:free;const G=I.map(i=>[i,sent(sc,keyOf(i),nameOf(nameIn(i)),q.s)]).filter(x=>x[1]&&!(q.guess&&/للناس$/.test(x[1])));
  /* (an item that is no help here: his own words stand) */if(!G.length){q.idle=!I.length;return}
  q.wish=G.slice(0,2).map(x=>x[1]).join(" ثم ");q.its=G.slice(0,2).map(x=>x[0]);E.n++;E.its.push(...q.its)});
 /* («وما احد يشوفها» after a real deed: that is what it is for, nobody does it) */
 const out=L.filter(q=>!(q.idle&&(work||E.n)&&NOT.test(q.main)&&(q.drop=1)));if(E.n||out.length<L.length)E.text=out.map(q=>q.wish||q.txt).join(" ثم ");return E}
return{HOW,KIND,OFKIND,ALIKE,own,kind,sent,nameOf,nrm,HOWS,OK,THEN,WHY,clauses,named,is,same,plain,keyOf}})();
