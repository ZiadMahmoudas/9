// 3D building blocks shared by all slides. Units: 1 world unit = 90 stage pixels at the target plane.
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const COL={pos:0xff6a47,neg:0x3fb8f5,grey:0xaebfc0,E:0xffc845,F:0xffffff,net:0xc3f250,v:0xcaa6ff,dim:0x6d9ba0};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k;
const UP=V(0,1,0);

const G={}; // geometries kept for the whole session
const geo=(name,make)=>G[name]||(G[name]=Object.assign(make(),{keep:true}));
const ballGeo=()=>geo('ball',()=>new THREE.SphereGeometry(1,40,28));
const cylGeo=()=>geo('cyl',()=>new THREE.CylinderGeometry(1,1,1,14).translate(0,.5,0));
const coneGeo=()=>geo('cone',()=>new THREE.ConeGeometry(1,1,18).translate(0,.5,0));
const TEX={};
function tex(kind){
  if(TEX[kind])return TEX[kind];
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  if(kind==='glow'){const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
  else{x.fillStyle='#fff';x.fillRect(20,53,88,22);if(kind==='+')x.fillRect(53,20,22,88)}
  const t=new THREE.CanvasTexture(c);t.keep=true;return TEX[kind]=t;
}
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.34,metalness:.05,emissive:color,emissiveIntensity:.22,...o});
const sprite=(kind,size,o={})=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(kind),transparent:true,depthWrite:false,...o}));s.scale.setScalar(size);return s};
const visible=(o,k)=>{o.visible=k>.004;return k};

// Builds one slide's objects. frame(dt) hooks run every tick.
class Kit{
  constructor(root,labels){this.g=root;this.box=labels;this.charges=[];this.labels=[]}
  add(o){this.g.add(o);return o}
  charge(q=1,r=.42){
    const o=new THREE.Group(),m=mat(COL.grey);
    const ball=new THREE.Mesh(ballGeo(),m);ball.scale.setScalar(r);
    const halo=sprite('glow',r*4.6,{blending:THREE.AdditiveBlending,opacity:.5});
    const plus=sprite('+',r*1.15),minus=sprite('-',r*1.15);
    o.add(halo,ball,plus,minus);o.r=r;o.ball=ball;o.signs=[plus,minus];
    const grey=new THREE.Color(COL.grey),c=new THREE.Color(),hot=new THREE.Color();
    o.paint=q=>{hot.set(q>0?COL.pos:COL.neg);c.copy(grey).lerp(hot,clamp(Math.abs(q)));m.color.copy(c);m.emissive.copy(c);halo.material.color.copy(c);halo.material.opacity=.5*clamp(Math.abs(q));plus.material.opacity=clamp(q*2-1);minus.material.opacity=clamp(-q*2-1);return o};
    o.show=k=>{visible(o,k);o.scale.setScalar(Math.max(k,.001));return o};
    o.at=(x,y,z=0)=>{x.isVector3?o.position.copy(x):o.position.set(x,y,z);return o};
    o.paint(q);this.charges.push(o);return this.add(o);
  }
  ball(color,r,op=1){const o=new THREE.Mesh(ballGeo(),mat(color,{transparent:op<1,opacity:op,depthWrite:op===1}));o.scale.setScalar(r);return this.add(o)}
  // straight vector; set(from,to,k) grows it by k
  arrow(color=COL.F,w=.05){
    const o=new THREE.Group(),m=mat(color,{emissiveIntensity:.5}),s=new THREE.Mesh(cylGeo(),m),h=new THREE.Mesh(coneGeo(),m),d=V();
    o.add(s,h);o.tip=V();o.mat=m;
    o.set=(a,b,k=1)=>{d.subVectors(b,a);const L=d.length()*k;o.visible=L>.03&&k>.01;o.tip.copy(a).addScaledVector(d,k);if(!o.visible)return o;
      const hl=Math.min(w*6.4,L*.6);o.position.copy(a);o.quaternion.setFromUnitVectors(UP,d.normalize());
      s.scale.set(w,L-hl,w);h.position.y=L-hl;h.scale.set(hl*.42,hl,hl*.42);return o};
    return this.add(o);
  }
  rod(color,w=.03,o={}){const m=new THREE.Mesh(cylGeo(),mat(color,o)),d=V();m.set=(a,b,k=1)=>{d.subVectors(b,a);const L=d.length()*k;m.visible=L>.01;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,d.normalize());m.scale.set(w,L,w);return m};return this.add(m)}
  dash(color=COL.dim,w=.022,step=.26,max=60){
    const m=new THREE.InstancedMesh(cylGeo(),mat(color,{emissiveIntensity:.6}),max),d=V(),p=V(),q=new THREE.Quaternion(),s=V(),M=new THREE.Matrix4();m.frustumCulled=false;
    m.set=(a,b,k=1)=>{d.subVectors(b,a);const L=d.length()*k,n=Math.min(max,Math.floor(L/step)+1);m.visible=k>.01;m.count=n;d.normalize();q.setFromUnitVectors(UP,d);
      for(let i=0;i<n;i++){p.copy(a).addScaledVector(d,i*step);s.set(w,Math.max(.001,Math.min(step*.55,L-i*step)),w);m.setMatrixAt(i,M.compose(p,q,s))}m.instanceMatrix.needsUpdate=true;return m};
    return this.add(m);
  }
  // many static vectors [{p,v}] drawn in two calls
  vectors(list,color=COL.E,w=.028){
    const n=list.length,m=mat(color,{emissiveIntensity:.5}),s=new THREE.InstancedMesh(cylGeo(),m,n),h=new THREE.InstancedMesh(coneGeo(),m,n),o=new THREE.Group(),M=new THREE.Matrix4(),q=new THREE.Quaternion(),p=V(),d=V(),sc=V();
    s.frustumCulled=h.frustumCulled=false;o.add(s,h);let last=-1;
    o.show=k=>{visible(o,k);if(k===last)return;last=k;list.forEach((e,i)=>{const kk=smooth(k*1.8-.8*i/n),L=Math.max(.001,e.v.length()*kk),hl=Math.min(.2,L*.55);d.copy(e.v).normalize();q.setFromUnitVectors(UP,d);
      s.setMatrixAt(i,M.compose(e.p,q,sc.set(w,Math.max(.001,L-hl),w)));p.copy(e.p).addScaledVector(d,L-hl);h.setMatrixAt(i,M.compose(p,q,sc.set(hl*.4,hl,hl*.4)))});s.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=true};
    return this.add(o);
  }
  field(polys,o){const f=new Field(polys,o);this.g.add(f.group);return f}
  // two charged plates; axis 'x' = field along +x (plus plate left), 'y' = field along +y (plus plate below)
  plates(axis,half,len,depth=2.2){
    const o=new THREE.Group();
    for(const s of[-1,1]){const c=s<0?COL.pos:COL.neg,b=new THREE.Mesh(new THREE.BoxGeometry(...(axis==='x'?[.22,len,depth]:[len,.22,depth])),mat(c,{roughness:.5}));
      axis==='x'?b.position.x=s*(half+.11):b.position.y=s*(half+.11);o.add(b);
      for(let i=0;i<7;i++){const t=sprite(s<0?'+':'-',.32),u=(i-3)*len/7.6;axis==='x'?t.position.set(s*(half+.11),u,depth/2+.06):t.position.set(u,s*(half+.11),depth/2+.06);o.add(t)}}
    o.show=k=>{visible(o,k);axis==='x'?o.scale.set(1,Math.max(k,.001),1):o.scale.set(Math.max(k,.001),1,1)};
    return this.add(o);
  }
  // text pinned to a 3D point: tex may be changed later with .text()
  label(t,off=[0,0],size){
    const e=document.createElement('div');e.className='lb';if(size)e.style.fontSize=size+'px';this.box.append(e);
    const l={e,p:V(),off,k:0,src:'',text(s){if(s!==l.src){l.src=s;e.innerHTML=M(s)}return l},set(p,k=1){l.p.copy(p);l.k=k;return l}};
    l.text(t);this.labels.push(l);return l;
  }
}

// Field lines as tubes, with arrowheads that travel along them.
class Field{
  constructor(polys,{color=COL.E,op=1,w=.02,gap=1.25,speed=.75,head=.2}={}){
    this.group=new THREE.Group();this.speed=speed;this.gap=gap;this.head=head;
    this.m=mat(color,{transparent:true,opacity:op,emissiveIntensity:.55});this.op=op;
    this.lines=polys.filter(p=>p.length>2).map(pts=>{
      const curve=new THREE.CatmullRomCurve3(thin(pts,26)),N=pts.length>8?46:2,g=new THREE.TubeGeometry(curve,N,w,6),mesh=new THREE.Mesh(g,this.m);
      mesh.frustumCulled=false;this.group.add(mesh);
      const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+pts[i].distanceTo(pts[i-1]));
      return{pts,s,L:s[s.length-1],mesh,n:g.index.count};
    });
    let c=0;for(const l of this.lines){l.c=Math.max(1,Math.round(l.L/gap));c+=l.c}
    this.cones=new THREE.InstancedMesh(coneGeo(),mat(color,{transparent:true,opacity:Math.min(1,op*1.3),emissiveIntensity:.7}),Math.max(1,c));
    this.cones.frustumCulled=false;this.group.add(this.cones);
    this.a=V();this.d=V();this.sc=V();this.Q=new THREE.Quaternion();this.M=new THREE.Matrix4();
  }
  at(l,s,p,d){let i=1;const S=l.s;let a=1,b=S.length-1;while(a<b){i=(a+b)>>1;S[i]<s?a=i+1:b=i}i=a;d.subVectors(l.pts[i],l.pts[i-1]);const len=d.length()||1;p.copy(l.pts[i-1]).addScaledVector(d,clamp((s-S[i-1])/len));d.divideScalar(len)}
  show(k,t,dim=1){
    if(!visible(this.group,k*dim))return;
    this.m.opacity=this.op*dim;this.cones.material.opacity=Math.min(1,this.op*1.3)*dim;let j=0;
    for(const l of this.lines){l.mesh.geometry.setDrawRange(0,Math.ceil(l.n*k/6)*6);
      for(let i=0;i<l.c;i++){const s=((i+.5)/l.c*l.L+t*this.speed)%l.L,fade=clamp(Math.min(s,l.L-s)*4)*(s<l.L*k?1:0),h=this.head*fade+.0001;
        this.at(l,s,this.a,this.d);this.Q.setFromUnitVectors(UP,this.d);this.a.addScaledVector(this.d,-h/2);
        this.cones.setMatrixAt(j++,this.M.compose(this.a,this.Q,this.sc.set(h*.42,h,h*.42)))}}
    this.cones.instanceMatrix.needsUpdate=true;
  }
}
const thin=(p,n)=>p.length<=n?p:Array.from({length:n},(_,i)=>p[Math.round(i*(p.length-1)/(n-1))]);
const line=(a,b,n=6)=>Array.from({length:n+1},(_,i)=>a.clone().lerp(b,i/n));
const rayFan=(c,n,r0,r1,inward)=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*Math.PI*2,d=V(Math.cos(a),Math.sin(a)),p=c.clone().addScaledVector(d,r0),q=c.clone().addScaledVector(d,r1);return inward?line(q,p):line(p,q)});
function fib(n){return Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;return V(Math.cos(a)*r,y,Math.sin(a)*r)})}

// Traces true field lines of point charges [{x,q}] on the x axis (Coulomb field), in the xy plane.
function trace(qs,{per=12,X=4.3,Y=3.5,r=.36}={}){
  const E=(x,y)=>{let a=0,b=0;for(const c of qs){const dx=x-c.x,d=Math.hypot(dx,y)**3;a+=c.q*dx/d;b+=c.q*y/d}return[a,b]};
  const out=[],unit=Math.min(...qs.map(c=>Math.abs(c.q)));
  const go=(c,ang,dir)=>{let x=c.x+r*Math.cos(ang),y=r*Math.sin(ang);const p=[V(x,y)],h=.05;
    for(let i=0;i<900;i++){const[a,b]=E(x,y),m=Math.hypot(a,b)||1,[a2,b2]=E(x+dir*h/2*a/m,y+dir*h/2*b/m),m2=Math.hypot(a2,b2)||1;x+=dir*h*a2/m2;y+=dir*h*b2/m2;p.push(V(x,y));
      if(Math.abs(x)>X||Math.abs(y)>Y)return{p,esc:true};
      if(qs.some(k=>k!==c&&k.q*dir<0&&Math.hypot(x-k.x,y)<r))return{p,esc:false}}
    return{p,esc:true}};
  for(const c of qs){const n=Math.round(per*Math.abs(c.q)/unit);for(let i=0;i<n;i++){const g=go(c,(i+.5)/n*2*Math.PI,Math.sign(c.q));if(c.q>0)out.push(g.p);else if(g.esc||!qs.some(k=>k.q>0))out.push(g.p.reverse())}}
  return out;
}
const spin=(polys,a)=>polys.map(p=>p.map(v=>V(v.x,v.y*Math.cos(a),v.y*Math.sin(a))));

// LaTeX inside $...$ ; physics colours match the 3D arrows
const MAC={'\\vF':'\\vec{F}','\\vE':'\\textcolor{ffcf5c}{\\vec{E}}','\\ke':'k_e','\\pos':'\\textcolor{ff8d70}{#1}','\\neg':'\\textcolor{62cbff}{#1}','\\net':'\\textcolor{c8f560}{#1}','\\vel':'\\textcolor{d3b4ff}{#1}','\\ee':'\\textcolor{ffcf5c}{#1}','\\ih':'\\hat{\\imath}','\\jh':'\\hat{\\jmath}','\\u':'\\,\\mathrm{#1}'};
const M=s=>s.replace(/\$([^$]+)\$/g,(_,t)=>window.katex?katex.renderToString('\\displaystyle '+t,{macros:{...MAC},throwOnError:false}):t);
