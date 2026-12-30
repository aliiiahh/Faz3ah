"use strict";
/* ===== the world behind the screens =====
   A night in old Najd, in pixels (the pictures are painted by js/08c-night.js): cliffs, a mud-brick town by the water, a camp fire, a caravan, the weather of the season,
   lanterns in Ramadan, the towers of Riyadh with drones and fireworks on New Year's Eve. The moon is the moon of that very night.
   All of it is ONE small canvas, a pixel of it for every square seen on the screen (about 180 x 340 on a phone), drawn some twenty times a second. It used to be a pile of
   big moving layers: a phone with a sharp screen needed 200 MB for them, ran out, and dropped pieces of the page (half a button, a whole card). Do not add layers here.
   It is painted in a worker (js/08e-skypaint.js), so neither ever makes the other wait. It stands still while a 3D film plays, on a hidden page, and for whoever asked for less motion.
   SKY.style(key) shows a look (the developer's menu), SKY.auto() is what tonight would be. SKY.mood("calm" | "hot" | "win" | "lose") changes its light.
   SKY.works() lets off fireworks. SKY.wipe() is the pixel curtain between the big screens. */
const SKY=(()=>{
 const RMQ=matchMedia("(prefers-reduced-motion: reduce)"),{LOOK,auto,phase}=NIGHT;
 let box=null,cv=null,P=null,mood="calm",cur="",want="",W=0,Hh=0,K=2,on=false,runs=null;
 const paused=()=>{const d=document.body.dataset.scr;return document.hidden||(d==="2"||d==="4")&&!document.body.classList.contains("intab")&&!document.body.classList.contains("skyonly")};
 /* a canvas that a worker of its own paints (js/w-*.js). make(c): the same painter on the page, for a browser that has no such thing (or whose worker does not answer) */
 const OFF=typeof Worker==="function"&&!!HTMLCanvasElement.prototype.transferControlToOffscreen&&typeof OffscreenCanvas==="function"&&/^https?:/.test(location.protocol)&&!/[?&]noworker/.test(location.search);
 function far(file,c,fresh,make,hear){let Q=[],w=null,here=null,up=false;const home=()=>{if(here||up)return;try{w&&w.terminate()}catch(e){}w=null;here=make(fresh());const q=Q;Q=null;q.forEach(m=>here(m))};
  if(OFF)try{w=new Worker(file+"?v="+VERSION);const o=c.transferControlToOffscreen();w.onmessage=e=>{if(e.data.t==="up"){up=true;const q=Q;Q=null;q.forEach(m=>w.postMessage(m))}else hear(e.data)};w.onerror=home;w.postMessage({t:"canvas",c:o},[o]);setTimeout(home,6000)}catch(e){home()}else{here=make(c);Q=null}
  return m=>{if(Q)Q.push(m);else if(here)here(m);else w.postMessage(m)}}
 const LK=new Map();let job=0,fw=0;
 const heard=m=>{if(m.t==="look"){const f=LK.get(m.id);LK.delete(m.id);if(f)f()}};
 const local=c=>{const S=SkyPaint(c);return m=>{if(m.t==="look"){S.look(m.k,m.w,m.h,m.ph);heard(m)}else if(m.t==="run")S.run(m.on,m.calm);else if(m.t==="mood")S.mood(m.m);else if(m.t==="works")S.works(m.n);else if(m.t==="still")S.still(m.at)}};
 // starts or stops the brush when something may have changed that (a new screen, the page is back)
 const wake=()=>{if(!P)return;const r=!paused(),k=r+"|"+RMQ.matches;if(k!==runs){runs=k;P({t:"run",on:r,calm:RMQ.matches})}};
 /* the size: whole pixels of the screen for every square, and as high as the window can get (a phone hides its address bar: nothing is painted again for that) */
 function size(){const r=devicePixelRatio||1,iw=innerWidth,b=iw>=1500?4:iw>=900?3:innerHeight<560?1.6:2;K=Math.max(1,Math.round(b*r))/r;const w=Math.ceil(iw/K),px=box.clientHeight||innerHeight,h=Math.max(190,Math.ceil(px/K));if(w===W&&h===Hh)return false;W=w;Hh=h;cv.style.width=W*K+"px";cv.style.height=Hh*K+"px";return true}
 function build(){if(box||!document.body)return;box=document.createElement("div");box.id="sky";box.setAttribute("aria-hidden","true");cv=document.createElement("canvas");box.appendChild(cv);document.body.insertBefore(box,document.body.firstChild);P=far("js/w-sky.js",cv,()=>{const n=document.createElement("canvas");n.style.cssText=cv.style.cssText;cv.replaceWith(n);return cv=n},local,heard);size();
  paint(want||auto());document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(!want)paint(auto());wake()});let q=0;addEventListener("resize",()=>{clearTimeout(q);q=setTimeout(()=>{if(size()){const k=cur;cur="";paint(k)}},180)});RMQ.addEventListener&&RMQ.addEventListener("change",wake);
  new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:["data-scr","class"]})}
 /* shows one look; the change is a short fade */
 function paint(k){if(!LOOK[k])k=auto();if(k===cur||!box)return Promise.resolve();cur=k;const id=++job;return new Promise(done=>{const go=()=>{if(id!==job)return done();LK.set(id,()=>{if(id===job){box.dataset.s=k;box.classList.add("on");clearInterval(fw);if(LOOK[k].fire)fw=setInterval(()=>{if(document.body.classList.contains("home")||document.body.classList.contains("skyonly"))works(1)},k==="newyear"?3600:6500);runs=null;wake()}done()});P({t:"look",id,k,w:W,h:Hh,ph:want?(LOOK[k].fan?.1:.36):phase()})};
   if(!RMQ.matches&&box.classList.contains("on")){box.classList.remove("on");setTimeout(go,260)}else go()})}
 // the developer's menu may ask for any of them; nothing asked: tonight's own
 const style=k=>{want=LOOK[k]?k:"";if(box)return paint(want||auto());return Promise.resolve()};
 /* a small picture of a look, for the developer's menu */
 const TH={};let TP=null;function thumb(k){if(TH[k])return TH[k];if(!LOOK[k])return"";TP=TP||SkyPaint(document.createElement("canvas"));const c=TP.thumb(k);return TH[k]=c?c.toDataURL():""}
 /* the light of the night */
 function set(m){m=m||"calm";if(m===mood)return;mood=m;if(box)box.dataset.m=m;if(P)P({t:"mood",m});if(m==="win")works()}
 /* lets off fireworks: a few now and then (soft), a handful for a rescue, or as many as asked */
 function works(n){if(RMQ.matches||!P||document.hidden||paused())return;P({t:"works",n})}
 /* the pixel curtain (js/w-curtain.js): the screen he is on stays drawn behind the squares until they have covered it. mid: called once, when everything is covered (the
    screens change there). hold(p): what the new screen still waits for; it is not uncovered before (nor kept covered for more than nine seconds). It never takes a tap */
 let C=null,wc=null,wid=0,wmid=null,wup=0;const holds=new Set();
 const free=()=>{const i=wid;say("");requestAnimationFrame(()=>requestAnimationFrame(()=>{if(i===wid&&!holds.size)C({t:"out",id:i})}))};
 let wt=null,wtm=0;const say=t=>{clearTimeout(wtm);if(!t){if(wt)wt.classList.remove("on");return}wtm=setTimeout(()=>{if(!wup||!holds.size)return;if(!wt){wt=document.createElement("div");wt.id="wipet";wt.setAttribute("aria-hidden","true");document.body.appendChild(wt)}wt.textContent=t;wt.classList.add("on")},700)};
 const hold=(p,t)=>{if(!wup)return p;const k={};say(t);holds.add(k);const f=()=>{if(holds.delete(k)&&!holds.size&&wup===2)free()};Promise.resolve(p).then(f,f);setTimeout(f,9000);return p};
 const full=i=>{if(i!==wid||wup!==1)return;wup=2;document.body.classList.add("covered");const f=wmid;wmid=null;if(f)f();if(!holds.size)free()},gone=i=>{if(i!==wid)return;wup=0;holds.clear();say("");document.body.classList.remove("covered");wc.style.display="none"};
 const hear=m=>{if(m.t==="full")full(m.id);else if(m.t==="gone")gone(m.id)};
 function ring(){if(C)return;const mk=()=>{const c=document.createElement("canvas");c.id="wipe";c.setAttribute("aria-hidden","true");return c};wc=mk();document.body.appendChild(wc);C=far("js/w-curtain.js",wc,()=>{const n=mk();n.style.cssText=wc.style.cssText;wc.replaceWith(n);return wc=n},c=>{const Q=Curtain(c,hear);return m=>Q[m.t]&&Q[m.t](m)},hear)}
 function wipe(dir,mid,o){o=o||{};if(wmid&&wup===1&&!document.hidden){const f=wmid,m0=mid;wmid=null;mid=()=>{f();if(m0)m0()}}else if(wmid){const f=wmid;wmid=null;f()}if(RMQ.matches||document.hidden||!document.body)return false;ring();let dv=null;try{dv=Dev.wipe()}catch(e){}
  const vw=innerWidth,vh=innerHeight,q=Math.min(window.devicePixelRatio||1,2,Math.sqrt(16e5/(vw*vh))),s=Math.max(8,Math.round(Math.max(22,Math.min(vw,vh)/17)*q)),w=Math.ceil(vw*q/s),h=Math.ceil(vh*q/s),id=++wid,k=o.speed||dv&&dv.speed||1;wmid=mid||null;wup=1;holds.clear();document.body.classList.remove("covered");
  wc.style.width=w*s/q+"px";wc.style.height=h*s/q+"px";wc.style.display="block";C({t:"in",id,w,h,s,seed:1+(Math.random()*1e6|0),way:Curtain.WAYS.includes(o.way)?o.way:dv&&Curtain.WAYS.includes(dv.way)?dv.way:"sweep",d:dir||1,k});
  // (if nobody answers, the game goes on without it)
  setTimeout(()=>{if(id===wid&&wup===1)full(id)},1500/k);setTimeout(()=>{if(id===wid&&wup)gone(id)},11500);return true}
 /* a tap on a big button throws off a few pixels */
 const SP=["#ffe14d","#fff6c9","#22e6ff","#ff2e93"];
 addEventListener("pointerdown",e=>{const b=e.target&&e.target.closest&&e.target.closest(".btn:not(.g):not(:disabled)");if(!b||RMQ.matches||!document.body.animate)return;const n=innerWidth<700?8:10;
  for(let i=0;i<n;i++){const p=document.createElement("i");p.className="spx";p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";p.style.background=SP[i%4];document.body.appendChild(p);const a=(i+Math.random()*.6)/n*Math.PI*2,r=26+Math.random()*34;
   const q=p.animate([{transform:"translate(-50%,-50%)",opacity:1},{transform:"translate("+(Math.cos(a)*r|0)+"px,"+(Math.sin(a)*r-10|0)+"px) scale(.5)",opacity:0}],{duration:420,easing:"steps(8,end)"});q.onfinish=q.oncancel=()=>p.remove()}},{passive:true});
 /* what he picks flies from the bag to the line where his plan is read */
 function fly(from,to){if(RMQ.matches||!from||!to||!document.body.animate)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width||b.top>innerHeight||b.bottom<0)return;const g=from.cloneNode(true);g.removeAttribute("id");g.className="flyx";g.setAttribute("aria-hidden","true");
  Object.assign(g.style,{left:a.left+"px",top:a.top+"px",width:a.width+"px",height:a.height+"px"});document.body.appendChild(g);const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,k=Math.max(.35,Math.min(1,b.width/a.width));
  const q=g.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.4+"px,"+(dy*.4-46)+"px) scale(1.18) rotate(-9deg)",opacity:1,offset:.42},{transform:"translate("+dx+"px,"+dy+"px) scale("+k+") rotate(0)",opacity:.15}],{duration:360,easing:"cubic-bezier(.35,.05,.4,1)"});q.onfinish=q.oncancel=()=>g.remove()}
 (window.requestIdleCallback||(f=>setTimeout(f,300)))(()=>{build();ring()},{timeout:900});
 return{mood:set,wipe,hold,get covered(){return wup===2},get wiping(){return wup},WAYS:Curtain.WAYS,fly,build,style,auto,phase,works,thumb,nyear:d=>{d=d||new Date();return d.getFullYear()+(d.getMonth()===11?1:0)},LOOKS:()=>Object.keys(LOOK).map(k=>[k,LOOK[k].n]),get look(){return cur},get now(){return mood},get size(){return[W,Hh,K]},get busy(){return!!P&&!paused()},still:t=>{if(P)P({t:"still",at:t})}}})();
SKY.mood("calm");
try{if(Dev.sky())SKY.style(Dev.sky())}catch(e){}
