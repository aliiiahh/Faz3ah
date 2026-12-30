"use strict";
/* ===== the pixel curtain =====
   Squares of pixels swell over the screen he is on, which stays there behind them until not a gap is left; then the screens change, and the squares shrink away off the new one.
   All of it is drawn here, in a worker of its own: whatever the page is busy with (a film being made takes a second), the squares never stop moving.
   in: cover the screen (says "full" when it is) · out: uncover it (says "gone"). While it is covered and waits, the squares breathe. On a browser that cannot, the same runs on the page. */
function Curtain(cv,say){
 const WAYS={sweep:(x,y,w,h,r,d)=>((d<0?w-1-x:x)/w*.64+y/h*.36)*.86+r*.14,iris:(x,y,w,h,r)=>Math.min(1,Math.hypot((x+.5-w/2)/w,(y+.5-h/2)/h)*1.42)*.9+r*.1,rain:(x,y,w,h,r)=>y/h*.6+r*.4,blinds:(x,y,w,h,r)=>(x%6)/6*.45+y/h*.45+r*.1,dust:(x,y,w,h,r)=>r},
  EZ=u=>u<=0?0:u>=1?1:u*u*(3-2*u),HUE=[[255,225,77],[34,230,255],[255,46,147]],BG=[11,10,22],SOFT=.36,RAF=typeof requestAnimationFrame==="function"?f=>requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);
 let g=null,W=0,H=0,s=0,D=null,R=null,id=0,ph="",u=0,last=0,IN=300,OUT=430,run=false,t0=0,want=false,hu=0;
 const clear=()=>{cv.width=cv.height=1};
 function draw(){g.clearRect(0,0,cv.width,cv.height);const out=ph==="out",p=ph==="hold"?1:Math.min(1,u/(out?OUT:IN)),f=ph==="hold"?1+SOFT:(out?1-EZ(p)*.35-p*.65:p*.65+EZ(p)*.35)*(1+SOFT);
  g.fillStyle="rgb(11,10,22)";if(ph==="hold")g.fillRect(0,0,cv.width,cv.height);else{const L=[];g.beginPath();for(let i=0;i<D.length;i++){const e=EZ((f-(out?1-D[i]:D[i]))/SOFT);if(e<=.01)continue;if(e>=.995)g.rect(i%W*s,(i/W|0)*s,s,s);else L.push(i,e)}g.fill();
   for(let n=0;n<L.length;n+=2){const i=L[n],e=L[n+1],h=HUE[(i*7+(i/W|0))%3],m=EZ((e-.25)/.6),z=s*e;g.fillStyle="rgb("+h.map((v,j)=>v+(BG[j]-v)*m|0)+")";g.fillRect(i%W*s+(s-z)/2,(i/W|0)*s+(s-z)/2,z,z)}return}
  // (covered, and the new screen is not ready yet: here and there a square lights up and fades)
  const a=Math.min(1,hu/260);for(let i=0;i<R.length;i++){const q=(hu/1500+R[i]*7)%1,k=q<.24&&(i*13+(R[i]*97|0))%4===0?Math.sin(q/.24*Math.PI):0;if(k<.04)continue;const h=HUE[(i*7+(i/W|0))%3],z=s*(.25+.5*k);g.fillStyle="rgba("+h+","+(k*.42*a).toFixed(3)+")";g.fillRect(i%W*s+(s-z)/2,(i/W|0)*s+(s-z)/2,z,z)}}
 function step(t){if(!run)return;const dt=Math.max(0,Math.min(34,t-last));last=t;if(ph==="hold"){hu+=dt;if(want){ph="out";u=0;want=false}}else u+=dt;
  if(ph==="in"&&u>=IN){ph="hold";hu=0;draw();say({t:"full",id});return void RAF(step)}
  if(ph==="out"&&u>=OUT){run=false;ph="";clear();say({t:"gone",id});return}draw();RAF(step)}
 return{
  in(m){const back=ph==="out"&&run?1-Math.min(1,u/OUT):0,cover=(ph==="in"||ph==="hold")&&run;id=m.id;want=false;IN=300/m.k;OUT=430/m.k;if(cover){if(ph==="hold")say({t:"full",id});return}
   if(!g||cv.width!==m.w*m.s||cv.height!==m.h*m.s){W=m.w;H=m.h;s=m.s;cv.width=W*s;cv.height=H*s;g=cv.getContext("2d")}let q=m.seed;const rnd=()=>{q=q*16807%2147483647;return(q-1)/2147483646},w=WAYS[m.way]||WAYS.sweep;D=new Float32Array(W*H);R=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){R[y*W+x]=rnd();D[y*W+x]=w(x,y,W,H,R[y*W+x],m.d)}
   ph="in";u=back*IN;last=performance.now();if(!run){run=true;step(last)}},
  out(m){if(m.id===id&&run)want=true}}}
Curtain.WAYS=["sweep","iris","rain","blinds","dust"];
if(typeof document==="undefined"){let C=null;onmessage=e=>{const m=e.data;if(m.t==="canvas"){C=Curtain(m.c,q=>postMessage(q));postMessage({t:"up"})}else if(C&&C[m.t])C[m.t](m)}}
