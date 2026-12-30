"use strict";
/* ===== the world behind the screens =====
   A night in old Najd, in pixels (the pictures are painted by js/08c-night.js): cliffs, a mud-brick town by the water, a camp fire, a caravan, the weather of the season,
   lanterns in Ramadan, the towers of Riyadh with drones and fireworks on New Year's Eve. The moon is the moon of that very night.
   All of it is ONE small canvas, a pixel of it for every square seen on the screen (about 180 x 340 on a phone), drawn some twenty times a second. It used to be a pile of
   big moving layers: a phone with a sharp screen needed 200 MB for them, ran out, and dropped pieces of the page (half a button, a whole card). Do not add layers here.
   It stands still while a 3D film plays, on a hidden page, and for whoever asked for less motion.
   SKY.style(key) shows a look (the developer's menu), SKY.auto() is what tonight would be. SKY.mood("calm" | "hot" | "win" | "lose") changes its light.
   SKY.works() lets off fireworks. SKY.wipe() is the pixel curtain between the big screens. */
const SKY=(()=>{
 const RMQ=matchMedia("(prefers-reduced-motion: reduce)"),{LOOK,TILE,H,B4,hex,rnd,canvas,auto,phase}=NIGHT,TAU=Math.PI*2,fr=x=>x-Math.floor(x),hs=(i,k)=>fr(Math.sin(i*127.1+k*311.7)*43758.5453),cl=(x,a,b)=>x<a?a:x>b?b:x;
 let box=null,cv=null,cx=null,S=null,mood="calm",cur="",want="",raf=0,last=0,W=0,Hh=0,K=2,cost=0,gap=48,B=[],t0=performance.now()-Math.random()*4e5;const lit={hot:0,win:0,lose:0};
 const paused=()=>{const d=document.body.dataset.scr;return document.hidden||(d==="2"||d==="4"&&!B.length)&&!document.body.classList.contains("intab")&&!document.body.classList.contains("skyonly")};
 /* the set of one look at one size: every picture is painted here, once */
 function make(k,w,h,ph){const P=LOOK[k],wl=h-50,hz=wl-18,snow=P.snow?(x,a,b)=>{const d=x.getImageData(0,0,a,b),q=d.data;for(let i=0;i<a;i++)for(let y=1;y<b;y++){const o=(y*a+i)*4;if(q[o+3]>200&&q[o-a*4+3]<40){for(let z=0;z<(i%5?1:2)&&y+z<b;z++){const r=o+z*a*4;q[r]=234;q[r+1]=245;q[r+2]=255}break}}x.putImageData(d,0,0)}:null;
  const s={k,P,w,h,wl,hz,sky:NIGHT.heaven(P,w,h,hz),moon:NIGHT.moon(P,ph),c1:NIGHT.clouds(P,23,.7,.5),c2:NIGHT.clouds(P,61,1.25,.62),haze:NIGHT.haze(P)};if(P.city)s.city=NIGHT.city(P);else s.far=canvas(TILE,H,NIGHT.cliffs(P),snow);
  s.town=canvas(TILE,H,NIGHT.town(P),snow);let L=NIGHT.lamps();s.lit=canvas(TILE,H,NIGHT.lights(P));s.tg=NIGHT.glow(L,P,TILE,H,7);s.near=canvas(TILE,H,NIGHT.near(P),snow);L=NIGHT.lamps();s.fire=canvas(TILE,H,NIGHT.lights(P));s.ng=NIGHT.glow(L,P,TILE,H,16);
  s.cara=canvas(368,24,NIGHT.cara(P));s.palm=NIGHT.bigpalm(P);s.rc=canvas(w,32,()=>{});s.rx=s.rc.getContext("2d");s.rx.imageSmoothingEnabled=false;if(P.gar)s.gar=canvas(120,20,NIGHT.garland(P));
  if(P.fan)s.fan=[["#22c7b8","#8ff5e6"],["#e8437a","#ffb0cc"],["#7a5cf0","#c9b8ff"],["#ff9a3d","#ffe0a0"]].map(c=>canvas(17,25,NIGHT.fanoos(c[0],c[1])));
  s.wash={};for(const [m,a,b] of[["hot","#78181e","#e25422"],["win","#10525c","#30be8c"],["lose","#46301c","#96602c"]])s.wash[m]=canvas(w,h,px=>{const A=hex(a),Q=hex(b);for(let y=h*.3|0;y<h;y+=1)for(let x=0;x<w;x++){const u=(y-h*.3)/(h*.7);if(u*.8>(B4[(y&3)*4+(x&3)]+.5)/16)px("rgba("+A.map((q,i)=>Math.round(q+(Q[i]-q)*u)).join(",")+",.34)",x,y,1,1)}});
  s.tw=[...Array(Math.round(w*hz/1500*P.stars)+4)].map((_,i)=>[hs(i,1)*w|0,Math.pow(hs(i,2),1.3)*hz*.72|0,hs(i,3)*TAU,.6+hs(i,4)*1.8,i%7===0,i%5?"#e8ecff":"#ffe3a8"]);
  s.mx=w<260?w*.14|0:w*.86|0;s.my=w<260?Math.max(40,h*.15|0):h*.2|0;s.nw=Math.round(w*h/(P.wx==="rain"?620:P.wx==="snow"?760:P.wx==="dust"?1500:2600));return s}
 const strip=(x,img,off,y)=>{const w=img.width;let a=-((Math.floor(off)%w+w)%w);for(;a<S.w;a+=w)x.drawImage(img,a,y)};
 /* the drones of the feast: they fly from one picture to the next */
 const nyear=d=>{d=d||new Date();return d.getFullYear()+(d.getMonth()===11?1:0)};
 function drones(x,t){const L=S.k==="newyear"?[String(nyear()),"heart","dallah",String(nyear()),"palm","star"]:S.P.flag?["palm","heart","star"]:null;if(!L)return;const z=S.w<260?3:5,T=10,i=Math.floor(t/T),u=t/T-i,e=q=>q<0?0:q>1?1:q*q*(3-2*q),F=n=>{const k=L[(n%L.length+L.length)%L.length];return NIGHT.shape(k,/\d/.test(k)?z:Math.max(2,z-1))},A=F(i-1),Z=F(i),n=Math.max(A.length,Z.length),ox=S.w<260?S.w*.6:S.w*.2,oy=S.w<260?36:S.hz*.24,C=["#22e6ff","#ffd34d","#ff5da8","#7cff6b"],D=z<4?1:2,c0=S.P.flag?"#7cffb4":C[((i%4)+4)%4];
  for(let q=0;q<n;q++){const a=A[q%A.length],b=Z[q%Z.length],p=e((u-.02-hs(q,5)*.12)/.2),f=Math.sin(p*Math.PI),X=ox+a[0]+(b[0]-a[0])*p+Math.sin(q*2.4)*f*26,Y=oy+a[1]+(b[1]-a[1])*p-f*(10+hs(q,6)*22)+Math.sin(t*1.1+q*.4)*.6;x.fillStyle=c0;x.globalAlpha=.24;x.fillRect((X|0)-1,Y|0,D+2,D);x.fillRect(X|0,(Y|0)-1,D,D+2);x.globalAlpha=1;x.fillStyle=(q+(t*3|0))%9?c0:"#ffffff";x.fillRect(X|0,Y|0,D,D)}}
 /* fireworks: a spark that climbs, a flower that opens, droops and dies. Everything is a function of its age */
 const FC=["#ffe14d","#22e6ff","#ff2e93","#7cff6b","#ffffff","#ff9a3d","#b58cff"];
 function boom(x,t,c2,only){for(const b of B){const a=t-b.t;if(a<0)continue;const X=b.x*S.w,Y=b.y*S.hz;if(a<.7){const u=a/.7,y=S.hz-(S.hz-Y)*(1-(1-u)*(1-u));x.fillStyle="#fff2c0";x.fillRect(X|0,y|0,1,3);x.fillStyle="rgba(255,190,90,.5)";x.fillRect(X|0,(y|0)+3,1,5);continue}
   const g=a-.7,D=b.d;if(g>D)continue;const e=1-Math.pow(1-Math.min(1,g/D*1.25),3),al=g<D*.55?1:Math.max(0,1-(g-D*.55)/(D*.45));if(!only&&g<.12){x.fillStyle="#ffffff";x.fillRect((X|0)-2,(Y|0)-2,5,5)}
   for(let i=0;i<b.n;i++){const w=i/b.n*TAU+b.a,rr=b.k===1?(i%2?1:.55):b.k===2?.35+.65*hs(i,b.s):b.k===3?(.72+.28*Math.abs(Math.sin(w*2.5))):1,r=b.r*rr*e,px=X+Math.cos(w)*r,py=Y+Math.sin(w)*r*.94+g*g*(b.k===2?16:9);if(al<1&&hs(i,(t*14|0)%17)>al)continue;x.fillStyle=b.k===1&&i%2?b.c2:(b.k===2&&g>D*.4?"#ffd98a":b.c);x.fillRect(px|0,py|0,only||b.r<20?1:2,only||b.r<20?1:2);
    for(let q=1;q<4;q++){const r2=r*(1-q*.09);if(hs(i+q,b.s)>.75-q*.1)continue;x.globalAlpha=.55-q*.13;x.fillRect((X+Math.cos(w)*r2)|0,(Y+Math.sin(w)*r2*.94+g*g*8)|0,1,1);x.globalAlpha=1}}}}
 const flash=t=>B.reduce((m,b)=>{const g=t-b.t-.7;return g>0&&g<.5?Math.max(m,(1-g/.5)*.12):m},0);
 /* one picture of the night at the moment t (seconds) */
 function draw(x,t,dt){const{P,w,h,wl,hz}=S,off=v=>t*v+137,rain=P.wx==="rain",ice=P.wx==="snow";
  x.drawImage(S.sky,0,0);for(const [a,b,p,v,big,c] of S.tw){const q=Math.sin(t*v+p);if(q<-.35)continue;x.globalAlpha=(.45+.55*q)*(P.cloud?.55:1);if(x.globalAlpha<.05)continue;x.fillStyle=c;x.fillRect(a,b,1,1);if(big&&q>.55){x.globalAlpha*=.55;x.fillRect(a-1,b,3,1);x.fillRect(a,b-1,1,3)}}x.globalAlpha=1;
  if(!P.cloud){const c=t%23;if(c<.7){const n=Math.floor(t/23),X=w*(.35+hs(n,8)*.6)-c*w*.7,Y=hz*(.06+hs(n,9)*.25)+c*hz*.3;for(let i=0;i<16;i++){x.fillStyle="rgba(255,250,225,"+((1-i/16)*(1-c/.7)*.95).toFixed(2)+")";x.fillRect((X+i*1.5)|0,(Y-i*.62)|0,i<3?2:1,1)}}}
  x.drawImage(S.moon,S.mx-36,S.my-36);strip(x,S.c1,off(.5),Math.round(hz*.10));drones(x,t);boom(x,t);
  strip(x,S.haze,off(.25),wl-H-16);
  if(S.city){const o=off(.5),y=wl-128-12;S.city.T.forEach(([a,b],i)=>{for(let q=-1;q<2;q++){const X=(((a-o)%TILE+TILE)%TILE)+q*TILE;if(X<-60||X>w+60)continue;for(const sg of[-1,1]){const A=Math.sin(t*.32+i*1.9+sg)*.75;x.fillStyle=i%2?"rgba(255,220,130,.085)":"rgba(140,220,255,.085)";for(let r=4;r<150;r+=1){const ww=1+(r*.09|0);x.fillRect((X+Math.sin(A)*r-ww/2)|0,(y+b-Math.cos(A)*r)|0,ww,1)}}}});strip(x,S.city.c,o,y);if(t%1.6<.8){x.fillStyle="#ff4b5c";S.city.N.forEach(([a,b])=>{const X=((a-o)%TILE+TILE)%TILE;x.fillRect(X|0,y+b-1,1,1);x.fillRect((X|0)-TILE,y+b-1,1,1)})}}
  else strip(x,S.far,off(.6),wl-H-8);
  strip(x,S.c2,off(1.1),Math.round(hz*(P.cloud?.02:.3))-(P.cloud?6:0));
  const ot=off(1.5),ty=wl-H,fl=t*1.7%7<.3?.7:1,cw=w+230,cX=((t*2.6)%cw)-105,cf=(t*3.6|0)%4;
  strip(x,S.tg,ot,ty);strip(x,S.town,ot,ty);
  /* smoke from two roofs */for(const [a,b] of[[36,44],[286,46],[392,42]]){const X=((a-ot)%TILE+TILE)%TILE;for(let i=0;i<9;i++){const u=fr(t*.09+i/9),q=u*34;x.fillStyle="rgba(200,205,235,"+(.2*(1-u)).toFixed(3)+")";x.fillRect((X+Math.sin(u*5+t*.4)*2.4+(P.wx==="dust"?-q:q*.25))|0,(wl-b-q)|0,2+(u*3|0),2)}}
  x.globalAlpha=fl;strip(x,S.lit,ot,ty);x.globalAlpha=1;x.drawImage(S.cara,cf*92,0,92,24,cX|0,wl-22,92,24);
  /* the water in front of the town: what stands above it, upside down and trembling */
  const r=S.rx;r.setTransform(1,0,0,1,0,0);r.fillStyle=P.sky[1];r.fillRect(0,0,w,32);r.fillStyle=P.sky[2];r.globalAlpha=.35;r.fillRect(0,14,w,18);r.globalAlpha=1;r.setTransform(1,0,0,-.62,0,wl*.62);strip(r,S.haze,off(.25),wl-H-16);if(S.city)strip(r,S.city.c,off(.5),wl-140);else strip(r,S.far,off(.6),wl-H-8);strip(r,S.town,ot,ty+10);strip(r,S.lit,ot,ty+10);r.drawImage(S.cara,cf*92,0,92,24,cX|0,wl-22,92,24);r.setTransform(1,0,0,1,0,0);r.fillStyle="rgba(4,8,22,.42)";r.fillRect(0,0,w,32);
  if(B.length){r.globalCompositeOperation="lighter";for(const b of B){const g=t-b.t-.7;if(g<0||g>b.d)continue;const R=b.r*Math.min(1,g*2);r.fillStyle=b.c;r.globalAlpha=.32*(1-g/b.d);for(let i=0;i<30;i+=2)r.fillRect((b.x*w-R*(1-Math.abs(i-14)/22)+Math.sin(i+t*5)*3)|0,i,R*2*(1-Math.abs(i-14)/22),1)}r.globalAlpha=1;r.globalCompositeOperation="source-over"}
  x.drawImage(S.rc,0,wl);if(!ice)for(let i=1;i<30;i++){const d=Math.round(Math.sin(t*2.1+i*.85)*(.5+i*.07)+Math.sin(t*.9+i*.31)*.6);if(d)x.drawImage(S.rc,0,i,w,1,d,wl+i,w,1)}
  for(let i=0;i<30;i++){const n=ice?1:3;for(let q=0;q<n;q++){const a=hs(i*3+q,(ice?1:(t*2.2+hs(i,q)|0))%97);x.fillStyle="rgba(255,240,205,"+(.5-i*.011).toFixed(2)+")";if(!P.cloud||q===0)x.fillRect((S.mx+(a-.5)*(9+i*1.1))|0,wl+i,2+(a*4|0),1)}}
  x.fillStyle=ice?"rgba(214,236,255,.55)":"rgba(210,225,255,.20)";for(let i=0;i<w/9;i++){const a=hs(i,3),X=((a*w*1.3+t*(ice?0:1+a*2))%(w+20))-10;x.fillRect(X|0,wl+2+(hs(i,4)*26|0),3+(hs(i,5)*7|0),1)}
  if(rain)for(let i=0;i<w/8;i++){const c=fr(t*1.4+hs(i,6)),X=hs(i,Math.floor(t*1.4+hs(i,6))%53)*w|0,Y=wl+3+hs(i,7)*24|0,q=c*4|0;x.fillStyle="rgba(200,225,255,"+(.55*(1-c)).toFixed(2)+")";x.fillRect(X-q,Y,1,1);x.fillRect(X+q,Y,1,1);if(q>1)x.fillRect(X-q+1,Y+1,q*2-1,1)}
  const on=off(3),ny=h-H-9;x.fillStyle=P.nr[0];x.fillRect(0,h-10,w,10);strip(x,S.ng,on,ny);strip(x,S.near,on,ny);x.globalAlpha=(t*7|0)%3?1:.7;strip(x,S.fire,on,ny);x.globalAlpha=1;
  /* the camp fire: embers climb out of it */{const X=((292-on)%TILE+TILE)%TILE;for(let i=0;i<12;i++){const u=fr(t*.55+hs(i,2)),q=u*26;x.fillStyle=u<.25?"#ffe58a":u<.6?"#ff8a2a":"rgba(200,70,40,.7)";if(hs(i,(t*9|0)%7)>.25)x.fillRect((X+1+Math.sin(u*7+i)*3*u)|0,(h-H-9+76-q)|0,1,1)}}
  const pf=S.palm[(t*1.3|0)%4];x.drawImage(pf,w<260?-58:-34,h-146);if(w>=260){x.save();x.translate(w+26,h-128);x.scale(-1,1);x.drawImage(pf,0,0);x.restore()}
  if(P.wx){const n=S.nw;for(let i=0;i<n;i++){const z=.45+hs(i,1)*.55,X0=hs(i,2)*w*1.3,Y0=hs(i,3)*h;
    if(rain){const Y=(Y0+t*230*z)%h,X=((X0-Y*.22)%w+w)%w,l=3+z*7|0;x.fillStyle="rgba(176,208,255,"+(.16+z*.3).toFixed(2)+")";for(let q=0;q<l;q++)x.fillRect((X+(q>>2)*-1)|0,(Y+q)|0,1,1)}
    else if(ice){const Y=(Y0+t*17*z)%h,X=((X0+Math.sin(t*.7+i)*5*z-t*3)%w+w)%w;x.fillStyle="rgba(242,249,255,"+(.35+z*.6).toFixed(2)+")";const q=z>.88?2:1;x.fillRect(X|0,Y|0,q,q)}
    else if(P.wx==="dust"){const X=w-((X0+t*46*z)%(w+20)),Y=(Y0+Math.sin(t+i)*4+h)%h;x.fillStyle=i%9===0?"rgba(210,120,60,.8)":"rgba(236,186,126,"+(.10+z*.22).toFixed(2)+")";x.fillRect(X|0,Y|0,i%9===0?2:3+z*8|0,1)}
    else if(P.wx==="fly"){const q=Math.sin(t*1.3+i*2.1);if(q<0)continue;const X=(X0+Math.sin(t*.4+i)*12)%w,Y=h*.5+Y0*.46+Math.cos(t*.5+i*1.7)*7;x.fillStyle="rgba(214,255,140,.2)";x.fillRect((X|0)-1,(Y|0)-1,3,3);x.fillStyle="rgba(236,255,160,"+q.toFixed(2)+")";x.fillRect(X|0,Y|0,1,1)}
    else{const Y=h-((Y0+t*6*z)%h),X=(X0+Math.sin(t*.5+i)*6)%w,q=.5+.5*Math.sin(t*2+i);x.fillStyle="rgba(255,211,77,"+(.12+q*.2).toFixed(2)+")";x.fillRect((X|0)-1,Y|0,3,1);x.fillRect(X|0,(Y|0)-1,1,3);x.fillStyle="rgba(255,233,160,"+(.4+q*.6).toFixed(2)+")";x.fillRect(X|0,Y|0,1,1)}}}
  if(rain){const c=t%19;if(c<.09||c>.17&&c<.24){x.fillStyle="rgba(190,215,255,.13)";x.fillRect(0,0,w,wl)}}
  if(S.gar)for(let a=-((120-w%120)/2|0);a<w;a+=120)x.drawImage(S.gar,a,0);
  if(S.fan)(w<260?[[.07,16,0],[.21,4,1],[.80,5,2],[.94,17,3]]:[[.04,22,0],[.13,9,1],[.22,2,2],[.78,2,3],[.87,10,0],[.96,24,2]]).forEach(([a,l,c],i)=>{const s=Math.sin(t*1.2+i*1.7)*.06,L=14+l*1.5,X=a*w;x.fillStyle="#6a5030";for(let q=0;q<L;q++)x.fillRect((X+s*q)|0,q,1,1);const gx=(X+s*L)|0;for(let q=-15;q<=15;q++)for(let p=-13;p<=13;p++){const d=Math.sqrt(q*q+p*p)/15;if(d<1&&(1-d)*(1-d)*.8>(B4[(q&3)*4+(p&3)]+.5)/16){x.fillStyle="rgba(255,205,110,.13)";x.fillRect(gx+p,L+13+q|0,1,1)}}x.drawImage(S.fan[c],gx-8,L|0)});
  for(const m in lit){const to=mood===m?1:0;lit[m]+=cl(to-lit[m],-dt*.7,dt*.7);if(lit[m]>.02){x.globalAlpha=lit[m];x.drawImage(S.wash[m],0,0);x.globalAlpha=1}}
  const f=flash(t);if(f>.01){x.fillStyle="rgba(255,236,200,"+f.toFixed(3)+")";x.fillRect(0,0,w,h)}}
 const clock=()=>(performance.now()-t0)/1000;
 function frame(n){raf=0;if(!S||paused())return;raf=requestAnimationFrame(frame);if(n-last<gap)return;const dt=Math.min(.2,(n-last)/1000);last=n;const a=performance.now(),t=clock();B=B.filter(b=>t-b.t<b.d+.7);draw(cx,t,dt);cost+=(performance.now()-a-cost)*.05;gap=cost>14?125:cost>8?80:48}
 // starts the clock when something may have woken it (a new screen, the page is back)
 const wake=()=>{if(!S||RMQ.matches){if(S){lit.hot=lit.win=lit.lose=0;if(mood in lit)lit[mood]=1;draw(cx,40,0)}return}if(!raf&&!paused())raf=requestAnimationFrame(frame)};
 /* the size: whole pixels of the screen for every square, and as high as the window can get (a phone hides its address bar: nothing is painted again for that) */
 function size(){const r=devicePixelRatio||1,iw=innerWidth,b=iw>=1500?4:iw>=900?3:innerHeight<560?1.6:2;K=Math.max(1,Math.round(b*r))/r;const w=Math.ceil(iw/K),px=box.clientHeight||innerHeight,h=Math.max(190,Math.ceil(px/K));if(S&&w===W&&h===Hh)return false;W=w;Hh=h;cv.width=W;cv.height=Hh;cv.style.width=W*K+"px";cv.style.height=Hh*K+"px";cx=cv.getContext("2d",{alpha:false});cx.imageSmoothingEnabled=false;return true}
 function build(){if(box||!document.body)return;box=document.createElement("div");box.id="sky";box.setAttribute("aria-hidden","true");cv=document.createElement("canvas");box.appendChild(cv);document.body.insertBefore(box,document.body.firstChild);
  paint(want||auto());document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(!want)paint(auto());wake()});let q=0;addEventListener("resize",()=>{clearTimeout(q);q=setTimeout(()=>{if(size()){S=null;const k=cur;cur="";paint(k)}},180)});RMQ.addEventListener&&RMQ.addEventListener("change",wake);
  new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:["data-scr","class"]})}
 let job=0,fw=0;
 /* shows one look; the change is a short fade */
 function paint(k){if(!LOOK[k])k=auto();if(k===cur||!box)return Promise.resolve();cur=k;const id=++job;if(!cx||!S)size();return new Promise(done=>{const go=()=>{if(id!==job)return done();const s=make(k,W,Hh,want?(LOOK[k].fan?.1:.36):phase());S=s;box.dataset.s=k;box.classList.add("on");clearInterval(fw);if(LOOK[k].fire)fw=setInterval(()=>{if(document.body.classList.contains("home")||document.body.classList.contains("skyonly"))works(1)},k==="newyear"?3600:6500);wake();done()};
   if(S&&!RMQ.matches&&box.classList.contains("on")){box.classList.remove("on");setTimeout(go,260)}else go()})}
 // the developer's menu may ask for any of them; nothing asked: tonight's own
 const style=k=>{want=LOOK[k]?k:"";if(box)return paint(want||auto());return Promise.resolve()};
 /* a small picture of a look, for the developer's menu */
 const TH={};function thumb(k){if(TH[k])return TH[k];if(!LOOK[k])return"";const keep=S,b=B,l=Object.assign({},lit);B=[];lit.hot=lit.win=lit.lose=0;S=make(k,250,150,LOOK[k].fan?.1:.36);let u="";try{const c=canvas(250,150,()=>{}),x=c.getContext("2d");x.imageSmoothingEnabled=false;const m=mood;mood="calm";draw(x,47,0);mood=m;u=c.toDataURL()}catch(e){}S=keep;B=b;Object.assign(lit,l);return TH[k]=u}
 /* the light of the night */
 function set(m){m=m||"calm";if(m===mood)return;mood=m;if(box)box.dataset.m=m;if(m==="win")works();else wake()}
 /* lets off fireworks: a few now and then (soft), a handful for a rescue, or as many as asked */
 function works(n){if(RMQ.matches||!S||document.hidden)return;const t=clock(),soft=n===1,q=soft?2:n>1?n:6;if(B.length>40)return;for(let i=0;i<q;i++){const k=Math.random()*4|0,big=S.w>260?1.5:1;B.push({t:t+i*(soft?.7:n>1?.24:.3)+Math.random()*.2,x:.08+Math.random()*.84,y:.12+Math.random()*.5,r:(15+Math.random()*19)*big,n:k===2?34:26,d:1.5+Math.random()*.8,k,a:Math.random(),s:Math.random()*99|0,c:FC[Math.random()*7|0],c2:FC[Math.random()*7|0]})}wake()}
 /* the pixel curtain: a soft wave of squares swells over the old screen until it is covered, and shrinks away off the new one.
    Every square grows and shrinks smoothly, and the wave keeps its own clock: a busy frame makes it wait, never jump.
    mid: called once, when everything is covered (the screens change there). It never takes a tap. Says whether it runs. */
 const WAYS={sweep:(x,y,w,h,r,d)=>((d<0?w-1-x:x)/w*.64+y/h*.36)*.88+r*.12,iris:(x,y,w,h,r)=>Math.min(1,Math.hypot((x+.5-w/2)/w,(y+.5-h/2)/h)*1.42)*.9+r*.1,rain:(x,y,w,h,r)=>y/h*.6+r*.4,blinds:(x,y,w,h,r,d)=>(x%6)/6*.45+y/h*.45+r*.1,dust:(x,y,w,h,r)=>r},EZ=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 let wq=0,wmid=null;
 function wipe(dir,mid,o){o=o||{};if(wmid){const f=wmid;wmid=null;f()}if(RMQ.matches||document.hidden)return false;let dv=null;try{dv=Dev.wipe()}catch(e){}const way=WAYS[o.way]||WAYS[dv&&dv.way]||WAYS.sweep,k=1/(o.speed||dv&&dv.speed||1);
  let c=document.getElementById("wipe");if(!c){c=document.createElement("canvas");c.id="wipe";c.setAttribute("aria-hidden","true");document.body.appendChild(c)}const g=c.getContext("2d");if(!g)return false;
  const vw=innerWidth,vh=innerHeight,q=Math.min(window.devicePixelRatio||1,2,Math.sqrt(16e5/(vw*vh))),s=Math.max(8,Math.round(Math.max(22,Math.min(vw,vh)/17)*q)),W=Math.ceil(vw*q/s),Hh=Math.ceil(vh*q/s);c.width=W*s;c.height=Hh*s;c.style.width=W*s/q+"px";c.style.height=Hh*s/q+"px";c.style.display="block";
  const R=rnd(1+Math.random()*1e6|0),D=new Float32Array(W*Hh);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)D[y*W+x]=way(x,y,W,Hh,R(),dir);
  const HUE=[[255,225,77],[34,230,255],[255,46,147]],BG=[11,10,22],IN=380*k,HOLD=70*k,OUT=520*k,SOFT=.36,id=++wq,t0=performance.now();let last=t0,u=0;wmid=mid||null;
  const half=()=>{if(wmid&&id===wq){const f=wmid;wmid=null;f()}},end=()=>{c.style.display="none";c.width=c.height=0};
  const step=t=>{if(id!==wq)return;u+=Math.max(0,Math.min(40,t-last));last=t;if(t-t0>(IN+OUT)*2.2)u=1e9;if(u>=IN)half();if(u>=IN+HOLD+OUT)return end();
   const out=u>IN+HOLD,p=out?1-(u-IN-HOLD)/OUT:Math.min(1,u/IN),f=(out?1-Math.sin((1-p)*Math.PI/2):Math.sin(p*Math.PI/2))*(1+SOFT);g.clearRect(0,0,c.width,c.height);g.fillStyle="rgb(11,10,22)";g.beginPath();const L=[];
   for(let i=0;i<D.length;i++){const e=EZ((f-(out?1-D[i]:D[i]))/SOFT);if(e<=.01)continue;if(e>=.995)g.rect(i%W*s,(i/W|0)*s,s,s);else L.push(i,e)}g.fill();
   for(let n=0;n<L.length;n+=2){const i=L[n],e=L[n+1],h=HUE[(i*7+(i/W|0))%3],m=EZ((e-.25)/.6),z=s*e;g.fillStyle="rgb("+h.map((v,j)=>v+(BG[j]-v)*m|0)+")";g.fillRect(i%W*s+(s-z)/2,(i/W|0)*s+(s-z)/2,z,z)}requestAnimationFrame(step)};
  step(t0);setTimeout(()=>{if(id!==wq)return;half();if(performance.now()-last>900)end()},Math.max(1600,(IN+OUT)*2.4));return true}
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
 return{mood:set,wipe,WAYS:Object.keys(WAYS),fly,build,style,auto,phase,works,thumb,nyear,LOOKS:()=>Object.keys(LOOK).map(k=>[k,LOOK[k].n]),get look(){return cur},get now(){return mood},get size(){return[W,Hh,K]},get busy(){return!!raf},still:t=>{if(S)draw(cx,t,0)}}})();
SKY.mood("calm");
try{if(Dev.sky())SKY.style(Dev.sky())}catch(e){}
