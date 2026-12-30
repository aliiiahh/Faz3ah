"use strict";
/* ===== a fix that failed is not the end of it =====
   RSC, «الفزعة الأخيرة»: once a round, when a fix fails, four things lie on the table for ten seconds. In a party the first friend to grab one is off to save him, and his film is
   played at once (two points if it works); alone, it is his own last chance (the heart stays, and a point).
   BET, «توقّع»: while a friend's film plays, everybody else says whether it will work. Right more often than wrong: a point at the end of the round.
   The host owns the state (g.ri: the four things, g.rq:{p,i,w}: who took what and whether it is right, g.rz: the film now playing is the rescue). */
const RSC={S:10,tm:0,iv:0,
 good:o=>o==="saved"||o==="absurd_win",
 /* is there one after this film? (host and guests come to the same answer) */
 can(g){if(!g||g.ph!=="play"||g.rz||g.rq||g.daily||g.tw==="chaos"||window.FZ_NOTW||typeof AI==="undefined"||!N.room)return false;const ps=peers(),p=ps.find(x=>x.peer===(g.o||[])[g.k||0]);if(!p||!p.presence.s||!g.solo&&ps.length<2)return false;
  try{return!this.good(planFor(g,p).outcome)}catch(e){return false}},
 /* one thing that would do it, one that makes it worse, and two that have nothing to do with it */
 things(sc,had){const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},ok=id=>getItem(id)&&!had.includes(id),good=mix((sc.good||[]).filter(ok))[0]||mix(D.it.filter(x=>ok(x.id)&&fits(sc,x.id)))[0]?.id;if(!good)return null;
  const L=[good],bad=mix((sc.bad||[]).filter(id=>ok(id)&&!fits(sc,id)))[0];if(bad)L.push(bad);for(const x of mix(D.it)){if(L.length>3)break;if(!x.tmp&&ok(x.id)&&!L.includes(x.id)&&!fits(sc,x.id))L.push(x.id)}return L.length===4?mix(L):null},
 open(g){const sc=D.sc[matSc(g)],p=peers().find(x=>x.peer===g.o[g.k||0]),ri=this.things(sc,(p.presence.s.i||[]));if(!ri)return false;setG({ph:"resc",ri,rz:0});clearTimeout(this.tm);const r=g.r;
  this.tm=setTimeout(()=>{const q=N.gl;if(q&&q.ph==="resc"&&q.r===r){N.gl.rq={p:"",i:"",w:0};next()}},(this.S+2.2)*1000);return true},
 plan(g){const k=g.r+"|"+g.rq.p+"|"+g.rq.i;if(this.pk!==k){this.pk=k;this.pl=AI.validate(AI.gen(D.sc[matSc(g)],[getItem(g.rq.i)],"",g.rq.w?"saved":"chaotic_fail"))}return this.pl},
 /* the rescuer as if the thing he took were his plan */
 who(g,ps){const p=ps.find(x=>x.peer===g.rq.p);return p?Object.assign({},p,{presence:Object.assign({},p.presence,{s:{r:g.r,i:[g.rq.i],t:""}})}):null},
 end(){clearInterval(this.iv);this.iv=0},
 show(g,ps){show(9);this.end();const own=g.o[g.k||0],him=ps.find(x=>x.peer===own),mine=!!(him&&him.isMe),can=!N.tv&&(g.solo||!mine),nm=him?him.presence.n:"";ahead(300);if(typeof SKY!=="undefined")SKY.mood("hot");
  $("#rzp").textContent=D.sc[G.sc].t;const s=$("#rzs");s.textContent="";if(g.solo)s.textContent="غرض واحد وعشر ثواني، ويرجع لك قلبك!";else if(mine)s.textContent="خربت معك… ادع إن أحد يفزع لك!";else{s.append("أسرع واحد ياخذ غرض صح يفزع لـ",el("b","",nm),"!");s.querySelector("b").setAttribute("data-notr","")}
  $("#rzw").textContent=can?"":"كلهم يطالعون الأغراض… مين أسرع؟";
  const box=$("#rzo");box.textContent="";(g.ri||[]).forEach((id,i)=>{const it=getItem(id);if(!it)return;const b=el("button","rzi");b.type="button";b.dataset.id=id;b.style.setProperty("--i",i);b.innerHTML=itemImg(it);b.appendChild(el("b","",it.n));b.disabled=!can;
   b.onclick=()=>{if(b.disabled||this.sent)return;this.sent=1;box.querySelectorAll("button").forEach(x=>{x.disabled=true;x.classList.toggle("pick",x===b)});Snd.win();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}$("#rzw").textContent="جاك الفزع!";N.room.presence({q:{r:g.r,i:id}})};box.appendChild(b)});
  this.sent=0;const bar=$("#rzb");try{bar.getAnimations().forEach(a=>a.cancel());bar.animate([{transform:"scaleX(1)"},{transform:"scaleX(0)"}],{duration:this.S*1000,delay:700,fill:"both"})}catch(e){}
  let left=this.S;this.iv=setInterval(()=>{const q=N.gl||N.lastG;if(!q||q.ph!=="resc"||--left<0){this.end();return}if(left<=5&&!this.sent)Snd.beep(420+(5-left)*70,.07,"square",.05,60);if(left<=0){box.querySelectorAll("button").forEach(x=>x.disabled=true);if(!this.sent)$("#rzw").textContent="راح الوقت!"}},1000)},
 /* the host: whoever's choice comes first is the one */
 live(g,ps){if(!N.host||N.gl.ph!=="resc")return;const own=g.o[g.k||0],p=ps.find(x=>x.presence.q&&x.presence.q.r===g.r&&g.ri.includes(x.presence.q.i)&&(g.solo||x.peer!==own));if(!p)return;clearTimeout(this.tm);const i=p.presence.q.i;setG({ph:"play",rz:1,rq:{p:p.peer,i,w:fits(D.sc[matSc(g)],i)?1:0}})}};
const BET={tm:0,
 on:g=>!!(N.code&&!g.rz&&!window.FZ_NOBET),
 got:(p,g)=>{const b=p.presence.b;return b&&b.r===g.r&&b.m?b.m[g.k||0]:undefined},
 show(g,p){const box=$("#bet");clearInterval(this.tm);box.hidden=!this.on(g)||peers().length<2;box.className="bet";if(box.hidden)return;const can=!N.tv&&!p.isMe;box.innerHTML='<b class="bq"></b><span class="bb"></span>';box.querySelector(".bq").textContent=can?"تضبط معه ولا تخرب؟":p.isMe?"وش يتوقعون لك؟":"توقعات الجمهور";const bb=box.querySelector(".bb");
  [[1,"😎","تضبط"],[0,"💀","تخرب"]].forEach(([v,ic,t])=>{const b=el("button","bt v"+v);b.type="button";b.disabled=!can;b.innerHTML='<i aria-hidden="true">'+ic+'</i><span></span><em></em>';b.querySelector("span").textContent=t;
   b.onclick=()=>{if(b.disabled||box.classList.contains("shut"))return;const m=me(),o=m&&m.presence.b&&m.presence.b.r===g.r?m.presence.b.m:{};N.room.presence({b:{r:g.r,m:Object.assign({},o,{[g.k||0]:v})}});Snd.pop();BET.live(g,peers())};bb.appendChild(b)});
  // (once the verdict is in sight it is too late)
  this.tm=setInterval(()=>{const v=curV3,f=v&&v.film;if(!f||v.kind!=="fix"||!f.stamp)return;if(v.time()>=f.stamp.t-.25){clearInterval(this.tm);box.classList.add("shut");box.querySelectorAll("button").forEach(b=>b.disabled=true)}},150);this.live(g,peers())},
 live(g,ps){const box=$("#bet");if(!box||box.hidden)return;const own=g.o[g.k||0],n=[0,0];let mine;ps.forEach(p=>{if(p.peer===own)return;const v=this.got(p,g);if(v===0||v===1){n[v]++;if(p.isMe)mine=v}});const sg=n+"|"+mine;if(box.dataset.k===sg&&box.querySelector("em").textContent)return;box.dataset.k=sg;
  [1,0].forEach(v=>{const b=box.querySelector(".v"+v);if(!b)return;b.querySelector("em").textContent=n[v]||"0";b.classList.toggle("me",mine===v);b.style.setProperty("--p",(n[0]+n[1]?n[v]/(n[0]+n[1]):0).toFixed(2))})},
 reveal(g,win){const box=$("#bet");if(!box||box.hidden)return;clearInterval(this.tm);box.classList.add("shut","done");box.querySelectorAll("button").forEach(b=>b.disabled=true);const m=me(),v=m&&this.got(m,g),q=box.querySelector(".bq");box.querySelector(".v"+(win?1:0)).classList.add("right");if(v===0||v===1){const ok=v===(win?1:0);q.textContent=ok?"توقعك صح! 🎯":"خاب توقعك!";box.classList.add(ok?"hit":"miss")}},
 /* the host, at the end of the round: right more often than wrong */
 score(g,ps,oc){const L=[];ps.forEach(p=>{const b=p.presence.b;if(!b||b.r!==g.r||!b.m)return;let n=0;(g.o||[]).forEach((id,k)=>{const v=b.m[k];if(id===p.peer||v!==0&&v!==1||!oc[id])return;n+=v===(RSC.good(oc[id])?1:0)?1:-1});if(n>0)L.push(p.peer)});return L}};
