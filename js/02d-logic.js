"use strict";
/* ===== LOGIC: no dice =====
   What a plan comes to follows from what the things in his hand are, what he does with them, and what this disaster needs. The same plan ends the same way
   for everybody, every time, and the reason can be told in a sentence.
   I[key] = what a thing is made of (properties) and what it does when it is no help (its own little disaster, said on the card and played in the film).
   CAN[deed] = the properties a deed takes: water is wiped up with anything that drinks, a wheel is held up by anything hard. A thing nobody thought of is
   right when it can really do what is asked of it, and wrong when it cannot.
   LOGIC.judge(sc,items,text,o) -> {oc, rs, use, it, gag}
     oc    saved (right thing, right use) · absurd_win (it holds, with a price: gag) · chaotic_fail · backfire
     rs    why, in one word (js/06d-verdict.js and LOGIC.line say it): full half mix clumsy hands improv self late | blank say else cant wrong worse mix late
     gag   the price or the consequence, from the thing itself: stick food noise wet wind smell hot heavy sharp slip tangle (cine3d-gag.js plays it) */
const LOGIC=(()=>{
const I={};`
tissue|soak soft flat|صار عجينة بيضاء ملزوقة بكل شي
news|flat soak read|طلع فيه الخبر قبل ما تخلص الكارثة
fan|wind flat|هوّت على المصيبة لين ارتاحت
cup|hold hard frag|انملى وفاض وانكسر، بهالترتيب
coffee|wet hot drink|انشربت، والمصيبة تنتظر الفنجان الثاني
bucket|hold hard big|دخلت رجلك فيه وما طلعت
umb|big flat long|انفتحت بوجهك وطيّرت العقال
shmagh|flat soft tie wear|طار وراح يفزع لأحد ثاني
tape|glue tie|لزق في يدك وفي يدك الثانية وفي ثوبك
pillow|soft big|نام عليها اللي جاي يساعد
stick|long hard|دخلت في عين الموضوع
broom|long sweep|رفعت الغبار اللي كان مرتاح من سنة
sock|soft wear smell plug|ريحته أخلت المكان قبل المصيبة
towel|soak soft flat tie|شربت كل شي إلا اللي تبيه
perfume|wet smell nice|صارت المصيبة ريحتها عود
bakhoor|flame smell nice|الدخان زاد والكل صار يدمع
phonelight|glow elec|نوّر وجهك وأنت محتار
torch|glow elec long|كشف حجم المصيبة الحقيقي
lantern|glow flame|قام يغنّي في نص الكارثة
spoon|hard dig metal|غرفت فيها الهوا
bat|long hard|ضربت كل شي ما عدا المشكلة
ball|bounce toy|نطّت ونطّ وراها كل العيال
phone|call glow elec|رد عليك «الرقم المطلوب مشغول»
alarm|noise elec|رنّ وصحّى الحارة، والمصيبة صاحية أصلاً
dallah|hold hot metal wet|انكبت على اللي ما انكب عليه شي
book|flat read hard|قريت المقدمة والمصيبة خلصت الفصل الأول
ruler|long flat hard|قاست المصيبة بالضبط: كبيرة
lens|frag look|كبّرت المشكلة، حرفياً
balloon|wind toy light|فرقع وانخلع قلب الموجودين
water|wet|بلّل الكل وصارت مصيبتين
karak|wet hot drink sweet|انشرب، والكل طلب ثاني
dates|food sweet nice|انأكل والنواة طاحت بالمكان الغلط
drum|noise hard hold|صار عندنا كارثة بإيقاع سامري
remote|elec|ضغطت كل الأزرار وتغيّرت القناة عند الجيران
nokia|call hard heavy|طاح وكسر البلاط وما انكسر
fish|food smell wet slip|زلقت من يدك وصارت هي المصيبة
yarn|tie soft|التفّ على رجولك لين صرت أنت الكبة
mirror|flat frag glow look|شفت فيها وجه المتورّط
rope|tie long|ربطت فيه نفسك بنجاح
ladder|big long hard climb|طلعت فوق وما لقيت إلا نفس المصيبة
plank|big flat hard long|لفّيت فيه وضربت كل اللي وراك
wrench|hard metal tool|فكّ الشي الوحيد اللي كان ماسك
jack|hard metal lift heavy|رفع كل شي إلا المعنويات
glove|soft wear hit|لكمت المشكلة وعصّبت أكثر
horn|noise|انصمّت الآذان والمصيبة ما سمعت
magnet|metal pull|لزقت فيه مفاتيح كل الموجودين
bone|food hard toy|جا عليها كل كلب في المدينة
pump|wind tool|نفخت المصيبة وصارت أكبر
bag|flat hold plug|طار مع الهوا وراح يتمشى
shoe|wear hard|رميته وصرت حافي في المصيبة
ice|cold wet slip|ذاب وزحلق ثلاثة، أولهم أنت
shirt|wear flat soft|صار عندك ثوب نظيف ومصيبة وسخة
mask|wear toy scare|ضحّك الكل وما ضحّك المصيبة
charger|elec tie|سلكه أقصر من المشوار بشبر
coin|money metal flat|تدحرج ودخل تحت شي ما يتحرك
plate|flat hard frag|انكسر وقالوا «خذت الشر وراحت»، وما راحت
flower|nice smell|ذبلت من كبر المصيبة
teddy|soft toy big|حضنته وبكيتوا سوا
honey|glue food sweet|لزق في كل شي ونادى نمل الحارة
sand|soak heavy dig|دخل في العيون وفي النعال وفي الرز
chair|big hard sit climb|جلس عليه واحد يتفرج
candle|flame glow|طفت من تنهيدتك
box|big hold flat|دخلت فيه القطة وصار بيتها
hammer|hard heavy metal tool|كسر الشي السليم
pliers|hard metal tool grab|مسك طرف ثوبك ورفض يتركه
peg|hard long|دخل في الأرض وسلّم على النمل
nail|metal sharp|دخل في كل شي إلا مكانه
facemask|wear soft flat|غطّى ابتسامتك وما غطّى المصيبة
briefcase|hold hard flat|انفتح وطلع منه غداك
oil|wet slip|زحلق الكل ومشّى المصيبة أسرع
stone|hard heavy|طاح على رجلك أنت
charcoal|flame hot|سوّد الثوب والوجه والمستقبل
compass|look|أشّرت على الباب: اهرب
wood|hard flame long|دخلت في يدك شوكة وصارت هي القضية
sandwich|food|أكلته وأنت تفكر
key|metal tool|ما ركب على شي، كعادته
lid|flat hard|تدحرج مثل الكفر وطلع من الباب
bread|food soft soak|تفتفت وجا الحمام
stove|flame hot big|زاد الوضع سخونة، حرفياً
oven|flame hot big heavy|انطبخت المصيبة واستوت
onion|food smell|بكّى الكل، على الأقل صار لهم سبب
sugar|food sweet|وصل خبره لنمل الحي المجاور
cardamom|smell nice|صارت المصيبة على كيفها، بالهيل
cleaner|wet clean|طلعت رغوة ودخلنا في حفلة رغوة
knife|sharp metal|قصّ الشي الوحيد اللي ماسك الوضع
cream|soft food slip|صار كل شي أبيض وزلق
milk|wet drink food|انكب، والبكاء عليه ما ينفع
paper|flat light read|كتبت عليها «ساعدوني» وطارت
folder|flat read|رتّبت فيه المصيبة أبجدياً
files|flat read|تطايرت الأوراق وصرت تجمعها
cotton|soak soft plug|حطيته بأذانك وارتحت لحالك
pipe|hard metal tool long|فتح الموية بدل ما يسكرها
colleague|call alive|قال «دقيقة وجاي» وللحين
camel|alive big heavy|جلست وما قامت، وصارت هي الموضوع
mobo|elec frag|طلعت شرارة وتحية من ٢٠١١
cd|flat glow|دار ودار وما شغّل شي
gum|glue|لزقت في الشماغ، وهذي قضية ثانية
wand|toy long|قلت «ابرا كدابرا» والمصيبة صفّقت لك
plunger|pull plug long|لزقت في الجدار وعلّقتك معها
flag|flat long wave|رفعتها، والمصيبة قبلت استسلامك
pad|elec toy|ضغطت «إعادة المرحلة» وما صار شي
egg|food frag slip|انكسرت من أول نظرة
cactus|sharp|سلّم عليك وما فكّك
brush|sweep tool|تحتاج أربع سنين على هالمعدل
kglove|wear soft hotok|صرت طبّاخ واقف قدام مصيبة
rice|food soak|انتثر، والحمام دعا لك
bulb|glow frag elec|جاتك فكرة… بس في اللمبة
glasses|wear look frag|صرت تشوف المصيبة بدقة عالية
brick|hard heavy|طاحت على رجلك وغنّيت
pan|hard metal hot|رنّت على راسك وفي الذاكرة
rocket|flame|طار وترك لك الفاتورة
`.trim().split("\n").forEach(l=>{const[k,p,b]=l.split("|");I[k]={p:new Set(p.split(" ")),b}});
const CAN={};`
cover wrap hide shade close:flat big soft wear
dry suck rub clean:soak soft
sweep tidy move expel:sweep long flat wind
plug insert:plug glue soft
tape stick:glue
repair connect sew build hang hold:glue tie tool
tie:tie
pull fetch take remove seek:tie long pull grab tool dig metal
push hit smash hammer scare chase:hard heavy long hit
lift put stop sit climb ride jump:big hard lift climb sit heavy soft
cut open:sharp tool metal
pour wash cool extinguish spray fill mix:wet cold hold clean
blow shake:wind flat
burn heat cook:flame hot
switch look check search open:glow look elec
call shout wave whistle sing play say:call noise wave read toy
distract give calm feed lure imitate:food sweet toy nice noise drink money alive
wear swap disguise:wear
pay sell bargain sorry:money nice food sweet
dig:dig long hard
read write think:read
throw:food toy hard
cry:food smell wet
eat drink bite:food sweet drink smell
kick step:wear hard heavy
unplug close switch:elec look
g_traffic g_line g_lead:wave noise glow read toy long
g_warn g_signal:wave noise glow call look flame
g_amuse:noise toy read food sweet glow wear drink alive call
g_serve g_gather g_peace g_talk:food sweet drink nice money read call wave noise
use:*
`.trim().split("\n").forEach(l=>{const[d,p]=l.split(":");d.split(" ").forEach(k=>{CAN[k]=(CAN[k]||[]).concat(p.split(" "))})});
/* the price of a job half done, or what comes of a bad idea: the first of its properties that has one */
const GAG=[["glue","stick"],["slip","slip"],["food","food"],["sweet","food"],["noise","noise"],["call","noise"],["flame","hot"],["hot","hot"],["wet","wet"],["cold","slip"],["smell","smell"],["wind","wind"],["sharp","sharp"],["frag","sharp"],["alive","smell"],["soft","wind"],["tie","tangle"],["heavy","heavy"],["big","heavy"],["hard","heavy"],["elec","hot"],["flat","wind"]];
const key=it=>{try{return typeof ikey==="function"?ikey(it):it.id}catch(e){return it.id}};
const of=it=>it&&(I[key(it)]||I[it.id]||I[String(it.icon||"").replace(/^c_/,"")])||null;
const has=(it,p)=>{const q=of(it);return!!q&&q.p.has(p)};
const can=(it,k)=>{const q=of(it),c=CAN[k];return!!q&&(!!c&&c.some(p=>q.p.has(p))||q.p.has("call")&&q.p.has("alive"))};   // (a friend can do whatever it takes)
const gag=it=>{const q=of(it);if(!q)return"slip";for(const[p,g]of GAG)if(q.p.has(p))return g;return"slip"};
const fail=it=>{const q=of(it);return q?q.b:""};
/* («حطيت مخدة على راسه وبعدها أضحك عليهم»: what he does when it is over is a joke, and takes nothing away from what he did) */
const AFTER=/^(.{6,}?)[\s،,.]+((?:و?بعدها|و?بعدين|و?ثم|و?في الاخير|و?اخر شي|و?خلصنا|و[اني]?(?:ت?ضحك|ت?رقص|صفق|ا?حتفل|شرب|ت?قهو|نام|ت?فرج|صور|غني|سلم))\S*(?:\s.*)?)$/,PARTY=/^(?:dance|drink|sit|sleep|eat|sing|photo|clap|laugh|look|wave|say|show|pose|trip|walk|run|leave)$/;
function judge(sc,items,text,o){if(typeof TIDY!=="undefined"&&!(o&&o.raw)){text=TIDY.tidy(text,sc,items);if(o&&(o.low||o.hits))o=Object.assign({},o,{low:null,hits:null})}const r=judge0(sc,items,text,o);if(/saved|absurd/.test(r.oc)||!text)return r;const m=AFTER.exec(AI.norm(text));if(!m||!LEX.acts(m[1]).length||!LEX.acts(m[2]).every(a=>PARTY.test(a.k)))return r;const q=judge0(sc,items,m[1],Object.assign({},o,{low:null,hits:null}));return/saved|absurd/.test(q.oc)?q:r}
/* who helps whom */
const AIDS={pump:"balloon tire ball",charger:"phone nokia laptop camera mic flashlight radio",hammer:"nail peg",lighter:"candle bakhoor charcoal wood fireworks",spoon:"sugar honey milk cardamom coffee"};
function judge0(sc,items,text,o){o=o||{};
 /* «اخلي السجادة ترجع نظيفة بالمناديل»: he says what he wants, and what it is good for here is known (js/02e-wish.js) */
 const Wi=typeof WISH!=="undefined"?WISH.plain(sc,items,text):{n:0,its:[]};
 const low=o.low||AI.norm(text),hits=(o.hits||LEX.acts(text,low)).concat(typeof SENSE!=="undefined"?SENSE.goals(low):[]),md=sc.mode||"two",blank=!String(text||"").trim();
 const N=typeof SENSE!=="undefined"?SENSE.of(sc):{v:new Set(),x:new Set(),n:0},said=i=>LEX.item(text,i,low)>=0;
 // (the pump blows the balloon up, the hammer drives the nail: whoever helps the right thing do its work is right as well)
 const good=items.filter(i=>fits(sc,i.id));if(!blank)for(const i of items)if(!good.includes(i)&&said(good[0]||i)&&good.some(g=>(AIDS[key(i)]||"").split(" ").includes(key(g))&&said(g)))good.push(i);
 const oth=items.filter(i=>!good.includes(i)),nm=items.filter(said),hand=nm.length?nm:items;
 /* (the things he does the right work with, whether he says the work or only what should come of it) */
 const KS=hits.filter(h=>h.k&&!SENSE.not(low,h.at)).map(h=>h.k),mine=typeof WISH==="undefined"?[]:items.filter(i=>(!N.x.has(key(i))||key(i)!=="water"&&/^عطيت/.test(WISH.sent(sc,key(i),"")||""))&&(Wi.its.includes(i)||(said(i)||items.length===1)&&KS.length&&WISH.same(sc,i,KS)));
 /* («لبست قفاز ورجعت السلسلة»: the glove is only on his hand, and his hands do what is needed) */
 const HANDS=/^(?:repair|pull|push|open|remove|insert|connect|put|lift|dig|hold|take|fetch|close|tie|sweep|tidy|build)$/,worn=i=>KS.includes("wear")&&has(i,"wear")&&!N.x.has(key(i))&&said(i)&&KS.some(k=>HANDS.test(k)&&N.v.has(k));
 /* («فصلت الكهرب وطلعت الخبز بالسكين»: with the power off, metal and water are only tools) */
 const cold=KS.includes("unplug")&&KS.length>1&&N.v.has("unplug");
 const harm=i=>!(cold&&(has(i,"metal")||has(i,"wet"))&&said(i))&&!good.includes(i)&&!mine.includes(i)&&!worn(i)&&((sc.bad||[]).includes(i.id)||N.x.has(key(i))),worse=hand.filter(harm),bad=oth.filter(harm);
 const us=mine.some(i=>good.includes(i))&&!worse.length?2:AI.used(sc,items,text,low,hits),need=md==="two"||md==="hard"?2:1;
 const KK=[...new Set(hits.filter(h=>!SENSE.not(low,h.at)).map(h=>h.k))].sort((a,b)=>(N.v.has(b)?1:0)-(N.v.has(a)?1:0));
 const R=(oc,rs,use,it)=>{it=it||hand[0]||items[0]||null;return{oc,rs,use,it,k:KK[0]||(it?LEX.afford(it):""),gag:it?gag(it):"slip"}};
 // «الصح بس»: one wrong thing in the bag spoils the whole job
 if(md==="hard"&&oth.length&&good.length)return R(oth.length>1||bad.length?"backfire":"chaotic_fail",us||blank?"mix":"else",us,bad[0]||oth[0]);
 // (time ran out and he had nothing to say)
 if(o.late&&(blank||!us))return R(bad.length&&!good.length?"backfire":"chaotic_fail","late",us);
 const cap=(oc,rs,use,it)=>o.late&&oc==="saved"?R("absurd_win","late",use,it):R(oc,rs,use,it);
 if(us===2){
  if(!good.length)return cap(md==="luck"?"saved":"absurd_win","hands",2);
  const w=nm.find(i=>oth.includes(i));if(w)return cap("absurd_win","mix",2,w);           // (the right one did it, the other one left its mark)
  return good.length>=need?cap("saved","full",2,good.find(said)||good[0]):cap("absurd_win","half",2,good.find(said)||good[0])}
 // a deed this disaster needs, with a thing nobody would have thought of: can it?
 const K=KK.filter(k=>N.v.has(k)),im=!worse.length&&mine.find(i=>!good.includes(i))||!worse.length&&hand.find(worn)||!worse.length&&!KK.some(k=>AI.IDLE.has(k)&&!N.v.has(k))&&hand.filter(i=>!good.includes(i)).find(i=>K.some(k=>can(i,k)));
 if(im)return cap(md==="luck"?"saved":"absurd_win","improv",2,im);
 if(cold&&hand.some(i=>said(i)&&N.x.has(key(i))&&has(i,"metal")))return cap(md==="luck"?"saved":"absurd_win","improv",2,hand.find(i=>N.x.has(key(i))));
 if(us===1&&good.length)return cap("absurd_win","clumsy",1,good.find(said)||good[0]);
 if(good.length&&!hits.length){// (he chose well and wrote nothing: the thing does its own work, and nobody claps. He wrote something else altogether: nothing is done)
  if(blank&&!oth.length)return cap("absurd_win","self",2,good[0]);return R(bad.length?"backfire":"chaotic_fail",blank?"blank":"say",0,bad[0]||oth[0]||good[0])}
 if(good.length)return R("chaotic_fail","else",0,nm[0]||good[0]);
 if(worse.length)return R("backfire","worse",0,worse[0]);
 return R("chaotic_fail",K.length?"cant":blank?"blank":"wrong",0)}
/* ---- the line under the title: what happened, in the words of what he did ---- */
const L={
 full:["{d}… والعم الكبير قال «هذا اللي أبيه زوج لبنتي»!","{d}. خلاص، سجّلوه في الدفاع المدني!","{d}، وانطلب منك تفزع عند الجيران بعد!","{d}… لا حظ ولا صدفة، هذا مخ!","{d}، والمصيبة طلبت منك رقم التواصل!","{d}. حتى أمك بتفتخر، وهي صعبة!"],
 hands:["بدون ولا غرض! يدّينك بس، والأغراض بالشنطة زعلانة","حلّيتها بيدك والشنطة كلها ديكور!","عندك شنطة كاملة وحلّيتها بأسلوبك… احترام!"],
 improv:["«{n}»؟! ما خطر على بال أحد… بس منطقياً يمشي!","«{n}» لأول مرة بالتاريخ يشتغل هالشغلة!","المهندس بكى لما شاف «{n}»… بس انحلّت!","قالوا «{n}» ما ينفع. قلت: شوفوا!"],
 self:["ولا كلمة! «{n}» فهم لحاله وسوّى الشغل عنك","أنت ساكت و«{n}» يشتغل. من البطل فيكم؟"],
 say:["كلام جميل… بس وش نسوي بـ«{n}»؟ ما قلت","«{n}» ينتظر التعليمات، وأنت تسولف"],
 else:["الحل كان بيدك: «{n}»! وأنت رحت لمكان ثاني تماماً","«{n}» يطالعك وينتظر… وأنت مشغول بشي ثاني!"],
 cant:["الفكرة صح والغرض لا: «{n}» {b}","المفروض تنفع لو ما كانت بـ«{n}»! {b}"],
 wrong:["«{n}» {b}","جبت «{n}»… {b}!"],worse:["«{n}» {b}، وارتدّت عليك!","كانت مصيبة وصارت مسلسل: «{n}» {b}!"],
 mix:["الشلّة خربت بواحد: «{n}» {b}","كل شي كان ماشي لين دخل «{n}»… {b}!"],
 blank:["وقفت ساكت و«{n}» {b}","لا خطة ولا كلمة، و«{n}» {b}"],late:["وأنت تفكّر خلص الوقت، و«{n}» {b}","الساعة ما تنتظر أحد! «{n}» {b}"],judge:["الحكم قرأ خطتك مرتين وطلب موية"]};
/* the price, said (what the film shows after it) */
const P={stick:["بس «{n}» لزق فيك وصرتوا أصدقاء للأبد","بس للحين تحاول تفكّ «{n}» من يدك"],food:["بس القطة شمّت «{n}» وعزمت نفسها","بس انفتح بوفيه حق القطط على «{n}»"],tangle:["بس «{n}» التف على رجولك ومشيت مثل البطريق","بس ربطت نفسك معها وصرتوا طرد واحد"],noise:["بس الحارة كلها صحت تسأل وش السالفة","بس الكل صار يتكلم بالإشارة من الصمم"],
 wet:["بس الأرض صارت مسبح، وأول من زحلق أنت","بس الكل طلع مبلول وكأنه راجع من العمرة بالمطر"],slip:["بس زلقت عليها وطحت قدام الكل","بس الأرض صارت حلبة تزلج"],hot:["بس طلع دخان من ثوبك وأنت تبتسم","بس احترق طرف الثوب وسوّيت نفسك ما تدري"],
 smell:["بس الريحة طردت الكل برّا","بس الكل صار يتنفّس من فمه"],wind:["بس طارت الشماغات والهيبة معها","بس الهوا لخبط كل اللي حولك"],sharp:["بس انشق ثوبك من ورا ومحد قال لك","بس وخزك وصرخت صرخة مو رجولية"],heavy:["بس طاح «{n}» على رجلك وغنّيت أوبرا","بس «{n}» اختار رجلك عشان ينزل عليها"]};
const fill=(s,v)=>s.replace(/\{(\w)\}/g,(m,k)=>v[k]==null?"":v[k]);
/* what came of the deed itself, where the story has no words of its own for the thing: «منشفة» + dry -> «شرب آخر قطرة» */
const DID={};`
dry suck rub clean|ما خلّى ولا قطرة
tape stick|لزقها ولا كأن شي صار
sweep tidy move|رتّبها أحسن من قبل المصيبة
cover wrap hide close|غطّاها ولا أحد لاحظ شي
wear swap disguise|طلعت أشيك من قبل المصيبة
tie pull hold|شدّها شدّة ما تنساها
fetch take remove seek|رجّع كل شي مكانه
call|جاب الفزعة خلال دقيقة
shout whistle wave say scare|والرسالة وصلت للحارة كلها
repair connect sew build insert plug hang|صلّحها أحسن من الوكالة
switch look check search|والدنيا نوّرت
blow shake|غيّر الجو بالكامل
pour wash cool spray fill extinguish|بردت المصيبة وارتاحت
lift climb put stop|ثبّتها مثل برج المملكة
give distract calm play sing feed|والكل نسى المصيبة أصلاً
hit hammer push open cut|ضربة معلّم وحدة وكفت
burn heat cook mix|على نار هادية وانضبطت
pay sell bargain|وبالمفاصل بعد
g_traffic|والسيارات مشت بالدور ولا بوق واحد
g_line|والطابور صار مسطرة
g_lead|والكل طلع سالم وراك
g_warn|والكل انتبه قبل ما يصير شي
g_serve g_amuse|والكل نسى المصيبة أصلاً
g_gather|والحارة كلها صارت معك
g_peace g_talk|وانتهت بصلح وفنجال قهوة
g_signal|وجتك الفزعة من كل مكان
`.trim().split("\n").forEach(l=>{const[d,t]=l.split("|");d.split(" ").forEach(k=>{DID[k]=t})});
/* sc.why: the story's own words of what a thing does here («تلهي القطة وترجع الحذاء») */
function line(sc,items,text,r,h){h=h||0;const it=r.it,n=it?String(it.n||it.label||""):"خطتك",W=it&&sc.why&&sc.why[it.id]||{},win=/saved|absurd_win/.test(r.oc),pick=a=>a[(h>>>4)%a.length],cut=s=>s.length>150?s.slice(0,149)+"…":s;
 const v={n,b:(!win&&(sc.bad||[]).includes(it&&it.id)&&W.b)||fail(it)||"ما عرف وش المطلوب منه",d:W.d?"«"+n+"» "+W.d:"«"+n+"» "+(DID[r.k]||"كان الحل بالضبط")};
 if(r.oc==="saved")return cut(fill(pick(L[r.rs==="improv"||r.rs==="hands"?r.rs:"full"]),v));
 if(win){const a=r.rs==="improv"||r.rs==="hands"||r.rs==="self"?fill(pick(L[r.rs]),v):r.rs==="late"?"على آخر ثانية انحلّت":W.d&&r.rs!=="mix"?v.d:"انحلّت"+(it&&r.rs!=="mix"?" بـ«"+n+"»":"");return cut(it&&r.rs!=="hands"?a.replace(/[!…]+$/,"")+"… "+fill(P[r.gag][(h>>>6)%P[r.gag].length],v):a)}
 return cut(fill(pick(L[r.rs]||L.wrong),v))}
return{I,CAN,of,has,can,gag,fail,judge,line,key,DID}})();
