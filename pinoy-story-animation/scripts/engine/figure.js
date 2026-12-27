/* figure.js: draws one person. A pose is turned into a "rig" (plain numbers), rigs are blended so people move
   from one pose to the next, and the clothes from wardrobe.js are drawn over the rig. Feet are at 0,0; up is minus. */
const POSES=['stand','wave','point','give','hold','cheer','hips','think','cover','phone','pray','sit','desk','desk_sleep','lie',
 'kneel','mano','hug','crossed','facepalm','clap','salute','read','eat','drink','carry','reach','bow','sweep','write','drive','drive_hurt','slump','chest','knock','open','pat'];
const SEATED=['sit','desk','desk_sleep','drive','drive_hurt','slump'],WHEEL=-206,SEAT=-114;
/* Sitting is a state, not only a pose: whoever sits keeps sitting while they wave, point, drink or talk, until the story
   gives them a pose from STANDS or has them walk. "seated" is chair, desk, wheel or false. */
const STANDS=['stand','kneel','mano','bow','hug','lie','sweep','carry','knock','hips','salute'],SEATKIND=q=>/^(desk|desk_sleep|write)$/.test(q)?'desk':/^(drive|drive_hurt|slump)$/.test(q)?'wheel':q=='sit'?'chair':'',RESTING={chair:'sit',desk:'desk',wheel:'drive'};
function takeSeat(p,was,moved,asked){const k=SEATKIND(p.pose);
 if(asked===false){p.seated=false;if(k)p.pose='stand'}
 else if(asked){p.seated=k||(typeof asked=='string'?asked:was||'chair');if(STANDS.includes(p.pose))p.pose=RESTING[p.seated]}
 else p.seated=k||(moved||STANDS.includes(p.pose)?false:was||false)}
/* hip and shoulder height, head scale and height, half widths of shoulder waist hip, arm and leg thickness, arm bones */
const BODY={
 toddler:{hip:-112,sh:-290,hs:1.12,hy:-408,sw:58,ww:58,hw:56,aw:24,lw:27,ua:56,fa:54},
 child:{hip:-134,sh:-306,hs:1.06,hy:-420,sw:58,ww:52,hw:52,aw:22,lw:25,ua:62,fa:60},
 teen:{hip:-172,sh:-340,hs:.94,hy:-441,sw:62,ww:46,hw:47,aw:21,lw:25,ua:73,fa:70},
 adult:{hip:-184,sh:-356,hs:.88,hy:-451,sw:69,ww:53,hw:52,aw:24,lw:28,ua:78,fa:74},
 elder:{hip:-166,sh:-334,hs:.9,hy:-428,sw:63,ww:56,hw:54,aw:21,lw:25,ua:74,fa:70}
};
function bodyOf(c){const a=ageOf(c),b={...(BODY[a]||BODY.adult)};
 if(sexOf(c)=='f'&&a!='child'&&a!='toddler'){b.sw-=9;b.ww-=7;b.hw+=2;b.aw-=3;b.lw-=2}
 const w={slim:.88,big:1.26,strong:1.12}[c.build]||1;b.sw*=w>1?1+(w-1)*.6:w;b.ww*=c.build=='strong'?1.02:w;b.hw*=c.build=='strong'?1:w;b.aw*=w>1?1.12:.92;return b}
const facing=s=>s.face=='back'?0:Math.sign(+s.face||0);

/* ---------- pose -> numbers ---------- */
function rig(c,s,t,m){
 const B=bodyOf(c),d=facing(s),D=d||1,q=s.pose||'stand',A=B.ua+B.fa,br=Math.sin(t*2.2+m.seed)*2,elder=ageOf(c)=='elder';
 const r={hip:B.hip,hx:0,lean:elder?D*3:0,tilt:0,piv:0,headx:elder?D*6:0,heady:B.hy,seat:0,rot:0,desk:0,wheel:0};
 const leg=(k,kx,ky,fx,fy)=>{const n=k<0?'a':'b';r['k'+n+'x']=kx;r['k'+n+'y']=ky;r['f'+n+'x']=fx;r['f'+n+'y']=fy};
 const hand=(k,x,y)=>{const n=k<0?'a':'b';r['h'+n+'x']=x;r['h'+n+'y']=y};
 const rest=k=>hand(k,k*(B.sw+10),B.sh+16+A*.985+br);
 for(const k of[-1,1]){leg(k,k*B.hw*.5,B.hip/2,k*B.hw*.54,0);rest(k)}
 const ear=102*B.hs,chin=B.hy+100*B.hs,both=(x,y)=>[-1,1].forEach(k=>hand(k,k*x,y));
 if(SEATED.includes(q)||s.seated&&q!='write'){r.hip=SEAT-6;r.seat=1;for(const k of[-1,1])leg(k,k*B.hw*.66+d*34,SEAT+4,k*B.hw*.66+d*38,0)}
 if(s.seated=='desk')r.desk=1;if(s.seated=='wheel')r.wheel=1;
 const drop=r.hip-B.hip;
 // the hand a seated gesture does not use rests on the lap, the desk or the wheel
 if(s.seated&&!SEATED.includes(q))for(const k of[-1,1])s.seated=='desk'?hand(k,k*38,-210-drop):s.seated=='wheel'?hand(k,k*84,WHEEL-drop):hand(k,k*B.hw*.62+d*26,SEAT-drop-10);   // hands are given inside the upper body, which moves down by this much
 ({
  wave(){hand(D,D*(ear+34+12*Math.sin(t*10)),B.sh-A*.36)},
  point(){hand(D,D*(B.sw+A-24),B.sh+8+br)},
  give(){hand(D,D*(B.sw+A*.62),B.sh+58+br);r.lean+=D*2},
  hold(){both(44,B.sh+104+br)},
  cheer(){[-1,1].forEach(k=>hand(k,k*(ear+16),B.sh-A*.66+11*Math.sin(t*10+k)));r.hx=0},
  hips(){both(B.hw+8,B.hip-26)},
  think(){hand(D,D*26,chin+8+br);hand(-D,D*18,B.sh+92);r.tilt=D*4},
  cover(){both(38,B.hy+58*B.hs)},
  phone(){hand(D,D*(ear+2),B.hy+46*B.hs);r.tilt=D*5},
  pray(){both(8,B.sh+62);r.tilt=D*5},
  sit(){both(B.hw*.66,0);hand(-1,-B.hw*.62+d*26,SEAT-drop-10);hand(1,B.hw*.62+d*26,SEAT-drop-10);if(s.attable)for(const k of[-1,1])hand(k,D*62+k*22,-206-drop)},
  desk(){r.desk=1;both(38,-210-drop)},
  write(){},
  desk_sleep(){r.desk=1;r.hip+=26;const y=-210-r.hip+B.hip;hand(-1,34,y);hand(1,-34,y);r.headx=D*16;r.heady=-206-97*B.hs-(r.hip-B.hip)+1.5*Math.sin(t*1.6);r.tilt=D*66;r.piv=1},
  drive(){r.wheel=1;const w=(m.v??1)*7*Math.sin(t*1.7);hand(-1,-84,WHEEL-drop+w);hand(1,84,WHEEL-drop-w);r.heady+=(m.v??1)*2*Math.sin(t*9)},
  drive_hurt(){r.wheel=1;hand(-D,-D*84,WHEEL-drop);hand(D,-D*12,B.sh+66+3*Math.sin(t*7));r.tilt=D*9;r.heady+=12;r.lean+=D*3},
  slump(){r.wheel=1;r.hip+=22;const y=B.sh+16+A*.985;hand(-1,-B.sw-12,y);hand(1,B.sw+12,y);r.headx=D*10;r.heady=WHEEL-66*B.hs-(r.hip-B.hip);r.tilt=D*58;r.piv=1},
  chest(){hand(D,-D*12,B.sh+66+3*Math.sin(t*7));hand(-D,-D*(B.hw+12),B.sh+126);r.tilt=D*10;r.lean+=D*7;r.heady+=8},
  knock(){const w=Math.max(0,Math.sin(t*11))*(Math.sin(t*2.2)>-.3?1:0);hand(D,D*(B.sw+A*.46+20*w),B.sh-6)},
  pat(){hand(D,D*(B.sw+A*.84),B.sh-12+7*Math.sin(t*6));r.lean+=D*3;r.tilt=D*8},
  open(){const u=ez((m.s??9)/.9);hand(-D,-D*34,B.sh+98);hand(D,D*26,B.sh+L(92,18,u));r.tilt=D*4},
  lie(){r.rot=1;r.tilt=0;r.headx=0;r.lean=0},
  kneel(){r.hip=-100;for(const k of[-1,1])leg(k,k*B.hw*.6+d*8,-14,k*B.hw*.6-D*54,-4);both(8,B.sh+62);r.tilt=D*8},
  mano(){r.lean=D*13;r.tilt=D*14;hand(D,D*(ear+12),B.hy+14)},
  bow(){r.lean=D*17;r.tilt=D*12},
  hug(){hand(D,D*(B.sw+66),B.sh+34);hand(-D,D*(B.sw+44),B.sh+76);r.lean=D*5},
  crossed(){hand(-1,34,B.sh+84);hand(1,-34,B.sh+76)},
  facepalm(){hand(D,D*16,B.hy-12);r.tilt=D*9;r.lean+=D*3},
  clap(){both(8+22*Math.abs(Math.sin(t*9)),B.sh+58)},
  salute(){hand(D,D*(ear-2),B.hy+2)},
  read(){both(40,B.sh+84+br);r.tilt=D*4},
  eat(){const u=.5+.5*Math.sin(t*4);hand(-D,-D*30,B.sh+104);hand(D,D*L(44,22,u),L(B.sh+100,B.hy+66*B.hs,u))},
  drink(){const u=ez(cl(1.6*Math.sin(t*1.9)+.5)),low=s.attable?-206-drop:B.sh+104;hand(-D,-D*(s.attable?-34:30),low);hand(D,D*L(62,30,u),L(low,B.hy+112*B.hs,u));r.tilt-=D*5*u},
  carry(){hand(D,D*(B.sw+26),B.sh-34);r.lean-=D*3},
  reach(){hand(D,D*(ear+24),B.sh-A*.5)},
  sweep(){const w=16*Math.sin(t*4);hand(D,D*(B.sw+30)+w,B.sh+78);hand(-D,D*34+w*.6,B.sh+58);r.lean=D*5+w*.1}
 }[q]||(()=>{}))();
 if(q=='write'){r.hip=SEAT-6;r.seat=r.desk=1;for(const k of[-1,1])leg(k,k*B.hw*.66+d*34,SEAT+4,k*B.hw*.66+d*38,0);const y=-210-(r.hip-B.hip);hand(-D,-D*30,y);hand(D,D*(34+7*Math.sin(t*9)),y-3-3*Math.abs(Math.sin(t*13)));r.tilt=D*9}
 if(s.hold&&hold0(s).type=='umbrella'&&!SEATED.includes(q)&&q!='lie')hand(D,D*(B.sw+A*.55),B.sh+58);
 if(s.shake)for(const n of'ab'){r['h'+n+'x']+=5*Math.sin(t*47+(n=='a'?1:0));r['h'+n+'y']+=4*Math.sin(t*53)}
 // how the mood sits in the body
 const mo=s.mood;if(!['lie','slump','desk_sleep','mano','bow'].includes(q)){
  if(mo=='sad'||mo=='cry'||mo=='tired'){r.tilt+=D*7;r.heady+=7;r.lean+=D*2;if(mo=='cry')r.heady+=2*Math.sin(t*14)}
  else if(mo=='laugh'){r.tilt+=Math.sin(t*9)*3;r.lean-=D*2;r.heady+=2*Math.sin(t*18)}
  else if(mo=='shock'){r.lean-=D*4;r.heady-=5}
  else if(mo=='angry'){r.lean+=D*4}
  else if(mo=='shy'){r.tilt+=D*9;r.heady+=4}
  else if(mo=='proud'){r.tilt-=D*4;r.heady-=4}
  else if(mo=='confused')r.tilt-=D*9;
  else if(mo=='sleepy'){r.tilt+=D*(9+8*Math.sin(t*1.5));r.heady+=4}
 }
 // someone who is speaking uses a free hand and nods
 if(m.talk){r.tilt+=Math.sin(t*5)*1.8;if((q=='stand'||q=='sit')&&!s.hold){const u=.5+.5*Math.sin(t*2.6+m.seed);hand(D,D*(B.sw+L(40,60,u)),B.sh+L(88,48,u))}}
 if(m.walk>0){const w=m.w,run=m.run,ph=t*w,st=(run?70:46);
  for(const k of[-1,1]){const a=ph+(k>0?Math.PI:0),fx=d*Math.cos(a)*st*m.walk,up=Math.max(0,-Math.sin(a))*(run?44:20)*m.walk;
   leg(k,fx*.55+d*(8+up*.8)+k*5,B.hip/2-up*.45,fx+k*5-d*up*.3,-up);
   if(!s.hold||(k!=D&&!['hold','carry'].includes(q)))hand(k,k*B.sw*.55-d*Math.cos(a)*(run?74:42)*m.walk,B.sh+A*(run?.62:.9)-Math.abs(Math.cos(a))*10)}
  r.hip-=Math.abs(Math.sin(ph))*6*m.walk;r.lean=d*(run?12:4)*m.walk}
 return r}
const mixRig=(a,b,u)=>{if(u>=1)return b;const o={};for(const k in b)o[k]=L(a[k]??b[k],b[k],u);return o};
const hold0=s=>typeof s.hold=='string'?{type:s.hold}:s.hold;

/* ---------- limbs ---------- */
function elbow(S,Hd,a,b,k){let x=Hd[0]-S[0],y=Hd[1]-S[1],D=Math.hypot(x,y)||1;const m=a+b-1;if(D>m){x*=m/D;y*=m/D;D=m}
 const u=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-u*u)),mx=S[0]+x*u/D,my=S[1]+y*u/D,p=[mx-y*h/D,my+x*h/D],q=[mx+y*h/D,my-x*h/D];
 const v=e=>k*e[0]*.6+e[1];return[v(p)>v(q)?p:q,[S[0]+x,S[1]+y]]}
const pt=p=>`${n1(p[0])} ${n1(p[1])}`,along=(a,b,u)=>[L(a[0],b[0],u),L(a[1],b[1],u)];
const tube=(ps,w,c)=>{const d='M'+ps.map(pt).join('L');return ln(d,INK,w+8)+ln(d,c,w)};
// cloth over a limb: round where it is sewn on, straight at the cuff
const sleeve=(ps,w,c)=>{const d='M'+ps.map(pt).join('L'),n=ps.length,a=ps[n-2],b=ps[n-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[b[0]+(b[0]-a[0])/l*4,b[1]+(b[1]-a[1])/l*4],d2='M'+[...ps.slice(0,-1),e].map(pt).join('L');
 const o=(q,k,z)=>`<path d="${q}" fill="none" stroke="${k}" stroke-width="${z}" stroke-linejoin="round"/>`;
 return C(n1(ps[0][0]),n1(ps[0][1]),(w+8)/2,INK)+o(d2,INK,w+8)+C(n1(ps[0][0]),n1(ps[0][1]),w/2,c)+o(d,c,w)};
function shoe(kind,x,y,d,k,c,skin){x=n1(x);y=n1(y);const m=d||k*.55,toe=n1(m*13);
 const sole=(w,h,f)=>P(`M${x-w} ${y-h}H${x+w}Q${x+w+Math.max(0,toe)} ${y-h*.7} ${x+w+Math.max(0,toe)} ${y+2}H${x-w+Math.min(0,toe)}Q${x-w+Math.min(0,toe)} ${y-h*.7} ${x-w} ${y-h}z`,f,SK3);
 if(kind=='bare')return sole(12,15,skin);
 if(kind=='tsinelas')return sole(12,14,skin)+R(x-16+Math.min(0,toe),y-2,32+Math.abs(toe),6,c||'#3a7bbf',3,SK3)+ln(`M${x-9+toe*.5} ${y-3}L${x+toe*.7} ${y-13}L${x+10+toe*.5} ${y-3}`,c||'#3a7bbf',4);
 if(kind=='sandals')return sole(12,14,skin)+ln(`M${x-11} ${y-13}h22M${x-13+toe*.6} ${y-5}h26`,c||'#8a5a34',5);
 if(kind=='heels')return sole(12,16,c||'#7a3040')+ln(`M${x-m*10} ${y-4}v6`,INK,5);
 if(kind=='boots')return R(x-15,y-44,30,34,c||'#4a3527',4,SK3)+sole(15,20,c||'#4a3527');
 if(kind=='sneaker')return sole(14,20,c||'#e9ecef')+ln(`M${x-14+Math.min(0,toe)} ${y-2}H${x+14+Math.max(0,toe)}`,'#fff',4)+ln(`M${x-7} ${y-14}h12`,'#8a94a0',3);
 return sole(14,19,c||'#1f1a1c')+(kind=='school'?ln(`M${x-10} ${y-13}h20`,'#5b5055',3):'')}

/* ---------- cloth patterns ---------- */
function printOn(kind,B,y0,y1,c){const lt=shade(c,.45),dk=shade(c,-.25),w=B.sw+30,H0=y1-y0;
 if(kind=='stripes')return rep(Math.ceil(H0/30),i=>R(-w,y0+22+i*30,w*2,11,lt));
 if(kind=='star')return `<path transform="translate(0 ${y0+66}) scale(1.5)" d="M0 -16L5 -5L16 -4L7 4L10 15L0 9L-10 15L-7 4L-16 -4L-5 -5z" fill="${lt}"/>`;
 if(kind=='number')return R(-w,y1-26,w*2,9,lt)+T(0,y0+94,54,7+B.sw%3|0,'#fff',`stroke="${INK}" stroke-width="5" paint-order="stroke"`);
 if(kind=='checks')return rep(6,i=>R(-w+i*w/3,y0-8,9,H0+30,dk,0,'opacity=".55"'))+rep(Math.ceil(H0/34)+1,i=>R(-w,y0+8+i*34,w*2,9,lt,0,'opacity=".5"'));
 if(kind=='floral')return rep(Math.ceil(H0/34)*4,i=>{const x=-w+14+(i%4)*w*.6+(i>>2)%2*20,y=y0+18+(i>>2)*34;return C(x,y,7,lt)+C(x,y,2.8,'#f2c94c')});
 if(kind=='dots')return rep(Math.ceil(H0/26)*5,i=>C(-w+(i%5)*w*.5+(i/5|0)%2*16,y0+14+(i/5|0)*26,4,lt));
 if(kind=='camo')return rep(Math.ceil(H0/30)*3,i=>E(-w+22+(i%3)*w*.75+(i/3|0)%2*22,y0+16+(i/3|0)*30,20,11,i%2?'#4d5836':'#8f8a5c'));
 return ''}

/* ---------- hair ---------- drawn around a head centred on 0,-428 */
const HAIR=['short','side','spiky','flat','curtain','curly','bald','cap','long','bob','ponytail','bun','pigtails','wavy','bangs','braids','buzz','balding'];
function hairBack(h,c){const o=SK,k=shade(c,-.18);
 return h=='long'||h=='bangs'?P('M-110 -430Q-120 -560 0 -560Q120 -560 110 -430Q112 -330 126 -250Q70 -222 0 -238Q-70 -222 -126 -250Q-112 -330 -110 -430z',k,o)
 :h=='wavy'?P('M-108 -440Q-122 -560 0 -560Q122 -560 108 -440Q140 -400 118 -360Q146 -320 122 -282Q134 -244 92 -236Q40 -226 0 -238Q-40 -226 -92 -236Q-134 -244 -122 -282Q-146 -320 -118 -360Q-140 -400 -108 -440z',k,o)
 :h=='bob'?P('M-112 -430Q-118 -558 0 -558Q118 -558 112 -430Q118 -370 128 -336Q60 -314 0 -326Q-60 -314 -128 -336Q-118 -370 -112 -430z',k,o)
 :h=='ponytail'?P('M70 -520Q178 -540 172 -420Q168 -350 140 -312Q136 -356 112 -396Q96 -440 70 -470z',k,o)
 :h=='bun'?C(0,-560,40,k,o)+ln('M-20 -566q20 -18 40 0',shade(c,.2),4)
 :h=='pigtails'?[-1,1].map(s=>P(`M${s*98} -462Q${s*160} -470 ${s*158} -398Q${s*156} -340 ${s*124} -322Q${s*112} -376 ${s*96} -410z`,k,o)+C(s*104,-446,11,'#e5557c',SK3)).join('')
 :h=='braids'?[-1,1].map(s=>[0,1,2,3].map(i=>E(s*(112+i*3),-392+i*34,19-i*2,22,k,o)).join('')+R(s*121-10,-270,20,10,'#e5557c',3,SK3)).join('')
 :h=='curly'?[-104,-84,-34,26,80,102].map((x,i)=>C(x,[-446,-506,-544,-546,-508,-446][i],38,k,o)).join(''):''}
function hairFront(h,c,d,col){const o=SK,m=d<0?-1:1,hi=shade(c,.22),flip=s=>`<g transform="scale(${m} 1)">${s}</g>`,shine=ln('M-62 -508Q-30 -526 14 -524',hi,6,'opacity=".7"');
 if(h=='bald')return P('M-50 -500q24 -16 54 -14','none','stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"');
 if(h=='balding')return [-1,1].map(s=>P(`M${s*106} -400Q${s*118} -470 ${s*84} -494Q${s*78} -456 ${s*90} -404z`,c,o)).join('')+ln('M-34 -522q30 -18 62 -6',c,5)+P('M-46 -496q24 -14 50 -12','none','stroke="#fff" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"');
 if(h=='buzz')return P('M-106 -436Q-114 -531 0 -531Q114 -531 106 -436Q92 -478 40 -484H-40Q-92 -478 -106 -436z',c,o+' fill-opacity=".85"');
 if(h=='cap')return P('M-108 -452Q-108 -548 0 -548Q108 -548 108 -452z',col||'#d8372f',o)+P(d<0?'M40 -466H-150Q-160 -440 -130 -440H40z':'M-40 -466H150Q160 -440 130 -440H-40z',shade(col||'#d8372f',-.15),o)+C(0,-548,7,shade(col||'#d8372f',-.15),SK3);
 if(h=='spiky')return P('M-109 -425Q-118 -500 -88 -524L-66 -508L-50 -554L-20 -526L6 -566L30 -528L64 -554L74 -512L104 -500Q116 -470 109 -425L88 -470L56 -446L28 -476L-6 -446L-38 -476L-70 -444L-90 -468z',c,o)+shine;
 if(h=='flat')return P('M-109 -418Q-116 -470 -102 -500Q-104 -546 -70 -550L64 -556Q106 -552 102 -500Q116 -470 109 -418L92 -462Q0 -486 -92 -462z',c,o)+ln('M-70 -530H40',hi,6,'opacity=".6"');
 if(h=='curtain')return P('M-108 -400Q-128 -545 0 -546Q128 -545 108 -400Q100 -440 84 -462Q40 -472 4 -512Q-36 -472 -84 -462Q-100 -440 -108 -400z',c,o)+ln('M4 -512Q0 -530 8 -542',hi,5)+ln('M-80 -500Q-56 -524 -28 -530M40 -528Q66 -520 84 -496',hi,5,'opacity=".6"');
 if(h=='curly')return P('M-107 -430Q-104 -528 0 -528Q104 -528 107 -430Q84 -484 50 -466Q22 -488 -6 -466Q-34 -488 -58 -462Q-88 -476 -107 -430z',c,o)+ln('M-70 -500q10 -14 24 -6M-10 -512q12 -12 24 -2M48 -506q12 -8 22 4',hi,5,'opacity=".7"');
 if(h=='bangs')return P('M-109 -396Q-122 -532 0 -532Q122 -532 109 -396Q104 -436 96 -452Q0 -472 -96 -452Q-104 -436 -109 -396z',c,o)+ln('M-46 -462V-486M0 -466V-494M46 -462V-486',hi,4,'opacity=".6"')+shine;
 if(['long','bob','ponytail','pigtails','bun','wavy','braids'].includes(h))return P('M-109 -400Q-122 -532 0 -532Q122 -532 109 -400Q98 -462 '+(d<0?'-24 -500Q-72 -478 -109 -400':'30 -500Q-60 -486 -109 -400')+'z',c,o)+(['pigtails','braids'].includes(h)?ln('M0 -530V-502',hi,4):shine);
 return flip(P(h=='side'?'M-109 -412Q-124 -532 0 -532Q122 -532 109 -416Q96 -462 74 -458Q-10 -458 -40 -500Q-60 -456 -90 -452Q-104 -440 -109 -412z':'M-109 -420Q-122 -532 0 -532Q122 -532 109 -420Q100 -470 70 -476L46 -454L18 -480L-12 -454L-40 -480L-66 -454L-88 -468Q-104 -452 -109 -420z',c,o)+shine)}
function hatOn(h,c,d){const o=SK,m=d<0?-1:1,k=shade(c||'#888888',-.2);
 return({
 salakot:()=>P('M-168 -462Q-60 -500 0 -616Q60 -500 168 -462Q90 -434 0 -434Q-90 -434 -168 -462z',c||'#d9b56a',o)+ln('M0 -608Q-26 -510 -92 -448M0 -608Q26 -510 92 -448M-112 -484Q0 -456 112 -484M-60 -530Q0 -512 60 -530','#a07c3a',4),
 straw:()=>E(0,-474,156,26,c||'#e6c878',o)+P('M-92 -478Q-88 -566 0 -566Q88 -566 92 -478Q0 -458 -92 -478z',c||'#e6c878',o)+ln('M-91 -490Q0 -470 91 -490','#b5452f',13),
 police:()=>P('M-122 -512Q-60 -572 0 -574Q60 -572 122 -512Q60 -486 0 -486Q-60 -486 -122 -512z',c,o)+R(-100,-508,200,34,k,6,o)+P('M-88 -474Q0 -446 88 -474Q60 -440 0 -440Q-60 -440 -88 -474z','#15161c',o)+P('M0 -548l8 12 14 2 -10 10 2 14 -14 -7 -14 7 2 -14 -10 -10 14 -2z','#f2c94c',SK3),
 guard:()=>hatOn('police',c,d),
 hard:()=>P('M-110 -468Q-106 -566 0 -566Q106 -566 110 -468z',c||'#f2c430',o)+R(-126,-478,252,18,c||'#f2c430',8,o)+ln('M0 -564V-482M-40 -558Q-50 -520 -50 -482M40 -558Q50 -520 50 -482',shade(c||'#f2c430',-.2),6),
 helmet:()=>P('M-120 -420Q-130 -574 0 -574Q130 -574 120 -420L98 -430Q94 -486 0 -486Q-94 -486 -98 -430z',c,o)+ln('M-70 -536Q-30 -556 20 -554','#fff',7,'opacity=".6"'),
 cap:()=>G(`scale(${m} 1)`,P('M-108 -456Q-108 -552 0 -552Q108 -552 108 -456z',c,o)+P('M-30 -472Q60 -486 112 -470Q164 -458 158 -444Q110 -452 60 -446Q10 -442 -30 -472z',k,o)+C(0,-552,7,k,SK3)),
 chef:()=>P('M-84 -474V-530Q-130 -540 -116 -588Q-96 -628 -52 -608Q0 -650 52 -608Q96 -628 116 -588Q130 -540 84 -530V-474z','#fdfdfb',o)+R(-90,-502,180,34,'#fdfdfb',5,o)+ln('M-34 -532V-580M4 -532V-590M42 -532V-580','#cfd4d8',4),
 gradcap:()=>P('M-92 -462V-520H92V-462Q0 -490 -92 -462z',k,o)+P('M-146 -530L0 -578L146 -530L0 -486z',c,o)+ln('M0 -532L112 -520V-456','#f2c94c',5)+R(104,-462,16,30,'#f2c94c',4,SK3),
 party:()=>P('M-48 -512L6 -634L58 -512Q4 -494 -48 -512z','#e5557c',o)+C(6,-634,14,'#f2c94c',SK3)+C(-8,-546,7,'#fff')+C(22,-536,7,'#8fd0ea')+C(8,-578,6,'#fff'),
 hood:()=>P('M-124 -330Q-146 -576 0 -578Q146 -576 124 -330L96 -340Q112 -500 0 -506Q-112 -500 -96 -340z',c,o),
 veil:()=>c=='#ffffff'?[-84,-56,-20,20,56,84].map((x,i)=>C(x,[-494,-520,-535,-535,-520,-494][i],13,i%2?'#f4b6c2':'#fff',SK3)+C(x,[-494,-520,-535,-535,-520,-494][i],4,'#f2c94c')).join(''):P('M-110 -400Q-124 -560 0 -560Q124 -560 110 -400Q104 -470 66 -492Q0 -512 -66 -492Q-104 -470 -110 -400z',c,o)
 }[h]||(()=>''))()}
const hatBack=(h,c)=>h=='veil'?P('M-108 -470Q-120 -566 0 -566Q120 -566 108 -470Q124 -330 150 -214Q0 -176 -150 -214Q-124 -330 -108 -470z',shade(c,-.08),SK):h=='helmet'||h=='hood'?P('M-120 -420Q-130 -574 0 -574Q130 -574 120 -420Q116 -330 0 -322Q-116 -330 -120 -420z',shade(c,-.25),SK):'';

/* ---------- face ---------- */
/* eyes: open wide closed(asleep) arc(laughing) half heart; lid tilts the eyelid; brow [tilt, lift]; mouth name; extras */
const MOOD={
 happy:{mouth:'smile',brow:[0,2],cheek:1},neutral:{mouth:'line',brow:[0,0]},sad:{mouth:'frown',brow:[10,-2],lid:8},cry:{mouth:'wail',brow:[13,0],lid:10,tears:1},
 shock:{eyes:'wide',mouth:'gasp',brow:[3,14],sweat:1},angry:{mouth:'grit',brow:[-13,-5],lid:-10},smug:{eyes:'half',mouth:'smirk',brow:[-4,3]},
 laugh:{eyes:'arc',mouth:'grin',brow:[2,8],cheek:1},worried:{mouth:'wobble',brow:[11,3],sweat:1},love:{eyes:'heart',mouth:'smile',brow:[0,5],cheek:2},
 sleepy:{eyes:'closed',mouth:'small',brow:[2,-3]},proud:{eyes:'arc',mouth:'smirk',brow:[0,6],cheek:1},shy:{mouth:'smallsmile',brow:[8,2],cheek:2,look:[6,7]},
 confused:{mouth:'wobble',brow:[-6,8],odd:1},tired:{eyes:'half',mouth:'line',brow:[7,-2],bags:1},scared:{eyes:'wide',mouth:'wobble',brow:[14,8],sweat:1,small:1},determined:{mouth:'line',brow:[-5,1]}
};
const MOODS=Object.keys(MOOD);
function face(mood,d,talk,t,seed,c,u){
 const M=MOOD[mood]||MOOD.neutral,age=ageOf(c),h=hash(c.id||''),kid=age=='child'||age=='toddler',old=age=='elder',f=sexOf(c)=='f',skin=SKIN[c.skin]||c.skin||SKIN.tan,dk=shade(skin,-.35);
 const style=c.eyes||(old?'narrow':kid||f?'round':['round','narrow','dot'][h%3]),x=d*24,y=kid?-410:-418,gap=kid?39:36;
 const blink=((t+seed*1.7)%3.7)<.11||(u!==undefined&&u<.12);let o='';
 const lash=k=>f&&!old?ln(`M${x+k*(gap+13)} ${y-9}l${k*9} -7M${x+k*(gap+15)} ${y-1}l${k*9} -2`,INK,4):'';
 const eye=k=>{const ex=x+k*gap,sz=kid?1.14:old?.9:1;let e=M.eyes||'open';if(blink&&e!='closed'&&e!='arc')e='closed';
  if(e=='closed')return ln(`M${ex-14} ${y}q14 9 28 0`,INK,6)+lash(k);
  if(e=='arc')return ln(`M${ex-15} ${y+6}q15 -22 30 0`,INK,7);
  if(e=='heart')return `<g transform="translate(${ex} ${y+18}) scale(.36)">${inked(PROP.heart())}</g>`;
  const lk=M.look||[d*5,1],w=(style=='narrow'?14:style=='dot'?12:16)*sz,hh=(style=='narrow'?13:style=='dot'?14:19)*sz*(e=='wide'?1.25:1);
  if(style=='dot'&&e=='open'&&!M.lid)return E(ex+d*2,y,9*sz,13*sz,INK)+C(ex+d*2+3,y-5,3.6,'#fff')+lash(k);
  const pr=(e=='wide'?(M.small?4:5.5):style=='narrow'?7.5:9.5)*sz;
  let g=E(ex,y,w*(e=='wide'?1.15:1),hh,'#fff',`stroke="${INK}" stroke-width="4"`)+C(ex+lk[0],y+lk[1],pr,'#2a1712')+C(ex+lk[0]+3,y+lk[1]-4,pr*.36,'#fff');
  if(e=='half')g+=P(`M${ex-w-3} ${y-hh-4}H${ex+w+3}V${y-1}Q${ex} ${y-6} ${ex-w-3} ${y-1}z`,skin)+ln(`M${ex-w-1} ${y-1}Q${ex} ${y-6} ${ex+w+1} ${y-1}`,INK,5);
  else if(M.lid){const a=k*M.lid;g+=P(`M${ex-w-4} ${y-hh-6}H${ex+w+4}V${y-hh*.45+a*.6}L${ex-w-4} ${y-hh*.45-a*.6}z`,skin)+ln(`M${ex-w-1} ${y-hh*.45-a*.6}L${ex+w+1} ${y-hh*.45+a*.6}`,INK,5)}
  else g+=ln(`M${ex-w} ${y-hh*.55}Q${ex} ${y-hh*1.22} ${ex+w} ${y-hh*.55}`,INK,5.5);
  return g+lash(k)};
 const bc=c.hairColor&&old?c.hairColor:'#241813',bw=f?6:9,by=y-(kid?36:34)-M.brow[1];
 const brow=k=>{const bx=x+k*(gap+1),a=k*M.brow[0],up=M.odd&&k>0?-9:0;return ln(`M${bx-17} ${n1(by-a+up)}Q${bx} ${n1(by-8+up)} ${bx+17} ${n1(by+a+up)}`,bc,bw)};
 const mx=x+d*3,my=y+(kid?50:54);let mo;
 if(talk&&mood!='sleepy'){const v=[[13,4],[17,13],[11,10],[20,8],[15,16],[9,6]][hash('m'+Math.floor(t*9+seed))%6];
  mo=E(mx,my,v[0],v[1],'#6d1a28',`stroke="${INK}" stroke-width="4.5"`)+(v[1]>9?E(mx,my+v[1]*.5,v[0]*.6,v[1]*.38,'#e5697c')+R(mx-v[0]*.6,my-v[1]+2,v[0]*1.2,4,'#fff',2):'')}
 else mo={smile:()=>ln(`M${mx-24} ${my-6}q24 24 48 0`,INK,6)+ln(`M${mx-28} ${my-9}q3 0 5 4M${mx+28} ${my-9}q-3 0 -5 4`,INK,4),smallsmile:()=>ln(`M${mx-13} ${my-2}q13 12 26 0`,INK,6),
  line:()=>ln(`M${mx-15} ${my}q15 3 30 0`,INK,6),frown:()=>ln(`M${mx-20} ${my+8}q20 -18 40 0`,INK,6),
  wail:()=>P(`M${mx-26} ${my+17}q26 -44 52 0q-26 10 -52 0z`,'#6d1a28',SK)+E(mx,my+12,12,5,'#e5697c'),gasp:()=>E(mx,my+8,14,20,'#6d1a28',SK)+E(mx,my+19,8,6,'#e5697c'),
  grit:()=>P(`M${mx-25} ${my+9}Q${mx} ${my-9} ${mx+25} ${my+9}Q${mx} ${my+15} ${mx-25} ${my+9}z`,'#fff',SK)+ln(`M${mx-9} ${my+2}v9M${mx+7} ${my+1}v10`,INK,3),
  smirk:()=>ln(`M${mx-17} ${my+3}q22 9 36 -11`,INK,6),grin:()=>P(`M${mx-34} ${my-12}h68q-4 42 -34 42q-30 0 -34 -42z`,'#6d1a28',SK)+R(mx-27,my-10,54,10,'#fff',3)+E(mx,my+20,15,7,'#e5697c'),
  wobble:()=>ln(`M${mx-21} ${my+3}q7 -10 14 0t14 0t13 -1`,INK,6),small:()=>E(mx,my+3,9,6+3*Math.sin(t*2),'#6d1a28',`stroke="${INK}" stroke-width="4"`)}[M.mouth]();
 const nose=(c.nose||['button','wide','long'][h%3]);
 o+=nose=='wide'?ln(`M${x+d*8-11} ${y+25}q11 9 22 0`,dk,5):nose=='long'?ln(`M${x+d*10} ${y+8}q${(d||1)*8} 15 ${-(d||1)*3} 17`,dk,5):ln(`M${x+d*9-6} ${y+24}q6 6 12 0`,dk,5);
 if(M.cheek||c.blush)o+=[-1,1].map(k=>E(x+k*60,y+31,15,9,'#ef6f78',`opacity="${M.cheek==2||c.blush?.6:.3}"`)).join('');
 if(old)o+=ln(`M${x-gap-26} ${y+2}l-9 -5M${x-gap-26} ${y+9}l-9 2M${x+gap+26} ${y+2}l9 -5M${x+gap+26} ${y+9}l9 2`,dk,3.5)+ln(`M${mx-36} ${my-18}q-7 12 -2 24M${mx+36} ${my-18}q7 12 2 24`,dk,3.5)+ln(`M${x-22} ${y-62}q22 -7 44 0`,dk,3);
 if(M.bags||old)o+=ln(`M${x-gap-11} ${y+20}q11 6 22 0M${x+gap-11} ${y+20}q11 6 22 0`,dk,3.5);
 if(c.freckles)o+=[-1,1].map(k=>C(x+k*54,y+22,3,dk)+C(x+k*64,y+27,3,dk)+C(x+k*50,y+31,3,dk)).join('');
 if(c.mole)o+=C(x+30,my-6,4.5,dk);
 if(M.tears)o+=[-1,1].map(k=>{const q=(t*.9+(k>0?.5:0))%1;return P(`M${x+k*46} ${n1(y+14+q*62)}q-11 18 0 23q11 -5 0 -23z`,'#74c5ea',`stroke="${INK}" stroke-width="2.5" opacity="${(1-q*.7).toFixed(2)}"`)}).join('');
 if(M.sweat)o+=P(`M${d<0?-84:84} ${n1(y-52+4*Math.sin(t*4))}q-13 22 0 28q13 -6 0 -28z`,'#8fd6f5',`stroke="${INK}" stroke-width="3"`);
 const fz=c.beard;if(fz)o+=(fz=='full'?P(`M${x-74} ${my-34}Q${x-70} ${my+58} ${x} ${my+62}Q${x+70} ${my+58} ${x+74} ${my-34}Q${x+44} ${my-10} ${x+34} ${my-18}Q${x} ${my-30} ${x-34} ${my-18}Q${x-44} ${my-10} ${x-74} ${my-34}z`,c.hairColor||'#241813',SK3):fz=='goatee'?P(`M${mx-15} ${my+18}q15 -8 30 0q-2 20 -15 22q-13 -2 -15 -22z`,c.hairColor||'#241813',SK3):P(`M${mx-34} ${my-13}q34 -19 68 0q-34 -4 -68 0z`,c.hairColor||'#241813',SK));
 const gl=c.glasses?`<g stroke="${INK}" stroke-width="5">${C(x-gap,y,27,'none')}${C(x+gap,y,27,'none')}${ln(`M${x-gap+27} ${y}h${gap*2-54}M${x-gap-27} ${y-3}L-100 ${y-10}M${x+gap+27} ${y-3}L100 ${y-10}`,INK,5)}</g>`:'';
 return o+eye(-1)+eye(1)+gl+brow(-1)+brow(1)+mo}

/* ---------- clothes on the body ---------- */
const LONG={dress:-84,duster:-62,gown:-22,cassock:-24,alb:-26,toga:-46,habit:-24,raincoat:-86,patient:-78},LONGSLEEVE=['button','barong','cassock','alb','toga','habit','raincoat'];
function torsoPath(B,hem){const s=B.sh,m=L(B.sh,B.hip,.6),w=B.sw,a=w-15;
 return `M${-a} ${s}Q0 ${s-12} ${a} ${s}Q${w} ${s+3} ${w+1} ${s+28}Q${B.ww+3} ${m-20} ${B.ww} ${m}L${B.hw+3} ${hem}Q0 ${hem+9} ${-B.hw-3} ${hem}L${-B.ww} ${m}Q${-B.ww-3} ${m-20} ${-w-1} ${s+28}Q${-w} ${s+3} ${-a} ${s}z`}
// shoulders to hem in one outline; nipped at the waist for a dress, straight for a robe
function onePiece(B,y1,fl,sway,nip){const s=B.sh,w=B.sw,a=w-15,m=L(s,B.hip,nip?.62:.5),q=nip?B.ww:B.ww+5,b=B.hw+fl;
 return `M${-a} ${s}Q0 ${s-12} ${a} ${s}Q${w} ${s+3} ${w+1} ${s+28}Q${q+4} ${m-24} ${q} ${m}Q${n1(b*.82)} ${n1(L(m,y1,.4))} ${n1(b+sway)} ${y1}Q${n1(sway)} ${y1+13} ${n1(-b+sway)} ${y1}Q${n1(-b*.82)} ${n1(L(m,y1,.4))} ${-q} ${m}Q${-q-4} ${m-24} ${-w-1} ${s+28}Q${-w} ${s+3} ${-a} ${s}z`}
function skirtShape(B,y0,y1,flare,sway,seat,d){const a=B.ww+3,b=B.hw+flare;return seat>.5?`M${-a} ${y0}H${a}Q${b+14+d*20} ${B.hip-6} ${b+12+d*36} ${B.hip+26}L${b+4+d*38} ${B.hip+58}Q${d*36} ${B.hip+70} ${-b-4+d*38} ${B.hip+58}L${-b-12+d*20} ${B.hip+22}Q${-b-6} ${B.hip-10} ${-a} ${y0}z`
 :`M${-a} ${y0}H${a}Q${b*.8} ${L(y0,y1,.35)} ${b+sway} ${y1}Q${sway} ${y1+13} ${-b+sway} ${y1}Q${-b*.8} ${L(y0,y1,.35)} ${-a} ${y0}z`}
function legsOf(B,r,g,d,skin){let o='';const drop=r.hip-B.hip,lowC=g.lowC;
 for(const k of(d<0?[1,-1]:[-1,1])){const n=k<0?'a':'b',Hp=[r.hx+k*B.hw*.5,r.hip+6],K=[r['k'+n+'x'],r['k'+n+'y']],F=[r['f'+n+'x'],r['f'+n+'y']],An=[F[0],F[1]-17];
  o+=tube([Hp,K,An],B.lw-6,skin);
  const f=g.full,covers=f&&LONG[f]>-50;
  if(g.feet=='school'||g.feet=='leather'&&g.low!='pants'&&!covers)o+=sleeve([[L(F[0],K[0],.02),F[1]-12],along(An,K,g.feet=='school'?.42:.25)],B.lw-4,'#fdfdfb');
  if(g.low=='pants')o+=sleeve([Hp,K,along(An,K,.02)],B.lw+7,lowC)+(g.trim?ln(`M${pt(along(Hp,K,.15))}L${pt(K)}L${pt(along(K,An,.95))}`,'#fff',4):'');
  else if(g.low=='shorts')o+=sleeve([Hp,along(Hp,K,1.0),along(K,An,.08)],B.lw+15,lowC);
  o+=shoe(g.feet,F[0],F[1],d,k,g.shoeC,skin)}
 return o}
const NECK=(B,c)=>R(-19,B.sh-26,38,40,c,8,SK3);
function clothes(c,g,B,d,r,t,walk){ // returns the torso with everything sewn or hung on it, drawn in the upper body's own space
 const f=g.full,S=B.sh,H0=B.hip,lag=Math.tan(r.lean*Math.PI/180),sway0=walk?Math.sin(t*9)*8:Math.sin(t*2.2)*1.5,col=f?g.fullC:g.upC,D=d||1,seat=r.seat;let o='';
 const id='c'+hash((c.id||'')+(g.is||'')),mid=L(S,H0,.62),fold=shade(col,-.2),skin=SKIN[c.skin]||c.skin||SKIN.tan,has=x=>(g.add||[]).includes(x);
 const patterned=(path,y0,y1,cc,pr)=>P(path,cc,SK)+(pr&&pr!='none'?`<clipPath id="${id+y0}"><path d="${path}"/></clipPath><g clip-path="url(#${id+y0})">${printOn(pr,{...B,sw:B.sw+(f?20:0)},y0,y1,cc)}</g>`+P(path,'none',SK):'');
 // lower garments that hang from the waist
 if(!f){const w=H0-26;
  if(g.low=='pants'||g.low=='shorts')o+=P(`M${-B.hw-2} ${w}H${B.hw+2}L${B.hw+4} ${H0+14}Q0 ${H0+30} ${-B.hw-4} ${H0+14}z`,g.lowC,SK)+ln(`M0 ${H0+2}V${H0+20}`,shade(g.lowC,-.3),4);
  else if(g.low){const y1=g.low=='longskirt'?-40:Math.max(H0+58,-94),sway=sway0+lag*(y1-H0);o+=P(skirtShape(B,w,y1-(r.hip-B.hip)*0,g.low=='longskirt'?18:26,sway,seat,d),g.lowC,SK)+(seat>.5?'':ln((g.pleats?[-.75,-.45,-.15,.15,.45,.75]:[-.5,.1,.6]).map(q=>`M${n1(q*B.hw)} ${w+16}L${n1(q*(B.hw+24)+sway)} ${y1-2}`).join(''),shade(g.lowC,-.3),3.5))}}
 // the main piece
 if(f){const y1=LONG[f],sway=sway0+lag*(y1-H0),fl={dress:32,duster:26,gown:52,cassock:22,alb:26,toga:36,habit:28,raincoat:24,patient:16}[f],w=L(S,H0,f=='gown'||f=='dress'?.55:.35);
  const body=torsoPath(B,H0+4),sk=skirtShape(B,w,y1,fl,sway,seat,d);
  const whole=seat>.5?null:onePiece(B,y1,fl,sway,f=='gown'||f=='dress');
  o+=whole?patterned(whole,S,y1,col,g.print):patterned(sk,w,y1,col,g.print)+patterned(body,S,H0,col,g.print);
  if(seat<.5)o+=ln([-.55,.05,.6].map(q=>`M${n1(q*B.ww)} ${H0-8}L${n1(q*(B.hw+fl)+sway)} ${y1-4}`).join(''),fold,3.5);
  if(f=='dress')o+=ln(`M${-B.ww} ${w+22}Q0 ${w+30} ${B.ww} ${w+22}`,shade(col,-.3),9)+P(`M-26 ${S-6}Q0 ${S+26} 26 ${S-6}z`,skin,SK3);
  if(f=='gown')o+=P(`M-30 ${S-6}Q0 ${S+34} 30 ${S-6}z`,skin,SK3)+ln(`M${-B.ww} ${w+20}Q0 ${w+30} ${B.ww} ${w+20}`,shade(col,-.12),8);
  if(f=='duster')o+=P(`M-24 ${S-6}Q0 ${S+24} 24 ${S-6}z`,skin,SK3)+ln(`M-${B.sw-12} ${S+44}Q0 ${S+56} ${B.sw-12} ${S+44}`,shade(col,.5),7)+rep(3,i=>C(0,S+70+i*26,4,'#fff',SK3));
  if(f=='cassock')o+=ln(`M0 ${S+18}V${y1-4}`,'#50505a',3)+rep(9,i=>C(0,S+26+i*27,3.6,'#77777f'))+ln(`M${-B.ww} ${H0-42}H${B.ww}`,'#3a3a44',14);
  if(f=='alb')o+=ln(`M${-B.ww} ${H0-40}H${B.ww}`,'#e2d9bf',8);
  if(f=='toga')o+=P(`M-34 ${S-4}L0 ${S+64}L34 ${S-4}z`,'#fbfaf5',SK3)+ln(`M0 ${S+64}V${y1}`,fold,5);
  if(f=='habit')o+=P(`M-46 ${S-4}Q0 ${S+66} 46 ${S-4}z`,'#fff',SK3)+ln(`M${-B.ww} ${H0-40}H${B.ww}`,'#4a4b55',8);
  if(f=='raincoat')o+=ln(`M0 ${S+10}V${y1}`,fold,4)+rep(4,i=>C(9,S+34+i*36,4,'#fff',SK3));
  if(f=='patient')o+=ln(`M-22 ${S-4}L10 ${S+50}V${y1}`,shade(col,-.3),4)+rep(8,i=>C(-34+(i%3)*32,S+48+(i/3|0)*46,3.5,'#7fb0ba'));
 }
 if(!f||g.up=='butterfly'){
  const u=g.up,hem=H0+(u=='barong'?30:u=='tee'||u=='jersey'||u=='sando'||u=='scrubs'?6:g.add&&has('belt')?-20:2);
  if(!f)o+=patterned(torsoPath(B,hem),S,hem,col,g.print);
  if(u=='tee')o+=ln(`M-22 ${S-4}Q0 ${S+17} 22 ${S-4}`,g.trim||shade(col,-.3),6);
  if(u=='scrubs')o+=P(`M-20 ${S-6}L0 ${S+30}L20 ${S-6}z`,skin,SK3)+R(-B.ww+10,H0-46,34,32,shade(col,-.08),3,SK3);
  if(u=='sando')o+=P(`M-24 ${S-8}Q0 ${S+40} 24 ${S-8}z`,skin,SK3)+[-1,1].map(k=>P(`M${k*(B.sw+3)} ${S+44}Q${k*(B.sw-22)} ${S+26} ${k*(B.sw-22)} ${S-3}L${k*(B.sw+3)} ${S+6}z`,skin,SK3)).join('');
  if(u=='jersey')o+=P(`M-20 ${S-6}L0 ${S+24}L20 ${S-6}z`,skin,SK3);
  if(u=='polo'||u=='button'||u=='blouse'){
   if(u=='blouse')o+=P(`M-21 ${S-7}Q0 ${S+20} 21 ${S-7}z`,skin,SK3);
   o+=ln(`M0 ${S+(u=='polo'?14:18)}V${u=='polo'?S+72:hem}`,fold,3.5)+rep(u=='polo'?2:4,i=>C(0,S+34+i*31,3.8,shade(col,.6),`stroke="${INK}" stroke-width="2"`));
   if(!has('roman'))o+=u=='blouse'?[-1,1].map(k=>P(`M${k*3} ${S+13}Q${k*36} ${S+26} ${k*36} ${S-3}L${k*20} ${S-9}Q${k*14} ${S+6} ${k*3} ${S+13}z`,shade(col,.3),SK3)).join(''):[-1,1].map(k=>P(`M0 ${S+17}L${k*28} ${S+25}L${k*31} ${S-5}L${k*17} ${S-12}z`,shade(col,.14),SK3)).join('')}
  if(u=='barong'){o+=P(`M-19 ${S-13}H19V${S+3}H-19z`,col,SK3)+ln(`M0 ${S+3}V${S+96}`,'#b39d62',4)+[-1,1].map(k=>ln(`M${k*22} ${S+16}V${hem-12}`,'#c9b67e',4)+rep(5,i=>P(`M${k*22} ${S+26+i*32}l8 10l-8 10l-8 -10z`,'none','stroke="#b39d62" stroke-width="3"'))).join('')+rep(3,i=>C(0,S+22+i*28,3.6,'#b39d62'))}
 }
 // hung, pinned or tied on
 if(has('ribbon'))o+=P(`M0 ${S+22}L-27 ${S+10}V${S+40}zM0 ${S+22}L27 ${S+10}V${S+40}zM-4 ${S+24}L-13 ${S+66}L0 ${S+56}L13 ${S+66}L4 ${S+24}z`,g.lowC,SK3)+C(0,S+23,7,shade(g.lowC,.15),SK3);
 if(has('bow'))o+=P(`M0 ${S+12}L-22 ${S+1}V${S+24}zM0 ${S+12}L22 ${S+1}V${S+24}z`,'#1f1a1c',SK3);
 if(has('tie'))o+=P(`M-9 ${S+13}H9L6 ${S+27}L14 ${S+102}L0 ${S+118}L-14 ${S+102}L-6 ${S+27}z`,g.addC||(g.over?'#a83246':'#8c2f3f'),SK3);
 if(has('roman'))o+=R(-24,S-15,48,19,'#1b1b20',5,SK3)+R(-10,S-14,20,16,'#fff',2);
 if(has('belt'))o+=R(-B.hw-1,H0-31,B.hw*2+2,13,'#2a1d18',2,SK3)+R(-9,H0-33,18,17,'#e0c060',3,SK3);
 if(has('patch'))o+=P(`M${B.sw*.32} ${S+46}h26v18q-13 12 -26 0z`,g.trim||g.lowC||'#23407a',SK3)+C(B.sw*.32+13,S+56,4,'#f2c94c');
 if(has('straps'))o+=[-1,1].map(k=>ln(`M${k*(B.sw-22)} ${S-1}L${k*(B.ww-8)} ${H0-24}`,INK,15)+ln(`M${k*(B.sw-22)} ${S-1}L${k*(B.ww-8)} ${H0-24}`,g.lowC,8)).join('');
 if(has('stole'))o+=[-1,1].map(k=>P(`M${k*17} ${S-6}L${k*40} ${S-2}L${k*37} ${seat>.5?H0+14:-96}H${k*13}z`,g.addC||'#2f8f5b',SK3)+(seat>.5||!has('roman')?'':P(`M${k*25} ${-150}v28M${k*25-9} ${-141}h18`,'none','stroke="#f2d98a" stroke-width="5"'))).join('');
 if(has('sash'))o+=R(-B.ww-2,H0-48,B.ww*2+4,18,g.addC||'#c0392b',3,SK3)+P(`M${D*24} ${H0-32}l${D*8} 62h${-D*22}z`,g.addC||'#c0392b',SK3);
 if(has('armband'))o+='';
 if(g.over)o+=overOn(g,B,S,H0,d,seat,c);
 if(has('rosary'))o+=ln(`M-24 ${S}Q0 ${S+124} 24 ${S}`,'#7a4a2b',4)+P(`M0 ${S+62}v32M-9 ${S+73}h18`,'none','stroke="#c9a34a" stroke-width="6" stroke-linecap="round"');
 if(has('steth'))o+=ln(`M-27 ${S-4}Q-34 ${S+62} -4 ${S+72}Q24 ${S+64} 27 ${S-4}`,'#3a4658',6)+C(-4,S+82,10,'#c8d0d8',SK3);
 if(has('idlace'))o+=ln(`M-20 ${S-3}L0 ${S+88}L20 ${S-3}`,'#d8a62b',4.5)+R(-14,S+86,28,36,'#fff',4,SK3)+C(0,S+98,6,'#c98a56')+ln(`M-7 ${S+112}h14`,'#8a94a0',3);
 if(has('medal'))o+=ln(`M-22 ${S-3}L0 ${S+72}L22 ${S-3}`,'#c0392b',8)+C(0,S+82,16,'#f2c94c',SK3);
 if(has('badge'))o+=P(`M${B.sw*.45} ${S+34}l8 10 12 2 -9 10 2 13 -13 -6 -13 6 2 -13 -9 -10 12 -2z`,'#f2c94c',SK3)+R(-B.sw*.45-16,S+44,32,11,'#e9e3cc',2,SK3);
 if(has('epaulet'))o+=[-1,1].map(k=>R(k*(B.sw-20)-14,S-4,28,10,'#c9a34a',3,SK3)).join('');
 if(has('reflect'))o+=R(-B.sw+4,S+70,B.sw*2-8,14,'#e8f06a',0,SK3);
 if(has('corsage'))o+=C(-B.sw*.45,S+38,9,'#fff',SK3)+C(-B.sw*.45,S+38,4,'#e5557c')+ln(`M${-B.sw*.45} ${S+47}l-4 13`,'#4f9b4a',4);
 if(has('towel'))o+=P(`M${-D*20} ${S-13}Q${-D*46} ${S-10} ${-D*(B.sw-2)} ${S+6}L${-D*(B.sw-8)} ${S+82}H${-D*(B.sw-42)}Q${-D*30} ${S+30} ${-D*14} ${S+4}z`,'#fdfdfb',SK3)+ln(`M${-D*(B.sw-11)} ${S+68}H${-D*(B.sw-40)}`,'#d8372f',5);
 if(has('scarf'))o+=R(-32,S-16,64,24,g.addC||'#c0392b',10,SK3);
 return o}
function overOn(g,B,S,H0,d,seat,c){const k=g.over,col=g.overC,w=B.sw+3,side=(q,y1,inn)=>P(`M${q*15} ${S-9}L${q*(w-14)} ${S-2}Q${q*(w+2)} ${S+6} ${q*(w+2)} ${S+30}L${q*(B.ww+6)} ${L(S,H0,.6)}L${q*(B.hw+10)} ${y1}H${q*inn}L${q*inn} ${S+58}z`,col,SK);
 if(k=='labcoat')return [-1,1].map(q=>side(q,seat>.5?H0+16:H0+62,13)+P(`M${q*15} ${S-9}L${q*38} ${S+18}L${q*14} ${S+62}z`,shade(col,-.06),SK3)+R(q*(B.hw-10)-15,H0-2,30,24,col,3,SK3)).join('');
 if(k=='jacket')return [-1,1].map(q=>side(q,H0+8,9)+ln(`M${q*22} ${H0-2}H${q*(B.hw+4)}`,shade(col,-.25),7)).join('')+P(`M-34 ${S-2}Q0 ${S+26} 34 ${S-2}L22 ${S-16}H-22z`,shade(col,-.15),SK3);
 if(k=='suit')return [-1,1].map(q=>side(q,H0+20,5)+P(`M${q*15} ${S-9}L${q*42} ${S+24}L${q*28} ${S+34}L${q*6} ${S+84}z`,shade(col,.14),SK3)).join('')+C(5,H0-34,4.5,'#d9c27a',SK3);
 if(k=='cardigan')return [-1,1].map(q=>side(q,H0+12,17)).join('')+rep(2,i=>C(-24,S+92+i*30,4,shade(col,.5),SK3));
 if(k=='vest')return [-1,1].map(q=>P(`M${q*17} ${S-8}L${q*(w-22)} ${S-3}L${q*(w-16)} ${S+48}L${q*(B.ww+4)} ${L(S,H0,.6)}L${q*(B.hw+5)} ${H0-2}H${q*4}V${S+46}z`,col,SK)+ln(`M${q*8} ${S+88}H${q*(B.ww+1)}`,'#f6f3a8',11)).join('')+(g.overText?T(0,H0-18,24,g.overText,'#fff',`stroke="${INK}" stroke-width="5" paint-order="stroke"`):'');
 if(k=='apron')return P(`M-30 ${S+26}H30L36 ${S+76}L${B.ww+6} ${S+92}L${B.hw+8} ${seat>.5?H0+24:H0+66}Q0 ${(seat>.5?H0+24:H0+66)+9} ${-B.hw-8} ${seat>.5?H0+24:H0+66}L${-B.ww-6} ${S+92}L-36 ${S+76}z`,col,SK)+ln(`M-30 ${S+27}L-22 ${S-6}M30 ${S+27}L22 ${S-6}`,shade(col,-.2),6)+R(-24,H0-20,48,32,shade(col,-.07),4,SK3);
 return ''}
/* sleeves follow the arm: none, short or long */
function sleeveOf(g,B,Sh,El,Hd,k){const u=g.up,f=g.full,over=g.over,col=f&&u!='butterfly'?g.fullC:g.upC,wide=B.aw+(['cassock','alb','toga','habit'].includes(f)?26:12);
 const short=n=>sleeve([Sh,along(Sh,El,n||.72)],B.aw+15,col),long=(c,w)=>sleeve([Sh,El,along(El,Hd,.86)],w||B.aw+9,c);
 let o='';
 if(u=='butterfly')o=P(`M${n1(Sh[0]-k*14)} ${Sh[1]+6}Q${n1(Sh[0]-k*2)} ${Sh[1]-62} ${n1(Sh[0]+k*40)} ${Sh[1]-34}Q${n1(Sh[0]+k*60)} ${Sh[1]+6} ${n1(Sh[0]+k*36)} ${Sh[1]+44}Q${n1(Sh[0]+k*8)} ${Sh[1]+40} ${n1(Sh[0]-k*14)} ${Sh[1]+6}z`,shade(col,.25),SK)+ln(`M${n1(Sh[0])} ${Sh[1]+4}L${n1(Sh[0]+k*34)} ${Sh[1]-22}M${n1(Sh[0]+k*4)} ${Sh[1]+12}L${n1(Sh[0]+k*42)} ${Sh[1]+12}`,shade(col,-.1),3.5);
 else if(u=='sando'||u=='jersey')o='';
 else if(g.roll)o=sleeve([Sh,El],B.aw+13,col)+`<path d="M${pt(along(Sh,El,.8))}L${pt(El)}" stroke="${shade(col,.3)}" stroke-width="${B.aw+13}"/>`;
 else if((u=='button'||u=='barong'||LONGSLEEVE.includes(f))&&!g.short)o=long(col,wide);
 else if(f=='gown'||f=='patient'||f=='dress'||f=='duster')o=short(f=='dress'?.5:.62);
 else o=short();
 if((g.add||[]).includes('armband')&&k<0)o+=sleeve([along(Sh,El,.45),along(Sh,El,.75)],B.aw+13,'#1b1b20');
 if(['labcoat','jacket','suit','cardigan'].includes(over))o=long(g.overC,B.aw+13);
 return o}

/* ---------- the whole person ---------- */
const zzz=(x,y,t)=>rep(3,i=>{const q=(t*.4+i/3)%1;return `<text x="${(x+q*46).toFixed(1)}" y="${(y-q*120).toFixed(1)}" font-family="Arial,sans-serif" font-weight="700" font-size="${(26+q*30).toFixed(1)}" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${Math.min(1,4*(1-q),6*q).toFixed(2)}">Z</text>`});
function handAt(c,r,k){const n=k<0?'a':'b',B=bodyOf(c),a=r.lean*Math.PI/180,x=r['h'+n+'x'],y=r['h'+n+'y']-B.hip;return[r.hx+x*Math.cos(a)-y*Math.sin(a),r.hip+x*Math.sin(a)+y*Math.cos(a)]}
// the chair and the school desk, drawn under or around whoever uses them and left standing when they get up
const emptyChair=()=>thin(R(-80,-306,160,30,'#a7774a',8)+R(-74,-262,148,24,'#a7774a',8)+R(-78,-292,14,180,'#8a5a34')+R(64,-292,14,180,'#8a5a34')+R(-76,-106,14,106,'#7a5233')+R(62,-106,14,106,'#7a5233')+R(-88,SEAT+2,176,20,'#8a5a34',6));
const emptyDesk=()=>thin(R(-116,-180,15,180,'#7a5233')+R(101,-180,15,180,'#7a5233')+R(-106,-180,212,70,'#b98a58')+R(-134,-200,268,24,'#d3a56c',6)+ln('M-90 -146H90','#9a7040',4));
function person(c,s,r,g,t,m){
 const B=bodyOf(c),d=facing(s),D=d||1,back=s.face=='back',skin=SKIN[c.skin]||c.skin||SKIN.tan,old=ageOf(c)=='elder',hc=c.hairColor||(old?'#b9b6b2':'#241813');
 const q=s.pose||'stand',drop=r.hip-B.hip,lie=q=='lie',desk=r.desk>.5,nap=q=='desk_sleep'||q=='slump',mood=nap?'sleepy':s.mood||'neutral',asleep=q=='desk_sleep'||(lie&&mood=='sleepy');
 let o=lie?'':E(0,3,(q=='kneel'?92:78),12,'#000','opacity=".2"');
 if(r.wheel>.5)o+=thin(R(-100,-352,200,352,'#7f2436',30)+R(-52,-400,104,66,'#7f2436',18));
 else if(r.seat>.5&&s.seat!==false)o+=emptyChair();
 const legs=legsOf(B,r,g,d,skin),low=r.seat>.5;
 // upper body, in its own space: it sinks with the hips and leans from them
 const arms=[-1,1].map(k=>{const n=k<0?'a':'b',Sh=[k*(B.sw-14),B.sh+19],[El,Hd]=elbow(Sh,[r['h'+n+'x'],r['h'+n+'y']],B.ua,B.fa,k);
  const point=q=='point'&&k==D&&!m.walk,th=Math.atan2(Hd[1]-El[1],Hd[0]-El[0]),hx=n1(Hd[0]+Math.cos(th)*5),hy=n1(Hd[1]+Math.sin(th)*5);
  return{k,Hd,s:tube([Sh,El,Hd],B.aw-5,skin)+sleeveOf(g,B,Sh,El,Hd,k)+(point?ln(`M${hx} ${hy}l${n1(Math.cos(th)*27)} ${n1(Math.sin(th)*27)}`,INK,15)+ln(`M${hx} ${hy}l${n1(Math.cos(th)*27)} ${n1(Math.sin(th)*27)}`,skin,8):'')+C(hx,hy,B.aw*.66,skin,SK3)+ln(`M${n1(hx+Math.cos(th-1.5*k*D)*4)} ${n1(hy+Math.sin(th-1.5*k*D)*4)}l${n1(Math.cos(th-.7*k*D)*9)} ${n1(Math.sin(th-.7*k*D)*9)}`,shade(skin,-.35),3)}});
 let h=s.hold?{...hold0(s)}:null;const real=1/(sizeOf(c)||1);let held='',behind='';
 if(h&&!m.passing){const a=arms.find(x=>x.k==D),two=['hold','sit','read','open'].includes(q)&&h.type!='umbrella',k=(h.scale||.9)*real;if(q=='open')h={...h,u:ez(((m.s??9)-.15)/.9)};
  if(h.type=='umbrella'&&!h.svg)held=G(`translate(${pt(a.Hd)}) scale(${D*(h.scale||1)*real} ${(h.scale||1)*real}) rotate(${-14-r.lean*D})`,prop(h));
  else if(desk&&(['desk','desk_sleep','write'].includes(q)||/^(laptop|book|notebook|paper|pencil|box)$/.test(h.type)&&!['hold','give','read','open'].includes(q))){held='';h.lies=1}
  else if(q=='carry')behind=G(`translate(${D*(B.sw+40)} ${B.sh+22}) rotate(${D*-9}) scale(${k*.86})`,prop(h));
  else if(two){const by=(arms[0].Hd[1]+arms[1].Hd[1])/2,tall=(TALL[h.type]||0)+(/^(paper|letter|letter_open|book|notebook)$/.test(h.type)&&B.hs>1?26:0);held=G(`translate(${n1((arms[0].Hd[0]+arms[1].Hd[0])/2+(s.attable&&q=='sit'?D*30:0))} ${n1(by+(q=='sit'?6:26)+tall)}) scale(${k})`,prop(h))}
  else{const hang=HANG[h.type],low=['stand'].includes(q)||m.walk;held=G(`translate(${pt(a.Hd)}) scale(${k})`,G(`translate(0 ${GRIP[h.type]??(low?hang??44:6)})`,prop(h)))}}
 const hat=s.hat===null?null:s.hat||g.hat,hatC=s.hatC||g.hatC,covered=['hood','veil','helmet'].includes(hat),hair=c.hair||'short';
 const rear=hatBack(hat,hatC)+(covered&&hat!='veil'?'':hat=='veil'&&g.full=='habit'?'':hairBack(hair,hc));
 let head=[-1,1].map(k=>E(k*102,-414,17,23,skin,SK)+ln(`M${k*104} -422q${k*8} 8 0 16`,shade(skin,-.3),4)).join('');
 const jaw={round:'M-104 -432Q-104 -532 0 -532Q104 -532 104 -432Q104 -325 0 -325Q-104 -325 -104 -432z',long:'M-98 -440Q-100 -532 0 -532Q100 -532 98 -440Q98 -366 44 -330Q0 -308 -44 -330Q-98 -366 -98 -440z',square:'M-102 -436Q-104 -532 0 -532Q104 -532 102 -436L98 -376Q84 -326 36 -324H-36Q-84 -326 -98 -376z'}[c.jaw||(ageOf(c)=='child'||ageOf(c)=='toddler'?'round':sexOf(c)=='f'?['round','long'][hash(c.id||'')%2]:['round','square','long'][hash(c.id||'')%3])];
 head+=P(jaw,back?hc:skin,SK)+(back?'':P(jaw,'url(#shH)'));
 if(back)head+=(hair=='bald'||hair=='balding'?P(jaw,skin,SK):ln('M-60 -500Q-20 -524 30 -518M-70 -400v40M0 -390v46M70 -400v40',shade(hc,.2),5))+(hat?hatOn(hat,hatC,0):'');
 else head+=(hat&&!['party','straw','salakot','veil'].includes(hat)?(covered?'':hatHair(hair,hc)):hat=='veil'&&g.full=='habit'?'':hairFront(hair,hc,D,c.capColor))+face(mood,d,m.talk,t,m.seed,c,m.u)+(hat?hatOn(hat,hatC,d):'')+((g.add||[]).includes('headset')?ln('M-108 -424Q-112 -546 0 -546Q112 -546 108 -424','#2a2f3a',11)+E(-108,-416,15,24,'#2a2f3a',SK3)+E(108,-416,15,24,'#2a2f3a',SK3)+ln(`M${D*106} -398Q${D*90} -346 ${D*44} -352`,'#2a2f3a',6):'');
 const piv=L(-326,-428,r.piv),onHead=x=>G(`translate(${n1(r.headx)} ${n1(r.heady)}) scale(${B.hs}) translate(0 428) rotate(${n1(r.tilt)} 0 ${n1(piv)})`,x),hd=`<g data-h="${esc(c.id||'')}">`+onHead(head)+'</g>'+(back?onHead(rear):'');
 const torso=clothes(c,g,B,d,r,t,m.walk>0),pack=(g.add||[]).includes('backpack')||s.backpack?thin(R(-B.sw-8,B.sh+14,B.sw*2+16,132,s.backpack&&s.backpack!==true?s.backpack:'#3f6fb5',22)):'';
 const up=x=>G(`translate(${n1(r.hx)} ${n1(drop)}) rotate(${n1(r.lean)} 0 ${B.hip})`,x),A=arms.map(a=>a.s).join('');
 const strap=s.backpack?[-1,1].map(k=>ln(`M${k*(B.sw-20)} ${B.sh}Q${k*(B.sw-6)} ${B.sh+50} ${k*(B.ww-2)} ${B.sh+96}`,INK,15)+ln(`M${k*(B.sw-20)} ${B.sh}Q${k*(B.sw-6)} ${B.sh+50} ${k*(B.ww-2)} ${B.sh+96}`,s.backpack===true?'#3f6fb5':s.backpack,8)).join(''):'';
 const bodyS=(back||nap?'':onHead(rear))+NECK(B,shade(skin,-.12))+torso+strap+(s.pocket&&!back?G(`translate(${D*B.sw*.46} ${B.sh+72})`,G('translate(0 6) rotate(-6) scale(.46)',prop(typeof s.pocket=='string'?{type:s.pocket}:s.pocket))+R(-25,-6,50,36,shade(g.over?g.overC:g.full?g.fullC:g.upC,-.12),4,SK3)):'')
  +(s.wet&&!back?rep(7,i=>{const u=(t*.7+i*.37)%1;return P(`M${n1((i-3)*B.sw*.27)} ${n1(L(B.sh+40,B.hip+90,u))}q-7 12 0 16q7 -4 0 -16z`,'#a9dcf3',`stroke="${INK}" stroke-width="2" opacity="${n1((1-u)*10)/10}"`)}):'');
 if(r.wheel>.5&&!lie){const a=(m.v??1)*7*Math.sin(t*1.7),w=G(`translate(0 ${WHEEL+8}) rotate(${q=='drive'?n1(a):0})`,E(0,0,92,58,'none',`stroke="${INK}" stroke-width="22"`)+E(0,0,92,58,'none','stroke="#5b4636" stroke-width="13"')+ln('M-82 0H82M0 4V52',INK,17)+ln('M-82 0H82M0 4V52','#5b4636',9)+E(0,4,25,18,'#c8d0d8',SK3));
  return o+up(pack+bodyS+(nap?'':hd))+w+up(A+(nap?onHead(rear)+hd:''))}
 if(lie){const k=d<0?-1:1;return G(`translate(${k*280*r.rot} ${-92*r.rot}) rotate(${-90*k*r.rot})`,(low?'':legs)+up(pack+bodyS+A+hd))+(asleep?zzz(-k*150,-230,t):'')}
 if(desk){const top=emptyDesk(),
  item=h&&h.lies?G(`translate(${(nap?-1:1)*D*92} -198) scale(${(h.scale||.9)*real})`,prop(h)):q=='write'?thin(R(-46,-204,92,8,'#fff',2)):'';
  return o+up(pack+bodyS+(nap?'':hd))+legs+top+up(held+A+(nap?onHead(rear)+hd:''))+item+(asleep?zzz(D*60,-420,t):'')}
 return o+(low?up(pack+bodyS)+legs+(g.full||['skirt','longskirt'].includes(g.low)?up(lapCloth(g,B,r,d)):'')+up(hd+(s.attable&&['sit','drink'].includes(q)?A+held:held+A)):legs+up((back?'':pack)+behind+bodyS+hd+held+A+(back?pack:'')))}
// a skirt over the lap, drawn above the thighs
const lapCloth=(g,B,r,d)=>{const col=g.full?g.fullC:g.lowC;return P(skirtShape(B,B.hip-34,0,g.full&&LONG[g.full]>-50?34:24,0,1,d),col,SK)};
// under a stiff hat only the sides of the hair show
const hatHair=(h,c)=>['bald'].includes(h)?'':[-1,1].map(s=>P(`M${s*108} -400Q${s*118} -470 ${s*92} -486Q${s*84} -446 ${s*94} -404z`,c,SK)).join('');
/* head and shoulders of someone from the cast, for a photo or a thought: centred on 0, bottom at y, cut to w x 2h */
const plainWear=c=>jobWear(c)||(dressed(c)?outWear(c):null);
function bust(id,y,w,h,mood){const c=STORY.cast[id];if(!c)return'';const s={pose:'stand',face:0,mood,hold:null},B=bodyOf(c),k=h*2/300,key=`b${id}${w}${h}`.replace(/\W/g,'_');
 return`<clipPath id="${key}"><rect x="${-w}" y="${y-h*2}" width="${w*2}" height="${h*2}" rx="4"/></clipPath><g clip-path="url(#${key})"><g stroke="none" stroke-width="1" transform="translate(0 ${n1(y-(B.sh+62)*k)}) scale(${n1(k*1000)/1000})">${person({...c,id:c.id+'_pic'},s,rig(c,s,0,{seed:0,walk:0}),outfitOf(c,{_wear:{wear:plainWear(c)||c.outfit||'polo'}},STORY),1,{seed:0,walk:0}).replace(/data-h=/g,'data-pic=')}</g></g>`}
