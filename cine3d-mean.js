"use strict";
/* ============ cine3d-mean.js · CMN · WHAT HE MEANS ============
   One deed after the other, read as anybody would read it: who does it, what it is done to, with what, where it goes and to whom.
     «أعطيه العروس»                      give     the balloon (he spoke of it last) → the bride
     «أثبتها بالمسمار والمطرقة»           hammer   the curtain, with the hammer
     «أحط الرز في صحن جديد»              fill     the new plate, from the pot
     «وأحط تحته طوبة»                    put      the brick, under the ladder (not under the rope it was tied with)
   cine3d-film.js (readPlan) has found the words already: the verbs, the things of the scene, what is in his bag. Here each of them gets its part in
   the sentence. A deed that is not wholly clear is left alone («ok» is not set): then the older reading, or the server's, is taken for that deed only.
     CMN.read(cx) → {C: [{ok, steps: [{do, a, b, with, rel, part, by, cap}]}], refs}      the steps go to CRG.direct (cine3d-rig.js)
   a, b, with: "#3" is the fourth thing of the scene, "@0" the first of the items in cx.its; refs says what each of them is. */
const CMN=(()=>{
const HE="(ه|ها|هم|هن|هما)";
/* where: the word itself, and the same with a pronoun on it («تحته») */
const PREP=[["on","علي|فوق|اعلي|بطرف|براس|بنهايه"],["under","تحت|اسفل"],["in","في|داخل|جوا|جوه|وسط|بوسط|بداخل"],["beside","جنب|بجنب|جانب|بجانب|جمب|يم|عند|قرب"],["around","حول|حوالين|حوالي"],["front","قدام|امام|قبال"],["behind","ورا|وراء|خلف"],["between","بين"],["from","من|عن"],["to","الي|ل|لعند|صوب|نحو|باتجاه"],["with","مع|ب"]].map(([r,w])=>[r,new RegExp("^(?:"+w+")$"),new RegExp("^(?:"+w+")"+HE+"$")]);
const EPREP={on:"on",onto:"on",over:"on",under:"under",below:"under",beneath:"under",in:"in",into:"in",inside:"in",beside:"beside",near:"beside",by:"beside",around:"around",behind:"behind",from:"from",off:"from",to:"to",with:"with",using:"with"};
/* another one, a new one: not the one that stands there broken */
const FRESH=/^(?:ثاني|ثانيه|جديد|جديده|غيره|غيرها|احتياطي|احتياطيه|بديل|بديله|اخر|اخري|نظيف|نظيفه|سليم|سليمه|الثاني|الثانيه|الجديد|الجديده|الاحتياطي|البديل|new|another|spare|second|clean|fresh)$/;
const FEMW=/ه$|..اء$|ات$|^(?:ال)?(?:نار|شمس|ارض|سما|ام|بنت|عروس|سكين|جرايد|مناديل|مسامير|اوتاد|اوراق|نعال|كفرات|العاب|شظايا|كراسي|صحون|اكواب|شمس|طوب|بيض|زجاج)$/,FEMK=/^(papers|ants|fireworks|woman|bride|girl|grandma|mother|cow)$/,MASCW=/^(?:ال)?(?:ماء|شاي|هواء|غطاء|عشاء|غداء|حذاء)$/;
/* words for what is in the scene under another name. kinds, or what it is like (a test on the thing itself) */
const vicOf=A=>!!(A.per&&(A.o&&(A.o.stain||A.o.link)||A.I&&A.I.R&&(A.I.R.stain||A.I.R.snag))),stained=A=>!!(A.per&&(A.o&&A.o.stain||A.I&&A.I.R&&A.I.R.stain));
const ST=re=>A=>re.test(String(A.st0||""));
const ALSO=[[/^(?:محروق|محترق|محروقه|محترقه|حريق|حريقه|لهب)$/,ST(/^(burning|burnt|smoking|exploded)$/)],[/^(?:فستان|طرحه)$/,/^bride$/],[/^(?:بقعه|بقع|لطخه)$/,A=>/^(spill|leaking|splash)$/.test(String(A.st0||""))||A.k==="puddle",null,stained],[/^(?:سلسله|جنزير|دواسه|بدال)$/,/^(bike|motorbike)$/],
 [/^(?:عيال|اطفال|اولاد|بزران|kids|children)$/,/^(boy|girl)$/],[/^(?:رجال|رجل|رجاجيل|شخص|عالقين|موظفين|ركاب)$/,A=>A.per&&/^(cry|panic|stuck|trapped|sweat|shiver|faint|sad)$/.test(A.st0)||A.k==="man"],[/^(?:ضيوف|معازيم|زباين|زبائن|guests)$/,A=>A.per,null,A=>A.k==="guest"],[/^(?:ناس|شباب|كل|جميع|ربع|حضور|موجودين|everyone|people)$/,A=>A.per],[/^(?:فاتوره|فواتير|bill)$/,/^papers$/],[/^(?:غبار|دخان|dust|smoke)$/,A=>/^(smoking|burning|cough)$/.test(A.st0)],
 [/^(?:coffee|tea|milk|juice|spill|stain|mess)$/,A=>/^(spill|leaking|splash|boiling)$/.test(String(A.st0||""))],[/^(?:خبز|خبزه|توست|toast|bread)$/,/^(toaster|oven)$/,"bread"],[/^(?:بطاقه|كرت|كارت)$/,/^atm$/,"card"],[/^(?:ورقه|ورق)$/,/^printer$/,"papers"],[/^(?:ورقه|ورق|اوراق)$/,/^(papers|printer)$/],[/^(?:العاب|طراطيع|مفرقعات)$/,/^fireworks$/],[/^(?:سلم|درج|سلالم)$/,/^(ladder|escalator|stairs)$/],[/^(?:صحن|صحون|طبق|اكل|طعام)$/,/^(plate|food|rice_tray)$/],[/^(?:كوب|كاس|كاسه|فنجان|فنجال|فناجيل|قزاز|زجاج)$/,/^(cup|finjan|plate|window|glass)$/],
 [/^(?:رز|كبسه|طبخه|عشا|غدا)$/,/^(pot|rice_tray|food|pan)$/],[/^(?:قهوه|شاي|عصير|حليب|مويه|ماء|زيت|صبغه|بويه|شوربه)$/,A=>/^(spill|leaking|splash|boiling|flooded)$/.test(String(A.st0||""))||A.k==="puddle"],[/^(?:باب|بوابه)$/,/^(door|elevator|fridge|safe)$/],[/^(?:نار|شبه|جمر)$/,A=>/^(burning)$/.test(String(A.st0||""))||/^(fire_pit|grill|stove)$/.test(A.k)],
 [/^(?:صحن طاير|طياره)$/,/^(ufo|plane)$/],[/^(?:مايك|ميكروفون)$/,/^mic$/],[/^(?:كفر|كفرات|تاير|عجله|اطار)$/,/^(tire)$/],[/^(?:سجاده|زوليه|موكيت|فرشه)$/,/^carpet$/],[/^(?:مخده|وساده|خداديه)$/,/^cushion$/],[/^(?:كنبه|كنب|جلسه)$/,/^sofa$/]];
const PLACE=[["ceil",/^(?:سقف|ceiling)$/],["floor",/^(?:ارض|ارضيه|بلاط|اسفلت|رصيف|شارع|سيراميك|طريق|تراب|رمل|رمال|floor|ground|street|sand|road)$/],["wall",/^(?:جدار|حيط|حايط|جدران|wall)$/]];
const BODY=/^(?:يدي|ايدي|ايديني|يديني|راسي|وجهي|عيوني|عيني|رجلي|رجولي|ظهري|جسمي|نفسي|اصابعي|كفي|خشمي|اذني|اذاني|فمي)$/;
const WEARING=/^(?:لابس|لابسه|لبس)$/,IAM=/^(?:و?انا)$/,CLOTH=/^(shirt|shmagh|thobe|bisht|jacket|sock|shoe|slipper|abaya|hat|cap|coat)$/;
const HOWS=/^(?:ال|بال|لل)(?:قوه|راحه|هدوء|سرعه|كامل|ضبط|اول|اخير|نهايه|بدايه|بيت|مكان|حين|حال|عافيه|سلامه|غلط|طريقه|شكل|زين|طول|عرض|يمين|يسار|نص|وسط|داخل|خارج|مره|تاكيد|طبع|كبير|كبيره|صغير|صغيره|قوي|قويه|حار|حاره|بارد|بارده|قديم|قديمه|عالق|عالقه|مكسور|مكسوره|خربان|خربانه|وصخ|وصخه|مبلول|مبلوله)$/,NEEDY=/^(cry|sad|panic|shocked|stuck|sweat|shiver|faint|sit|angry|cough)$/;
/* («فستان», «ورق»: that letter is the word's own, no «and» before it) */
const OWNW=/^(?:فستان|فساتين|فنجان|فنجال|فناجيل|فرش|فرشه|فاتوره|فواتير|فلوس|فحم|فرن|فطور|فاكهه|فطيره|فانوس|فار|فيل|فريزر|فوطه|فرامل|فراش|فاس|وراء|ورا|وسط|وساده|ورق|ورقه|وصفه|ولد|ونش|وجه|وجهي|وقود|وتد|ولاعه|وايت|وردة|ورد|ورده|فمي|water|wall|wheel|wheels|window|wood)$/,AND=w=>OWNW.test(w)||/^(?:فوق|في|ورا|وراء|وسط)(?:ه|ها|هم)?$/.test(w)?w:w.replace(/^[وف](?=...)/,"");
const bare=w=>AND(w).replace(/^(?:بال|لل|كال|ال)(?=..)/,"").replace(/(?:ه|ها|هم)$/,m=>m==="ه"?m:"");
const keyOf=p=>String(p&&(p.icon||p.id)||"").replace(/^(?:x:|c_)+/,"");
/* verbs, by how their words are shared out */
const SET=s=>new Set(s.split(" ")),PUTS=SET("put hang throw insert bury roll shoot drop"),GIVES=SET("give pay"),SELF=SET("dance laugh cry cheer clap pray jump breathe wait whistle sing panic sorry fall stand faint"),
 ACTS=SET("enter dry wash sweep tidy cut hammer repair hold tape wrap sew cover open close hit smash kick push pull remove lift switch unplug dig burn heat cool extinguish spray paint suck fill shake squeeze mix check look touch take move flip blow heal calm cook tie plug connect shade split melt freeze pour swap stop hug tickle wake bite smell spin scare expel chase film read eat drink play seek");
/* what goes where, when he does not say: the coal in the fire, the bulb in the lamp */
const TELLS=/^(shout|say|call|order|whisper|make)$/;
const RIDEN=[[/^(?:سيكل|سياكل|دراجه|بسكليت|بسكليته|bicycle|bike)$/,"bike","سيكل"],[/^(?:تاكسي|ليموزين|اوبر|كريم|taxi|cab|uber)$/,"taxi","تاكسي"]];
const HOME=[[/^(charcoal|coal|wood|candle|lighter|matches)$/,/^(fire_pit|grill|campfire)$/],[/^(bulb|lamp)$/,/^(chandelier|lamp|bulb|traffic_light)$/],[/^(tire|jack|pump)$/,/^(sedan|suv|pickup|bus|bike|police_car|taxi)$/],[/^(peg|tent)$/,/^tent$/],[/^(battery)$/,/^(remote|laptop|phone|sedan|suv|camera|clock|robot)$/],[/^(ice|water|milk)$/,/^(fridge|cooler)$/],[/^(medicine|pill|bandage|firstaid|cotton)$/,A=>A.per&&/^(cry|faint|stuck|cough|panic)$/.test(A.st0)],[/^(cream|candle)$/,/^cake$/],[/^(chain|oil)$/,/^(bike|motorbike)$/],[/^(papers|paper)$/,/^printer$/],[/^(gas)$/,/^(stove|sedan|suv)$/]];
/* tools everybody knows, never in the bag: in his hand all the same when he says what he does it with */
const HANDT=[[/^(?:سماعات|ايربودز|هدفون|headphones|earbuds)$/,"headset","سماعات"],[/^(?:سشوار|استشوار|سشور|مجفف|hairdryer|dryer)$/,"hairdryer","سشوار"],[/^(?:ا?سفنج|ا?سفنجه|ليفه|sponge)$/,"sponge","إسفنجة"],[/^(?:سلك|اسلاك|wire)$/,"wire","سلك حديد"],[/^(?:منشار|مناشير|saw)$/,"saw","منشار"],[/^(?:مجرفه|مجراف|كريك|رفش|مسحاه|shovel|spade)$/,"shovel","مجرفة"],[/^(?:ممسحه|مماسح|موب|mop)$/,"mop","ممسحة"],[/^(?:خرطوم|هوز|ليات|hose)$/,"hose","خرطوم"],
 [/^(?:فاس|فأس|بلطه|axe|hatchet)$/,"axe","فأس"],[/^(?:دريل|شنيور|مثقاب|drill)$/,"handdrill","دريل"],[/^(?:طفايه|طفايات|extinguisher)$/,"extin","طفاية حريق"],[/^(?:شوكه|شوك|fork)$/,"fork","شوكة"],
 [/^(?:معطر|معطرات|فواحه|freshener)$/,"perfume","معطر"],[/^(?:بخاخ|معقم|مطهر|ديتول|كلور|كلوركس|مبيد|فليت|بيف باف|ملمع|بليتش|bleach|spray|disinfectant)$/,"cleaner","بخاخ"],[/^(?:زراديه|زرديه|ملقط|ملاقط|tongs)$/,"pliers","زرادية"],[/^(?:برغي|براغي|صاموله|صواميل|screws?|bolts?)$/,"nail","برغي"],[/^(?:هيلتي|شنيول)$/,"handdrill","دريل"],
 [/^(?:صمغ|غرا|غراء|سوبرقلو|سوبرغلو|سيليكون|سليكون|glue|superglue)$/,"glue","غراء"],[/^(?:شريط|tape)$/,"tape","شريط لاصق"],[/^(?:خرقه|خرق|قماش|قماشه|rag|cloth)$/,"towel","قماشة"],[/^(?:عتله|crowbar|lever)$/,"crowbar","عتلة"],[/^(?:خطاف|هوك|hook)$/,"hook","خطاف"],[/^(?:شبكه|شبكيه|net)$/,"net","شبكة صيد"],
 [/^(?:مشرط|موس|شفره|قطاعه|cutter|blade)$/,"knife","مشرط"],[/^(?:فلاشه|فلاشات|usb)$/,"charger","فلاش"],[/^(?:طربال|مشمع|نايلون|tarp|tarpaulin)$/,"quilt","طربال"],[/^(?:كلبشات|كلبشه|اصفاد|handcuffs)$/,"chain","كلبشات"],[/^(?:مكنسه كهربائيه|مكنسه كهربايه|vacuum)$/,"vacuum","مكنسة كهربائية"]],
 // (and what is in every house: only where nothing of the scene and nothing of the bag is meant)
 HOUSE=[[/^(?:سجاده|سجاد|زوليه|زوالي|موكيت|فرشه|بساط|حصير|rug|carpet|mat)$/,"rug","سجادة"],[/^(?:بطانيه|بطاطين|لحاف|شرشف|ستاره|blanket|quilt|curtain)$/,"quilt","بطانية"],[/^(?:جدر|القدر|طنجره|حله|pot)$/,"pot","قدر طبخ"],[/^(?:خشبه|خشب|خشبات|board|wood)$/,"plank","لوح خشب"],[/^(?:لابتوب|لاب|كمبيوتر|laptop)$/,"laptop","لابتوب"],
  [/^(?:طشت|طست|basin|tub)$/,"basin","طشت"],[/^(?:ملح|فلفل|بهار|بهارات|كمون|salt|pepper)$/,"sugar","ملح"],[/^(?:اغراض|اغراضي|اغراضنا|مشتريات|groceries)$/,"bag","كيس أغراض"],[/^(?:طين|اسمنت|وحل|mud|cement)$/,"mud","كومة طين"],[/^(?:ولاعه|lighter)$/,"lighter","ولاعة"],[/^(?:علبه|علب|can)$/,"can","علبة معدن"],[/^(?:دفتر|دفاتر|كشكول|notebook)$/,"book","دفتر"],[/^(?:قلم|اقلام|pen|pencil)$/,"pencil","قلم"],[/^(?:ترس|shield)$/,"shield","درع"],[/^(?:لحم|لحمه|meat)$/,"meat","قطعة لحم"],[/^(?:دجاج|chicken)$/,"hen","دجاجة مشوية"],[/^(?:بشت|البشت|دقله|سديري)$/,"shirt","بشت"],[/^(?:جاكيت|ثوب|فروه|jacket|coat)$/,"shirt","جاكيت"]],
 HT=(b,all)=>{const q=HANDT.find(q=>q[0].test(b))||all&&HOUSE.find(q=>q[0].test(b));return q?{id:"x:"+q[1],label:q[2],icon:"c_"+q[1],ext:1}:null};
const MIC={id:"x:mic",label:"مايك",icon:"c_mic",ext:1};
const HAMM={id:"x:hammer",label:"شاكوش",icon:"c_hammer",ext:1,quiet:1};
function read(cx){const {ws,obs,its,acts,C,cw,cast,hero,focus,brk,words,skip,OBJC,cat}=cx,refs=new Map(),HI=[],EN=ws.length&&/^[a-z]/.test(ws[0].w);
 const kind=w=>{let k=null;try{k=SSPEC.kindOf(w)}catch(e){}return k},live=A=>A&&(A.per||A.ani),mine=A=>A!==hero,pool=cast.filter(A=>mine(A)&&!A.ext);
 const rA=A=>{const s="#"+A.i;refs.set(s,{A});return s},rI=p=>{let i=its.findIndex(x=>x.p===p),s;if(i<0){s="@"+keyOf(p)+"_"+p.label;}else s="@"+i;refs.set(s,{it:p});return s},ref=r=>r?r.A?rA(r.A):r.it?rI(r.it):null:null;
 const some=(t,from)=>(from||pool).find(A=>typeof t==="function"?t(A):t.test(A.k)),needy=(fem,not)=>{const P=pool.filter(A=>A.per&&A!==not),g=A=>fem==null||FEMK.test(A.k)===fem;return P.find(A=>A===focus&&g(A))||P.find(A=>/^(cry|sad|panic|stuck|trapped|shiver|faint)$/.test(A.st0)&&g(A))||P.find(A=>NEEDY.test(A.st0)&&g(A))||P.find(g)||P[0]||null};
 // (a thing of the scene that the word fits, whatever it was found as)
 const inSet=w=>{const b=bare(w),e=ALSO.find(q=>q[0].test(b));if(e){const A=e[3]&&some(e[3])||(typeof e[1]==="function"?e[1](focus)&&!live(focus):e[1].test(focus.k))?focus:some(e[1]);if(A)return{A,made:e[2]||null}}const k=kind(w);if(k){const j=SSPEC.pick(k,cast.map(A=>A===hero||A.ext?{}:A));if(j>=0&&!(/^(tree|palm)$/.test(k)&&/^(bush|plant)$/.test(cast[j].k)))/* (nobody ties a car to a bush because he said «الشجرة») */return{A:cast[j]}}return null};
 const fromBag=(w,nx)=>its.find(x=>!x.p.ext&&LEX.item(w+(nx?" "+nx:""),{n:x.p.label})>=0);
 /* «أكنس الصحن المكسور وأحط صحن جديد»: the first is the broken one, the second is out of his bag, whichever the words were matched to */
 const at=new Map();its.forEach(x=>{if(x.w>=0)at.set(x.w,{it:x.p,n:x.n})});obs.forEach(o=>{if(!at.has(o.w))at.set(o.w,{A:o.A,n:1})});
 for(const x of its){if(!(x.w>=0)||x.p.ext||FRESH.test((ws[x.w+x.n]||{}).w||""))continue;const h=inSet(ws[x.w].w);if(!h)continue;for(let j=x.w+x.n;j<ws.length-1;j++){const o=at.get(j);if((o&&o.A===h.A||!o&&fromBag(ws[j].w)===x)&&FRESH.test(ws[j+1].w)){at.set(x.w,{A:h.A,n:1});at.set(j,{it:x.p,n:1});break}}}
 /* the noun at i: {A | it | place | self, n: how many words, fem, made} */
 const pre=i=>{const w=AND(ws[i].w);const o=at.get(i),L=o&&o.it?LEX.norm(o.it.label||"").split(" ")[0]:null;if(L&&/^[بل]/.test(L)&&(w===L||w==="ال"+L))return"";let m=/^(بال|ب|لل|ل)(?=...)/.exec(w);if(!m)return"";const r=m[1][0]==="ب"?"with":"to";if(m[1]==="بال"||m[1]==="لل")return/^بالون/.test(w)&&!/^بالبالون/.test(w)?"":r;
  if(L)return w!==L&&w.slice(1).replace(/^ال/,"").slice(0,3)===L.replace(/^ال/,"").slice(0,3)?r:"";const rest=w.slice(1);if(o&&o.A)return kind(rest)&&kind(rest)===kind(w)&&rest.length>2?r:"";return BODY.test(rest)?r:""};
 const noun=i=>{if(i>=ws.length)return null;const w0=ws[i].w;/* («أطرافها», «كفرها»: of what he spoke of last) */{const m=/^[وفب]?(?:اطراف|حواف|حافه|زوايا|جوانب|ارجل|رجول|قاعد|راس|وجه|باب|سقف|كفر|كفرات|فم|مكان)(ه|ها|هم)$/.exec(w0);if(m&&!at.get(i)){const h=him(m[1],"what")||him(m[1]);if(h&&h.A)return{A:h.A,n:1,w:i,fem:h.fem,part:/كفر/.test(w0)?"wheel":/سقف/.test(w0)?"roof":null}}}const w=AND(w0),p=pre(i),b=bare(p&&!/^(?:بال|لل)/.test(w)?w.slice(1):w),nx=ws[i+1]&&!brk(i+1)?ws[i+1].w:"",o=at.get(i),fem=MASCW.test(b)?false:FEMW.test(b)||!!(o&&o.A&&FEMK.test(o.A.k)),R=(r,n)=>Object.assign({n:n||1,fem,w:i,def:/^(?:بال|لل|ال)/.test(w)},r);
  if(BODY.test(p?w.slice(1):w)||/^(?:myself|me)$/.test(w))return R({self:1});
  // (the stain is on him)
  if(focus.per&&/^(?:بقعه|بقع|لطخه|stain)$/.test(b)&&/^(shocked|sad|dirty|wet|angry|panic|cry)$/.test(focus.st0)&&pool.some(A=>/^(finjan|cup|juice|dallah)$/.test(A.k)&&/^(fallen|spill)$/.test(A.st0)))return R({A:focus});
  // (what he rides and is not there yet comes into the picture: a bicycle, a taxi)
  {const v=RIDEN.find(q=>q[0].test(b));if(v&&!(o&&o.A&&!o.A.ext&&o.A.k===v[1])&&!(o&&o.it)){const A=pool.find(A=>A.k===v[1])||cx.ext(v[1],v[2]);return R({A})}}
  // («رجل الكرسي», «باب السيارة»: a part of what is named next)
  const pt=(cx.PARTS||[]).find(q=>q[1].test(w)),on=at.get(i+1);if(pt&&on&&on.A&&!brk(i+1)&&/^ال/.test(nx)&&!live(on.A)&&(!o||o.A!==on.A)&&!/^(?:tire)$/.test(o&&o.A?o.A.k:""))return R({A:on.A,part:pt[0]},2);
  // («بالاسفنجة», «بالمنشار»: none of the scene's and none of the bag's)
  if(p==="with"||EN&&ws[i-1]&&/^(?:the|a|with)$/.test(ws[i-1].w)&&/\bwith$/.test(ws.slice(Math.max(0,i-3),i).map(q=>q.w).filter(q=>!/^(?:the|a|an|my)$/.test(q)).join(" "))){if(!o||o.A&&o.A.ext){const t=HT(b);if(t)return R({it:t})}}
  // («عطيته ثوب ثاني», «لبست الجاكيت»: other clothes, not the ones somebody has on. «حطيت قدر تحته»: the pot, right after what he did)
  if(/^(?:ثوب|جاكيت|فروه|jacket|coat)$/.test(b)&&!(o&&o.it)&&(FRESH.test(nx)||!/^(?:ال|بال|لل)/.test(w)&&!EN||acts.some(a=>a.k==="wear"&&a.w<i&&a.w>i-3)))return R({it:HT(b,1)},FRESH.test(nx)?2:1);
  if(b==="قدر"&&i&&acts.some(a=>a.w===i-1)&&!(/^القدر$/.test(w)&&pool.some(A=>/^(pot|pan)$/.test(A.k))))return R({it:HT("القدر",1)});
  // («بالمكنسة الكهربائية»: no broom, unless it is the broom that is in his bag)
  if((/^مكنسه$/.test(b)&&/^(?:ال)?كهرب/.test(nx)||/^vacuum$/.test(b))&&!(o&&o.it&&!o.it.ext))return R({it:HT("vacuum")},/^(?:ال)?كهرب|^cleaner$/.test(nx)?2:1);
  // (the new one: out of his bag, or like the one that is there)
  const fresh=FRESH.test(nx);if(o&&o.A&&fresh&&!live(o.A)){const x=fromBag(w)||null,c=x?x.p:cat&&cat(b);if(c)return R({it:c,fresh:o.A},2)}
  // (water, and it is in no puddle: out of a bottle)
  if(o&&o.A&&o.A.ext&&o.A.k==="puddle"&&cat&&/^(?:ماء|مويه|موي|water)$/.test(b)){const c=cat("مويه");if(c)return R({it:c})}
  // (the wheel, and there is none but on the car)
  if(!o&&/^(?:كفر|كفرات|كفرين|عجله|عجلات|تاير|تايرات|اطار|اطارات|wheels?|tires?|tyres?)$/.test(b)&&!some(/^tire$/)){const car=some(A=>A.fam==="vehicle");if(car)return R({A:car,part:"wheel"})}
  // (named, and one of them stands right here: that one)
  if(o&&o.it&&o.it.ext&&!fresh&&p!=="with"){const h=inSet(w);if(h&&!live(h.A)&&(h.A.k===kind(b)||ALSO.some(q=>q[0].test(b))))return R({A:h.A,made:h.made})}
  if(o&&o.A&&o.A.ext&&!o.A.cast){const h=inSet(w);if(h&&!h.A.ext)return R({A:h.A,made:h.made})}
  if(o){const n=(o.n||1)+(FRESH.test((ws[i+(o.n||1)]||{}).w||"")?1:0);const e=o.A&&ALSO.find(q=>q[2]&&q[0].test(b)&&q[1].test(o.A.k));return R(o.it?{it:o.it}:{A:o.A,made:e?e[2]:null},n)}
  // (named again: «الشماغ» he cuts, «الشماغ الثاني» he puts on)
  if(!o&&fresh){const x=fromBag(w);if(x)return R({it:x.p},2)}
  const ob=OBJC.find(c=>c.i===i),h=inSet(p&&!/^(?:بال|لل)/.test(w)?w.slice(1):w);if(h)return R({A:h.A,made:h.made},/^(?:العاب)$/.test(b)&&/ناريه/.test(nx)?2:1);if(ob)return R({it:ob.p});
  const pl=PLACE.find(q=>q[1].test(b));if(pl)return R({place:pl[0]});
  // («بطارية الكاميرا», «شاشة الجوال»: something of what is named next, as long as it is no word for anything else)
  if(!EN&&!p&&!/^ال/.test(w)&&on&&on.A&&!live(on.A)&&!brk(i+1)&&/^ال/.test(nx)&&!acts.some(a=>a.w===i))return R({A:on.A},2);
  // (the bin, the box: not here, and named all the same)
  if(typeof READ!=="undefined"&&!acts.some(a=>a.w===i)){const h=READ.noun(b,w,{focus,pool,him});if(h)return R({A:h.A,part:h.part||null,flaw:h.part==="hole"?1:0,air:h.air||0})}
  if(cx.ext&&/^(?:زباله|قمامه|سله|صندوق|درج|trash|bin|box)$/.test(b)){const A=cx.ext(/صندوق|درج|box/.test(b)?"chest":"trash",b);if(A)return R({A})}{const t=HT(b,1)||HT(w,1);if(t)return R({it:t})}return null};
 /* whom or what a pronoun means: the last one named that it fits, and not the tool of the last deed if there is anything else */
 const him=(suf,want,not,obj)=>{const pl=/^(?:هم|هن|هما|them)$/.test(suf),fem=/^(?:ها|her)$/.test(suf)?true:/^(?:ه|him)$/.test(suf)?false:null,fit=h=>(h.r.A||h.r.it)&&h.r!==not&&(!want||(want==="who"?live(h.r.A):want==="what"?!live(h.r.A):true));
  /* («سخنت القهوة على النار ووزعتها»: what he worked on, not where) */if(obj&&HI.length){const c=HI[HI.length-1].c;for(let i=HI.length;i--&&HI[i].c===c;){const h=HI[i];if(!h.tool&&!h.pl&&fem!=null&&h.r.fem===fem&&fit(h)&&HI.slice(i+1).some(q=>q.pl))return h.r}}
  for(const f of[h=>!h.tool&&(fem==null||h.r.fem===fem),h=>!h.tool,h=>fem==null||h.r.fem===fem,()=>true])for(let i=HI.length;i--;)if(fit(HI[i])&&f(HI[i])&&!(pl&&live(HI[i].r.A)===false&&want==="who"))return HI[i].r;return null};
 let out0=null;const out=C.map((q,ck)=>out0=(()=>{const w0=cw.indexOf(ck),V=q.a[0],r={ok:0,w0,w1:q.e,steps:[]};if(!(w0>=0)||q.e<w0||!V||q.ev)return r;
  const k=V.k,vw=ws[V.w].w,third=/^[وف]?[يت](?!وق|رك).{2,}/.test(vw)&&!/^[وف]?ت\S*(?:ت|نا)$/.test(vw)&&!EN,used=new Set([V.w]),sm=/^.{3,}?(ها|هم|هن|ه)$/.exec(vw),stem=vw.replace(/^[وف]?[اتني]?/,"");
  // (what comes before the verb is said of how: nothing to show)
  const P=[];let i=V.w+1,extra=[];const lastNP=()=>P[P.length-1];
  // (every phrase of it: with what, on what, to whom)
  const np=(rel,j)=>{let j0=j;while(j<=q.e&&!brk(j)&&/^(?:the|a|an|my|his|her|of|some|جهه|طرف|ناحيه|كل|نفس|هذا|هذي|ذا)$/.test(ws[j].w)&&j<j0+3){used.add(j);j++}if(j>q.e||j>j0&&brk(j))return 0;const n=noun(j);if(!n)return 0;for(let u=j;u<j+n.n;u++)used.add(u);
    if(/^(?:ابو|ام)$/.test(ws[j].w.replace(/^[وفلب]?/,""))&&ws[j+1]&&!at.get(j+1)&&j+1<=q.e){used.add(j+1);n.n=2}P.push({rel,r:n,w:j});return j+n.n-j0};
  while(i<=q.e){const w=ws[i].w,z=AND(w);let hit=0;
   // (from here on he only says why, or what is to come of it)
   if(typeof READ!=="undefined"&&READ.TAILW.test(w)&&!(at.has(i)&&at.get(i).it)){for(let u=i;u<=q.e;u++)used.add(u);r.tail=i;break}
   // («لوح تحت المكيف يصرف الموية», «ورجع الملف»: what it does then, and to what, is no part of what he does)
   if(typeof READ!=="undefined"&&!at.has(i)&&P.length&&!acts.some(a=>a.w===i)&&READ.RES.test(w)&&/^ي/.test(w)&&!GIVES.has(k)&&!TELLS.test(k)){for(let u=i;u<=q.e;u++)used.add(u);r.tail=i;break}
   // («عطيت الضيف فلوس يشتري جزمة»: what it is for, and nothing of that is handed over)
   if(!EN&&P.length&&(GIVES.has(k)||k==="bring")&&/^ل?(?:ي(?!د|مين|سار|وم|ا[^كخ])|ت(?=شتر|جيب|روح|لعب|شرب|اكل|لبس|مسح|نظف|نشف|هد|سكت|صحصح|جلس|نام|تغط|دف|طلع))..+/.test(w)&&!noun(i)){for(let u=i;u<=q.e;u++)used.add(u);break}
   // («وأنا لابس نظارة»)
   if(IAM.test(w)&&ws[i+1]&&WEARING.test(ws[i+1].w)&&noun(i+2)&&noun(i+2).it){const n=noun(i+2);[i,i+1,i+2].forEach(u=>used.add(u));extra.push({do:"wear",a:ref(n),cap:words(i,i+2)});i+=2+n.n;continue}
   if(at.has(i)||pre(i)){const p=pre(i),l=lastNP(),and=/^و/.test(w)&&l&&l.r&&l.w+l.r.n===i;const d=np(p||(and?l.rel:""),i);if(d){i+=d;continue}}
   for(const [rel,re,rp] of PREP){const m=rp.exec(z);if(m){P.push({rel,r:null,suf:m[1],w:i});used.add(i);hit=1;break}
    if(re.test(z)&&z!=="ب"&&z!=="ل"){used.add(i);let j=i+1,r2=rel;/* («من تحته», «من فوق الطاولة») */if(rel==="from"&&ws[j]&&j<=q.e){for(const [,re2,rp2] of PREP.slice(0,5)){const m2=rp2.exec(ws[j].w);if(m2){P.push({rel:"from",r:null,suf:m2[1],w:j});used.add(j);hit=2;break}if(re2.test(ws[j].w)){used.add(j);j++;break}}if(hit)break}
     const d=np(r2,j);hit=d?j-i+d:1;if(!d&&ws[j]&&j<=q.e&&!skip(j))P.push({rel:r2,r:null,lost:1,w:j});break}}
   if(hit){i+=hit;continue}
   if(EN&&(EPREP[w]||w==="after"&&k==="run")){const E1=EPREP[w]||"behind";used.add(i);const d=ws[i+1]&&/^(?:it|him|her|them)$/.test(ws[i+1].w)?(P.push({rel:E1,r:null,suf:ws[i+1].w,w:i+1}),used.add(i+1),1):np(E1,i+1);i+=1+d;continue}
   if(EN&&/^(?:it|him|her|them)$/.test(w)){P.push({rel:"",r:null,suf:w,w:i});used.add(i);i++;continue}
   const d=np("",i);if(d){i+=d;continue}
   // (an adjective of the noun before it)
   {const l=lastNP();if(l&&l.w+(l.r?l.r.n:1)===i&&/^ال/.test(w)&&/^(?:و?(?:ال|بال|لل))/.test(ws[l.w].w))used.add(i)}i++}
  /* a word nobody knows. What he does it with is the least of it («أسلكها بالسلك»: he unclogs it, with nothing to show for a wire); anything else, and
     this deed is not wholly read */
  for(let j=V.w+1;j<=q.e;j++)if(!used.has(j)&&ws[j].w.length>2){const w=ws[j].w.replace(/^[وف](?=...)/,"");if(/^بال(?!ون).{2,}/.test(w)&&(sm||P.some(p=>p.rel!=="with"))||EN&&ws[j-1].w==="the"&&ws[j-2]&&/^with$/.test(ws[j-2].w)){r.dim=1;continue}if(typeof READ!=="undefined"&&(READ.HOWW.test(w)||READ.RES.test(w)||/* (it only says which: «ورد كبير», «الكفر الاحتياطي», «نسخة الشغل») */j>V.w+1&&used.has(j-1)&&!/^(?:بال|لل|ب(?=ال))/.test(w)&&P.some(p=>p.r&&p.w+p.r.n===j))){used.add(j);continue}if(!skip(j)||/^(?:ال|بال|لل).{2,}/.test(w)&&!HOWS.test(w))r.hole=j}
  // (and what stands before the verb: a deed whose verb nobody knows)
  for(let j=w0;j<V.w;j++)if(ws[j].w.length>2&&!skip(j)&&!HOWS.test(ws[j].w)&&(at.has(j)||/^ا(?!ن|ل)..|(?:ت|نا)$/.test(AND(ws[j].w))))r.hole=j;
  if(P.some(p=>p.lost&&p.rel!=="with"))r.hole=r.hole||1;const lostFrom=P.some(p=>p.lost&&p.rel==="from");for(let j=P.length;j--;)if(P[j].lost)P.splice(j,1);
  // (dust lies on the floor and hangs in the air: whoever coughs at it is not it)
  P.forEach(p=>{if(p.r&&p.r.A&&live(p.r.A)&&/^(?:غبار|غبره|نشاره|تراب|رمل|dust|sawdust)$/.test(bare(ws[p.w].w)))p.r={place:"floor",n:p.r.n,dust:1}});
  // («سطل موية»: a bucket with water in it is one thing)
  for(let j=P.length;j-->1;){const a=P[j-1],b=P[j];if(a.r&&b.r&&a.r.it&&b.r.it&&b.rel===""&&a.w+a.r.n===b.w&&!/^و/.test(ws[b.w].w)&&/^(bucket|cup|pot|bottle|bowl|box|bag|plate|basin)$/.test(keyOf(a.r.it))&&/^(water|milk|sand|ice|oil|coffee|rice|sugar)$/.test(keyOf(b.r.it))){a.r.n+=b.r.n;P.splice(j,1)}}
  const B=P.filter(p=>p.rel===""),by=x=>P.filter(p=>p.rel===x),whoOf=(p,w)=>p?p.r||him(p.suf,w):null,isA=r=>r&&r.A,isI=r=>r&&r.it;
  const tools=by("with").map(p=>whoOf(p)).filter(Boolean),TI=tools.filter(isI),TA=tools.filter(isA);let dst=P.find(p=>/^(on|under|in|beside|front|behind|around|between)$/.test(p.rel)),dr=dst?dst.r||him(dst.suf,dst.rel==="in"||dst.rel==="on"||dst.rel==="under"?"what":null)||him(dst.suf)||(dst.suf&&/^(pour|spray|throw|shoot|cover|shout|blow)$/.test(k)&&/^(?:هم|هن)$/.test(dst.suf)&&needy(null)?{A:needy(null)}:null):null;const src=by("from")[0]?whoOf(by("from")[0]):null,to=by("to")[0]?whoOf(by("to")[0],"who"):null;
  const cap=words(V.w,q.e),S=o=>{const x=Object.assign({cap},o);for(const f of["a","b","with"])if(x[f]&&typeof x[f]==="object")x[f]=ref(x[f]);r.steps.push(x);return x},done=()=>{r.ok=r.hole?0:1;r.steps=extra.concat(r.steps);
    P.forEach(p=>{if(p.r&&(p.r.A||p.r.it))HI.push({r:p.r,c:ck,pl:/^(on|under|beside|front|behind|around|between)$/.test(p.rel),tool:p.rel==="with"&&!PUTS.has(k)})});return r},fail=()=>{r.steps=[];/* (no pattern of ours: the plain deed all the same, cine3d-read.js) */if(!third&&!q.ev&&typeof READ!=="undefined")try{READ.frame({k,S,TI,TA,P,ob,ob2,dr,dst,src,to,focus,pool,him,needy,sfx,its,fits:(p,k)=>{try{return LEX.afford({n:p.label,id:p.id})===k}catch(e){return false}}})}catch(e){r.steps=[]}
    P.forEach(p=>{if(p.r&&(p.r.A||p.r.it))HI.push({r:p.r,c:ck,pl:/^(on|under|beside|front|behind|around|between)$/.test(p.rel),tool:p.rel==="with"})});r.ok=0;return r};r.k=k;/* (the very word for what it is: «الطاولة» is the table) */r.names=P.map(p=>p.r&&p.r.A?kind(bare(ws[p.w].w)):null).filter(Boolean);r.named=P.map(p=>p.r).filter(x=>x&&(x.A||x.it)&&!x.self);
  const ik=x=>x&&x.it?keyOf(x.it):"",tk=re=>TI.find(t=>re.test(ik(t))),REL=x=>x==="around"?"beside":x;
  let ob=B[0]?whoOf(B[0]):null,ob2=B[1]?whoOf(B[1]):null;const sfx=!EN&&sm&&(!ob||GIVES.has(k)||k==="wear")?sm[1]:null;
  /* ---- handed over ---- */
  if(k==="pay"){const m=[ob,ob2,to,dr].find(x=>x&&live(x.A));S({do:"pay",a:m||{A:some(/^cashier$/)||needy(null)}});r.hole=0;return done()}
  if(GIVES.has(k)){const L=[ob,ob2].filter(Boolean),man=L.find(x=>live(x.A))||to&&live(to.A)&&to||dr&&live(dr.A)&&dr||null,what=L.find(x=>x!==man)||null;let m=man,x=what;if(sfx){if(!x&&m)x=him(sfx,"what",undefined,1);else if(x&&!m)m=him(sfx,"who")||(focus.ani&&!pool.some(A=>A.per&&NEEDY.test(A.st0)&&/^(cry|sad|faint|trapped)$/.test(A.st0))?{A:focus}:{A:needy(sfx==="ها"?true:sfx==="ه"?false:null)});else if(!x)x=him(sfx)}
   if(!x&&TI.length)x=TI[0];if(!x)return fail();if(!m){const n=needy(null,null);if(!n)return fail();m={A:n}}
   // («عطيت القطة سمكة», and there is no fish in the picture: it is one he has on him, not another beast on the carpet)
   if(x.A&&x.A.ext&&!x.A.per&&typeof IC!=="undefined"&&IC.cat){const ck=x.A.k==="cushion"?"pillow":x.A.k,z=IC.cat[ck];if(z&&!/^(camel|colleague|chair|ladder|oven|stove)$/.test(ck)&&!P.some(p=>p.r&&p.r!==x&&p.r.A===x.A))x={it:{id:"x:"+ck,label:z[0],icon:"c_"+ck,ext:1}}}
   if(x.it){S({do:k==="pay"?"give":k,a:x,b:m});return done()}if(x.A&&!live(x.A)&&x.A!==m.A){S({do:"bring",a:x,b:m,rel:"beside"});return done()}return fail()}
  /* ---- put somewhere ---- */
  if(PUTS.has(k)){let x=ob||(sfx?him(sfx,"what",undefined,1):null);
   // («رميت الباص بحصاة»: the stone flies, not the bus)
   if(/^(throw|shoot)$/.test(k)&&x&&x.A&&TI[0]&&!dst&&!to&&!/^(box|bag|trash|bucket|chest|cart)$/.test(ik(TI[0]))){S({do:"throw",a:TI[0],b:x,rel:""});return done()}
   if(/^(throw|shoot)$/.test(k)&&x&&x.A&&!TI[0]&&!dst&&!to){const h=tk(/./);if(h&&h.it&&!/^(pump|plunger|stick|broom|shovel|fan)$/.test(keyOf(h.it))){S({do:"throw",a:h,b:x,rel:""});return done()}}
   // («أعلقها بالمسامير بالمطرقة»: nailed up where it belongs)
   if(/^(hang|put|insert)$/.test(k)&&x&&x.A&&!live(x.A)&&!dst&&!to&&tk(/^nails?$|^screw$/)){const h=tk(/^hammer$/),q=its.find(q=>keyOf(q.p)==="hammer");S({do:"hammer",a:x,with:h||(q?{it:q.p}:{it:HAMM})});return done()}const all=B.map(p=>whoOf(p)).filter(Boolean);
   if(!dst&&!to&&(TI.length||TA.length)&&!(k==="hang"&&tk(/^(rope|tape)$/)&&!TA.length)&&(!/^(throw|shoot)$/.test(k)||TA[0]&&/^(trash|chest|box|bag|cart|sink|fire_pit|puddle|sea|pool|fridge|manhole)$/.test(TA[0].A.k))){dr=TA[0]&&/^(throw|shoot)$/.test(k)?TA[0]:TI[0]||TA[0];dst={rel:"in"}}
   if(!x&&TI.length&&!(dst&&dst.rel==="in"&&dr===TI[0]))x=TI[0];if(!x||x.self||x.place)return fail();
   if(k==="hang"&&!dst&&TA.length){dr=TA[0];dst={rel:"on"}}
   let b=dr||to||null,rel=dst?REL(dst.rel):to?(k==="throw"?"":"beside"):"";const plc=(b&&b.place)||tools.concat(P.map(p=>p.r)).map(t=>t&&t.place).find(Boolean);
   if(plc==="ceil"){const H=some(/^(chandelier|lamp|fan|ac)$/);if(!H)return fail();b={A:H};rel="on"}
   if(plc==="floor"&&(!b||b.place)){const wet=some(/^puddle$/)||(ST(/^(spill|leaking|flooded|splash)$/)(focus)?focus:some(ST(/^(spill|leaking|flooded)$/)));if(/^(sand|towel|tissue|news|carpet|cotton|sponge)$/.test(ik(x))&&wet&&wet.k==="puddle"){b={A:wet};rel="on"}else{b={A:focus};rel=ST(/^(melted)$/)(focus)?"on":"floor"}}
   if(plc==="wall"&&(!b||b.place))return fail();
   if(b&&b.self){if(!x.it||!/^(tape|cotton|bandage|tissue|shmagh|towel|foil)$/.test(ik(x)))return fail();S({do:"wrap",with:x,rel:"self"});return done()}
   // (what goes into the fire is what is said together: «فحم وحطب»)
   /* («نزلت المغناطيس بالحبل ومسكت الجوال»: let down to where it is, and out it comes) */
   if(x.it&&/^(magnet|rope|hook|fishingrod|rod)$/.test(ik(x))&&!(dr&&dr.A)&&some(/^manhole$/)){r.join=x.it;S({do:"put",a:x,b:{A:some(/^manhole$/)},rel:"in"});return done()}
   for(const y of all.length>1?all:[x]){let bb=b,rr=rel;if(!bb&&y.it){const h=HOME.find(h=>h[0].test(ik(y))),A=h&&some(h[1]);if(A){bb={A};rr=/^(fire_pit|grill|campfire|chandelier|cake)$/.test(A.k)?"on":"beside"}else if(y.fresh){bb={A:y.fresh};rr="floor"}else{bb={A:focus};/* (a plank, a jack, for a car that is stuck: under it) */rr=/^(plank|board|brick|jack|carpet|cardboard)$/.test(ik(y))&&/^(sedan|suv|pickup|bus|police_car|taxi)$/.test(focus.k)&&/^(stuck|flat)$/.test(focus.st0)?"under":live(focus)||k==="put"?"beside":"on"}}
    if(!bb)return fail();
    // («حطيت علك بطرف العصا», «ربطت المغناطيس بالحبل»: he makes himself a tool, and what it is for comes next)
    if(y.it&&bb.it&&/^(put|insert|hang)$/.test(k)&&its.some(q=>q.p===y.it)&&its.some(q=>q.p===bb.it)){const L=/^(stick|broom|ruler|rope|umb|ladder|yarn|plank|bat|spoon)$/;r.join=L.test(ik(bb))||!L.test(ik(y))?bb.it:y.it;r.joint=1;S({do:"spin",with:{it:r.join}});return done()}
    if(k==="throw"){if(!y.it&&y.A&&live(y.A))return fail();S({do:"throw",a:y,b:bb,rel:/^(in|on)$/.test(rr)?rr:""});continue}
    if(y.A&&bb.it){/* («أحط الرز في صحن جديد»: it is served; the tray goes under the cake) */if(live(y.A))return fail();const bk=keyOf(bb.it);if(/^(charger|battery|powerbank)$/.test(bk)){S({do:"connect",a:y,with:bb});continue}if(rr==="in"&&/^(pot|pan|rice_tray|food|dallah|teapot)$/.test(y.A.k)&&/^(plate|cup|bowl|tray|pot|dallah|finjan)$/.test(bk)){S({do:"fill",a:y,with:bb});continue}if(rr==="on"||rr==="in"&&/^(plate|tray|carpet|towel|pillow)$/.test(bk)){S({do:"put",a:bb,b:y,rel:"under"});continue}S({do:"put",a:y,b:bb,rel:rr});continue}
    if(y.A&&bb.A===y.A)return fail();
    S({do:k==="drop"?"put":k,a:y,b:bb,rel:rr,part:bb.part||null,with:k==="hang"?tk(/^(rope|tape)$/):null})}
   return done()}
  /* ---- on him, or on whoever needs it ---- */
  if(k==="wear"){const L=[ob,ob2].filter(Boolean),x=L.find(isI)||TI[0],m=L.find(y=>live(y.A))||(sfx?him(sfx,"who"):null);if(!x)return fail();const vic=m?m.A:CLOTH.test(ik(x))?pool.find(vicOf)||null:null;if(vic)S({do:"put",a:x,b:{A:vic},rel:"on"});else S({do:"wear",a:x});return done()}
  if(k==="fetch"){if(!ob||!ob.it&&!ob.A||live(ob.A))return fail();const m=to||(focus.per?{A:focus}:{A:needy(null)});if(!m.A)return fail();S({do:"put",a:ob,b:ob.A===m.A?{A:focus}:m,rel:"beside"});return done()}
  /* ---- himself ---- */
  if(k==="sit"||k==="sleep"){const x=dr||ob||(dst?null:TI[0]||TA[0])||null,m=third?whoSits(x):null;if(!x&&!m)return fail();if(third){if(!m)return fail();S({do:k,by:rA(m),b:x&&x.A?x:null,a:x&&x.A?x:null,with:x&&x.it?x:null})}else S({do:k,a:x});return done()}
  if(k==="climb"||k==="rise"){const x=ob||dr||TI[0]||TA[0]||null;if(!x)return fail();if(x.A&&live(x.A)||k==="rise"&&x.it&&!/^(ladder|chair|box|table|rope|stool|crate|step)/.test(ik(x)))return fail();if(x.it)S({do:"climb",with:x});else S({do:"climb",a:x});return done()}
  // («رجعت السمكة»: brought back, he is not the one that goes)
  if(k==="trip"&&/^[وف]?[اني]?رجع/.test(vw)&&ob&&ob.A&&ob.A.ext&&!ob.A.per&&cat){const c=typeof IC!=="undefined"&&IC.cat&&IC.cat[ob.A.k];if(c&&!/^(camel|colleague|chair|ladder|oven|stove)$/.test(ob.A.k))ob={it:{id:"x:"+ob.A.k,label:c[0],icon:"c_"+ob.A.k,ext:1}}}
  if(k==="trip"&&/^[وف]?[اني]?رجع/.test(vw)&&(ob&&(ob.it||ob.A&&!live(ob.A)&&ob.A.fam!=="vehicle")||!ob&&/^ال(?:اكل|عشا|عشاء|غدا|غداء|فطور|طعام)$/.test((ws[V.w+1]||{}).w||""))){
   const x=ob||(cat?{it:cat("صحن")}:null),m=ob&&focus===ob.A||live(focus)&&!focus.per?{A:needy(null)}:{A:focus};if(!x||!m.A)return fail();r.hole=0;S({do:"put",a:x,b:m,rel:"beside"});return done()}
  if(k==="run"||k==="trip"||k==="ride"){/* («أطلع من الباب», and there is no door to be seen: out he goes) */if(!src&&lostFrom&&k!=="ride"||r.hole&&/^(?:باب|بيت|مكان|مكتب|محل|مول|مجلس|غرفه|قاعه|مصعد|door|house|room|place)$/.test(bare(ws[q.e].w))&&k==="run"){r.hole=0;S({do:"leave"});return done()}
   const car=TA.concat([ob,dr].filter(isA)).find(t=>/^(bike|motorbike|sedan|suv|pickup|camel|horse|bus|taxi)$/.test(t.A.k));
   if(src&&src.A&&!live(src.A)||src&&src.place){S({do:"leave",b:src.A?src:null});return done()}
   if(k!=="trip"&&TA.length&&car&&TA.includes(car)||k==="ride"&&car){S({do:"ride",a:car});return done()}
   if(k==="run"&&dst&&/^(behind|beside|front)$/.test(dst.rel)&&dr&&dr.A){S({do:"run",a:dr});return done()}
   if(k==="trip"&&dst&&dst.rel==="on"&&dr&&(dr.A||dr.it)){const pud=some(/^(puddle|sea|pool)$/)||focus;S({do:"cross",a:dr.A?dr:{A:pud}});return done()}
   if(k==="run"&&!P.length){S({do:"run"});return done()}return fail()}
  if(k==="shout"||k==="say"||k==="call"){const m=ob&&(live(ob.A)||k==="shout"&&ob.A&&ob.A.fam==="vehicle")?ob:to&&live(to.A)?to:dr&&dst.rel==="on"&&(live(dr.A)||k==="shout"&&dr.A&&dr.A.fam==="vehicle")?dr:null,x=TI[0]||(ob&&ob.it?ob:null);if(ob&&!m&&!x)return fail();if(k==="call"&&!x&&!m)return fail();if(k==="say"&&!(out0&&out0.mic)&&(!x||!/^(mic|horn|megaphone|speaker|phone|radio)/.test(ik(x))))return fail();S({do:k==="say"?"shout":k,a:m,with:x||(out0&&out0.mic?{it:MIC}:null)});return done()}
  // («مسكت المايك وغنيت»: in his hand, at his mouth)
  if(/^(hold|take|lift)$/.test(k)&&!third&&/^(?:مايك|ميكروفون|مايكروفون|مكرفون|ميكرفون|mic|microphone)$/.test(bare((ws[V.w+1]||{}).w||""))&&C[ck+1]&&/^(sing|shout|say)$/.test((C[ck+1].a[0]||{}).k)){r.mic=words(V.w,q.e);r.hole=0;return done()}
  if(SELF.has(k)&&!live(ob&&ob.A)){if(third)return fail();const x=ob&&ob.it?ob:TI[0]||null;const mc=k==="sing"&&!x&&(out0&&out0.mic||ws.some(z=>/^(?:مايك|ميكروفون|مايكروفون|مكرفون|ميكرفون|mic|microphone)$/.test(bare(z.w))));if(mc){const o=S({do:k,with:{it:MIC}});if(out0&&out0.mic)o.cap=out0.mic+" "+o.cap;r.hole=0;return done()}if(k==="hammer")return fail();S({do:k,with:x});return done()}
  if(!ACTS.has(k)||third||k==="enter"&&!TI.length)return fail();
  /* ---- done to a thing, with his hands or with a tool ---- */
  // («غطيت راسي بالبطانية»: himself; «غطيت البقعة بوردة على صدره»: on him)
  // («شيكت على الطبلون»: that is what he looks at)
  if(/^(check|look|read)$/.test(k)&&!ob&&dst&&dst.rel==="on"&&dr&&dr.A){S({do:k,a:dr,with:TI[0]||null});return done()}
  if(/^(cover|wrap)$/.test(k)&&ob&&ob.self&&TI[0]){S({do:"wrap",with:TI[0],rel:"self"});return done()}
  if(/^(cover|tape|sew|decorate)$/.test(k)&&ob&&ob.A&&!live(ob.A)&&dst&&/^(on|front)$/.test(dst.rel)&&dr&&dr.A&&live(dr.A)&&dr.A.per)ob=dr;
  if(!ob&&sfx)ob=him(sfx,/^(calm|hug|heal|wake|tickle|scare)$/.test(k)?"who":null,undefined,1);
  // («أدهنها بالزيت»: oiled, not painted)
  let d=k,x=TI[0]||null,a=ob;/* («دهنت السلسلة», and there is oil in his bag) */if(d==="paint"&&!x&&its.some(q=>q.w<0&&keyOf(q.p)==="oil"))x={it:its.find(q=>keyOf(q.p)==="oil").p};if(d==="paint"&&(tk(/^oil$/)||ik(x)==="oil")&&!tk(/^oil$/)){d="pour"}else if(d==="paint"&&tk(/^oil$/)){d="pour";x=tk(/^oil$/)}if(/^[وف]?[ان]?(?:زيت|شحم)(?:ت|نا)?(?:ها|ه)?$/.test(vw)&&!x){const q=its.find(q=>keyOf(q.p)==="oil");d="pour";x=q?{it:q.p}:cat&&cat("زيت")&&{it:cat("زيت")}||null}/* («أغطيها بالكريمة»: spread over it, it is no blanket) */if(/^(cover|paint|wrap)$/.test(d)&&ob&&ob.A&&tk(/^(cream|honey|milk|chocolate|sauce|syrup|yogurt|ketchup)$/)){d="pour";x=tk(/^(cream|honey|milk|chocolate|sauce|syrup|yogurt|ketchup)$/)}
  // («أثبته بالمسامير»: nailed; with tape, taped; with a rope, tied)
  if(/^(hold|repair|insert|connect|sew|plug|cover)$/.test(d)&&TI.length){const h=tk(/^hammer$/);if(d!=="cover"&&d!=="sew"&&d!=="plug"&&(h||tk(/^nails?$|^screw$/))){d="hammer";x=h||(its.find(q=>keyOf(q.p)==="hammer")?{it:its.find(q=>keyOf(q.p)==="hammer").p}:{it:HAMM})}else if(tk(/^(tape|glue)$/)){d="tape";x=tk(/^(tape|glue)$/)}else if(tk(/^rope$/)&&/^(hold|connect|insert)$/.test(d)){d="tie";x=tk(/^rope$/)}}
  if(/^(cut|split|open)$/.test(d)&&tk(/^handdrill$/))d="repair";   // (a hole in it, it is not sawn in two)
  // («وصلت الثلاجة بالكهرباء», «شبكتها بالفيش»: its plug goes in, nobody ties it to a fuse box)
  if(/^(connect|plug|tie|insert)$/.test(d)&&!x&&a&&a.A&&!live(a.A)&&ws.slice(V.w+1,q.e+1).some(z=>/^(?:ب|لل|في)?(?:ال)?(?:كهرب|كهربا|كهرباء|كهربه|فيش|افياش|سويتش|بلك|electricity|power|outlet|socket)$/.test(z.w))){d="plug";x={it:{id:"x:wire",label:"فيش كهرباء",icon:"c_wire",ext:1}}}
  if(d==="shake"&&tk(/^(spoon|fork|ladle|stick)$/))d="mix";if(EN&&d==="spin"&&ws.slice(V.w,q.e+1).some(z=>/^(?:off|on|down|up)$/.test(z.w)))d="switch";
  // («عبيت الكفر رمل», «غطيته شرشف»; «لفيت القطن حول الأنبوب»)
  if(!x&&a&&a.A&&ob2&&ob2.it)x=ob2;if(/^(spin|wrap|tie|tape)$/.test(d)&&a&&a.it&&dr&&dr.A&&!x){x=a;a=dr;if(d==="spin")d="wrap"}
  if(d==="spin"&&(tk(/^(tape|cotton|rope|towel|bandage|shmagh|tissue|foil)$/)||ob&&ob.self))d="wrap";
  if(d==="wrap"&&a&&a.self){if(!x)return fail();S({do:"wrap",with:x,rel:"self"});return done()}
  if(a&&a.self){if(/^(pull|remove|take)$/.test(d)){S({do:"pull",a:{A:focus}});return done()}return fail()}
  // (somebody pulled out, or let down, with a rope)
  if(a&&live(a.A)&&/^(remove|pull|take|lift|enter|hold)$/.test(d)&&x&&/^(rope|ladder)$/.test(ik(x))){S({do:"pull",a,with:x});return done()}
  // («أشيل اللعبة من الصحن», «أطلع الخبز من المحمصة»: out of there)
  if(/^(remove|pull|take|lift|open)$/.test(d)&&a&&a.made){S({do:"remove",a:a.made,b:a.A.I||a.A.k?{A:a.A}:a.A,with:x,rel:"from"});return done()}
  if(/^(remove|pull|take|lift)$/.test(d)&&src&&src.A&&a&&a.A&&a.A!==src.A&&!live(src.A)&&!live(a.A)){S({do:d==="lift"?"lift":"remove",a,b:d==="lift"?null:src,with:x});return done()}
  if(d==="take"&&src&&live(src.A)&&a){const y=a.A?a:{A:inSet(ws[B[0].w].w)&&inSet(ws[B[0].w].w).A};if(!y.A)return fail();S({do:"remove",a:y,with:x});return done()}
  if(d==="pull"&&src&&a&&a.A&&!live(a.A)){S({do:"remove",a,with:x});return done()}
  // (the thing in his hands is what he does it with: «أشغل الكشاف», «أفتح المظلة», «أرش عطر»)
  /* («زدت سكر وحركته»: what is stirred is the pot it went into) */
  if(a&&a.it&&!a.A&&/^(mix|shake)$/.test(d)&&/^(sugar|cardamom|milk|honey|coffee|karak|rice|cream|water|salt|spice)$/.test(ik(a))){const pt=/^(teapot|dallah|pot|pan|cup|finjan|kettle|rice_tray)$/,l=[...HI].reverse().find(h=>h.r.A&&pt.test(h.r.A.k)),A=l?l.r.A:pt.test(focus.k)?focus:some(pt);if(A){a={A};d="mix"}}
  /* (dust is swept off the floor, not off whoever coughs) */
  if(ob&&live(ob.A)&&B[0]&&/^(?:غبار|غبره|نشاره|تراب|رمل|dust)$/.test(bare(ws[B[0].w].w))&&/^(sweep|spray|pour|wash|dry|suck|tidy)$/.test(d)){S({do:d,with:x});return done()}
  if(a&&a.it&&!a.A){const key=ik(a);
   if(/^(spray|pour|fill|cook|eat|drink|read|play|film|switch|shake|squeeze|blow|open|shade|check|smell|look|mix|burn)$/.test(d)){if(d==="open"&&/^umb/.test(key))d="shade";let t=dr&&dr.A?dr:to&&to.A?to:null;if(d==="blow"&&/^(pump|horn|balloon|whistle)$/.test(key))t=null;
     if(/^(pour|spray)$/.test(d)&&!t&&TI.length){const c=inSet(LEX.norm(TI[0].it.label||""));t=c?c:null}
     if(d==="pour"&&t&&!/^(on|in|to)$/.test(dst?dst.rel:"on"))t=null;S({do:d,a,b:t,rel:t&&dst?REL(dst.rel):""});return done()}
   if(d==="hammer"&&x){/* («أدق الأوتاد بالمطرقة»: set there first, then driven in) */const h=HOME.find(h=>h[0].test(key)),l=[...HI].reverse().find(h=>h.r.A&&!live(h.r.A)&&!h.tool),A=h&&some(h[1])||(a.fresh?a.fresh:l?l.r.A:focus);if(live(A))return fail();S({do:"put",a,b:{A},rel:"beside",cap:words(V.w,B[0]?B[0].w+(a.n||1)-1:V.w)});S({do:"hammer",a:{A},with:x,cap:words(TI.length?by("with")[0].w:V.w,q.e)});return done()}
   if(d==="dig"&&/^(sand)$/.test(key)){S({do:"dig",a:dr&&dr.A?dr:{A:focus},with:x});return done()}
   if(d==="tie"&&x){/* (a magnet on a rope: what it is for comes next) */r.join=a.it;S({do:"spin",with:a});return done()}
   if(d==="repair"&&!x){const h=HOME.find(h=>h[0].test(key)),A=h&&some(h[1]);if(!A)return fail();if(key==="tire")S({do:"repair",a:{A},with:a,part:"wheel"});else S({do:"put",a,b:{A},rel:"on"});return done()}
   if(d==="seek"){const h=inSet(ws[B[0].w].w);S({do:"seek",a:h||null,with:x||null});return done()}
   if(d==="sing"||/^(hit|hammer)$/.test(d)&&/^(drum|guitar|oud|tambourine|piano|bell|horn|pot|pan|lid|violin|mic|music)/.test(key)){S({do:"sing",with:a});return done()}   // («ضربت العود»: played. A mirror is not)
   if(/^(lift|take|hold|remove|pull|swap)$/.test(d)&&!x){S({do:d==="swap"?"swap":d==="hold"||d==="lift"?"lift":"take",with:a});return d==="lift"||d==="swap"?done():fail()}
   if(/^(cut|sew|wash|dry|repair|cover|wrap|tape|smash)$/.test(d)&&x){const v=CLOTH.test(key)?pool.find(vicOf):null,h=v?{A:v}:B[0]&&ws[B[0].w]?inSet(ws[B[0].w].w):null;if(!h)return fail();a=h}else return fail()}
  if(a&&a.place){if(a.place==="floor"&&/^(sweep|wash|dry|dig|suck|cover)$/.test(d)){const wt=/^(wash|dry|suck)$/.test(d)&&!some(/^puddle$/)&&(!ST(/^(spill|leaking|flooded|splash)$/)(focus)||/^(sink|washer|fridge|water_cooler|bathtub|toilet|pipe|ac|fountain)$/.test(focus.k))&&cx.ext,w=some(/^puddle$/)||(wt&&!a.dust?cx.ext("puddle","ماء"):live(focus)?null:focus);if(!w){S({do:d,with:x});return done()}a={A:w}}else return fail()}
  if(!a&&/^(read|look|check|play)$/.test(d)&&src&&src.it){r.hole=0;S({do:d,a:src});return done()}
  if(/^(expel|chase)$/.test(d)&&!(a&&live(a.A)))return fail();
  if(!a){if(!x&&!TA.length)return fail();a=d==="blow"&&some(ST(/^(smoking|burning|hot|sweat)$/))?{A:some(ST(/^(smoking|burning|hot|sweat)$/))}:null}
  if(/^(close|extinguish|open)$/.test(d)&&(ik(x)==="remote"||a&&a.A&&/^(ac|screen|tv|lamp|laptop|printer|clock)$/.test(a.A.k)&&d!=="open"&&!x))d="switch";
  if(d==="extinguish"&&a&&a.A&&/^(stove|oven|heater)$/.test(a.A.k)&&!/^(burning|exploded)$/.test(a.A.st0)&&!x)d="switch";
  if(d==="blow"&&a&&a.A&&/^(tire|balloon|ball)$/.test(a.A.k)&&x)d="inflate";
  if(d==="repair"&&a&&a.A&&a.A.k==="tire"&&!x){const car=some(/^(sedan|suv|pickup|bus|police_car|taxi)$/);if(car){S({do:"repair",a:{A:car},part:"wheel",tire:rA(a.A)});return done()}}
  // («صبيت القهوة»: out of the pot, into a cup)
  if(d==="pour"&&!x&&a&&a.A&&/^(dallah|teapot|pot|kettle)$/.test(a.A.k)&&ws.slice(q.w,q.e+1).some(w=>/^(?:ال)?(?:قديم|قديمه|خربان|خربانه|محروق|محروقه|محترق|محترقه|بايت|بارد|بارده|فاسد|وسخ|old|burnt|cold)$/.test(w.w))){const k={dallah:"coffee",teapot:"karak"}[a.A.k],it=k&&cat&&typeof IC!=="undefined"&&IC.cat&&IC.cat[k]&&{id:"x:"+k,label:IC.cat[k][0],icon:"c_"+k,ext:1};if(it){S({do:"pour",a:{it}});return done()}}
  if(d==="pour"&&!x&&a&&a.A&&/^(dallah|teapot|pot|kettle)$/.test(a.A.k)){const c=tk(/^(cup|plate|bowl)$/)||cat&&cat("كاس")&&{it:cat("كاس")};if(c){S({do:"fill",a,with:c});return done()}}
  if(d==="tie"){const pole=TA[0]||dr&&dr.A&&dr||to&&to.A&&to||null;if(!a)return fail();S({do:"tie",a,b:pole&&pole.A!==a.A?pole:null,with:x});return done()}
  if(d==="seek"&&!x)x=null;
  if(d==="swap"){if(!x&&!(a&&a.A&&!live(a.A)))return fail();S({do:"swap",a,with:x});return done()}
  if(d==="move"&&!dr&&to&&to.A&&a&&a.A&&!live(a.A)&&!live(to.A)){S({do:"put",a,b:to,rel:/^(chest|trash|box|bag)$/.test(to.A.k)?"in":"beside"});return done()}
  if(d==="move"&&dr&&dr.A&&a&&a.A&&!live(a.A)){S({do:"put",a,b:dr,rel:REL(dst.rel)});return done()}
  if(d==="shade"&&!x)return fail();
  if(/^(cook|mix)$/.test(d)&&!x&&!a)return fail();
  if(!x&&TA.length&&!live(TA[0].A)&&a&&TA[0].A!==a.A){/* («بالسكين», and it is the knife that lies there) */const c=cat&&cat(bare(ws[by("with")[0].w].w));if(c)x={it:c}}
  S({do:d,a,with:x,part:a&&a.part||null});return done();
  function whoSits(x){const l=[...HI].reverse().find(h=>h.r.A&&h.r.A.per);if(l)return l.r.A;const n=needy(null,null);return n&&!(x&&x.A===n)?n:null}})());
 /* a magnet on a rope, and then what it is for: one deed, with that in his hand */
 out.forEach((r,i)=>{if(!r.join)return;let n=out[i+1],j=i+1;/* («ونزلته»: let down with it: said with the same breath) */if(n&&C[j+1]&&C[j].a[0]&&/^[وف]?[ان]?(?:نزل|دلي|دخل|مدي|مد|رمي|حطي|حط)(?:ت|نا)?(?:ها|ه)$/.test(ws[C[j].a[0].w].w)&&out[j+1]&&out[j+1].ok&&out[j+1].steps[0]&&/^(remove|lift|pull|take|hold)$/.test(out[j+1].steps[0].do)){n.ok=1;n.steps=[];n=out[++j]}const s=n&&n.ok&&n.steps[0];if(s&&!s.with&&/^(remove|lift|pull|take|hold)$/.test(s.do)&&s.a){s.do="remove";s.with=rI(r.join);s.cap=r.steps[0].cap+" "+s.cap;s.rope=1;r.steps=[]}});
 return{C:out,refs}}
return{read}})();
