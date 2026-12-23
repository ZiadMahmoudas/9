{
const $=id=>document.getElementById(id),surf=$('surf'),txt=$('txt'),stage=$('stage'),labels=$('labels');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('ef23.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('ef23.'+k,JSON.stringify(v))}catch{}}};
const say=(m,ms=2600)=>{const e=$('msg');e.textContent=m;e.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove('on'),ms)};

// ---------- toolbar ----------
const I={prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',replay:'<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/>',freeze:'<path d="M9 5v14M15 5v14"/>',hand:'<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6c-3 0-4-1.500-6-5l-1-2c-.6-1.400 1.200-2.200 2-1l1 1.500"/>',pen:'<path d="M4 20l1-4L16.500 4.500a2 2 0 0 1 3 3L8 19z"/>',marker:'<path d="M9 14l7-9 4 3-7 9zM9 14l-3 4h5l2-1M4 21h16"/>',laser:'<circle cx="12" cy="12" r="2.500"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',erase:'<path d="M8 20l-4-4a2 2 0 0 1 0-3l8-8a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-7 7zM8 20h12M9 8l8 8"/>',undo:'<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>',clear:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',board:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',hide:'<path d="M6 9l6 6 6-6"/>'};
const names={prev:'Back one step',next:'Next step',replay:'Replay this step',freeze:'Freeze motion',hand:'Finger writes too',pen:'Pen',marker:'Highlighter',laser:'Laser pointer',erase:'Eraser',undo:'Undo',clear:'Clear writing on this slide',board:'Blank board',menu:'All slides',full:'Full screen',hide:'Hide toolbar'};
const btn=n=>`<button id="${n}" aria-label="${names[n]}" title="${names[n]}"><svg viewBox="0 0 24 24">${I[n]}</svg></button>`;
$('bar').innerHTML=btn('prev')+'<span id="where"></span>'+btn('next')+'<i></i>'+btn('replay')+btn('freeze')+'<i></i>'+['pen','marker','laser','erase'].map(btn).join('')+'<button id="color" aria-label="Colour and thickness" title="Colour and thickness"><span id="dot"></span></button>'+['undo','clear','hand'].map(btn).join('')+'<i></i>'+['board','menu','full','hide'].map(btn).join('');
const INK=['#ffffff','#ffd84d','#ff7a59','#62cbff','#c8f560','#ff8fd0'],SIZE=[3,5,9];
const pen={tool:'pen',color:0,size:1,...store.get('pen',{})};let penSeen=store.get('seen',false),fingerDraw=false,boardOn=false,frozen=false;
$('pal').innerHTML=INK.map((c,i)=>`<button data-c="${i}" aria-label="Colour ${i+1}"><span style="width:28px;height:28px;background:${c}"></span></button>`).join('')+SIZE.map((s,i)=>`<button data-w="${i}" aria-label="Thickness ${i+1}"><span style="width:${s*2.4}px;height:${s*2.4}px;background:#fff"></span></button>`).join('');
function ui(){
  for(const t of['pen','marker','laser','erase'])$(t).setAttribute('aria-pressed',pen.tool===t);
  $('hand').setAttribute("aria-pressed",!!fingerDraw);$('board').setAttribute('aria-pressed',boardOn);$('freeze').setAttribute('aria-pressed',frozen);$('dot').style.background=INK[pen.color];
  document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===pen.color));document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===pen.size));
  $('where').textContent=`${cur+1} / ${SLIDES.length}  ·  ${step} / ${SLIDES[cur].steps}`;surf.classList.toggle('draw',fingerDraw);store.set('pen',pen);
}

// ---------- 3D ----------
let renderer=null,scene,camera,root,K,frame=()=>{};const cam={yaw:0,pitch:0},D=14,CX=1020,CY=455;
let vw=0,vh=0,sc=1,ox=0,oy=0,dpr=1;
try{renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:true});scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,1,.1,80);
  scene.add(new THREE.HemisphereLight(0xe8fbff,0x123d45,.75));const l=new THREE.DirectionalLight(0xffffff,.95);l.position.set(-4,7,9);scene.add(l);const l2=new THREE.DirectionalLight(0x9fe8ff,.35);l2.position.set(6,-3,-6);scene.add(l2);
  const pts=[];for(let x=-14;x<=14;x+=2)for(let y=-8;y<=8;y+=2)for(let z=-10;z<=-2;z+=4)pts.push(x,y,z);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0x3f7a82,size:.05,transparent:true,opacity:.55})));
}catch(e){renderer=null;setTimeout(()=>say('3D graphics are off in this browser. Text and writing still work.',8000),500)}

function layout(){
  vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);const h=vh-(document.body.classList.contains('clean')?0:60);
  sc=Math.min(vw/1440,h/900);ox=(vw-1440*sc)/2;oy=(h-900*sc)/2;stage.style.transform=`translate(${ox}px,${oy}px) scale(${sc})`;
  if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(vw,vh);camera.aspect=vw/vh;camera.fov=2*Math.atan(5.35/D*vh/(900*sc))*180/Math.PI;camera.setViewOffset(vw,vh,vw/2-(ox+CX*sc),vh/2-(oy+CY*sc),vw,vh)}
  for(const c of['mk','pn','lz']){const e=$(c);e.width=vw*dpr;e.height=vh*dpr;e.style.width=vw+'px';e.style.height=vh+'px';const x=e.getContext('2d');x.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);x.lineCap=x.lineJoin='round'}
  paint();
}

// ---------- steps ----------
let cur=0,step=0,a=[],tm=[],clock=0;
const S=k=>smooth(a[k]||0),T=k=>tm[k]||0;
function reveal(){txt.querySelectorAll('[data-s]').forEach(e=>{const[p,q]=e.dataset.s.split('-').map(Number);e.classList.toggle('on',step>=p&&!(q&&step>q))})}
function load(i,last=false){
  cur=i;const s=SLIDES[i];step=last?s.steps:0;a=Array(s.steps+1).fill(last?1:0);tm=a.map(x=>x*100);clock=0;frozen=false;boardOn=false;
  txt.className=s.cover?'cover':'';txt.innerHTML=s.cover?s.html:`<p class="sec">${s.sec}</p><h1>${s.title}</h1>`+M(s.html);reveal();labels.innerHTML='';
  if(renderer){if(root){scene.remove(root);root.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose();if(o.material)o.material.dispose();if(o.isInstancedMesh)o.dispose()})}
    root=new THREE.Group();scene.add(root);K=new Kit(root,labels);[cam.yaw,cam.pitch]=s.cam;SNAP=last;frame=s.build(K);frame(S,T,0,0,step);SNAP=false}
  store.set('at',[cur,step]);paint();ui();
}
function next(){frozen=false;if(boardOn){boardOn=false;paint();ui();return}if(step<SLIDES[cur].steps){step++;a[step]=0;tm[step]=0;reveal();store.set('at',[cur,step]);ui()}else if(cur<SLIDES.length-1)load(cur+1);else say('End of the chapter')}
function prev(){frozen=false;if(step>0){step--;reveal();store.set('at',[cur,step]);ui()}else if(cur>0)load(cur-1,true)}
function replay(){frozen=false;a[step]=0;tm[step]=0;[cam.yaw,cam.pitch]=SLIDES[cur].cam;if(step===0)clock=0;ui()}

let was=0,odd=false;const pv=new Map();
function tick(now){
  requestAnimationFrame(tick);odd=!odd;if(ink&&odd)return; // while the pencil is down, ink gets every second frame to itself
  const dt=frozen?0:Math.min(.05,(now-was)/1000||0);was=now;clock+=dt;
  for(let k=0;k<a.length;k++){if(k<=step){a[k]=Math.min(1,a[k]+dt/.9);tm[k]+=dt}else{a[k]=Math.max(0,a[k]-dt/.4);tm[k]=0}}
  if(laser.length)drawLaser(now);if(!renderer||boardOn)return;draw3d(dt);
}
const dir=typeof THREE!=='undefined'?new THREE.Vector3():null,wp=dir&&new THREE.Vector3();
function draw3d(dt){
  frame(S,T,dt,clock,step);const cp=Math.cos(cam.pitch);camera.position.set(Math.sin(cam.yaw)*cp*D,Math.sin(cam.pitch)*D,Math.cos(cam.yaw)*cp*D);camera.lookAt(0,0,0);camera.updateMatrixWorld();root.updateMatrixWorld();
  for(const c of K.charges){if(!c.visible)continue;dir.copy(camera.position);c.worldToLocal(dir).normalize().multiplyScalar(c.r*1.06);c.signs[0].position.copy(dir);c.signs[1].position.copy(dir)}
  renderer.render(scene,camera);
  for(const l of K.labels){const k=l.k<.02?0:Math.min(1,l.k);if(k!==l.o){l.e.style.opacity=k;l.e.style.display=k?'':'none';l.o=k}if(!k)continue;wp.copy(l.p);root.localToWorld(wp);wp.project(camera);l.e.style.transform=`translate(${((wp.x+1)/2*vw+l.off[0]*sc).toFixed(1)}px,${((1-wp.y)/2*vh+l.off[1]*sc).toFixed(1)}px) scale(${sc}) translateY(-50%)`;l.e.style.transformOrigin='0 0'}
}

// ---------- writing ----------
const all=store.get('ink',{}),key=()=>(boardOn?'b':'s')+cur,list=()=>all[key()]||(all[key()]=[]);
const ctx=id=>$(id).getContext('2d');let ink=null,laser=[],saveT;
const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>store.set('ink',all),500)};
const width=(s,p)=>s.m?SIZE[s.w]*5:SIZE[s.w]*(.45+1.1*p);
function seg(s,i){const p=s.p,x=ctx(s.m?'mk':'pn');x.strokeStyle=x.fillStyle=INK[s.c];
  if(i===0){x.beginPath();x.arc(p[0][0],p[0][1],width(s,p[0][2])/2,0,7);x.fill();return}
  const A=p[Math.max(0,i-2)],B=p[i-1],C=p[i],m=i>1?[(A[0]+B[0])/2,(A[1]+B[1])/2]:A;x.lineWidth=width(s,(B[2]+C[2])/2);x.beginPath();x.moveTo(m[0],m[1]);x.quadraticCurveTo(B[0],B[1],(B[0]+C[0])/2,(B[1]+C[1])/2);x.stroke()}
function tail(s){const p=s.p,n=p.length;if(n<2)return;const x=ctx(s.m?'mk':'pn'),B=p[n-2],C=p[n-1];x.strokeStyle=INK[s.c];x.lineWidth=width(s,C[2]);x.beginPath();x.moveTo((B[0]+C[0])/2,(B[1]+C[1])/2);x.lineTo(C[0],C[1]);x.stroke()}
function wipe(id){const c=$(id),x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.restore()}
function paint(){wipe('mk');wipe('pn');for(const s of list()){for(let i=0;i<s.p.length;i++)seg(s,i);tail(s)}$('blank').classList.toggle('on',boardOn)}
function drawLaser(now){wipe('lz');laser=laser.filter(p=>now-p.t<900);const x=ctx('lz');for(let i=1;i<laser.length;i++){const p=laser[i-1],q=laser[i];if(q.s)continue;const k=1-(now-q.t)/900;x.globalAlpha=k;x.strokeStyle='#ff3f3f';x.lineWidth=12*k+1;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}x.globalAlpha=1;const e=laser[laser.length-1];if(e){x.fillStyle='#ff3f3f';x.beginPath();x.arc(e.x,e.y,8,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(e.x,e.y,3,0,7);x.fill()}}
const pt=e=>[+((e.clientX-ox)/sc).toFixed(1),+((e.clientY-oy)/sc).toFixed(1),e.pointerType==='pen'?+(e.pressure||.3).toFixed(2):.5];
function rub(p){const L=list(),n=L.length;all[key()]=L.filter(s=>{const r=16+(s.m?SIZE[s.w]*2.5:0);return!s.p.some((q,i)=>{const o=s.p[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=dx*dx+dy*dy,k=l?clamp(((p[0]-o[0])*dx+(p[1]-o[1])*dy)/l):0;return Math.hypot(p[0]-o[0]-k*dx,p[1]-o[1]-k*dy)<r})});if(all[key()].length!==n){paint();save()}}
function begin(e){const p=pt(e);ink={id:e.pointerId,tool:pen.tool};if(pen.tool==='erase')rub(p);else if(pen.tool==='laser')laser.push({x:p[0],y:p[1],t:performance.now(),s:1});else{ink.s={c:pen.color,w:pen.size,m:pen.tool==='marker'?1:0,p:[p]};seg(ink.s,0)}}
function extend(e){let ev=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!ev.length)ev=[e];for(const c of ev){const p=pt(c);if(ink.tool==='erase')rub(p);else if(ink.tool==='laser')laser.push({x:p[0],y:p[1],t:performance.now()});else{const q=ink.s.p,o=q[q.length-1];if(Math.hypot(p[0]-o[0],p[1]-o[1])<1.2)continue;p[2]=+(o[2]*.6+p[2]*.4).toFixed(2);q.push(p);seg(ink.s,q.length-1)}}}
function finish(){if(ink.s){tail(ink.s);list().push(ink.s);save()}ink=null}

// ---------- pencil writes, finger taps = next, finger drags = turn the 3D scene ----------
let tap=null,lastPen=-1e9;const touches=new Set();
surf.addEventListener('pointerdown',e=>{e.preventDefault();$('pal').classList.remove('on');try{surf.setPointerCapture(e.pointerId)}catch{}
  if(e.pointerType==='pen'){if(tap){[cam.yaw,cam.pitch]=tap.cam;tap=null}lastPen=performance.now();if(!penSeen){penSeen=true;store.set('seen',true)}if(fingerDraw&&!fingerDraw.byHand){fingerDraw=false;ui()}if(!ink)begin(e);return}
  touches.add(e.pointerId);if(ink||e.button>0||performance.now()-lastPen<450)return;if(fingerDraw){if(touches.size===1)begin(e);return}
  tap=touches.size>1?null:{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),cam:[cam.yaw,cam.pitch],drag:false}});
surf.addEventListener('pointermove',e=>{if(ink&&e.pointerId===ink.id){if(e.pointerType==='pen')lastPen=performance.now();extend(e);return}
  if(tap&&e.pointerId===tap.id){const dx=e.clientX-tap.x,dy=e.clientY-tap.y;if(!tap.drag&&Math.hypot(dx,dy)>12)tap.drag=true;if(tap.drag){cam.yaw=tap.cam[0]-dx*.006;cam.pitch=clamp(tap.cam[1]+dy*.005,-1.2,1.2)}}});
const up=e=>{touches.delete(e.pointerId);if(ink&&e.pointerId===ink.id){if(e.pointerType==='pen')lastPen=performance.now();finish();return}
  if(tap&&e.pointerId===tap.id){const t=tap;tap=null;if(e.type==='pointerup'&&!t.drag&&performance.now()-t.t<600)next()}};
surf.addEventListener('pointerup',up);surf.addEventListener('pointercancel',up);
for(const t of['touchstart','touchmove','touchend'])surf.addEventListener(t,e=>e.preventDefault(),{passive:false});
for(const t of['gesturestart','contextmenu','selectstart','dragstart','dblclick'])document.addEventListener(t,e=>e.preventDefault());

// ---------- buttons ----------
function tool(t){pen.tool=t;if(!penSeen&&!fingerDraw){fingerDraw={};say('Finger or mouse now writes. With Apple Pencil, just write: your finger goes back to tapping.',4200)}ui()}
const click={prev,next,replay,freeze(){frozen=!frozen;ui()},pen(){tool('pen')},marker(){tool('marker')},laser(){tool('laser')},erase(){tool('erase')},
  hand(){fingerDraw=fingerDraw?false:Object.assign({},{byHand:true});say(fingerDraw?'Finger writes. Use the yellow button for the next step.':'Tap = next step. Drag = turn the 3D scene.');ui()},
  color(){$('pal').classList.toggle('on')},undo(){list().pop();paint();save()},clear(){const old=list();if(!old.length)return;all[key()]=[];paint();save();say('Cleared')},
  board(){boardOn=!boardOn;paint();ui()},menu(){$('index').classList.toggle('on')},
  full(){const d=document,e=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const f=e.requestFullscreen||e.webkitRequestFullscreen;try{const r=f&&f.call(e);if(!f)throw 0;r&&r.catch&&r.catch(()=>say('Full screen is not available here'))}catch{say('Full screen is not available here')}}},
  hide(){document.body.classList.add('clean');layout()}};
$('bar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id!=='color')$('pal').classList.remove('on');if(b.id!=='menu')$('index').classList.remove('on');click[b.id]();b.blur()});
$('open').addEventListener('click',()=>{document.body.classList.remove('clean');layout()});
$('pal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c)pen.color=+b.dataset.c;else pen.size=+b.dataset.w;if(pen.tool==='erase'||pen.tool==='laser')tool('pen');ui()});
$('index').innerHTML='<h2>All slides</h2><div>'+SLIDES.map((s,i)=>`<button data-i="${i}"><small>${s.sec}</small>${s.title}</button>`).join('')+'</div>';
$('index').addEventListener('click',e=>{const b=e.target.closest('button');if(b){$('index').classList.remove('on');load(+b.dataset.i)}});
addEventListener('keydown',e=>{const k=e.key;if(e.target.closest&&e.target.closest('button')&&(k===' '||k==='Enter'))return;if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k)){e.preventDefault();next()}else if(['ArrowLeft','ArrowUp','PageUp'].includes(k)){e.preventDefault();prev()}});
addEventListener('resize',layout);addEventListener('pagehide',()=>store.set('ink',all));
window.deck={load,next,prev,get at(){return[cur,step]},SLIDES,step(dt){for(let k=0;k<a.length;k++)if(k<=step){a[k]=Math.min(1,a[k]+dt/.9);tm[k]+=dt}clock+=dt;frame(S,T,dt,clock,step)},all};
layout();const at=store.get('at',[0,0]);load(SLIDES[at[0]]?at[0]:0);for(let i=0;i<Math.min(at[1],SLIDES[cur].steps);i++){step++;a[step]=1;tm[step]=0}reveal();ui();
if(!store.get('hello',0)){say('Tap anywhere for the next step. Write with the pencil at any time.',5000);store.set('hello',1)}
requestAnimationFrame(tick);
}
