/* checks.js: what stops the film (check), what needs a second look (look), who wears what (wardrobe),
   and what is hidden or cut off in the real picture (audit) */
const half=(id,p)=>szOf(id,p)*(p.pose=='lie'?280:/^desk|write/.test(p.pose)||p.seated=='desk'?135:102);
const wearName=w=>typeof w=='object'?w.outfit||'own mix':w;
// words in a line that the picture should show: [word, what counts as shown]
const SHOW=[[/\bpayong\b|\bumbrella\b/i,['umbrella','umbrella_closed']],[/\b(naka|na|maka|makaka)?tulog\b|\bnatutulog\b|\basleep\b|\bsleeping\b/i,['lie','desk_sleep']],[/\b(um|na|naka|uma)?upo\b/i,['sit','desk','desk_sleep','write']],[/\bnakahiga\b|\bhumiga\b/i,['lie']],
 [/\bluhod\b|\blumuhod\b|\bnakaluhod\b/i,['kneel']],[/\bnagmano\b|\bmano po\b/i,['mano']],[/\b(ni|na|yu)?yakap\b|\byumakap\b|\bniyakap\b/i,['hug']],[/\bkumakain\b|\bkumain\b|\bkinain\b/i,['eat','food','plate','baon']],[/\bkape\b|\bcoffee\b(?! ?(shop|house))/i,['cup','drink']],[/\b(um)?i?inom\b|\buminom\b/i,['drink','cup','bottle']],[/\bnagsusulat\b|\bnagsulat\b/i,['write']],[/\bnagwawalis\b|\bnagwalis\b|\bwalis\b/i,['sweep','broom']],[/\bnagdasal\b|\bnagdadasal\b|\bnanalangin\b/i,['pray','kneel']],[/\btumakbo\b|\btumatakbo\b/i,['moves']],
 [/\bbigas\b|\bsako\b/i,['sack']],[/\bpera\b|\bbayad\b|\bsweldo\b/i,['money']],[/\bcellphone\b|\bphone\b/i,['phone']],[/\bsulat\b|\bliham\b/i,['letter','letter_open','paper']],[/\blibro\b/i,['book']],[/\bbulaklak\b/i,['flowers']],[/\bregalo\b/i,['gift']],[/\bsusi\b/i,['key']],[/\blaptop\b/i,['laptop']],[/\bcake\b/i,['cake']],[/\bbaon\b/i,['baon']],[/\bdiploma\b/i,['diploma']],[/\bkahon\b/i,['box']],[/\bmedalya\b/i,['medal']],[/\bgamot\b/i,['medicine']],[/\bbisikleta\b/i,['bicycle']],[/\btricycle\b/i,['tricycle']],[/\bkalabaw\b/i,['carabao']],[/\baso\b/i,['dog']],[/\bpusa\b/i,['cat']],[/\bbasket\b/i,['basket']],
 [/\btinapay\b|\bpandesal\b/i,['bread','groceries']],[/\bgatas\b/i,['milk','groceries','bottle']],[/\bsapatos\b/i,['shoes','shoebox','feet']],[/\btsinelas\b/i,['tsinelas','wears tsinelas','feet']],[/\bsobre\b/i,['letter','letter_open']],[/\blitrato\b|\blarawan\b/i,['photo']],
 [/\bkumatok\b|\bkumakatok\b/i,['knock']],[/\bpinto\b/i,['door','doorstep']],[/\bmanibela\b/i,['drive','drive_hurt','slump']],[/\bdibdib\b/i,['chest','drive_hurt']],[/\bd[iy]?ya?ket\b|\bjacket\b/i,['wears jacket']],[/\bbinuksan\b.*\bsobre\b/i,['open']]];
// where a line says we are. A place that contradicts it is the first thing a viewer notices
const INDOORS=/\b(pumasok|nakapasok|(na)?sa loob|sala|kusina|kwarto|kuwarto|silid|sopa)\b/i,DRIVING=/\b(pinaandar|(nag|nagma|mag)maneho|manibela|pasahero)\b/i,FEEL=[[/\b(ngumiti|nakangiti|ngumingiti)\b/i,['happy','proud','love','laugh','shy','smug']],[/\b(umiyak|umiiyak|naiyak|luha)\b/i,['cry']],[/\b(nagulat|gulat)\b/i,['shock']],[/\b(natawa|tumawa)\b/i,['laugh','happy']]];
const CAFE=/\b(coffee ?shop|coffee ?house|caf[eé]|kapihan)(?![\wé])/i,EATERY=/\b(karinder[iy]+a|carinderia|turo-?turo)\b/i,
 // words that give someone a reason to get up, and to sit down
 UP=/tayo\b|tumayo|tumindig|bumangon|lumapit|lapit|umalis|aalis|paalis|lumabas|lalabas|pumunta|lumakad|naglakad|tumakbo|sumayaw|sumalubong|salubong|paalam|yakap|yumakap|uuwi|umuwi|stood|stand|left|leave|walk/i,DOWN=/upo\b|umupo|naupo|tabi|sat\b|sit\b|seat/i;
const PEOPLE=[[/\b(titser|teacher|guro|ma'?am)\b/i,['teacher','principal']],[/\b(father|pari|padre)\b/i,['priest']],[/\b(pulis)\b/i,['police']],[/\b(doktor|doktora|doc)\b/i,['doctor']],[/\b(nurse|nars)\b/i,['nurse']],[/\bmagsasaka\b/i,['farmer']],[/\b(tindera|tindero)\b/i,['vendor']],[/\b(guard|gwardya)\b/i,['guard']],[/\btanod\b/i,['tanod']],[/\b(kapitan)\b/i,['kapitan']],[/\b(madre|sister)\b/i,['nun']]];
function look(){const o=[],at=k=>`scene ${k.si+1} line ${k.li+1}`;
 TL.forEach(k=>{const v=[];Object.entries(k.st).forEach(([id,p])=>{v.push(p.pose);if(!seen(p))return;if(p.seated)v.push(p.seated=='desk'?'desk':'sit');for(const h of[p.hold,p.pocket,p.thought])if(h){v.push(h.svg?'svg':h.type||h);if(h.on)v.push(h.on.type||h.on)}const g=outfitOf(STORY.cast[id],p,STORY);v.push('wears '+g.feet,'wears '+(g.over||''));if(k.prev[id]&&k.prev[id].x!=p.x)v.push('moves')});if(k.pass){const h=hold0({hold:k.pass.item});v.push(h.type);if(h.on)v.push(h.on.type||h.on)}v.push(k.cam.split(':')[0],k.s.place);
  (k.s.props||[]).forEach(p=>{if(k.li>=(p.from||0)&&k.li<=(p.to??99)){v.push(p.svg?'svg':p.type);if(p.on)v.push(p.on.type||p.on)}});if(k.s.bgSvg)v.push('svg');if(k.s.place=='farm')v.push('carabao');
  SHOW.forEach(([re,w])=>{const m=k.l.say.match(re);if(m&&!w.some(x=>v.includes(x))&&!(v.includes('svg')&&w.some(x=>PROP[x])))o.push(`${at(k)}: says "${m[0]}" but the picture has no ${w.join(' / ').replace('wears ','one wearing a ')}`)});
  const jobs=Object.keys(k.st).map(id=>STORY.cast[id].job);PEOPLE.forEach(([re,w])=>{const m=k.l.say.match(re);if(m&&!w.some(x=>jobs.includes(x)))o.push(`${at(k)}: says "${m[0]}" but nobody there has the job ${w.join(' / ')}`)});
  const pl=k.s.place,on=Object.values(k.st).filter(seen),say=k.l.say;let m;
  if((m=say.match(INDOORS))&&!k.s.bgSvg&&OUTDOOR.includes(pl)&&pl!='doorstep'&&pl!='plain')o.push(`${at(k)}: WRONG PLACE, says "${m[0]}" but "${pl}" is outdoors; use sala, kitchen, bedroom, classroom or another room`);
  if(pl=='house'&&k.li==0&&on.some(p=>[...SEATED,'write','read','eat','lie'].includes(p.pose)))o.push(`${at(k)}: "house" shows the OUTSIDE of a house, but people sit, read, eat or sleep there; use sala, kitchen or bedroom if they are home`);
  for(const x of new Set([say,k.li==0&&k.s.sign||''])){if((m=x.match(CAFE))&&!k.s.bgSvg&&pl!='cafe')o.push(`${at(k)}: WRONG PLACE, "${m[0]}" but the place is "${pl}"${pl=='restaurant'?', which is drawn as a karinderya':''}; use cafe if they are there now`);
   if((m=x.match(EATERY))&&!k.s.bgSvg&&pl!='restaurant')o.push(`${at(k)}: WRONG PLACE, "${m[0]}" but the place is "${pl}"; use restaurant if they are there now`)}
  Object.entries(k.st).forEach(([id,p])=>{const a=k.prev[id];if(!seen(p))return;const moved=a&&(a.x!=p.x||(a.y||0)!=(p.y||0)),nx=TL[TL.indexOf(k)+1],leaves=nx&&nx.si==k.si&&nx.st[id]&&nx.st[id].x!=p.x;
   if(k.li>0&&a&&!moved&&a.seated&&!p.seated&&p.pose=='stand'&&!leaves&&!UP.test(say))o.push(`${at(k)}: ${id} stands up but the line gives no reason; use pose sit, or a gesture, to keep them in the chair`);
   if(k.li>0&&a&&!moved&&!a.seated&&p.seated&&!DOWN.test(say))o.push(`${at(k)}: ${id} sits down but the line gives no reason; seat them from the first line of the scene`);
   if(k.li==0&&(k.s._again||[]).includes(id)&&!p.seated&&!UP.test(say))o.push(`${at(k)}: ${id} was sitting here in the last scene and now stands; leave "pose" out to keep them seated`);
   if(['eat','drink'].includes(p.pose)&&!p.seated&&['cafe','restaurant','kitchen','sala'].includes(pl)&&(k.li==0||a.pose!=p.pose))o.push(`${at(k)}: ${id} ${p.pose}s standing up; add "seated":true`)});
  if((m=say.match(DRIVING))&&!k.s.bgSvg&&!/^jeep_/.test(pl))o.push(`${at(k)}: WRONG PLACE, says "${m[0]}" but nobody is driving; use place jeep_drive (driver's seat), jeep_in or jeep_road`);
  FEEL.forEach(([re,w])=>{if((m=say.match(re))&&on.length&&!on.some(p=>w.includes(p.mood)))o.push(`${at(k)}: says "${m[0]}" but nobody looks ${w[0]}`)});
  if(k.l.who&&!seen(k.st[k.l.who]))o.push(`${at(k)}: ${k.l.who} speaks from outside the picture`)});
 // stillness: three lines in a row in which nobody moves, turns, changes pose, or picks anything up
 let run=0;TL.forEach((k,i)=>{const p=TL[i-1],key=x=>JSON.stringify(Object.entries(x.st).map(([id,s])=>[id,s.x,s.pose,s.face,s.hold]));run=p&&p.si==k.si&&key(p)==key(k)&&!k.pass?run+1:0;if(run==2)o.push(`${at(k)}: nobody has moved for three lines; give someone an action`)});
 let same=0;TL.forEach((k,i)=>{const p=TL[i-1];same=p&&p.cam==k.cam&&k.cam!='wide'?same+1:0;if(same==2)o.push(`${at(k)}: third shot in a row with the camera on ${k.cam}`)});
 return o}
/* clothes: every outfit must fit the person, the place and the occasion, and every change needs a reason */
const SCANT=['sando','home_m','home_f','sleep_shirt','pajama','lolo_home','beach_m','beach_f','gym','patient','duster'];
function dress(){const o=[],C0=STORY.cast,looks={};
 const plain=Object.keys(C0).filter(id=>!dressed(C0[id]));if(plain.length)o.push(`${plain.join(', ')}: one outfit for the whole story; give "age", "sex" and, if they have one, "job", and their clothes will follow it`);
 for(const id in C0){const c=C0[id];if(!dressed(c))continue;
  if(!c.age)o.push(`cast.${id}: no "age"`);if(!c.sex)o.push(`cast.${id}: no "sex"; drawn as ${sexOf(c)=='f'?'female':'male'} because of the hair`);
  if((c.age=='child'||c.age=='toddler')&&c.job&&!['student','sakristan','athlete'].includes(c.job))o.push(`cast.${id}: a child with the job ${c.job}`);
  const z=c.size;if(z&&c.age&&Math.abs(z-SIZE_BY_AGE[c.age])>.14)o.push(`cast.${id}: size ${z} does not look like ${c.age}; usual is ${SIZE_BY_AGE[c.age]}`);
  const l=[c.hair||'short',c.hairColor||'',c.skin||'tan',ageOf(c),!!c.glasses,c.build||'',c.beard||''].join();if(looks[l])o.push(`cast.${id} and cast.${looks[l]} have the same hair, skin, age and build; change one so viewers can tell them apart in uniform`);looks[l]=id}
 const school=[];STORY.scenes.forEach((s,i)=>(s.people||[]).forEach(p=>{const c=C0[p.id],r=p._wear,w=wearName(r.wear),n=`scene ${i+1} (${s.place||'drawn place'}): ${p.id}`;
  if(!dressed(c)){if(SCHOOL.includes(s.place)&&c.outfit!='uniform')school.push(p.id);return}
  if(!r.own)return;const why=p.why?'':'; if the story says so, add "why"';
  if(c.job=='student'&&SCHOOL.includes(s.place)&&!s.event&&!/uniform|pe|toga/.test(w)&&why)o.push(`${n} is a student in ${w}, not in uniform${why}`);
  if((CHURCH.includes(s.place)||['mass','wedding','funeral','graduation','interview','ceremony'].includes(s.event)||s.place=='office')&&SCANT.includes(w)&&why)o.push(`${n} wears ${w} here${why}`);
  const j=JOB[c.job],a=typeof r.wear=='object'?'':w;if(j&&j[2].includes(s.place)&&!s.event&&a!=jobWear(c)&&c.job!='student'&&why)o.push(`${n} is at work as ${c.job} but wears ${w}${why}`)}));
 if(school.length)o.push(`${[...new Set(school)].join(', ')}: at school with no age or job; pupils need "job":"student" to be in uniform`);
 // changes between neighbouring scenes with no time jump
 const jump={};for(const id in C0){if(!dressed(C0[id]))continue;let a=null;STORY.scenes.forEach((s,i)=>{const p=(s.people||[]).find(p=>p.id==id);if(!p)return;const x=a&&wearName(a.p._wear.wear),y=wearName(p._wear.wear);
  if(a&&x!=y&&i==a.i+1&&!s.fade&&!s.trans&&!p.why&&!(HOME.includes(a.s.place)&&HOME.includes(s.place)))(jump[i+1]=jump[i+1]||[]).push(`${id} (${x} to ${y})`);a={s,p,i}})}
 for(const i in jump)o.push(`scene ${i}: ${jump[i].join(', ')} changed clothes with no time in between; add "fade":true to the scene, or a "why"`);
 return o}
const wardrobe=()=>STORY.scenes.map((s,i)=>`${i+1} ${s.place||'drawn place'}${s.time?', '+s.time:''}${s.event?', '+s.event:''}: `+((s.people||[]).map(p=>{const g=outfitOf(STORY.cast[p.id],p,STORY);return`${p.id} = ${g.is||wearName(p._wear.wear)} (${p._wear.why})`}).join('; ')||'nobody'));
function check(){const e=[],has=(a,v,m)=>{if(v!==undefined&&v!==null&&!a.includes(v))e.push(`${m}: "${v}" is not one of ${a.join(', ')}`)},wearOk=(w,m)=>{const x=wearName(w);if(typeof w=='object'&&!w.outfit)return;if(w)has([...Object.keys(WEAR),...Object.keys(OLD),'uniform'],x,m)},thoughtOk=(p,m)=>{for(const f of['thought','pocket']){const h=p[f];if(!h||h.svg)continue;const t=h.type||h;if(f=='thought'&&t[0]=='@'){if(!STORY.cast[t.slice(1)])e.push(`${m} thought: "${t.slice(1)}" is not in cast`)}else has(Object.keys(PROP),t,`${m} ${f}`)}};
 for(const id in STORY.cast){const c=STORY.cast[id],n='cast.'+id;c.id=id;has(HAIR,c.hair,n+'.hair');has(Object.keys(BODY),c.age,n+'.age');has(Object.keys(JOB),c.job,n+'.job');has(['m','f'],c.sex,n+'.sex');has(['slim','big','strong'],c.build,n+'.build');if(c.outfit)wearOk(c.outfit,n+'.outfit');for(const k in c.outfits||{})wearOk(c.outfits[k],`${n}.outfits.${k}`)}
 if(STORY.teller&&!STORY.cast[STORY.teller])e.push(`teller "${STORY.teller}" is not in cast`);
 STORY.scenes.forEach((s,i)=>{const n=`scene ${i+1}`;if(!s.bgSvg)has(Object.keys(BG),s.place||'(missing)',n+' place');has(Object.keys(SKY),s.time,n+' time');has(Object.keys(EVENT),s.event,n+' event');has(['cut','fade','wipe','iris'],s.trans,n+' trans');if(s.decor)has(Object.keys(DECOR),s.decor,n+' decor');if(!s.lines?.length)e.push(n+': no lines');if(s.sign&&s.sign.length>20)e.push(n+': sign is over 20 characters');
  (s.props||[]).forEach(p=>{if(!p.svg)has(Object.keys(PROP),p.type,n+' prop');if(typeof p.x!='number')e.push(n+' prop needs x')});
  const ids=(s.people||[]).map(p=>p.id);(s.people||[]).forEach(p=>{if(!STORY.cast[p.id])e.push(`${n}: "${p.id}" is not in cast`);if(p.wear)wearOk(p.wear,`${n} ${p.id} wear`);thoughtOk(p,`${n} ${p.id}`)});has(Object.keys(PACE),s.jeep,n+' jeep');if(s.driver&&!STORY.cast[s.driver])e.push(`${n}: driver "${s.driver}" is not in cast`);
  (s.lines||[]).forEach((l,j)=>{const m=`${n} line ${j+1}`;if(!l.say)e.push(m+': say is empty');if(l.who&&!ids.includes(l.who))e.push(`${m}: speaker "${l.who}" is not in people`);for(const d in l.set||{})if(!ids.includes(d))e.push(`${m}: set "${d}" is not in people`);
   has(Object.keys(PACE),l.jeep,m+' jeep');for(const d in l.set||{})thoughtOk(l.set[d],`${m} ${d}`);
   if(l.give){for(const q of['from','to'])if(!ids.includes(l.give[q]))e.push(`${m}: give ${q} "${l.give[q]}" is not in people`);if(l.give.what){const h=hold0({hold:l.give.what});if(!h.svg)has(Object.keys(PROP),h.type,m+' give what')}}
   const[sh,w='']=(l.cam||s.cam||'wide').split(':');has(['wide','medium','close','two','item','feet','hands'],sh,m+' cam');if(sh=='item')has(Object.keys(PROP),w,m+' cam item');else if(w)w.split(',').forEach(x=>{if(!ids.includes(x))e.push(`${m}: cam target "${x}" is not in people`)})})});
 if(e.length)return e;build();
 TL.forEach(k=>{const m=`scene ${k.si+1} line ${k.li+1}`,v=Object.entries(k.st);v.forEach(([id,p])=>{has(MOODS,p.mood,`${m} ${id} mood`);has(POSES,p.pose,`${m} ${id} pose`);if(p.hold){const h=hold0(p);if(!h.svg)has(Object.keys(PROP),h.type,`${m} ${id} hold`)}
   if(seen(p)&&(p.pose=='lie'?Math.abs(p.x-360)>355-280*szOf(id,p):p.x<105||p.x>615))e.push(p.pose=='lie'?`${m}: ${id} lies across the picture and is cut by the edge (use x 360, or a smaller scale)`:`${m}: ${id} at x=${p.x} is cut by the edge (use 120-600, or -200/920 for off screen)`)});
  if(k.pass){const g=Math.abs(k.st[k.pass.from].x-k.st[k.pass.to].x);if(g>400)e.push(`${m}: ${k.pass.from} and ${k.pass.to} are ${g} apart, too far to hand something over (use 240 to 380)`)}
  v.forEach(([a,p],i)=>v.slice(i+1).forEach(([b,q])=>{const skip=!seen(p)||!seen(q),hug=p.pose=='hug'||q.pose=='hug'||p.pose=='mano'||q.pose=='mano',g=(half(a,p)+half(b,q))*(hug?.85:1);if(!skip&&Math.abs((p.y||0)-(q.y||0))<90*Math.min(p.scale||1,q.scale||1)&&Math.abs(p.x-q.x)<g&&Math.abs(p.x)<870&&p.x>-150)e.push(`${m}: ${a} and ${b} overlap (${Math.abs(p.x-q.x)} apart, need ${Math.ceil(g)})`)}))});
 return e}
/* measured on the drawn picture at time t */
function audit(t){const k=frame(t),o=[],m=`scene ${k.si+1} line ${k.li+1}`,box=e=>e.getBoundingClientRect(),area=b=>b.width*b.height,cross=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 const F={left:0,top:0,right:innerWidth,bottom:innerHeight},all=[...document.querySelectorAll('#Lfg [data-h],#Lfg [data-p]')],[shot,w='']=k.cam.split(':'),main=new Set([...w.split(','),k.l.who].filter(Boolean)),cap=document.getElementById('cap');
 const heads=all.filter(e=>e.dataset.h),moving=id=>k.prev[id]&&k.prev[id].x!=k.st[id].x;
 heads.forEach(e=>{const id=e.dataset.h,b=box(e),p=k.st[id],key=!/^(feet|hands|item)$/.test(shot)&&(main.has(id)||shot=='wide');if(!key||!seen(p)||moving(id))return;
  const cut=1-cross(b,F)/area(b);if(cut>.14)o.push(`${m}: ${id}'s head is ${Math.round(cut*100)}% outside the picture`);
  if(cap&&cross(b,box(cap))/area(b)>.12)o.push(`${m}: the caption covers ${id}'s face`);
  all.slice(all.indexOf(e)+1).forEach(x=>{if(e.contains(x))return;const c=cross(b,box(x))/area(b),n=x.dataset.h||x.dataset.p;if(c>(x.dataset.h?.3:.34)&&!/umbrella|balloons|broom|guitar|cane/.test(n))o.push(`${m}: ${n} covers ${Math.round(c*100)}% of ${id}'s head`)})});
 return[...new Set(o)]}
function start(){window.ERR=check();window.INFO=ERR.length?{}:{look:look(),dress:dress(),wardrobe:wardrobe(),dur:DUR,mids:TL.map(k=>[(k.t0+k.t1*2)/3,`${k.si+1}.${k.li+1}`]),lines:TL.map(k=>[k.t0,k.t1,k.l.say])};
 if(ERR.length)return;if(location.hash=='#film')return frame(0);
 let t0=performance.now(),pz=0,at=0;const go=n=>{if(!pz)frame(((n-t0)/1000)%DUR);requestAnimationFrame(go)};requestAnimationFrame(go);onclick=()=>{const n=performance.now();if(pz){t0=n-at;pz=0}else{at=n-t0;pz=1}}}
const LIST={jobs:Object.keys(JOB),events:Object.keys(EVENT),outfits:Object.fromEntries(Object.entries(WEAR).map(([k,g])=>[k,g.is])),places:Object.keys(BG),decor:Object.keys(DECOR),poses:POSES,moods:MOODS,hair:HAIR,things:Object.keys(PROP)};
