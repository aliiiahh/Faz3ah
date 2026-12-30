"use strict";
/* ===== WHAT PEOPLE SAY =====
   Nobody in the game says the same thing twice while there is something new to say. A place (LINES.pick("crowd.saved")) has 80 lines or more
   (scripts/lines/*.txt → lines-ar.js, lines-en.js). Out of those that fit, the one seen the fewest times in this party is said, so what was never seen comes first;
   then a line about this very deed before a general one; then the one that was seen the longest ago. What is still equal is put in an order that
   belongs to the party's code, so every phone in the party hears the same words. What was seen is kept per party on the device. */
const LINES=(()=>{
const KEY="fz_ln",P=new Map(),EN=new Map(),memo=new Map();let ready=false,job=null,H=null;
// said when the lines have not arrived (no network in the middle of the first round): never an empty bubble
const FB={"help.brought":"جبته لكم!","crowd.saved":"كفو والله!","crowd.absurd_win":"تمشّي الحال!","crowd.chaotic_fail":"خربتها!","crowd.backfire":"ارتدّت عليك!","crowd.oh":"يا ساتر!","crowd.gag":"هههههه!","crowd.yes":"الله يسعدك!","crowd.no":"وش تسوي؟!","crowd.wait":"وينه؟!","crowd.go":"يلا يلا!","crowd.down":"نزلوني!","hero.gag":"هااه؟!","hero.good":"كشخة!","hero.bad":"وش سويت؟!","hero.call":"ألو؟ تعال بسرعة!","hero.read":"مكتوب هنا…","hero.say":"عندي فكرة!","hero.bye":"دقيقة وأرجع!","hero.back":"رجعت لكم!","hero.grr":"والله ما يصير!","hero.sell":"من يشتري؟ لقطة!","hero.sorry":"آسف!","help.bye":"مع السلامة!","mum.lost":"وين ولدي؟!","mum.found":"حبيبي يا ماما!","kid.see":"وش ذاك؟!","kid.yay":"يااااي!","kid.mama":"ماماااا!"};
const hash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);x^=x>>>13;x=Math.imul(x,0x5bd1e995);return(x^x>>>15)>>>0},key=s=>hash(s).toString(36);
const put=o=>{for(const k in o){const [pl,sub]=k.split("@"),S=sub?new Set(sub.split(" ")):null;if(!P.has(pl))P.set(pl,[]);o[k].split("|").forEach(t=>P.get(pl).push({t,S,k:key(t)}));AR[k]=o[k].split("|")}},AR={};
const eng=o=>{for(const k in o)o[k].split("|").forEach((t,i)=>AR[k]&&EN.set(AR[k][i],t))};
/* the two files come after the first screen, one after the other; if one is lost it is asked for again next time */
const file=f=>new Promise(res=>{const s=document.createElement("script");s.src=f+"?v="+VERSION;s.onload=()=>res(true);s.onerror=()=>{s.remove();res(false)};document.head.appendChild(s)});
function load(){if(ready)return Promise.resolve(true);if(job)return job;return job=(P.size?Promise.resolve(true):file("lines-ar.js")).then(a=>a&&(!I18N.en()||EN.size)?a:a&&file("lines-en.js")).then(a=>{job=null;return ready=!!a})}
/* the memory: party → {t: when it was last used, n: how many lines so far, v: line → [times seen, the last time]} */
const party=()=>{let c="";try{c=N.code||""}catch(e){}return c||"solo"};
function store(){if(!H){try{H=JSON.parse(localStorage.getItem(KEY)||"")}catch(e){}if(!H||typeof H!=="object"||Array.isArray(H))H={}}return H}
const hist=id=>{const h=store()[id];return h&&h.v&&typeof h.v==="object"?h:null};
function seen(id,L){if(!L.length)return;const S=store(),h=hist(id)||(S[id]={n:0,v:{}});h.t=Date.now();L.forEach(t=>{const k=key(t),o=h.v[k];h.n=(h.n|0)+1;h.v[k]=[(o?o[0]|0:0)+1,h.n]});
 Object.keys(S).filter(k=>k!=="solo"&&k!==id).sort((a,b)=>(S[b].t|0)-(S[a].t|0)||0).slice(2).forEach(k=>delete S[k]);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* the choice itself. pl: a place or several; sub: the deed or the joke; h: what this party has seen; used: said in this film already; id: gives the order of equals */
function choose(pl,sub,h,used,id){let best=null,bk=null;for(const p of[].concat(pl))for(const l of P.get(p)||[]){if(l.S&&!(sub&&l.S.has(sub)))continue;const o=h&&h.v[l.k],k=[(o?o[0]:0)+(used&&used.has(l.t)?1e6:0),l.S?0:1,o?o[1]:0,0];
  let c=0;if(bk)for(let i=0;i<3&&!c;i++)c=k[i]-bk[i];if(bk&&c>0)continue;k[3]=hash(id+"|"+l.t);if(!bk||c<0||k[3]<bk[3]){best=l;bk=k}}return best?best.t:""}
const fb=pl=>{for(const p of[].concat(pl))if(FB[p])return FB[p];return""};
/* one line right now, seen at once */
function pick(pl,sub){const id=party(),t=choose(pl,sub,hist(id),null,id);if(t)seen(id,[t]);return t||fb(pl)}
/* the lines of one film. fid: which film (the same film shown again says the same words); without one nothing is remembered and seed gives the order */
function reel(fid,seed){const id=party(),M=fid&&(memo.get(id+fid)||(memo.size>24&&memo.delete(memo.keys().next().value),memo.set(id+fid,{q:new Map(),used:new Set(),done:0}),memo.get(id+fid)))||{q:new Map(),used:new Set()},n={};
 return{say(pl,sub){const k=pl+"@"+(sub||""),i=n[k]=(n[k]|0)+1,a=k+i;if(M.q.has(a))return M.q.get(a);const t=choose(pl,sub,fid?hist(id):null,M.used,fid?id:"s"+(seed|0));if(!t)return fb(pl);M.used.add(t);M.q.set(a,t);return t},
  /* the film is made: what is really said in it counts as seen, once */
  end(said){if(!fid||M.done)return;const L=[...new Set(said)].filter(t=>M.used.has(t));if(L.length){M.done=1;seen(id,L)}}}}
return{put,eng,load,pick,reel,seen,choose,tr:t=>EN.get(t),get ready(){return ready},places:()=>[...P.keys()],all:p=>P.get(p)||[],hist:()=>hist(party()),forget(){H=null;memo.clear()}}})();
