/* Contact: a clamshell phone modelled in code after the owner's reference photo (Nokia 3710 fold), in the site's mint.
   While the section is on screen the phone keeps turning clockwise (seen from above), starting from its back.
   Focusing or clicking any field of the booking form swings it to the front, flips it open, and the turning carries on. No external assets, so it also runs from file://. */
(()=>{
const stage=document.getElementById('phone'),form=document.getElementById('form'),grid=document.getElementById('ct');
if(!stage||!form)return;
const none=()=>grid.classList.add('nophone');
if(!window.THREE){none();return}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cvs=document.createElement('canvas');cvs.id='phone3d';cvs.setAttribute('aria-hidden','true');
let r;
try{r=new THREE.WebGLRenderer({canvas:cvs,alpha:true,antialias:true})}catch(e){none();return}
/* the canvas hangs off <body>, above the falling tooth, so the tooth drops behind the phone and never hides it */
document.body.appendChild(cvs);
r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.outputEncoding=THREE.sRGBEncoding;

const col=h=>new THREE.Color(h).convertSRGBToLinear();
const MINT='#DCF7D6',INK='#0A0A0A',AQUA='#5CF2D6',LIME='#7CFF3A';
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,10,2000);

/* soft-box studio for the reflections */
{const s=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);
 const box=(c,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.MeshBasicMaterial({color:col('#8f9a92'),side:THREE.BackSide})));
 box('#ffffff',5,14,34,-26,10,18);box('#ffffff',3,40,12,0,34,6);box(AQUA,2,10,30,32,0,-6);box('#20302a',1,60,60,0,-34,0);
 scene.environment=pm.fromScene(s,.03).texture;pm.dispose()}
const key=new THREE.DirectionalLight(0xffffff,.55);key.position.set(-60,90,140);scene.add(key);

const mat=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:col(c),roughness:.34,metalness:0,clearcoat:.55,clearcoatRoughness:.18,envMapIntensity:.8},o));
const M={
  body:mat(MINT),deep:mat('#A9D6A4',{roughness:.45}),frame:mat('#C3E8BD',{roughness:.28,metalness:.25}),
  seam:mat('#2c3a30',{roughness:.7,clearcoat:0}),glass:mat('#101512',{roughness:.12,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.32}),
  pad:mat('#EDF6EA',{roughness:.5,clearcoat:.2,envMapIntensity:.7}),key:mat('#FCFFFB',{roughness:.4,clearcoat:.4,envMapIntensity:.75}),
  metal:mat('#dfe8df',{roughness:.25,metalness:.85,envMapIntensity:1})
};

/* rounded outline, centred on x, running from y=0 down to y=-h; rt / rb = top and bottom corner radius */
function outline(w,h,rt,rb){const s=new THREE.Shape(),a=w/2;
  s.moveTo(-a+rt,0);s.lineTo(a-rt,0);s.quadraticCurveTo(a,0,a,-rt);s.lineTo(a,-h+rb);s.quadraticCurveTo(a,-h,a-rb,-h);s.lineTo(-a+rb,-h);s.quadraticCurveTo(-a,-h,-a,-h+rb);s.lineTo(-a,-rt);s.quadraticCurveTo(-a,0,-a+rt,0);return s}
/* round off the shading between faces that meet at a shallow angle, keep real edges crisp */
function smooth(g,lim=.7){const p=g.attributes.position,n=g.attributes.normal,at=new Map(),out=new Float32Array(n.count*3);
  const id=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*500)).join();
  for(let i=0;i<p.count;i++){const k=id(i);at.has(k)?at.get(k).push(i):at.set(k,[i])}
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  at.forEach(l=>{for(const i of l){a.fromBufferAttribute(n,i);c.set(0,0,0);for(const j of l){b.fromBufferAttribute(n,j);if(a.dot(b)>lim)c.add(b)}c.normalize().toArray(out,i*3)}});
  g.setAttribute('normal',new THREE.BufferAttribute(out,3));return g}
/* a bevelled slab whose outer size is exactly w x h x d, from z=0 to z=d */
function slab(w,h,rt,rb,d,b,m,x=0,y=0,z=0){
  const g=new THREE.ExtrudeGeometry(outline(w-2*b,h-2*b,Math.max(.1,rt-b),Math.max(.1,rb-b)),{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:b>1?6:2,curveSegments:16});
  const o=new THREE.Mesh(smooth(g),m);o.position.set(x,y-b,z+b);return o}
/* a flat printed face with a 0..1 texture */
function face(w,h,rad,m,x,y,z){
  const g=new THREE.ShapeGeometry(outline(w,h,rad,rad),12),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,1+p.getY(i)/h);
  const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o}
const prints=[];
function print(w,h,k,draw){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);
  t.encoding=THREE.sRGBEncoding;t.anisotropy=r.capabilities.getMaxAnisotropy();
  const p=()=>{g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);draw(g,w,h);t.needsUpdate=true};prints.push(p);p();return t}
const font=(s,w=800)=>`${w} ${s}px "JetBrains Mono",ui-monospace,monospace`;
const hhmm=()=>{const d=new Date();return[String(d.getHours()).padStart(2,'0'),String(d.getMinutes()).padStart(2,'0')]};
const lit=t=>new THREE.MeshBasicMaterial({map:t});
const ink=t=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});

/* origin = hinge axis. Base behind it, lid in front, both hanging down while closed */
const phone=new THREE.Group(),lid=new THREE.Group(),tilt=new THREE.Group();tilt.add(phone);phone.add(lid);scene.add(tilt);
const W=46.7;

/* ---- base: keypad half ---- */
phone.add(slab(W,87,8,14,6.8,2.4,M.body,0,-1,-8));
phone.add(slab(W-5.4,73,6,11.5,.5,.2,M.pad,0,-10.5,-1.35));
/* soft keys, call / end keys and the D-pad */
for(const s of[-1,1]){
  phone.add(slab(10.6,6.6,3,1.4,.9,.35,M.key,s*14,-12.4,-1.1));
  phone.add(slab(10.6,8.4,1.4,3.6,.9,.35,M.key,s*14,-20,-1.1));
}
phone.add(slab(16.4,17,5.5,5.5,1,.4,M.metal,0,-11.8,-1.1));
phone.add(slab(8.4,8.8,3,3,1.2,.4,M.key,0,-15.9,-1));
for(let i=0;i<12;i++){const c=i%3,q=Math.floor(i/3);
  phone.add(slab(12.4,10.2,q?1.6:3,q===3?(c===1?1.6:4.5):1.6,.9,.35,M.key,(c-1)*12.9,-32.6-q*10.9,-1.1))}
const KEYT=print(W,87,14,g=>{
  g.textAlign='center';g.textBaseline='middle';const X=c=>W/2+(c-1)*12.9;
  ['1','2abc','3def','4ghi','5jkl','6mno','7pqrs','8tuv','9wxyz','*','0','#'].forEach((t,i)=>{const x=X(i%3),y=36.7+Math.floor(i/3)*10.9;
    g.fillStyle='#16321c';g.font=font(5);g.fillText(t[0],t.length>1?x-2.6:x,y);
    if(t.length>1){g.font=font(2.1,700);g.fillStyle='#4c7a50';g.fillText(t.slice(1),x+2.4,y+.3)}});
  g.lineWidth=.7;g.lineCap='round';
  for(const s of[-1,1]){g.strokeStyle='#16321c';g.beginPath();g.moveTo(W/2+s*14-1.7,14.7);g.lineTo(W/2+s*14+1.7,14.7);g.stroke();
    g.strokeStyle=s<0?'#23a13a':'#E5402B';g.lineWidth=1.1;g.beginPath();g.arc(W/2+s*14,24.6,2,Math.PI*1.12,Math.PI*1.88);g.stroke();g.lineWidth=.7}
  g.fillStyle='#16321c';for(const[a,b]of[[0,-6.6],[0,6.6],[-6.4,0],[6.4,0]]){g.beginPath();g.arc(W/2+a,19.3+b,.5,0,7);g.fill()}
});
phone.add(face(W,87,1,ink(KEYT),0,-1,.32));
/* back: battery cover seam, camera, speaker */
const back=new THREE.Group();back.rotation.y=Math.PI;back.position.z=-8;phone.add(back);
back.add(slab(W-7,1,.4,.4,.12,.05,M.seam,0,-30,-.02));
back.add(slab(25,13,6,6,.9,.4,M.glass,0,-10,-.2));
{const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.7,12,40),M.metal);ring.position.set(-4,-16.5,.8);back.add(ring);
 const lens=new THREE.Mesh(new THREE.SphereGeometry(3.6,24,12,0,Math.PI*2,0,Math.PI/2),M.glass);lens.rotation.x=Math.PI/2;lens.scale.y=.3;lens.position.set(-4,-16.5,.6);back.add(lens);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(1.7,24),new THREE.MeshBasicMaterial({color:col('#f6ffe9')}));fl.position.set(6,-16.5,.75);back.add(fl)}
for(let i=0;i<5;i++)back.add(slab(1.1,5,.5,.5,.12,.05,M.seam,-4.4+i*2.2,-74,-.02));
const BACKT=print(36,9,20,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3f6a45';g.font=font(4);g.fillText('SISYPHUS',w/2,h*.32);g.font=font(2.4,700);g.fillText('PUSH · FALL · REPEAT',w/2,h*.78)});
back.add(face(36,9,.1,ink(BACKT),0,-46,.06));
/* side: volume rocker */
{const v=slab(3.4,16,1.6,1.6,1.2,.4,M.frame);v.rotation.y=Math.PI/2;v.position.set(W/2-.6,-24,-4.6);phone.add(v)}
/* hinge: centre barrel on the base, a knuckle on each side of the lid */
const barrel=(len,m,x,to,rad=5.2)=>{const pts=[[0,-len/2],[rad-.8,-len/2],[rad-.2,-len/2+.25],[rad,-len/2+.8],[rad,len/2-.8],[rad-.2,len/2-.25],[rad-.8,len/2],[0,len/2]].map(p=>new THREE.Vector2(...p));
  const o=new THREE.Mesh(new THREE.LatheGeometry(pts,40),m);o.rotation.z=Math.PI/2;o.position.x=x;to.add(o)};
barrel(26,M.body,0,phone);barrel(8.4,M.frame,-17.6,lid);barrel(8.4,M.frame,17.6,lid);barrel(43,M.seam,0,phone,4.2);

/* ---- lid ---- */
lid.add(slab(W,85,8,14,6.2,2.4,M.body,0,-1,1));
lid.add(slab(W-6.4,56,5,3,.7,.3,M.glass,0,-8,6.75));
const thermal=(g,w,h,cx,cy,R)=>{[['#2F6FDC',1],['#F3A3D6',.82],['#E5402B',.66],['#F28A3C',.52],['#DCF7D6',.38]].forEach(([c,k])=>{g.fillStyle=c;g.beginPath();
  for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,q=R*k*(1+.16*Math.sin(a*3+k*2)+.09*Math.sin(a*5-k*5));g[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q*1.15)}g.fill()})};
/* outer clock, stacked like the photo, showing the visitor's own time */
const CLK=print(26,30,24,(g,w)=>{const t=hhmm();g.textAlign='center';g.textBaseline='middle';g.font=font(13);g.fillStyle=MINT;g.fillText(t[0],w/2,8.5);g.fillText(t[1],w/2,22)});
lid.add(face(26,30,.1,ink(CLK),0,-21,7.5));
const NAME=print(36,7,24,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1d3d24';g.font=font(5);g.fillText('SISYPHUS',w/2,h/2)});
lid.add(face(36,7,.1,ink(NAME),0,-69,7.26));
/* inside of the lid, laid out the way it reads once open */
const ins=new THREE.Group();ins.rotation.x=Math.PI;ins.position.z=1;lid.add(ins);
ins.add(slab(W-4.6,77,11.5,5,.35,.15,M.frame,0,82,-.05));
ins.add(slab(W-8.4,56,4,4,.3,.1,M.glass,0,66,.15));
ins.add(slab(11,1.9,.9,.9,.2,.08,M.seam,0,74.5,.2));
const SCR=print(33,46,18,(g,w,h)=>{const t=hhmm();g.fillStyle='#F4F4F1';g.fillRect(0,0,w,h);thermal(g,w,h,w*.55,h*.66,15);
  g.fillStyle=INK;g.fillRect(0,0,w,5);g.fillStyle=AQUA;for(let i=0;i<4;i++)g.fillRect(1.4+i*1.5,3.8-i*.7,1,.6+i*.7);g.fillRect(w-6.4,1.4,5,2.4);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.font=font(9.4);g.fillText(t.join(':'),w/2,12);
  g.fillStyle=LIME;g.fillRect(4,17.6,w-8,4.4);g.fillStyle=INK;g.font=font(2.7);g.fillText('SISYPHUS CAVITY',w/2,19.9);
  g.fillRect(0,h-5,w,5);g.fillStyle=MINT;g.font=font(2.5,700);g.textAlign='left';g.fillText('Push',1.6,h-2.4);g.textAlign='right';g.fillText('Fall',w-1.6,h-2.4)});
ins.add(face(33,46,.6,lit(SCR),0,61,.5));

/* ---- pose ---- */
const mix=(a,b,k)=>a+(b-a)*k,LAP=7000,FLIP=800,FRONT=-.36,FULL=Math.PI*2;
/* yaw only ever decreases = clockwise from above; vel is the share of full turning speed; aim = swing to the front before flipping */
const BACK=Math.PI-.5;
let yaw=RM?-.5:BACK,vel=0,aim=null,open=0,want=0,spun=false,seen=false,raf=0,last=0;
const inout=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
/* opening snaps past its stop a little, like a sprung hinge */
const snap=k=>{const c=1.1;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function pose(){
  const o=want?snap(open):inout(open),oc=Math.min(1,Math.max(0,o)),mid=Math.sin(Math.PI*oc); /* mid-flip the lid points at the camera: square up and step back so it stays in frame */
  lid.rotation.x=-o*163*Math.PI/180;
  phone.rotation.y=yaw+.4*mid;
  tilt.rotation.set(mix(.1,-.1,oc),0,mix(.05,-.05,oc));
  const H=mix(116,186,oc),Wd=mix(70,66,oc),k=2*Math.tan(cam.fov*Math.PI/360);
  cam.position.set(0,mix(-42,-3,oc),Math.max(H/k,Wd/k/cam.aspect)+mix(0,12,oc)+70*mid);
  r.render(scene,cam)}
function tick(now){
  const dt=Math.min(50,now-last);last=now;
  if(!RM&&spun){
    if(aim){aim.t=Math.min(1,aim.t+dt/aim.d);yaw=aim.from-aim.by*(1-Math.pow(1-aim.t,3));vel=0;if(aim.t===1&&open===want)aim=null}
    else{vel=Math.min(1,vel+dt/600);yaw-=vel*FULL*dt/LAP;if(yaw<-FULL)yaw+=FULL}
  }
  if(open!==want&&(!aim||aim.t>.55))open=RM?want:want?Math.min(1,open+dt/FLIP):Math.max(0,open-dt/FLIP);
  pose();
  raf=seen&&((spun&&!RM)||open!==want)?requestAnimationFrame(tick):0}
function wake(){if(seen&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}

function place(){
  const b=stage.getBoundingClientRect();if(!b.width||!b.height)return;
  cvs.style.left=b.left+scrollX+'px';cvs.style.top=b.top+scrollY+'px';cvs.style.width=b.width+'px';cvs.style.height=b.height+'px';
  r.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix();pose()}
const ro=new ResizeObserver(place);ro.observe(document.body);ro.observe(stage);

const inForm=()=>form.contains(document.activeElement);
new IntersectionObserver(es=>{const e=es[es.length-1];seen=e.isIntersecting;
  if(!seen){ /* out of view: back to closed, ready to turn again, unless someone is still filling in the form */
    if(!inForm()){open=want=0;aim=null;if(!RM){yaw=BACK;vel=0;spun=false}pose()}return}
  if(e.intersectionRatio>=.45)spun=true;
  wake()},{threshold:[0,.45]}).observe(stage);

const flip=e=>{if(e.target.closest('input,select,textarea,label')){spun=true;
  if(!want){want=1;if(!RM){const by=(((yaw-FRONT)%FULL)+FULL)%FULL;aim={from:yaw,by,d:350+by*130,t:0}}}
  wake()}};
form.addEventListener('focusin',flip);form.addEventListener('pointerdown',flip);

let min=hhmm().join();
setInterval(()=>{const m=hhmm().join();if(m!==min){min=m;prints.forEach(p=>p());if(!raf)pose()}},5000);
if(document.fonts)Promise.all([document.fonts.load(font(12)),document.fonts.load(font(12,700))]).then(()=>{prints.forEach(p=>p());if(!raf)pose()},()=>{});
cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();cvs.style.visibility='hidden'});
cvs.addEventListener('webglcontextrestored',()=>{cvs.style.visibility='';pose()});
place();
})();
