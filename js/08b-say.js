/* ===== ANNOUNCEMENTS («إعلان المطوّر») =====
   Every open game keeps one tiny WebSocket to the worker (/live/ws, a hibernating Durable Object: an idle socket costs nothing).
   The developer types a line in the dev tab; the worker pushes it to every socket at once and it drops in at the top of every
   screen: name + DEV badge, rainbow text, a fanfare and an optional effect (confetti, shake, disco).
   Inside a party the same line also rides on the developer's presence, so the room gets it even before the worker answers.
   Each line has an id: whichever path brings it first shows it, the other is ignored. The text is only ever set as textContent. */
const Ann=(()=>{const KEEP=60000,MAX=140,SEE=3,seen=new Set(),q=[],cards=[];let gT=0;
 const WSU=(()=>{try{const u=new URL(API);return(u.protocol==="http:"?"ws:":"wss:")+"//"+u.host+"/live/ws"}catch(e){return""}})();
 const SAYU=API.replace(/\/api\/ai$/,"/live/say");
 const local=/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)&&!/[?&]say=1/.test(location.search);
 /* ---- the banner ---- */
 const box=document.createElement("div");box.id="ann";box.setAttribute("role","status");box.setAttribute("aria-live","assertive");box.setAttribute("data-notr","");box.setAttribute("data-nopx","");box.hidden=true;document.body.appendChild(box);
 box.onclick=e=>{const c=cards.find(c=>c.el.contains(e.target))||cards[0];if(c)drop(c)};
 const RMq=matchMedia("(prefers-reduced-motion: reduce)");
 const fan=()=>{try{[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>Snd.beep(f,.12,"square",.06),i*70));setTimeout(()=>Snd.beep(1568,.25,"triangle",.05),380)}catch(e){}};
 function fx(k){if(RMq.matches)return;const b=document.body;
  if(k===1){try{confetti(true);setTimeout(()=>{if(!document.querySelector("#s8.on"))confetti(false)},4200)}catch(e){}}
  else if(k===2){b.classList.remove("ann-shk");void b.offsetWidth;b.classList.add("ann-shk");setTimeout(()=>b.classList.remove("ann-shk"),900)}
  else if(k===3){b.classList.add("ann-disco");setTimeout(()=>b.classList.remove("ann-disco"),3600)}}
 /* a pile of cards: the newest on top, the ones before it a step back below it. Each has its own clock, so ten lines in a row are ten cards, never a queue to wait for */
 const lay=()=>cards.forEach((c,i)=>{c.el.style.setProperty("--i",i);c.el.classList.toggle("bk",i>0)});
 function next(){clearTimeout(gT);gT=0;const s=q.shift();if(!s)return;box.hidden=false;box.classList.add("on");
  const el=document.createElement("div");el.className="an-card";el.innerHTML='<div class="an-hd"><span class="pxi pxi-mega an-mic" aria-hidden="true"></span><b class="an-n"></b><span class="an-dev">DEV</span><span class="an-t">إعلان</span></div><p class="an-m" dir="auto"></p><i class="an-bar"></i>';
  el.querySelector(".an-n").textContent=s.n||"Dev";const p=el.querySelector(".an-m"),m=String(s.m),dur=Math.min(11000,4200+m.length*65),c={el,t:0,w:0};
  el.querySelector(".an-bar").style.animationDuration=dur+"ms";
  const was=cards.map(c=>c.el.getBoundingClientRect().top);box.prepend(el);cards.unshift(c);while(cards.length>SEE)drop(cards[cards.length-1]);lay();
  // (the ones before it slide down to their new place)
  if(!RMq.matches)cards.slice(1).forEach((c,i)=>{const d=was[i]-c.el.getBoundingClientRect().top;if(d&&c.el.animate)c.el.animate([{translate:"0 "+d+"px"},{translate:"0 0"}],{duration:380,easing:"cubic-bezier(.2,1.2,.3,1)"})});
  fan();fx(s.fx|0);try{navigator.vibrate&&navigator.vibrate([20,40,20])}catch(e){}
  /* typewriter, a few letters per frame (whole text at once when motion is reduced) */
  if(RMq.matches)p.textContent=m;else{const ch=[...m];let i=0;c.w=setInterval(()=>{i=Math.min(ch.length,i+Math.max(1,Math.ceil(ch.length/(q.length?14:40))));p.textContent=ch.slice(0,i).join("");if(i>=ch.length)clearInterval(c.w)},24)}
  c.t=setTimeout(()=>drop(c),dur);
  gT=setTimeout(()=>{gT=0;if(q.length)next()},650)}
 function drop(c){const i=cards.indexOf(c);if(i<0)return;cards.splice(i,1);clearTimeout(c.t);clearInterval(c.w);c.el.classList.add("off");lay();setTimeout(()=>{c.el.remove();if(!cards.length&&!q.length&&!box.firstChild){box.hidden=true;box.classList.remove("on")}},RMq.matches?0:300)}
 function show(s){if(!s||typeof s.m!=="string"||!s.m.trim()||seen.has(s.id))return false;seen.add(s.id);if(seen.size>200)seen.delete(seen.values().next().value);
  q.push({id:s.id,m:s.m.slice(0,MAX),n:String(s.n||"Dev").slice(0,24),fx:s.fx|0});if(q.length>20)q.shift();if(!gT||!cards.length)next();return true}   // (with nothing on the screen there is nothing to wait for)
 /* ---- the socket every game keeps open ---- */
 let ws=null,n=0,rT=0,up=0;
 const later=()=>{clearTimeout(rT);if(document.hidden)return;rT=setTimeout(dial,Math.min(120000,1200*Math.pow(1.8,n++)))};
 function dial(){clearTimeout(rT);if(local||!WSU||!window.WebSocket||ws||document.hidden||navigator.onLine===false)return;
  try{ws=new WebSocket(WSU)}catch(e){ws=null;return later()}
  ws.onopen=()=>{n=0;up=1};
  ws.onmessage=e=>{if(e.data==="pong")return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&m.say&&Date.now()-(m.say.t||0)<KEEP*5)show(m.say)};
  ws.onclose=()=>{ws=null;up=0;later()};ws.onerror=()=>{}}
 setInterval(()=>{try{ws&&ws.readyState===1&&ws.send("ping")}catch(e){}},30000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!ws){n=0;dial()}});
 addEventListener("online",()=>{if(!ws){n=0;dial()}});
 if(document.readyState==="complete")setTimeout(dial,900);else addEventListener("load",()=>setTimeout(dial,900));
 /* ---- inside a party: the developer's presence carries the line too (fast path, no server) ---- */
 /* (eight lines a player in ten seconds at the most: a tampered page cannot bury the room under announcements) */
 const last={};function peek(ps){for(const p of ps||[]){if(p.isMe||!p.presence||!p.presence.say)continue;const S=(Array.isArray(p.presence.says)?p.presence.says.slice(-6):[]).concat(p.presence.say),L=last[p.peer]=(last[p.peer]||[]).filter(t=>Date.now()-t<10000);
  for(const s of S)if(s&&s.id&&!seen.has(s.id)&&Math.abs(Date.now()-(s.t||0))<KEEP&&L.length<8&&show(s))L.push(Date.now())}}
 /* ---- the developer side (dev tab) ---- */
 const KT="fz_dvk",PRE=["هلا والله بالجميع","Admin abuse! الكل يجي الحين","تحديث جديد نزل، جرّبوه!","مين بطل الفزعة اليوم؟","الليلة كل الجولات نار"];
 let to="all",fxk=0,wired=0;
 const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
 const tok=()=>ls(KT)||"";
 async function keyFrom(pw){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("faz3ah-say|"+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
 async function remember(pw){try{ls(KT,await keyFrom(pw))}catch(e){}}
 const st=(t,k)=>{const e=$("#dvss");if(!e)return;e.textContent=t;e.dataset.k=k||""};
 function paint(){const el=$("#dvsay");if(!el)return;
  el.querySelectorAll("#dvsto button").forEach(b=>b.classList.toggle("on",b.dataset.v===to));
  el.querySelectorAll("#dvsfx button").forEach(b=>b.classList.toggle("on",+b.dataset.v===fxk));
  const m=$("#dvsm");$("#dvsc").textContent=[...m.value].length+"/"+MAX}
 function wire(){if(wired||!$("#dvsay"))return;wired=1;const m=$("#dvsm");
  $("#dvsq").innerHTML="";PRE.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="chip";b.dir="auto";b.textContent=t;b.onclick=()=>{m.value=t;paint();m.focus();Snd.pop()};$("#dvsq").appendChild(b)});
  m.addEventListener("input",paint);m.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();send()}});
  $("#dvsto").querySelectorAll("button").forEach(b=>b.onclick=()=>{to=b.dataset.v;Snd.pop();paint()});
  $("#dvsfx").querySelectorAll("button").forEach(b=>b.onclick=()=>{fxk=+b.dataset.v;Snd.pop();paint()});
  $("#dvsgo").onclick=send;}
 /* the one password: if this device has no sending key yet, the normal developer lock opens and remembers it */
 function gate(){const g=$("#dvgate");$("#dvpw").value="";$("#dvmsg").textContent="";try{g.showModal()}catch(e){g.setAttribute("open","")}setTimeout(()=>$("#dvpw").focus(),60)}
 /* every press sends at once: nothing is locked while the one before is on its way */
 let clr=0,says=[],sent=0;
 async function send(){const m=$("#dvsm"),txt=m.value.replace(/\s+/g," ").trim().slice(0,MAX);if(!txt){m.focus();Snd.snap();return}
  if(!(typeof Dev!=="undefined"&&Dev.on()))return;
  if(to==="all"&&!tok()){gate();return}
  const s={id:rid(),m:txt,n:(Prof.d&&Prof.d.n)||"Dev",fx:fxk,t:Date.now()},b=$("#dvsgo"),no=++sent,ok=(t,k)=>{if(no===sent)st(t,k)};
  show(s);m.value="";paint();b.classList.remove("go");void b.offsetWidth;b.classList.add("go");   // the developer sees it at once
  const inRoom=!!(N.room&&N.code&&!N.tv);
  if(inRoom){says=says.filter(x=>Date.now()-x.t<30000).concat(s).slice(-6);try{N.room.presence({say:s,says})}catch(e){}clearTimeout(clr);clr=setTimeout(()=>{says=[];try{N.room&&N.room.presence({say:null,says:null})}catch(e){}},30000)}
  if(to==="room"){ok(inRoom?"وصل لحفلتك ("+(peers().length-1)+") ✓":"مو داخل حفلة: شفته أنت بس",inRoom?"ok":"bad");return}
  ok("يرسل…","");const t0=performance.now(),back=()=>{if(!m.value){m.value=txt;paint()}};
  try{const r=await fetch(SAYU,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({k:tok(),m:txt,n:s.n,fx:s.fx,id:s.id})}),j=await r.json().catch(()=>null);
   if(r.ok&&j&&j.ok)ok("وصل لـ "+j.sent+" جهاز ✓ · "+Math.round(performance.now()-t0)+"ms","ok");
   else{back();if(r.status===401){try{localStorage.removeItem(KT)}catch(e){}st("المفتاح ما مشى، ادخل بكلمة السر مرة وحدة","bad");gate()}
   else if(r.status===429)st("على هونك! استنّ ثواني وأرسل","bad");
   else if(r.status===503)st("يحتاج نشر الووركر الجديد (deploy-worker)","bad");
   else st("ما وصل ("+r.status+")","bad")}}
  catch(e){back();st("تعذّر الوصول للخادم","bad")}}
 function render(){wire();paint()}
 return{show,peek,render,remember,get up(){return!!up}}})();
