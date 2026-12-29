"use strict";
/* ===== the world behind the screens =====
   A night in old Najd, in pixels: the cliffs of Tuwaiq far away, a mud-brick town with its triangles and its crenellated walls, a fort, a minaret, palms, a well,
   a camp fire with a dallah on it, and a caravan that walks by. It is always night, and it is the night of the season outside: cold blue with rain or snow in winter,
   flowers in spring, dates in summer, wind in autumn; lanterns and garlands in Ramadan, fireworks at Eid. The moon is the moon of that very night.
   Every layer is painted ONCE on a small canvas and becomes a picture; from then on only the graphics chip moves it (transform and opacity), so it costs the game
   nothing. It stands still while a 3D film plays, on a hidden page, and for whoever asked for less motion.
   A new look: a line in LOOK (its colours, its weather, its garland). SKY.style(key) shows it (the developer's menu), SKY.auto() is what tonight would be.
   SKY.mood("calm" | "hot" | "win" | "lose") changes its light: time running out, a rescue, a disaster. SKY.wipe() is the pixel curtain between the big screens. */
const SKY=(()=>{
 const RMQ=matchMedia("(prefers-reduced-motion: reduce)"),rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const canvas=(w,h,f,after)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");if(!x)return null;f((q,a,b,d,e)=>{x.fillStyle=q;x.fillRect(a|0,b|0,Math.max(1,d|0),Math.max(1,e|0))},x);after&&after(x,w,h);return c};
 const url=(w,h,f,after)=>{const c=canvas(w,h,f,after);if(!c)return Promise.resolve("");return new Promise(r=>{try{c.toBlob(b=>r(b?URL.createObjectURL(b):""))}catch(e){r("")}})};
 const TILE=480,H=96;
 /* ---- the looks: sky (top, middle, low), cliffs, walls (lit edge, wall, shade, dark), ground, near ground, window light ---- */
 const LOOK={
  spring:{n:"ربيع",sky:["#070d1a","#123040","#3a5a5e"],far:["#17303a","#24505a"],w:["#8a7468","#5a4a50","#43363f","#1c1722"],g:["#1b2f2a","#35564a"],nr:["#0d1a18","#234236"],lit:"#ffd98a",wx:"fly",stars:.8,bloom:1},
  summer:{n:"صيف",sky:["#0b0920","#2b1848","#74364a"],far:["#2c1c40","#54304e"],w:["#a86a55","#6a4048","#4c2d3c","#1d1220"],g:["#2a1a30","#5a3444"],nr:["#120b18","#38202e"],lit:"#ffc861",wx:"",stars:1,dates:1},
  autumn:{n:"خريف",sky:["#0c0a18","#2e1a34","#7a4430"],far:["#33202e","#6a3f38"],w:["#b87c4e","#6e4a3c","#4e3434","#1e1418"],g:["#2c1c22","#6a4432"],nr:["#130c10","#3c2620"],lit:"#ffb84d",wx:"dust",stars:.55},
  rain:{n:"شتاء ومطر",sky:["#050b18","#10233f","#2b4766"],far:["#142a44","#26486a"],w:["#6f8fb0","#36475f","#27354a","#0e1420"],g:["#13223a","#2f5070"],nr:["#081020","#1a3450"],lit:"#ffd08a",wx:"rain",stars:.18,cloud:1,wet:1},
  snow:{n:"شتاء وثلج",sky:["#07101f","#17304f","#4a6c92"],far:["#1b3553","#3f6488"],w:["#7f9fc4","#3d4f6c","#2c3b55","#101828"],g:["#8fb0d4","#e4f1ff"],nr:["#5f82ac","#cfe4fb"],lit:"#ffcf85",wx:"snow",stars:.45,cloud:1,snow:"#eaf5ff"},
  ramadan:{n:"رمضان",sky:["#080626","#221459","#5a3280"],far:["#241a56","#463079"],w:["#a77c9c","#5a4068","#40304f","#170f26"],g:["#231848","#4d3676"],nr:["#0e0824","#2f1f52"],lit:"#ffd34d",wx:"spark",stars:1,fan:1,gar:["#ffd34d","#22c7b8","#ff5d8f","#8f7bff"],min:"#63ffb0"},
  eid:{n:"العيد",sky:["#06102a","#123f5e","#3f8a8c"],far:["#143a56","#2a6478"],w:["#b8927a","#64505a","#483a48","#181422"],g:["#173a48","#2f6a6c"],nr:["#081a24","#1c4650"],lit:"#ffe07a",wx:"spark",stars:.9,gar:["#ff5d8f","#ffe14d","#22e6ff","#7cff6b"],fire:1,min:"#63ffb0"},
  national:{n:"اليوم الوطني",sky:["#03100e","#0a3a2c","#2f7a56"],far:["#0d3a2e","#1f6248"],w:["#a89a7a","#5a5548","#403e38","#14161a"],g:["#0f3428","#23684c"],nr:["#061812","#15442f"],lit:"#ffe9a0",wx:"",stars:.9,gar:["#0f9b55","#ffffff"],fire:1,flag:1}};
 /* what tonight is: Ramadan and the two Eids by the calendar of Umm al-Qura, the two national days, else the season (it rains on some winter nights and snows on others) */
 const hijri=d=>{try{const o={};new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric"}).formatToParts(d).forEach(p=>o[p.type]=+p.value);return o.month>0&&o.month<13&&o.day>0?o:null}catch(e){return null}};
 const auto=d=>{d=d||new Date();const h=hijri(d),m=d.getMonth()+1,n=d.getDate();if(h){if(h.month===9)return"ramadan";if(h.month===10&&h.day<4||h.month===12&&h.day>9&&h.day<14)return"eid"}
  if(m===2&&n===22||m===9&&n>21&&n<25)return"national";return m===12||m<3?(n%3===2?"snow":"rain"):m<6?"spring":m<10?"summer":"autumn"};
 // how far the moon is (0 new, .5 full), by the same calendar
 const phase=d=>{const h=hijri(d||new Date()),k=h?(h.day-.5)/29.5:((((d||new Date())/864e5-20549.35)%29.5306)+29.5306)%29.5306/29.5306;return Math.min(.92,Math.max(.08,k))};
 /* one hill line that meets itself at the edges */
 const ridge=(w,b,A)=>x=>{let y=b;A.forEach(([k,a,p])=>y+=Math.sin(x/w*Math.PI*2*k+p)*a);return Math.round(y)};
 /* the cliffs of Tuwaiq: flat on top, straight down, and a slope of fallen stone at their foot */
 const cliffs=P=>px=>{const R=rnd(41),T=[];let x=0,h=38;while(x<TILE){const w=34+R()*58|0,n=x+w>TILE-30?38:Math.max(22,Math.min(56,h+(R()<.5?-1:1)*(8+R()*13|0))),e=5+R()*5|0;for(let i=0;i<w&&x<TILE;i++,x++){const u=i<w-e?0:(i-w+e+1)/e;T[x]=Math.round(h+(n-h)*(n>h?u*u:1-(1-u)*(1-u))-(i%11===7&&u===0?1:0))}h=n}
  const Q=[[74,62,12],[322,56,10]];Q.forEach(([a,t,w])=>{for(let k=-w;k<=w;k++){const X=(a+k+TILE)%TILE,d=Math.abs(k)/w;T[X]=Math.max(T[X],Math.round(d<.34?t-(k>1?2:0)-(k<-2?1:0):t*(1-d)*.62+16))}});
  for(let x=0;x<TILE;x++){const a=T[x],y=H-a,r=T[(x+1)%TILE],n=(x*37+(x>>3)*11)%13;px(P.far[0],x,y,1,a);px(P.far[1],x,y,1,r<a?1:2);if(r>a+1)px(P.sky[1],x,y+2,1,Math.min(12,r-a+4));if(n<4&&a>26)px(P.sky[1],x,y+3+n,1,3+n);if(a>30&&n>6)px(P.far[1],x,H-23+(x>>5)%3,1,1);
   for(let q=0;q<18;q+=3)if((x*7+q*5)%11<2)px(P.far[1],x,H-q,1,1)}};
 const palm=(px,x,y,h,P)=>{const c=P.w[3],c2=P.snow||(P.bloom?"#2f6a4c":P.far[1]);for(let i=0;i<h;i++){px(c,x+Math.round(Math.sin(i/h*1.4)*2),y-i,2,1);if(i%3===0)px(P.w[2],x+Math.round(Math.sin(i/h*1.4)*2),y-i,1,1)}const X=x+3,Y=y-h;
  [[-1,-1],[-2,-2],[-3,-2],[-4,-1],[-5,0],[-6,1],[-6,2],[1,-1],[2,-2],[3,-2],[4,-1],[5,0],[6,1],[6,2],[0,-1],[0,-2],[-1,-3],[-2,-4],[-3,-4],[1,-3],[2,-4],[3,-4],[-1,1],[-2,1],[-3,2],[-3,3],[1,1],[2,1],[3,2],[3,3],[0,0],[-1,0],[1,0]].forEach((q,i)=>px(c,X+q[0],Y+q[1],1,1));
  [[-2,-3],[-4,-2],[2,-3],[4,-2],[0,-3],[-5,-1],[5,-1]].forEach(q=>px(c2,X+q[0],Y+q[1],1,1));if(P.dates)[[-2,2],[-2,3],[2,2],[2,3],[0,2]].forEach(q=>px("#e88a2a",X+q[0],Y+q[1],1,1))};
 /* the crown of a Najdi wall: a row of small stepped triangles, their tips white with gypsum */
 const crown=(px,x,y,w,P)=>{for(let i=0;i+3<=w;i+=4){px(P.w[1],x+i,y-1,3,1);px(P.w[1],x+i+1,y-2,1,1);px(P.snow||P.w[0],x+i+1,y-3,1,1);if(P.snow)px(P.snow,x+i,y-2,3,1)}};
 // three-cornered holes for the air, in a row
 const vents=(px,x,y,w,P)=>{for(let i=2;i+3<w;i+=5){px(P.w[3],x+i+1,y,1,1);px(P.w[3],x+i,y+1,3,1)}};
 const house=(px,x,b,w,h,P,o)=>{o=o||{};const y=b-h;px(P.w[1],x,y,w,h+6);px(P.w[0],x,y,1,h);px(P.w[2],x+w-3,y,3,h+6);px(P.w[0],x,y,w-3,1);crown(px,x,y,w,P);vents(px,x,y+3,w,P);for(let i=1;i<w-3;i+=2)px(P.w[2],x+i,y+7,1,1);
  (o.win||[]).forEach(([a,c,l])=>{px(P.w[3],x+a,y+c,3,4);if(l)L.push([x+a+1,y+c+1,1,2],[x+a,y+c+2,1,1],[x+a+2,y+c+2,1,1])});
  if(o.door!=null){const d=x+o.door,e=b-9;px("#3a2018",d,e,6,9+3);px("#7a4424",d,e,1,9);px("#7a4424",d+5,e,1,9);px("#7a4424",d,e,6,1);[[2,2,"#d8a13a"],[3,2,"#d8a13a"],[2,4,"#b8402e"],[3,4,"#2f8f7a"],[2,6,"#d8a13a"],[3,6,"#d8a13a"]].forEach(q=>px(q[2],d+q[0],e+q[1],1,1))}
  if(o.lamp!=null)L.push([x+o.lamp,b-11,1,2],[x+o.lamp-1,b-10,3,1])};
 const tower=(px,x,b,w,h,P,k)=>{for(let i=0;i<h+6;i++){const t=w-Math.round((h-Math.min(i,h))/h*w*.26),X=x+((w-t)>>1),y=b-h+i;px(P.w[1],X,y,t,1);px(P.w[0],X,y,t>12?2:1,1);px(P.w[2],X+t-Math.max(3,t*.3|0),y,Math.max(3,t*.3|0),1)}
  const t=w-Math.round(w*.26),X=x+((w-t)>>1),y=b-h;px(P.w[0],X-1,y,t+2,1);crown(px,X-1,y,t+3,P);vents(px,X,y+3,t,P);if(k)for(let i=0;i<h-14;i+=8)px(P.w[3],x+(w>>1),y+10+i,1,3)};
 let L=[];   // (the windows and lamps of the layer being painted: they get a picture of their own, which flickers)
 const town=P=>px=>{L=[];const g=ridge(TILE,H-17,[[1,3,.6],[2,2,2.2]]);
  const back=[[6,20,24],[58,24,30],[132,18,22],[226,22,30],[300,20,23],[352,26,32],[430,22,25]];const D=Object.assign({},P,{w:[P.w[1],P.w[2],P.w[2],P.w[3]]});back.forEach(([x,w,h],i)=>house(px,x,g(x)+2,w,h,D,{win:[[5,11,i%2],[12,13,1]]}));
  [[2,22],[48,26],[120,24],[214,27],[292,23],[344,26],[420,24],[468,21]].forEach(([x,h])=>palm(px,x,g(x)+2,h,P));
  // the mosque, its square minaret growing thinner as it goes up
  house(px,82,g(90)+3,34,17,P,{win:[[6,9,1],[15,9,1],[24,9,1]]});tower(px,112,g(116)+3,13,46,P,1);px(P.w[0],118,g(116)-47,1,4);L.push(P.min?[117,g(116)-40,3,2,P.min]:[118,g(116)-39,1,2]);if(P.min)L.push([113,g(116)-25,1,2,P.min],[122,g(116)-25,1,2,P.min]);
  // the fort: two round towers, a wall between them and the great door
  const f=g(200)+3;house(px,166,f,70,21,P,{});tower(px,156,f,20,36,P,1);tower(px,226,f,20,36,P,1);px("#2a1610",193,f-14,14,17);px("#7a4424",193,f-14,14,1);for(let i=0;i<3;i++)px("#7a4424",196+i*4,f-13,1,14);for(let i=0;i<4;i++)px("#d8a13a",194+i*4,f-9,1,1),px("#d8a13a",194+i*4,f-4,1,1);L.push([190,f-12,1,3],[189,f-11,3,1],[209,f-12,1,3],[208,f-11,3,1],[165,f-22,1,2],[235,f-22,1,2]);
  if(P.flag)[[165,f-37],[235,f-37]].forEach(([x,y])=>{px(P.w[0],x,y-11,1,10);px("#0f9b55",x+1,y-11,9,6);px("#ffffff",x+3,y-9,5,1);px("#ffffff",x+3,y-7,4,1)});
  house(px,20,g(30)+4,30,24,P,{win:[[5,11,1],[20,11,0]],door:12,lamp:9});house(px,54,g(60)+4,20,17,P,{win:[[8,9,1]]});
  house(px,262,g(270)+4,30,27,P,{win:[[5,11,0],[13,11,1],[21,11,1]],door:18,lamp:15});house(px,310,g(320)+4,28,20,P,{win:[[6,10,1]],door:15,lamp:12});tower(px,336,g(340)+4,13,29,P,1);
  house(px,376,g(390)+4,38,24,P,{win:[[6,11,1],[16,11,0],[26,11,1]],door:15,lamp:12});house(px,440,g(450)+4,26,19,P,{win:[[5,10,1],[15,10,1]]});
  for(let x=0;x<TILE;x++){const y=g(x)+3,s=g(x+1)-g(x);px(P.g[0],x,y,1,H-y);px(P.g[1],x,y,1,1);if(s>0||x%9===0)px(P.g[1],x,y+1,1,1);if(P.wet&&x%23<9)px(P.w[0],x,y+5+(x%3),1,1)}
  if(P.bloom)for(let x=3;x<TILE;x+=5)px(["#b58cff","#ffe14d","#ff9ad0"][x%3],x,g(x)+4+(x*7%4),1,1);
  // lanterns on a line from roof to roof
  if(P.gar){for(const [a,b,y] of[[34,96,g(60)-24],[250,330,g(290)-28],[345,440,g(400)-24]])for(let i=0;i<=b-a;i++){const s=Math.round(Math.sin(i/(b-a)*Math.PI)*6);px(P.w[3],a+i,y+s,1,1);if(i%7===3)L.push([a+i,y+s+1,1,2,P.gar[(i/7|0)%P.gar.length]])}}};
 const lights=P=>px=>L.forEach(([x,y,w,h,c])=>px(c||P.lit,x,y,w,h));
 /* close by: sand, the well with its wheels, a black tent, and a fire with the dallah on it and whoever sits round it */
 const near=P=>px=>{L=[];const r=ridge(TILE,H-11,[[2,3.4,2.6],[3,2,.3],[7,.8,1]]),R=rnd(9);
  {const x=96,y=r(x)+1;px(P.w[2],x-9,y-5,19,6);px(P.w[1],x-9,y-5,19,1);if(P.snow)px(P.snow,x-9,y-6,19,1);for(const k of[-8,8]){px("#2a1a14",x+k,y-22,2,18)}px("#2a1a14",x-10,y-22,22,2);for(const k of[-4,4]){px("#4a2e1e",x+k-1,y-21,4,4);px(P.nr[0],x+k,y-20,2,2)}px("#8a6a48",x-3,y-17,1,13);px("#8a6a48",x+5,y-17,1,9);px("#5a3a24",x+4,y-8,3,3)}
  {const x=330,y=r(x)+2;for(let i=0;i<14;i++)px(i%4===1?"#6a5a5a":"#0d0a12",x-6-i*1.7,y-15+i,34+i*3.4,1);for(const k of[-4,10,24])px("#0d0a12",x+k,y-18+(k===10?-1:0),1,4);px("#2a1a22",x+6,y-9,11,9);L.push([x+10,y-6,3,3,"#ff9a3d"],[x+11,y-7,1,1,"#ffd34d"])}
  {const x=292,y=r(x)+1;px("#3a2417",x-3,y-1,8,1);px("#ff7a2a",x-1,y-4,4,3);px("#ffd34d",x,y-3,2,2);L.push([x-1,y-6,1,2,"#ff7a2a"],[x+2,y-5,1,2,"#ffd34d"],[x+1,y-7,1,2,"#ff9a3d"]);px("#c8963a",x+7,y-5,3,4);px("#c8963a",x+8,y-7,1,2);px("#c8963a",x+10,y-5,2,1);
   for(const [k,c,d] of[[-13,"#c33b3b",1],[-21,"#e8e4f0",1],[17,"#c33b3b",-1]]){px("#d8d4ea",x+k,y-5,5,5);px("#d8d4ea",x+k+(d>0?3:-2),y-2,4,2);px("#b98a66",x+k+1,y-8,3,3);px(c,x+k,y-9,5,2);px(c,x+k+(d>0?0:4),y-8,1,4);px("#111",x+k,y-8,5,1)}}
  for(let x=0;x<TILE;x++){const y=r(x),s=r(x+1)-y;px(P.nr[0],x,y,1,H-y);px(P.nr[1],x,y,1,1);if(s>0)px(P.nr[1],x,y+1,1,1)}
  for(let i=0;i<44;i++){const x=R()*TILE|0,y=r(x);px(P.nr[1],x,y+3+R()*7,2+R()*5,1)}
  if(P.bloom)for(let i=0;i<90;i++){const x=R()*TILE|0,y=r(x),h=2+R()*4|0;px("#2f6a4c",x,y-h,1,h+1);if(i%2)px(["#b58cff","#c9a4ff","#ffe14d","#ff9ad0"][i%4],x,y-h-1,1,2)}
  else[58,64,214,250,400,444].forEach(x=>{const y=r(x);for(let q=0;q<5;q++)px(P.snow?"#3a4a62":P.w[3],x+q-2,y-1-(q%3),1,2)});
  if(P.wet)[30,150,232,372,430].forEach((x,i)=>{const y=r(x)+4;px(P.w[0],x,y,14+i,1);px(P.g[1],x-3,y+1,20+i,1)})};
 /* a camel in four steps, two of them make the caravan */
 const camel=(px,ox,f,c)=>{const L=[[0,0,1,1],[1,0,0,1],[1,1,0,0],[0,1,1,0]][f],y=f&1?1:0;px(c,ox+4,y+6,11,4);px(c,ox+7,y+3,5,3);px(c,ox+8,y+2,3,1);px(c,ox+15,y+4,2,4);px(c,ox+16,y+1,2,4);px(c,ox+17,y,4,2);px(c,ox+17,y-1,1,1);px(c,ox+3,y+7,1,4);
  [5,7,12,14].forEach((x,i)=>px(c,ox+x+(L[i]?1:0),y+10,1,6-y))};
 const rider=(px,ox,f)=>{const y=f&1;px("#d8d4ea",ox+8,y-2,3,4);px("#c33b3b",ox+8,y-4,3,2);px("#15111f",ox+8,y-3,3,1)};
 const cara=P=>px=>{const C=P.w[3];for(let f=0;f<4;f++){const o=f*92,q=(c,x,y,w,h)=>px(c,x,y+6,w,h);camel(q,o+62,f,C);rider(q,o+62,f);camel(q,o+34,(f+1)%4,C);px("#7a2f3a",o+40,8+((f+1)&1),7,3);px("#d8a13a",o+40,9+((f+1)&1),7,1);camel(q,o+6,(f+2)%4,C);px("#2f6a7a",o+12,8+((f+2)&1),7,3);px(C,o+27,13,8,1);px(C,o+55,13,8,1);if(P.fan||P.gar)px(P.lit,o+84,11+(f&1),1,2)}};
 const moon=(P,k)=>px=>{const c=Math.cos(k*Math.PI*2);for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){if(x*x+y*y>100)continue;const w=Math.sqrt(100-y*y),on=k<.5?x>c*w:x<-c*w,cr=(x-3)*(x-3)+(y+3)*(y+3)<6||(x+4)*(x+4)+(y-3)*(y-3)<8||(x-2)*(x-2)+(y-6)*(y-6)<3;px(on?(cr?"#e2cb94":"#fff0c8"):"rgba(210,215,255,.09)",x+12,y+12,1,1)}
  if(P.fan)[[0,0],[-1,0],[1,0],[0,-1],[0,1],[0,-2],[0,2],[-2,0],[2,0]].forEach(q=>px("#fff6c9",(k<.5?6:18)+q[0],9+q[1],1,1))};
 const stars=n=>px=>{const R=rnd(n);for(let i=0;i<46;i++){const x=R()*200|0,y=Math.pow(R(),1.5)*110|0,q=R();px(q<.7?"rgba(200,210,255,.55)":q<.9?"#e8ecff":"#ffe9b8",x,y,1,1);if(q>.95){px("rgba(232,236,255,.5)",x-1,y,3,1);px("rgba(232,236,255,.5)",x,y-1,1,3)}}};
 const clouds=P=>px=>{const R=rnd(23),W=TILE;for(let i=0;i<8;i++){const x=i*60+R()*18,y=26+R()*16|0,w=26+R()*26|0,B=[];for(let k=0;k<5;k++)B.push([w*(k+.5)/5+R()*3,3+Math.sin((k+.5)/5*Math.PI)*(5+R()*5)]);
   for(let a=-8;a<w+8;a++){let t=0;B.forEach(([c,r])=>{const d=r*r-(a-c)*(a-c);if(d>0)t=Math.max(t,Math.sqrt(d))});t=Math.round(t);if(!t)continue;const X=((x+a)|0)%W;px("rgba(58,84,126,.62)",X,y-t,1,t+2);px("rgba(158,188,226,.5)",X,y-t,1,t>5?2:1);if(t>7&&a%3)px("rgba(110,140,186,.4)",X,y-t+2,1,2)}}};
 /* what is in the air: one small picture that repeats over the whole window and is pushed along */
 const AIR={rain:(px,n)=>{const R=rnd(n);for(let i=0;i<30;i++){const x=R()*120|0,y=R()*120|0,l=4+R()*5|0;for(let q=0;q<l;q++)px("rgba(170,205,255,"+(.2+q/l*.45).toFixed(2)+")",(x-(q>>2)+120)%120,(y+q)%120,1,1)}},
  snow:(px,n)=>{const R=rnd(n);for(let i=0;i<34;i++){const x=R()*118|0,y=R()*118|0,q=R();px("rgba(240,248,255,"+(.5+q*.5).toFixed(2)+")",x,y,q>.72?2:1,q>.72?2:1)}},
  dust:(px,n)=>{const R=rnd(n);for(let i=0;i<30;i++)px("rgba(232,180,120,"+(.12+R()*.3).toFixed(2)+")",R()*112|0,R()*120|0,2+R()*7|0,1);for(let i=0;i<5;i++)px("#c8743a",R()*116|0,R()*118|0,2,1)},
  fly:(px,n)=>{const R=rnd(n);for(let i=0;i<10;i++){const x=R()*116|0,y=R()*116|0;px("rgba(214,255,140,.25)",x-1,y-1,3,3);px("#e8ff9a",x,y,1,1)}},
  spark:(px,n)=>{const R=rnd(n);for(let i=0;i<16;i++){const x=R()*116|0,y=R()*116|0;px("rgba(255,211,77,.22)",x-1,y,3,1);px("rgba(255,211,77,.22)",x,y-1,1,3);px("#ffe9a0",x,y,1,1)}}};
 /* a lantern of Ramadan: ring, dome, coloured glass, foot */
 const fanoos=(a,b)=>px=>{const G="#d8a13a",D="#8a5f1e";px(G,8,0,1,2);px(G,7,1,3,1);px(D,6,3,5,1);px(G,5,4,7,1);px(G,4,5,9,1);px(D,3,6,11,1);for(let y=7;y<18;y++){const e=y<9?1:y>15?1:0;px(a,3+e,y,11-e*2,1);px(b,7,y,3,1);px(G,2+e,y,1,1);px(G,14-e,y,1,1);px(D,6,y,1,1);px(D,10,y,1,1)}px("#fff6c9",8,10,1,5);px("#ffd34d",7,12,3,3);px(D,3,18,11,1);px(G,4,19,9,1);px(G,6,20,5,1);px(D,7,21,3,1);px(G,8,22,1,3);px(G,7,24,3,1)};
 const garland=P=>px=>{for(let x=0;x<120;x++){const y=2+Math.round(Math.sin(x/120*Math.PI)*9);px("#4a3a5a",x,y,1,1);if(x%12===6){const c=P.gar[(x/12|0)%P.gar.length];if((x/12|0)%2&&!P.flag){px("#d8a13a",x-1,y+1,3,1);px(c,x-1,y+2,3,3);px("#fff6c9",x,y+3,1,1);px("#d8a13a",x,y+5,1,1)}else for(let i=0;i<5;i++)px(c,x-3+Math.ceil(i/2)+(i>3?1:0),y+1+i,Math.max(1,7-i*1.6|0),1)}}};
 let box=null,mood="",cur="",want="",job=0,made=[],fwT=0;const E={};
 const div=(c,p)=>{const d=document.createElement("div");d.className=c;(p||box).appendChild(d);return d};
 function build(){if(box||!document.body)return;box=document.createElement("div");box.id="sky";box.setAttribute("aria-hidden","true");
  E.bg=div("sk-bg");E.s1=div("sk-st");E.s2=div("sk-st two");E.moon=div("sk-moon");div("sk-star");E.cl=div("sk-cl");["sk-g","sk-g hot","sk-g win","sk-g lose"].forEach(c=>div(c));E.far=div("sk-l far");E.town=div("sk-l mid");E.lit=div("sk-l mid lit");E.cw=div("sk-cw");E.cara=div("sk-cara",E.cw);E.near=div("sk-l near");E.fire=div("sk-l near lit");
  E.a1=div("sk-air");E.a2=div("sk-air two");E.gar=div("sk-gar");E.fan=div("sk-fan");div("sk-fw");document.body.insertBefore(box,document.body.firstChild);if(mood)box.dataset.m=mood;
  paint(want||auto());document.addEventListener("visibilitychange",()=>{box.classList.toggle("nap",document.hidden);if(!document.hidden&&!want)paint(auto())})}
 /* paints one look, and shows it when all of it is ready */
 function paint(k){if(!LOOK[k])k=auto();if(k===cur||!box)return Promise.resolve();cur=k;const P=LOOK[k],id=++job,ph=want?(P.fan?.1:.36):phase(),snow=P.snow?(x,w,h)=>{const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<w;i++)for(let y=1;y<h;y++){const q=(y*w+i)*4;if(a[q+3]>200&&a[q-w*4+3]<40){for(let z=0;z<(i%5?1:2)&&y+z<h;z++){const r=q+z*w*4;a[r]=234;a[r+1]=245;a[r+2]=255}break}}x.putImageData(d,0,0)}:null;
  const jobs={far:url(TILE,H,cliffs(P),snow),town:url(TILE,H,town(P),snow),lit:url(TILE,H,lights(P)),near:url(TILE,H,near(P),snow),fire:url(TILE,H,lights(P)),cara:url(368,24,cara(P)),moon:url(25,25,moon(P,ph)),s1:url(200,120,stars(7)),s2:url(200,120,stars(19))};
  if(P.cloud)jobs.cl=url(TILE,60,clouds(P));if(P.wx){jobs.a1=url(120,120,px=>AIR[P.wx](px,31));jobs.a2=url(120,120,px=>AIR[P.wx](px,67))}if(P.gar)jobs.gar=url(120,20,garland(P));if(P.fan)[["#22c7b8","#8ff5e6"],["#e8437a","#ffb0cc"],["#7a5cf0","#c9b8ff"],["#ff9a3d","#ffe0a0"]].forEach((c,i)=>jobs["f"+i]=url(17,25,fanoos(c[0],c[1])));
  const K=Object.keys(jobs);return Promise.all(K.map(q=>jobs[q])).then(U=>{const old=made;if(id!==job){U.forEach(u=>u&&URL.revokeObjectURL(u));return}made=U;const u={};K.forEach((q,i)=>u[q]=U[i]?'url("'+U[i]+'")':"");
   const go=()=>{box.dataset.s=k;box.dataset.w=P.wx||"";box.style.setProperty("--sky","linear-gradient("+P.sky[0]+" 0%,"+P.sky[1]+" 58%,"+P.sky[2]+" 100%)");box.style.setProperty("--st",P.stars);
    for(const q of["far","town","lit","near","fire","cara","moon","s1","s2","cl","a1","a2","gar"])E[q].style.backgroundImage=u[q]||"none";E.fan.textContent="";
    if(P.fan)[[4,15,0],[13,6,1],[22,1,2],[78,1,3],[87,7,0],[96,16,2]].forEach(([x,l,c],i)=>{const d=div("sk-fn"+(i===2||i===3?" wide":""),E.fan);d.style.left=x+"%";d.style.setProperty("--l",l);d.style.animationDelay=-i*1.3+"s";const g=div("",d);g.style.backgroundImage=u["f"+c]});
    box.classList.add("on");old.forEach(q=>q&&setTimeout(()=>URL.revokeObjectURL(q),1500))};
   if(box.classList.contains("on")&&!RMQ.matches){box.classList.remove("on");setTimeout(go,260)}else go();clearInterval(fwT);if(P.fire)fwT=setInterval(()=>{if(document.body.classList.contains("home"))works(1)},6500)}).catch(()=>{})}
 // the developer's menu may ask for any of them; nothing asked: tonight's own
 const style=k=>{want=LOOK[k]?k:"";if(box)return paint(want||auto());return Promise.resolve()};
 /* a small picture of a look, for the developer's menu */
 const TH={};function thumb(k){if(TH[k])return TH[k];const P=LOOK[k];if(!P)return"";const W=150,h=84,ls=[cliffs(P),town(P),near(P)].map((f,i)=>{const c=canvas(TILE,H,f),o=[c];if(i)o.push(canvas(TILE,H,lights(P)));return o});
  const o=canvas(W,h,(px,x)=>{const g=x.createLinearGradient(0,0,0,h);P.sky.forEach((c,i)=>g.addColorStop([0,.58,1][i],c));x.fillStyle=g;x.fillRect(0,0,W,h);const at=(c,a,b)=>c&&x.drawImage(c,a,b);at(canvas(200,120,stars(7)),0,0);const m=canvas(25,25,moon(P,P.fan?.1:.36));if(m)x.drawImage(m,112,8);
   ls.forEach((q,i)=>q.forEach(c=>at(c,-150,h-H-[12,4,-3][i])));if(P.wx)at(canvas(120,120,q=>AIR[P.wx](q,31)),0,0),at(canvas(120,120,q=>AIR[P.wx](q,31)),120,0);if(P.gar)at(canvas(120,20,garland(P)),0,-2),at(canvas(120,20,garland(P)),120,-2);if(P.fan)[["#22c7b8","#8ff5e6",14,8],["#e8437a","#ffb0cc",84,14]].forEach(c=>{x.fillStyle="#8a6a40";x.fillRect(c[2]+8,0,1,c[3]);at(canvas(17,25,fanoos(c[0],c[1])),c[2],c[3])})});
  return TH[k]=o?o.toDataURL():""}
 /* the light of the night */
 function set(m){m=m||"calm";if(m===mood)return;mood=m;if(box)box.dataset.m=m;if(m==="win")works()}
 /* fireworks over the dunes: a handful of pixels each, gone when they have fallen */
 function works(soft){const all=soft===undefined&&mood!=="win";if(RMQ.matches||!box||document.hidden)return;const w=box.querySelector(".sk-fw");if(!w||!w.animate)return;const C=["#ffe14d","#22e6ff","#ff2e93","#7cff6b","#ffffff"];
  for(let k=0;k<(soft?2:5);k++)setTimeout(()=>{if(!soft&&!all&&mood!=="win"||!box||document.hidden)return;const x=8+Math.random()*84,y=6+Math.random()*34,c=C[k%5],b=div("sk-b",w);b.style.left=x+"%";b.style.top=y+"%";b.style.color=c;let n=0;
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
 return{mood:set,wipe,fly,build,style,auto,phase,works,thumb,LOOKS:()=>Object.keys(LOOK).map(k=>[k,LOOK[k].n]),get look(){return cur},get now(){return mood}}})();
SKY.mood("calm");
try{if(Dev.sky())SKY.style(Dev.sky())}catch(e){}
