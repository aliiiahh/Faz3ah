"use strict";
/* the night, painted away from the page (see js/08e-skypaint.js) */
importScripts("08c-night.js"+self.location.search,"08e-skypaint.js"+self.location.search);
let P=null;
onmessage=e=>{const m=e.data;if(m.t==="canvas"){P=SkyPaint(m.c);postMessage({t:"up"});return}if(!P)return;
 if(m.t==="look"){P.look(m.k,m.w,m.h,m.ph);postMessage({t:"look",id:m.id})}else if(m.t==="run")P.run(m.on,m.calm);else if(m.t==="mood")P.mood(m.m);else if(m.t==="works")P.works(m.n);else if(m.t==="still")P.still(m.at)};
