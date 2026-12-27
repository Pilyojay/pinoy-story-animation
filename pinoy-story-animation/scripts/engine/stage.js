/* stage.js: turns story.json into a timeline and draws any moment of it: camera, moves, handoffs, transitions, captions */
const TL=[];let DUR=0,MODERN=false;
const OUTDOOR=[...OUT,'city','plain'];
function chunk(s){const w=s.split(/\s+/),o=[];let c='';for(const x of w){const n=c?c+' '+x:x;if(c&&(n.length>17||c.split(' ').length>=3||/[.!?,…]["”]?$/.test(c))){o.push(c);c=x}else c=n}if(c)o.push(c);for(let i=o.length-1;i>0;i--)if((o[i].length<7||o[i-1].length<7)&&(o[i-1]+o[i]).length<20&&!/[.!?]$/.test(o[i-1]))o.splice(i-1,2,o[i-1]+' '+o[i]);return o}
const seen=p=>!p.hidden&&p.x>-150&&p.x<870,szOf=(id,p)=>sizeOf(STORY.cast[id])*(p.scale||1),copy=x=>JSON.parse(JSON.stringify(x));
const walkTime=(a,b,d)=>{const dist=Math.hypot(a.x-b.x,((a.y||0)-(b.y||0))*1.3);return dist<5?0:Math.min(d,Math.max(.4,dist/(b.run||/run/.test(b.pose||'')?620:330)))};
// people whose "face" was never given look at whoever is nearest
const faceAuto=st=>{const v=Object.values(st).filter(seen);v.forEach(p=>{if(!p._free)return;const o=v.filter(q=>q!==p).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];p.face=o?Math.sign(o.x-p.x)||0:0})};
const STRONG=['shock','cry','angry','scared','love','laugh'];
function autoCam(l,li,st,prev,last,s){if(li==0||Object.values(st).some(p=>p.thought))return'wide';const on=Object.keys(st).filter(id=>seen(st[id]));
 if(Object.keys(l.set||{}).some(id=>l.set[id].x!==undefined)||l.give)return'wide';
 const m=on.find(id=>STRONG.includes(st[id].mood)&&st[id].mood!=prev[id].mood);let c=m?'close:'+m:l.who&&on.includes(l.who)?'medium:'+l.who:on.length==1?'medium:'+on[0]:on.length==2&&/^(close|medium)/.test(last)?`two:${on[0]},${on[1]}`:'wide';
 if(c==last&&c!='wide')c=on.length==2?`two:${on[0]},${on[1]}`:'wide';return c}
const k0Give=(l,id)=>l.give&&l.give.from==id;
/* the table people sit at: always in a cafe, elsewhere with "table":true on the scene; "table":false takes it away */
function tableAt(s,seats){if(!(s.table??(s.place=='cafe'&&!s.bgSvg))||!seats.length)return null;const v=seats.sort((a,b)=>a.x-b.x);let best=null;
 for(let i=1;i<v.length;i++){const g=v[i].x-v[i-1].x;if(g<=420&&(!best||g<best.g))best={g,x:(v[i].x+v[i-1].x)/2}}
 return{x:best?best.x:cl(v[0].x+v[0].d*150,110,610),round:s.place=='cafe'}}
function build(){let t=0,lastCam='';MODERN=STORY.autocam??Object.values(STORY.cast).some(dressed);dressAll(STORY);
 STORY.scenes.forEach((s,si)=>{const st={},t0=t;(s.people||[]).forEach(p=>st[p.id]={mood:'neutral',pose:'stand',x:360,_free:p.face===undefined,...p,face:p.face??0});
  const seats=[],cups={};
  // the same people at the same place again: whoever was sitting there still sits, in the same seat
  (s.people||[]).forEach(p=>{const o=st[p.id];let was=false;if(si&&!s.fade&&!s.trans&&!s.bgSvg)for(let j=si-1;j>=0;j--){const z=STORY.scenes[j],e=z._end&&z._end[p.id];if(e){if(z.place==s.place&&!z.bgSvg&&seen(e)&&e.seated){was=e.seated;s._again=[...(s._again||[]),p.id];if((z._cups||{})[p.id]&&!p.hold)cups[p.id]=z._cups[p.id];if(p.x===undefined)o.x=e.x;if(p.pose===undefined)o.pose=RESTING[was]}break}if(z.fade||z.trans)break}takeSeat(o,was,false,p.seated)});
  faceAuto(st);let after=null;
  s.lines.forEach((l,li)=>{if(after){after();after=null}const prev=copy(st);
   for(const k in l.set||{}){st[k]={...(st[k]||{}),...l.set[k]};if(l.set[k].face!==undefined)st[k]._free=false;const a=prev[k]||{};takeSeat(st[k],a.seated,a.x!==undefined&&Math.hypot(a.x-st[k].x,(a.y||0)-(st[k].y||0))>5,l.set[k].seated)}
   const d=l.d||Math.max(1.3,l.say.length/14.5+.35)+(l.gap||0);let pass=null;
   if(l.give){const{from,to,what}=l.give,a=st[from],b=st[to];if(a&&b){const item=what||a.hold,dir=Math.sign(b.x-a.x)||1,keep=(l.set||{})[to]||{};a.hold=item;a.pose=b.pose='give';b.hold=null;a.face=dir;b.face=-dir;a._free=b._free=false;prev[from].hold=item;
     const wt=Math.max(walkTime(prev[from],a,d),walkTime(prev[to],b,d)),ta=t+Math.min(d-.5,wt+Math.min(.75,d*.35));pass={from,to,item,ta,tb:ta+.32};after=()=>{a.hold=null;a.pose=RESTING[a.seated]||'stand';b.hold=item;b.pose=keep.pose||RESTING[b.seated]||'hold'}}}
   faceAuto(st);
   const ch=chunk(l.say),tot=ch.reduce((a,c)=>a+c.length+3,0);let q=t;const sp=d-.12;
   const caps=ch.map(c=>{const e=q+sp*(c.length+3)/tot,r=[q,e,c];q=e;return r});if(caps.length)caps[caps.length-1][1]=t+d;
   const cam=l.cam||s.cam||(MODERN?autoCam(l,li,st,prev,lastCam,s):'wide');lastCam=cam;
   for(const id in st){const p=st[id];if(p.seated=='chair'&&p.seat!==false&&seen(p)&&!(p.y<-60)&&!seats.some(q=>Math.abs(q.x-p.x)<90))seats.push({x:p.x,d:Math.sign(+p.face||0)||(p.x<360?1:-1)});
    if(p.hold&&hold0(p).type=='cup')cups[id]=p.seated?p.hold:null;else if(!p.seated||k0Give(l,id))cups[id]=null}
   TL.push({s,si,li,left:Object.keys(cups).filter(id=>cups[id]&&!st[id].hold).map(id=>({id,cup:cups[id]})),t0:t,t1:t+d,l,caps,prev,st:copy(st),cam,pass});t+=d});
  s._end=copy(st);s._cups=cups;s._table=tableAt(s,seats);
  const old=STORY.scenes[si-1];if(!s._table&&s.table!==false&&!s.bgSvg&&old&&old._table&&old.place==s.place&&!s.fade&&!s.trans)s._table=old._table;
  TL.filter(x=>x.si==si).forEach(x=>{x.s0=t0;x.s1=t;if(s._table)for(const q of[x.st,x.prev])for(const id in q)q[id].attable=q[id].seated=='chair'&&Math.abs(q[id].x-s._table.x)<230})});
 // chairs and desks: there before anyone sits down, and still there when they get up, also in the next scene at the same place
 let left=[];STORY.scenes.forEach((s,si)=>{const L=TL.filter(k=>k.si==si),o=STORY.scenes[si-1],all=o&&o.place==s.place&&!s.fade&&!s.trans&&!s.bgSvg&&!o.bgSvg&&(o.time||'day')==(s.time||'day')?left.slice():[];
  L.forEach(k=>{for(const id in k.st){const p=k.st[id];if(['chair','desk'].includes(p.seated)&&p.seat!==false&&seen(p)&&!all.some(c=>Math.abs(c.x-p.x)<90&&Math.abs(c.y-(p.y||0))<60))all.push({x:p.x,y:p.y||0,sz:szOf(id,p),desk:p.seated=='desk'})}});
  left=all;L.forEach(k=>k.chairs=all)});
 TL.forEach((k,i)=>k.next=TL[i+1]);DUR=t+(STORY.tail??.6)}

/* ---------- camera ---------- wide, medium:id, close:id, two:a,b, item:type */
function headOf(id,p){const c=STORY.cast[id],B=bodyOf(c),r=rig(c,p,0,{seed:0,walk:0}),sc=szOf(id,p);if(p.pose=='lie')return{x:p.x-(p.face<0?-1:1)*165*sc,y:GY+(p.y||0)-95*sc,sc};return{x:p.x+r.headx*sc,y:GY+(p.y||0)+(r.heady+r.hip-B.hip)*sc,sc}}
function shotOf(k){const[shot,who='']=k.cam.split(':'),ids=who.split(',');
 if(shot=='item'){const q=(k.s.props||[]).find(p=>p.type==who&&k.li>=(p.from||0)&&k.li<=(p.to??99));if(q)return{z:1.75,x:q.x,y:(q.y||GY+20)-70*(q.scale||1)};
  const pk=Object.keys(k.st).find(id=>{const p=k.st[id].pocket;return p&&(p.type||p)==who});if(pk){const p=k.st[pk],h=headOf(pk,p);return{z:2.1,x:h.x+20*(facing(p)||1),y:h.y+150*h.sc}}
  const h=Object.keys(k.st).find(id=>k.st[id].hold&&hold0(k.st[id]).type==who)||(k.pass&&k.pass.from);if(h){const p=k.st[h],a=handAt(STORY.cast[h],rig(STORY.cast[h],p,0,{seed:0,walk:0}),facing(p)||1),sc=szOf(h,p);return{z:1.75,x:p.x+a[0]*sc,y:GY+(p.y||0)+a[1]*sc}}}
 if(shot=='two'){const v=ids.filter(id=>k.st[id]).map(id=>headOf(id,k.st[id]));if(v.length){const a=Math.min(...v.map(h=>h.x)),b=Math.max(...v.map(h=>h.x)),y=v.reduce((s,h)=>s+h.y,0)/v.length;return{z:cl(640/(b-a+270),1,1.42),x:(a+b)/2,y:y+120}}}
 if(k.st[ids[0]]&&shot=='feet'){const q=k.st[ids[0]];const z=szOf(ids[0],q);return{z:cl(2.6/z,2.5,3.5),x:q.x,y:GY+(q.y||0)-50*z}}
 if(k.st[ids[0]]&&shot=='hands'){const q=k.st[ids[0]],c=STORY.cast[ids[0]],r=rig(c,q,0,{seed:0,walk:0}),a=handAt(c,r,-1),b=handAt(c,r,1),z=szOf(ids[0],q);return{z:2.6,x:q.x+(a[0]+b[0])/2*z,y:GY+(q.y||0)+(a[1]+b[1])/2*z+45}}
 const p=k.st[ids[0]];if(!p||shot=='wide')return{z:1,x:360,y:640};const h=headOf(ids[0],p);
 return shot=='close'?{z:h.sc<.8?2:1.8,x:h.x,y:h.y+42*h.sc}:{z:h.sc<.8?1.4:1.27,x:p.x,y:h.y+125*h.sc}}
/* never slice a neighbour's face with the edge of the picture: step aside, or take them both in */
function clean(k,a){const[shot,id]=k.cam.split(':');if(!MODERN||!['medium','close'].includes(shot)||!k.st[id])return a;const me=headOf(id,k.st[id]),z=shot=='medium'?Math.max(a.z,1.4):a.z,vis=360/z;
 const near=Object.keys(k.st).filter(q=>q!=id&&seen(k.st[q])).map(q=>headOf(q,k.st[q])).map(h=>({d:h.x-me.x,r:108*h.sc,h})).sort((p,q)=>Math.abs(p.d)-Math.abs(q.d)),n=near.find(q=>Math.abs(q.d)-q.r<vis&&Math.abs(q.d)+q.r>vis);
 if(!n)return a;const s=vis-(Math.abs(n.d)-n.r);if(s<(shot=='close'?62:75)&&!near.some(q=>Math.sign(q.d)!=Math.sign(n.d)&&Math.abs(q.d)<vis+q.r+s))return{...a,z,x:me.x-Math.sign(n.d)*s};
 const zz=cl(700/(Math.abs(n.d)+me.sc*108+n.r+60),1,1.42);return shot=='close'?a:{z:zz,x:me.x+(n.d+Math.sign(n.d)*(n.r-me.sc*108))/2,y:me.y+120}}
function fitShot(a){const vis=360/a.z,m=MODERN?130:30;return{z:a.z,X:cl(a.x,vis-m,720+m-vis),Y:cl(a.y,640/a.z-20,1300-640/a.z)}}
function camera(k,f){const u=(f-k.s0)/(k.s1-k.s0),mv=k.l.move||(k.si%2?'out':'in'),lu=(f-k.t0)/(k.t1-k.t0);let a=clean(k,shotOf(k));
 const i=TL.indexOf(k),b=TL[i-1],cut=!b||b.si!=k.si||/^(close|item|feet|hands)/.test(k.cam)||/^(close|item|feet|hands)/.test(b.cam)||!MODERN;
 if(!cut&&b.cam!=k.cam){const v=ez((f-k.t0)/.55),o=clean(b,shotOf(b));a={z:L(o.z,a.z,v),x:L(o.x,a.x,v),y:L(o.y,a.y,v)}}
 a.z*=k.l.move=='push'?1+.16*ez(lu):1.02+.05*(mv=='out'?1-u:u);
 const c=fitShot(a);c.dx=(mv=='left'?-1:mv=='right'?1:k.si%2?-1:1)*(/left|right/.test(mv)?34:9)*(u-.5);return c}

/* ---------- one moment ---------- */
function actor(k,id,i,f){const c=STORY.cast[id],a=k.prev[id]||k.st[id],b={...k.st[id]},d=k.t1-k.t0,md=walkTime(a,b,d),u=md?cl((f-k.t0)/md):1,mv=u<1&&md>0,x=L(a.x,b.x,u),py=L(a.y||0,b.y||0,u),sz=L(szOf(id,a),szOf(id,b),u),V=/^jeep_(in|drive)$/.test(k.s.place)?ride(k.s,f).v:0;
 const talk=k.l.who==id&&f<k.t1-.15,m={seed:i*1.7+1,talk,walk:0,v:V,s:a.pose!=b.pose&&k.li>0||k.li==0?f-k.t0-md:9},P0=k.pass;let passing=false;
 if(P0&&(P0.from==id||P0.to==id)){if(f>=P0.ta&&f<P0.tb)passing=true;if(f>=P0.tb)b.hold=P0.to==id?P0.item:null;else if(P0.to==id)b.hold=null}
 let s=b,r;
 if(mv){const go=Math.sign(b.x-a.x),near=Math.abs(b.x-a.x)<110&&(k.l.set?.[id]||{}).face,dir=near||go,v=Math.hypot(b.x-a.x,((b.y||0)-(a.y||0))*1.3)/md/sz;s={...b,seated:false,face:dir,pose:['hold','carry'].includes(b.pose)?b.pose:'stand'};m.run=v*sz>430;m.walk=Math.min(1,(f-k.t0)/.14,(k.t0+md-f)/.14);m.w=v*Math.PI/(m.run?140:92)*(near&&near==-go?-1:1);if(m.walk<=0)m.walk=.001;r=rig(c,s,f,m)}
 else{r=rig(c,b,f,m);const same=a.pose==b.pose&&a.mood==b.mood&&a.face==b.face&&JSON.stringify(a.hold)==JSON.stringify(b.hold),t0=k.t0+md,w=(f-t0)/.34;
  if(!same&&w<1&&k.li+md>0){const from=rig(c,md?{...b,seated:false,pose:'stand',mood:b.mood}:a,f,{...m,talk:false}),e=ez(w);r=mixRig(from,r,e+Math.sin(e*Math.PI)*.06)}
  if(a.mood!=b.mood&&k.li>0)m.u=f-k.t0}
 m.passing=passing;const y=GY+py+(V?V*3*Math.sin(f*13+i):0),g=outfitOf(c,b,STORY);if(b.wet)for(const q of['upC','lowC','fullC','overC'])if(g[q])g[q]=shade(g[q],-.22);
 return{id,x,y,sz,s,r,c,m,depth:py+(b.pose=='hug'?1-sz*.5:0),svg:()=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(sz*1000)/1000})">${person(c,s,r,g,f,m)}</g>`}}
const LAYERS={};
function put(id,html,tr){let e=LAYERS[id];if(!e){e=LAYERS[id]={n:document.createElementNS('http://www.w3.org/2000/svg','g')};document.getElementById('v').appendChild(e.n);e.n.id='L'+id}
 if(tr!==undefined&&e.t!==tr){e.n.setAttribute('transform',tr);e.t=tr}if(e.h!==html){e.n.innerHTML=html;e.h=html}}
function frame(f){f=cl(f,0,DUR-.001);const k=TL.find(x=>f<x.t1)||TL[TL.length-1],s=k.s,tm=s.time||'day',out=s.bgSvg||OUTDOOR.includes(s.place);
 const cam=camera(k,f),tr=q=>{const z=1+(cam.z-1)*q;return`translate(${n1(360+cam.dx*q)} 640) scale(${z.toFixed(4)}) translate(${n1(-L(360,cam.X,cam.z>1.1?q:0))} ${n1(-L(640,cam.Y,cam.z>1.1?q:0))})`};
 put('defs',`<defs><linearGradient id="sky_${tm}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[tm][0]}"/><stop offset=".65" stop-color="${SKY[tm][1]}"/></linearGradient><radialGradient id="shH" cx=".42" cy=".38" r=".66"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a1200" stop-opacity=".26"/></radialGradient><radialGradient id="vg" cx=".5" cy=".48" r=".78"><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".36"/></radialGradient></defs>`);
 let bg=s.bgSvg||BG[s.place](tm,f,s);
 if(tm!='night')bg+=R(-300,-300,1400,1900,tm=='sunset'?'#ffb27a':'#fff',0,`opacity="${tm=='sunset'?.14:.1}"`);
 const dec=s.decor===false?'':DECOR[s.decor||s.event];if(dec&&!(s.decor===undefined&&s.event=='funeral'&&s.place=='cemetery'))bg+=dec();
 if(s.sign){const w=Math.min(600,s.sign.length*30+70),fs=Math.min(46,(w-50)/s.sign.length*1.42),sx=s.signX||360,dy=MODERN?n1(-260*(1-ez((f-k.s0)/.35))):0;bg+=G(`translate(0 ${dy})`,R(sx-w/2,95,w,88,s.signColor||'#17489c',8,'stroke="#fff" stroke-width="5"')+T(sx,139+fs*.36,n1(fs),s.sign,'#f4f6fb'))}
 put('bg',bg,tr(.86));
 const live=(s.props||[]).filter(p=>k.li>=(p.from||0)&&k.li<=(p.to??99)),draw=p=>{const st=TL.find(x=>x.si==k.si&&x.li==(p.from||0)).t0,u=f-st;let dy=0,sc=p.scale||1;
  if(p.enter=='drop')dy=u<.32?-900*(1-(u/.32)**2):-22*Math.abs(Math.sin((u-.32)*14))*Math.exp(-(u-.32)*7);if(p.enter=='pop')sc*=u<.3?ez(u/.3)*1.12:1+.12*Math.exp(-(u-.3)*12);
  return`<g transform="translate(${p.x} ${n1((p.y||GY+20)+dy)}) scale(${sc.toFixed(3)})">${prop(p)}</g>`};
 const cast=Object.keys(k.st).map((id,i)=>actor(k,id,i,f)).filter(a=>a.x>-420&&a.x<1140&&!a.s.hidden);
 // a door: the way out behind everyone, its leaf in front of whoever stands in it. "open" is the line on which it opens, or true
 const used=c=>cast.some(a=>a.r.seat>.5&&Math.abs(a.x-c.x)<90&&Math.abs(a.depth-c.y)<60),bare=(c,dy,x)=>({depth:c.y+dy,back:'',svg:()=>G(`translate(${n1(c.x)} ${n1(GY+c.y)}) scale(${c.sz})`,x())}),
  spare=(k.chairs||[]).filter(c=>!used(c)).flatMap(c=>c.desk?[bare(c,-1,emptyChair),bare(c,1,emptyDesk)]:[bare(c,-1,emptyChair)]);
 const doors=live.filter(p=>p.type=='door'),leaf=p=>{const o=p.open===true?1:typeof p.open=='number'&&k.li>=p.open?ez((f-TL.find(x=>x.si==k.si&&x.li==p.open).t0)/.5):0,sc=p.scale||.85,at=x=>G(`translate(${p.x} ${p.y||866}) scale(${sc})`,x),q={time:tm,...p};return{depth:(p.y||866)-GY+34,back:at(doorway(q)),svg:()=>at(doorLeaf(q,o))}},D=[...doors.map(leaf),...spare];if(s._table){const q=s._table;D.push({depth:18,back:'',svg:()=>G(`translate(${n1(q.x)} ${GY+24})`,diningTable(q.round))+k.left.map(c=>{const p=k.st[c.id];return G(`translate(${n1(p.x+(Math.sign(q.x-p.x)||1)*62)} ${GY-196}) scale(.9)`,prop(hold0({hold:c.cup})))}).join('')})}
 let fg=D.map(d=>d.back).join('')+live.filter(p=>p.behind&&p.type!='door').map(draw).join('')+[...cast,...D].sort((a,b)=>a.depth-b.depth).map(a=>a.svg()).join('')+live.filter(p=>!p.behind&&p.type!='door').map(draw).join('');
 if(k.pass&&f>=k.pass.ta&&f<k.pass.tb){const w=a=>{const h=handAt(a.c,a.r,facing(a.s)||1);return[a.x+h[0]*a.sz,a.y+h[1]*a.sz]},A=cast.find(a=>a.id==k.pass.from),Z=cast.find(a=>a.id==k.pass.to),h=hold0({hold:k.pass.item});
  if(A&&Z){const u=ez((f-k.pass.ta)/(k.pass.tb-k.pass.ta)),p=along(w(A),w(Z),u);fg+=G(`translate(${n1(p[0])} ${n1(p[1]+6-14*Math.sin(u*Math.PI))}) scale(${(h.scale||.9)*(A.s.scale||1)})`,prop(h))}}
 if(FRONT[s.place]&&!s.bgSvg)fg+=FRONT[s.place](tm,f,s);
 // "thought": what someone is thinking of, an object or someone from the cast ("@miko")
 cast.forEach(a=>{const b=a.s.thought;if(!b)return;const h=headOf(a.id,k.st[a.id]),sd=h.x<360?1:-1,y=Math.max(290,h.y-230),others=Object.keys(k.st).filter(q=>q!=a.id&&seen(k.st[q])).map(q=>headOf(q,k.st[q])),
   spots=[h.x+sd*180,h.x+sd*60,h.x-sd*90,h.x-sd*190].map(v=>cl(v,140,580)),room=v=>Math.min(999,...others.map(o=>Math.hypot(o.x-v,(o.y-y)*1.1)-105*o.sc)),x=spots.find(v=>room(v)>135)??spots.slice().sort((p,q)=>room(q)-room(p))[0],u=ez((k.prev[a.id]||{}).thought&&k.li>0?1:(f-k.t0)/.4),who=typeof b=='string'&&b[0]=='@'?b.slice(1):null,o=who?null:typeof b=='string'?{type:b}:b;
  const pos=`transform="translate(${n1(x)} ${n1(y+4*Math.sin(f*1.8))}) scale(${n1(u*100)/100})"`;fg+=`<g data-p="thought" ${pos}>${[[-70,10,56],[70,10,56],[-34,-44,58],[38,-42,58],[-30,46,56],[36,46,56]].map(q=>C(q[0],q[1],q[2]+4,INK)).join('')+[[-70,10,56],[70,10,56],[-34,-44,58],[38,-42,58],[-30,46,56],[36,46,56],[0,0,70]].map(q=>C(q[0],q[1],q[2],'#fff')).join('')}</g><g ${pos}>${(who?bust(who,84,72,80,'happy'):G(`translate(0 52) scale(${o.scale||1})`,prop(o)))}</g>`+C(n1(L(x,h.x,.6)),n1(L(y,h.y,.52)),15*u,'#fff',SK3)+C(n1(L(x,h.x,.76)),n1(L(y,h.y,.66)),9*u,'#fff',SK3)});
 put('fg',fg,tr(1));
 let o='';if(tm=='night')o+=R(0,0,W,H,'#101a4a',0,`opacity="${out?.2:.1}"`);
 if(tm=='rain'&&(out||s.place=='jeep_drive'))o+=rep(46,i=>{const y=((i*97+f*1500)%1500)-120,x=(i*61)%760-y*.12+80;return`<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-9 62" stroke="#e6f3fa" stroke-opacity=".5" stroke-width="3"/>`});
 o+=R(0,0,W,H,'url(#vg)');
 if(k.l.sound){const u=f-k.t0,q=.5+.5*Math.abs(Math.sin(u*11));o+=G(`translate(${k.l.soundX||360} ${k.l.soundY||250}) rotate(-6) scale(${n1((.9+.14*q)*100)/100})`,T(0,0,66,k.l.sound,'#f2c94c',`stroke="${INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"`))}
 // scene changes: "fade" (time passes), "wipe" (meanwhile, elsewhere), "iris" (a punchline or a memory)
 const kind=x=>x&&(x.trans||(x.fade?'fade':'')),nx=k.next&&k.next.si!=k.si?k.next.s:null,inn=(f-k.s0)/.34,outT=(k.s1-f)/.22;let dark=0;
 if(k.si>0||kind(s)=='fade'){if(inn<1){if(kind(s)=='fade')dark=1-inn;if(kind(s)=='wipe')o+=P(`M${n1(L(-60,820,ez(inn)))} -20H1700V1300H${n1(L(-160,720,ez(inn)))}z`,STORY.accent||'#f2c94c');if(kind(s)=='iris')o+=`<path fill-rule="evenodd" d="M-10 -10H730V1290H-10zM360 640m${n1(-820*ez(inn))} 0a${n1(820*ez(inn))} ${n1(820*ez(inn))} 0 1 0 ${n1(1640*ez(inn))} 0a${n1(820*ez(inn))} ${n1(820*ez(inn))} 0 1 0 ${n1(-1640*ez(inn))} 0z"/>`}}
 if(nx&&outT<1&&MODERN){if(kind(nx)=='fade')dark=Math.max(dark,1-outT);if(kind(nx)=='wipe')o+=P(`M-900 -20H${n1(L(820,-60,cl(outT)))}L${n1(L(720,-160,cl(outT)))} 1300H-900z`,STORY.accent||'#f2c94c');if(kind(nx)=='iris'){const q=n1(820*cl(outT));o+=`<path fill-rule="evenodd" d="M-10 -10H730V1290H-10zM360 640m${-q} 0a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0z"/>`}}
 dark=Math.max(dark,cl((f-(DUR-.5))/.5));if(dark>0)o+=R(0,0,W,H,'#000',0,`opacity="${dark.toFixed(2)}"`);
 const c=k.caps.find(c=>f<c[1]);if(c&&f<TL[TL.length-1].t1){const p=1+.12*Math.exp(-(f-c[0])*16),fs=Math.min(c[2].length>19?48:58,n1(660/(c[2].length*.56)));o+=`<g id="cap" transform="translate(360 ${STORY.captionY||1110}) scale(${p.toFixed(3)})">${T(0,0,fs,c[2],'#fff',`stroke="#0b0b0b" stroke-width="13" stroke-linejoin="round" paint-order="stroke"`)}</g>`}
 put('top',o);return k}
