"use strict";
/* ===== DUO: two things used together =====
   «استعمل الكشاف على المراية»: the torch is not one deed and the mirror another. The light goes to the mirror, and from the mirror over the whole
   mall. People pick two or three things and mean them for each other: gum on the end of a stick, a magnet on a rope, a spoon on a pot lid, water on
   a towel. This file knows what two things do to each other, finds it in what he wrote, and acts it: one in each hand, close by, before our eyes.

     link(a, b)     what the two are to each other (by the names of their models): {n, A, B}: A does it to B. null: nothing in particular
     pair(ops, c)   the deeds of a plan, put right: the two that belong together become one deed (rig «duo»), and what comes after is done with
                    what he has now. A thing he picked and never spoke of, that has no use here, does nothing silly: he looks at it and puts it away
     make(K)        acts it (K: the film being compiled and the hands of cine3d-rig.js) */
const DUO=(()=>{
const PI=Math.PI,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,S=s=>new Set(s.split(" "));
const keyOf=it=>typeof CT!=="undefined"&&it?CT.icOf(it)||"":"",nrm=s=>LEX.norm(String(s||""));
const LAMP=S("phonelight torch lantern candle bulb"),SHINY=S("mirror cd lid plate lens glasses spoon"),GLUE=S("tape gum honey"),CORD=S("rope yarn shmagh"),ROD=S("stick ruler broom bat umb spoon wand pipe plank ladder brush"),
 BEAT=S("spoon stick hammer bat bone wrench pipe ruler stone brush"),SKIN=S("lid drum bucket plate box dallah cup briefcase"),NAIL=S("nail peg"),MAUL=S("hammer stone brick wrench pipe shoe"),
 WETS=S("water cleaner coffee milk perfume karak oil ice"),CLOTH=S("towel tissue sock shmagh cotton brush broom shirt news paper glove kglove facemask"),LOOSE=S("water milk karak coffee ice sand rice dates sugar cardamom oil honey cream cleaner charcoal perfume"),TUB=S("bucket cup dallah plate lid box bag briefcase"),
 FLAME=S("candle stove oven"),FUEL=S("charcoal wood bakhoor candle paper news cotton folder files lantern stove"),FANS=S("fan pump folder plate book paper news broom"),COOK=S("dallah karak coffee milk egg bread rice sandwich fish onion water"),
 PLUG=S("phone nokia phonelight torch remote pad mobo alarm drum horn bulb"),BLOW=S("ball balloon"),SOFT=S("bread onion sandwich rope yarn tape box fish shirt paper news cotton towel shmagh bag cactus pillow"),SPREAD=S("honey cream cardamom sugar oil"),FOOD=S("bread sandwich dates egg rice"),
 POT=S("dallah karak coffee cup milk water bucket"),BAG=S("bag box briefcase bucket folder sock"),WRAP=S("tissue news paper towel shmagh cotton shirt bag tape"),SOUND=S("phone nokia alarm cd remote drum dallah"),READ=S("paper book files folder news compass phone ruler mobo coin nail"),EYE=S("lens glasses");
/* A does it to B. The first that fits, one way round or the other */
const RULES=[["reflect",LAMP,SHINY],["drive",MAUL,NAIL],["charge",S("charger"),PLUG],["puff",S("pump"),BLOW],["glow",LAMP,READ],["read",EYE,READ],["burnlens",S("lens"),S("wood charcoal cotton")],["loud",S("horn"),SOUND],["stir",S("spoon stick"),POT],["spread",SPREAD,FOOD],["sweeten",S("sugar cardamom milk honey"),POT],["cook",S("stove oven charcoal wood"),COOK],
 ["light",FLAME,FUEL],["fan",FANS,S("charcoal bakhoor candle wood stove oven")],["cut",S("knife"),SOFT],["tip",S("gum tape magnet honey"),ROD],["tip",S("magnet gum tape stone key fish dates bone teddy balloon flag bucket bag box plunger pliers"),CORD],["tip",S("phone flag mirror sock shirt shmagh towel phonelight torch fish bone dates teddy magnet plate cotton brush spoon knife"),ROD],["bang",BEAT,SKIN],["bang",S("lid plate"),S("lid plate")],["wet",WETS,CLOTH],["fill",LOOSE,TUB],["wrap",WRAP,null],["stick",GLUE,null],["pack",null,BAG]];
function link(a,b,only){for(const [n,X,Y]of RULES){if(only&&!only.includes(n))continue;for(const [A,B]of[[a,b],[b,a]])if(A!==B&&(!X||X.has(A))&&(!Y||Y.has(B)))return{n,A,B}}return a===b&&SKIN.has(a)?{n:"bang",A:a,B:b}:null}
/* (so plain that two such things in one bag are meant for each other, even if he names only one of them) */
/* the verb says which of the things they could do to each other is meant */
const HINT=[["bang",/^(?:و|ف)?(?:ا|ن|ي)?(?:دق|ضرب|طبل|طق|خبط|bang|hit|drum|knock)/],["wet",/^(?:و|ف)?(?:ا|ن|ي)?(?:بلل|بليت|غمس|غرق|رشيت|رش|wet|soak|dip|spray)/],["fill",/^(?:و|ف)?(?:ا|ن|ي)?(?:عب|صب|كب|ملي|fill|pour)/],["tip",/^(?:و|ف)?(?:ا|ن|ي)?(?:ربط|علق|ثبت|لصق|لزق|tie|attach|stick|tape)/],["wrap",/^(?:و|ف)?(?:ا|ن|ي)?(?:لف|غلف|wrap)/],["light",/^(?:و|ف)?(?:ا|ن|ي)?(?:ولع|شعل|اشعل|شب|light|ignite|burn)/],["fan",/^(?:و|ف)?(?:ا|ن|ي)?(?:هف|هوي|fan)/],["charge",/^(?:و|ف)?(?:ا|ن|ي)?(?:شحن|charge|plug)/],["read",/^(?:و|ف)?(?:ا|ن|ي)?(?:قري|قرا|شوف|شف|read|look)/],["pack",/^(?:و|ف)?(?:ا|ن|ي)?(?:دخل|خبي|حط|pack|put)/],["stir",/^(?:و|ف)?(?:ا|ن|ي)?(?:حرك|قلب|خلط|stir|mix)/]];
const hints=ws=>HINT.filter(h=>ws.some(w=>!/^[وف]?(?:ال|بال|لل)/.test(w)&&h[1].test(w))).map(h=>h[0]);
const PLAIN=["reflect","drive","charge","puff","tip","light","glow","loud"];

/* ---------- found in what he wrote ---------- */
const REL=/^(?:علي|فوق|ورا|وراء|خلف|جنب|تحت|behind|under|في|داخل|جوا|بطرف|طرف|براس|راس|علي_طرف|قدام|امام|مع|حول|لل?|بـ|صوب|تجاه|نحو|باتجاه|onto|on|in|into|to|with|at|around|inside|against|over|toward|towards|and|و)$/,AND=/^و(?=..)/,BY=/^[وف]?(?:ب|ع|ل)(?=..)/;
/* where in his words a thing stands: [first, last] */
const bare=w=>w.replace(/^[وف](?=..)/,"").replace(/^(?:بال|لل|ال|ب|ل)(?=..)/,"");
function spot(ws,it){const n=String(it.label||"").replace(/[«»]/g,""),N=nrm(n).split(" ").map(bare);if(N.length>1)for(let i=0;i+N.length<=ws.length;i++)if(N.every((w,j)=>bare(ws[i+j])===w))return[i,i+N.length-1];
 for(let i=0;i<ws.length;i++)for(let k=Math.min(3,ws.length-i);k>=1;k--){const s=ws.slice(i,i+k).join(" ");if(s.length<2)continue;let d=-1;try{d=LEX.item(s,{n,id:it.id})}catch(e){}if(d>=0){let a=i,b=i+k-1;/* (only the words that are its name) */while(a<b&&(()=>{try{return LEX.item(ws.slice(a+1,b+1).join(" "),{n,id:it.id})>=0}catch(e){return false}})())a++;while(b>a&&(()=>{try{return LEX.item(ws.slice(a,b).join(" "),{n,id:it.id})>=0}catch(e){return false}})())b--;return[a,b]}}return null}
const isVerb=w=>{if(/^[وف]?(?:ال|بال|لل)/.test(w))return false;try{return !!LEX.verb(w)||LEX.acts(w).length>0}catch(e){return false}},HIMV=/.{3}(?:ه|ها|هم)$/;
/* do the two stand together in what he wrote: "on" (one on, with, by the other), "and" (this and that), "ref" (then something is done to it with the other), null */
function said(ws,p,q,names){if(!p||!q)return null;const [a,b]=p[0]<=q[0]?[p,q]:[q,p],mid=ws.slice(a[1]+1,b[0]),w=ws[b[0]]||"",vs=mid.filter((x,i)=>isVerb(x)&&!REL.test(x));
 if(mid.length>5)return null;const other=mid.filter(x=>!REL.test(x)&&!isVerb(x)&&x.length>2&&!/^(?:بعض|جديد|جديده|ثاني|ثانيه|كبير|كبيره|قوي|راس|بطرف|براس|الطرف|طرف|اخر|نهايه|عشان|حتي|ضوء|نور|الضوء|النور|شويه|كم|the|end|tip|of|my|a)$/.test(x));
 if(!vs.length){if(!mid.length&&AND.test(w))return"and";if(mid.length===1&&/^(?:علي|فوق|on)$/.test(mid[0]))return"on";/* «طقيت بالملعقة على الغطا» */if(other.length||mid.length&&/^[وف]?ب/.test(ws[a[0]])&&BY.test(ws[a[0]]))return null;if(!mid.length&&BY.test(w)||mid.some(x=>REL.test(x))||BY.test(w)&&mid.length<2)return/^(?:and|و)$/.test(mid[0]||"")?"and":"on";if(!other.length&&mid.length<2)return"on";return null}
 // (the first was only the tool of another deed: «بالكشاف وسحبته بالعصا»)
 if(BY.test(ws[a[0]])&&/^[وف]?ب/.test(ws[a[0]])||/^(?:with|using)$/.test(ws[a[0]-1]||""))return null;if(!REL.test(mid[mid.length-1])&&!BY.test(w))return null;
 return vs.length===1&&(HIMV.test(vs[0])||/^(?:قدام|علي|في|فوق)(?:ه|ها)$/.test(ws[b[1]+1]||""))&&!other.length?"ref":null}
/* what is over once the two are together (the verb of that clause was only how he put it) */
const OWN=/^(use|put|hold|switch|tie|stick|pour|fill|hit|hammer|sing|play|spray|give|connect|plug|insert|heat|burn|blow|cut|mix|shake|spin|wave|show|swap|look|check|read|dry|wash|clean|take|open|cover|wrap|tidy|inflate|press|touch|melee|cook|dance|lift|shade|repair|im[a-z0-9]+)$/;
/* and with what he goes on afterwards: the thing in his right hand, the thing in his left */
const NEXT={reflect:0,bang:0,loud:0,charge:"B",puff:"B",glow:"B",read:"B",burnlens:"B",stir:"B",spread:"B",sweeten:"B",cook:"B",light:"B",fan:"A",cut:"B",tip:"BA",wet:"B",fill:"B",wrap:"BA",stick:"BA",pack:"B",drive:"AB",both:"AB"};
const is=(s,p)=>{const a=nrm(s),b=nrm(p.label);return !!a&&(a===b||(" "+b+" ").includes(" "+a+" ")||(" "+a+" ").includes(" "+b+" "))};
/* is it unclear what two of them do to each other (then the server is asked) */
function unsure(text,props){const ws=nrm(text).split(" ").filter(Boolean),I=(props||[]).map(p=>({p,k:keyOf(p),at:spot(ws,p)}));for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){const x=I[i],y=I[j];if(!x.at&&!y.at||link(x.k,y.k,PLAIN))continue;if(!x.at||!y.at||said(ws,x.at,y.at)&&!link(x.k,y.k))return 1}return 0}
function pair(ops,c){const {W,f,win,sc}=c,P=(c.props||[]).filter(p=>p&&!p.quiet);if(!P.length)return ops;let L=ops.slice();const text=String(c.plan&&c.plan.text||""),ws=nrm(text).split(" ").filter(Boolean);
 const I=P.map(p=>({p,k:keyOf(p),at:spot(ws,p)})).filter(x=>x.k&&!/^(colleague|camel)$/.test(x.k));const used=new Set(),me=o=>!o.by||o.by==="hero",of=(x,o)=>o.it===x.p||o.it2===x.p||!!o.it&&o.it.id===x.p.id;
 if(L.some(o=>/^(duo|stow)$/.test(o.rig||"")))return L;
 // (hung, tied or knocked on nothing that he names: it is the one on the other that he means, «علقت المغناطيس بالحبل»)
 const loose=o=>me(o)&&!o.rig&&/^(hang|tie|hit|snap|stick|mix|melee)$/.test(o.k)&&!(o.k!=="snap"&&o.tgt&&(o.tgt.per||o.tgt.ani||o.tgt===f||spotOf(ws,o.tgt,W)));
 for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){const x=I[i],y=I[j];if(used.has(x)||used.has(y))continue;
  // (somebody else has it, or it is worked with already)
  if(L.some(o=>!me(o)&&(of(x,o)||of(y,o)))||L.some(o=>o.rig!=="crowd"&&(o.it===x.p&&o.it2===y.p||o.it===y.p&&o.it2===x.p)&&!loose(o)))continue;
  const h=said(ws,x.at,y.at),both=x.at&&y.at;let l=null;const lo0=both?Math.min(x.at[0],y.at[0]):0,hi0=both?Math.max(x.at[1],y.at[1]):ws.length,hn=hints(ws.slice(Math.max(0,lo0-2),hi0+1)),pre=ws.slice(Math.max(0,lo0-2),lo0);
  // (put on, handed over: each is a thing of its own)
  if(both&&pre.concat(ws.slice(Math.min(x.at[1],y.at[1])+1,Math.max(x.at[0],y.at[0]))).some(w=>/^(?:و|ف)?(?:ا|ن|ي)?(?:لبس|عطي|اعطي|wear|wore|give|gave)/.test(w)))continue;
  if(h){l=hn.length&&link(x.k,y.k,hn)||link(x.k,y.k);if(h==="and"&&l&&!PLAIN.includes(l.n)&&!hn.includes(l.n))l=null;if(!l&&h==="on")l={n:"both",A:x.k,B:y.k}}else if(!both)l=link(x.k,y.k,PLAIN)||hn.length&&link(x.k,y.k,hn.filter(z=>/^(wet|fill|charge|fan)$/.test(z)))||null;// (not sure: what the director at the server made of the two)
  /* (two things he never named, and a deed of his that stands by itself: they are not put together for him) */if(l&&!both&&!x.at&&!y.at&&/^(tip|loud|bang|glow|both|light)$/.test(l.n)&&L.some(o=>me(o)&&!o.un&&!o.rig&&!/^(use|hold|spin|take|look)$/.test(o.k)))l=null;  /* (a rope nobody spoke of is not tied to the stone) */if(l&&l.n==="tip"&&!both&&(x.at||y.at))l=null;/* (a charger he never spoke of charges nothing; the fridge he fills with ice needs no box) */if(l&&!both&&l.n==="charge"&&!/شحن|بطاري|charg|batter/.test(nrm(text)))l=null;if(l&&!both&&l.n==="fill"&&L.some(o=>me(o)&&/^(fill|pour)$/.test(o.k)&&o.it&&o.tgt&&(of(x,o)||of(y,o))))l=null;
  if(!l||l.n==="both"){const q=(c.plan&&c.plan.steps||[]).find(s=>s&&s.do==="combine"&&ACT[s.how]&&[s.a,s.b].every(Boolean)&&(is(s.a,x.p)&&is(s.b,y.p)||is(s.a,y.p)&&is(s.b,x.p)));if(q&&(l||both||q.how!=="both"))l=is(q.a,x.p)?{n:q.how,A:x.k,B:y.k}:{n:q.how,A:y.k,B:x.k}}
  if(!l)continue;
  // (nothing special between them, and there is a real deed he does with both: that is what is shown, with both in his hands)
  if(l.n==="both"){const o=L.find(o=>me(o)&&!o.un&&!o.rig&&(of(x,o)||of(y,o))&&!/^(use|put|hold|show|spin|insert|move|touch|take)$/.test(o.k));if(o){const z=of(x,o)?y:x;if(!o.it2&&o.it!==z.p)o.it2=z.p;L=L.filter(q=>q===o||!q.un||!of(z,q));used.add(x);used.add(y);continue}}
  // (which of the two is it that is done to the other: where both could be, his words say it: what comes first goes on what comes after «على»)
  let A=x.k===l.A?x:y,B=A===x?y:x;if(x.k===y.k){A=x;B=y}
  // (a rod with something on it that he only says «and» of: two tools, not one)
  if(h==="and"&&/^(pack|stick|wrap|tip|cut)$/.test(l.n)&&!hn.includes(l.n))continue;
  // (the thing it is done to is the very one that is broken there: the dead phone on its box, not a second one in his hand)
  if(/^(charge|puff|read|glow)$/.test(l.n)&&!(l.n==="puff"&&(f.st0==="exploded"||/(?:^| )(?:جديد|جديده|ثاني|ثانيه|غيرها|new|another)(?: |$)/.test(nrm(text))))&&f.k&&(f.k===B.k||f.k==="c_"+B.k||f.k.replace(/_.*/,"")===B.k)){const m=L.filter(o=>me(o)&&(of(x,o)||of(y,o)));m.forEach((o,i)=>{if(i&&o.k===m[0].k||o.un){L=L.filter(q=>q!==o);return}o.it=A.p;o.it2=null;o.un=0;if(!o.tgt||!o.tgt.per)o.tgt=f});used.add(x);used.add(y);continue}
  const lo=both?Math.min(x.at[0],y.at[0]):x.at?x.at[0]:y.at?y.at[0]:-1,hi=both?Math.max(x.at[1],y.at[1]):x.at?x.at[1]:y.at?y.at[1]:-1;
  // (what is done to the thing that is broken, with both of them, stays; the clause that only brings the two together is this deed)
  const mine=L.filter(o=>me(o)&&(of(x,o)||of(y,o)));if(mine.some(o=>o.rig&&!/^(raise|act|works|effect|into|lure|fish|conduct|crowd|found|rehang|bring|pluck)$/.test(o.rig)))continue;
  const inC=o=>{if(l.n==="wrap"&&o.k==="wrap")return true;const q=nrm(o.cap||"").split(" "),a=spot(q,x.p),b=spot(q,y.p);return a&&b},own=o=>!!o.un||loose(o)&&/^(tip|bang|wrap|stick|both|drive|cut)$/.test(l.n)||l.n==="reflect"&&/^(switch|light)$/.test(o.k)||l.n==="drive"&&/^(put|insert|hold)$/.test(o.k)||/* (the coal laid and fanned, the balloon blown up: that is this very deed) */!o.rig&&!(o.tgt&&(o.tgt.per||o.tgt.ani))&&(l.n==="fan"&&/^(put|blow|use)$/.test(o.k)||l.n==="puff"&&/^(blow|fill|inflate)$/.test(o.k))||!/^(lure|fish|conduct|crowd|found|rehang|bring|pluck)$/.test(o.rig||"")&&(o.k==="lift"&&o.rig==="raise"&&l.n==="reflect")||!/^(lure|fish|conduct|crowd|found|rehang|bring|pluck)$/.test(o.rig||"")&&(!o.cap||OWN.test(o.k)&&(!o.tgt||o.tgt===f||o.tgt.ext||l.n==="reflect")&&(h==="ref"||inC(o)||!both)&&!(o.tgt&&o.tgt===f&&spotOf(ws,f,W)));
  const gone=mine.filter(own),keep=mine.filter(o=>!gone.includes(o)),first=mine[0]?L.indexOf(mine[0]):L.length;
  const D={k:"use",rig:"duo",link:l.n,it:A.p,it2:B.p,a:null,b:null,tgt:f,rel:null,nat:0,un:0,cap:lo<0?"":wordsOf(text,ws,lo,hi)||(mine[0]&&mine[0].cap)||"",w:mine[0]&&mine[0].w||0};
  /* (a nail is driven into wood, not into a drill or a phone) */if(l.n==="drive"&&/^(drill|phone|laptop|mic|camera|cable|fuse_box|toolbox|bride|puddle)$/.test(f.k)){const w=W.A.find(A=>/^(plank|table|crate|door|desk|shelf)$/.test(A.k)&&!A.ext);D.tgt=w||null}
  L=L.filter(o=>!gone.includes(o));/* (the bucket is filled first, and then the phone goes into it) */if(l.n==="fill"){const i=L.findIndex(o=>o.b&&o.b!=="hero"&&(o.b.k===B.k||o.b.k==="c_"+B.k||o.b.k===A.k)&&o.rel==="in");if(i>=0){D.tgt=null;L=L.filter((o,j)=>j<=i||!(me(o)&&(of(x,o)||of(y,o))&&/^(throw|put)$/.test(o.k)));L.splice(i,0,D);used.add(x);used.add(y);continue}}
  // («طلعت المسمار ودقيت واحد جديد»: the bent one comes out first, with the hammer, and only then goes the new one in)
  if(l.n==="drive"){const o=keep.find(o=>/^(remove|pull|take|lift)$/.test(o.k)&&/مسمار|وتد|nail|peg/.test(nrm(o.cap||""))&&!/^و/.test(nrm(o.cap||"")));if(o){o.it=A.p;o.it2=null;if(!o.tgt||o.tgt.k!==f.k)o.tgt=f;L=L.filter(q=>q===o||!(me(q)&&!q.rig&&/^(hammer|hit|put|insert)$/.test(q.k)&&(of(x,q)||of(y,q))));L.splice(L.indexOf(o)+1,0,D);D.tgt=D.tgt||f;used.add(x);used.add(y);continue}}
  L.splice(Math.min(first,L.length),0,D);
  // (then on with it: with what he has now)
  const tail=hi>=0?ws.slice(hi+1):[];
  // (what he says he does afterwards, and nobody has a deed for: «… ومسحت البقعة»)
  const aft0=L.slice(L.indexOf(D)+1).filter(o=>me(o)&&!o.un);if(!aft0.length&&c.read&&tail.length<9&&tail.some(w=>isVerb(w)&&/^[وف]?/.test(w))){let T=[];try{T=c.read(text.trim().split(/\s+/).length===ws.length?text.trim().split(/\s+/).slice(hi+1).join(" "):tail.join(" "),[])||[]}catch(e){}T=T.filter(o=>me(o)&&!o.un&&/^(dry|wash|clean|polish|tidy|wipe|repair|hammer|open|pull|remove|fish|cover|pour|spray|throw|hit|hang|give|fan|blow|dig|push)$/.test(o.k)).slice(0,2);T.forEach((o,i)=>{o.w=D.w+.01*(i+1);if(!o.cap)o.cap=tail.join(" ");if(!o.tgt)o.tgt=f});L.splice(L.indexOf(D)+1,0,...T)}
  const N=l.n==="tip"&&CORD.has(B.k)?"AB":NEXT[l.n],n1=N&&N[0]==="B"?B.p:A.p,n2=N&&N.length>1?(n1===B.p?A.p:B.p):null,at=L.indexOf(D),aft=L.slice(at+1).filter(me);
  if(N){keep.forEach(o=>{if(!/^(lure|crowd|conduct|pluck)$/.test(o.rig||"")&&(of(A,o)||of(B,o))){if(N==="AB"||N==="A"||N==="B"||N==="BA"){if(!/^(tip|both)$/.test(l.n)||N==="BA"||N==="AB")o.it=n1;o.it2=n2}}});const bare=aft.find(o=>!o.it&&!o.rig&&/^(remove|pull|fish|dry|wash|clean|tidy|hit|repair|hammer|open|reach|take|lift|cover|pour|spray|put|give|insert|push|swap|cut|shake)$/.test(o.k)&&!(o.tgt&&o.tgt.per&&o.k==="lift"));if(bare&&!keep.length){bare.it=n1;bare.it2=n2}
   // (a nail and a hammer, a wet cloth: they are for the broken thing, whether he says so or not)
   else if(!keep.length&&!aft.length&&(!f.per||l.n==="wet")&&!f.ani){const k={drive:"hammer",wet:"dry"}[l.n];if(k)L.splice(at+1,0,{k,it:n1,it2:n2,tgt:f,cap:D.cap,rel:null,w:D.w+.01})}
   // (said once, done once)
   for(let i=L.indexOf(D)+2;i<L.length;i++){const p=L[i-1],q=L[i];if(me(q)&&p.k===q.k&&(p.tgt===q.tgt||!q.tgt)&&p.it===q.it&&(p.rig||"")===(q.rig||"")&&!/^(say|come)$/.test(q.k))L.splice(i--,1)}}
  used.add(x);used.add(y);D.w0=1}
 named(L,I,ws,me,of);
 // what he picked and says nothing about, and that is no good here either: no deed is made up for it
 const good=p=>{try{return typeof fits==="function"&&fits(sc,p.id)||!!(typeof WIT!=="undefined"&&WIT.how&&WIT.how(sc,p,null))}catch(e){return false}};
 return L.map(o=>{const x=o.un&&me(o)&&o.it&&I.find(q=>q.p===o.it);if(!x||x.at||L.length<2||used.has(x)||good(o.it))return o;return{k:"look",rig:"spare",it:o.it,it2:null,a:null,b:null,tgt:null,rel:null,un:0,cap:"",w:o.w}})}
/* (what comes out of it goes to whoever lost it: nothing else is handed over with it) */
const GIVE=o=>o.k==="give"&&!o.it;
/* what he does name is in his hands when he does it: a thing his words have and no deed has goes to the deed it was said of */
function named(L,I,ws,me,of){for(const x of I){if(!x.at||L.some(o=>of(x,o)||[o.a,o.b,o.tgt,o.th].some(q=>q&&(q.id===x.p.id||q.k&&(q.k===x.k||q.k==="c_"+x.k)))||(o.more||[]).includes(x.p)))continue;
  L=L.filter(Boolean);const has=(o,p)=>{const c=nrm(o.cap||"").split(" ").filter(Boolean);return c.length&&spot(c,p)},C=L.filter(o=>me(o)&&!o.un&&has(o,x.p)&&!GIVE(o)&&o.rig!=="duo");let o=C[C.length-1];
  // (no deed's words have it: the deed whose words come last before it)
  if(!o){let bi=-1;L.forEach(q=>{if(!me(q)||q.un||q.rig==="duo"||!q.cap||GIVE(q))return;const w0=nrm(q.cap).split(" ")[0],i=ws.lastIndexOf(w0,x.at[0]);if(i>=0&&i>=bi){bi=i;o=q}})}
  if(!o)o=L.filter(q=>me(q)&&!GIVE(q)&&q.rig!=="duo").pop();if(!o)continue;
  const other=o.it&&I.find(y=>y.p===o.it),by=/^[وف]?ب/.test(ws[x.at[0]])&&BY.test(ws[x.at[0]]);
  if(!o.it||o.un||other&&!other.at||other&&!has(o,o.it)&&L.some(q=>q!==o&&of(other,q))){o.it=x.p;if(o.k==="blow"&&/^pump$/.test(x.k))o.tgt=o.tgt&&o.tgt.per?null:o.tgt}
  else if(o.k==="blow"&&x.k==="pump"){o.it2=o.it;o.it=x.p;if(o.tgt&&o.tgt.per)o.tgt=null}
  else if(!o.it2)o.it2=x.p;
  else L.splice(L.indexOf(o)+1,0,Object.assign({},o,{it:x.p,it2:null,cap:"",w:(o.w||0)+.001}))}}
const wordsOf=(text,ws,a,b)=>{const T=text.trim().split(/\s+/);return T.length===ws.length?T.slice((()=>{for(let i=a-1;i>=Math.max(0,a-3);i--)if(isVerb(ws[i]))return i;return/[a-z]/.test(ws[a]||"")?Math.max(0,a-2):a})(),b+1).join(" "):""};
/* (is the broken thing itself named in his words) */
const spotOf=(ws,f)=>{if(!f||!f.k)return false;for(let i=0;i<ws.length;i++){let k=null;try{k=SSPEC.kindOf(ws[i])||SSPEC.kindOf(ws[i].replace(/^[وف]?(?:بال|لل|ال|ب|ل)/,""))}catch(e){}if(k===f.k)return true}return false};

/* ---------- how it looks ---------- */
/* a move of his two hands (cine3d-improv.js reads it; !: there it happens), what comes of it at every ! (at the thing in his left hand), the words */
const ACT={
 reflect:{k:"L=fwd R=chest / L=fwd R=chest lean",l:1.6,f:"focus"},
 bang:{k:"L=palm R=high / L=palm R=stir nod !",l:.52,f:"happy",n:6,fx:"notes",b:"wave1",s:"drum",w:["طن!","طن طن!","طرااخ!"],e:"يا سلام على الإيقاع!"},
 drive:{k:"L=palm R=high / L=palm R=stir !",l:.7,f:"focus",n:2,b:"spark1",s:"snap",w:["تك!","تك تك!"],e:"المسمار جاهز!"},
 charge:{k:"L=chest R=out / L=chest R=chest lean !",l:1.2,f:"focus",n:1,b:"zap1",fx:"sparkle",s:"snap",w:["تك!"],e:"يشحن!"},
 puff:{k:"L=palm R=fwd / L=palm R=belly crouch !",l:.6,f:"strain",n:4,b:"puff1",s:"whoosh",w:["فششش!","فشششش!"],e:"انتفخ!"},
 glow:{k:"L=palm R=fwd / L=palm R=high lean",l:1.8,f:"focus",n:1,fx:"halo",s:"tick",w:["بانت!"],e:"الحين أشوف!"},
 read:{k:"L=palm R=eye lean / L=palm R=eye lean nod !",l:1.2,f:"focus",n:2,fx:"sparkle",s:"tick",w:["همممم…","أهااا!"],e:"لقيتها!"},
 burnlens:{k:"L=palm R=high lean",l:1.6,f:"focus",n:1,fx:"smoke",s:"fire",w:["سسسس…"],e:"ولعت!"},
 loud:{k:"R=mouth L=chest / R=mouth L=chest back !",l:.8,f:"talk",n:3,b:"wave1",fx:"notes",s:"horn",w:["ارفع الصوت!","أعلى!"],e:"الكل سمع!"},
 stir:{k:"L=palm R=stir tiltl / L=palm R=across tiltr !",l:.6,f:"happy",n:4,fx:"steam",s:"tick",w:["قلّب قلّب…"],e:"ضبطت!"},
 spread:{k:"L=palm R=out / L=palm R=across !",l:.7,f:"happy",n:3,b:"spark1",s:"pop",w:["زيادة شوي!"],e:"صارت لذيذة!"},
 sweeten:{k:"L=palm R=fwd / L=palm R=across shake !",l:.6,f:"happy",n:3,b:"spark1",s:"pop",w:["زيادة شوي!"],e:"ضبطت!",pour:.35},
 cook:{k:"L=palm R=high / L=palm R=stir nod !",l:1.1,f:"focus",n:2,fx:"steam",s:"fire",w:["تششششش!"],e:"استوى!"},
 light:{k:"L=palm R=out / L=palm R=across lean !",l:1.1,f:"focus",n:2,b:"spark1",fx:"fire",s:"fire",w:["ولّع!"],e:"ولعت!"},
 fan:{k:"L=palm R=out / L=palm R=across !",l:.46,f:"strain",n:5,b:"puff1",fx:"sparks",s:"whoosh",w:["هف هف!","بعد!"],e:"صحصحت النار!"},
 cut:{k:"L=palm R=high / L=palm R=stir !",l:.42,f:"focus",n:5,b:"spark1",s:"snap",w:["تك تك تك!"],e:"انقطعت!"},
 tip:{k:"L=palm R=out / L=palm R=across nod ! / L=palm R=stir twistl",l:1.2,f:"focus",n:2,b:"spark1",s:"pop",w:["على الطرف…","ثبّتها زين…"],e:"صارت أداة وحدة!"},
 wet:{k:"L=palm R=fwd / L=palm R=high tiltl",l:2,f:"focus",n:1,fx:"water",s:"splash",w:["غرّقها!"],e:"تشبّعت!",pour:.95},
 fill:{k:"L=palm R=fwd / L=palm R=high tiltl",l:2,f:"focus",n:1,fx:"water",s:"splash",w:["عبّيها!"],e:"امتلت!",pour:.95},
 wrap:{k:"L=palm R=out / L=palm R=across twistl ! / L=palm R=high tiltr",l:.9,f:"focus",n:3,b:"puff1",s:"whoosh",w:["لفّة…","ولفّة ثانية!"],e:"ملفوفة زين!"},
 stick:{k:"L=palm R=out / L=palm R=across lean !",l:.9,f:"focus",n:3,b:"spark1",s:"pop",w:["ثبّتها زين…"],e:"لازقة لازقة!"},
 pack:{k:"L=palm R=high / L=palm R=stir nod !",l:1.1,f:"focus",n:1,b:"puff1",s:"pop",w:["جوّا!"],e:"في الشنطة!",into:1},
 both:{k:"L=out R=out / L=chest R=chest crouch !",l:1,f:"wow",n:2,b:"ring",s:"magic",w:["مع بعض!"],e:"اثنين في واحد!"}};
let ready=false;const boot=()=>{if(ready||typeof IMP==="undefined")return;ready=true;for(const n in ACT)IMP.reg({m:"self",u:2.6,l:ACT[n].l,k:ACT[n].k,f:ACT[n].f},"duo"+n)};
const TINT={water:0x6fc3ff,cleaner:0x7fe0c0,coffee:0x5a3420,karak:0xc48a52,milk:0xffffff,oil:0xd9a21c,perfume:0xf2c6ff,ice:0xd8f1ff,sand:0xe2c07a,honey:0xe39a12,sugar:0xffffff,rice:0xfff8e6,dates:0x6a3a1a,cardamom:0x7fa04a,cream:0xfff6e0,charcoal:0x2e2e34};

/* ---------- acted ---------- */
function make(K){boot();const{X,E,goTo,clean,best,free,result,cq,at,dbg,W,F,H,hc,f,win,ops,yaw0,P0}=K,{pose,face,posAt,yawAt}=P0;
 const still=(P,t0,t1,yw,pt,who,k,key,dm)=>{const g=CF.fitD(P,yw,pt,32),l=[g.c[0],Math.min(g.c[1]*.96,3.2),g.c[2]],d=Math.max(dm||4.6,g.d*(k||1.06));F.shots.push({t0,t1,a:CF.goodShot(W,l,yw,pt,d*1.03,32,who),b:CF.goodShot(W,l,yw+3,pt-1,d*.95,32,who),who,co:[],key})};
 const hold=(it,t,h)=>{X.ik(it.id,t,{m:"hand",c:hc,h});F.addFx("sparkle",t,t+1,{a:h==="L"?"handL":"hand",c:hc},{s:.6});F.snd(t,"pop");F.tags.push({t0:t,t1:t+1.7,id:it.id,txt:it.label,L:h==="L"?1:0})};
 /* a place where we see what is in his hands, and past him what it is for */
 function spots(ps,yws){const p0=at(X.t),sl=W.actSl(H.I,ps),b=W.box(f),C=[];const O=[[p0.x,p0.z]];for(let r=1.3;r<=4.6;r+=.4)for(let i=0;i<18;i++){const a=i/18*2*PI;O.push([b.x+Math.sin(a)*(r+b.hx*.6),b.z+Math.cos(a)*(r*.75+b.hz*.5)])}for(let r=.6;r<=3;r+=.6)for(let i=0;i<10;i++){const a=i/10*2*PI;O.push([p0.x+Math.sin(a)*r,p0.z+Math.cos(a)*r])}for(const[x,z]of O){const r=hyp(x-b.x,z-b.z);if(Math.abs(x)>7.6||z>3||z<-1.6||!W.free(x,z,.5,[]))continue;for(const yw of yws){if(!W.posedFree(x,z,yw,sl,[]))continue;const hides=b.y1<3&&Math.abs(b.x-x)<b.hx+.4&&z>b.z?2.5:0,to=Math.cos(yw-Math.atan2(b.x-x,b.z-z));C.push({x,z,a:yw,s:(1-(W.seen?W.seen(x,z,[]):1))*4+hides+(1-to)*.12+Math.abs(yw)*1.6+hyp(x-p0.x,z-p0.z)*.3+Math.abs(r-1.9)*.25})}}
  return C.sort((a,b)=>a.s-b.s)}
 function go(ps,yws,id){const C=spots(ps,yws);if(!C.length)return null;return best(Math.min(12,C.length),v=>{const q=C[v],t0=X.t;free(t0,id);const ta=goTo(H,hc,t0+.05,{x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw:q.a}},false);return ta==null?null:{bad:clean([hc],t0,ta+.4,2),t0,ta,q}})}
 const near=(q,up)=>{const P=[];P.push([q.x-1,1.1,q.z],[q.x+1,1.1,q.z],[q.x+Math.sin(q.a)*1.6,up||3.9,q.z+Math.cos(q.a)*1.6]);return P};
 function duo(op,oi){const A=op.it,B=op.it2,S=ACT[op.link]||ACT.both,ps="im_duo"+(ACT[op.link]?op.link:"both");if(!A||!B||!X.IT[A.id]||!X.IT[B.id]||at(X.t).y>.06)return false;const mir=op.link==="reflect",rest=ops.slice(oi+1).some(o=>!o.skip&&!o.auto);
  const r=go(ps,mir?[.5,-.5,.7,-.7,.3,-.3]:[.28,-.28,.12,-.12,.5,-.5,.8,-.8]);if(!r){dbg("duo: no place");return false}const{t0,ta,q}=r;let t=ta;
  // both of them, one after the other: we see what they are
  pose(hc,t,"give",1);const sw=op.link==="cook";/* (the pot goes on the stove, not the stove on the pot) */hold(A,t+.05,sw?"L":"R");hold(B,t+.55,sw?"R":"L");t+=1.25;
  X.held=A.id;X.held2=B.id;const L={a:"handL",c:hc},R={a:"hand",c:hc},ka=keyOf(A);
  const walkP=[];E.tall(hc,t0,ta,walkP);still(walkP,t0,ta,cl(yaw0*.3,-14,14),9,[H],1.1,[t0,ta-.05],5.6);
  if(mir){// the light goes to the mirror, and from the mirror all over the place
   const G={a:"handL",c:hc,it:B.id,u:/^(mirror|spoon|lens)$/.test(keyOf(B))?.68:.5},Z={a:"hand",c:hc,it:A.id,u:.8};const b=W.box(f),dark=!!W.dark,cy=dark?4.6:2.2,tb=t+.35,tr=tb+.55,te=tr+(win?2.6:1.7),sd=Math.sin(q.a)<0?-1:1;pose(hc,t,ps);F.snd(tb,"tick");F.addFx("beam",tb,te,Z,{toL:1,toIt:B.id,u:G.u,to:[q.x,2,q.z],s:.42,col:0xffe27a});F.addFx("halo",tr-.1,te,G,{s:.55});F.pop(tb,"على المراية!",R,"#ffe14d");
   const to=[[b.x,cl((b.y0+b.y1)/2,.8,4.4),b.z]].concat(dark?[[q.x+sd*4.4,cy,-2.4],[q.x-sd*3.4,cy,-2.6],[q.x+sd*.6,cy+.6,-2.8]]:[]);
   if(win){to.forEach((p,i)=>{const u=tr+i*.32;F.addFx("beam",u,te,G,{to:p,s:1.05,col:0xffe79a});F.addFx("sparkle",u+.15,te+.2,{a:"world",p},{s:.8,cols:[0xfff0a8,0xffffff]});F.snd(u,i?"tick":"magic")});F.addFx("flare",tr,tr+.6,G,{s:.45});F.pop(tr+.15,"انعكس!",L,"#7ff0ff");
    if(dark){F.dim=F.dim.filter(d=>d[0]<tr);F.dim.push([tr-.05,.97]);to.forEach((p,i)=>F.dim.push([tr+i*.32,.94-i*.1],[tr+i*.32+.14,.78-i*.13]));(F.lit=F.lit||[]).push({id:A.id,t0:tb,t1:1e9})}
    if(!rest){pose(hc,te-.55,"cheer",1)}}
   else{F.addFx("beam",tr,te,G,{to:[q.x+Math.sin(q.a)*.2,3.1,q.z+Math.cos(q.a)*.2],s:.6,col:0xfff6cf});F.pop(tr+.2,"عيوني!",{a:"head",c:hc,dy:.9},"#ff8a1e");pose(hc,tr+.35,"shocked",1);(F.lit=F.lit||[]).push({id:A.id,t0:tb,t1:te})}
   const N=near(q,4.1);E.tall(hc,ta,t,N);still(N,ta,tr+.5,cl(yaw0*.2,-10,10),8,[H],1,[ta+.1,tr+.3]);const Wd=[];E.tall(hc,tr,te,Wd);to.forEach(p=>Wd.push([p[0],Math.min(p[1],5),p[2]]));Wd.push([q.x-3,.05,q.z-1],[q.x+3,.05,q.z-1]);still(Wd,tr+.5,te,cl(yaw0*.3,-14,14),10,[H],1.02,[tr+.6,te-.2],7);
   pose(hc,te,"stand");result(f,te-.35,oi);X.t=te+.1;if(!rest){X.ik(B.id,te+.05,{m:"poof"});X.held2=null}return true}
  // the move, as many times as it takes; every time it lands something comes of it
  const n=S.n,te=t+n*S.l+(S.pour?.1:0),bt=i=>t+i*S.l+S.l*(S.k.includes("!")?S.k.split("/").findIndex(z=>z.includes("!"))/S.k.split("/").length:.4),col=TINT[ka];pose(hc,t,ps);
  if(S.pour){F.addFx("stream",t+.45,te-.15,R,{toL:1,to:[q.x,1.2,q.z],s:.8,col:col||0x6fc3ff});F.snd(t+.5,S.s)}
  for(let i=0;i<n;i++){const u=bt(i);if(S.b)F.addFx(S.b,u,u+.6,L,{s:.45,col:S.b==="puff1"?0xffffff:undefined});if(!S.pour)F.snd(u-.02,S.s);if(i<S.w.length*2&&i%2===0||n===1)F.pop(u,S.w[(i>>1)%S.w.length],i%4?R:L,i%4?"#7ff0ff":"#ffe14d")}
  if(S.fx&&!(S.fx==="water"&&!/^(water|cleaner|milk|coffee|karak|oil|ice|perfume)$/.test(ka)))F.addFx(S.fx,bt(0),te+.6,L,{s:.45,col});
  if(op.link==="light")(F.lit=F.lit||[]).push({id:B.id,t0:bt(n-1),t1:1e9});
  // (what is on the end of it stays there; what goes in is gone; what is used up is put away)
  const tj=bt(op.link==="tip"?0:n-1)+.04;let two=true;if(S.into){X.ik(A.id,tj,{m:"poof"});two=false}else if(op.link==="tip"||op.link==="stick"&&/^(gum|tape)$/.test(ka)){X.ik(A.id,tj,{m:"tip",on:B.id,cord:CORD.has(keyOf(B))?1:0})}
  let tE=te;F.pop(te-.05,S.e,{a:"head",c:hc,dy:.9},"#3ddc84");F.snd(te-.05,"ding");F.addFx("sparkle",te-.1,te+.9,L,{s:.8});pose(hc,te,"show",1);tE=te+.9;
  // (from here on he holds it in his right hand)
  const N=NEXT[op.link];if(N&&N[0]==="B"&&rest){X.ik(B.id,tE-.12,{m:"hand",c:hc,h:"R"});if(N==="B"&&two&&op.link!=="tip")X.ik(A.id,tE-.14,{m:"poof"});X.held=B.id;X.held2=N==="BA"&&two?A.id:null;if(X.held2&&!(op.link==="tip"||op.link==="stick"&&/^(gum|tape)$/.test(ka)))X.ik(A.id,tE-.12,{m:"hand",c:hc,h:"L"})}
  if(/^(bang|loud)$/.test(op.link))W.A.filter(P=>P.per&&P!==H&&cq(P)&&!P.sup&&!/^(faint|sleep)$/.test(P.st0)).slice(0,5).forEach((P,i)=>{const c=cq(P),p=posAt(c,t);if(!P.I.R.seated)face(c,t+.4+i*.12,cl(Math.atan2(q.x-p.x,q.z-p.z),-1.4,1.4),.3);const v=win?["clap","dance","laugh"][i%3]:"shocked";if(W.posedFree(p.x,p.z,yawAt(c,t),W.actSl(P.I,v),[P]))pose(c,t+.8+i*.13,v)});
  const Pn=near(q,4.1);/* (from the waist up: it is what is in his hands that matters) */still(Pn,ta,tE,cl(yaw0*.25,-12,12),8,[H],1,[ta+.1,tE-.1],4);pose(hc,tE,"stand");
  if(!rest)result(f,te+.1,oi);X.t=tE+.1;return true}
 /* what he picked and has no use for: out it comes, he looks at it, and back it goes */
 function spare(op){const it=op.it;if(!it||!X.IT[it.id]||at(X.t).y>.06)return false;const t0=X.t;free(t0);const p=at(t0),y=yawAt(hc,t0),a=[.25,-.25,.6,-.6,y].find(a=>W.posedFree(p.x,p.z,a,W.actSl(H.I,"look"),[]));if(a!=null)face(hc,t0,a,.25);hold(it,t0+.1,"R");X.held=null;pose(hc,t0+.1,"give",1);F.pop(t0+.75,"مو وقتك الحين",{a:"head",c:hc,dy:.9},"#ffe14d");X.ik(it.id,t0+1.45,{m:"poof"});F.addFx("puff1",t0+1.45,t0+2.1,{a:"hand",c:hc},{s:.5,col:0xffffff});pose(hc,t0+1.4,"stand");const P=[];E.tall(hc,t0,t0+1.5,P);still(P,t0,t0+1.7,cl(yaw0*.3,-14,14),9,[H],1.1,[t0+.1,t0+1.5],5.4);X.t=t0+1.75;return true}
 return{duo,spare}}
return{link,pair,unsure,make,ACT,said,spot}})();
if(typeof module!=="undefined")module.exports=DUO;
