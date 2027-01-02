"use strict";
/* ===== New Year's Eve =====
   On 31 December the start screen counts down to midnight; the last ten seconds are counted out loud on every screen, then the year is changed with fireworks, and 1 January says
   happy new year. By the clock of the device. Nothing here ever takes a tap or stops a round: over a film or while somebody writes it is a small line at the top.
   NY.test(s) plays it as if midnight were s seconds away (the developer's menu). */
const NY=(()=>{
 let off=0,tm=0,chip=null,o=null,end=0,said=-1,fire=0;
 const now=()=>new Date(Date.now()+off),eve=d=>d.getMonth()===11&&d.getDate()===31,day=d=>d.getMonth()===0&&d.getDate()===1,p2=n=>String(n).padStart(2,"0"),mid=d=>new Date(d.getFullYear()+1,0,1).getTime(),busy=()=>["2","3","4"].includes(document.body.dataset.scr)&&!document.body.classList.contains("intab");
 const mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
 function face(){if(o)return o;o=mk("div");o.id="nyo";o.hidden=true;o.setAttribute("aria-live","polite");o.appendChild(mk("b"));o.appendChild(mk("span"));document.body.appendChild(o);return o}
 function say(big,line,cls){const f=face(),b=f.firstChild;f.className=(cls||"")+(busy()?" ny-sm":"");f.hidden=false;b.textContent=big;f.lastChild.textContent=line||"";f.lastChild.style.display=line?"":"none";b.classList.remove("go");void b.offsetWidth;b.classList.add("go")}
 function party(y){say(String(y),"سنة سعيدة!","ny-big");end=Date.now()+9500;if(typeof SKY!=="undefined"){SKY.works(26);let n=0;clearInterval(fire);fire=setInterval(()=>{if(++n>3)return clearInterval(fire);SKY.works(14)},2300)}if(!busy()&&typeof confetti==="function"){confetti(true);setTimeout(()=>{if(!document.querySelector("#s5.on"))confetti(false)},8500)}try{Snd.win()}catch(e){}}
 function tick(){clearTimeout(tm);const d=now(),left=eve(d)?Math.ceil((mid(d)-d.getTime())/1000):-1,s1=document.querySelector("#s1");
  if(end&&Date.now()>end){end=0;if(o)o.hidden=true}
  if(left>0&&left<=10&&left!==said){said=left;say(String(left),left===10?"باقي عشر ثواني على السنة الجديدة":"");try{Snd.pop()}catch(e){}}
  if(day(d)&&said>0&&said<4){said=-1;party(d.getFullYear())}else if(!eve(d))said=-1;else if(left>10&&said>0){said=-1;if(o)o.hidden=true}
  if((eve(d)||day(d))&&s1){if(!chip){chip=mk("button","nychip");chip.type="button";chip.id="nychip";chip.appendChild(mk("span"));chip.appendChild(mk("b"));chip.onclick=()=>{try{Snd.pop()}catch(e){}if(typeof SKY!=="undefined")SKY.works(9)};const at=document.querySelector("#host");at.parentNode.insertBefore(chip,at)}
   const h=eve(d),L=h?"باقي على السنة الجديدة":"سنة سعيدة!",v=h?p2(left/3600|0)+":"+p2((left/60|0)%60)+":"+p2(left%60):String(d.getFullYear());if(chip.dataset.l!==L){chip.dataset.l=L;chip.firstChild.textContent=L}if(chip.lastChild.textContent!==v)chip.lastChild.textContent=v}
  else if(chip){chip.remove();chip=null}
  // awake every second only on the feast; else it looks again when the day may have turned
  const near=eve(d)||day(d)||end,nx=mid(d)-864e5-d.getTime();tm=setTimeout(tick,document.hidden?5000:near?1000-d.getMilliseconds()+4:Math.min(6e5,Math.max(1000,nx)))}
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});setTimeout(tick,900);
 const test=s=>{const d=new Date();off=mid(d)-(s===undefined?13:s)*1000-d.getTime();said=-1;end=0;tick()},/* (d: and it is that day now, for the tests: they must pass on the feast too) */stop=d=>{off=d?new Date(d).getTime()-Date.now():0;said=-1;end=0;if(o)o.hidden=true;tick()};
 return{test,stop,tick,get on(){return!!chip}}})();
