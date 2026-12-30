"use strict";
/* ===== THE VERDICT CARD: after a fix plays out, the game tells you WHY =====
   Under the 3D scene, once «التالي» unlocks: how big the disaster is now (a meter that runs from 100% to where your fix left it),
   every item you picked with its own reason (✓ it was right, ✗ it did nothing, 💥 it made things worse — in the scenario's own
   words when it has them), what the game understood from your sentence (the actions it acted out, the key words you hit, the AI
   judge's reading), and after a failure: the items that would have worked, plus the round type's rule. Same card on every screen. */
const Verdict=(()=>{
 const VD={logical:["🧠","خطة منطقية","ok"],patch:["🩹","ترقيع يمشي","lk"],illogical:["🤨","مو منطقية","no"],empty_plan:["🫥","بدون خطة","no"]};
 const END={saved:0,absurd_win:22,chaotic_fail:140,backfire:175};
 const HD={saved:["✅","ليش انحلّت؟"],absurd_win:["🩹","انحلّت… بس بترقيعة"],chaotic_fail:["💥","ليش خربت؟"],backfire:["🪃","ليش ارتدّت؟"]};
 /* he had the right thing with him: what went wrong, then, as it was */
 const WHY={late:"⏱ بس الوقت خلص قبل ما تلحق",blank:"🫥 بس دخلت بدون خطة",mix:"💀 بس الغرض الغلط اللي معه خرّب الشغل",else:"✍️ بس خطتك ما استخدمته لحل المصيبة",say:"✍️ بس ما كتبت وش تسوي فيه",judge:"🤨 بس الحكم ما شاف خطتك تحلها",no:"بس ما ضبطت هالمرة"};
 /* the three questions every plan is judged by, answered: is it the right thing, is it the right deed, did it leave damage behind
    (y yes, h half, n no). No dice anywhere: whoever writes the same plan gets the same three answers */
 const Q3={full:["yyy"],half:["yhy","صح، بس ناقصك غرض ثاني يكمّله"],clumsy:["yhh","استخدام غريب لغرض صح"],hands:["hyy","بيدك وبدون غرض"],improv:["hyh","غرض غريب… بس يقدر عليها"],self:["ynh","ما كتبت خطة، الغرض اشتغل لحاله"],
  mix:["yyn","غرض ثاني خرّب الجو"],late:["hhn","خلص الوقت"],blank:["hnn","ما كتبت خطة"],say:["ynn","ما قلت وش تسوي فيه"],else:["ynn","ما استخدمته للمصيبة"],cant:["nyn","الفكرة صح بس الغرض ما يقدر"],wrong:["nnn","ما له دخل بالمصيبة"],worse:["nnn","هذا يزيدها!"],judge:["hnn","الحكم ما شافها تحلها"]},QN=["الغرض","الاستخدام","بدون أضرار"],QM={y:"✓",h:"½",n:"✗"};
 const hash=s=>{let x=7;for(const c of String(s))x=(x*31+c.charCodeAt(0))>>>0;return x};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 /* how one item did, and why (the scenario's own words when it has them) */
 function judge(sc,it,h,pl){const w=(sc.why&&sc.why[it.id])||null,good=fits(sc,it.id),bad=!good&&(sc.bad||[]).includes(it.id);
  if(good)return{k:"g",st:"✓ صح",why:((sc.good||[]).includes(it.id)&&w&&w.d)||(!it.cat&&it.d)||"يناسب هالمصيبة بالضبط"};
  if(pl&&pl.rs==="improv"&&pl.gi===it.id&&(pl.outcome==="saved"||pl.outcome==="absurd_win"))return{k:"g",st:"✓ صح",why:"غرض غريب… بس يقدر عليها"};   // (an odd thing that did it anyway never «made it worse»)
  if(bad){const b=(w&&w.b)||(it.b&&it.b!=="حسب الموقف"?it.b:"");return{k:"b",st:"💥 زادها",why:b?"بس "+b:LOGIC.fail(it)||"يزيد الطين بلّة"}}
  return{k:"n",st:"✗ ما نفع",why:LOGIC.fail(it)||"ما له أي دخل بالموضوع"}}
 /* what the game read from the sentence */
 function read(sc,text,items){if(typeof TIDY!=="undefined")text=TIDY.tidy(text,sc,items);const low=AI.norm(text),acts=[],W=typeof WISH!=="undefined"?WISH.plain(sc,items,text):{n:0},pt=W.n?W.text:text;   // (a wish is read as the deed that grants it: js/02e-wish.js)
  LEX.read(pt,W.n?AI.norm(pt):low).forEach(k=>acts.push(k));   // action ids (LEX.byK): throw, hit, kick, tape, pour…
  const kw=(sc.kw||[]).filter(k=>k&&low.includes(AI.norm(k))).slice(0,3),named=items.filter(i=>LEX.item(text,i,low)>=0).map(i=>i.n);
  return{acts,kw:kw.filter(k=>!named.includes(k)),named}}
 let raf=0;
 function hide(){const c=$("#vdc");if(c){c.hidden=true;c.textContent="";c.classList.remove("in")}cancelAnimationFrame(raf)}
 function show(g,p,plan){const c=$("#vdc");if(!c||!p||!p.presence||!p.presence.s||!plan)return;const s=p.presence.s,sc=D.sc[matSc(g)];if(!sc)return;
  const o=plan.outcome,its=itemsOf(s),text=String(s.t||""),h=hash(text+"|"+(s.i||[]).join()),win=o==="saved"||o==="absurd_win",md=MD[sc.mode]||MD.two;
  const J=its.map(it=>Object.assign({it},judge(sc,it,h,plan))),R=read(sc,text,its),end=END[o]!=null?END[o]:100,HH=HD[o]||HD.chaotic_fail;
  let x='<div class="vd-hd"><i aria-hidden="true">'+HH[0]+'</i><b>'+HH[1]+'</b><span class="vd-md">'+md.tag+'</span></div>';
  if(plan.summary)x+='<p class="vd-ln" '+(plan.understanding?"data-notr":"")+'>'+esc(plan.summary)+'</p>';
  {const fid="v|"+g.gid+"|"+(g.r|0)+"."+(g.k|0),R=LINES.reel(fid,h),t=R.say(win?"tail.win":"tail.lose");if(t){R.end([t]);x+='<p class="vd-tl">'+esc(t)+'</p>'}}   // a last word, never the same one twice
  {const q=Q3[plan.rs]||[win?"yyy":"nnn"],w=q[0].split("");x+='<div class="vd-q3">'+w.map((m,i)=>'<span class="q '+m+'" style="--i:'+i+'"><i>'+QM[m]+'</i>'+QN[i]+'</span>').join("")+(q[1]?'<small>'+q[1]+'</small>':'')+'</div>'}
  // the disaster meter: 100% when it happened -> where the fix left it
  x+='<div class="vd-mt'+(end>100?" hot":end<50?" cool":"")+'"><span class="vd-ml">المصيبة</span><span class="vd-bar"><i></i><em></em></span><b class="vd-pc" dir="ltr">100%</b></div>';
  if(J.length){x+='<ul class="vd-its">';J.forEach((j,i)=>{x+='<li class="vd-it '+j.k+'" style="--i:'+i+'"><span class="vd-ic">'+itemImg(j.it)+'</span><span class="vd-tx"><b>'+esc(j.it.n)+'</b><small>'+esc(j.why)+'</small></span><span class="vd-st">'+j.st+'</span></li>'});x+='</ul>'}
  // what we understood from the sentence
  const ch=[];R.acts.slice(0,4).forEach(a=>ch.push('<span class="vd-c act">'+LEX.chip(a,its)+'</span>'));R.kw.forEach(k=>ch.push('<span class="vd-c kw">«'+esc(k)+'» ✓</span>'));R.named.slice(0,2).forEach(n=>ch.push('<span class="vd-c nm">ذكرت: '+esc(n)+'</span>'));
  // his own words, and under them how the judge read them (the line says whose it is: alone it looked like the game talking to itself)
  if(text.trim())x+='<div class="vd-say"><p class="me"><small>✍️ خطتك:</small> <q data-notr>'+esc(text.trim())+'</q></p>'+(plan.understanding&&!I18N.en()?'<p class="ai"><small>🧠 الحكم فهمها كذا:</small> <q data-notr>'+esc(plan.understanding)+'</q></p>':"")+'</div>';
  const V=plan.verdict&&VD[plan.verdict];if(V)ch.push('<span class="vd-c vd '+V[2]+'">'+V[0]+' الحكم: '+V[1]+'</span>');
  x+='<div class="vd-pl"><small>'+(text.trim()?"فهمنا من خطتك:":"خطتك:")+'</small>'+(ch.length?ch.join(""):'<span class="vd-c none">'+(text.trim()?"ما لقينا فعل نمثّله… جرّب: ارمِ، اضرب، دخّل، رش، اسحب، الزق، شغّل":"بدون كلام، الأغراض لحالها")+'</span>')+'</div>';
  // after a failure: the answer, and the round type's rule
  if(!win){const ans=(sc.good||[]).map(getItem).filter(Boolean).filter((it,i,a)=>a.findIndex(y=>y.n===it.n)===i&&!its.some(q=>q.n===it.n)).slice(0,3),had=J.filter(j=>j.k==="g");
   // (he had the right thing with him: it was the plan that did not use it)
   if(had.length)x+='<div class="vd-ans had"><small>👌 معك الصح:</small>'+had.map(j=>'<span class="vd-c ans"><span class="vd-ic s">'+itemImg(j.it)+'</span>'+esc(j.it.n)+'</span>').join("")+'<small>'+(WHY[plan.rs]||WHY.no)+'</small></div>';
   if(ans.length)x+='<div class="vd-ans"><small>'+(had.length?"💡 وينفع بعد:":"💡 اللي كان ينفع:")+'</small>'+ans.map(it=>'<span class="vd-c ans"><span class="vd-ic s">'+itemImg(it)+'</span>'+esc(it.n)+'</span>').join("")+'</div>';
   x+='<p class="vd-tip">'+esc(md.hint)+'</p>'}
  else if(o==="absurd_win")x+='<p class="vd-tip">'+esc(md===MD.two&&plan.rs==="half"?md.hint:"عشان تاخذ العلامة كاملة: غرض صح، وشغله الصح، وبدون أضرار جانبية")+'</p>';
  c.innerHTML=x;c.hidden=false;c.className="vdc "+(win?"win":"lose");void c.offsetWidth;c.classList.add("in");
  // count the meter down (or up) once the card is in
  const bar=c.querySelector(".vd-bar i"),over=c.querySelector(".vd-bar em"),pc=c.querySelector(".vd-pc"),t0=performance.now(),D0=matchMedia("(prefers-reduced-motion: reduce)").matches?1:1400;cancelAnimationFrame(raf);
  const step=now=>{const k=Math.min(1,(now-t0-350)/D0),e=k<=0?0:1-Math.pow(1-k,3),v=Math.round(100+(end-100)*e);
   bar.style.width=Math.min(100,v)+"%";over.style.width=Math.max(0,Math.min(100,(v-100)*1.33))+"%";pc.textContent=v+"%";if(k<1)raf=requestAnimationFrame(step);else{pc.classList.add("pop");if(typeof Snd!=="undefined"&&N.host!==undefined)try{win?Snd.beep(880,.08,"square",.04,300):Snd.beep(160,.18,"sawtooth",.04,-40)}catch(e){}}};
  raf=requestAnimationFrame(step)}
 return{show,hide,judge,read}})();
