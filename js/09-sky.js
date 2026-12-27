"use strict";
/* ===== the world behind the screens =====
   A night in the desert outside the city, in pixels: lit towers far away, dunes with palms and a tent, a caravan that walks by, a shooting star now and then.
   Every layer is painted ONCE on a small canvas and becomes a picture; from then on only the graphics chip moves it (transform and opacity), so it costs the game
   nothing. It stands still while a 3D film plays, on a hidden page, and for whoever asked for less motion.
   SKY.mood("calm" | "hot" | "win" | "lose") changes its light: time running out, a rescue, a disaster. SKY.wipe() is the pixel curtain between the big screens. */
const SKY=(()=>{
 const RMQ=matchMedia("(prefers-reduced-motion: reduce)"),rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const url=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");if(!x)return Promise.resolve("");f((q,a,b,d,e)=>{x.fillStyle=q;x.fillRect(a|0,b|0,Math.max(1,d|0),Math.max(1,e|0))},x);
  return new Promise(r=>{try{c.toBlob(b=>r(b?"url("+URL.createObjectURL(b)+")":""))}catch(e){r("")}})};
 /* one hill line that meets itself at the edges */
 const ridge=(w,b,A)=>x=>{let y=b;A.forEach(([k,a,p])=>y+=Math.sin(x/w*Math.PI*2*k+p)*a);return Math.round(y)};
 const TILE=360,H=64;
 const city=lit=>(px)=>{const R=rnd(77);let x=0;while(x<TILE){const w=7+R()*13|0,h=10+R()*20|0,k=R();if(!lit){px("#17152f",x,H-h,w,h);px("#201d3e",x,H-h,w,1);if(k<.3)px("#17152f",x+(w>>1),H-h-4,1,4)}
   for(let a=x+2;a<x+w-1;a+=2)for(let b=H-h+3;b<H-3;b+=3){const q=R();if(!lit&&q<.2)px(q<.1?"#8a6a35":"#5b5a86",a,b,1,1);if(lit&&q>.93)px("#ffd98a",a,b,1,1)}x+=w+(R()*5|0)}
  /* two towers everybody knows from far away: one with a hole at its top, one with a ball */
  if(!lit){for(let i=0;i<46;i++){const w=i<16?12:12-Math.round(Math.pow((i-16)/30,2)*2);px("#1d1a3a",96-(w>>1),H-i,w,1)}for(let i=0;i<9;i++)px("#0c0a1c",96-(i<5?i>>1:1),H-43+i,i<5?1+(i>>1)*2:3,1);px("#6f6aa8",90,H-46,2,1);px("#6f6aa8",100,H-46,2,1);
   for(let i=0;i<40;i++){const w=Math.max(1,Math.round(11*(1-i/42)));px("#1d1a3a",236-(w>>1),H-i,w,1)}px("#b98a3a",234,H-32,5,4);px("#ffd98a",235,H-31,1,1);px("#1d1a3a",236,H-46,1,8)}
  else{px("#ff5a5a",96,H-48,1,1);px("#ff5a5a",236,H-47,1,1)}};
 const palm=(px,x,y,h,c)=>{for(let i=0;i<h;i++)px(c,x+Math.round(Math.sin(i/h*1.4)*2),y-i,1,1);const X=x+2,Y=y-h;[[-1,-1],[-2,-1],[-3,0],[-4,1],[-4,2],[1,-1],[2,-1],[3,0],[4,1],[4,2],[0,-1],[0,-2],[-1,-2],[-2,-3],[1,-2],[2,-3],[-1,1],[1,1],[-2,2],[2,2]].forEach(q=>px(c,X+q[0],Y+q[1],1,1))};
 const dunes=(seed,base,A,c0,c1,deco)=>px=>{const r=ridge(TILE,base,A);for(let x=0;x<TILE;x++){const y=r(x),s=r(x+1)-y;px(c0,x,y,1,H-y);if(s>=0)px(c1,x,y,1,1);if(s>0)px(c1,x,y+1,1,1)}deco&&deco(px,r,rnd(seed))};
 const mid=(px,r)=>{[24,31,150,262,269,338].forEach((x,i)=>palm(px,x,r(x)+1,[13,9,12,14,10,11][i],"#0f0c1d"));
  const tx=196,ty=r(196)+2;for(let i=0;i<9;i++)px("#241a35",tx-i*1.4,ty-9+i,i*2.8+1,1);px("#3a2a4d",tx,ty-9,1,2);for(let i=0;i<6;i++)px("#ffb84d",tx-(i>>2),ty-6+i,1+(i>>2)*2,1)};
 const near=(px,r,R)=>{for(let i=0;i<34;i++){const x=R()*TILE|0,y=r(x);px("#1a1428",x,y+3+R()*10,2+R()*5,1)}[58,64,214,300].forEach((x,i)=>{const y=r(x);for(let q=0;q<4;q++)px("#07060d",x+q-2,y-1-(q%3),1,2)})};
 /* a camel in four steps, two of them make the caravan */
 const camel=(px,ox,f,c)=>{const L=[[0,0,1,1],[1,0,0,1],[1,1,0,0],[0,1,1,0]][f],y=f&1?1:0;px(c,ox+4,y+6,11,4);px(c,ox+7,y+3,5,3);px(c,ox+8,y+2,3,1);px(c,ox+15,y+4,2,4);px(c,ox+16,y+1,2,4);px(c,ox+17,y,4,2);px(c,ox+17,y-1,1,1);px(c,ox+3,y+7,1,4);
  [5,7,12,14].forEach((x,i)=>px(c,ox+x+(L[i]?1:0),y+10,1,6-y))};
 const rider=(px,ox,f)=>{const y=f&1;px("#d8d4ea",ox+8,y-2,3,4);px("#c33b3b",ox+8,y-4,3,2);px("#15111f",ox+8,y-3,3,1)};
 const cara=px=>{for(let f=0;f<4;f++){const o=f*92,q=(c,x,y,w,h)=>px(c,x,y+6,w,h);camel(q,o+62,f,"#0c0a16");rider(q,o+62,f);camel(q,o+34,(f+1)%4,"#0c0a16");px("#5a2f3a",o+40,8+((f+1)&1),7,3);camel(q,o+6,(f+2)%4,"#0c0a16");px("#0c0a16",o+27,13,8,1);px("#0c0a16",o+55,13,8,1)}};
 const moon=px=>{for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=84&&(x-5)*(x-5)+(y+3)*(y+3)>62)px((x+y)%5?"#ffeec2":"#e9d49c",x+10,y+10,1,1)};
 const fire=px=>{for(let f=0;f<3;f++){const o=f*7;px("#3a2417",o+1,7,5,1);px("#ff7a2a",o+2,4-(f===1),3,3+(f===1));px("#ffd34d",o+3,5-(f===2),1,2+(f===2));px("#ff7a2a",o+(f===2?2:4),2+f%2,1,1)}};
 let box=null,mood="";
 const div=(c,p)=>{const d=document.createElement("div");d.className=c;(p||box).appendChild(d);return d};
 function build(){if(box||!document.body)return;box=document.createElement("div");box.id="sky";box.setAttribute("aria-hidden","true");
  ["sk-g","sk-g hot","sk-g win","sk-g lose"].forEach(c=>div(c));const mn=div("sk-moon"),st=div("sk-star"),F=div("sk-l far"),F2=div("sk-l far lit"),M=div("sk-l mid"),cw=div("sk-cw"),cr=div("sk-cara",cw),N1=div("sk-l near");div("sk-fw");
  document.body.insertBefore(box,document.body.firstChild);void st;
  Promise.all([url(TILE,H,city(0)),url(TILE,H,city(1)),url(TILE,H,dunes(5,40,[[1,5,.4],[3,4,1.9],[5,1.5,.2]],"#141026","#2a2144",mid)),url(TILE,H,dunes(9,47,[[2,4,2.6],[3,2.5,.3],[7,.8,1]],"#0c0a16","#221a35",near)),url(368,24,cara),url(21,21,moon)])
   .then(([a,b,c,d,e,f])=>{F.style.backgroundImage=a;F2.style.backgroundImage=b;M.style.backgroundImage=c;N1.style.backgroundImage=d;cr.style.backgroundImage=e;mn.style.backgroundImage=f;box.classList.add("on")}).catch(()=>{});
  document.addEventListener("visibilitychange",()=>box.classList.toggle("nap",document.hidden))}
 /* the light of the night */
 function set(m){m=m||"calm";if(m===mood)return;mood=m;if(box)box.dataset.m=m;if(m==="win")works()}
 /* fireworks over the dunes: a handful of pixels each, gone when they have fallen */
 function works(){if(RMQ.matches||!box||document.hidden)return;const w=box.querySelector(".sk-fw");if(!w||!w.animate)return;const C=["#ffe14d","#22e6ff","#ff2e93","#7cff6b","#ffffff"];
  for(let k=0;k<5;k++)setTimeout(()=>{if(mood!=="win"||!box)return;const x=8+Math.random()*84,y=6+Math.random()*34,c=C[k%5],b=div("sk-b",w);b.style.left=x+"%";b.style.top=y+"%";b.style.color=c;let n=0;
   for(let i=0;i<16;i++){const p=div("",b),a=i/16*Math.PI*2,r=(i%2?46:78)+Math.random()*14;n++;p.animate([{transform:"translate(0,0) scale(1.6)",opacity:1},{transform:"translate("+(Math.cos(a)*r|0)+"px,"+(Math.sin(a)*r|0)+"px)",opacity:1,offset:.55,easing:"ease-in"},{transform:"translate("+(Math.cos(a)*r*1.1|0)+"px,"+(Math.sin(a)*r+34|0)+"px)",opacity:0}],{duration:1150,easing:"cubic-bezier(.1,.8,.3,1)",fill:"both"}).onfinish=()=>{if(!--n)b.remove()}}},k*330)}
 /* the pixel curtain: squares close over the old screen from one corner, and open on the new one. It never takes a tap, and the new screen is there from the first moment */
 let wq=0;
 function wipe(dir){if(RMQ.matches||document.hidden)return;let c=document.getElementById("wipe");if(!c){c=document.createElement("canvas");c.id="wipe";c.setAttribute("aria-hidden","true");document.body.appendChild(c)}
  const s=Math.max(26,Math.round(Math.min(innerWidth,innerHeight)/13)),W=Math.ceil(innerWidth/s),Hh=Math.ceil(innerHeight/s),g=c.getContext("2d");if(!g)return;c.width=W;c.height=Hh;c.style.width=W*s+"px";c.style.height=Hh*s+"px";c.style.display="block";
  const R=rnd(1+Math.random()*1e6|0),D=[];for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)D.push(((dir<0?W-1-x:x)/W*.62+y/Hh*.38)*.74+R()*.26);const HUE=["#ffe14d","#22e6ff","#ff2e93"],id=++wq,t0=performance.now(),IN=150,OUT=270;
  const step=t=>{if(id!==wq)return;const u=t-t0;g.clearRect(0,0,W,Hh);if(u>=IN+OUT){c.style.display="none";return}
   const a=Math.min(1,u/IN)*1.12,b=Math.max(0,(u-IN)/OUT)*1.14;for(let i=0;i<D.length;i++){const d=D[i];if(d>a||d<b)continue;const e=b?d-b:a-d;g.fillStyle=e<.055?HUE[(i*7+(i/W|0))%3]:"#0b0a16";g.fillRect(i%W,i/W|0,1,1)}requestAnimationFrame(step)};
  step(t0)}
 /* a tap on a big button throws off a few pixels */
 const SP=["#ffe14d","#fff6c9","#22e6ff","#ff2e93"];
 addEventListener("pointerdown",e=>{const b=e.target&&e.target.closest&&e.target.closest(".btn:not(.g):not(:disabled)");if(!b||RMQ.matches||!document.body.animate)return;const n=innerWidth<700?8:10;
  for(let i=0;i<n;i++){const p=document.createElement("i");p.className="spx";p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";p.style.background=SP[i%4];document.body.appendChild(p);const a=(i+Math.random()*.6)/n*Math.PI*2,r=26+Math.random()*34;
   const q=p.animate([{transform:"translate(-50%,-50%)",opacity:1},{transform:"translate("+(Math.cos(a)*r|0)+"px,"+(Math.sin(a)*r-10|0)+"px) scale(.5)",opacity:0}],{duration:420,easing:"steps(8,end)"});q.onfinish=q.oncancel=()=>p.remove()}},{passive:true});
 /* what he picks flies from the bag to the line where his plan is read */
 function fly(from,to){if(RMQ.matches||!from||!to||!document.body.animate)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width||b.top>innerHeight||b.bottom<0)return;const g=from.cloneNode(true);g.removeAttribute("id");g.className="flyx";g.setAttribute("aria-hidden","true");
  Object.assign(g.style,{left:a.left+"px",top:a.top+"px",width:a.width+"px",height:a.height+"px"});document.body.appendChild(g);const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,k=Math.max(.35,Math.min(1,b.width/a.width));
  const q=g.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.4+"px,"+(dy*.4-46)+"px) scale(1.18) rotate(-9deg)",opacity:1,offset:.42},{transform:"translate("+dx+"px,"+dy+"px) scale("+k+") rotate(0)",opacity:.15}],{duration:360,easing:"cubic-bezier(.35,.05,.4,1)"});q.onfinish=q.oncancel=()=>g.remove()}
 (window.requestIdleCallback||(f=>setTimeout(f,300)))(build,{timeout:1500});
 return{mood:set,wipe,fly,build,get now(){return mood}}})();
SKY.mood("calm");
