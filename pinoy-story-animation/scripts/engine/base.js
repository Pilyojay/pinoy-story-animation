/* base.js: numbers, colours and the small drawing helpers every other part uses */
const INK='#1c1210',W=720,H=1280,GY=1010;
const L=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=k=>{k=cl(k);return k*k*(3-2*k)};
const n1=x=>Math.round(x*10)/10;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=(x,y,w,h,f,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E=(x,y,a,b,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const T=(x,y,s,t,f,o='')=>`<text x="${x}" y="${y}" font-family="Arial,'Liberation Sans',sans-serif" font-weight="700" font-size="${s}" text-anchor="middle" fill="${f}" ${o}>${esc(t)}</text>`;
const G=(t,s)=>`<g transform="${t}">${s}</g>`;
const SK=`stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const SK3=`stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const ln=(d,c=INK,w=4,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const inked=s=>`<g ${SK}>${s}</g>`,thin=s=>`<g ${SK3}>${s}</g>`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// shade('#rrggbb', -0.2) is 20% darker, +0.2 is 20% lighter
const shade=(h,a)=>{if(!/^#[0-9a-f]{6}$/i.test(h))return h;const t=a<0?0:255,k=Math.abs(a);return'#'+[1,3,5].map(i=>Math.round(L(parseInt(h.substr(i,2),16),t,k)).toString(16).padStart(2,'0')).join('')};
// a steady number from a name, so the same person always gets the same small details
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const SKY={day:['#8fd6f5','#d3f0fb'],sunset:['#f6a77a','#fbdcae'],night:['#141c44','#35447c'],rain:['#7f93a3','#b4c2cb']};
const SKIN={light:'#f3d3b8',fair:'#e5b48c',tan:'#c98a56',brown:'#a86b3d',dark:'#7d4b2a'};
