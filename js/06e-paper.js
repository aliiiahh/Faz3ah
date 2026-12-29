"use strict";
/* ===== «جريدة فزعة»: what he did, on the front page =====
   When a plan has played out, a photograph is taken of the film itself (no words on it) and the paper writes about it: a headline out of what really happened
   (how it ended, and which joke it ended with), the story with his plan word for word, an eyewitness, the weather and small ads. The page is one picture, drawn here
   on a canvas, so it can be shared or kept; nothing is sent anywhere. The same plan always gives the same page.
   Every line is a pair [Arabic, English]; {w} who, {i} his thing, {t} the disaster. HEAD is by the joke, then by the outcome. */
const Paper=(()=>{
const HEAD={
 stick:[["{w} ملزوق من العصر… والحي كله يسحب!","{w} stuck since noon. Whole block is pulling"],["العلم يحتار: وين ينتهي {i} ووين يبدأ {w}؟","Scientists baffled: where does the {i} end and {w} begin?"]],
 food:[["{w} دخل يحلها وطلع عشا!","{w} went in to help, came out as dinner"],["شهود: كنا جوعانين، وجانا {w}","Witnesses: we were hungry, then {w} arrived"]],
 noise:[["الحي ما نام: {w} يحل المصيبة بأعلى صوت","Nobody slept: {w} fixes things at full volume"],["إزعاج رسمي مسجّل باسم {w}","Noise complaint of the year goes to {w}"]],
 slip:[["{w} يتزحلق قدام الجميع… والحكم يعطيه ٩ من ١٠","{w} slips in front of everyone. Judges give it a 9"],["الأرض ١ — {w} صفر","Floor 1, {w} nil"]],
 wet:[["{w} يسبح في نص المكان وبدون مسبح","{w} goes swimming. There was no pool"],["الأرصاد: مصدر الغرق هو {w}","Weather office: the flood was {w}"]],
 wind:[["طار العقال… وطار معه الحل","The headband flew off, and the plan went with it"],["{w} يطيّر كل شي إلا المصيبة","{w} blows everything away except the problem"]],
 smell:[["إخلاء المكان بسبب ريحة فزعة {w}","Area evacuated over the smell of {w}'s plan"],["ريحة {i} توصل للحي الثاني","Smell of {i} reaches the next neighborhood"]],
 hot:[["{w} يسخّن الوضع… حرفياً","{w} heats things up. Literally"],["الدخان يطلع من {w} ومن الخطة","Smoke seen coming from {w}, and from the plan"]],
 heavy:[["{i} أثقل من توقعات {w}","{i} turns out heavier than {w}'s hopes"],["{w} يتعلّم الجاذبية بالطريقة الصعبة","{w} learns about gravity the hard way"]],
 sharp:[["{w} يفزع… والثوب يدفع الثمن","{w} helps out, the thobe pays for it"],["ثوب {w} في ذمة الله","{w}'s thobe, rest in peace"]],
 tangle:[["{w} يربط نفسه ويطلب فزعة ثانية","{w} ties himself up, calls for more help"],["عقدة القرن: {w} في النص","Knot of the century, with {w} inside"]],
 saved:[["{w} يحلها بـ{i} والكل واقف يصفق!","{w} fixes it with {i}. Everybody claps"],["تعبنا ندوّر الحل… وطلع مع {w}","We looked everywhere. {w} had the answer"],["مطالبات بتسمية شارع باسم {w}","Calls to name a street after {w}"],["المصيبة تعتذر لـ{w} وتنسحب","Disaster apologizes to {w} and leaves"]],
 absurd_win:[["انحلّت! لا تسألون كيف","It worked! Please don't ask how"],["{w} يرقّعها بـ{i}… والله يستر من بكرة","{w} patches it with {i}. Pray for tomorrow"]],
 chaotic_fail:[["{w} يفزع… والمصيبة تكبر","{w} helps. Disaster grows"],["الجميع يطالب {w} يرجع البيت","Everyone asks {w} to go home"]],
 backfire:[["المصيبة صارت ثنتين بعد وصول {w}","One disaster becomes two as {w} arrives"],["{w} يزيد الطين بلّة وبيده {i}","{w} makes it worse, {i} in hand"]]};
const EYE=[["«كنت أشرب شاهي وفجأة صار كل هذا»","\"I was just having tea and then all this happened\""],["«أنا ما شفت شي، بس بحلف إني شفت»","\"I saw nothing, but I'll swear I did\""],["«قلت له لا تسويها… وسواها»","\"I told him not to. He did it anyway\""],["«والله إني صوّرت، بس الجوال كان مقلوب»","\"I filmed it all. The phone was upside down\""],["«هذا ولد عمي! …إذا ضبطت»","\"That's my cousin! ...if it worked\""],["«من اليوم ما أطلع من البيت»","\"I'm never leaving the house again\""]];
const EYEN=[["أبو سعود، جار فضولي","Abu Saud, nosy neighbor"],["أم فهد، من ورا الستارة","Um Fahad, behind the curtain"],["سائق كان يدوّر موقف","A driver looking for parking"],["العم صالح، عاقد حواجبه","Uncle Saleh, frowning"]];
const ADS=[["للبيع: ثوب فيه بقعة قهوة وحدة (كبيرة)","For sale: thobe, one coffee stain (large)"],["مفقود: فردة نعال يمين، ذات قيمة عاطفية","Lost: right sandal, sentimental value"],["مطلوب: واحد يعرف يرجّع الشماغ مثل أول","Wanted: someone who can fold a shemagh back"],["دورة: كيف تفزع بدون ما تخرّبها (كاملة العدد)","Course: helping without ruining it (sold out)"],["مشويات أبو سالم: إذا احترقت، ببلاش","Abu Salem's Grill: if it's burnt, it's free"],["للإيجار: كرسي في العزيمة، قريب من الرز","For rent: a seat at dinner, near the rice"],["تنبيه: الجمل اللي قدام البقالة ليس للبيع","Notice: the camel outside the store is not for sale"]];
const WX={spring:["ربيع وزهور، والحساسية على الجميع","Flowers everywhere, sneezing for all"],summer:["حر… والمكيف هو البطل الحقيقي","Hot. The AC is the real hero"],autumn:["غبار خفيف، وغترة طايرة","Light dust, flying headscarves"],rain:["مطر وكشتات، والشوارع مسابح","Rain, camping trips, streets are pools"],snow:["ثلج! والكل يصوّر","Snow! Everybody is filming it"],ramadan:["هلال وفوانيس، والسمبوسة أولاً","Crescent and lanterns, samosas first"],eid:["عيد، والعيادي قليلة","Eid. Gift money running low"],national:["أخضر في كل مكان","Green everywhere"]};
const ST={saved:["انحلّت!","SOLVED!","#1c7a4a"],absurd_win:["ترقيعة!","PATCHED!","#b06a10"],chaotic_fail:["خربت!","RUINED!","#b3202a"],backfire:["ارتدّت عليه!","BACKFIRED!","#b3202a"]};
const W=1080,H=1440,INK="#1d1712",PAPER="#efe3c6",SANS='Tajawal,"Segoe UI",Tahoma,sans-serif';
const en=()=>I18N.en(),L=p=>p[en()?1:0],hash=s=>{let x=7;for(const c of String(s))x=(x*31+c.charCodeAt(0))>>>0;return x},pick=(a,h)=>a[h%a.length];
let pages=[],gid="",cur=null;
/* words on lines: as many as fit, the last one cut with dots when there is no more room */
function wrap(c,s,w,max){const T=String(s).trim().split(/\s+/),R=[];let l="";for(let q of T){while(c.measureText(q).width>w){let k=q.length;while(k>1&&c.measureText(q.slice(0,k)).width>w)k--;if(l){R.push(l);l=""}R.push(q.slice(0,k));q=q.slice(k)}if(!q)continue;const n=l?l+" "+q:q;if(c.measureText(n).width>w&&l){R.push(l);l=q}else l=n}if(l)R.push(l);
 if(max&&R.length>max){R.length=max;let e=R[max-1];while(e&&c.measureText(e+"…").width>w)e=e.slice(0,-1);R[max-1]=e+"…"}return R}
function para(c,s,x,y,w,o){c.font=(o.b||500)+" "+o.z+"px "+(o.f||SANS);c.fillStyle=o.c||INK;c.textAlign=o.a||(en()?"left":"right");const X=c.textAlign==="center"?x+w/2:c.textAlign==="left"?x:x+w;const R=wrap(c,s,w,o.n);R.forEach((l,i)=>c.fillText(l,X,y+i*o.z*(o.h||1.36)));return y+R.length*o.z*(o.h||1.36)}
/* the headline takes the biggest letters that fit in two lines */
function big(c,s,x,y,w){let z=92;for(;z>46;z-=4){c.font="900 "+z+"px "+SANS;if(wrap(c,s,w).length<=2)break}return para(c,s,x,y,w,{z,b:900,a:"center",h:1.12,n:2})}
/* one page */
function draw(p){const cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");if(!c)return null;const h=p.h,E=en(),M=44;c.textBaseline="top";c.direction=E?"ltr":"rtl";
 const box=(q,x,y,w,k)=>{c.fillStyle=q;c.fillRect(x,y,w,k)},sub=s=>String(s).replace("{w}",p.who).replace("{i}",p.item).replace("{w}",p.who);
 box(PAPER,0,0,W,H);{let s=h||1;const R=()=>(s=(s*16807+11)%2147483647)/2147483647;for(let i=0;i<900;i++)box(R()<.5?"rgba(120,86,40,.08)":"rgba(255,252,240,.35)",R()*W,R()*H,3+R()*9|0,3)}
 // top line, the name of the paper between two rules
 const no=Math.max(1,(p.no|0)),d=new Date(p.at),dt=d.toLocaleDateString(E?"en-US":"ar-SA-u-ca-gregory",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),nn=no.toLocaleString(E?"en-US":"ar-SA");
 c.font="700 26px "+SANS;c.fillStyle=INK;c.textAlign="left";c.fillText(E?"No. "+nn:"السعر: فزعة وحدة",M,34);c.textAlign="right";c.fillText(E?"Price: one favor":"العدد "+nn,W-M,34);c.textAlign="center";c.fillText(dt,W/2,34);
 box(INK,M,76,W-M*2,4);c.font="700 "+(E?104:112)+"px PX,"+SANS;c.fillStyle="#a31621";c.fillText(E?"THE FAZ3AH":"جريدة فزعة",W/2+4,E?98:76);c.fillStyle=INK;c.fillText(E?"THE FAZ3AH":"جريدة فزعة",W/2,E?94:72);
 c.font="500 26px "+SANS;c.fillText(E?"We print what happened, and then a little more":"نكتب اللي صار… ونزيد عليه شوي",W/2,226);box(INK,M,266,W-M*2,8);box(INK,M,278,W-M*2,2);
 let y=big(c,sub(L(p.head)),M,298,W-M*2)+14;
 // the photograph
 const PW=W-M*2,PH=Math.round(PW*.5625)-70;box(INK,M-4,y-4,PW+8,PH+8);if(p.pic){const sh=p.pic.height*(PH/(PW*.5625));c.imageSmoothingEnabled=false;c.drawImage(p.pic,0,(p.pic.height-sh)/2,p.pic.width,sh,M,y,PW,PH);c.fillStyle="rgba(160,110,40,.12)";c.fillRect(M,y,PW,PH)}
 {const S=ST[p.oc]||ST.chaotic_fail,s=E?S[1]:S[0];c.save();c.font="700 60px PX,"+SANS;const w=c.measureText(s).width+56;c.translate(E?W-M-w/2-10:M+w/2+10,y+PH-20);c.rotate(-.1);c.globalAlpha=.95;c.fillStyle="rgba(239,227,198,.94)";c.fillRect(-w/2,-52,w,104);c.strokeStyle=S[2];c.lineWidth=8;c.strokeRect(-w/2,-52,w,104);c.fillStyle=S[2];c.textAlign="center";c.textBaseline="middle";c.fillText(s,0,4);c.restore()}
 y+=PH+14;const CW=W-M*2-330;y=para(c,E?p.who+" at the scene. Photo: whoever was closest":"«"+p.who+"» في موقع الحدث. تصوير: أقرب واحد",E?M:W-M-CW,y,CW,{z:23,c:"#6b5a42",n:1})+28;
 // the story, and beside it the small things
 const LW=620,SW=W-M*2-LW-44,LX=E?M:W-M-LW,SX=E?W-M-SW:M,y0=y;box(INK,E?LX+LW+21:SX+SW+21,y0,2,H-y0-86);
 let a=para(c,E?p.place+": "+p.title:p.place+" — "+p.title,LX,y,LW,{z:31,b:900,n:3})+8;const tale=E?p.who+" showed up"+(p.items?" with "+p.items:" empty-handed")+". The plan, word for word:":"وصل "+p.who+(p.items?" ومعه "+p.items:" وإيده فاضية")+"، وهذي خطته بالحرف:";
 a=para(c,tale,LX,a,LW,{z:28,n:3})+8;{const t0=a;a=para(c,"«"+(p.text||(E?"(silence)":"(سكوت)"))+"»",LX+22,a+6,LW-44,{z:31,b:900,c:"#a31621",n:3})+4;box("#a31621",E?LX:LX+LW-6,t0+4,6,a-t0-8)}
 const left=Math.floor((H-80-a-6)/(28*1.36));if(p.sum&&left>0)a=para(c,p.sum,LX,a+8,LW,{z:28,n:left});
 if(H-110-a>44)para(c,E?"Full story on page 2. (There is no page 2.)":"التفاصيل في الصفحة ٢. (ما فيه صفحة ٢)",LX,H-128,LW,{z:23,c:"#6b5a42",n:1});
 let b=y0;const hd=s=>{box(INK,SX,b,SW,38);c.font="700 25px "+SANS;c.fillStyle=PAPER;c.textAlign="center";c.fillText(s,SX+SW/2,b+7);b+=48};
 hd(E?"EYEWITNESS":"شاهد عيان");b=para(c,L(pick(EYE,h>>>3)),SX,b,SW,{z:25,b:700,n:3})+2;b=para(c,"— "+L(pick(EYEN,h>>>6)),SX,b,SW,{z:21,c:"#6b5a42",n:1})+14;
 if(WX[p.wx]&&b<H-250){hd(E?"WEATHER":"الطقس");b=para(c,L(WX[p.wx]),SX,b,SW,{z:24,n:2})+14}
 if(b<H-190){hd(E?"SMALL ADS":"إعلانات مبوّبة");const i=h>>>9;for(let k=0;k<2&&b<H-150;k++)b=para(c,"• "+L(ADS[(i+k*3)%ADS.length]),SX,b,SW,{z:23,n:2})+6}
 box(INK,M,H-70,W-M*2,3);c.font="700 26px "+SANS;c.fillStyle=INK;c.textAlign="center";c.fillText((E?"Your turn to help out: ":"دورك تفزع: ")+"\u2066"+QB().replace(/^https?:\/\//,"").replace(/#$/,"")+"\u2069",W/2,H-54);
 return cv}
const cvOf=p=>{const k=en()?"en":"ar";return p["cv"+k]||(p["cv"+k]=draw(p))};
/* the result is in: take the picture, write the page, and hang the button on the card */
function shoot(g,pr,pl,v){if(!g||!pr||!pr.presence||!pr.presence.s||!pl)return;if(gid!==g.gid){gid=g.gid;pages=[]}const s=pr.presence.s,sc=D.sc[G.sc],its=itemsOf(s),id=(g.r|0)+"."+(g.k|0);let p=pages.find(q=>q.id===id);if(!sc)return;
 if(!p){const h=hash((s.t||"")+(s.i||[]).join()+sc.t+pr.presence.n),gag=pl.gag&&pl.outcome!=="saved"&&HEAD[pl.gag]?pl.gag:pl.outcome,tr=x=>I18N.tr(String(x||"")),gi=its.find(i=>i.id===pl.gi)||its[0];
  p={id,h,oc:pl.outcome,who:String(pr.presence.n||""),item:gi?tr(gi.n):en()?"bare hands":"إيده",items:its.map(i=>tr(i.n)).join(en()?" and ":" و"),text:String(s.t||"").trim(),title:tr(sc.t),place:tr({majlis:"مجلس",street:"شارع",parking:"مواقف",office:"مكتب",party:"حفلة",mall:"مول",workshop:"ورشة",desert:"كشتة",kitchen:"مطبخ"}[v&&v.spec&&v.spec.place]||PLC[envOf(sc)]||""),sum:tr(pl.summary||""),head:pick(HEAD[gag]||HEAD.chaotic_fail,h),wx:typeof SKY==="undefined"?"":SKY.look||SKY.auto(),at:Date.now(),no:(Meta.stats().r|0)||pages.length+1,pic:null};pages.push(p);while(pages.length>16)pages.shift();
  if(v&&v.still)try{const c=document.createElement("canvas");c.width=1600;c.height=900;v.still(c.getContext("2d"),v.moment());p.pic=c}catch(e){console.warn("paper: "+e.message)}}
 const card=$("#vdc");if(card&&!card.hidden&&!card.querySelector(".pp-b")){const b=el("button","btn pp-b","🗞 خبرها في الجريدة");b.type="button";b.onclick=()=>open(p);(card.querySelector(".vd-hd")||card).appendChild(b)}}
let urls=[];
async function open(p){const d=$("#paper"),im=$("#ppi");if(!d||!p)return;cur=p;try{await Promise.all(["900 60px Tajawal","700 28px Tajawal","500 28px Tajawal","700 60px PX"].map(f=>document.fonts.load(f,"فزعة faz3ah")))}catch(e){}const cv=cvOf(p);if(!cv)return;
 const bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92));if(!bl)return;p.bl=bl;urls.forEach(u=>URL.revokeObjectURL(u));urls=[URL.createObjectURL(bl)];im.src=urls[0];im.alt=L(p.head).replace("{w}",p.who).replace("{i}",p.item).replace("{w}",p.who);
 d.classList.remove("in");try{if(!d.open)d.showModal()}catch(e){d.setAttribute("open","")}void d.offsetWidth;d.classList.add("in");try{Snd.beep(300,.5,"sawtooth",.03,500);setTimeout(()=>Snd.pop(),620)}catch(e){}}
const file=p=>new File([p.bl],"faz3ah-"+p.id.replace(".","-")+".jpg",{type:"image/jpeg"});
function save(p){const a=document.createElement("a");a.href=urls[0];a.download=file(p).name;document.body.appendChild(a);a.click();a.remove()}
async function share(p){try{const f=file(p);if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:en()?"The faz3ah":"جريدة فزعة"});return}}catch(e){if(e&&e.name==="AbortError")return}save(p);toast("حفظنا الصورة، أرسلها للربع")}
/* the game is over: every front page of it on a string */
function album(on){const b=$("#alb");if(!b)return;b.textContent="";b.hidden=!on||!pages.length;if(b.hidden)return;b.appendChild(el("h3","","🗞 أرشيف الجريدة"));const r=el("div","albr");pages.forEach((p,i)=>{const q=el("button","albp");q.type="button";q.style.setProperty("--i",i);q.style.setProperty("--r",((p.h%7)-3)+"deg");
  const c=document.createElement("canvas");c.width=320;c.height=180;const x=c.getContext("2d");if(p.pic&&x){x.drawImage(p.pic,0,0,320,180)}q.appendChild(c);const t=el("b","",L(p.head).replace("{w}",p.who).replace("{i}",p.item).replace("{w}",p.who));t.setAttribute("data-notr","");q.appendChild(t);q.onclick=()=>open(p);r.appendChild(q)});b.appendChild(r)}
if($("#paper")){$("#ppx").onclick=()=>$("#paper").close();$("#pps").onclick=()=>cur&&share(cur);$("#ppd").onclick=()=>cur&&save(cur);$("#paper").addEventListener("click",e=>{if(e.target===e.currentTarget)e.currentTarget.close()})}
return{shoot,open,album,draw,HEAD,get pages(){return pages}}})();
