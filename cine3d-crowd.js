"use strict";
/* ===== the people of the place (used by cine3d-life.js) =====
   Everybody who has nothing to do with the story: who walks by with his shopping, the man who sells tea on his coals, the boys and their football, the queue at the
   chicken shop. A set says who is there:
     E.walks=[{p:[[x,z],…] the way, v, gap, y, seed, h: how tall (1 = 1.9 m), k:"man woman worker kid" who, u: what some of them carry}]
     E.acts=[[name, x, z, turn, {h, y, …}], …]      a little scene of its own (ACT below)
   A person is a body, a head, two arms and two legs. Every kind of part is one instanced mesh for the whole street, so forty people cost about as much to draw as
   one hero, and like the film itself where each one is, and what he does, depends on nothing but the time.
   They keep out of the story: whoever would touch somebody of the film, at any moment of it, stayed at home today. */
const CCROWD=(()=>{
const PI=Math.PI,{sin,cos,abs,max,min,floor:fl,hypot,atan2,round}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)},two=f=>{f(1);f(-1)};
const INK=0x2a2440,RED=0xd3262b,GREEN=0x2f9a5a,BLUE=0x2f6fd8,YEL=0xf5c518,ORG=0xf07a1e,CREAM=0xf6efe0,WOOD=0xb9743a,WOOD2=0x7e4a28,GOLD=0xdba83a,STEEL=0xc4cad2,X=[PI/2,0,0];
const SKIN=[0xc98a5a,0xd9a070,0xa8703f,0xe0b088,0x8a5a38];
/* ---------- the parts. Everybody looks along +z; feet at 0, neck at NK, the top of the head at about 1.9 ---------- */
const NK=1.2,SH=1.07,SW=.235,HP=.6;
const face=(B,k,o)=>{o=o||{};const s=SKIN[k];B.sp(.245,s,[0,.26,.03],[1,1.06,.96]);two(q=>{B.sp(.068,0xffffff,[q*.095,.29,.215],[1,1.15,.6]);B.sp(.034,0x1c1420,[q*.09,.29,.252],[1,1.2,.6]);B.bx(.1,.026,.03,o.b||0x2a1a14,[q*.1,.385,.225],[0,0,q*-.12])});B.sp(.045,MD3.shade(s,-.1),[0,.225,.275],[1,1,1]);
 if(o.beard){B.sp(.19,o.beard,[0,.1,.09],[1,.72,.95]);B.bx(.15,.035,.04,o.beard,[0,.17,.25])}else B.bx(.09,.022,.03,0x9a4038,[0,.145,.245])};
const cloth=(B,c)=>{B.sp(.29,c,[0,.33,-.055],[1,.98,.96]);B.rb(.5,.52,.13,.06,c,[0,.02,-.21],[.06,0,0]);two(q=>B.rb(.13,.5,.3,.06,c,[q*.245,.06,-.05],[0,0,q*.1]))},agal=B=>{B.to(.247,.033,INK,[0,.45,-.03],[PI/2-.12,0,0],0);B.to(.24,.03,INK,[0,.5,-.035],[PI/2-.12,0,0],0)};
const chk=(a,b)=>(x,y,z)=>(fl(x*17+40)+fl(y*17+40)+fl(z*17+40))%2?a:b;
const HEAD={
 shem:B=>{face(B,0,{beard:0x2a1a14});cloth(B,chk(0xd8403f,0xf6e2dc));agal(B)},
 ghut:B=>{face(B,1,{beard:0x3a2418});cloth(B,0xfbfbff);agal(B)},
 old:B=>{face(B,1,{beard:0xeeeef2,b:0xe2e2ea});cloth(B,0xfbfbff)},
 taq:B=>{face(B,2,{beard:0x2a1a14});B.sp(.262,0xffffff,[0,.32,-.01],[1,.9,1]);two(q=>B.sp(.06,SKIN[2],[q*.25,.25,0]))},
 hair:B=>{face(B,2,{});B.sp(.262,0x1f1418,[0,.32,-.03],[1,.92,.98]);two(q=>B.sp(.06,SKIN[2],[q*.25,.25,0]))},
 cap:B=>{face(B,2,{});B.sp(.268,ORG,[0,.33,-.02],[1,.86,1]);B.rb(.3,.04,.22,.02,ORG,[0,.38,.28]);two(q=>B.sp(.06,SKIN[2],[q*.25,.25,0]))},
 hij:B=>{B.sp(.3,0x2b2740,[0,.27,-.045],[1,1.05,.95]);B.sp(.225,SKIN[3],[0,.26,.075],[.92,1.02,.86]);two(q=>{B.sp(.062,0xffffff,[q*.088,.285,.245],[1,1.2,.6]);B.sp(.033,0x1c1420,[q*.083,.285,.28],[1,1.25,.6]);B.bx(.09,.022,.03,0x2a1a14,[q*.09,.375,.25])});B.bx(.08,.026,.03,0xc0404a,[0,.14,.255]);B.la([[.34,-.24],[.3,-.05],[.2,.1],[0,.12]],0x2b2740,[0,0,0],"",12)},
 boy:B=>{face(B,3,{});B.sp(.262,0x2a1a14,[0,.33,-.03],[1,.9,.98]);for(let i=0;i<5;i++)B.sp(.07,0x2a1a14,[-.16+i*.08,.47,.13]);two(q=>B.sp(.06,SKIN[3],[q*.25,.25,0]))},
 girl:B=>{face(B,3,{});B.sp(.266,0x3a2016,[0,.33,-.03],[1,.92,.98]);two(q=>{B.sp(.115,0x3a2016,[q*.31,.33,-.06],[.9,1.2,.9]);B.sp(.05,0xff5aa0,[q*.25,.4,-.05])});B.bx(.3,.05,.06,0x3a2016,[0,.45,.2])}};
const BODY={
 robe:B=>{B.la([[0,.13],[.31,.13],[.3,.2],[.275,.55],[.235,.95],[.225,1.08],[.15,1.19],[0,1.24]],0xffffff,null,"",16,null,[1,1,.82]);B.bx(.035,.42,.03,0xe2e4ee,[0,.98,.19],[-.06,0,0]);B.rb(.2,.07,.16,.03,0xeef0f6,[0,1.2,.04])},
 abaya:B=>{B.la([[0,.05],[.38,.05],[.35,.2],[.29,.6],[.235,.95],[.225,1.08],[.15,1.19],[0,1.24]],0xffffff,null,"",16,null,[1,1,.84]);for(let i=0;i<4;i++)B.bx(.03,.95,.03,0xb8b8c8,[-.15+i*.1,.55,.25-abs(i-1.5)*.02],[-.1,0,0])},
 shirt:B=>{B.rb(.46,.62,.29,.1,0xffffff,[0,.9,0]);B.rb(.42,.2,.27,.07,0x3a4058,[0,.6,0]);B.rb(.2,.08,.18,.03,0xffffff,[0,1.21,.02]);B.bx(.03,.4,.02,0xd8dae4,[0,.98,.15])},
 dress:B=>{B.la([[0,.3],[.4,.3],[.38,.36],[.24,.78],[.2,1.05],[.14,1.18],[0,1.22]],0xffffff,null,"",16);B.to(.235,.03,0xfff0f6,[0,.8,0],X,0)},
 /* he sits cross-legged on the ground */
 floor:B=>{B.sp(.42,0xffffff,[0,.16,.12],[1.15,.42,.95]);B.la([[0,.1],[.3,.1],[.27,.4],[.225,.66],[.15,.77],[0,.82]],0xffffff,null,"",16,null,[1,1,.84]);two(q=>B.rb(.17,.1,.28,.04,0x5a3a28,[q*.2,.06,.44],[0,q*.9,0]))},
 /* and on a chair whose seat is half a metre up */
 chair:B=>{B.la([[0,.44],[.28,.44],[.26,.7],[.23,1.0],[.225,1.08],[.15,1.19],[0,1.24]],0xffffff,null,"",16,null,[1,1,.84]);B.rb(.46,.26,.56,.11,0xffffff,[0,.6,.24]);B.rb(.44,.52,.2,.08,0xffffff,[0,.37,.45]);two(q=>B.rb(.15,.1,.3,.04,0x5a3a28,[q*.12,.06,.5]))}};
const PART={arm:B=>B.cp(.074,.3,0xffffff,[0,-.2,0]),hand:B=>B.sp(.072,0xffffff,[0,-.455,0],[.9,1.15,.9]),leg:B=>B.cp(.082,.34,0xffffff,[0,-.25,0]),shoe:B=>B.rb(.16,.12,.3,.05,0x4a3428,[0,-.54,.05])};
/* what they carry: in the hand (it hangs from there), or with the whole body (b:1) */
const CARRY={
 bag:{f:B=>{B.rb(.3,.36,.16,.05,0xffffff,[0,-.72,0]);B.to(.09,.014,0xe8e8f0,[0,-.53,0],null,PI)}},
 cup:{f:B=>{B.cy(.055,.04,.12,0xfff6e4,[0,-.5,.07],[-PI/2,0,0],"",10);B.cy(.046,.046,.02,0x8a3a14,[0,-.5,.135],[-PI/2,0,0],"",10)}},
 phone:{f:B=>{B.rb(.1,.19,.03,.015,0x23203c,[0,-.52,.06],[-1.2,0,0]);B.bx(.08,.15,.01,0x9af0ff,[0,-.505,.085],[-1.2,0,0],"e")}},
 box:{f:B=>{B.rb(.34,.16,.24,.03,0x2f8fd0,[0,-.5,.12],[-1.3,0,0]);B.rb(.18,.06,.14,.03,0xffffff,[0,-.47,.22],[-1.3,0,0])}},
 broom:{b:1,f:B=>{B.cy(.022,.022,1.35,WOOD,[.04,.72,.42],[-.42,0,.05],"",6);B.rb(.44,.18,.12,.04,0xe0b040,[.06,.1,.7],[-.42,0,0])}},
 brolly:{b:1,f:B=>{B.cy(.016,.016,1.3,INK,[.22,1.55,.12],null,"",6);B.la([[0,.3],[.3,.24],[.6,.06],[.68,-.04],[.6,.0],[0,.2]],0xffffff,[.12,2.05,.05],"",10)}},
 bal:{b:1,f:B=>{B.tu([[.3,.75,.1],[.36,1.6,.05],[.32,2.35,0]],.01,0xffffff,null,null,"",6,4);B.sp(.26,0xffffff,[.32,2.62,0],[1,1.18,1]);B.cn(.05,.07,0xffffff,[.32,2.3,0])}},
 cart:{b:1,f:B=>{const c=0xb8c0cc;[.5,.62,.74,.86,.98].forEach(y=>{two(s=>B.bx(.02,.02,.86,c,[s*.3,y,.92]));B.bx(.6,.02,.02,c,[0,y,1.35]);B.bx(.6,.02,.02,c,[0,y,.5])});for(let i=0;i<6;i++)B.bx(.02,.5,.02,c,[-.3+i*.12,.74,1.35]);B.bx(.6,.03,.86,c,[0,.48,.92]);B.bx(.66,.05,.05,RED,[0,1.02,.42]);two(s=>two(q=>{B.cy(.07,.07,.05,INK,[s*.26,.08,.92+q*.36],[0,0,PI/2],"",8);B.bx(.03,.4,.03,c,[s*.26,.3,.92+q*.36])}));[[-.12,.62,.75,GREEN],[.12,.66,.95,ORG],[-.08,.64,1.12,RED],[.14,.6,.7,YEL]].forEach(([x,y,z,q])=>B.rb(.22,.3,.2,.04,q,[x,y,z]))}},
 bike:{b:1,f:B=>{two(s=>{B.to(.33,.035,INK,[0,.34,s*.52],[0,PI/2,0],0);B.cy(.05,.05,.1,STEEL,[0,.34,s*.52],[0,0,PI/2],"",8)});const t=(a,b)=>B.tu([a,b],.028,RED,null,null,"",3,6);t([0,.34,-.52],[0,.78,-.2]);t([0,.34,-.52],[0,.34,-.02]);t([0,.34,-.02],[0,.78,-.2]);t([0,.34,-.02],[0,.84,.38]);t([0,.78,-.2],[0,.84,.38]);t([0,.34,.52],[0,1.02,.36]);B.bx(.5,.04,.04,INK,[0,1.04,.36]);B.rb(.17,.07,.28,.03,INK,[0,.82,-.22])}}};
/* who they are */
const LOOK={
 man:r=>({b:"robe",hd:["shem","ghut","shem","taq","ghut","old"][fl(r(1)*6)],c:[0xffffff,0xfbf8ee,0xffffff,0xe9e2d0,0xc8d0dc][fl(r(2)*5)],lc:0xffffff}),
 woman:r=>({b:"abaya",hd:"hij",c:[0x2b2740,0x2b2740,0x3a3450,0x4a3c58][fl(r(2)*4)],lc:0x2b2740,sk:3}),
 worker:r=>({b:"shirt",hd:["taq","hair","cap"][fl(r(1)*3)],c:[0x4a8ad0,0xe8c04a,0x7ab070,0xf4f4f8][fl(r(2)*4)],lc:0x4a5270,sk:2}),
 kid:r=>r(3)<.4?{b:"dress",hd:"girl",c:[0xff8ac0,0xffd23a,0x8ad0ff,0xa06ad8][fl(r(2)*4)],lc:SKIN[3],sk:3,kid:1}:{b:"shirt",hd:"boy",c:[RED,BLUE,GREEN,ORG,0xffffff][fl(r(2)*5)],lc:0x3a4a7a,sk:3,kid:1}};
const KID=.68;
/* ---------- poses: they fill o ---------- */
const idle=(o,t,k)=>{o.bob=sin(t*1.7+k)*.008;o.roll=sin(t*.8+k*2)*.018;o.hy=sin(t*.43+k*3)*.45*sm(abs(sin(t*.21+k))*2-.5);o.al=.06+sin(t*1.1+k)*.05;o.ar=.06-sin(t*1.1+k)*.05;o.zl=.13;o.zr=.13};
const walk=(o,s,k)=>{const f=s*3.35+k,u=sin(f);o.bob=abs(cos(f))*.035;o.lean=.05;o.roll=u*.03;o.ll=u*.62;o.lr=-u*.62;o.al=-u*.55;o.ar=u*.55;o.zl=o.zr=.1};
const talk=(o,t,k)=>{idle(o,t,k);const w=sm(sin(t*.55+k*1.9)*1.6+.2);o.ar=-1.05*w+sin(t*6+k)*.22*w+.05;o.zr=.13+.2*w;o.hx=sin(t*3.1+k)*.07;o.hy*=.4};
const holds=(o,t,k)=>{o.ar=-1.05-.75*sm(sin(t*.7+k)*3-2);o.zr=-.12;if(o.ar<-1.4)o.hx=-.12};
/* ---------- the little scenes. K: {B(name,f): something that stands there, sign(…), who(look,x,z,a,pose,more), puff(x,y,z,s), rnd, h, o} in the scene's own metres ---------- */
const chairM=(B,x,z,a,c)=>{const g=(w,h,d,p)=>B.rb(w,h,d,.02,c||0xf4f6fb,[x+p[0]*cos(a)+p[2]*sin(a),p[1],z-p[0]*sin(a)+p[2]*cos(a)],[0,a,0]);g(.56,.07,.54,[0,.45,.02]);g(.56,.62,.06,[0,.8,-.27]);two(s=>{g(.06,.05,.5,[s*.29,.7,0]);two(q=>g(.06,.46,.06,[s*.25,.23,q*.22]));g(.06,.26,.06,[s*.29,.58,.22])})};
const shade=(B,x,z,h,r,c1,c2)=>{B.cy(.035,.035,h,0xe8e8ee,[x,h/2,z],null,"",8);const n=8,q=k=>k%2?c1:c2;B.la([[0,.42],[.35,.36],[.7,.22],[1,0],[.96,-.03],[0,.3]].map(p=>[p[0]*r,p[1]*r]),(a,b,c)=>q(fl((atan2(c-z,a-x)+PI)/(2*PI)*n+.001)),[x,h-.36*r,z],"",16);for(let i=0;i<16;i++){const a=i*PI/8;B.rb(r*.38,.14,.02,.01,q(fl(i/2)),[x+cos(a)*r*.96,h-.38*r-.06,z+sin(a)*r*.96],[0,-a+PI/2,0])}B.sp(.06,GOLD,[x,h+.06*r,z])};
const pot=(B,x,y,z,s,c)=>{B.la([[0,0],[.16,0],[.2,.1],[.17,.24],[.09,.3],[.1,.33],[0,.38]],c,[x,y,z],"s",12,null,s);B.tu([[x+.16*s,y+.1*s,z],[x+.3*s,y+.18*s,z],[x+.34*s,y+.3*s,z]],.03*s,c,null,null,"s",6,6);B.to(.1*s,.018*s,c,[x-.18*s,y+.17*s,z],null,0,"s")};
const ACT={
 tea:{hx:1.75,hz:1.05,make(K){K.B("tea",B=>{B.rb(1.5,.1,.72,.03,WOOD2,[0,.42,0]);two(s=>two(q=>B.bx(.08,.4,.08,WOOD2,[s*.65,.2,q*.28])));B.bx(1.5,.3,.04,RED,[0,.27,.36]);for(let i=0;i<7;i++)B.pr([[-.1,0],[.1,0],[0,-.14]],.02,0,i%2?YEL:CREAM,[-.6+i*.2,.41,.385]);B.rb(.9,.1,.42,.03,0x4a4a56,[-.22,.52,0]);for(let i=0;i<20;i++)B.sp(.055,i%3?0xff6a1a:0x3a2a2a,[-.6+(i%7)*.125,.58,-.12+fl(i/7)*.12],null,i%3?"e":"");[-.5,-.2,.08].forEach((x,i)=>pot(B,x,.6,0,1-.12*i,i===1?0x2f8f8a:0x3a3654));for(let i=0;i<8;i++){B.cy(.045,.035,.1,0xfff2dc,[.36+(i%4)*.11,.52,-.1+fl(i/4)*.16],null,"",8);B.cy(.038,.038,.02,0xb0501a,[.36+(i%4)*.11,.57,-.1+fl(i/4)*.16],null,"",8)}
    two(s=>B.cy(.03,.03,1.75,WOOD2,[s*.62,.88,-.4],null,"",6));B.rb(1.5,.56,.06,.03,0x5a2f20,[0,1.86,-.4]);two(s=>B.sp(.07,0xffe08a,[s*.7,2.2,-.36],null,"e"));B.rb(.4,.3,.4,.05,0x9a2a30,[-1.35,.15,.1])});
   K.sign("tea",1.38,.46,"شاي جمر","#5a2f20","#ffe08a",[0,1.86,-.36]);
   K.who({b:"robe",hd:"taq",c:0xe9e2d0,lc:0xffffff},.1,-.72,0,(o,t)=>{idle(o,t,1);o.ar=-1.05+sin(t*7)*.16*sm(sin(t*.6)*2);o.zr=.1;o.al=-.8;o.zl=-.1;o.hx=.16});
   K.who(LOOK.man(K.r(5)),1.35,.2,-1.75,(o,t)=>{idle(o,t,4);holds(o,t,1)},{pr:"cup"});
   K.who({b:"floor",hd:"old",c:0xffffff},-1.35,.12,1.35,(o,t)=>{talk(o,t,2);o.y=.28*K.h},{});
   [0,.33,.66].forEach(q=>K.puff((t,o)=>{const u=(t*.42+q)%1;o.x=-.45+sin(u*5+q*9)*.07;o.y=.98+u*.85;o.z=0;o.s=.05+u*.1;o.s*=sm((1-u)*3)}))}},
 corn:{hx:1.15,hz:1.0,make(K){K.B("corn",B=>{B.rb(1.5,.62,.8,.05,RED,[0,.82,0]);B.bx(1.52,.14,.82,YEL,[0,1.02,0]);B.rb(1.6,.07,.9,.03,0xe8ecf4,[0,1.17,0],null,"s");two(s=>{B.to(.3,.05,INK,[s*.5,.36,.44],null,0);for(let k=0;k<4;k++)B.bx(.56,.03,.03,STEEL,[s*.5,.36,.44],[0,0,k*PI/4])});B.cy(.24,.2,.24,0xb8c0cc,[-.4,1.32,0],null,"s",14);for(let i=0;i<9;i++){const x=.02+(i%5)*.15,z=-.18+fl(i/5)*.26;B.cp(.055,.2,(a,y,q)=>(fl(a*40)+fl(q*40))%2?0xffd23a:0xf0b020,[x,1.26,z],[PI/2,0,.15]);B.cp(.05,.08,0x6fb04a,[x,1.25,z-.17],[PI/2,0,.15])}shade(B,.1,-.3,2.75,1.15,RED,0xfffaf0)});
   K.sign("corn",1.36,.36,"بليلة وذرة","#d3262b","#fff",[0,.76,.41]);K.who({b:"shirt",hd:"cap",c:0xffffff,lc:0x4a5270,sk:2},-.1,-.72,0,(o,t)=>{idle(o,t,1);const w=sm(sin(t*.9)*2);o.ar=-1.2-.9*w*0+sin(t*5)*.2;o.zr=.05;o.al=-1.1;o.zl=.25*w;o.hx=.12});
   K.who(LOOK.kid(K.r(1)),1.0,.62,-2.3,(o,t)=>{idle(o,t,3);const j=abs(sin(t*4.2))*sm(sin(t*.5)*3-1);o.bob=j*.16;o.al=o.ar=-2.4*sm(sin(t*.5)*3-1)});K.who(LOOK.kid(K.r(8)),-.95,.7,2.6,(o,t)=>{idle(o,t,6);o.ar=-1.4;o.hx=-.2});
   [0,.5].forEach(q=>K.puff((t,o)=>{const u=(t*.5+q)%1;o.x=-.4+sin(u*6+q*9)*.06;o.y=1.5+u*.7;o.z=0;o.s=(.06+u*.1)*sm((1-u)*3)}))}},
 melon:{hx:3.2,hz:1.9,make(K){K.B("melon",B=>{CTRAF.baked(B,"pickup",0xe8e4da,.74,[-.6,0,-.7]);const M=(x,y,z,r)=>{B.sp(r,(a,b,c)=>fl((atan2(c-z,a-x)+PI)*2.6)%2?0x1f6a34:0x57a84a,[x,y,z],[1.12,1,1])};
     for(let i=0;i<10;i++)M(-2.9+(i%5)*.42,1.08+(i%3)*.12,-1.05+fl(i/5)*.6,.23);for(let i=0;i<4;i++)M(1.7+i*.44,.22,.55,.23);for(let i=0;i<3;i++)M(1.92+i*.44,.58,.55,.22);for(let i=0;i<2;i++)M(2.14+i*.44,.92,.55,.21);
     B.rb(.8,.5,.5,.04,WOOD,[.55,.25,.85]);B.sp(.24,0x3f8a3a,[.4,.6,.85],[1,.55,1]);B.cy(.225,.225,.03,0xff4a50,[.4,.62,.85],null,"",16);B.sp(.24,0x3f8a3a,[.78,.6,.85],[1,.55,1]);B.cy(.225,.225,.03,0xff4a50,[.78,.62,.85],null,"",16);two(s=>B.cy(.025,.025,1.5,WOOD2,[-1.75+s*.72,1.9,.2],null,"",6));B.rb(1.75,.62,.05,.02,0xfff6dc,[-1.75,2.3,.2])});
   K.sign("melon",1.66,.54,"حبحب على السكين","#fff6dc","#c8202a",[-1.75,2.3,.235]);K.who(LOOK.man(K.r(3)),1.15,.1,.35,(o,t)=>{idle(o,t,1);const w=sm(sin(t*.8)*2);o.ar=-2.5*w+sin(t*9)*.3*w;o.zr=.2;o.hx=-.05});
   K.who(LOOK.man(K.r(6)),2.5,1.35,-2.7,(o,t)=>{idle(o,t,4);o.lean=.28;o.ar=-.85+sin(t*8)*.14*sm(sin(t*1.1)*2);o.al=-.3;o.hx=.2})}},
 veg:{hx:1.9,hz:1.15,make(K){K.B("veg",B=>{for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-1.2+i*.8,y=.36+r*.36,z=.42-r*.5,c=[[RED,0x57b24e,ORG,YEL],[0x8a3a8a,0xc8693f,0x9fd05a,0xe0508a]][r][i];B.rb(.76,.3,.52,.03,WOOD,[x,y,z],[.35,0,0]);for(let k=0;k<12;k++)B.sp(.095,c,[x-.27+(k%4)*.18,y+.17+(k>7?-.05:k>3?.0:.06),z-.16+fl(k/4)*.16])}B.rb(3.3,.24,.9,.03,WOOD2,[0,.12,.1]);two(s=>B.cy(.035,.035,2.3,0xe8e8ee,[s*1.6,1.15,-.5],null,"",8));for(let i=0;i<9;i++)B.bx(.395,.05,1.5,i%2?GREEN:0xfffaf0,[-1.58+i*.395,2.3,0],[.16,0,0]);B.cy(.02,.02,.4,INK,[1.2,2.0,.3],null,"",5);B.la([[0,0],[.2,.02],[.22,.08],[0,.05]],STEEL,[1.2,1.72,.3],"s",14)});
   K.who(LOOK.worker(K.r(3)),-.4,-.72,0,(o,t)=>{idle(o,t,1);const w=sm(sin(t*.7)*2.4);o.ar=-1.5*w;o.al=-1.2*(1-w);o.hx=.1});K.who(LOOK.woman(K.r(5)),.75,1.15,PI-.2,(o,t)=>{idle(o,t,4);o.lean=.16;o.ar=-1.0+sin(t*1.6)*.25;o.hx=.2},{pl:"bag"})}},
 chairs:{hx:1.35,hz:.8,make(K){K.B("chairs",B=>{chairM(B,-.8,0,.75);chairM(B,.8,0,-.75);B.cy(.3,.3,.04,0xf4f6fb,[0,.56,.25],null,"",16);B.cy(.04,.12,.55,0xe0e4ee,[0,.28,.25],null,"",8);pot(B,-.08,.58,.25,.55,0x2f8f8a);[[.12,.18],[.1,.36]].forEach(([x,z])=>{B.cy(.035,.028,.08,0xffffff,[x,.62,z],null,"",8);B.cy(.03,.03,.02,0xb0501a,[x,.66,z],null,"",8)})});
   K.who(Object.assign(LOOK.man(K.r(2)),{b:"chair"}),-.8,0,.75,(o,t)=>{talk(o,t,1)});K.who({b:"chair",hd:"old",c:0xffffff},.8,0,-.75,(o,t)=>{idle(o,t,5);holds(o,t,3);const q=sm(sin(t*.55+4.4)*2);o.lean=-.05-q*.05;o.hx=-.06+sin(t*8)*.05*q},{pr:"cup"})}},
 chat:{hx:1.0,hz:.8,make(K){const n=K.o.n||2;for(let i=0;i<n;i++){const a=i*2*PI/n+.5,L=(K.o.k||"man woman").split(" ");K.who((LOOK[L[i%L.length]]||LOOK.man)(K.r(i*4+1)),cos(a)*.62,sin(a)*.5,atan2(-cos(a),-sin(a)),(o,t)=>talk(o,t,i*2.3),i%2?{pl:"bag"}:{})}}},
 queue:{hx:.5,hz:0,size:o=>[.55,(o.n||5)*.46],make(K){const n=K.o.n||5;for(let i=0;i<n;i++){const r=K.r(i*5+2),k=r(4)<.3?"woman":r(4)<.45?"worker":"man";K.who(LOOK[k](r),(r(6)-.5)*.2,(i-(n-1)/2)*.9,PI,(o,t)=>{idle(o,t,i*1.7);if(i%3===1){o.ar=-1.25;o.zr=-.25;o.hx=.26;o.hy=0}else if(i%3===2){o.al=o.ar=.1;o.lean=sin(t*.7+i)*.03}},i%3===1?{pr:"phone"}:{})}}},
 sweep:{hx:1.5,hz:.6,make(K){K.who({b:"shirt",hd:"cap",c:ORG,lc:ORG,sk:2},0,0,0,(o,t)=>{const T=t*.35,u=T%2,q=u<1?u:2-u,d=u<1?1:-1,x=(q-.5)*2;o.x=x;o.a=d*PI/2;walk(o,x*1.1,0);o.lean=.16;o.ar=-.75+sin(t*3.4)*.2;o.al=-1.0+sin(t*3.4)*.2;o.zl=-.3;o.zr=-.1;o.tw=sin(t*3.4)*.22},{pb:"broom"})}},
 hawker:{hx:3.4,hz:.45,size:o=>[(o.w||3)+.4,.45],make(K){const w=K.o.w||3;K.who({b:"shirt",hd:"boy",c:0x7ab070,lc:0x4a5270,sk:3,kid:1},0,0,0,(o,t)=>{const P=2*w/.8,T=t%(2*P+4),q=T<P?T/P:T<P+2?1:T<2*P+2?1-(T-P-2)/P:0,mv=T<P||T>P+2&&T<2*P+2,d=T<P+2?1:-1;o.x=(q*2-1)*w;o.a=d*PI/2;if(mv)walk(o,o.x*1.5,0);else{o.a=0;idle(o,t,1);o.hx=-.15}o.ar=-1.5+sin(t*4)*.1;o.al=mv?o.al:-2.4+sin(t*9)*.3},{pr:"box"})}},
 sit:{hx:.5,hz:.5,make(K){K.who(Object.assign(LOOK[K.o.k||"man"](K.r(2)),{b:"chair"}),0,0,0,(o,t)=>{idle(o,t,1);o.y=K.o.up||0;if(K.o.ph!==0){o.ar=-1.2;o.zr=-.3;o.hx=.28;o.hy=0}},K.o.ph!==0?{pr:"phone"}:{})}},
 picnic:{hx:1.9,hz:1.4,make(K){K.B("picnic",B=>{for(let i=0;i<9;i++)B.bx(.4,.03,2.3,[0xa8262e,0xf0b428,0x1f4a3a,0xa8262e,0xfbf2de][i%5],[-1.6+i*.4,.03,0]);for(let i=0;i<18;i++)two(s=>B.bx(.04,.02,.16,0xfbf2de,[-1.7+i*.2,.03,s*1.22]));pot(B,.1,.05,.1,1.1,GOLD);B.cy(.12,.14,.42,RED,[-.35,.26,.2],null,"s",12);B.cy(.09,.12,.1,0xffffff,[-.35,.52,.2],null,"",12);B.cy(.3,.24,.07,0xf4f6fb,[.55,.08,.3],null,"",16);for(let i=0;i<9;i++)B.sp(.06,0x6a2f18,[.45+(i%3)*.1,.15,.2+fl(i/3)*.1],[1.4,.9,.9]);B.rb(.6,.36,.42,.05,0x2f7fd0,[1.35,.22,-.7]);B.rb(.62,.1,.44,.04,0xffffff,[1.35,.42,-.7])});
   [[-1.15,-.3,1.1,"man"],[.0,-.75,.0,"man"],[1.2,.25,-1.4,"woman"]].forEach(([x,z,a,k],i)=>K.who(Object.assign(LOOK[k](K.r(i*3+1)),{b:"floor"}),x,z,a,(o,t)=>{if(i===1){idle(o,t,3);holds(o,t,2)}else talk(o,t,i*2)},i===1?{pr:"cup"}:{}));
   if(!K.o.nk)K.who(LOOK.kid(K.r(9)),0,0,0,(o,t)=>{const a=t*1.15;o.x=cos(a)*2.3;o.z=sin(a)*1.75-.1;o.a=atan2(-sin(a)*2.3,cos(a)*1.75);walk(o,t*2.5,0);o.lean=.16;o.al=o.ar=-1.4+sin(t*8)*.25;o.zl=o.zr=.9},{pb:K.o.bal?"bal":""})}},
 /* four or five boys, a ball, and two stones for a goal: who has the ball kicks it to somebody else, and now and then at the keeper */
 football:{hx:3.4,hz:2.4,size:o=>[(o.w||6.4)/2+.3,(o.d||4.4)/2+.3],make(K){const w=K.o.w||6.4,d=K.o.d||4.4,n=K.o.n||5,D=1.25,r=K.rnd,C=[RED,RED,0x2f6fd8,0x2f6fd8,YEL,0x2f6fd8];
   K.B("goal",B=>two(s=>{for(let i=0;i<4;i++)B.lu(i+s+3,.25,[0xb8a890,0x9a8a78][i%2],[s*1.25,.1+i*.17,0],.17-.02*i);B.rb(.4,.3,.3,.08,s>0?RED:BLUE,[s*1.62,.15,.1])}),[0,0,-d/2]);
   const home=i=>i===0?[0,-d/2+.35]:[(((i-1)%2)*2-1)*w*.27+(r(i*7)-.5)*.5,-d*.02+fl((i-1)/2)*d*.3+(r(i*5)-.5)*.4],at=(i,t)=>{const h=home(i);return i===0?[sin(t*1.3)*.75,h[1]]:[h[0]+sin(t*.72+i*2.1)*w*.13,h[1]+cos(t*.9+i*1.3)*d*.1]};
   const shot=k=>((k%6)+6)%6===4,own=k=>{if(shot(k-1))return 0;let a=1+fl(r(k*7.3+3)*(n-1));if(a===own1(k-1))a=1+a%(n-1);return a},own1=k=>1+fl(r(k*7.3+3)*(n-1));
   const spot=k=>{const t=k*D,i=own(k),q=at(i,t);if(shot(k-1))return[sin(k*2.7)*.95,-d/2+.12,.55+r(k)*.5];return[q[0]+.12,q[1]+.24,.13]};
   const ball=(t,o)=>{const k=fl(t/D),u=t/D-k,a=spot(k),b=spot(k+1),v=1-Math.pow(1-u,shot(k)?1.5:1.9);o.x=a[0]+(b[0]-a[0])*v;o.z=a[1]+(b[1]-a[1])*v;o.y=a[2]+(b[2]-a[2])*v+sin(u*PI)*(shot(k)?.35:r(k*3)<.35?1.3:.18);o.r=t*9};
   for(let i=0;i<n;i++)K.who({b:"shirt",hd:i%4===3?"taq":"boy",c:C[i],lc:i%2?0xffffff:0x2a3050,sk:i%3?3:1,kid:1},0,0,0,(o,t)=>{const k=fl(t/D),u=t/D-k,q=at(i,t),e=at(i,t+.1),b=Q1;ball(t,b);o.x=q[0];o.z=q[1];o.a=atan2(b.x-q[0],b.z-q[1]);const v=hypot(e[0]-q[0],e[1]-q[1])*10;walk(o,t*2.6,i*1.7);const m=cl(v*.9,.25,1);o.ll*=m;o.lr*=m;o.lean=.1;o.al-=.4;o.ar-=.4;o.zl=o.zr=.35;
     const me=own(k)===i,nx=own(k+1)===i;let g=me?u*D:nx?(u-1)*D:9;if(g>-.28&&g<.3){const s=g<0?-sm((g+.28)/.28):-1+2.3*sm(g/.12);o.lr=g<.12?s*-.95*(g<0?-1:1)*(g<0?1:1):-1.2*(1-sm((g-.12)/.18));if(g<0)o.lr=.95*sm((g+.28)/.28);o.ll=.1;o.al=-.9;o.ar=.8;o.zl=.8}
     if(i===0&&shot(k)){const p=sm(u*1.4);o.al=o.ar=-2.6*p;o.zl=o.zr=.3;o.x+=(spot(k+1)[0]-o.x)*p*.75;o.roll=-(spot(k+1)[0])*.35*p;o.bob=sin(u*PI)*.25}
     else if(i&&shot(k-1)&&u<.85){o.al=o.ar=-2.8+sin(t*14)*.2;o.zl=o.zr=.35;o.bob=abs(sin(u*PI*2.4))*.24}});
   K.ball(ball)}},
 /* he waters the flowers in the middle of the roundabout */
 water:{hx:.7,hz:.7,make(K){K.who({b:"shirt",hd:"cap",c:ORG,lc:ORG,sk:2},0,0,0,(o,t)=>{idle(o,t,1);o.ar=-1.15+sin(t*.9)*.1;o.al=-.9;o.zl=-.3;o.tw=sin(t*.5)*.35});for(let i=0;i<10;i++)K.puff((t,o)=>{const u=(t*1.3+i/10)%1,a=sin((t-u*.4)*.5)*.35;o.x=sin(a)*(.45+u*1.5)*1-.2;o.z=cos(a)*(.45+u*1.5);o.y=.95+u*.55-u*u*1.35;o.s=.045;o.c=1})}},
 kite:{hx:.7,hz:.7,make(K){K.who(LOOK.kid(K.r(4)),0,0,PI+.5,(o,t)=>{idle(o,t,1);o.al=o.ar=-2.2+sin(t*2.2)*.2;o.zl=o.zr=-.12;o.hx=-.42;o.lean=-.1+sin(t*1.1)*.05});K.fly((t,o)=>{o.x=1.6+sin(t*.55)*1.5;o.y=6.4+sin(t*.9)*.7;o.z=-5+cos(t*.4)*.8;o.rz=sin(t*1.7)*.3+.3},[.0,1.7,-.3])}},
 camels:{hx:3.4,hz:1.5,make(K){[[-1.7,0,.3],[1.5,-.5,-.35]].forEach(([x,z,a],i)=>K.kind("camel",x,z,a+PI/2*(i?-1:1),i?.8:.95));K.who({b:"robe",hd:"shem",c:0xc8a878,lc:0xffffff},.1,1.1,.4,(o,t)=>{idle(o,t,2);o.ar=-.5;o.zr=.2},{})}},
 cat:{hx:.4,hz:.3,make(K){K.cat()}}};
const Q1={x:0,y:0,z:0};
/* ---------- on the set ---------- */
function make(X){const{T,W,F,scene,spec}=X,own=X.own,E=W.env,WK=E.walks||[],AC=E.acts||[];if(!WK.length&&!AC.length)return null;const rnd=MD3.rnd,wet=(E.weather||spec&&spec.weather)==="rain"&&!E.indoor,storm=(spec&&spec.weather)==="dust",out=[],P=[],PF=[],BL=[],root=E.root||scene,seed0=(spec&&spec.side||"x").length*17+(W.A.length*5);
 /* ---- where the story is, all through the film ---- */
 const D=Math.min(F.dur>1e5?F.acted+3:F.dur||14,40),ST=[],TR=[],ZR=root.position.z||0;W.A.forEach(A=>{if(A.per||A.ani||A.sup||A.gear||CW.FLAT.test(A.k))return;const b=W.box(A);if(b&&b.y0<2.2)ST.push(ZR?Object.assign({},b,{z:b.z-ZR}):b)});
 for(const q of F.cues){const A=q.A;if(A.sup&&!q.off||CW.FLAT.test(A.k)||A.board)continue;const r=A.fam==="vehicle"?2.4:A.per?.55:Math.max(.4,A.fp?Math.max(W.box(A).hx,W.box(A).hz):.5),L=[];for(let t=0;t<D;t+=.25){if(q.gone&&t>q.gone){L.push(null);continue}const p=CF.posAt(q,t);L.push((p.y||0)>2.6?null:[p.x,p.z-ZR])}TR.push({r,L})}
 const hitAt=(x,z,r,t)=>{const i=min(fl(t/.25),fl(D/.25)-1);for(const q of TR){const p=q.L[i];if(p&&hypot(p[0]-x,p[1]-z)<q.r+r)return true}return false},still=(x,z,r)=>ST.some(b=>CW.cdist(b,x,z)<r);
 const free=(x,z,a,hx,hz)=>{const c=cos(a),s=sin(a);for(const b of ST){for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const u=i*hx/2,v=j*hz;if(CW.cdist(b,x+u*c+v*s,z-u*s+v*c)<.1)return false}}for(const q of TR)for(const p of q.L){if(!p)continue;const dx=p[0]-x,dz=p[1]-z,u=abs(dx*c-dz*s),v=abs(dx*s+dz*c);if(u<hx+q.r&&v<hz+q.r)return false}return true};
 /* ---- somebody ---- */
 const add=(L,pose,o)=>{o=o||{};const p={L,pose,h:(o.h||1)*(L.kid?KID:1),kid:L.kid,pr:o.pr,pl:o.pl,pb:o.pb,pc:o.pc};P.push(p);return p};
 /* ---- the walks ---- */
 const zones=[];
 AC.forEach((q,ai)=>{const[k,x,z,a0,o0]=q,o=o0||{},A=ACT[k];if(!A||wet&&!o.wet&&k!=="queue"||storm&&!E.indoor)return;const a=a0||0,h=(o.h||1.35)*1,sz=A.size?A.size(o):[A.hx,A.hz],hx=sz[0]*h,hz=sz[1]*h;if(!o.far&&!free(x,z,a,hx,hz))return;zones.push([x,z,a,hx,hz]);
  const y=o.y||0,g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;g.scale.setScalar(h);root.add(g);const c=cos(a),s=sin(a),W0=(o2,lx,lz)=>{o2.X=x+(lx*c+lz*s)*h;o2.Z=z+(-lx*s+lz*c)*h};
  const K={h,o,rnd:u=>rnd(u*3.17+ai*41+x*7),r:i=>j=>rnd(i*13.7+j*5.1+ai*29+abs(x)*3),
   B(n,f,p){const m=BK3.part(g,"act_"+n,f,p);m.traverse(e=>{if(e.isMesh){e.castShadow=true;e.userData.nb=1}});return m},
   sign(n,w,h2,t,bg,fg,p){BK3.decal(g,"actsg_"+n,w,h2,(q2,w2,h3)=>{q2.fillStyle=bg;q2.fillRect(0,0,w2,h3);BK3.write(q2,t,w2/2,h3/2,w2*.92,h3*.86,fg)},p,null,{px:120})},
   who(L,lx,lz,la,pose,m){add(L,(o2,t)=>{o2.x=lx;o2.z=lz;o2.a=la;pose(o2,t);const yy=o2.y;W0(o2,o2.x,o2.z);o2.x=o2.X;o2.z=o2.Z;o2.a+=a;o2.y=y+yy},Object.assign({h},m||{}))},
   puff(f){PF.push((t,o2)=>{o2.c=0;f(t,o2);W0(o2,o2.x,o2.z);o2.x=o2.X;o2.z=o2.Z;o2.y=y+o2.y*h;o2.s*=h})},
   ball(f){BL.push((t,o2)=>{f(t,o2);W0(o2,o2.x,o2.z);o2.x=o2.X;o2.z=o2.Z;o2.y=y+o2.y*h;o2.s=h*.135})},
   kind(n,lx,lz,la,sc){const f=MD3.KB[n];if(!f)return;try{const R=f(MD3.H,{});R.g.position.set(lx,0,lz);R.g.rotation.y=la;R.g.scale.multiplyScalar(sc);R.g.traverse(e=>{if(e.isMesh)e.userData.nb=1});g.add(R.g);if(R.set)try{R.set("idle",0)}catch(e){}}catch(e){console.warn("crowd: "+n+" "+(e&&e.message))}},
   fly(f,hand){const m=BK3.part(g,"act_kite",B=>{B.pr([[0,.7],[.5,.1],[0,-.8],[-.5,.1]],.03,0,(p,q2)=>p*q2>0?RED:YEL,null,null,"");B.bx(.03,1.45,.04,INK,[0,-.05,.03]);for(let i=0;i<5;i++)B.pr([[-.12,-.07],[.12,.07],[.12,-.07],[-.12,.07]],.02,0,i%2?BLUE:RED,[sin(i)*.12,-1.0-i*.24,0])});const lg=new T.BufferGeometry(),pa=new Float32Array(6);lg.setAttribute("position",new T.BufferAttribute(pa,3));const lm=new T.LineBasicMaterial({color:0xffffff}),l=new T.Line(lg,lm);l.frustumCulled=false;g.add(l);own.push(lg,lm);const q2={};out.push(t=>{f(t,q2);m.position.set(q2.x,q2.y,q2.z);m.rotation.set(-.3,0,q2.rz);pa.set([hand[0],hand[1]*KID,hand[2],q2.x,q2.y,q2.z]);lg.attributes.position.needsUpdate=true})},
   cat(){const c0=o.c||0xf0a030,b=BK3.part(g,"act_cat"+c0,B=>{B.sp(.2,c0,[0,.2,-.08],[.85,1.0,1.1]);B.sp(.13,0xfff2e0,[0,.17,.08],[.8,1,.7]);two(s2=>B.cp(.04,.12,c0,[s2*.07,.08,.13]))}),hd=new T.Group();hd.position.set(0,.42,.1);g.add(hd);BK3.part(hd,"act_cath"+c0,B=>{B.sp(.145,c0,[0,.03,0],[1.08,.95,.95]);two(s2=>{B.cn(.055,.12,c0,[s2*.09,.16,-.01]);B.sp(.03,0x3ddc84,[s2*.055,.05,.12],[1,1.2,.6],"e");B.sp(.013,0x101018,[s2*.055,.05,.14],[.6,1.6,.6])});B.sp(.055,0xfff2e0,[0,-.02,.12]);B.sp(.018,0xff8a9a,[0,.005,.17])});const tl=new T.Group();tl.position.set(0,.1,-.24);g.add(tl);BK3.part(tl,"act_catt"+c0,B=>B.tu([[0,0,0],[.02,-.2,-.06],[.1,-.42,-.04],[.2,-.5,0]],.035,c0,null,null,"",10,6));out.push(t=>{hd.rotation.set(sin(t*.9)*.12,sin(t*.37)*.8,0);tl.rotation.z=sin(t*1.9)*.45;b.scale.y=1+sin(t*2.1)*.015})}};
  A.make(K)});
 const way=CTRAF.way,q={x:0,z:0,a:0};
 WK.forEach((R,ri)=>{const A=way(R.p,R.r==null?1.2:R.r),n=max(1,Math.ceil(A.len/R.gap)),loop=n*R.gap,ks=(R.k||"man woman man worker man kid woman").split(" "),h0=R.h||1.35,blocked=(()=>{for(let s=0;s<A.len;s+=.7){A.at(s,q);if(!R.far&&(R.y||0)<2&&still(q.x,q.z,.32))return true}return false})();if(blocked)return;
  for(let i=0;i<n;i++){const r=j=>rnd(R.seed*5.3+i*17.7+j*3.9+ri),k=ks[fl(r(0)*ks.length)],L=(LOOK[k]||LOOK.man)(r),off=(r(7)-.5)*(R.w==null?.5:R.w),v=R.v*(k==="kid"?1.12:1),s0=i*R.gap+(r(8)-.5)*R.gap*.4,h=h0*(.95+r(9)*.12),pos=(t,o)=>{const s=((s0+v*t)%loop+loop)%loop;o.s=s;if(s>A.len)return false;A.at(s,o);const a=o.a+PI/2;o.x+=cos(a)*off;o.z-=sin(a)*off;o.a=a;return true};
   /* (a problem film goes on until somebody has an answer: once round more, past everybody where they stay) */let bad=false;const D2=F.dur>1e5?D+loop/v:D;if(!R.far&&(R.y||0)<2)for(let t=0;t<D2&&!bad;t+=.25)if(pos(t,q)){if(hitAt(q.x,q.z,.42*h,t))bad=true;for(const Z of zones){const dx=q.x-Z[0],dz=q.z-Z[1],c=cos(Z[2]),s=sin(Z[2]);if(abs(dx*c-dz*s)<Z[3]+.2&&abs(dx*s+dz*c)<Z[4]+.2){bad=true;break}}}if(bad)continue;
   const u=r(5),us=R.u||"bag phone",car=us.includes("cart")&&k!=="kid"&&u<.45?"cart":"",m={h,pb:car||(wet?"brolly":k==="kid"&&u<.4?"bal":"")};if(!car){if(us.includes("bag")&&u>.62)m.pl="bag";else if(us.includes("phone")&&u>.45&&u<.6)m.pr="phone";else if(us.includes("cup")&&u<.2)m.pr="cup"}
   if(R.bike){add({b:"shirt",hd:"boy",c:[RED,GREEN,BLUE][i%3],lc:0x3a4a7a,sk:3,kid:1},(o,t)=>{if(!pos(t,o)){o.off=1;return}o.y=(R.y||0)+.3*h*KID;const f=o.s*2.4;o.lean=.3;o.al=o.ar=-1.15;o.zl=o.zr=.02;o.ll=-.75+sin(f)*.45;o.lr=-.75-sin(f)*.45;o.bs=-.3},{h,pb:"bike"});continue}
   add(L,(o,t)=>{if(!pos(t,o)){o.off=1;return}o.y=R.y||0;walk(o,o.s/(h*(L.kid?KID:1))*1.15,i);if(m.pb==="cart"){o.al=o.ar=-1.0;o.zl=o.zr=-.05}else if(m.pb==="brolly"||m.pb==="bal"){o.al*=.8;o.ar=-.7;o.zr=.05}if(m.pr==="phone"){o.ar=-1.3;o.zr=-.25;o.hx=.25}if(m.pr==="cup")o.ar=-1.0;if(m.pl==="bag")o.al*=.25;o.hy=sin(t*.5+i*2)*.3*sm(sin(t*.23+i)*2)},m);
   // (some hold a child by the hand)
   if((k==="woman"||k==="man")&&r(11)<.22&&!car)add(LOOK.kid(j=>r(j+20)),(o,t)=>{if(!pos(t,o)){o.off=1;return}const a=o.a;o.x+=cos(a)*.52*h/1.35;o.z-=sin(a)*.52*h/1.35;o.y=R.y||0;walk(o,o.s/(h*KID)*1.15,i+1);o.ar=-.2;o.zr=.1;o.al=-2.5;o.zl=.35;o.bob*=1.6},{h})}});
 if(!P.length&&!PF.length)return null;
 /* ---- the meshes: one for every kind of part ---- */
 const inst=(name,f,n)=>BK3.part(new T.Group(),"crowd_"+name,f).children.map(m=>{const I=new T.InstancedMesh(m.geometry,m.material,n);I.castShadow=false;I.receiveShadow=false;I.frustumCulled=false;I.raycast=()=>{};I.userData.nb=1;I.userData.traffic=1;I.name="crowd";root.add(I);own.push({dispose:()=>I.dispose()});I.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);return I});
 const col=new T.Color(),G={},slot=(name,f,p,c,j)=>{const g=G[name]||(G[name]={f,L:[]});g.L.push([p,j]);p.sl=p.sl||[];const e={g,i:g.L.length-1,j,c};p.sl.push(e);return e};
 for(const p of P){const L=p.L,sk=SKIN[L.sk!=null?L.sk:{shem:0,ghut:1,old:1,taq:2,hair:2,cap:2}[L.hd]||0],sit=L.b==="floor"||L.b==="chair";slot("b_"+L.b,BODY[L.b],p,L.c,"b");slot("h_"+L.hd,HEAD[L.hd],p,null,"h");for(const s of["l","r"]){slot("arm",PART.arm,p,L.ac==null?L.c:L.ac,"a"+s);slot("hand",PART.hand,p,sk,"a"+s);if(!sit){slot("leg",PART.leg,p,L.lc==null?0xffffff:L.lc,"g"+s);slot("shoe",PART.shoe,p,null,"g"+s)}}
  for(const[k,j]of[[p.pr,"ar"],[p.pl,"al"],[p.pb,"p"]])if(k&&CARRY[k])slot("c_"+k,CARRY[k].f,p,{bag:[0xf6f2e8,RED,GREEN,0x8a5ab0][P.indexOf(p)%4],brolly:[INK,RED,BLUE,GREEN][P.indexOf(p)%4],bal:[RED,YEL,BLUE,0xff6ab0][P.indexOf(p)%4]}[k]||null,j)}
 for(const k in G){const g=G[k];g.I=inst(k,g.f,g.L.length)}
 for(const p of P)for(const e of p.sl){if(e.c!=null){col.setHex(e.c);if(T.ColorManagement&&0)col.convertSRGBToLinear();for(const I of e.g.I)I.setColorAt(e.i,col)}}
 const sh=new T.CircleGeometry(1,14),smt=new T.MeshBasicMaterial({color:0x171a33,transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),SHD=new T.InstancedMesh(sh,smt,max(1,P.length));SHD.frustumCulled=false;SHD.renderOrder=1;SHD.raycast=()=>{};SHD.userData.nb=1;SHD.userData.traffic=1;root.add(SHD);own.push(sh,smt,{dispose:()=>SHD.dispose()});
 const pI=PF.length?inst("puff",B=>B.sp(1,0xffffff,null,null,""),PF.length):null,bI=BL.length?inst("ball",B=>{B.sp(1,(x,y,z)=>(fl(x*2.2+9)+fl(y*2.2+9)+fl(z*2.2+9))%2?0x23203c:0xffffff,null)},BL.length):null;if(pI)PF.forEach((f,i)=>{const o={x:0,y:0,z:0,s:0};f(0,o);if(o.c){col.setHex(0x8ad4ff);pI.forEach(I=>I.setColorAt(i,col))}});
 const M=new T.Matrix4(),N=new T.Matrix4(),R1=new T.Matrix4(),ZERO=new T.Matrix4().makeScale(0,0,0),EU=new T.Euler(),QU=new T.Quaternion(),V1=new T.Vector3(),V2=new T.Vector3(),J={},o={};for(const j of["b","h","al","ar","gl","gr","p"])J[j]=new T.Matrix4();
 const loc=(m,x,y,z,rx,ry,rz)=>{EU.set(rx,ry,rz,"YXZ");QU.setFromEuler(EU);V1.set(x,y,z);V2.set(1,1,1);R1.compose(V1,QU,V2);m.multiplyMatrices(M,R1)};
 const O=new T.Object3D(),all=[];for(const k in G)all.push(...G[k].I);
 out.push(t=>{P.forEach((p,i)=>{Object.assign(o,{x:0,y:0,z:0,a:0,lean:0,roll:0,tw:0,hx:0,hy:0,al:0,ar:0,zl:.1,zr:.1,ll:0,lr:0,bob:0,off:0,bs:0});p.pose(o,t);if(o.off){for(const e of p.sl)for(const I of e.g.I)I.setMatrixAt(e.i,ZERO);SHD.setMatrixAt(i,ZERO);return}
   const h=p.h;EU.set(0,o.a,0,"YXZ");QU.setFromEuler(EU);V1.set(o.x,o.y,o.z);V2.set(h,h,h);M.compose(V1,QU,V2);J.p.copy(M);if(o.bs)J.p.multiply(R1.makeTranslation(0,o.bs/ (h||1),0));loc(J.gl,.1,HP+o.bob,0,o.ll,0,0);loc(J.gr,-.1,HP+o.bob,0,o.lr,0,0);
   // (the body leans from the hips)
   loc(N,0,o.bob,0,o.lean,o.tw,o.roll);M.copy(N);J.b.copy(M);const nk=p.L.b==="floor"?NK-.42:NK,sy=p.L.b==="floor"?SH-.42:SH;loc(J.h,0,nk,p.kid?.02:0,o.hx,o.hy,0);if(p.kid)J.h.multiply(R1.makeScale(1.22,1.22,1.22));loc(J.al,SW,sy,0,o.al,0,o.zl);loc(J.ar,-SW,sy,0,o.ar,0,-o.zr);
   for(const e of p.sl){const m=J[e.j];for(const I of e.g.I)I.setMatrixAt(e.i,m)}
   O.position.set(o.x,o.y+.03,o.z);O.rotation.set(-PI/2,0,0);O.scale.setScalar(h*.42);O.updateMatrix();SHD.setMatrixAt(i,O.matrix)});
  for(const I of all)I.instanceMatrix.needsUpdate=true;SHD.instanceMatrix.needsUpdate=true;
  if(pI){PF.forEach((f,i)=>{f(t,o);O.position.set(o.x,o.y,o.z);O.rotation.set(0,0,0);O.scale.setScalar(max(.0001,o.s));O.updateMatrix();for(const I of pI)I.setMatrixAt(i,O.matrix)});for(const I of pI)I.instanceMatrix.needsUpdate=true}
  if(bI){BL.forEach((f,i)=>{f(t,o);O.position.set(o.x,o.y,o.z);O.rotation.set(o.r,o.r*.6,0);O.scale.setScalar(o.s);O.updateMatrix();for(const I of bI)I.setMatrixAt(i,O.matrix)});for(const I of bI)I.instanceMatrix.needsUpdate=true}});
 return{at:t=>{for(const f of out)f(t)},n:P.length,zones,
  // where they all are at t (for the tests): [x, z, how tall]
  where(t){const L=[];for(const p of P){Object.assign(o,{x:0,y:0,z:0,a:0,off:0});p.pose(o,t);if(!o.off)L.push({x:o.x,y:o.y,z:o.z,h:p.h,b:p.L.b})}return L}}}
return{make,ACT,LOOK}})();
if(typeof module!=="undefined")module.exports=CCROWD;
