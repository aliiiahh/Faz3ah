"use strict";
/* ===== the pictures of the night (js/09-sky.js moves them) =====
   Everything here paints pixels on a small canvas: NIGHT.LOOK holds the looks (colours, weather, garland), the rest are painters. One pixel here is one square on the screen.
   A new look is a new line in LOOK. auto(date) says what the night of a date is. */
const NIGHT=(()=>{
 const rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 const canvas=(w,h,f,after)=>{const c=typeof document==="undefined"?new OffscreenCanvas(w,h):document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");if(!x)return null;f((q,a,b,d,e)=>{x.fillStyle=q;x.fillRect(a|0,b|0,Math.max(1,d|0),Math.max(1,e|0))},x);after&&after(x,w,h);return c};
 const TILE=480,H=96,hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 /* ---- the looks: sky (top, middle, low), cliffs, walls (lit edge, wall, shade, dark), ground, near ground, window light ---- */
 const LOOK={
  newyear:{n:"رأس السنة",sky:["#05061c","#1a1450","#5a2470"],far:["#17133f","#352a70"],w:["#9a7cb4","#4c3d68","#352b50","#120f22"],g:["#1c1840","#4a3a7c"],nr:["#0a0820","#2a2154"],lit:"#ffd76a",wx:"spark",stars:.75,gar:["#ffd34d","#ff2e93","#22e6ff","#7cff6b"],fire:1,city:1,min:"#63ffb0"},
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
  if(m===12&&n===31||m===1&&n===1)return"newyear";if(m===2&&n===22||m===9&&n>21&&n<25)return"national";return m===12||m<3?(n%3===2?"snow":"rain"):m<6?"spring":m<10?"summer":"autumn"};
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
 /* the sky, dithered from colour to colour, with the band of the Milky Way across it and the stars that never blink */
 const heaven=(P,W,h,hz)=>canvas(W,h,(px,x)=>{const d=x.createImageData(W,h),a=d.data,S=P.sky.map(hex),R=rnd(77),N=26,st=(t,k)=>{t=Math.min(1,Math.max(0,t));const i=t<.58?0:1,u=i?(t-.58)/.42:t/.58;return S[i][k]+(S[i+1][k]-S[i][k])*u};
  const v=(X,Y)=>{const n=Math.sin(X*12.9898+Y*78.233)*43758.5453;return n-Math.floor(n)},nz=(X,Y)=>{const i=Math.floor(X),j=Math.floor(Y),u=X-i,w=Y-j,s=q=>q*q*(3-2*q),A=v(i,j),B=v(i+1,j),C=v(i,j+1),D=v(i+1,j+1);return(A+(B-A)*s(u))*(1-s(w))+(C+(D-C)*s(u))*s(w)};
  for(let y=0;y<h;y++)for(let X=0;X<W;X++){const b=(B4[(y&3)*4+(X&3)]+.5)/16-.5,t=Math.min(1,y/hz),q=Math.floor(t*N+b+.5)/N,i=(y*W+X)*4;
   const c=(X-W*.62)*.62+(y-hz*.34)*.79,mw=Math.exp(-c*c/(2*Math.pow(Math.min(W,hz)*.13,2)))*(.35+.9*nz(X/13+7,y/13))*(1-t)*P.stars,g=mw>.5+b*.5?1:mw>.28+b*.4?.5:0;
   for(let k=0;k<3;k++)a[i+k]=st(q,k)+g*[20,18,34][k];a[i+3]=255;
   if(!P.cloud&&mw>.3&&v(X,y)>.965)for(let k=0;k<3;k++)a[i+k]=Math.min(255,a[i+k]+90)}
  x.putImageData(d,0,0);const n=W*h/210*P.stars|0;for(let i=0;i<n;i++){const X=R()*W|0,Y=Math.pow(R(),1.35)*hz*.86|0,q=R();px(q<.6?"rgba(190,202,255,.42)":q<.9?"rgba(220,228,255,.7)":"#fff0c8",X,Y,1,1)}});
 /* clouds with a lit back and a dark belly */
 const clouds=(P,seed,z,al)=>canvas(TILE,60,px=>{const R=rnd(seed),L=hex(P.sky[2]),D=hex(P.sky[1]),m=(u,a)=>"rgba("+[0,1,2].map(k=>Math.round(D[k]+(L[k]+60-D[k])*u)).join(",")+","+a+")",n=P.cloud?9:4;
  for(let i=0;i<n;i++){const x=i*TILE/n+R()*22,y=24+R()*20|0,w=(26+R()*40)*z|0,B=[];for(let k=0;k<6;k++)B.push([w*(k+.5)/6+R()*4,(3+Math.sin((k+.5)/6*Math.PI)*(5+R()*6))*z]);
   for(let a=-10;a<w+10;a++){let t=0;B.forEach(([c,r])=>{const q=r*r-(a-c)*(a-c);if(q>0)t=Math.max(t,Math.sqrt(q))});t=Math.round(t);if(!t)continue;const X=(((x+a)|0)%TILE+TILE)%TILE,b=2+(a*7%3);
    px(m(.34,al),X,y-t,1,t+b);px(m(1,al),X,y-t,1,t>6?2:1);for(let q=2;q<t;q++)if((a+q)%2===0&&q<t*.55)px(m(.72,al*.8),X,y-t+q,1,1);if(a%2)px(m(.12,al),X,y+b-1,1,1)}}});
 /* the moon of tonight: seas, craters, and a halo in rings of dots */
 const moon=(P,k)=>canvas(73,73,px=>{const c=Math.cos(k*Math.PI*2),r=15,o=36;for(let y=-o;y<=o;y++)for(let x=-o;x<=o;x++){const d=Math.sqrt(x*x+y*y),b=(B4[(y&3)*4+(x&3)]+.5)/16;if(d>r){const g=Math.pow(Math.max(0,1-(d-r)/(o-r)),2)*.62;if(g>b*.9)px("rgba(255,232,180,"+(P.cloud?.09:.15)+")",x+o,y+o,1,1);continue}
   const w=Math.sqrt(r*r-y*y),on=k<.5?x>c*w:x<-c*w,sea=[[4,-4,4.5],[-5,-2,4],[-3,6,3.4],[6,5,2.6],[0,-9,2.4]].some(([a,e,q])=>(x-a)*(x-a)+(y-e)*(y-e)<q*q+b*3-1.5),cr=[[9,-1],[-9,4],[2,11],[-7,-8],[8,-8],[1,2]].some(([a,e])=>Math.abs(x-a)+Math.abs(y-e)<2);
   px(on?(cr?"#c9ab74":sea?"#e6cf9c":d>r-1.6?"#ffe6b0":"#fff4d6"):d>r-1.4?"rgba(150,160,215,.5)":"rgba(92,100,150,.42)",x+o,y+o,1,1)}
  if(P.fan)[[0,0],[-1,0],[1,0],[0,-1],[0,1],[0,-2],[0,2],[-2,0],[2,0],[-3,0],[3,0],[0,3],[0,-3]].forEach(q=>px("#fff6c9",(k<.5?28:44)+q[0],33+q[1],1,1))});
 /* a second line of cliffs, paler, for the depth of the desert */
 const haze=P=>canvas(TILE,H,px=>{const a=hex(P.sky[2]),b=hex(P.far[1]),c="rgb("+a.map((q,i)=>Math.round(q*.52+b[i]*.48)).join(",")+")",e="rgb("+a.map((q,i)=>Math.round(q*.72+b[i]*.34)).join(",")+")",R=rnd(97);let x=0,h=44;while(x<TILE){const w=44+R()*70|0,n=x+w>TILE-40?44:34+R()*30|0;for(let i=0;i<w&&x<TILE;i++,x++){const u=Math.max(0,(i-w+9)/9),t=Math.round(h+(n-h)*u*u);px(c,x,H-t,1,t);px(e,x,H-t,1,1);if((x*13)%17<2)px(e,x,H-t+3,1,5)}h=n}});
 /* the towers of new Riyadh behind the old town: the one with the hole, the one with the ball, and the glass quarter */
 const city=P=>{const T=[],N=[];const c=canvas(TILE,128,(px,X2)=>{const D="#120f2c",M="#231d4c",E="#3c3378",R=rnd(5),win=(x,y,w,h,d)=>{for(let j=y+3;j<y+h-2;j+=3)for(let i=x+1;i<x+w-1;i+=2){const q=R();if(q<d)px(q<d*.2?"#9fe8ff":q<d*.34?"#ff9ad0":"#ffd98a",i,j,1,1)}},box=(x,w,h,d)=>{px(M,x,128-h,w,h);px(E,x,128-h,1,h);px(D,x+w-2,128-h,2,h);win(x,128-h,w-1,h,d===undefined?.34:d)};
   for(let x=0;x<TILE;){const w=8+R()*15|0,h=16+R()*26|0;box(x,Math.min(w,TILE-x),h,.26);x+=w+(R()*3|0)}
   for(const o of[70,310]){ // the one with the hole at its top
    for(let i=0;i<104;i++){const u=i/104,w=Math.round(12+9*Math.sin(Math.min(1,u*1.25)*Math.PI/2)*(.55+.45*u)),X=o-(w>>1),y=24+i;const g=i<30?Math.round(Math.sqrt(1-Math.pow(i/30,2))*w*.36):0;px(M,X,y,w,1);px(E,X,y,1,1);px(D,X+w-2,y,2,1);if(g)X2.clearRect(o-g,y,g*2+1,1);else if(i%3===0)for(let q=X+2;q<X+w-2;q+=2)if(R()<.42)px("#ffd98a",q,y,1,1)}
    px("#9fe8ff",o-7,24,15,1);N.push([o-7,24,1],[o+7,24,1]);T.push([o,26])}
   for(const o of[128,372]){ // the slim one with the golden ball
    for(let i=0;i<92;i++){const w=1+Math.round(i*.19),y=36+i;if(i>16&&i<25)continue;px(M,o-(w>>1),y,w,1);px(E,o-(w>>1),y,1,1);if(i>27&&i%3===0)for(let q=o-(w>>1)+1;q<o+(w>>1);q+=2)if(R()<.5)px("#ffd98a",q,y,1,1)}
    for(let y=-4;y<=4;y++)for(let X=-4;X<=4;X++)if(X*X+y*y<19)px((X+y)&1?"#ffb52e":X<0?"#ffe9a0":"#c8811e",o+X,56+y,1,1);px("#ffe9a0",o,28,1,8);N.push([o,27,1]);T.push([o,56])}
   [[190,15,70],[207,12,86],[221,17,62],[240,11,78],[430,14,74],[446,12,60],[20,13,58]].forEach(([x,w,h],i)=>{box(x,w,h,.46);for(let k=0;k<w;k++)px(M,x+k,128-h-(i&1?k>>1:(w-k)>>1),1,(i&1?k>>1:(w-k)>>1)+1);N.push([x+(i&1?w-1:0),128-h-(w>>1)-1,1])})});return{c,T,N}};
 /* light that spills round a window: dots, thinner as they go */
 const glow=(L,P,w,h,r)=>canvas(w,h,px=>L.forEach(([x,y,a,b,c])=>{const q=hex(c||P.lit),X=x+(a>>1),Y=y+(b>>1);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.sqrt(i*i+j*j)/r,k=(B4[((Y+j)&3)*4+((X+i)&3)]+.5)/16;if(d<1&&(1-d)*(1-d)>k*.75)px("rgba("+q.join(",")+",.16)",X+i,Y+j,1,1)}}));
 /* a palm close to the eye, black against the light, its leaves in four positions of the wind */
 const bigpalm=P=>[0,1,2,1].map(f=>canvas(110,150,px=>{const D=P.nr[0],E=P.snow||P.nr[1],cx=i=>54+Math.sin(i/104*1.25)*17-4;for(let i=0;i<104;i++){const X=cx(i)|0,w=i<8?8:5;px(D,X-(w>>1),149-i,w,1);if(i%4<2)px(E,X-(w>>1),149-i,1,1);if(i%5===0)px(D,X-(w>>1)-1,149-i,w+2,2)}
  const X0=cx(104),Y0=46;for(let k=0;k<11;k++){const a=-Math.PI*(.02+k/10*.96),l=40+((k*7)%5)*3,dr=(f-1)*.035;let x=X0,y=Y0;for(let i=0;i<l;i++){const u=i/l,A=a+dr*u*2;x+=Math.cos(A)*(1-u*.12);y+=Math.sin(A)*(1-u*.7)+u*u*1.5;px(D,x,y,2,2);if(i>4){const q=Math.round(9*Math.sin(Math.min(1,u*1.15)*Math.PI)+1);if(i%2)px(D,x,y,1,q+1);else px(D,x+(Math.cos(a)>0?-1:1),y,1,q>>1)}if(i%6===2&&k>2&&k<9)px(E,x,y-1,1,1)}}
  for(let i=0;i<26;i++)px(P.dates||P.lit==="#ffc861"?"#c8702a":D,X0-7+(i*5)%15,Y0+4+(i*3)%9,2,2)}));
 /* a lantern of Ramadan: ring, dome, coloured glass, foot */
 const fanoos=(a,b)=>px=>{const G="#d8a13a",D="#8a5f1e";px(G,8,0,1,2);px(G,7,1,3,1);px(D,6,3,5,1);px(G,5,4,7,1);px(G,4,5,9,1);px(D,3,6,11,1);for(let y=7;y<18;y++){const e=y<9?1:y>15?1:0;px(a,3+e,y,11-e*2,1);px(b,7,y,3,1);px(G,2+e,y,1,1);px(G,14-e,y,1,1);px(D,6,y,1,1);px(D,10,y,1,1)}px("#fff6c9",8,10,1,5);px("#ffd34d",7,12,3,3);px(D,3,18,11,1);px(G,4,19,9,1);px(G,6,20,5,1);px(D,7,21,3,1);px(G,8,22,1,3);px(G,7,24,3,1)};
 const garland=P=>px=>{for(let x=0;x<120;x++){const y=2+Math.round(Math.sin(x/120*Math.PI)*9);px("#4a3a5a",x,y,1,1);if(x%12===6){const c=P.gar[(x/12|0)%P.gar.length];if((x/12|0)%2&&!P.flag){px("#d8a13a",x-1,y+1,3,1);px(c,x-1,y+2,3,3);px("#fff6c9",x,y+3,1,1);px("#d8a13a",x,y+5,1,1)}else for(let i=0;i<5;i++)px(c,x-3+Math.ceil(i/2)+(i>3?1:0),y+1+i,Math.max(1,7-i*1.6|0),1)}}};
 /* small pictures for the drones: any text of digits, a dallah, a palm, a heart */
 const DG={"0":"0110100110011001100110010110","1":"0010011000100010001000100111","2":"0110100100010010010010001111","3":"1110000100010110000100011110","4":"1001100110011111000100010001","5":"1111100010001110000100011110","6":"0110100010001110100110010110","7":"1111000100010010010001000100","8":"0110100110010110100110010110","9":"0110100110010111000100010110",":":"0000001000100000001000100000"," ":"0"};
 const dots=(s,z)=>{const o=[];let x=0;for(const c of String(s)){const g=DG[c]||"";for(let i=0;i<g.length;i++)if(g[i]==="1")o.push([(x+i%4)*z,(i>>2)*z]);x+=5}const w=(x-1)*z,h=7*z;return o.map(q=>[q[0]-w/2,q[1]-h/2])};
 const SHAPE={heart:["01100110","11111111","11111111","11111111","01111110","00111100","00011000"],dallah:["0000100000","0001110000","0001110001","0111111011","1001111110","1001111100","0111111000","0001110000","0011111000","0111111100"],palm:["0110001100","1111011110","1001111001","0011111100","0110110110","0000110000","0000110000","0001100000","0001100000","0011110000"],star:["00010000","00010000","01111100","00111000","01101100","01000100"]};
 const shape=(k,z)=>{const S=SHAPE[k];if(!S)return dots(k,z);const o=[],w=S[0].length*z,h=S.length*z;S.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==="1")o.push([x*z-w/2,y*z-h/2])}));return o};
 const lamps=()=>L;
 return{LOOK,TILE,H,B4,hex,rnd,canvas,auto,phase,cliffs,town,near,lights,cara,heaven,clouds,moon,haze,city,glow,bigpalm,fanoos,garland,shape,dots,lamps}})();
