/* Object: the CD case (concept V2) as something to use and to take apart.
   Parts come from the owner's own CAD model, packed into object.bin: mm, z up, already in assembled position.
   TRY IT   plug the earphones in = screen + music on; drag the CD round = the striped disc moves under a fixed tooth layer (Scanimation).
   BUILD IT the same parts, layer by layer. Nothing loads until the section is close to the screen. */
(()=>{
const sec=document.getElementById('object'),stage=document.getElementById('ostage');
if(!sec||!stage)return;
const $=id=>document.getElementById(id);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fail=()=>{sec.classList.add('no3d');$('omsg').textContent='The 3D model could not load in this browser.'};

/* ---- layers, in the order they go together. lift = where a layer waits in the pulled-apart view (mm) ---- */
const STEPS=[
  {t:'Body',d:'Translucent mint resin. Every other part is screwed, glued or dropped into it.',s:'SLA print, sanded and coated',p:['shell'],lift:0},
  {t:'Battery and sockets',d:'A flat battery inside, a USB-C socket in front for wired earphones and a second one at the back for charging.',s:'Bought parts',p:['battery','ear_port','charge_port'],lift:-34,el:26},
  {t:'Bearing and hub',d:'Two small ball bearings on a steel pin. The hub sits on them and carries the CD, so it turns by hand, with no motor.',s:'2 × MR126ZZ + turned steel',p:['pin','low_bearing','top_bearing','hub'],lift:32},
  {t:'CD',d:'A 120 mm disc with 36 plain cream stripes. It holds no music; it is the part you turn.',s:'UV print on a disc',p:['disc','stripes'],lift:62},
  {t:'Tooth layer',d:'Four moments of the falling tooth, sliced up and printed under clear acrylic. It stays still while the stripes pass beneath and show one moment at a time.',s:'Laser-cut acrylic, UV print',p:['sheet','cover'],lift:84},
  {t:'Lyrics screen',d:'A small OLED that wakes when the earphones go in.',s:'Bought module, size estimated',p:['screen','oled'],lift:72},
  {t:'Metal panel',d:'Brushed steel with cut corners, slots and a punched grille, plus a second plate that overlaps the edge.',s:'2 mm stainless, laser-cut',p:['frame','rail'],lift:116},
  {t:'Glass and solder',d:'Yellow-green glass cut to clear the CD, inlaid with solder lines, pads and a tooth broken into pieces.',s:'Glass, copper foil, solder',p:['glass','traces','pours'],lift:146},
  {t:'Liquid metal roots',d:'Tooth roots that climb over the edge.',s:'Resin print, chrome plated',p:['chrome_low','chrome_top'],lift:176},
  {t:'Bolts and base plate',d:'Six visible bolts hold the top layers. The base plate closes the body from below.',s:'Stainless bolts, aluminium plate',p:['bolts','plate'],lift:200,down:{plate:-68},el:20}
];
const list=$('osteps');
list.innerHTML=STEPS.map((s,i)=>`<li><button type="button" data-i="${i}"><b>${String(i+1).padStart(2,'0')}</b><span class="nm">${s.t}</span><span class="ds">${s.d}<i>${s.s}</i></span></button></li>`).join('');

/* ---- state ---- */
let mode='try',step=-1,pull=1,pullTo=1,drop=1;          /* step -1 = all layers, pulled apart by `pull` */
let plugged=false,plug=0,plugHold=null,oled=0;          /* plug 0 = cable out, 1 = in */
let th=-2,want=-2,turnKey=0;                            /* CD angle in degrees; clockwise is negative */
let yaw=0,yawTo=0,seen=false,raf=0,last=0,ready=false,booting=false;
const STEP=10,MAXV=48;                                  /* 36 stripes = one fall every 10°. The hub is meant to be oil-damped: it trails the finger */
let V=null;
const wake=()=>{if(ready&&seen&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}};

/* ---- controls ---- */
function setMode(m){mode=m;sec.dataset.mode=m;
  for(const[b,k]of[['otabTry','try'],['otabBuild','build']]){$(b).setAttribute('aria-selected',m===k);$(b).tabIndex=m===k?0:-1}
  $('opTry').hidden=m!=='try';$('opBuild').hidden=m!=='build';
  if(m==='build'){yawTo=-.5;if(step<0){pull=RM?1:0;pullTo=1}}else yawTo=0;
  resize();wake()}
$('otabTry').addEventListener('click',()=>setMode('try'));$('otabBuild').addEventListener('click',()=>setMode('build'));
$('otabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){setMode(mode==='try'?'build':'try');$(mode==='try'?'otabTry':'otabBuild').focus();e.preventDefault()}});

function setPlug(on){if(on!==plugged){plugged=on;if(window.SC)window.SC.setSound(on)}
  for(const b of[$('oplugBtn'),$('oplug')])b.setAttribute('aria-pressed',on);
  $('oplugBtn').textContent=on?'UNPLUG EARPHONES':'PLUG IN EARPHONES';$('oplugBtn').classList.toggle('on',on);
  $('osScr').textContent=on?'ON':'OFF';stage.classList.toggle('in',on);wake()}
$('oplugBtn').addEventListener('click',()=>setPlug(!plugged));

function goStep(i){step=Math.max(-1,Math.min(STEPS.length-1,i));drop=RM?0:1;
  list.querySelectorAll('button').forEach((b,j)=>{if(j===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('ocount').textContent=step<0?'ALL LAYERS':`${String(step+1).padStart(2,'0')} / ${STEPS.length} ${STEPS[step].t.toUpperCase()}`;
  $('oprev').disabled=step<0;$('onext').disabled=step===STEPS.length-1;
  if(step>=0){pull=pullTo=0;$('opull').value=0}wake()}
list.addEventListener('click',e=>{const b=e.target.closest('button');if(b)goStep(+b.dataset.i)});
$('oprev').addEventListener('click',()=>{const i=step-1;goStep(i);if(i<0){pullTo=1;$('opull').value=100}});
$('onext').addEventListener('click',()=>goStep(step+1));
$('opull').addEventListener('input',e=>{const v=e.target.value/100;if(step>=0)goStep(-1);pull=pullTo=v;$('opull').value=v*100;wake()});

/* turning: button held, arrow keys, or a finger on the disc */
const hold=$('oturn'),dir=d=>{turnKey=d;if(!d)want=th+Math.max(-14,Math.min(14,want-th));wake()};
hold.addEventListener('pointerdown',e=>{if(e.button)return;hold.setPointerCapture(e.pointerId);dir(-1)});
for(const t of['pointerup','pointercancel','lostpointercapture','blur'])hold.addEventListener(t,()=>dir(0));
hold.addEventListener('contextmenu',e=>e.preventDefault());
const keyTurn=(el,m)=>{el.addEventListener('keydown',e=>{const d=m[e.key];if(d){dir(d);e.preventDefault()}});el.addEventListener('keyup',e=>{if(m[e.key])dir(0)})};
keyTurn(hold,{' ':-1,Enter:-1});
const disc=$('odisc');keyTurn(disc,{ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,ArrowUp:1});disc.addEventListener('blur',()=>dir(0));

let grab=null;
disc.addEventListener('pointerdown',e=>{if(!V||e.button)return;const a=V.angle(e);if(a===null)return;disc.setPointerCapture(e.pointerId);disc.classList.add('g');grab=a;want=th;stage.classList.add('turned')});
disc.addEventListener('pointermove',e=>{if(grab===null)return;const a=V.angle(e);if(a===null)return;
  let d=a-grab;d-=360*Math.round(d/360);grab=a;want=Math.max(th-150,Math.min(th+150,want+d));wake()});
const letGo=()=>{if(grab===null)return;grab=null;disc.classList.remove('g');want=th+Math.max(-30,Math.min(30,want-th));wake()};
disc.addEventListener('pointerup',letGo);disc.addEventListener('pointercancel',letGo);

/* the plug: tap it, or pull it into (or out of) the socket */
const pg=$('oplug');let pgMoved=false;
pg.addEventListener('pointerdown',e=>{if(!V||e.button)return;pg.setPointerCapture(e.pointerId);plugHold={y:e.clientY,from:plug};pgMoved=false});
pg.addEventListener('pointermove',e=>{if(!plugHold)return;const dy=plugHold.y-e.clientY;if(Math.abs(dy)>5)pgMoved=true;
  plug=Math.max(0,Math.min(1,plugHold.from+dy/V.plugPx));wake()});
pg.addEventListener('pointerup',()=>{if(!plugHold)return;plugHold=null;if(pgMoved)setPlug(plug>.5)});
pg.addEventListener('pointercancel',()=>{plugHold=null;wake()});
pg.addEventListener('click',()=>{if(pgMoved){pgMoved=false;return}setPlug(!plugged)});

/* looking round it: sideways drag on the empty part of the stage */
let look=null;
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,#odisc')||e.button)return;look={x:e.clientX,y:yawTo};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!look)return;const lim=mode==='try'?.6:9;yawTo=Math.max(-lim,Math.min(lim,look.y+(e.clientX-look.x)*.008));wake()});
for(const t of['pointerup','pointercancel'])stage.addEventListener(t,()=>{look=null});

/* ---- 3D ---- */
async function boot(){
  if(booting)return;booting=true;
  if(!window.THREE)return fail();
  try{
    const[buf,img]=await Promise.all([fetch('object.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),
      new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='object_tooth.webp'})]);
    V=build(buf,img);ready=true;sec.classList.add('ready');resize();wake();
  }catch(e){console.error('object:',e);fail()}
}
function build(buf,img){
  const cvs=document.createElement('canvas');cvs.id='object3d';cvs.setAttribute('aria-hidden','true');
  const r=new THREE.WebGLRenderer({canvas:cvs,alpha:true,antialias:true});
  document.body.appendChild(cvs);                       /* like the phone: above the falling tooth */
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.outputEncoding=THREE.sRGBEncoding;
  const col=h=>new THREE.Color(h).convertSRGBToLinear(),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,60,4000);
  /* studio: soft boxes, with the site's aqua and pink in the reflections */
  {const s=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);
   const box=(c,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
   s.add(new THREE.Mesh(new THREE.SphereGeometry(60,24,16),new THREE.MeshBasicMaterial({color:col('#7d8683'),side:THREE.BackSide})));
   box('#ffffff',2.4,40,16,-10,34,-22);box('#ffffff',5,30,4,6,30,-30);box('#ffffff',4,12,40,-34,16,8);box('#5CF2D6',2.4,14,36,34,14,4);box('#F3A3D6',1.8,30,8,8,20,36);box('#101512',1,16,60,16,36,6);box('#26332d',1,90,90,0,-34,0);
   scene.environment=pm.fromScene(s,.02).texture;pm.dispose()}
  const key=new THREE.DirectionalLight(0xffffff,.7);key.position.set(-120,260,120);scene.add(key);

  /* brushed grain, projected straight down onto the plates */
  const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#999';g.fillRect(0,0,256,256);
    let s=17;const q=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<1500;i++){const v=110+q()*110|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;const x=q()*256,w=40+q()*200,y=q()*256|0;g.fillRect(x,y,w,1);g.fillRect(x-256,y,w,1)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=r.capabilities.getMaxAnisotropy();return t})();
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:.4,metalness:0},o));
  const steel=c=>std(c,{metalness:1,roughness:.55,roughnessMap:grain,bumpMap:grain,bumpScale:.12});
  const M={
    shell:new THREE.MeshPhysicalMaterial({color:col('#a9dcb6'),roughness:.3,clearcoat:.7,clearcoatRoughness:.2,transparent:true,opacity:.66,side:THREE.DoubleSide}),
    glass:new THREE.MeshPhysicalMaterial({color:col('#b9c878'),roughness:.12,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.62,envMapIntensity:.8}),
    cover:new THREE.MeshPhysicalMaterial({color:col('#dfeeea'),roughness:.08,transparent:true,opacity:.42,depthWrite:false}),
    frame:steel('#b9bec2'),rail:steel('#d3d7da'),plate:steel('#aeb3b6'),hub:std('#c3c7ca',{metalness:1,roughness:.26}),
    pin:std('#b9bec4',{metalness:1,roughness:.3}),bearing:std('#d5d9dd',{metalness:1,roughness:.2}),disc:std('#16181a',{roughness:.3}),
    traces:std('#dfe4e6',{metalness:1,roughness:.24}),pours:std('#989fa3',{metalness:1,roughness:.42}),chrome:std('#f1f4f6',{metalness:1,roughness:.07,envMapIntensity:1.15}),
    screen:std('#14181a',{roughness:.25}),battery:std('#a9b4c4',{roughness:.5}),usb:std('#c4c8cc',{metalness:1,roughness:.3}),bolt:std('#7f868a',{metalness:1,roughness:.32}),
    cable:std('#F4F4F1',{roughness:.55})};
  const matOf={low_bearing:M.bearing,ear_port:M.usb,chrome_low:M.chrome,chrome_top:M.chrome,bolt_0:M.bolt};

  const hl=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),at=4+hl,geo={};
  for(const h of head){const g=new THREE.BufferGeometry();let o=at+h.o;
    const q=new Uint16Array(buf,o,h.v*4),p=new Float32Array(h.v*3),uv=new Float32Array(h.v*2);
    for(let i=0;i<h.v;i++){for(let k=0;k<3;k++)p[i*3+k]=h.lo[k]+q[i*4+k]/65535*(h.hi[k]-h.lo[k]);uv[i*2]=p[i*3]/70;uv[i*2+1]=p[i*3+1]/70}
    o+=h.v*8;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(buf,o,h.v*4),4),3,0,true));o+=h.v*4;
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,h.i),1));geo[h.n]=g}

  const root=new THREE.Group();root.rotation.x=-Math.PI/2;const spinG=new THREE.Group();spinG.add(root);scene.add(spinG);   /* z up -> y up */
  const part={},put=(n,o)=>{const g=new THREE.Group();g.add(o);root.add(g);part[n]=g;return o};
  for(const h of head){if(h.n==='bolt_0'||h.n==='hub'||h.n==='disc')continue;put(h.n,new THREE.Mesh(geo[h.n],matOf[h.n]||M[h.n]))}
  put('top_bearing',new THREE.Mesh(geo.low_bearing,M.bearing)).position.z=4;
  {const c=put('charge_port',new THREE.Mesh(geo.ear_port,M.usb));c.rotation.z=Math.PI;c.position.set(20,4,0)}
  {const b=new THREE.Group();for(const[x,y,z]of[[73.5,53,21.2],[56,-91,21.2],[66,-74,21.2],[-66,84,23.2],[-64,-68,23.2],[-2,-80,23.2]]){const m=new THREE.Mesh(geo.bolt_0,M.bolt);m.position.set(x,y,z);b.add(m)}put('bolts',b)}
  const CX=12,CY=28,hub=put('hub',new THREE.Mesh(geo.hub,M.hub));hub.position.set(CX,CY,0);
  const cd=put('disc',new THREE.Mesh(geo.disc,M.disc));cd.position.set(CX,CY,15.7);

  /* the Scanimation. Both layers are drawn by formula so they stay sharp; the tooth comes from a 2x2 atlas of its four moments.
     Together (uSplit 0) the upper layer works out what shows through it, with 3x3 samples a pixel; apart, each shows itself */
  const tex=new THREE.Texture(img);tex.generateMipmaps=false;tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
  const U={uA:{value:0},uSplit:{value:0},uT:{value:tex}};
  const VS='varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS=`uniform float uA,uSplit;uniform sampler2D uT;varying vec2 q;
const float P=.17453292520;const vec3 INK=vec3(.086,.094,.098),BONE=vec3(1.,.98,.894);
float ring(float r){return step(12.,r)*step(r,58.5);}
float lit(vec2 p,float a){float r=length(p);return ring(r)*step(.75,fract((atan(p.y,p.x)-a)/P));}
float win(vec2 p){float r=length(p),c=min(3.,floor(fract(atan(p.y,p.x)/P)*4.)),j=3.-c;
  vec2 u=vec2(p.x+60.,60.-p.y)/240.;u=clamp(u,.002,.498)+vec2(mod(j,2.),floor(j/2.))*.5;
  return ring(r)*smoothstep(.4,.6,texture2D(uT,vec2(u.x,1.-u.y)).r);}
`;
  const flat=(n,z,R,frag)=>{const m=put(n,new THREE.Mesh(new THREE.CircleGeometry(R,96),new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS+frag,transparent:true,extensions:{derivatives:true}})));m.position.set(CX,CY,z);return m};
  const LOOP='vec2 dx=dFdx(q)/3.,dy=dFdy(q)/3.;float s=0.;for(int i=-1;i<2;i++)for(int k=-1;k<2;k++){vec2 p=q+dx*float(i)+dy*float(k);';
  flat('stripes',16.96,58.7,`void main(){if(length(q)<11.9)discard;${LOOP}s+=lit(p,uA);}gl_FragColor=vec4(mix(INK,BONE,s/9.),1.);}`);
  flat('sheet',17.62,62.9,`void main(){float r=length(q);if(r<9.||distance(q,vec2(75.,0.))<24.)discard;float w=0.;${LOOP}float m=win(p);w+=m;s+=m*lit(p,uA);}
    gl_FragColor=mix(vec4(mix(INK,BONE,s/9.),1.),vec4(INK,1.-w/9.),uSplit);}`);
  part.sheet.children[0].renderOrder=1;part.cover.children[0].renderOrder=2;part.glass.children[0].renderOrder=3;

  /* the OLED */
  const oc=document.createElement('canvas');oc.width=752;oc.height=384;const og=oc.getContext('2d'),ot=new THREE.CanvasTexture(oc);ot.encoding=THREE.sRGBEncoding;ot.anisotropy=8;
  put('oled',new THREE.Mesh(new THREE.PlaneGeometry(47,24),new THREE.MeshBasicMaterial({map:ot}))).position.set(38,-54,21.06);
  /* words already on the site (Camus). Swap in real lyrics here: [line, line] */
  const WORDS=[['ONE MUST IMAGINE','SISYPHUS HAPPY'],['IL FAUT IMAGINER','SISYPHE HEUREUX']],LINE=4600;
  let drawn='';
  function words(t){const n=Math.floor(t/LINE)%WORDS.length,k=Math.min(1,(t%LINE)/(LINE*.78)),b=oled<.02?0:Math.round(oled*10)/10,id=b?n+'|'+Math.round(k*60)+'|'+b:'off';if(id===drawn)return;drawn=id;
    og.globalAlpha=1;og.fillStyle='#0b0e0f';og.fillRect(0,0,752,384);if(b){og.globalAlpha=b;og.font='700 62px "JetBrains Mono",ui-monospace,monospace';og.textAlign='left';og.textBaseline='middle';
      const L=WORDS[n],tot=L[0].length+L[1].length;let done=k*tot;L.forEach((s,i)=>{const w=og.measureText(s).width,x=(752-w)/2,y=122+i*88,c=Math.max(0,Math.min(s.length,done));done-=s.length;
        og.fillStyle='#2f6b1c';og.fillText(s,x,y);og.save();og.beginPath();og.rect(x,y-44,w*c/s.length,88);og.clip();og.fillStyle='#7CFF3A';og.fillText(s,x,y);og.restore()});
      og.fillStyle='#24451a';og.fillRect(120,308,512,10);og.fillStyle='#7CFF3A';og.fillRect(120,308,512*k,10)}
    ot.needsUpdate=true}

  /* earphone plug and cable */
  const cable=new THREE.Group();root.add(cable);
  const rbox=(w,d,h,rad,m,y)=>{const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+rad,-b);s.lineTo(a-rad,-b);s.absarc(a-rad,-b+rad,rad,-Math.PI/2,0);s.lineTo(a,b-rad);s.absarc(a-rad,b-rad,rad,0,Math.PI/2);s.lineTo(-a+rad,b);s.absarc(-a+rad,b-rad,rad,Math.PI/2,Math.PI);s.lineTo(-a,-b+rad);s.absarc(-a+rad,-b+rad,rad,Math.PI,Math.PI*1.5);
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}),m);o.rotation.x=Math.PI/2;o.position.y=y;cable.add(o)};
  rbox(8.2,7,2.4,1.1,M.usb,6.5);rbox(12,20,6.5,2.8,M.cable,0);
  const wire=(pts,rad)=>cable.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),70,rad,10),M.cable));
  wire([[0,-19,0],[0,-32,-1],[7,-46,-4],[34,-52,-5.5],[80,-40,-5.5],[130,-46,-5.5],[230,-30,-5.5]],1.5);

  const v=new THREE.Vector3(),ray=new THREE.Raycaster(),pl=new THREE.Plane(),nrm=new THREE.Vector3();
  let W=1,H=1;const px=(x,y,z)=>{root.localToWorld(v.set(x,y,z)).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
  const G={cam,plugPx:60,
    /* pointer angle on the disc, degrees, seen from above */
    angle(e){const b=stage.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
      nrm.set(0,1,0);root.localToWorld(v.set(CX,CY,17));pl.setFromNormalAndCoplanarPoint(nrm,v);const h=ray.ray.intersectPlane(pl,new THREE.Vector3());if(!h)return null;root.worldToLocal(h);return Math.atan2(h.y-CY,h.x-CX)*180/Math.PI},
    size(){const b=stage.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;H=b.height;
      cvs.style.left=b.left+scrollX+'px';cvs.style.top=b.top+scrollY+'px';cvs.style.width=W+'px';cvs.style.height=H+'px';r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()},
    view:null,
    draw(now,k){ /* k = how far the camera may move this frame */
      const all=mode==='build'&&step<0,e=all?pull:0;let gap=e*22;
      STEPS.forEach((s,i)=>{const vis=mode==='try'||step<0||i<=step,cur=mode==='build'&&i===step,q=cur?drop*drop:0;
        for(const n of s.p){const d=s.down&&s.down[n],L=d||s.lift;part[n].visible=vis;part[n].position.z=e*L+q*(L<0?-70:70);if(n==='sheet'&&(cur||!vis))gap=Math.max(gap,q*70)}});
      cable.visible=mode==='try';cable.position.set(0,-131+plug*30.5,7.5);
      const a=th*Math.PI/180;cd.rotation.z=hub.rotation.z=a;U.uA.value=a%(Math.PI*2);U.uSplit.value=Math.min(1,gap/4);
      words(now);
      /* camera: elevation, target height, and the box that has to stay in frame */
      const st=step>=0?STEPS[step]:null,T=mode==='try'?{el:66,ty:14,tz:14,w:206,h:244}:all?{el:66-34*e,ty:18+68*e,tz:0,w:214+40*e,h:236+164*e}:{el:st.el||44,ty:22,tz:0,w:236,h:250};
      if(!G.view)G.view={...T};for(const n in T)G.view[n]+=(T[n]-G.view[n])*k;const c=G.view;
      spinG.rotation.y=yaw;const el=c.el*Math.PI/180,f=2*Math.tan(cam.fov*Math.PI/360),D=Math.max(c.h/f,c.w/f/cam.aspect)+60;
      cam.position.set(4,c.ty+Math.sin(el)*D,c.tz+Math.cos(el)*D);cam.lookAt(4,c.ty,c.tz);cam.updateMatrixWorld();scene.updateMatrixWorld();
      r.render(scene,cam);
      if(mode==='try'){ /* keep the touch targets on top of the drawn CD and plug */
        const o=px(CX,CY,17),x=px(CX+60,CY,17),y=px(CX,CY+60,17),rx=Math.hypot(x[0]-o[0],x[1]-o[1]),ry=Math.hypot(y[0]-o[0],y[1]-o[1]);
        disc.style.cssText=`left:${o[0]-rx}px;top:${o[1]-ry}px;width:${2*rx}px;height:${2*ry}px`;
        const p=px(0,cable.position.y-8,8),w=px(0,-131,8),u=px(0,-100.5,8);G.plugPx=Math.max(20,w[1]-u[1]);pg.style.left=p[0]+'px';pg.style.top=p[1]+'px'}
      return Object.keys(T).some(n=>Math.abs(T[n]-c[n])>.05)}
  };
  cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();cvs.style.visibility='hidden'});
  cvs.addEventListener('webglcontextrestored',()=>{cvs.style.visibility='';wake()});
  return G;
}

let falls=0,shown='';
function tick(now){
  const dt=Math.min(50,now-last)/1000;last=now;let busy=false;
  const ease=(a,b,s)=>RM?b:Math.abs(b-a)<.0015?b:a+(b-a)*(1-Math.exp(-dt*s));
  if(turnKey){want=th+turnKey*40;busy=true}
  const gapA=want-th;if(Math.abs(gapA)>.02){const m=(turnKey?26:MAXV)*dt;th+=Math.max(-m,Math.min(m,gapA*Math.min(1,dt*9)));busy=true}
  if(!plugHold){const p=plug;plug=ease(plug,plugged?1:0,11);busy=busy||p!==plug}
  const lit=plugged&&plug>.9?1:0,o=oled;oled=ease(oled,lit,7);busy=busy||o!==oled||oled>0;
  const y=yaw;yaw=ease(yaw,yawTo,8);busy=busy||y!==yaw;
  if(mode==='build'){const a=pull,b=drop;pull=ease(pull,pullTo,3.2);if(step>=0)drop=RM?0:Math.max(0,drop-dt/.75);busy=busy||a!==pull||b!==drop}
  busy=V.draw(now,RM?1:1-Math.exp(-dt*5))||busy;
  falls=Math.floor((-th-2)/STEP+.0001);
  const s=(((-th)%360+360)%360|0)+'|'+falls;if(s!==shown){shown=s;$('osAng').textContent=String(((-th)%360+360)%360|0).padStart(3,'0')+'°';$('osFall').textContent=(falls<0?'−':'')+String(Math.abs(falls)).padStart(3,'0');disc.setAttribute('aria-valuenow',((-th)%360+360)%360|0)}
  raf=seen&&busy?requestAnimationFrame(tick):0}
function resize(){if(V){V.size();if(!raf)V.draw(performance.now(),0)}}
const ro=new ResizeObserver(resize);ro.observe(document.body);ro.observe(stage);

new IntersectionObserver(es=>{if(es[es.length-1].isIntersecting)boot()},{rootMargin:'900px 0px'}).observe(stage);
new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;if(seen)wake()}).observe(stage);
sec.dataset.mode='try';goStep(-1);
if(document.fonts)document.fonts.load('700 62px "JetBrains Mono"').catch(()=>{});
})();
