/* wardrobe.js: WHAT people wear and WHEN. figure.js draws it; nothing here draws.

An outfit is a list of garments:
  up    tee sando polo button blouse jersey barong butterfly   (button = long-sleeved shirt with buttons)
  full  dress duster gown cassock alb toga habit raincoat patient   (one piece; replaces up and low)
  low   shorts pants skirt longskirt
  feet  tsinelas school sneaker leather heels boots sandals bare
  over  labcoat jacket apron vest suit cardigan
  hat   salakot straw police guard hard gradcap chef veil hood cap party helmet
  add   extras: tie ribbon roman stole idlace steth badge belt towel patch backpack medal headset sash rosary scarf corsage
  print stripes star number checks floral dots camo
  upC lowC fullC overC hatC addC   colours; '@top' and '@bottom' are the person's own, '@school' the story's school colour */
const WEAR={
 // everyday
 home_m:{is:'home clothes',up:'tee',low:'shorts',feet:'tsinelas',upC:'@top',lowC:'@bottom'},
 home_f:{is:'home clothes',up:'tee',low:'shorts',feet:'tsinelas',upC:'@top',lowC:'@bottom',print:'floral'},
 home_mom:{is:'home clothes',up:'blouse',low:'pants',feet:'tsinelas',upC:'@top',lowC:'@bottom',print:'floral'},
 duster:{is:'duster (house dress)',full:'duster',feet:'tsinelas',fullC:'@top',print:'floral'},
 lolo_home:{is:'home clothes',up:'sando',low:'pants',feet:'tsinelas',upC:'#f4f1ea',lowC:'@bottom',add:['towel']},
 sando:{is:'sando and shorts',up:'sando',low:'shorts',feet:'tsinelas',upC:'@top',lowC:'@bottom'},
 tee:{is:'T-shirt and jeans',up:'tee',low:'pants',feet:'sneaker',upC:'@top',lowC:'#3f5679'},
 tee_shorts:{is:'T-shirt and shorts',up:'tee',low:'shorts',feet:'sneaker',upC:'@top',lowC:'@bottom'},
 polo:{is:'polo and trousers',up:'polo',low:'pants',feet:'leather',upC:'@top',lowC:'@bottom',add:['belt']},
 blouse:{is:'blouse and jeans',up:'blouse',low:'pants',feet:'sandals',upC:'@top',lowC:'#3f5679'},
 skirt:{is:'blouse and skirt',up:'blouse',low:'skirt',feet:'sandals',upC:'@top',lowC:'@bottom'},
 longskirt:{is:'blouse and long skirt',up:'blouse',low:'longskirt',feet:'sandals',upC:'@top',lowC:'@bottom'},
 dress:{is:'dress',full:'dress',feet:'sandals',fullC:'@top'},
 jacket:{is:'jacket over everyday clothes',up:'tee',low:'pants',feet:'sneaker',over:'jacket',upC:'#f1eee6',lowC:'#3f5679',overC:'@top'},
 raincoat:{is:'raincoat and boots',full:'raincoat',low:'pants',feet:'boots',hat:'hood',fullC:'#f2c430',hatC:'#f2c430',lowC:'@bottom'},
 pajama:{is:'sleepwear',up:'button',low:'pants',feet:'bare',upC:'@top',lowC:'@top',print:'dots'},
 sleep_shirt:{is:'sleepwear',up:'tee',low:'shorts',feet:'bare',upC:'@top',lowC:'@bottom',print:'dots'},
 beach_m:{is:'beach clothes',up:'sando',low:'shorts',feet:'tsinelas',upC:'@top',lowC:'#2f9fb5',print:'stripes'},
 beach_f:{is:'beach clothes',full:'dress',feet:'tsinelas',hat:'straw',fullC:'@top',print:'floral'},
 gym:{is:'sports clothes',up:'jersey',low:'shorts',feet:'sneaker',upC:'@top',lowC:'@top',print:'number'},
 gym_f:{is:'sports clothes',up:'tee',low:'pants',feet:'sneaker',upC:'@top',lowC:'#33363f'},
 // school
 uniform_m:{is:'school uniform',up:'polo',low:'pants',feet:'school',upC:'#fbfaf5',lowC:'@school',add:['patch','belt','idlace']},
 uniform_boy:{is:'school uniform',up:'polo',low:'shorts',feet:'school',upC:'#fbfaf5',lowC:'@school',add:['patch','belt']},
 uniform_f:{is:'school uniform',up:'blouse',low:'skirt',feet:'school',upC:'#fbfaf5',lowC:'@school',add:['ribbon','patch','idlace'],pleats:1},
 uniform_girl:{is:'school uniform',up:'blouse',low:'skirt',feet:'school',upC:'#fbfaf5',lowC:'@school',add:['ribbon','patch','straps'],pleats:1},
 pe:{is:'PE uniform',up:'tee',low:'pants',feet:'sneaker',upC:'#fbfaf5',lowC:'@school',trim:'@school',add:['patch'],print:'none'},
 toga:{is:'graduation toga',full:'toga',low:'pants',feet:'leather',hat:'gradcap',fullC:'@school',hatC:'@school',lowC:'#2b2b33',add:['stole'],addC:'#f2c94c'},
 // dressed up
 sunday_m:{is:'Sunday best',up:'polo',low:'pants',feet:'leather',upC:'@top',lowC:'#3b3f4c',add:['belt'],print:'none'},
 sunday_f:{is:'Sunday best',full:'dress',feet:'heels',fullC:'@top'},
 formal_m:{is:'barong Tagalog',up:'barong',low:'pants',feet:'leather',upC:'#f3ead2',lowC:'#22242c'},
 formal_f:{is:'Filipiniana',full:'gown',up:'butterfly',feet:'heels',fullC:'@top',upC:'@top'},
 party_f:{is:'party dress',full:'dress',feet:'heels',fullC:'@top',add:['corsage']},
 mourning_m:{is:'mourning clothes',up:'button',low:'pants',feet:'leather',upC:'#f6f4ee',lowC:'#22242c',add:['armband']},
 mourning_f:{is:'mourning clothes',full:'dress',feet:'heels',fullC:'#2a2a31'},
 bride:{is:'wedding gown',full:'gown',feet:'heels',hat:'veil',fullC:'#fbf8f1',hatC:'#ffffff'},
 groom:{is:'wedding barong',up:'barong',low:'pants',feet:'leather',upC:'#f8f1dc',lowC:'#1d1f27',add:['corsage']},
 interview_m:{is:'interview clothes',up:'button',low:'pants',feet:'leather',upC:'#eef2f7',lowC:'#2b3040',add:['tie','belt']},
 interview_f:{is:'interview clothes',up:'blouse',low:'skirt',over:'suit',feet:'heels',upC:'#fbfaf5',lowC:'#2b3040',overC:'#2b3040'},
 suit:{is:'suit and tie',up:'button',low:'pants',over:'suit',feet:'leather',upC:'#f7f7f5',lowC:'#2a3142',overC:'#2a3142',add:['tie']},
 patient:{is:'hospital gown',full:'patient',feet:'bare',fullC:'#cfe6ea'},
 // work
 priest:{is:'black clerical shirt with Roman collar',up:'button',low:'pants',feet:'leather',upC:'#24242a',lowC:'#1d1d22',add:['roman','belt']},
 sutana:{is:'sutana with Roman collar',full:'cassock',feet:'leather',fullC:'#24242a',add:['roman','rosary']},
 vestments:{is:'Mass vestments',full:'alb',feet:'leather',fullC:'#fbf8ef',add:['roman','stole'],addC:'@feast'},
 nun:{is:'nun\'s habit',full:'habit',feet:'leather',hat:'veil',fullC:'#e9e6df',hatC:'#33343c',add:['rosary']},
 sakristan:{is:'altar server robe',full:'alb',feet:'leather',fullC:'#fbf8ef',add:['sash'],addC:'#c0392b'},
 teacher_m:{is:'teacher\'s polo and slacks',up:'polo',low:'pants',feet:'leather',upC:'#8fb3cf',lowC:'#3b3f4c',add:['belt','idlace']},
 teacher_f:{is:'teacher\'s blouse, skirt and cardigan',up:'blouse',low:'skirt',over:'cardigan',feet:'heels',upC:'#fbf6ea',lowC:'#4a4360',overC:'@top',add:['idlace']},
 farmer:{is:'farm clothes and salakot',up:'button',low:'pants',feet:'boots',hat:'salakot',upC:'@top',lowC:'#6b5a42',print:'checks',add:['towel'],roll:1},
 fisherman:{is:'fishing clothes',up:'button',low:'shorts',feet:'tsinelas',hat:'straw',upC:'@top',lowC:'#5a6470',roll:1},
 vendor_m:{is:'vendor\'s apron and towel',up:'tee',low:'shorts',over:'apron',feet:'tsinelas',upC:'@top',lowC:'#4d5262',overC:'#e9dfc8',add:['towel']},
 vendor_f:{is:'vendor\'s apron',up:'blouse',low:'pants',over:'apron',feet:'tsinelas',upC:'@top',lowC:'#4d5262',overC:'#e9dfc8'},
 doctor:{is:'white coat and stethoscope',up:'button',low:'pants',over:'labcoat',feet:'leather',upC:'#9cc3dd',lowC:'#3b3f4c',overC:'#fdfdfb',add:['steth','idlace']},
 nurse:{is:'nurse scrubs',up:'scrubs',low:'pants',feet:'sneaker',upC:'#6fb7b4',lowC:'#6fb7b4',add:['idlace','steth']},
 police:{is:'police uniform',up:'button',low:'pants',feet:'boots',hat:'police',upC:'#3d5a80',lowC:'#1f2a40',hatC:'#1f2a40',add:['badge','belt','epaulet'],short:1},
 guard:{is:'security guard uniform',up:'button',low:'pants',feet:'boots',hat:'guard',upC:'#f4f4f0',lowC:'#20304f',hatC:'#20304f',add:['badge','belt','epaulet'],short:1},
 soldier:{is:'army uniform',up:'button',low:'pants',feet:'boots',hat:'cap',upC:'#6f7a4c',lowC:'#6f7a4c',hatC:'#5f6a40',print:'camo',add:['belt']},
 tanod:{is:'barangay tanod vest',up:'tee',low:'pants',over:'vest',feet:'sneaker',hat:'cap',upC:'#3f4757',lowC:'#3f4757',overC:'#e8772e',hatC:'#e8772e',overText:'TANOD'},
 firefighter:{is:'firefighter gear',up:'button',low:'pants',feet:'boots',hat:'helmet',upC:'#c9a34a',lowC:'#c9a34a',hatC:'#c0392b',add:['belt','reflect']},
 construction:{is:'hard hat and work vest',up:'tee',low:'pants',over:'vest',feet:'boots',hat:'hard',upC:'@top',lowC:'#4a5568',overC:'#f0a63a',hatC:'#f2c430'},
 engineer:{is:'hard hat and polo',up:'polo',low:'pants',over:'vest',feet:'boots',hat:'hard',upC:'#eef2f7',lowC:'#4a5568',overC:'#f0a63a',hatC:'#fbfaf5'},
 driver:{is:'driver\'s shirt, cap and towel',up:'polo',low:'pants',feet:'tsinelas',hat:'cap',upC:'@top',lowC:'#4d5262',hatC:'#a83246',add:['towel']},
 rider:{is:'delivery rider jacket and helmet',up:'tee',low:'pants',over:'jacket',feet:'sneaker',hat:'helmet',upC:'#f1eee6',lowC:'#33363f',overC:'#2f9e62',hatC:'#2f9e62'},
 office_m:{is:'office clothes',up:'button',low:'pants',feet:'leather',upC:'@top',lowC:'#2b3040',add:['belt','idlace','tie']},
 office_f:{is:'office clothes',up:'blouse',low:'skirt',over:'suit',feet:'heels',upC:'#fbfaf5',lowC:'#2b3040',overC:'@top',add:['idlace']},
 agent:{is:'call centre clothes and headset',up:'polo',low:'pants',feet:'sneaker',upC:'@top',lowC:'#3f5679',add:['headset','idlace']},
 cook:{is:'cook\'s whites and hat',up:'button',low:'pants',over:'apron',feet:'sneaker',hat:'chef',upC:'#fbfaf5',lowC:'#3b3f4c',overC:'#fdfdfb'},
 barista:{is:'barista\'s polo and apron',up:'polo',low:'pants',over:'apron',feet:'sneaker',upC:'#2f2a2a',lowC:'#3f4a5c',overC:'#6b4a35'},
 waiter:{is:'waiter\'s uniform',up:'button',low:'pants',over:'apron',feet:'leather',upC:'#fbfaf5',lowC:'#22242c',overC:'#22242c',add:['bow']},
 maid:{is:'kasambahay uniform',full:'dress',over:'apron',feet:'tsinelas',fullC:'#7fa8c9',overC:'#fdfdfb'},
 mechanic:{is:'mechanic\'s coveralls',up:'button',low:'pants',feet:'boots',upC:'#3f5f86',lowC:'#3f5f86',add:['patch','towel'],short:1},
 seaman:{is:'seafarer\'s white uniform',up:'button',low:'pants',feet:'leather',hat:'police',upC:'#fbfaf5',lowC:'#fbfaf5',hatC:'#fbfaf5',add:['epaulet','tie'],short:1},
 kapitan:{is:'polo barong',up:'barong',low:'pants',feet:'leather',upC:'#f3ead2',lowC:'#3b3f4c',short:1},
 judge:{is:'judge\'s robe',full:'toga',low:'pants',feet:'leather',fullC:'#1f1f26',lowC:'#1f1f26',add:['tie']},
 athlete:{is:'team jersey',up:'jersey',low:'shorts',feet:'sneaker',upC:'@top',lowC:'@top',print:'number'}
};
// names from older stories keep working
const OLD={polo:'polo',shirt:'tee',dress:'dress',skirt:'skirt',barong:'formal_m'};

const HOME=['house','kubo','sala','kitchen','bedroom'],SCHOOL=['classroom','school'],CHURCH=['church','altar'],OUT=['jeep_road','doorstep','port','terminal','house','kubo','school','street','city','store','market','farm','beach','church','jeepney','court','cemetery'];
// job: [what a man wears, what a woman wears, the places where they are at work]. '*' = wears it everywhere but home
const JOB={
 student:['uniform','uniform',SCHOOL],teacher:['teacher_m','teacher_f',SCHOOL],principal:['formal_m','teacher_f',SCHOOL],
 priest:['priest','nun',['*']],nun:['nun','nun',['*','home']],sakristan:['sakristan','sakristan',CHURCH],
 farmer:['farmer','farmer',['farm','kubo']],fisherman:['fisherman','fisherman',['beach','port']],
 vendor:['vendor_m','vendor_f',['market','store','street','terminal','beach']],doctor:['doctor','doctor',['hospital']],nurse:['nurse','nurse',['hospital']],
 police:['police','police',['*']],guard:['guard','guard',['*']],soldier:['soldier','soldier',['*']],tanod:['tanod','tanod',['street','store','court','house','kubo']],firefighter:['firefighter','firefighter',['*']],
 construction:['construction','construction',['*']],engineer:['engineer','engineer',['*']],driver:['driver','driver',['jeepney','jeep_in','jeep_drive','jeep_road','terminal','street','city','port']],rider:['rider','rider',['*']],
 office:['office_m','office_f',['office','city']],agent:['agent','agent',['office','city']],lawyer:['suit','office_f',['office','city','stage']],boss:['suit','office_f',['*']],
 cook:['cook','cook',['restaurant','kitchen']],waiter:['waiter','waiter',['restaurant','cafe']],barista:['barista','barista',['cafe']],maid:['maid','maid',HOME],mechanic:['mechanic','mechanic',['street','terminal','plain']],
 seaman:['seaman','seaman',['port']],kapitan:['kapitan','office_f',['*']],judge:['judge','judge',['office','stage']],athlete:['athlete','athlete',['court']]
};
// what the occasion asks of everyone who has no special part in it: [man, woman]
const EVENT={
 mass:['sunday_m','sunday_f'],wedding:['formal_m','formal_f'],funeral:['mourning_m','mourning_f'],graduation:['formal_m','sunday_f'],
 baptism:['sunday_m','sunday_f'],birthday:['polo','party_f'],party:['polo','party_f'],christmas:['sunday_m','sunday_f'],fiesta:['polo','dress'],
 ceremony:['formal_m','formal_f'],interview:['interview_m','interview_f'],pe:['pe','pe'],exercise:['gym','gym_f'],swimming:['beach_m','beach_f'],
 sleep:['pajama','pajama'],sick:['pajama','pajama'],work:null,home:null
};
const FEMALE=['long','bob','ponytail','bun','pigtails','wavy','bangs','braids'];
const sexOf=c=>c.sex||(FEMALE.includes(c.hair)||['dress','skirt'].includes(c.outfit)?'f':'m');
const ageOf=c=>c.age||((c.size||1)<.8?'child':'adult');
const SIZE_BY_AGE={toddler:.56,child:.72,teen:.9,adult:1,elder:.94};
const sizeOf=c=>c.size||(c.age?SIZE_BY_AGE[c.age]:1);
// a cast member described by age or job is dressed by the story; one with only the old fields keeps one outfit
const dressed=c=>!!(c.age||c.job);
const schoolWear=c=>{const a=ageOf(c),f=sexOf(c)=='f',kid=a=='child'||a=='toddler';return f?(kid?'uniform_girl':'uniform_f'):(kid?'uniform_boy':'uniform_m')};
const homeWear=c=>{const a=ageOf(c),f=sexOf(c)=='f';return a=='elder'?(f?'duster':'lolo_home'):a=='adult'?(f?'home_mom':'home_m'):(f?'home_f':'home_m')};
const outWear=c=>{const a=ageOf(c),f=sexOf(c)=='f';if(c.outfit&&c.outfit!='uniform')return OLD[c.outfit]||c.outfit;
 return a=='elder'?(f?'longskirt':'polo'):a=='adult'?(f?'blouse':'polo'):a=='teen'?(f?'blouse':'tee'):(f?'dress':'tee_shorts')};
const jobWear=c=>{const j=JOB[c.job];if(!j)return null;return c.job=='student'?schoolWear(c):j[sexOf(c)=='f'?1:0]};

/* The outfit a scene asks for: {wear, why, firm}. firm=false means "whatever they already have on" (a street, a jeepney). */
function wants(c,s,p){
 const i=sexOf(c)=='f'?1:0,j=JOB[c.job],at=j?j[2]:[],ev=s.event,pl=s.place||'plain',home=HOME.includes(pl);
 const own=c.outfits||{};for(const k of[ev,pl,home?'home':SCHOOL.includes(pl)?'school':null])if(k&&own[k])return{wear:own[k],why:`their own clothes for "${k}"`,firm:1};
 const working=j&&(at.includes(pl)||(at.includes('*')&&!home)||(at.includes('home')&&home));
 if(ev&&ev!='work'&&ev!='home'){
  if(c.job=='priest'&&['mass','wedding','funeral','baptism','ceremony'].includes(ev))return{wear:'vestments',why:`leading the ${ev}`,firm:1};
  if(['nun','sakristan'].includes(c.job)&&CHURCH.includes(pl))return{wear:jobWear(c),why:'serving in church',firm:1};
  if(ev=='graduation'&&c.job=='student')return{wear:'toga',why:'graduating',firm:1};
  if(ev=='sleep'||ev=='sick')return{wear:pl=='hospital'?'patient':ageOf(c)=='child'||i==0?'sleep_shirt':'pajama',why:ev=='sick'?'sick in bed':'asleep',firm:1};
  if(ev=='pe'&&c.job!='student')return{wear:jobWear(c)||'gym',why:'PE class',firm:1};
  if(working&&!['student','boss','teacher','principal','kapitan'].includes(c.job))return{wear:jobWear(c),why:`working as ${c.job}`,firm:1};
  if(EVENT[ev]){const w=EVENT[ev][i];return{wear:w=='formal_f'&&ageOf(c)=='child'?'party_f':w,why:`dressed for the ${ev}`,firm:1}}
 }
 if(ev=='home')return{wear:homeWear(c),why:'at home',firm:1};
 if(ev=='work'&&j)return{wear:jobWear(c),why:`working as ${c.job}`,firm:1};
 if(CHURCH.includes(pl)&&c.job=='priest')return pl=='altar'?{wear:'sutana',why:'in his church',firm:1}:{wear:'priest',why:'on duty',firm:1};
 if(working)return{wear:jobWear(c),why:c.job=='student'?'at school':`working as ${c.job}`,firm:1};
 if(pl=='bedroom'&&(s.time=='night'||p.pose=='lie'))return{wear:i&&ageOf(c)!='child'?'pajama':'sleep_shirt',why:'bedtime',firm:1};
 if(home)return{wear:homeWear(c),why:'at home',firm:1};
 if(pl=='hospital'&&p.pose=='lie')return{wear:'patient',why:'a patient',firm:1};
 if(CHURCH.includes(pl))return{wear:EVENT.mass[i],why:'at church',firm:1};
 if(pl=='beach')return{wear:EVENT.swimming[i],why:'at the beach',firm:1};
 if(pl=='court')return{wear:EVENT.exercise[i],why:'playing at the court',firm:1};
 if(pl=='stage')return{wear:EVENT.ceremony[i],why:'on stage',firm:1};
 if(s.time=='rain'&&OUT.includes(pl)&&!c.outfit)return{wear:'jacket',why:'out in the rain',firm:0};
 return{wear:outWear(c),why:'everyday clothes',firm:0};
}
/* Dress the whole story once. On the way somewhere people keep what they have on: a pupil in a jeepney after class is still in
   uniform, and one walking to school in scene 1 already is. A time jump ("fade") lets them change. */
function dressAll(story){
 for(const id in story.cast){const c=story.cast[id],S=story.scenes.map((s,i)=>({s,i,p:(s.people||[]).find(p=>p.id==id)})).filter(x=>x.p);
  S.forEach(x=>{const p=x.p;
   if(p.wear)x.r={wear:p.wear,why:p.why||'set in the scene',firm:1,own:1};
   else if(!dressed(c)){x.r={wear:c.outfit=='uniform'?schoolWear(c):OLD[c.outfit]||c.outfit||'polo',why:'one outfit for the whole story',firm:1,fixed:1}}
   else x.r=wants(c,x.s,p)});
  S.forEach((x,k)=>{if(x.r.firm)return;const a=S[k-1],b=S[k+1];
   const keep=y=>y&&y.r&&y.r.firm&&!/^(home|pajama|sleep|lolo_home|duster|patient|beach|gym)/.test(typeof y.r.wear=='string'?y.r.wear:'');
   if(a&&!x.s.fade&&(keep(a)||a.r.kept))x.r={wear:a.r.wear,why:'still in the same clothes',firm:1,kept:1};
   else if(b&&!b.s.fade&&keep(b)&&!b.r.own)x.r={wear:b.r.wear,why:'already dressed for where they are going',firm:1}});
  S.forEach(x=>{x.p._wear=x.r})}
}
/* the garments with this person's colours filled in */
function outfitOf(c,p,story){
 let w=(p._wear||{}).wear||p.wear||OLD[c.outfit]||c.outfit||'polo',more={};
 if(typeof w=='object'){more=w;w=w.outfit||outWear(c)}
 const g={...(WEAR[OLD[w]||w]||WEAR.polo),...more};
 const ch=ageOf(c)=='child'||ageOf(c)=='toddler';if(ch&&g.low=='pants'&&OLD[c.outfit]&&!dressed(c))g.low='shorts';
 const own={'@top':more.top||c.top||'#2272b4','@bottom':more.bottom||c.bottom||'#4a5064','@school':story.school||'#23407a','@feast':story.feast||'#2f8f5b'};
 for(const k in g)if(own[g[k]])g[k]=own[g[k]];
 if(more.top){if(g.up)g.upC=more.top;if(g.full)g.fullC=more.top}
 if(more.bottom&&g.low)g.lowC=more.bottom;
 if(!dressed(c)&&!p.wear&&c.bottom&&g.low)g.lowC=c.bottom;
 if(c.shoes)g.shoeC=c.shoes;
 if(c.apron&&!g.over){g.over='apron';g.overC=c.apron===true?'#fff':c.apron}
 if(!g.print&&['tee','tee_shorts','dress'].includes(OLD[w]||w)&&!c.plain)g.print=(ch?['stripes','star','dots','none']:ageOf(c)=='teen'?['none','stripes','star','none']:sexOf(c)=='f'?['none','floral','dots']:['none','stripes','none'])[hash((c.id||'')+'p')%(ch||ageOf(c)=='teen'?4:3)];
 if(c.print&&/home|tee|everyday|dress|sando|jacket/i.test(g.is))g.print=c.print;
 return g;
}
