/* Overgrown poster layer: draws the pixel, ring and target decorations and drives the manifesto type.
   Everything is seeded, so the same screen width always gives the same picture. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,$$=(s,r=document)=>[...r.querySelectorAll(s)];
const INK='#0A0A0A',PAP='#FAFAF7';
let sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n);
const box=(x,y,w,h,f)=>`<path fill="${f}" d="M${x} ${y}h${w}v${h}h${-w}z"/>`;
/* clusters and single pixels, all on one grid */
function px(cx,cy,sx,sy,n,c,k2='p'){const S=new Set();let d='';
  for(let k=0;k<n;k++){let x=Math.round((cx+(rnd()+rnd()-1)*sx)/c),y=Math.round((cy+(rnd()+rnd()-1)*sy)/c);
    for(let i=rnd()<.45?2+ri(9):1;i--;){S.add(x+','+y);rnd()<.55?x+=rnd()<.5?1:-1:y+=rnd()<.5?1:-1}}
  S.forEach(p=>{const[x,y]=p.split(',');d+=`M${x*c} ${y*c}h${c+.4}v${c+.4}h${-c-.4}z`});return `<path class="${k2}" d="${d}"/>`}
/* black mass with a stepped edge, hanging from y (dir 1) or standing on it (dir -1) */
function steps(x,y,w,h,c,dir=1,f=INK){let d='',k=1+ri(3);const n=Math.round(w/c),m=Math.max(1,Math.round(h/c));
  for(let i=0;i<n;i++){if(rnd()<.36)k=Math.max(0,Math.min(m,k+(ri(5)-2)));if(k)d+=`M${x+i*c} ${y}h${c+.4}v${dir*k*c}h${-c-.4}z`}return `<path fill="${f}" d="${d}"/>`}
/* ring lattice that breaks apart towards its right and lower edge */
function rings(x,y,nx,ny,p,f=INK){let s='';const r=p*.49,w=p*.15,L=2*Math.PI*r;
  for(let j=0;j<ny;j++){const end=nx*(.55+.45*Math.sin(j*.9+ny))+rnd()*1.6;for(let i=0;i<nx;i++){const g=i-end;if(g>1.4||(j>ny-3&&rnd()<.35))continue;
    const cx=x+(i+.5)*p,cy=y+(j+.5)*p,o=g>-.6;s+=`<circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="${o?w*(.25+rnd()*.5):w}"${o?` stroke-dasharray="${L*(.2+rnd()*.35)} ${L*.06} ${L*(.1+rnd()*.2)} ${L*.12}" stroke-dashoffset="${rnd()*L}"`:''}/>`}}
  return `<g fill="none" stroke="${f}">${s}</g>`}
const cross=(x,y,r,f=INK)=>`<path d="M${x-r} ${y}h${2*r}M${x} ${y-r}v${2*r}" stroke="${f}" stroke-width="2.5"/>`;
const chk=(x,y,c,n=4,f=INK)=>{let d='';for(let i=0;i<n;i++)for(let j=0;j<3;j++)if((i+j)%2===0)d+=`M${x+i*c} ${y+j*c}h${c}v${c}h${-c}z`;return `<path fill="${f}" d="${d}"/>`};
const code=(x,y,t,f=INK)=>`<text transform="translate(${x} ${y}) rotate(90)" fill="${f}">${t}</text>`;

/* one drawing per place; W,H = size, c = pixel size, m = phone */
const ART={
  hero:(W,H,c,m)=>steps(W*(m?.30:.50),0,W*.2,c*6,c)+rings(W-(m?3:6)*c*3,m?W*.30:W*.2,m?3:6,m?4:6,c*3)+
    px(W*.06,H*.20,W*.16,H*.16,m?6:12,c)+px(W*.66,H*.52,W*.16,H*.26,m?9:22,c)+px(W*.5,H*.95,W*.5,H*.1,m?8:20,c)+px(W*.62,H*.6,W*.12,H*.2,m?2:6,c,'p2')+
    (m?'':cross(W*.575,H*.16,38)+chk(W-4*c,H-3*c,c)),
  work:(W,H,c,m)=>px(W*.93,H*.10,W*.12,H*.16,m?5:16,c)+px(W*.02,H*.9,W*.08,H*.2,m?3:12,c)+(m?'':rings(W-c*5,H*.45,2,6,c*3,PAP)+cross(W*.62,H*.12,30,PAP)),
  index:(W,H,c,m)=>steps(0,0,W*.3,c*3,c)+steps(W*.82,0,W*.18+c,c*4,c)+px(W*.96,H*.12,W*.06,H*.14,m?3:10,c),
  live:(W,H,c,m)=>px(W*.9,H*.06,W*.12,H*.08,m?4:12,c),
  object:(W,H,c,m)=>steps(W*.45,0,W*.3,c*3,c)+px(W*.99,H*.4,W*.05,H*.5,m?0:14,c)+(m?'':rings(-c*2,H*.55,2,5,c*3)+code(W-22,H*.1,'RELIC 001')),
  about:(W,H,c,m)=>steps(0,0,W*.22,c*5,c)+(m?rings(W-c*9,c*2,3,3,c*3):rings(W*.60,H-c*13,8,5,c*3)+cross(W*.55,H*.17,38)+chk(0,H-c*3,c))+px(W*.02,H*.99,W*.10,H*.03,m?5:12,c)+px(W*.92,H*.06,W*.1,H*.06,m?0:8,c),
  contact:(W,H,c,m)=>steps(W*.62,0,W*.38+c,c*5,c)+px(W*.80,H*.62,W*.14,H*.3,m?5:22,c)+px(W*.02,H*.96,W*.1,H*.06,8,c)+(m?'':code(22,H*.12,'SC 101')+chk(W-c*4,H-c*3,c)),
  m0:(W,H,c,m)=>steps(0,W*(m?.60:.32),W*(m?.7:.42),W*(m?.16:.09),c*2)+(m?rings(W*.52,W*1.05,5,6,W*.095):rings(W*.60,W*.33,8,8,W*.0345))+px(W*.3,W*(m?.7:.36),W*.3,W*.12,m?9:26,c)+cross(W*(m?.92:.955),W*(m?.08:.06),m?18:42)+chk(0,H-c*3,c),
  m1:(W,H,c,m)=>px(W*.04,H*.9,W*.18,H*.16,m?6:20,c)+(m?'':rings(W-W*.17,H*.52,5,6,W*.032)+cross(W*.9,H*.13,38)),
  m2:(W,H,c,m)=>px(W*.92,H*.08,W*.14,H*.12,m?5:16,c)+px(W*.14,H*.96,W*.2,H*.08,m?4:14,c)+steps(0,0,W*.2,c*4,c),
  m3:(W,H,c,m)=>steps(W*.55,H,W*.45+c,c*6,c,-1)+px(W*.86,H*.7,W*.16,H*.3,m?6:20,c),
  m4:(W,H,c,m)=>steps(W*.3,0,W*.3,c*4,c)+rings(-c,H-c*12,m?5:9,4,c*3)+(m?'':cross(W*.94,H*.1,38)),
  m5:(W,H,c,m)=>rings(W*.03,H*.36,m?4:8,m?3:5,W*(m?.09:.034))+px(W*.7,H*.12,W*.24,H*.14,m?6:20,c)+cross(W*.5,H*.14,m?18:38),
  hills:(W,H,c,m)=>px(W*.86,H*.72,W*.18,H*.24,m?8:30,c)
};
/* thin target boxes joined by lines: [selector, x, y, size] as fractions of the element, size of its width */
const LINK={m0:[['.mtooth',.33,.135,.20],['.mtooth',.565,.36,.13],['.moss',.62,.335,.13],['.moss',.515,.175,.13],['.moss',.317,.108,.07]],m2:[['.bite i',.27,.34,.11],['.bite i',.79,.66,.12]],about:[['.facts .grow',.5,.5,.9],['h2>span',.86,.5,.3]],contact:[['#phone',.5,.45,.8],['.mail',1,.5,.05]]};
function links(el,host){const a=LINK[el.dataset.dx];if(!a||(el.dataset.dx==='about'&&innerWidth<900))return'';const b=host.getBoundingClientRect();
  const q=a.map(([s,x,y,k])=>{const e=host.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();if(!r.width)return null;const z=r.width*k;return{x:r.left-b.left+r.width*x-z/2,y:r.top-b.top+r.height*y-z/2,z}}).filter(Boolean);
  let s='';q.forEach((p,i)=>{s+=`<path d="M${p.x} ${p.y}h${p.z}v${p.z}h${-p.z}z"/>`;const n=q[i+1];if(!n)return;
    /* join the two nearest corners */
    let best=1e9,l='';for(const u of[[0,0],[1,0],[0,1],[1,1]])for(const v of[[0,0],[1,0],[0,1],[1,1]]){const x=p.x+u[0]*p.z,y=p.y+u[1]*p.z,X=n.x+v[0]*n.z,Y=n.y+v[1]*n.z,d=Math.hypot(X-x,Y-y);if(d<best){best=d;l=`<path d="M${x} ${y}L${X} ${Y}"/>`}}s+=l});
  return `<g fill="none" stroke-width="3">${s}</g>`}
const arts=$$('svg[data-dx]').map((el,i)=>{const host=el.parentElement,ln=LINK[el.dataset.dx]?host.appendChild(Object.assign(document.createElementNS('http://www.w3.org/2000/svg','svg'))):null;
  if(ln){ln.setAttribute('class','ln');ln.setAttribute('aria-hidden','true')}
  let key='';const draw=()=>{const W=host.clientWidth,H=host.clientHeight;if(!W||!H)return;const m=W<700,c=m?12:18;if(key!==W+'x'+H){key=W+'x'+H;sd=101+i*977;for(let k=0;k<5;k++)rnd();el.innerHTML=ART[el.dataset.dx](W,H,c,m)}if(ln)ln.innerHTML=links(el,host)};
  new ResizeObserver(draw).observe(host);$$('img',host).forEach(g=>g.complete||g.addEventListener('load',draw));return draw});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>arts.forEach(f=>f()));

/* big textures load only when their section comes close */
const nr=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('near');nr.unobserve(e.target)}}),{rootMargin:'1200px 0px'});
['manifesto','contact','object'].forEach(i=>nr.observe(document.getElementById(i)));

new IntersectionObserver(es=>document.body.classList.toggle('athome',es[es.length-1].isIntersecting),{rootMargin:'-45% 0px 0px 0px'}).observe(document.querySelector('.hero'));

/* the bar at the top takes the lead colour of the section under it */
const lead=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.body.dataset.lead=e.target.dataset.lead}),{rootMargin:'-30% 0px -69% 0px'});
$$('main [data-lead]').forEach(e=>lead.observe(e));

/* bars print themselves once, when they first come into view */
if(!RM){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');e.target.classList.add('go');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
  $$('.hl').forEach(h=>{if(h.getBoundingClientRect().top>innerHeight){h.classList.add('wait');io.observe(h)}})}

/* stretching words. In view, a line opens or shuts one or two of its gaps every 0.6 to 0.8 s and never grows past its room.
   Section headings do it a few times when they arrive (and again under the pointer), then rest. */
(()=>{
  const L=[],NB='\u00a0',st=l=>getComputedStyle(l);
  const cut=e=>{const t=e.textContent;e.classList.add('sx');e.textContent='';for(const c of t){const g=document.createElement('i');g.className='g';g.textContent=c===' '?NB:c;e.appendChild(g)}return [...e.children]};
  const add=(els,room,few)=>L.push({els,k:els.map(cut),room,few,left:few||Infinity,on:false,open:new Set(),next:0,max:0,at:[]});
  const h1=document.querySelector('.head'),ov=$$('.ov .l',h1),ln=$$('.l',h1).filter(e=>e.parentElement===h1);
  h1.setAttribute('aria-label',ln.map(e=>e.textContent).join(' '));
  ln.forEach((e,i)=>add([e,ov[i]],()=>innerWidth<700?h1.clientWidth:innerWidth*.52));
  $$('h2').forEach(h=>{const m=h.closest('.mf0'),e=m?h:h.firstElementChild;h.setAttribute('aria-label',e.textContent);
    add([e],()=>m?m.clientWidth*(m.clientWidth<700?.94:.74):h.clientWidth,7)});
  $$('.stack .sx,.st .sx').forEach(e=>{const m=e.closest('.mf'),tall=e.closest('.mf0');
    add([e],()=>m.clientWidth*(tall?(m.clientWidth<700?.94:.62):.95)-(e.getBoundingClientRect().left-m.getBoundingClientRect().left))});
  if(RM)return;
  const flip=(l,i)=>{const o=!l.open.has(i);o?l.open.add(i):l.open.delete(i);l.k.forEach(k=>k[i].classList.toggle('o',o))};
  const size=()=>L.forEach(l=>{const e=l.els[0],k=l.k[0],c=st(e);
    l.gap=parseFloat(c.fontSize)*parseFloat(c.getPropertyValue('--g'));
    l.w=k.reduce((a,g)=>a+g.offsetWidth-parseFloat(st(g).paddingRight),0)+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight);
    l.max=Math.max(0,Math.floor((l.room()-l.w)/l.gap));
    l.at=k.map((g,i)=>i).filter(i=>i<k.length-1&&k[i].textContent!==NB&&!/[.,]/.test(k[i+1].textContent));
    [...l.open].slice(l.max).forEach(i=>flip(l,i))});
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const step=l=>{if(!l.max||!l.at.length)return;
    const want=Math.min(l.max,Math.ceil(l.at.length*.5));
    for(let n=Math.random()<.35?2:1;n--;){const open=[...l.open],shut=l.at.filter(i=>!l.open.has(i));
      if(open.length&&(open.length>=want||!shut.length||Math.random()<open.length/(want+1)))flip(l,pick(open));else if(shut.length)flip(l,pick(shut))}};
  let tm=0,rz=0;
  const tick=()=>{const t=performance.now();let live=false;
    for(const l of L)if(l.on&&l.left>0){live=true;if(t>=l.next){step(l);l.left--;l.next=t+580+Math.random()*240}}
    tm=live&&!document.hidden?setTimeout(tick,90):0};
  const go=()=>{if(!tm)tick()};
  const io=new IntersectionObserver(es=>{es.forEach(e=>{const l=L.find(l=>l.els[0]===e.target);l.on=e.isIntersecting;
    if(l.on){if(l.few)l.left=l.few;l.next=performance.now()+Math.random()*500}});go()});
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{size();
    L.forEach(l=>{io.observe(l.els[0]);if(l.few)l.els[0].addEventListener('pointerenter',()=>{l.left=l.few;go()})})});
  addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,200)});
  document.addEventListener('visibilitychange',go);
})();

/* manifesto: scroll pushes the tooth uphill */
const mv=$$('[data-p]'),on=new Set();
const upd=()=>on.forEach(e=>{const r=e.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/innerHeight));e.style.setProperty('--p',p.toFixed(3))});
if(RM)mv.forEach(e=>e.style.setProperty('--p',1));else{let q=0;const vo=new IntersectionObserver(es=>{es.forEach(e=>on[e.isIntersecting?'add':'delete'](e.target));upd()});mv.forEach(e=>vo.observe(e));
  addEventListener('scroll',()=>{if(!q&&on.size)q=requestAnimationFrame(()=>{q=0;upd()})},{passive:true})}

/* bite: the pointer eats one more cavity out of the word */
const bt=document.querySelector('.bite'),bi=bt.firstElementChild;
bt.addEventListener('pointermove',e=>{const r=bi.getBoundingClientRect();bi.style.setProperty('--hx',e.clientX-r.left+'px');bi.style.setProperty('--hy',e.clientY-r.top+'px');bi.style.setProperty('--hr','.17em')});
bt.addEventListener('pointerleave',()=>bi.style.setProperty('--hr','0px'));

/* the counted falls are the real ones, and the live window shows what is running now */
const src=document.getElementById('hFall'),num=document.getElementById('mNum'),sc=document.getElementById('hScene'),clk=document.getElementById('mClk'),ms=document.getElementById('mSc');
const cp=()=>num.textContent=src.textContent;new MutationObserver(cp).observe(src,{childList:true});cp();
let tm=0;new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;clearInterval(tm);document.querySelector('.cut').classList.toggle('run',v&&!RM);
  if(v){const f=()=>{ms.textContent=sc.textContent;clk.textContent=new Date().toTimeString().slice(0,8)};f();tm=setInterval(f,1000)}}).observe(document.querySelector('.mf3'));
})();
