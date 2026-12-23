// Every slide: steps = number of taps, html = text (data-s = tap that reveals it), build = its 3D scene.
// build(K) returns frame(S,T,dt,t,step): S(k) eases 0→1 when tap k happens, T(k) = seconds since tap k.
const R=String.raw,eq=(s,t,c='')=>`<div class="eq ${c}"${s?` data-s="${s}"`:''}>${M('$'+t+'$')}</div>`;
const glide=v=>({v,to(x,dt,rate=2.6){this.v+=(x-this.v)*(1-Math.exp(-dt*rate));if(this.first!==0){this.first=0;if(SNAP)this.v=x}return this.v}});
let SNAP=false; // true while a slide opens on its last step
const pick=(step,arr)=>arr[Math.min(step,arr.length-1)];
const pulse=(s,t)=>1+s*.12*Math.sin(t*6);

const SLIDES=[
{title:'Electric Fields',sec:'Cover',cover:true,steps:1,cam:[.35,.18],html:document.getElementById('txt').innerHTML,build(K){
  const a=K.charge(1,.6).at(-1.75,0),b=K.charge(-1,.6).at(1.75,0),q=[{x:-1.75,q:1},{x:1.75,q:-1}],p=trace(q,{per:10,r:.6,Y:3.7});
  const f=[0,1,2,3].map(i=>K.field(spin(p,i*Math.PI/4),{op:i?.5:.9,gap:1.5}));
  return(S,T,dt,t)=>{K.g.rotation.x=t*.12;a.show(S(0));b.show(S(0));f.forEach(x=>x.show(S(0),t))}}},

{title:'Electric charge',sec:'23.3 Coulomb’s law',steps:6,cam:[.3,.2],html:`
<p data-s="1"><b class="nc">Electron</b> carries $-e$</p><p data-s="2"><b class="pc">Proton</b> carries $+e$</p><p data-s="3"><b>Neutron</b> carries no charge</p>
${eq(4,R`q=\pm Ne`,'box')}
<p data-s="5">$N$ is an integer: $N=0,1,2,3,\\dots$<br><small>Take one electron away and the atom is left with $q=+1e$</small></p>
${eq(6,R`|e|=1.6\times10^{-19}\u{C}`,'ans')}<p data-s="6">The SI unit of charge is the <b>coulomb</b> (C)</p>`,build(K){
  const nuc=new THREE.Group();K.add(nuc);const d=fib(12),P=[],N=[];d.forEach((v,i)=>{const m=new THREE.Mesh(ballGeo(),mat(i%2?COL.pos:0xb9c8c8));m.scale.setScalar(.36);m.position.copy(v).multiplyScalar(.62);nuc.add(m);(i%2?P:N).push(m)});
  const rings=[[.3,0],[1.25,.7],[1.9,-.7]].map(([x,z],i)=>{const o=new THREE.Group();o.rotation.set(x,0,z);const m=new THREE.Mesh(new THREE.TorusGeometry(2.2+i*.45,.012,6,110),mat(COL.dim,{emissiveIntensity:.7}));o.add(m);K.add(o);return o});
  const es=[0,1,2,3,4,5].map(i=>K.charge(-1,.17)),pos=i=>V();const le=K.label('Electron',[0,-34]),lp=K.label('Proton',[-150,60]),ln=K.label('Neutron',[70,60]),lq=K.label('$q=+1e$',[-40,0],34);
  const w=V();return(S,T,dt,t,step)=>{nuc.scale.setScalar(Math.max(.001,S(0)));nuc.rotation.y=t*.25;
    P.forEach(m=>{m.scale.setScalar(.36*(step===2?pulse(1,t):1));m.material.emissiveIntensity=step===2?.6:.22});N.forEach(m=>{m.scale.setScalar(.36*(step===3?pulse(1,t):1));m.material.emissiveIntensity=step===3?.6:.18});
    es.forEach((e,i)=>{const o=rings[i%3],r=2.2+(i%3)*.45,a=t*(1.1-.2*(i%3))+(i>2?Math.PI:0);w.set(Math.cos(a)*r,Math.sin(a)*r,0).applyEuler(o.rotation);
      if(i===5){const k=smooth(T(5)/2.2);w.lerp(V(4.2,3.4,0),k)}e.at(w).show(S(0)*(step===1?pulse(1.6,t):1))});
    le.set(es[0].position,S(1)*(1-S(2)));lp.set(V(-.4,-.6),S(2)*(1-S(4)));ln.set(V(.4,-.6),S(3)*(1-S(4)));lq.set(V(0,-3.5),S(5))}}},

{title:'Force between two point charges',sec:'23.3 Coulomb’s law',steps:5,cam:[.12,.12],html:`
${eq(1,R`F_e=\ke\,\frac{|q_1|\,|q_2|}{r^2}`,'box')}
<p data-s="2"><b>Same sign:</b> the charges repel. As $r$ grows, the arrows shrink.</p>
<p data-s="3"><b>Opposite sign:</b> the charges attract, and the force grows as they get closer.</p>
<div data-s="4"><p>As a vector, with $\\hat r_{12}$ pointing from $q_1$ to $q_2$:</p>${eq(0,R`\vF_{12}=\ke\,\frac{q_1q_2}{r^2}\,\hat r_{12}`,'box')}</div>
${eq(5,R`\vF_{21}=-\vF_{12}`,'ans')}<p data-s="5">Equal size, opposite direction</p>`,build(K){
  const u=V(Math.cos(.42),Math.sin(.42)),n=V(-u.y,u.x),a=K.charge(1,.5),b=K.charge(1,.5),da=K.dash(),f1=K.arrow(),f2=K.arrow(),rh=K.arrow(COL.v,.045),r=glide(3.7),q=glide(1);
  const l1=K.label('$q_1$',[-14,62]),l2=K.label('$q_2$',[-14,62]),lr=K.label('$r$',[-30,-34]),k1=K.label(R`$\vF_{21}$`,[-52,-40]),k2=K.label(R`$\vF_{12}$`,[-52,-40]),kr=K.label(R`$\vel{\hat r_{12}}$`,[6,34]),x=V(),y=V();
  return(S,T,dt,t,step)=>{r.to(pick(step,[3.7,3.7,5.4,3.7]),dt,1.3);q.to(step>=3?-1:1,dt,4);a.at(x.copy(u).multiplyScalar(-r.v/2)).show(S(0));b.at(y.copy(u).multiplyScalar(r.v/2)).show(S(0)).paint(q.v);
    da.set(a.position,b.position,S(1));const L=(12.5/r.v**2)*(step===5?pulse(.8,t):1)*S(2),s=q.v>0?1:-1,k=clamp(Math.abs(q.v)*2-1);
    const p1=a.position.clone().addScaledVector(u,-s*.5),p2=b.position.clone().addScaledVector(u,s*.5);f1.set(p1,p1.clone().addScaledVector(u,-s*L),k);f2.set(p2,p2.clone().addScaledVector(u,s*L),k);
    const o=a.position.clone().addScaledVector(n,-.75);rh.set(o,o.clone().addScaledVector(u,1),S(4));
    l1.set(a.position,S(0));l2.set(b.position,S(0));lr.set(V(),S(1)*(step>=3&&r.v<4.4?.0:1));k1.set(f1.tip,S(2)*k);k2.set(f2.tip,S(2)*k);kr.set(rh.tip,S(4))}}},

{title:'Double the distance, a quarter of the force',sec:'23.3 Coulomb’s law',steps:5,cam:[.2,.14],html:`
<p data-s="1">At distance $r$ the force is $F$</p><p data-s="2">At $2r$ the force is $F/4$</p><p data-s="3">At $3r$ the force is $F/9$</p>
<div data-s="4"><p style="margin-top:22px"><b>Coulomb constant</b></p>${eq(0,R`\ke=8.9876\times10^{9}\u{N\,m^2/C^2}=\frac{1}{4\pi\varepsilon_0}`,'box')}</div>
<div data-s="5"><p><b>Permittivity of free space</b></p>${eq(0,R`\varepsilon_0=8.8542\times10^{-12}\u{C^2/N\,m^2}`,'box')}</div>`,build(K){
  const X0=-3.7,Y=2,u=2.15,a=K.charge(1,.45).at(X0,Y),b=K.charge(1,.45),da=K.dash(),f=K.arrow(COL.F,.065),r=glide(1),H=[1,1/4,1/9].map(h=>h*3.1);
  const bars=H.map((h,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.8,1,.8).translate(0,.5,0),mat(COL.net,{roughness:.5}));m.position.set(X0+u*(i+1),-2.6,0);return K.add(m)});
  const base=K.rod(COL.dim,.025).set(V(X0,-2.62),V(X0+u*3+.9,-2.62)),lb=['F','F/4','F/9'].map(s=>K.label('$'+s+'$',[-18,-44])),lx=['r','2r','3r'].map(s=>K.label('$'+s+'$',[-12,30])),lr=K.label('$r$',[-10,-46]);
  return(S,T,dt,t,step)=>{r.to(pick(step,[1,1,2,3]),dt,2);a.show(S(0));b.at(X0+u*r.v,Y).show(S(0));da.set(a.position,b.position,S(1));const p=b.position.clone().add(V(.45));f.set(p,p.clone().add(V(2.2/r.v**2)),S(1));
    lr.text(step<2?'$r$':step===2?'$2r$':'$3r$').set(V(X0+u*r.v/2,Y),S(1));bars.forEach((m,i)=>{const k=S(i+1);visible(m,k);m.scale.y=Math.max(.001,H[i]*k);lb[i].set(V(m.position.x,-2.6+H[i]*k),k);lx[i].set(V(m.position.x,-2.6),k)})}}},

{title:'Find the resultant force',sec:'Example 23.2',steps:6,cam:[.1,.1],html:`
<p class="q">$\\pos{q_1}=\\pos{q_3}=5.00\\u{\\mu C}$, $\\neg{q_2}=-2.00\\u{\\mu C}$, $a=0.100\\u{m}$. Find the resultant force on $q_3$.</p>
${eq(2,R`F_{23}=\ke\frac{|q_2||q_3|}{a^2}=\frac{(8.99\times10^9)(2\times10^{-6})(5\times10^{-6})}{(0.100)^2}`)}${eq(2,R`F_{23}=8.99\u{N}\ \text{(toward }q_2)`)}
${eq(3,R`F_{13}=\ke\frac{|q_1||q_3|}{(\sqrt2\,a)^2}=11.2\u{N}\ \text{(away from }q_1)`)}
${eq(4,R`F_{13x}=F_{13}\cos45^\circ=7.94\u{N}\\F_{13y}=F_{13}\sin45^\circ=7.94\u{N}`)}
${eq(5,R`F_{3x}=7.94+(-8.99)=-1.04\u{N}\\F_{3y}=7.94+0=7.94\u{N}`)}
${eq(6,R`\vF_3=(-1.04\,\ih+7.94\,\jh)\u{N}`,'ans')}`,build(K){
  const s=.21,q2=V(-2.2,1.2),q3=V(1.8,1.2),q1=V(-2.2,-2.8),A=K.charge(1).at(q1),B=K.charge(-1).at(q2),C=K.charge(1).at(q3);
  const d=[[q1,q2],[q2,q3],[q1,q3]].map(p=>[K.dash(),...p]),f23=K.arrow(),f13=K.arrow(),cx=K.arrow(COL.v,.035),cy=K.arrow(COL.v,.035),dd=[K.dash(),K.dash()],R3=K.arrow(COL.net,.075);
  const L=[['$\\pos{q_1}$',q1],['$\\neg{q_2}$',q2],['$\\pos{q_3}$',q3]].map(([t,p],i)=>K.label(t,i===2?[-6,58]:[-70,0]).set(p)),la=K.label('$a$',[-34,0]),lb=K.label('$a$',[0,30]),lc=K.label(R`$\sqrt2\,a$`,[16,30]),k23=K.label(R`$\vF_{23}$`,[-34,-46]),k13=K.label(R`$\vF_{13}$`,[14,-14]),kx=K.label(R`$\vel{F_{13x}}$`,[-6,34],22),ky=K.label(R`$\vel{F_{13y}}$`,[-86,-8],22),k3=K.label(R`$\net{\vF_3}$`,[-60,-18],32);
  const F23=V(-8.99*s),F13=V(7.946*s,7.946*s);
  return(S,T,dt,t)=>{[A,B,C].forEach(c=>c.show(S(0)));L.forEach(l=>l.k=S(0));d.forEach(([m,a,b])=>m.set(a,b,S(1)));la.set(V(-2.2,-.8),S(1));lb.set(V(-.6,1.2),S(1));lc.set(V(-.2,-.8),S(1));
    const mv=S(6),o=q3.clone().addScaledVector(F13,mv);o.z=mv*.02;f23.set(o,o.clone().add(F23),S(2));f13.set(q3,q3.clone().add(F13),S(3));const ck=S(4)*(1-S(6));
    cx.set(q3,q3.clone().setX(q3.x+F13.x),ck);cy.set(q3,q3.clone().setY(q3.y+F13.y),ck);dd[0].set(cx.tip,f13.tip,ck);dd[1].set(cy.tip,f13.tip,ck);
    const rk=smooth((T(6)-.9)/.9);R3.set(q3,q3.clone().add(F23).add(F13),rk);k23.set(f23.tip,S(2)*(1-mv));k13.set(f13.tip,S(3)*(1-S(4)*.0));kx.set(cx.tip,ck);ky.set(cy.tip,ck);k3.set(R3.tip,rk)}}},

{title:'Where is the net force zero?',sec:'Example 23.3',steps:6,cam:[.08,.1],html:`
<p class="q">$q_1=15.0\\u{\\mu C}$ at $x=2.00\\u{m}$ and $q_2=6.00\\u{\\mu C}$ at the origin, both positive. Where on the x axis is the net force on the negative charge $q_3$ zero?</p>
<div class="swap"><p data-s="1-1">$q_3$ is pulled both ways: toward $q_2$ and toward $q_1$.</p><p data-s="2-2">Close to $q_2$: $F_{23}$ wins, net force to the <b>left</b>.</p><p data-s="3-3">Close to $q_1$: $F_{13}$ wins, net force to the <b>right</b>.</p><p data-s="4">In balance the two forces have equal size and opposite direction.</p></div>
${eq(4,R`\ke\frac{|q_2||q_3|}{x^2}=\ke\frac{|q_1||q_3|}{(2.00-x)^2}`,'box')}
${eq(5,R`(2.00-x)^2|q_2|=x^2|q_1|`)}${eq(5,R`(4.00-4.00x+x^2)(6.00\times10^{-6})=x^2(15.0\times10^{-6})`)}${eq(5,R`3.00x^2+8.00x-8.00=0`)}
${eq(6,R`x=0.775\u{m}`,'ans')}<p data-s="6"><small>The other root, $-3.44\\u{m}$, is not between the charges: there both forces pull the same way.</small></p>`,build(K){
  const X=m=>-3.4+3.4*m,ax=K.arrow(COL.dim,.02).set(V(-4.2,0),V(4.4,0)),ay=K.arrow(COL.dim,.02).set(V(-3.4,-1.3),V(-3.4,3)),b=K.charge(1).at(X(0),0),a=K.charge(1,.52).at(X(2),0),c=K.charge(-1,.36),f2=K.arrow(COL.F,.06),f1=K.arrow(COL.F,.06),net=K.arrow(COL.net,.075),x=glide(.775);
  const dim=()=>[K.arrow(COL.dim,.022),K.arrow(COL.dim,.022)],D=dim(),D1=dim(),D2=dim(),dr=(d,p,q,y,k)=>{const m=V((p+q)/2,y);d[0].set(m,V(p,y),k);d[1].set(m,V(q,y),k)},tick=K.dash();
  const l2=K.label('$q_2=6.00\\u{\\mu C}$',[-40,64],23),l1=K.label('$q_1=15.0\\u{\\mu C}$',[-90,70],23),l3=K.label('$q_3$',[-14,56]),L=K.label('$2.00\\u{m}$',[-50,-24],23),Lx=K.label('$x$',[-8,-24],23),Ly=K.label('$2.00-x$',[-50,-24],23),k2=K.label(R`$\vF_{23}$`,[-30,-44]),k1=K.label(R`$\vF_{13}$`,[-20,-44]),kn=K.label('$\\net{\\text{net force}}$',[-50,42]);
  return(S,T,dt,t,step)=>{a.show(S(0));b.show(S(0));x.to(pick(step,[1,1,.5,1.2,.775]),dt,1.8);const p=X(x.v),y=.0;c.at(p,y).show(S(1));
    const A=.07*6/x.v**2,B=.07*15/(2-x.v)**2,g=S(1);f2.set(V(p-.36),V(p-.36-A),g);f1.set(V(p+.36),V(p+.36+B),g);let n=B-A;if(Math.abs(n)<.012)n=0;net.set(V(p,-1.5),V(p+n,-1.5),S(2));kn.text(n===0?'$\\net{\\text{net force}=0}$':'$\\net{\\text{net force}}$').set(V(p+n/2,-1.5),S(2));
    dr(D,X(0),X(2),2.5,S(0));dr(D1,X(0),p,1.7,S(1));dr(D2,p,X(2),1.7,S(1));tick.set(V(p,.4),V(p,1.7),S(1));L.set(V(0,2.5),S(0));Lx.set(V((X(0)+p)/2,1.7),S(1));Ly.set(V((p+X(2))/2,1.7),S(1));l1.set(a.position,S(0));l2.set(b.position,S(0));l3.set(c.position,S(1));k2.set(f2.tip,g);k1.set(f1.tip,g)}}},

{title:'Find the charge on the spheres',sec:'Example 23.4',steps:6,cam:[.22,.08],html:`
<p class="q">Two identical charged spheres, each $m=3.0\\times10^{-2}\\u{kg}$, hang in equilibrium. $L=0.15\\u{m}$, $\\theta=5^\\circ$. Find $|q|$ on each.</p>
<p data-s="1">Give both the same charge and they swing apart until the forces balance.</p>
${eq(3,R`\textstyle\sum F_x=T\sin\theta-F_e=0\ \Rightarrow\ T\sin\theta=F_e\\\textstyle\sum F_y=T\cos\theta-mg=0\ \Rightarrow\ T\cos\theta=mg`)}
${eq(4,R`\tan\theta=\frac{F_e}{mg}\ \Rightarrow\ F_e=mg\tan\theta`,'box')}
${eq(5,R`a=L\sin\theta,\qquad r=2a`)}
${eq(6,R`|q|=\sqrt{\frac{F_e\,r^2}{\ke}}=\sqrt{\frac{mg\tan\theta\,(2L\sin\theta)^2}{\ke}}`)}${eq(6,R`|q|=4.42\times10^{-8}\u{C}`,'ans')}`,build(K){
  const O=V(0,3.3),L=4.7,r=.36,t0=Math.asin(r/L),t1=.36,top=new THREE.Mesh(new THREE.BoxGeometry(2.6,.26,1.2),mat(0x4f7f86,{emissiveIntensity:.1}));top.position.set(0,3.43,0);K.add(top);
  const a=K.charge(0,r),b=K.charge(0,r),sa=K.rod(0xe8dcc0,.018),sb=K.rod(0xe8dcc0,.018),mid=K.dash(),da=K.dash(),T_=K.arrow(COL.v),W=K.arrow(),Fe=K.arrow(COL.net),tc=K.arrow(COL.dim,.04),ts=K.arrow(COL.dim,.04),d1=K.dash(),d2=K.dash();
  const lL=K.label('$L$',[-40,-4]),lt=K.label(R`$\theta$`,[8,0]),la=K.label('$a$',[-8,28]),q1=K.label('$q$',[-56,0]),q2=K.label('$q$',[-10,-44]),kT=K.label(R`$\vel{\vec T}$`,[-46,-22]),kW=K.label(R`$m\vec g$`,[14,0]),kF=K.label(R`$\net{\vF_e}$`,[10,-20]),kc=K.label(R`$T\cos\theta$`,[12,-16],22),ks=K.label(R`$T\sin\theta$`,[-96,26],22),note=K.label('<small style="color:#a9c9c8;font-size:19px">Angle drawn larger than 5° so it is easy to see</small>',[-200,0]);
  return(S,T,dt,t)=>{const x=T(1),th=T(1)>0?Math.max(t0,t1+(t0-t1)*Math.exp(-1.1*x)*Math.cos(3.1*x)):t0,A=V(-L*Math.sin(th),3.3-L*Math.cos(th)),B=V(-A.x,A.y);a.at(A).show(S(0)).paint(S(1));b.at(B).show(S(0)).paint(S(1));sa.set(O,A);sb.set(O,B);mid.set(O,V(0,-1.9),S(1));
    lL.set(V(A.x/2,(A.y+3.3)/2),S(1));lt.set(V(.05,1.5),S(1));q1.set(A,S(1));q2.set(B,S(1)*(1-S(2)));da.set(A,V(0,A.y),S(5));la.set(V(A.x/2,A.y),S(5));note.set(V(0,-4),S(1));
    const m=1.7,h=V(-Math.sin(th),Math.cos(th)),tl=m/Math.cos(th),z=V(0,0,.3),P=B.clone().add(z),c=P.clone().setY(P.y+m),s=P.clone().setX(P.x-m*Math.tan(th));
    T_.set(P,P.clone().addScaledVector(h,tl),S(2));W.set(P,P.clone().setY(P.y-m),S(2));Fe.set(P.clone().add(V(r)),P.clone().add(V(r+m*Math.tan(th))),S(2));tc.set(P,c,S(3));ts.set(P,s,S(3));d1.set(c,T_.tip,S(3));d2.set(s,T_.tip,S(3));
    kT.set(T_.tip,S(2));kW.set(W.tip,S(2));kF.set(Fe.tip,S(2));kc.set(tc.tip,S(3));ks.set(ts.tip,S(3))}}},

{title:'The electric field of a charge',sec:'23.4 The electric field',steps:6,cam:[.35,.25],html:`
<p data-s="1">The electric force acts through empty space: the charges never touch.</p>
<p data-s="2">A <b class="pc">source charge</b> $Q$ creates an <b class="ec">electric field</b> $\\vE$ in the space around it.</p>
<p data-s="3">The force on a <b>test charge</b> $q_0$ tells us the strength and direction of $\\vE$ at that point.</p>
<p data-s="4">A test charge is <b>small and positive</b>, so it does not disturb the source.</p>
${eq(5,R`\vE=\frac{\vF}{q_0}`,'box')}
<p data-s="6">Take the test charge away and the field is <b>still there</b>. It belongs to its source.</p>`,build(K){
  const Q=K.charge(1,.85),q=K.charge(1,.2),f=K.arrow(COL.F,.055),dir=[...Array.from({length:12},(_,i)=>V(Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6))),...fib(26).filter(v=>Math.abs(v.z)>.35&&v.z<.72)];
  const list=[];for(const r of[1.15,2.15,3.05])for(const d of dir)list.push({p:d.clone().multiplyScalar(r),v:d.clone().multiplyScalar(Math.min(.8,1.75/(r*r)+.06))});
  const v=K.vectors(list),lQ=K.label('$\\pos{Q}$ source charge',[-90,-100]),lq=K.label('$q_0$',[-14,-36]),lf=K.label(R`$\vF$`,[8,-18]),lE=K.label(R`$\vE$`,[14,-10],34);const p=V();
  return(S,T,dt,t,step)=>{Q.show(S(0));let a=.26,r=mix(4.4,2.6,smooth(T(1)/1.4));const x=T(3);if(x>0){a=.26+x*.45;r=2.6-.65*Math.sin(x*.9)}p.set(Math.cos(a)*r,Math.sin(a)*r,.0);const out=1-S(6),on=S(1)*out;q.at(p).show(on);const u=p.clone().normalize(),L=8.2/(r*r);f.set(p.clone().addScaledVector(u,.2),p.clone().addScaledVector(u,.2+Math.min(L,1.7)),on);v.show(S(2));
    lQ.set(V(0,.2),S(0)*(1-S(2)));lq.set(p,on);lf.set(f.tip,on);lE.set(V(-2.6,2.6),S(2))}}},

{title:'Field strength at a point',sec:'23.4 The electric field',steps:6,cam:[.12,.12],html:`
<p data-s="1">Place a test charge $q_0$ at point $P$. Coulomb’s law gives the force:</p>${eq(1,R`\vF_e=\ke\frac{q\,q_0}{r^2}\,\hat r`)}
<p data-s="2">Divide by $q_0$ to get the field:</p>${eq(2,R`\vE=\frac{\vF_e}{q_0}=\ke\frac{q}{r^2}\,\hat r`,'box')}
<p data-s="3">Double $q_0$: the force doubles, but $\\vE$ does not change.</p>
<p data-s="4">The field depends only on the <b>source</b> charge.</p>
<div class="swap"><p data-s="5-5"><b class="pc">Positive source:</b> $\\vE$ points away from $q$.</p><p data-s="6"><b class="nc">Negative source:</b> $\\vE$ points toward $q$.</p></div>`,build(K){
  const A=V(-2.4,-1.7),P=V(1.1,.9),u=P.clone().sub(A).normalize(),n=V(-u.y,u.x),a=K.charge(1,.5).at(A),q=K.charge(1,.24).at(P),pt=K.ball(0xffffff,.09),da=K.dash(),rh=K.arrow(COL.v,.045),F=K.arrow(COL.F,.055),E=K.arrow(COL.E,.075),sg=glide(1),g=glide(1);pt.position.copy(P);
  const la=K.label('$q$',[-10,64]),lp=K.label('$P$',[12,48]),lq=K.label('$q_0$',[-84,14]),lr=K.label('$r$',[14,18]),lh=K.label(R`$\vel{\hat r}$`,[-36,-14]),lF=K.label(R`$\vF_e$`,[-56,-24]),lE=K.label(R`$\vE$`,[12,14],32);
  return(S,T,dt,t,step)=>{sg.to(step>=6?-1:1,dt,3.5);g.to(step===3?2:1,dt,3);a.show(S(0)).paint(sg.v);const on=S(1)*(1-S(4));q.at(P).show(on*(1+.28*(g.v-1)));pt.visible=S(0)>.5;da.set(A,P,S(0));rh.set(A.clone().addScaledVector(u,.5),A.clone().addScaledVector(u,1.4),S(1));
    const o=P.clone().addScaledVector(n,.3);F.set(o,o.clone().addScaledVector(u,1.05*g.v),on);const sE=sg.v,k=S(2);E.set(P,P.clone().addScaledVector(u,1.7*sE),k);la.text(step>=6?'$\\neg{-q}$':'$\\pos{+q}$').set(A,S(0));lp.set(P,S(0));lq.text(step===3?'$2q_0$':'$q_0$').set(P,on);lr.set(A.clone().lerp(P,.62),S(1)*(step>=6?0:1));lh.set(rh.tip,S(1));lF.text(step===3?R`$2\vF_e$`:R`$\vF_e$`).set(F.tip,on);lE.set(E.tip,k)}}},

{title:'Reading electric field lines',sec:'23.6 Electric field lines',steps:5,cam:[.25,.16],html:`
<p data-s="1">They point along the field at every point: the way a positive test charge would be pushed.</p>
<p data-s="2">They <b class="pc">start</b> at positive charges or at infinity.</p><p data-s="3">They <b class="nc">end</b> at negative charges or at infinity.</p>
<p data-s="4">They are <b>closer together</b> where the field is stronger.</p>
<p data-s="5">The field is <b>tangent</b> to the line. Two lines can never cross: one point would need two field directions.</p>`,build(K){
  const X=1.9,pl=trace([{x:-X,q:1},{x:X,q:-1}],{per:14,r:.45}),a=K.charge(1,.45).at(-X,0),b=K.charge(-1,.45).at(X,0),f=K.field(pl,{op:.95}),g=[1,2].map(i=>K.field(spin(pl,i*Math.PI/3),{op:.3,gap:2})),long=f.lines.filter(l=>l.pts[l.pts.length-1].distanceTo(V(X,0))<.7&&l.pts[l.pts.length>>1].y>1.1).sort((p,q)=>p.L-q.L)[0],q=K.charge(1,.16),e=K.arrow(COL.F,.055),lq=K.label('$q_0$',[-12,-34]);
  const rg=[V(-1.25,0,.5),V(0,2.75,.5)].map(p=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.62,.03,8,50),mat(COL.net,{emissiveIntensity:.7}));m.position.copy(p);return K.add(m)}),ls=K.label('<span class="rc">strong</span>',[-46,84]),lw=K.label('<span class="rc">weak</span>',[64,0]);
  const c1=[],c2=[];for(let i=0;i<=20;i++){const x=(i-10)/10*2.6;c1.push(V(x,x*.62-.12*x*x+.2,1));c2.push(V(x,-x*.62-.12*x*x+.2,1))}const z=[K.field([c1],{w:.035,gap:1.6}),K.field([c2],{w:.035,gap:1.6})],pt=K.ball(COL.pos,.13);pt.position.copy(V(0,.2,1));const t1=K.arrow(COL.F),t2=K.arrow(COL.F),lx=K.label(R`which $\vE$?`,[-70,60],30);
  const p=V(),d=V();return(S,T,dt,t,step)=>{const dim=1-.88*S(5);f.show(S(0),t,dim);g.forEach(x=>x.show(S(0),t,dim));a.show(S(0)*(step===2?pulse(1.4,t):1)*(1-S(5)));b.show(S(0)*(step===3?pulse(1.4,t):1)*(1-S(5)));
    const k=S(1)*(1-S(2));if(long){const s=(T(1)*.9)%long.L;f.at(long,s,p,d);p.z=.12;q.at(p).show(k);e.set(p,p.clone().addScaledVector(d,1),k);lq.set(p,k)}
    const m=S(4)*(1-S(5));rg.forEach(r=>{visible(r,m);r.scale.setScalar(Math.max(.001,m))});ls.set(rg[0].position,m);lw.set(rg[1].position,m);z.forEach(l=>l.show(S(5),t));pt.visible=S(5)>.5;t1.set(pt.position,V(1.3,1,1),S(5));t2.set(pt.position,V(1.3,-.6,1),S(5));lx.set(pt.position,S(5))}}},

{title:'The number of lines shows the charge',sec:'23.6 Electric field lines',steps:4,cam:[.15,.15],html:`
<p data-s="1"><b class="pc">Positive</b> charge: the lines go out.</p><p data-s="2"><b class="nc">Negative</b> charge: the lines come in.</p>
<p data-s="3"><b>Same magnitude</b>, opposite sign: the same number of lines, opposite direction.</p>
<p data-s="4"><b>Twice the charge</b>, twice the lines: $+q$ has 8 lines, $-2q$ has 16.</p>`,build(K){
  const A=V(-2.15),B=V(2.15),a=K.charge(1,.36).at(A),b=K.charge(-1,.36).at(B),R=2.05,g={gap:.85},f=[K.field(rayFan(A,12,.36,R),g),K.field(rayFan(B,12,.36,R,1),g),K.field(rayFan(A,8,.36,R),g),K.field(rayFan(B,16,.36,R,1),g)];
  const la=K.label('$\\pos{+q}$',[-26,0],32),lb=K.label('$\\neg{-q}$',[-26,0],32),n1=K.label('12 lines',[-50,0]),n2=K.label('12 lines',[-50,0]);
  return(S,T,dt,t,step)=>{a.show(S(0));b.show(S(0)*(1+.3*S(4)));const o=1-S(4);f[0].show(S(1)*o,t);f[1].show(S(2)*o,t);f[2].show(S(4),t);f[3].show(S(4),t);la.set(V(-2.15,2.8),S(0));lb.text(step>=4?'$\\neg{-2q}$':'$\\neg{-q}$').set(V(2.15,2.8),S(0));n1.text(step>=4?'8 lines':'12 lines').set(V(-2.15,-2.7),S(3));n2.text(step>=4?'16 lines':'12 lines').set(V(2.15,-2.7),S(3))}}},

{title:'Combinations of charges',sec:'23.6 Electric field lines',steps:5,cam:[.28,.2],html:`
<p>Lines spread out where the field is weaker.</p>
<div class="swap"><p data-s="1-1"><b>$+q$ and $-q$</b><br>Every line that leaves the positive charge ends on the negative one.</p>
<p data-s="2-2"><b>Adding the two fields</b><br>At any point, $\\vE_{(+q)}$ points away from $+q$ and $\\vE_{(-q)}$ points toward $-q$. Their sum $\\vE_{net}$ lies along the line.</p>
<p data-s="3-3"><b>$+2q$ and $-q$</b><br>Half of the lines from $+2q$ end on $-q$. The other half go to infinity.</p>
<p data-s="4-4"><b>$+q$ and $+q$</b><br>The lines push each other away. Midway between the charges the field is zero.</p>
<p data-s="5"><b>Parallel plates</b><br>Two conducting plates with equal and opposite charge. The lines are parallel and evenly spaced: a <b class="ec">uniform electric field</b>.</p></div>`,build(K){
  const X=1.7,sets=[[1,-1,12],[2,-1,8],[1,1,12]].map(([q1,q2,per])=>{const p=trace([{x:-X,q:q1},{x:X,q:q2}],{per,r:.42});return[K.field(p,{op:.95}),K.field(spin(p,Math.PI/3),{op:.28,gap:2.2}),K.field(spin(p,2*Math.PI/3),{op:.28,gap:2.2})]});
  const a=K.charge(1,.42).at(-X,0),b=K.charge(-1,.42).at(X,0),q=glide(-1),pl=K.plates('x',2.7,5.2),pf=[];for(const z of[-.8,0,.8])for(let i=0;i<6;i++)pf.push(line(V(-2.7,(i-2.5)*.8,z),V(2.7,(i-2.5)*.8,z)));const U=K.field(pf,{op:.9});
  const P=V(0,1.95,.05),e1=K.arrow(COL.pos,.05),e2=K.arrow(COL.neg,.05),en=K.arrow(COL.net,.07),pt=K.ball(0xffffff,.09);pt.position.copy(P);const k1=K.label(R`$\vE_{(+q)}$`,[4,-26],23),k2=K.label(R`$\vE_{(-q)}$`,[4,30],23),kn=K.label(R`$\net{\vec E_{net}}$`,[10,0],25),la=K.label('$\\pos{+q}$',[-24,0],32),lb=K.label('',[-24,0],32),lE=K.label(R`$\vE$ uniform`,[-60,-30],30);
  return(S,T,dt,t,step)=>{const w=[S(0)*(1-S(3)),S(3)*(1-S(4)),S(4)*(1-S(5))];sets.forEach((s,i)=>s.forEach(f=>f.show(w[i],t,step===2&&i===0?.45:1)));const on=S(0)*(1-S(5));q.to(step>=4?1:-1,dt,4);a.show(on*(1+.28*w[1]));b.show(on).paint(q.v);pl.show(S(5));U.show(S(5),t);
    const k=S(2)*(1-S(3)),d=V(X,1.95),L=1.25,u=d.clone().normalize();e1.set(P,P.clone().add(V(u.x*L,u.y*L)),k);e2.set(P,P.clone().add(V(u.x*L,-u.y*L)),k);const nk=k*smooth((T(2)-.8)/.8);en.set(P,P.clone().add(V(2*u.x*L)),nk);pt.visible=k>.5;k1.set(e1.tip,k);k2.set(e2.tip,k);kn.set(en.tip,nk);
    la.text(step===3?'$\\pos{+2q}$':'$\\pos{+q}$').set(V(-X,-3.85),on);lb.text(step>=4?'$\\pos{+q}$':'$\\neg{-q}$').set(V(X,-3.85),on);lE.set(V(0,2.6),S(5))}}},

{title:'Superposition: add the fields as vectors',sec:'23.4 The electric field',steps:6,cam:[.1,.1],html:`
<p>To find the field at $P$ from a group of charges, find each one’s field alone, then add the vectors.</p>
<p data-s="1">Each charge makes its own field at $P$, as if the others were not there.</p>
<p data-s="5">Move the arrows tip to tail. The arrow from start to finish is the <b class="rc">total</b>.</p>
${eq(6,R`\vF_0=\vF_{01}+\vF_{02}+\dots+\vF_{0n}`)}${eq(6,R`\vE=\frac{\vF_0}{q_0}=\vE_1+\vE_2+\dots+\vE_n`)}
${eq(6,R`\vE=\frac{1}{4\pi\varepsilon_0}\sum_i\frac{q_i}{r_i^2}\,\hat r_i`,'box')}`,build(K){
  const P=V(-.3,-1.6),Q=[[3.5,-1.6,1.5],[2.5,.9,1.3],[-1.2,1.9,1.4],[-3.5,.5,1.2]].map(([x,y,L],i)=>{const c=K.charge(-1,.32).at(x,y),p=V(x,y);return{c,p,v:p.clone().sub(P).normalize().multiplyScalar(L),a:K.arrow(COL.E,.05),d:K.dash(),l:K.label(`$\\neg{q_${i+1}}$`,[20,-34]),e:K.label(`$\\vE_${i+1}$`,[0,0])}}),sum=K.arrow(COL.net,.08),pt=K.ball(0xffffff,.11);pt.position.copy(P);
  const x=K.arrow(COL.dim,.016).set(V(-4.2,-1.6),V(4.4,-1.6)),y=K.arrow(COL.dim,.016).set(V(-.3,-2.9),V(-.3,3.4)),lp=K.label('$P$',[-34,30]).set(P,1),ls=K.label(R`$\net{\vec E}$`,[-56,-20],36),lx=K.label('$x$',[-6,26],22).set(V(4.3,-1.6),.7),ly=K.label('$y$',[12,0],22).set(V(-.3,3.3),.7),note=K.label('<small style="color:#a9c9c8;font-size:19px">Sources are negative here, so each field points toward its charge</small>',[-290,0]);
  return(S,T)=>{const o=P.clone();let j=0;for(const q of Q){const k=S(j+1);q.c.show(k);q.l.set(q.p,k);q.d.set(P,q.p,k*(1-S(5)));const mv=smooth((T(5)-j*.55)/.7),s=P.clone().lerp(o,mv);s.z=.03*j;q.a.set(s,s.clone().add(q.v),k);q.e.set(q.a.tip.clone().lerp(s,.35),k);q.e.off=[[-4,30],[16,18],[-46,-6],[-14,-30]][j];o.add(q.v);j++}const k=smooth((T(5)-2.5)/.9);sum.set(P,o,k);ls.set(P.clone().lerp(o,.6),k);note.set(V(0,-3.7),S(1))}}},

{title:'Force on the charge at the origin',sec:'Worked problem',steps:6,cam:[.1,.1],html:`
<p class="q">$q=5.00\\u{nC}$ sits at the origin, $\\pos{q_2}=6.00\\u{nC}$ at $0.300\\u{m}$ on the x axis, $\\neg{q_1}=-3.00\\u{nC}$ at $0.100\\u{m}$ below. Find the force on $q$.</p>
${eq(2,R`\vE_1=\ke\frac{|q_1|}{r_1^2}(-\jh)=-(2.70\times10^3\u{N/C})\,\jh`)}
${eq(3,R`\vE_2=\ke\frac{|q_2|}{r_2^2}(-\ih)=-(5.99\times10^2\u{N/C})\,\ih`)}
${eq(4,R`\vE=-(5.99\times10^2)\,\ih-(2.70\times10^3)\,\jh\ \u{N/C}`,'box')}
${eq(5,R`\vF=q\vE=(5.00\times10^{-9})(-599\,\ih-2700\,\jh)`)}${eq(5,R`\vF=(-3.00\,\ih-13.5\,\jh)\u{\mu N}`,'ans')}
${eq(6,R`F=\sqrt{3.00^2+13.5^2}=13.8\u{\mu N}`)}${eq(6,R`\tan^{-1}\!\left(\tfrac{13.5}{3.00}\right)=77.5^\circ\ \text{below the }-x\text{ axis}`)}`,build(K){
  const O=V(-1.5,1.3),A=V(-1.5,-1.9),B=V(2.8,1.3),r=.34;K.arrow(COL.dim,.018).set(V(-3.6,1.3),V(4.2,1.3));K.arrow(COL.dim,.018).set(V(-1.5,-3.2),V(-1.5,3.6));const q=K.charge(1,r).at(O),a=K.charge(-1,r).at(A),b=K.charge(1,r).at(B),e1=K.arrow(COL.E),e2=K.arrow(COL.E),e=K.arrow(COL.net,.06),F=K.arrow(COL.F,.085),z=V(0,0,.3);
  const L=[['$\\pos{5.00\\u{nC}}$',O,[24,-44]],['$\\neg{-3.00\\u{nC}}$',A,[44,0]],['$\\pos{6.00\\u{nC}}$',B,[-44,-52]]].map(([t,p,o])=>[K.label(t,o,24),p]),d1=K.label('$0.300\\u{m}$',[-30,28],22),d2=K.label('$0.100\\u{m}$',[16,0],22),k1=K.label(R`$\vE_1$`,[18,0]),k2=K.label(R`$\vE_2$`,[-34,-32]),ke=K.label(R`$\net{\vec E}$`,[-50,0],30),kF=K.label(R`$\vF$`,[-58,6],34),note=K.label('<small style="color:#a9c9c8;font-size:19px">Distances not drawn to scale</small>',[-130,0]);
  const v1=V(0,-1.62),v2=V(-.36,0),v=v1.clone().add(v2);return(S,T)=>{[q,a,b].forEach(c=>c.show(S(0)));L.forEach(([l,p])=>l.set(p,S(0)));d1.set(V(.8,1.3),S(1));d2.set(V(-1.5,-.7),S(1)*(1-S(2)));note.set(V(0,-3.7),S(1));const p1=O.clone().add(V(0,-r)),p2=O.clone().add(V(-r));e1.set(p1,p1.clone().add(v1),S(2));e2.set(p2,p2.clone().add(v2),S(3));const k=S(4)*(1-S(5)),o=O.clone().add(z);e.set(o,o.clone().addScaledVector(v,1.25),k);F.set(o,o.clone().addScaledVector(v,1.45),S(5));k1.set(e1.tip,S(2));k2.set(e2.tip,S(3));ke.set(e.tip,k);kF.set(F.tip,S(5))}}},

{title:'Continuous charge distributions',sec:'23.5 Continuous charge distributions',steps:5,cam:[.5,.32],html:`
<p>Spread a total charge $Q$ evenly over a shape.</p>
<p data-s="1"><b>Volume charge density</b>, in $\\u{C/m^3}$</p>${eq(1,R`\rho=\frac{Q}{V}\qquad dq=\rho\,dV`,'box')}
<p data-s="2"><b>Surface charge density</b>, in $\\u{C/m^2}$</p>${eq(2,R`\sigma=\frac{Q}{A}\qquad dq=\sigma\,dA`,'box')}
<p data-s="3"><b>Linear charge density</b>, in $\\u{C/m}$</p>${eq(3,R`\lambda=\frac{Q}{\ell}\qquad dq=\lambda\,d\ell`,'box')}
<p data-s="4">Each small piece $\\Delta q$ acts like a point charge at $P$.</p>
${eq(5,R`\vE=\ke\lim_{\Delta q\to0}\sum_i\frac{\Delta q_i}{r_i^2}\hat r_i=\ke\int\frac{dq}{r^2}\,\hat r`,'ans')}`,build(K){
  const n=120,im=new THREE.InstancedMesh(ballGeo(),mat(COL.pos),n);im.frustumCulled=false;K.add(im);const vol=[],sh=[],ln=[];for(let i=0;i<n;i++){vol.push(V((i%4-1.5)*.62,((i>>2)%5-2)*.62,(Math.floor(i/20)-2.5)*.62));sh.push(V((i%12-5.5)*.5,0,(Math.floor(i/12)-4.5)*.5));ln.push(V((i/(n-1)-.5)*7,0,0))}
  const sk=(g)=>{const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:COL.pos,transparent:true,opacity:.16,roughness:.2,depthWrite:false}));return K.add(m)},shell=[sk(new THREE.BoxGeometry(2.7,3.3,3.9)),sk(new THREE.BoxGeometry(6.4,.24,5.4)),sk(new THREE.CylinderGeometry(.2,.2,7.4,24).rotateZ(Math.PI/2))];
  const c=V(0,1),pick3=[104,118,103],P=V(-.2,-2.3,.6),cu=pick3.map((j,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.42),mat(COL.net,{emissiveIntensity:.5}));K.add(m);const p=vol[j].clone().add(c);m.position.copy(p);return{m,p,d:K.dash(COL.net,.018),a:K.arrow(COL.E),l:K.label(`$\\Delta q_${i+1}$`,[16,-24])}}),pt=K.ball(0xffffff,.1);pt.position.copy(P);
  const lp=K.label('$P$',[-40,0]),lE=K.label(R`$\Delta\vE_i$`,[14,10]),big=K.label('',[-14,0],44),M4=new THREE.Matrix4(),p=V(),a=K.charge(1,.01).show(0);
  return(S,T,dt,t,step)=>{const s=S(2),l=S(3),b=S(4);for(let i=0;i<n;i++){p.copy(vol[i]).lerp(sh[i],s).lerp(ln[i],l).lerp(vol[i],b);p.add(V(0,b,0));const r=mix(.13,.085,l*(1-b))*S(0)*(1+.05*Math.sin(t*3+i));M4.makeScale(r,r,r).setPosition(p);im.setMatrixAt(i,M4)}im.instanceMatrix.needsUpdate=true;
    const o=[S(0)*(1-s)+b,s*(1-l),l*(1-b)];shell.forEach((m,i)=>{visible(m,o[i]);m.material.opacity=.16*clamp(o[i]);m.position.y=i?0:b});pt.visible=b>.5;lp.set(P,b);cu.forEach((e,i)=>{const k=smooth((T(4)-.6-i*.35)/.8)*(step>=4?1:0);e.m.visible=k>.01;e.m.scale.setScalar(Math.max(.01,k));e.d.set(e.p,P,k);const u=P.clone().sub(e.p),L=9/u.lengthSq();e.a.set(P,P.clone().addScaledVector(u.normalize(),L*1.2),k);e.l.set(e.p,k)});lE.set(cu[2].a.tip,cu[2].a.visible?1:0);
    big.text(step<=1?R`$\rho$`:step===2?R`$\sigma$`:R`$\lambda$`).set(V(0,step<=1?2.6:step===2?1.6:1),S(1)*(1-b))}}},

{title:'Field on the axis of a charged rod',sec:'Example 23.6',steps:5,cam:[.12,.14],html:`
<p class="q">A rod of length $\\ell$ has uniform positive charge per unit length $\\lambda$ and total charge $Q$. Find $\\vE$ at $P$, on the rod’s axis, a distance $a$ from one end.</p>
<div class="swap"><p data-s="2-2">A small piece $dx$ at distance $x$ pushes a little field $dE$ to the left.</p><p data-s="3">Add every piece from $x=a$ to $x=\\ell+a$. Nearby pieces add the most.</p></div>
${eq(2,R`dE=\ke\frac{dq}{x^2}=\ke\frac{\lambda\,dx}{x^2}`)}${eq(3,R`E=\int_a^{\ell+a}\!\ke\lambda\frac{dx}{x^2}`,'box')}
${eq(4,R`E=\ke\lambda\left[-\frac1x\right]_a^{\ell+a}=\ke\frac{Q}{\ell}\left(\frac1a-\frac1{\ell+a}\right)`)}
${eq(5,R`E=\frac{\ke Q}{a(\ell+a)}`,'ans')}`,build(K){
  const P=V(-2.5),a=1.2,l=4.8,x0=P.x+a,x1=x0+l,seg=(c,r,o)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,28).rotateZ(Math.PI/2),mat(c,o));K.add(m);m.span=(p,q)=>{m.visible=q-p>.005;m.position.x=(p+q)/2;m.scale.x=Math.max(.001,q-p)};return m};
  const rod=seg(COL.pos,.2,{roughness:.3}),done=seg(COL.E,.215,{emissiveIntensity:.55}),el=seg(COL.net,.27,{emissiveIntensity:.6});K.arrow(COL.dim,.018).set(V(-4.3),V(4.5));K.arrow(COL.dim,.018).set(V(P.x,-2),V(P.x,2.4));const pt=K.ball(0xffffff,.11);pt.position.copy(P);const E=K.arrow(COL.E,.085),dm=()=>[K.arrow(COL.dim,.02),K.arrow(COL.dim,.02)],D=[dm(),dm(),dm()],dr=(d,p,q,y,k)=>{const m=V((p+q)/2,y);d[0].set(m,V(p,y),k);d[1].set(m,V(q,y),k)};
  const lp=K.label('$P$',[10,34]),la=K.label('$a$',[-8,28]),ll=K.label(R`$\ell$`,[-6,28]),lx=K.label('$x$',[-8,-24]),ld=K.label('$\\net{dx}$',[-14,-44]),lE=K.label(R`$\vE$`,[-26,-38],34);
  return(S,T,dt,t,step)=>{rod.span(x0,x0+l*S(0));lp.set(P,S(0));dr(D[0],P.x,x0,-.7,S(1));dr(D[1],x0,x1,-.7,S(1));la.set(V(P.x+a/2,-.7),S(1));ll.set(V((x0+x1)/2,-.7),S(1));
    let x=a+l*.38,sum=0;if(step===3){const c=Math.min(1,(T(3)%6)/4.4);x=a+l*smooth(c);sum=1/a-1/x}else if(step>3)sum=1/a-1/(a+l);const full=1/a-1/(a+l),k2=S(2),px=P.x+x,on=step>=2&&step<4?k2:0;el.span(px-.09,px-.09+.18*on);done.span(x0,step===3?px:step>3?x1:x0);dr(D[2],P.x,px,.95,on);lx.set(V((P.x+px)/2,.95),on);ld.set(V(px,.2),on);
    const L=step===2?.32:1.55*sum/full;E.set(P,V(P.x-L),k2*(L>0?1:0));lE.text(step===2?'$\\ee{dE}$':R`$\vE$`).set(V(P.x-L/2-.1),k2)}}},

{title:'A charge moving in a uniform field',sec:'23.7 Motion in a uniform electric field',steps:4,cam:[.3,.18],html:`
<p data-s="1">Put a charge in the field and it feels a force:</p>${eq(1,R`\vE=\frac{\vF}{q}\ \Rightarrow\ \vF_e=q\vE`)}
<p data-s="1"><b class="pc">Positive</b> moves with $\\vE$, <b class="nc">negative</b> moves against it.</p>
${eq(2,R`\vF_e=q\vE=m\vec a\ \Rightarrow\ \vec a=\frac{\vF_e}{m}`,'box')}
<p data-s="3">Uniform field, so the force is constant and the <b>acceleration is constant</b>. In equal times the charge covers longer and longer distances.</p>
<div class="two" data-s="4"><b>Along the x axis</b><b>Along the y axis</b>${['x','y'].map(c=>`<div>${M(`$\\begin{aligned}&v_{${c}f}=v_{${c}i}+a_${c}t\\\\&${c}_f=${c}_i+v_{${c}i}t+\\tfrac12a_${c}t^2\\\\&v_{${c}f}^2=v_{${c}i}^2+2a_${c}\\Delta ${c}\\end{aligned}$`)}</div>`).join('')}</div>`,build(K){
  const H=3,pl=K.plates('x',H,5),pf=[];for(const z of[-.8,.8])for(let i=0;i<5;i++)pf.push(line(V(-H,(i-2)*1,z),V(H,(i-2)*1,z)));const f=K.field(pf,{op:.55,w:.014}),lE=K.label(R`$\vE$`,[-10,-30],34);
  const Q=[[1,1.05],[-1,-1.05]].map(([s,y])=>({s,y,c:K.charge(s,.3),F:K.arrow(COL.F),l:K.label(R`$\vF_e$`,[-16,-34]),g:Array.from({length:6},()=>K.ball(s>0?COL.pos:COL.neg,.2,.3))}));
  return(S,T,dt,t,step)=>{pl.show(S(0));f.show(S(0),t);lE.set(V(0,2.6),S(0));const D=2*H-.8,T0=2.6,c=step?(T(1)%(T0+1)):0,k=clamp(c/T0);for(const q of Q){const x=u=>q.s*(-H+.4+D*u*u);q.c.at(x(k),q.y).show(S(1));const p=q.c.position.clone().add(V(q.s*.3));q.F.set(p,p.clone().add(V(q.s*.9)),S(1)*(k<.86?1:0));q.l.set(q.F.tip,S(1)*(k<.86?1:0));q.g.forEach((b,i)=>{const u=i/6;b.position.set(x(u),q.y,0);b.visible=step>=3&&k>=u})}}}},

{title:'An accelerating positive charge',sec:'Example 23.9',steps:5,cam:[.25,.14],html:`
<p class="q">A positive charge $q$ of mass $m$ is released from rest at $A$, next to the positive plate, in a uniform field $\\vE$. Find its speed at $B$, a distance $d$ away.</p>
<p data-s="2"><b>(A) Constant acceleration</b></p>${eq(2,R`v_f^2=v_i^2+2a(x_f-x_i)=0+2ad`)}
${eq(3,R`v_f=\sqrt{2ad}=\sqrt{2\left(\frac{qE}{m}\right)d}=\net{\sqrt{\frac{2qEd}{m}}}`,'box')}
<p data-s="4"><b>(B) Work and energy</b></p>${eq(4,R`W=\Delta K:\quad F_e\,\Delta x=\tfrac12mv_f^2-0`)}
${eq(5,R`v_f=\sqrt{\frac{2F_e\Delta x}{m}}=\sqrt{\frac{2qEd}{m}}`,'ans')}<p data-s="5">Two methods, the same speed.</p>`,build(K){
  const H=2.7,pl=K.plates('x',H,5.4),pf=[];for(const z of[-.8,.8])for(let i=0;i<5;i++)pf.push(line(V(-H,(i-2)*1.1,z),V(H,(i-2)*1.1,z)));const f=K.field(pf,{op:.5,w:.014}),c=K.charge(1,.36),v=K.arrow(COL.v,.07),da=K.dash(),D=[K.arrow(COL.dim,.022),K.arrow(COL.dim,.022)],g=Array.from({length:6},()=>K.ball(COL.pos,.24,.28));
  const y=.55,xa=-H+.45,xb=H-.45,lE=K.label(R`$\vE$`,[-10,-26],34),lA=K.label('$A$',[-10,52]),lB=K.label('$B$',[-10,52]),lv=K.label('$\\vel{\\vec v}$',[-10,-36]),l0=K.label('$\\vel{v=0}$',[-30,-54]),ld=K.label('$d$',[-8,28]);
  return(S,T,dt,t,step)=>{pl.show(S(0));f.show(S(0),t);lE.set(V(0,2.75),S(0));const go=T(1),k=clamp((go%5)/2.8),x=mix(xa,xb,k*k),run=step>=1;c.at(run?x:xa,y).show(S(0));da.set(V(xa,y),V(xb,y),S(0));lA.set(V(xa,y),S(0));lB.set(V(xb,y),S(0));l0.set(V(xa+.15,y),S(0)*(run?0:1));const p=c.position.clone().add(V(.1,.5));v.set(p,p.clone().add(V(-1.5*k*0+1.5*k)),run?1:0);lv.set(v.tip,run&&k>.15?1:0);g.forEach((b,i)=>{const u=i/6;b.position.set(mix(xa,xb,u*u),y,0);b.visible=run&&k>u});const m=V(0,-3.05);D[0].set(m,V(-H,-3.05),S(0));D[1].set(m,V(H,-3.05),S(0));ld.set(m,S(0))}}},

{title:'An electron crossing a uniform field',sec:'Example 23.10',steps:5,cam:[.2,.14],html:`
<p class="q">An electron enters a uniform field with $v_i=3.00\\times10^6\\u{m/s}$ and $E=200\\u{N/C}$. The plates are $\\ell=0.100\\u{m}$ long.</p>
<p data-s="1">Its sideways speed stays the same, while the force $-e\\vE$ bends it <b>down</b>: a parabola.</p>
<p data-s="2"><b>(A) Acceleration</b></p>${eq(2,R`\textstyle\sum F_y=ma_y\ \Rightarrow\ a_y=-\frac{eE}{m_e}`)}
${eq(3,R`a_y=-\frac{(1.60\times10^{-19})(200)}{9.11\times10^{-31}}=\net{-3.51\times10^{13}\u{m/s^2}}`,'box')}
<p data-s="4"><b>(B) Time to leave the field</b></p>${eq(4,R`x_f=x_i+v_xt\ \Rightarrow\ t=\frac{\ell-0}{v_x}`)}
${eq(5,R`t=\frac{0.100\u{m}}{3.00\times10^6\u{m/s}}=3.33\times10^{-8}\u{s}`,'ans')}`,build(K){
  const l=5,X=-2.5,Y=.75,drop=.975,H=1.6,pl=K.plates('y',H,l),pf=[];for(const z of[-.7,.7])for(let i=0;i<7;i++)pf.push(line(V((i-3)*.7,-H,z),V((i-3)*.7,H,z)));const f=K.field(pf,{op:.5,w:.014}),yy=x=>x<X?Y:x<X+l?Y-drop*((x-X)/l)**2:Y-drop-2*drop/l*(x-X-l);
  const path=[];for(let x=-4.1;x<=3.21;x+=.1)path.push(V(x,yy(x),.02));const tr=K.field([path],{color:COL.neg,w:.028,gap:99}),e=K.charge(-1,.24),v=K.arrow(COL.v,.055),F=K.arrow(COL.F,.055),D=[K.arrow(COL.dim,.022),K.arrow(COL.dim,.022)];
  const lE=K.label(R`$\vE$`,[14,0],34),lv=K.label('$\\vel{\\vec v}$',[6,-18]),lF=K.label(R`$\vF$`,[12,10]),ll=K.label(R`$\ell$`,[-6,-26]);
  return(S,T,dt,t,step)=>{pl.show(S(0));f.show(S(0),t);lE.set(V(2.8,1),S(0));const k=step?clamp((T(1)%6.4)/4.6):0,x=mix(-4.1,3.2,k),y=yy(x),sl=x<X?0:x<X+l?-2*drop*(x-X)/(l*l):-2*drop/l;e.at(x,y,.05).show(S(0));tr.show(Math.max(.012,k)*(step?1:0),0);tr.cones.visible=false;const p=e.position;v.set(p,p.clone().add(V(1.15,1.15*sl)),S(0));lv.set(v.tip,S(0));const inn=step&&x>X&&x<X+l?1:0;F.set(p,p.clone().add(V(0,-.95)),inn);lF.set(F.tip,inn);const m=V(0,2.4);D[0].set(m,V(X,2.4),S(0));D[1].set(m,V(X+l,2.4),S(0));ll.set(m,S(0))}}}
];
