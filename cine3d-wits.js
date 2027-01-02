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
const named=it=>WISH.nameOf(it&&it.label);

/* the sentence for this item in this problem, from what each thing is good for there (js/02e-wish.js); null: nothing to say about it */
const how=(sc,it,said)=>{const k=keyOf(it);return k&&typeof WISH!=="undefined"?WISH.sent(sc,k,named(it),said):null},HOW=typeof WISH!=="undefined"?WISH.HOW:{};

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
const ext=(k,l)=>({id:"x:"+k,label:l,icon:"c_"+k,ext:1}),HAUL=/magnet|rope|yarn|wire|chain|stick|hook|pliers|spoon|ruler|net|plunger|wand|umb|fishingrod|^rod$|kglove|glove|tape|gum/,OUTK=/^(pull|remove|take|fetch|lift|hold|catch|bring|seek)$/;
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

/* ---------- bought, ordered ----------
   «شريت حلا من المحل» with a riyal, «طلبت قهوة» with a phone: the money is paid, the phone is rung with, and what he brings back is the thing he named. */
const NOTIT=/^(?:من|علي|في|ل|الي|عن|مع|لي|لنا|له|لها|لهم|توصيل|بس|واحد|واحده|ثاني|ثانيه|جديد|جديده|اونلاين|بالجوال|بالتلفون|بالتطبيق|بالريال|بالفلوس|كاش|سريع|بسرعه|بعد|the|a|an|some|new|me)$/;
function shop(L,c){const {W}=c;return L.flatMap(o=>{const k=o.it?keyOf(o.it):"";if(o.by&&o.by!=="hero"||o.k!=="fetch"||!/^(coin|phone|nokia|phonelight)$/.test(k))return[o];
  const w=nrm(o.cap||"").split(/\s+/).filter(Boolean),raw=String(o.cap||"").trim().split(/\s+/);let i=w.findIndex(x=>/^[وف]?[انت]?(?:شتري|شري|طلب|جيب|اشتري|شريت|جبت|وصي|حجز|ستلف|استلف)/.test(x));i++;while(i<w.length&&(NOTIT.test(w[i])||/^ب(?:ال)/.test(w[i])))i++;const n=w[i]&&!/^(?:من|علي|في)$/.test(w[i])?w[i].replace(/^(?:ال|لل)(?=..)/,""):"";
  if(!n||LEX.item(w[i],{n:o.it.label})>=0)return[o];
  const tool={k:k==="coin"?"pay":"call",it:o.it,tgt:null,rel:null,cap:"",w:(o.w||0)-.01,wit:1},q=Object.assign({},o,{it:null});let kd=null;try{kd=SSPEC.kindOf(n)}catch(e){}
  let cat=null;if(typeof IC!=="undefined"&&IC.cat)for(const z in IC.cat){const l=IC.cat[z][0];if(LEX.item(n,{n:l})>=0&&(!cat||l.length<cat.l.length))cat={z,l}}
  if(kd&&!/^(person|animal|vehicle|scenery|place)$/.test(SSPEC.FAMOF[kd]||"")&&!/^(house|tree|palm|wall)$/.test(kd)){q.th=kd;q.what=(raw[i]||n).replace(/^ال/,"");q.tgt=null}else if(cat){q.it=ext(cat.z,cat.l);q.tgt=null}else{q.it=ext("box",(raw[i]||n).replace(/^ال/,""));q.tgt=null}
  return[tool,q]})}
/* «شريت أنبوبة»: she is here, and he has a riyal in his pocket: it is paid first */
function paid(L,c){const t=nrm(c.plan&&c.plan.text||""),bought=/(?:^| )[وف]?[انت]?(?:شري|شتري|اشتري)/.test(t),rung=/(?:^| )[وف]?[انت]?(?:طلب|وصي)/.test(t);if(!bought&&!rung)return L;const p=(c.props||[]).find(p=>(bought?/^coin$/:/^(phone|nokia)$/).test(keyOf(p)));if(!p||L.some(o=>o.it===p||o.it2===p||/^(pay|call)$/.test(o.k)))return L;const i=L.findIndex(o=>!o.by||o.by==="hero");return i<0?L:[...L.slice(0,i),{k:bought?"pay":"call",it:p,tgt:null,rel:null,cap:"",w:(L[i].w||0)-.01,wit:1},...L.slice(i)]}
/* what he picked and never named, while he does just the thing it is for: it is in his hand («لزقت الفستان», and there is tape in the bag) */
function held(L,c){(c.props||[]).forEach(p=>{if(keyOf(p)!=="jack")return;const u=L.find(o=>o.it===p||o.it2===p),o=L.find(o=>(!o.by||o.by==="hero")&&/^(lift|raise)$/.test(o.k)&&!o.it&&o.tgt&&!live(o.tgt));if(o&&(!u||L.indexOf(u)>L.indexOf(o)&&LEX.item(nrm(u.cap||""),{n:p.label})<0)){if(u){if(u.it===p)u.it=null;else u.it2=null}o.it=p}});const used=new Set(L.flatMap(o=>[o.it,o.it2]).filter(Boolean));(c.props||[]).forEach(p=>{if(used.has(p)||L.some(o=>o.it&&o.it.id===p.id))return;let a=null;try{a=LEX.afford(getItem(p.id)||{n:p.label})}catch(e){}if(/^(coin|phone|nokia)$/.test(keyOf(p))){const o=L.find(o=>o.k==="pay"&&(!o.by||o.by==="hero")&&!o.it);if(o){o.it=p;used.add(p);return}}const nat=a?[a].concat(String(typeof AI!=="undefined"&&AI.NAT&&AI.NAT[a]||"").split(" ")):[];const o=L.find(o=>(!o.by||o.by==="hero")&&!o.rig&&!o.wit&&(!o.it||o.it.quiet||o.it.ext&&keyOf(o.it)===keyOf(p))&&nat.includes(o.k));if(o){o.it=p;used.add(p)}});return L}

/* (whatever the sentence is about is in his hand while he does it, however it was read) */
const withAll=(R,its)=>{(R||[]).length&&its.forEach(x=>{if(R.some(o=>o.it===x||o.it2===x))return;const o=R.find(o=>!o.it&&!o.by&&!o.rig);if(o)o.it=x});return R};
/* ---------- the whole plan, put right ---------- */
/* c: {W, f, win, sc, plan, props, read(text, props) → deeds} */
function mind(ops,c){const {W,f,win,sc}=c,text=String(c.plan&&c.plan.text||""),low=nrm(text);let L=paid(held(right(shop(ops.slice(),c),c),c),c);const spoken=text.trim()?LEX.acts(text,low).map(a=>a.k).filter(k=>k!=="use"):[],
  // (he said it himself: «أكلت العلكة»)
  said=k=>spoken.includes(k);
 // (somebody was only sent for because nothing else was said: if the item has a use of its own here, that is what he meant)
 const phone=L.find(o=>o.it&&/^(phone|nokia)$/.test(keyOf(o.it)));if(phone&&!spoken.length&&how(sc,phone.it))L=L.filter(o=>!o.aux);
 // 1) an item whose use he never said is used the way the story means it
 const bare=o=>!o.by&&(!o.rig||o.rig==="tie"&&(o.un||o.nat))&&!!o.it&&!o.it.quiet&&(o.un||o.nat||/^(eat|drink)$/.test(o.k)&&!said(o.k)&&!said("bite"));
 // («غرفت الموية بالسطل»: scooped up and away with it)
 const SCOOP=/(?:^| )[وف]?فضي(?:ت|نا) (?:ال)?(?:مغسل|حوض|مجل)|(?:^| )[وف]?(?:غرف|شفط|نزح|لم|جمع)(?:ت|نا)(?: |$)/;L.forEach(o=>{if(!o.by&&!o.rig&&o.it&&/^(bucket|cup|plate|spoon|pump)$/.test(keyOf(o.it))&&SCOOP.test(nrm(c.plan&&c.plan.text||""))&&/موي|ماء|مويه|مغسل|حوض|مجل|صبغ|زيت|شاي|قهوه|حليب/.test(nrm(c.plan&&c.plan.text||""))&&(/^(pour|use|take|fill|suck|clean|collect)$/.test(o.k)||o.nov||!/^(put|throw|give|hit|cover|open|hold|wash)$/.test(o.k))){o.k="clean";o.rel=null;o.scoop=1}});
 if(!spoken.length&&L.length&&!L.some(o=>o.im)&&!L.some(o=>o.k==="stake"||o.scoop)&&L.every(o=>!o.scoop&&bare(o)||!o.by&&!o.rig&&o.it)){const its=[...new Set(L.map(o=>o.it))].filter(x=>x&&!x.quiet&&!x.ext),S=its.map(x=>how(sc,x));if(its.length&&S.every(Boolean)){const n=W.A.length,R=withAll(c.read(S.join("، و"),its),its);if(R&&R.length&&its.every(x=>R.some(o=>o.it===x||o.it2===x)))return after(R.map(o=>Object.assign(o,{wit:1})),c);W.A.length=n}}
 L=L.flatMap(o=>{if(o.im||!bare(o)||o.scoop||o.wit||o.k==="stake")return[o];const s=how(sc,o.it);if(s&&(!o.tgt||o.tgt===f)){const n=W.A.length,R=withAll(c.read(s,[o.it]),[o.it]);if(R&&R.length&&R.some(q=>q.it===o.it)){R.forEach((q,i)=>{q.w=(o.w||0)+i*.01;q.wit=1});return R}W.A.length=n}return[fill(o,c)]});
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
/* ---------- somebody brings it ---------- */
/* «خويي جاب دريل ثاني», «استلفت كاميرا خويي», «كلمت محل الغاز يجيب أنبوبة»: whoever comes has it in his hand, and gives it or sets it down where it belongs */
const BRINGS=/(?:^| )[وف]?(?:جاب|جابت|جابوا|[يت]جيب|يجيبون|يجيبو|يشتري|تشتري|شري|اشتري|عطاني|سلفني|يعطيني)(?:ه|ها|لي|لنا)? /,BORROW=/(?:^| )[وف]?(?:استلف|استعر|تسلف)(?:ت|نا) /,
 CARRY=/^(drill|toolbox|mic|camera|tire|gas_cylinder|laptop|kettle|cake|rice_tray|keyboard|cable|paint_can|pot|speaker|gift|food|juice|sweets|onion|pipe|cushion|blanket|ladder|chair|book|bulb|dallah|cup|plate|bucket|lamp|carpet|battery|frame)$/,NOUNW={"بطاريه":"battery","بطاريات":"battery","برواز":"frame","لوحه":"frame","موكيت":"carpet","فرشه":"carpet"},ASKEY={cushion:"pillow",clock:"alarm",flashlight:"torch",wrench:"wrench"};
function thingIn(s,c){const seg=s.split(/ (?:من|عشان|علشان|لين|ثم|بعدين) /)[0].split(" ").slice(0,4).join(" ").trim();if(!seg)return null;const p=(c.props||[]).find(p=>!/^(coin|phone|nokia|camel|colleague)$/.test(keyOf(p))&&LEX.item(seg,{n:p.label})>=0);if(p)return p;
 const C=typeof IC!=="undefined"&&IC.cat||{};for(const w of seg.split(" ")){const b=w.replace(/^(?:بال|لل|ال)(?=...)/,"");let k=null;if(/^(?:انبوبه|اسطوانه|دبه|جره)$/.test(b)&&/غاز/.test(nrm((c.plan&&c.plan.text||"")+" "+(c.sc&&c.sc.t||""))))k="gas_cylinder";else try{k=typeof CF!=="undefined"&&CF.hereOf&&CF.hereOf(c.W)(w)||SSPEC.kindOf(w)||SSPEC.kindOf(b)}catch(e){}if(/^بن$/.test(b))k="coffee";if(NOUNW[b])k=NOUNW[b];if(k&&!/^(person|animal)$/.test(SSPEC.FAMOF[k]||"")){k=ASKEY[k]||k;if(C[k])return{id:"x:"+k,label:C[k][0],icon:"c_"+k,ext:1};if(CARRY.test(k))return{id:"x:"+k,label:b,icon:"c_"+k,ext:1,quiet:1}}
  const q=Object.keys(C).find(k=>!/^(camel|colleague|coin)$/.test(k)&&LEX.item(b,{n:C[k][0]})>=0);if(q)return{id:"x:"+q,label:C[q][0],icon:"c_"+q,ext:1}}return null}
function bringers(L,c){const {W,f}=c,H=W.hero&&W.hero.A,T=it=>{const k=keyOf(it);return W.A.find(A=>!A.ext&&!A.per&&!A.ani&&(ASKEY[A.k]||A.k)===k)||f},out=[];if(f&&f.k==="shoe"&&f.st0==="empty")return L;const text=nrm(c.plan&&c.plan.text||"")+" ";
 const op=(by,it,o)=>({k:"fetch",rig:"deliver",by,pumps:1,it,it2:null,a:T(it),b:null,tgt:T(it),cap:o.cap,w:(o.w||0)+.1});let did=0;
 L.forEach((o,i)=>{const s=nrm(o.cap||"")+" ",by=o.by&&o.by!=="hero"&&(o.by.c||o.by.i!=null)?o.by:null;
  if(by&&!o.rig&&!did&&/^(take|bring|fetch|hold|pull|remove|give|buy|use)$/.test(o.k)){const m=BRINGS.exec(s)||BRINGS.exec(text),it=m&&thingIn((m.input).slice(m.index+m[0].length),c);if(it){did=1;out.push(op(by,it,o));return}}
  if(!by&&o.k==="fetch"&&!o.rig&&BORROW.test(s)&&L.some(q=>q.k==="come"))return;
  out.push(o);
  if(o.k==="come"&&o.cs&&o.cs.length===1&&!did){const m=BORROW.exec(text),it=m&&thingIn(text.slice(m.index+m[0].length),c);if(it){did=1;out.push(op({c:o.cs[0]},it,o))}}
  if(o.k==="call"&&!by&&!did&&!L.some(q=>q.k==="come"||q.by&&q.by!=="hero")){const m=BRINGS.exec(text),it=m&&thingIn(text.slice(m.index+m[0].length),c);if(it){did=1;out.push({k:"come",cs:["worker"],cap:o.cap,w:(o.w||0)+.05},op({c:"worker"},it,o));o.tgt=null}}});
 return out}
/* ---------- how a grown man would really go about it ---------- */
/* The deed is known by now and so is the thing; what is put right here is the way: an oven is set down and the food goes into it, a remote works from across the room,
   ice goes on the burn and not on the pot, whoever is told to push is the friend who has just come and not a second one. */
const APPL=/^(oven|stove|microwave|heater|washer|fridge)$/,BURNT=/(?:^| )(?:ال)?(?:حرق|محروق|حروق|جرح|مجروح|لسعه|الم|وجع|يوجعه|رجله|يده|ركبته|راسه)(?: |$)/,STUFFS=/^(towel|tissue|cotton|shmagh|pillow|bag|cushion|blanket|news|newspaper|paper|sock|shirt|bread|gum|sponge)$/,WRAPS=/^(bag|tissue|towel|blanket|shmagh|foil|tape|cotton|news|newspaper|rope|yarn|shirt)$/,
 SEATS=/^(?:كنبه|كنب|كرسي|كراسي|مقعد|جلسه|دكه|بنش|سرير|عرش|طاوله)$/,MAKES=/^[وف]?(?:سوي|صنع|بني|عمل|ركب|رتب|ضبط)(?:ت|نا)$/,ONFEET=/^(?:ال)?(?:نعال|جزمه|حذاء|حذا|نعل|صندل|كندره|جزم)$/,HISOWN=/ [وف]?(?:ب|علي |في |ل|من |عن )?(خشوم|خشم|انوف|انف|اذان|اذون|اذن|وجيه|وجوه|وجه|روس|راس|يدين|يد|ايدي|صبع|اصبع|اصابع|صوابع|رجول|رجل|ظهر|ثوب|ثياب|رقب[هت]?|شعر|عيون|عين|فم|كرش|بطن)(ها|هم|هن|ه|ي|نا) /,RINGS=/ [وف]?(?:دقيت|رنيت|اتصلت|دقينا|كلمت) (?:علي |ب)?(?:ال)?(?:جوال|موبايل|تلفون)(?:ي|ه|ها)? /,PLACEW=/^(put|throw|fetch|use|spread|cover|hang|give|wear|open|hold|take|bring|insert)$/;
function tune(L,c){const {W,f,win}=c,H=W.hero&&W.hero.A,me=o=>!o.by||o.by==="hero",txt=nrm(c.plan&&c.plan.text||""),cat=typeof IC!=="undefined"&&IC.cat||{},names=(it,t)=>!!it&&LEX.item(t,{n:it.label})>=0,out=[];
 const tw=txt.split(" "),seatWork=tw.some((w,i)=>MAKES.test(w)&&tw.slice(i+1,i+4).some(x=>SEATS.test(x)));
 const friend=(L.find(o=>o.k==="come"&&o.cs&&o.cs.length===1&&/^(man|friend|kid|brother)$/.test(o.cs[0]))||{}).cs;
 for(let i=0;i<L.length;i++){const o=L[i],k=o.it?keyOf(o.it):"",ws=nrm(o.cap||"").split(" ").filter(Boolean),p=out[out.length-1];
  // the friend is a person who comes: he is not a thing in the bag as well
  if(friend&&(k==="colleague"||o.it2&&keyOf(o.it2)==="colleague")){if(k==="colleague")o.it=null;else o.it2=null}
  if(friend&&me(o)&&o.k==="help"&&!o.it&&!o.tgt&&L.some(q=>q.by&&q.by!=="hero"&&q!==o))continue;
  // «حضنت خويي», «مسكت يد خويي»: he comes first, and it is him that is hugged
  if(friend&&me(o)&&/^(hug|hold|kiss|calm|give|help)$/.test(o.k)&&!o.it&&!o.tgt&&!o.rig&&/(?:^| )(?:خويي|صديقي|اخوي|زميلي|صاحبي)(?: |$)/.test(ws.join(" "))){const j=L.findIndex((q,z)=>z>i&&q.k==="come"&&q.cs===friend);if(j>0){out.push(...L.splice(j,1))}o.k=o.k==="hold"?"hug":o.k;o.tgt={c:friend[0]};out.push(o);continue}
  // «خليت خويي يوقف فوق البقعة»: on the very spot
  if(!me(o)&&o.k==="climb"&&!o.tgt&&!o.to){const P=[f].concat(W.A).find(A=>A&&/^(puddle|stain)$/.test(A.k));if(P)o.tgt=P}
  // (he comes on the back of the camel: she carries him, she does not pull the car)
  if(o.by&&/^(camel|horse)$/.test(o.by.c||"")&&/^(pull|move|carry)$/.test(o.k)&&/(?:^| )[وف]?(?:جي|رح|وصل|رجع|مشي|طلع|سافر|كمل|دخل|ركب|تنقل)(?:ت|نا) (?:ب|علي |فوق )?(?:ال)?(?:ناقه|جمل|بعير|حصان|خيل|فرس)/.test(txt)){out.push({k:"ride",it:null,tgt:{c:o.by.c},rel:null,cap:o.cap,w:o.w});continue}
  if(!me(o)){out.push(o);continue}
  // whoever he rings stands right there and picks up: nobody else has to come
  if(o.k==="call"&&(live(o.a)||live(o.tgt))&&!/بلاغ|طوار|صيان|فني|سباك|كهرب|نجد|تعال|يجي|يصلح/.test(txt)){const j=L.findIndex((q,z)=>z>i&&q.k==="come"&&(q.cs||[])[0]==="worker"&&!q.wit);out.push(o);if(j>0){for(let z=L.length;--z>i;)if(z===j||L[z].by&&L[z].by.c==="worker")L.splice(z,1)}continue}
  // what he orders by phone is brought to the door
  if(o.k==="fetch"&&!o.rig&&p&&p.k==="call"&&!p.tgt&&(o.it||o.th)&&/(?:^| )[وف]?[انت]?(?:طلب|وصي)/.test(txt)){let it=o.it||null;if(!it){const q=ASKEY[o.th]||o.th;it={id:"x:"+q,label:o.what||(cat[q]||[q])[0],icon:"c_"+q,ext:1,quiet:cat[q]?0:1}}
   out.push({k:"come",cs:["courier"],cap:o.cap,w:(o.w||0)+.02},{k:"fetch",rig:"deliver",by:{c:"courier"},pumps:1,it,it2:null,a:f,b:null,tgt:f,cap:o.cap,w:(o.w||0)+.1});continue}
  // he names another thing than the one in the bag: that one is what he spreads
  if(o.it&&!o.it.ext&&!o.rig&&PLACEW.test(o.k)&&txt&&!names(o.it,txt)&&!names(o.it,ws.join(" "))&&ws.length>1){const it=thingIn(ws.slice(1).join(" "),c),q=it&&keyOf(it);if(it&&it.ext&&q!==k&&!W.A.some(A=>!A.ext&&(ASKEY[A.k]||A.k)===q))o.it=it}
  const K=o.it?keyOf(o.it):"";
  // «حطيت ثلج على مكان الحرق»: on whoever got burnt
  if(o.it&&!o.rig&&/^(put|cool|use|spray|pour|cover|heal|paint)$/.test(o.k)&&/^(ice|cream|honey|cotton|tissue|water|oil|bandage|medicine|toothpaste|towel)$/.test(K)&&BURNT.test(" "+txt+" ")&&(!o.tgt||!live(o.tgt))&&!(/* (it is the cake that is burnt) */f&&!live(f)&&/^(cake|pot|food|pan|rice_tray|toaster|bread|oven)$/.test(f.k)&&!HISOWN.test(" "+txt+" ")&&!/جرح|يد|لسع/.test(txt))){const V=f&&f.per?f:W.A.find(A=>A.per&&A!==H&&!A.ext);if(V){o.tgt=V;o.rel=null;o.k=K==="ice"?"cool":"heal"}}
  // «هفيت على ثوبه», «حطيت قطن بخشومهم», «زمرت في أذنها»: what is his is on him; «حطيت ثلج على يدي» is on whoever the trouble hit, when the trouble hit «you»
  {const M=HISOWN.exec(" "+ws.join(" ")+" ");if(M&&!o.rig&&/^(put|blow|cool|dry|fan|wipe|wash|spray|pour|heal|insert|use|cover|wave|heat|clean|tape|shade|touch|spin|wrap|tie|say|shout|sing)$/.test(o.k)&&(!live(o.tgt)||/^(ها|هم|هن)$/.test(M[2])||M[2]==="ي")){
   const PP=W.A.filter(A=>A.per&&A!==H&&!A.ext),fem=A=>/woman|bride|girl|mum|mom|lady|aunt/.test(A.k+" "+(A.look||"")),hurt=f&&f.per?f:PP.find(A=>/trap|stuck|burn|hurt|ouch|faint/.test(A.st0||A.st||""))||PP.find(A=>/^(cry|panic|cough|sweat|shiver|angry|shocked|hot|wet|hurt|stuck|ouch|sit)$/.test(A.st0||""))||PP[0];
   const you=/(?:^| )(?:انت|وانت|عليك|منك|معك|تحتك|\S\S+ك)(?: |$)/.test(nrm(c.sc&&c.sc.t||"").replace(/(?:^| )(?:بنك|شباك|كيك|سمك|شوك|ديك|ورك|محرك|كرك|فلك|ملك|شبك|اسلاك|سلك)(?= |$)/g," "));
   const V=M[2]==="ي"||M[2]==="نا"?(you&&!/^(عيون|عين|فم)$/.test(M[1])?hurt:null):M[2]==="ها"?PP.find(fem)||hurt:hurt;
   if(V){o.tgt=V;o.a=null;o.rel=null;if(o.k==="put"||o.k==="insert")o.k=/^(cotton|tissue|gum|ice|cream)$/.test(K)?"heal":"give";else if(o.k==="spin"||o.k==="wrap"||o.k==="tie")o.k=/^(yarn|rope|tape|towel|scarf|tissue|cotton)$/.test(K)?"tape":o.k}
   else if(M[2]==="ي"&&o.k==="put"&&/^(عيون|عين|خشم|خشوم|وجه)$/.test(M[1])){o.k="smell";o.tgt=null;o.a=null;o.rel=null}}}
  // «دعست النمل بالجزمة»: down on them with it (nobody feeds them a shoe)
  if(/^(kick|kickit|throw|put|step)$/.test(o.k)&&/^(shoe|book|pan|brick)$/.test(K)&&o.tgt&&o.tgt.ani&&/(?:^| )[وف]?(?:دعس|دهس|داس|دس|فعص|سحق|هرس)/.test(txt)){o.k="hit";o.rel=null;o.a=null;o.rig=null}
  // «غطيت الكيكة بالشمسية»: it is opened over it
  if((o.k==="cover"||o.k==="open")&&/^(umb|umbrella)$/.test(K)&&!o.rig){o.k="shade"}
  if(o.k==="put"&&/^(umb|umbrella)$/.test(K)&&/ بين/.test(txt)){o.k="shade";o.a=null;o.rel=null}
  // «دقيت على جوالي»: it rings where it lies; nobody comes to repair it
  if(RINGS.test(" "+txt+" ")&&(o.k==="come"||o.k==="repair"&&o.by&&o.by!=="hero"))continue;
  // «قلت لأبو سعود أنت شبح»: he says so to him, there is no second ghost
  if(/^(say|scare)$/.test(o.k)&&o.tgt&&o.tgt.ext&&o.tgt.k==="ghost"&&/(?:^| )[وف]?(?:قلت|قلنا|صرخت|ناديت) /.test(txt)){const A=o.tgt,z=W.A.indexOf(A);if(o.k==="say")o.tgt=f&&f.per?f:W.A.find(q=>q.per&&q!==H&&!q.ext)||null;if(z>=0&&!L.some((q,n)=>n>i&&(q.tgt===A||q.by&&q.by.i===z)))W.A.splice(z,1)}
  // «حشيت الكفر فوط»: into it, not at it
  if(/^(fill|insert)$/.test(o.k)&&o.it&&STUFFS.test(K)&&o.tgt&&!live(o.tgt)&&!o.rig){o.k="insert";o.rel=null}
  // «لفيت رجول الضيوف بأكياس»: round them
  if(o.k==="spin"&&o.it&&WRAPS.test(K)&&o.tgt&&o.tgt.per){o.k="wrap"}
  // «غيرت النعال بجزمة»: off with these, on with those
  if(/^(swap|wear)$/.test(o.k)&&/^(shoe|sock)$/.test(K)&&ws.some(w=>ONFEET.test(w))&&!(f&&f.k==="shoe")&&!(o.tgt&&o.tgt.per)){o.k="wear";o.tgt=null;o.a=null;o.rig=null}
  // the deed is a word he says through the thing: the thing is not part of what is said
  if(o.k==="say"&&o.it&&/^(horn|mic|phone|nokia|speaker)$/.test(K)&&o.cap)o.sayx=1;
  // «نفست الكفرات»: the air goes out of them
  if(o.k==="blow"&&o.tgt&&!live(o.tgt)&&/(?:^|\s)[وف]?(?:نفّ?س(?:ت|نا)|نسّ?م(?:ت|نا)|[اأن](?:نفّ?س|نسّ?م)|فض[يى](?:ت|نا)|فر[ّ]?غ(?:ت|نا)|خفف(?:ت|نا)|نقص(?:ت|نا)|طلع(?:ت|نا))(?: هواء?| الهواء?| شوي هواء?| من هواء?)?(?:\s|$)/.test(String(c.plan&&c.plan.text||""))){o.it=null;o.k="hiss";o.rig="hiss";o.a=o.tgt;out.push(o);continue}
  // «رفعت السيارة على حصى»: it is lifted, and that is what goes under it
  if(/^(lift|raise)$/.test(o.k)&&o.it&&/^(stone|brick|plank|box|tire|book|wood|chair)$/.test(K)&&o.tgt&&!live(o.tgt)&&/(?:^| )(?:علي|فوق|بال|ب)/.test(ws.slice(1).join(" "))){o.k="put";o.rel="under";o.rig=null;o.a=o.b=null}
  // «شريت بطارية»: a thing bought is that thing, not a parcel
  if(o.k==="fetch"&&o.it&&/^x:box/.test(o.it.id||"")){const it=thingIn(nrm(o.it.label||""),c);if(it&&it.ext)o.it=it}
  // «طبلت على الجدار»: the drum is what he drums on
  if(o.k==="sing"&&o.tgt&&o.tgt.k==="wall"&&o.tgt.ext)o.tgt=null;
  // «علقت اللوحة»: a picture, not a road sign
  if(/^(tape|hang|nail|repair|connect|put)$/.test(o.k)&&o.tgt&&o.tgt.ext&&o.tgt.k==="sign"&&/(?:^| )(?:ال)?لوحه(?: |$)/.test(txt)&&!(W.env&&!W.env.indoor))o.tgt.k="frame";
  // a cooker is no thing to walk about with: it is set down first
  if(o.it&&APPL.test(K)&&!o.rig&&/^(cook|burn|heat|cut|fry|insert|use|open|switch|put|give|dry|fill|connect|plug|bake|warm)$/.test(o.k)&&!(o.k==="put"&&!o.rel)){const T=o.tgt&&o.tgt.I?o.tgt:f,q={k:"put",it:o.it,tgt:T&&!T.sup?T:f,rel:"beside",cap:o.cap,w:(o.w||0)-.005};out.push(q);if(/^(burn|cook|heat|cut|fry)$/.test(o.k)||T&&T!==f&&!live(T)){o.it=null;if(/^(insert|put)$/.test(o.k)||!o.k)o.k="cook";out.push(o)}else if(/^(insert|use|open|switch)$/.test(o.k)){o.it=null;o.tgt=null;o.k="cook";out.push(o)}continue}
  // «سويت له كنبة من البلك واللوح»: one thing on the other, and whoever stands sits down on it
  if(/^(build|make|give|repair|connect|put|use|insert|cover)$/.test(o.k)&&o.it&&seatWork&&!out.some(q=>q.seat)){const V=f&&f.per?f:(W.A.find(A=>A.per&&A!==H&&!A.ext&&!A.sup)||null),L2=(c.props||[]).filter(p=>/^(brick|plank|box|pillow|cushion|tire|bucket|blanket|wood|book|chair)$/.test(keyOf(p))&&(names(p,txt)||p===o.it));const wide=L2.find(p=>/^(plank|box|chair|tire)$/.test(keyOf(p)))||L2[L2.length-1]||o.it;
   L2.filter(p=>p!==wide).forEach(p=>out.push({k:"put",it:p,tgt:V||f,rel:"beside",cap:o.cap,w:(o.w||0)}));out.push({k:"put",it:wide,tgt:V||f,rel:"beside",cap:o.cap,w:(o.w||0)+.02,seat:1});if(V&&win)out.push({k:"sit",by:{i:W.A.indexOf(V)},it:wide,tgt:null,cap:o.cap,w:(o.w||0)+.04});for(let z=L.length;--z>i;)if(me(L[z])&&L2.includes(L[z].it)||L[z].k==="sit"&&L[z].by&&L[z].by.i!=null)L.splice(z,1);continue}
  // «حطيت الأكل في سطل ثلج»: the bucket stands there, and it is the food that goes into it
  if(o.k==="put"&&o.it&&!o.rig&&/^(bucket|box|bag|pot|trash|cooler|basket)$/.test(K)&&(o.rel==="in"||!o.rel)&&f&&!live(f)){const m=/(?:^| )(?:في|داخل|جوا|وسط) (.+)$/.exec(txt),pre=m&&txt.slice(0,m.index).split(" ").slice(1).join(" ");if(m&&pre&&names(o.it,m[1].split(" ").slice(0,2).join(" "))&&!names(o.it,pre)){const x=thingIn(pre,c)||(/اكل|طعام|غدا|عشا|خضار|فواكه/.test(pre)?{id:"x:food",label:"الأكل",icon:"c_food",ext:1,quiet:1}:null);if(x&&keyOf(x)!==K){const T=o.tgt&&!o.tgt.ext&&o.tgt.I&&!live(o.tgt)?o.tgt:f;o.rig="stow";o.a=T;o.b=null;o.it2=x;o.tgt=T}}}
  // «مشيت بالمغناطيس لين لقط المفاتيح»: he goes about with it, looking
  if(/^(trip|go|walk)$/.test(o.k)&&o.it&&/^(magnet|lens|torch|phonelight|compass|net|lantern)$/.test(K)){o.k=K==="magnet"?"suck":"seek";o.dest=null;o.via=null;o.tgt=o.tgt||f;o.rig=null}
  out.push(o)}
 // (a wall nobody touches after all is not put up)
 for(let A;(A=W.A[W.A.length-1])&&A.ext&&A.k==="wall"&&!out.some(o=>[o.a,o.b,o.tgt,o.to].some(q=>q===A||q&&q.i===A.i));)W.A.pop();
 return out}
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
  // (a phone in his hand brings somebody by itself only where he named nobody)
 if(L.some(o=>o.k==="come"&&!o.wit)&&L.some(o=>o.k==="come"&&o.wit)){const w=new Set(L.filter(o=>o.k==="come"&&o.wit).flatMap(o=>o.cs||[])),n=new Set(L.filter(o=>o.k==="come"&&!o.wit).flatMap(o=>o.cs||[]));L.forEach(o=>{if(o.wit&&(o.k==="come"||o.by&&o.by.c&&w.has(o.by.c)&&!n.has(o.by.c)))o.dead=1})}
 // («فوق المكان المشقوق»: on the place where the trouble is)
 L.forEach(o=>{if(!o.tgt&&!o.rig&&o.it&&/^(on|in|under)$/.test(o.rel||"")&&o.rel==="on"&&/^(put|tape|cover)$/.test(o.k)&&f&&!live(f)&&f!==(W.hero&&W.hero.A)&&(!o.by||o.by==="hero"))o.tgt=f});
 // (first he rings, then they set out)
 {const i=L.findIndex(o=>o.k==="call"&&(!o.by||o.by==="hero")&&!o.dead),j=L.findIndex(o=>o.by&&o.by!=="hero"&&o.k==="go"&&!o.dead);if(i>0&&j>=0&&j<i)L.splice(j,0,L.splice(i,1)[0])}
 // (what he fries is in the pan: what is in his hand is the thing he said he does it with)
 L.forEach(o=>{if(!o.it||!o.it.ext||o.by&&o.by!=="hero"||o.rig)return;const k=keyOf(o.it),A=W.A.find(A=>A.k===k&&!A.ext);const p=A&&(c.props||[]).find(p=>!L.some(q=>q.it===p||q.it2===p)&&new RegExp("(?:^| )[وف]?ب").test(nrm(c.plan&&c.plan.text||""))&&LEX.item(nrm(c.plan.text),{n:p.label})>=0);if(p){o.it=p;o.tgt=o.tgt||A}});
 L.forEach(o=>{if(o.rig==="tie"&&/^(tie|connect)$/.test(o.k)&&o.it&&o.it.quiet&&/rope/.test(keyOf(o.it))){const p=(c.props||[]).find(p=>keyOf(p)==="charger");if(p){o.it=p;o.k="connect"}}});
 L=paid(held(L,c),c);
 L=bringers(L,c);
 // (honey for the ants, away from the tray: they go after it) · (a jack lifts whatever he lifts)
 L.forEach((o,i)=>{if(o.by||!o.it)return;const A=W.A.find(A=>A.k==="ants"&&!A.ext);if(A&&/^(honey|sugar|dates|cream|bread|cake)$/.test(keyOf(o.it))&&/^(put|throw|pour|give|use|drop)$/.test(o.k)&&/بعيد|نمل|هناك|برا|ants/.test(nrm(c.plan&&c.plan.text||""))){Object.assign(o,{k:"lure",rig:"lure",a:A,b:null,tgt:A,rel:null,then:null});L.slice(i+1).forEach(q=>{if(q.by&&/^(leave|go|run|eat)$/.test(q.k))q.dead=1})}});
 L.forEach(o=>{if(o.it&&keyOf(o.it)==="jack"&&/^(lift|raise)$/.test(o.k)&&o.tgt&&!live(o.tgt)){o.k="lift";o.rig="jack";o.a=o.tgt}});
 // («كتبت كلامي على ورق ورفعته لهم»: it is the paper he holds up) · («مسكت اللعبة بمنديل»: out she comes, the tissue round her) · («رفعت السيارة», and he has a jack) · («قلبت الصندوق»: the one box there is)
 L.forEach((o,i)=>{const p=L[i-1];if(o.by&&o.by!=="hero")return;const one=nrm(o.cap||"").split(" ").filter(Boolean);
  if(p&&/^(write|draw|paint)$/.test(p.k)&&p.it&&o.it===p.it&&o.tgt&&/^(lift|hold|raise|show|wave)$/.test(o.k)&&/(?:ه|ها)$/.test(one[0]||"")){o.k="wave";o.tgt=null;o.rig=null;o.a=null;return}
  if(o.k==="hold"&&!o.rig&&o.it&&o.tgt&&(o.tgt===f||o.tgt.k==="toy")&&!o.tgt.ext&&!live(o.tgt)&&/^(tissue|glove|kglove|towel|pliers|spoon|bag|cotton)$/.test(keyOf(o.it)))o.k="remove";
  if(o.it&&o.tgt&&typeof o.tgt==="object"&&!o.tgt.per&&/^(flip|open|move|push|pull)$/.test(o.k)&&keyOf(o.it)===(ASKEY[o.tgt.k]||o.tgt.k).replace(/^c_/,"")&&o.tgt.ext){const T=o.tgt,s=L[i+1],who=s&&s.by&&s.by.i!=null?W.A[s.by.i]:f.per?f:null;if(s&&s.k==="sit"&&!s.it&&!s.tgt&&who){/* (turned over and put down for him to sit on) */o.k="put";o.rig=null;o.a=o.b=null;o.tgt=who;o.rel="beside";if(s.by&&s.by!=="hero")s.it=o.it}else o.same=T}
  if(/^(unplug|pull|remove|switch|close)$/.test(o.k)&&o.tgt&&/^(fuse_box|cable)$/.test(o.tgt.k)){const A=W.A.find(A=>A!==o.tgt&&!A.ext&&!A.per&&!A.ani&&one.some(w=>{try{return SSPEC.kindOf(w)===A.k}catch(e){return false}}));if(A){o.tgt=A;if(o.a)o.a=A}}});
 // (one plumber is enough: called once, comes once, mends once)
 const here=new Set(),did=new Set();L.forEach(o=>{if(o.k==="come"&&o.cs&&o.cs.length){const k=o.cs.join();if(here.has(k))o.dead=1;here.add(k)}});
 [0,1].forEach(z=>L.forEach(o=>{if(o.dead||!o.by||!(o.by.c||o.by.i!=null)||(o.cap?0:1)!==z)return;const k=(o.by.c||"#"+o.by.i)+"|"+o.k;if((z||o.wit)&&did.has(k))o.dead=1;did.add(k)}));
 const R=tune(L.filter(o=>!o.dead),c);return R.filter((o,i)=>!(i&&R[i-1].k==="stake"&&(!o.by||o.by==="hero")&&!o.rig&&/^(hammer|hit)$/.test(o.k)&&(!o.tgt||o.tgt===f)))}
return{brings:t=>BRINGS.test(nrm(t||"")+" "),mind,right,gone,parent,how,HOW,named,keyOf,needy,fill,thingIn,KID,TREAT,BEASTLY}})();
if(typeof module!=="undefined")module.exports=WIT;
