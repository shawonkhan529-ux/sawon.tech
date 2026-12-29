/* Plug the cat: one picture sheet, made in Blender hair by hair. Every picture is the whole cat, so that head, shoulders and paws move as one body.
   Only the tail behind it and the eyes under its lids are layers of their own: the tail never stops, and the eyes can look anywhere. */
window.CAT=(M,url)=>{
const {fr,floor,eyes,u,er}=M,[X0,Y0,VW,VH]=M.view,R=u*er,cv=document.createElement('canvas'),g=cv.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),calm=matchMedia('(prefers-reduced-motion:reduce)'),BL=new Set(M.bl);
cv.setAttribute('aria-hidden','true');let im=null,k=1,raf=0,on=false,last=0,seen=true;const LA=document.createElement('canvas'),LB=document.createElement('canvas');
/* the iris, painted once */
const iris=document.createElement('canvas');{const n=160,c=n/2,q=iris.getContext('2d');iris.width=iris.height=n;const G=q.createRadialGradient(c,c,8,c,c,c);[[0,'#cf9f3c'],[.36,'#c39a3f'],[.58,'#a3983f'],[.78,'#7c8439'],[.88,'#4a5323'],[.95,'#1f2110'],[1,'#12130b']].forEach(([a,b])=>G.addColorStop(a,b));q.fillStyle=G;q.arc(c,c,c,0,7);q.fill();q.globalCompositeOperation='source-atop';
 for(let i=0;i<230;i++){const a=i/230*6.2832+rnd(-.01,.01),r0=rnd(.30,.5)*c,r1=rnd(.62,.90)*c,b=rnd(-.03,.03);q.strokeStyle=i%3?`rgba(255,226,140,${rnd(.04,.22)})`:`rgba(58,50,10,${rnd(.08,.3)})`;q.lineWidth=rnd(.6,1.7);q.beginPath();q.moveTo(c+Math.cos(a)*r0,c+Math.sin(a)*r0);q.lineTo(c+Math.cos(a+b)*r1,c+Math.sin(a+b)*r1);q.stroke()}}
/* what it does right now: f the picture, p the one before it, x how far the change is */
const s={f:'y0',p:'y0',x:1,hy:0,hv:0,ty:0,tp:0,gy:0,gp:0,dil:.5,lid:'o',t:0,flick:0};let blinkAt=2,Q=[],P=[],lookAt=1.5,hold=0,nextAt=4,mood='',mouse=null,mouseT=-9,to=null,did='',done=null;
const put=(q,n)=>{const f=fr[n];if(f)q.drawImage(im,f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[7])};
function eye(g,c,side){const x=c[0],y=c[1],a=(s.gy-side*2)*Math.PI/180,p=s.gp*Math.PI/180,nx=Math.sin(a)*Math.cos(p),nz=Math.sin(p),ny=Math.cos(a)*Math.cos(p),D=.56*R,r=.86*R,ix=x+nx*D,iy=y-nz*D,ro=Math.atan2(-nz,nx||1e-6);
 let G=g.createRadialGradient(x,y,R*.5,x,y,R*1.02);G.addColorStop(0,'#867d60');G.addColorStop(1,'#34291d');g.fillStyle=G;g.beginPath();g.arc(x,y,R*1.02,0,7);g.fill();
 g.save();g.beginPath();g.arc(x,y,R*1.03,0,7);g.clip();g.translate(ix,iy);g.rotate(ro);g.scale(Math.max(.3,ny),1);g.rotate(-ro);g.drawImage(iris,-r,-r,2*r,2*r);
 const pw=r*(.15+.56*s.dil),ph=r*(.66+.05*s.dil);g.fillStyle='#070605';g.beginPath();g.ellipse(0,0,pw,ph,0,0,7);g.fill();g.restore();
 /* the lid throws a soft shadow on the eye, and the light of the room lies on it */
 G=g.createLinearGradient(0,y-R*.70,0,y+R*.7);G.addColorStop(0,'rgba(14,8,4,.78)');G.addColorStop(.26,'rgba(14,8,4,.26)');G.addColorStop(.52,'rgba(14,8,4,0)');G.addColorStop(1,'rgba(255,236,190,.13)');g.fillStyle=G;g.beginPath();g.arc(x,y,R*1.02,0,7);g.fill();
 const hx=x-R*.27+nx*R*.10,hy=y-R*.27-nz*R*.08;g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.ellipse(hx,hy,R*.115,R*.145,-.25,0,7);g.fill();g.fillStyle='rgba(214,232,255,.26)';g.beginPath();g.ellipse(x+R*.28+nx*R*.08,y+R*.26,R*.17,R*.10,-.5,0,7);g.fill()}
function whole(L,n){const q=L.getContext('2d');if(L.width!==cv.width||L.height!==cv.height){L.width=cv.width;L.height=cv.height}q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,L.width,L.height);q.setTransform(k,0,0,k,-X0*k,-Y0*k);q.imageSmoothingQuality='high';eye(q,eyes[n][0],-1);eye(q,eyes[n][1],1);put(q,n);if(s.lid!=='o'&&BL.has(n))put(q,n+s.lid);return L}
function draw(){if(!im)return;const br=Math.sin(s.t*2.1),w=cv.width,h=cv.height,fy=(floor[1]-Y0)*k;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.imageSmoothingQuality='high';
 const tp=(Math.sin(s.t*(.9+s.flick*2.2))+.35*Math.sin(s.t*2.3+1))/1.35;g.setTransform(k,0,0,k,-X0*k,-Y0*k);put(g,'t'+cl(Math.round((tp+1)/2*(M.tails-1)),0,M.tails-1));
 /* it breathes from the floor up; two neighbouring pictures melt into each other */
 g.setTransform(1,0,0,1+.0065*br,0,-fy*.0065*br);const x=s.x;if(x<1)g.drawImage(whole(LA,s.p),0,0);if(x>0){g.globalAlpha=x;g.drawImage(whole(LB,s.f),0,0);g.globalAlpha=1}}
const blink=slow=>{if(!Q.length)Q=slow?[['h',.15],['s',.42],['h',.20],['o',0]]:[['h',.045],['s',.075],['h',.05],['o',0]]};
/* the gestures: picture after picture, and how long each */
const up=[['a1',.07],['a2',.06],['a3',.06],['a4',.06],['a5',.07]],back=[['a5',.06],['a4',.06],['a3',.06],['a2',.07],['a1',.08]],W=['w1','w2','w3','w2','w1','w0'].map(n=>[n,.085]),
DO={wave:()=>[...up,...W,...W,['w1',.12],...back],lick:()=>[['d1',.14],['g1',.16],...Array.from({length:7},(_,i)=>[i%2?'g3':'g2',.21]),['g1',.16],['d1',.14]],down:()=>[['d1',.12],['d2',rnd(.9,1.6)],['d1',.12]],up:()=>[['u1',.12],['u2',rnd(.9,1.6)],['u1',.12]],left:()=>[['l1',.11],['l2',rnd(1.1,1.9)],['l1',.11]],right:()=>[['r1',.11],['r2',rnd(1.1,1.9)],['r1',.11]]};
const show=n=>{if(n===s.f||!eyes[n])return;s.p=s.f;s.f=n;s.x=0};
function act(n){if(!DO[n])return Promise.resolve();P=DO[n]();did=n;if(n==='wave'||n==='left'||n==='right'){to=null;hold=s.t+P.reduce((a,p)=>a+p[1],0);s.ty=s.tp=0}if(n==='down'){hold=s.t+2;s.ty=6;s.tp=-22}if(n==='up'){hold=s.t+2;s.ty=8;s.tp=20}return new Promise(r=>{done?.();done=r})}
/* where to look, in degrees: 0,0 is into the visitor's eyes */
const aim=(x,y)=>{const b=cv.getBoundingClientRect();if(!b.width)return;const cx=b.left+b.width*(floor[0]-X0)/VW,cy=b.top+b.height*(eyes.y0[0][1]-Y0)/VH,d=Math.max(260,innerWidth*.42);s.ty=cl(Math.atan2(x-cx,d)*57.3,-56,56);s.tp=cl(-Math.atan2(y-cy,d)*57.3,-24,22)};
function think(dt){s.t+=dt;const T=s.t;
 if(Q.length){s.lid=Q[0][0];Q[0][1]-=dt;if(Q[0][1]<=0)Q.shift();if(!Q.length)s.lid='o'}else if(T>blinkAt){blink(Math.random()<.25);blinkAt=T+rnd(2.2,6)}
 if(to){const b=to.getBoundingClientRect?.();if(b&&b.width)aim(b.left+b.width*.4,b.top+b.height*.5)}
 else if(hold>T){}else if(mouse&&T-mouseT<2.6)aim(mouse[0],mouse[1]);
 else if(mood==='think'){if(T>lookAt){s.ty=rnd(-34,-16);s.tp=rnd(9,17);lookAt=T+rnd(.7,1.3)}}
 else if(T>lookAt){const r=Math.random();if(r<.55){s.ty=rnd(-3,3);s.tp=rnd(-2,2);lookAt=T+rnd(1.6,3.6)}else{s.ty=rnd(-44,40);s.tp=rnd(-12,12);lookAt=T+rnd(.8,2)}s.flick=Math.random()<.25?1:0}
 /* the head turns when the eyes would have to go too far; the eyes go first and then rest on what they found */
 const want=Math.abs(s.ty-s.hy)>9||Math.abs(s.hy)>24?cl(s.ty*.72,-30,30):s.hy;s.hv+=((want-s.hy)*60-s.hv*14)*dt;s.hy=cl(s.hy+s.hv*dt,-31,31);
 const hy=P.length?0:s.hy,q=1-Math.exp(-dt*22);s.gy+=(cl(s.ty,hy-24,hy+24)-s.gy)*q;s.gp+=(cl(s.tp,-19,18)-s.gp)*q;
 s.dil+=((to?.62:mood==='think'?.62:mouse&&T-mouseT<2.6?.60:.46)+.03*Math.sin(T*1.7)-s.dil)*(1-Math.exp(-dt*3));
 /* a gesture goes first; without one the picture follows the head */
 s.x=Math.min(1,s.x+dt/.06);
 if(P.length){show(P[0][0]);P[0][1]-=dt;if(P[0][1]<=0)P.shift();if(!P.length){done?.();done=null;s.hy=s.hv=0;nextAt=T+rnd(4,8)}}
 else{if(s.x>=.8)show('y'+cl(Math.round(s.hy/6)*6,-30,30));if(T>nextAt&&!mood&&!to&&!(mouse&&T-mouseT<2.6)&&Math.abs(s.hy)<7){const L=['left','right','lick','down','up','left','right','lick'].filter(n=>n!==did);act(L[Math.floor(Math.random()*L.length)])}}}
function tick(n){raf=0;if(!on)return;const dt=Math.min(.05,(n-last)/1000);if(dt>=.022||s.x<1){last=n;think(dt);draw()}go()}
function go(){if(on&&!raf&&im&&seen&&!document.hidden&&!calm.matches)raf=requestAnimationFrame(tick)}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mouse=[e.clientX,e.clientY];mouseT=s.t},{passive:true});addEventListener('pointerdown',e=>{mouse=[e.clientX,e.clientY];mouseT=s.t},{passive:true});document.addEventListener('visibilitychange',()=>{last=performance.now();go()});
addEventListener('bird',e=>{to=e.detail||null;if(!e.detail)lookAt=s.t+.9});
new IntersectionObserver(E=>{seen=E.at(-1).isIntersecting;last=performance.now();go()}).observe(cv);
const api={cv,s,ready:null,size(h){const d=Math.min(2.5,devicePixelRatio||1);cv.height=Math.round(h*d);k=cv.height/VH;cv.width=Math.round(VW*k);cv.style.height=h+'px';cv.style.width=Math.round(h*VW/VH)+'px';draw()},
 load:()=>api.ready??=(async()=>{const i=new Image();i.src=url;await i.decode();im=i;draw()})(),
 play(){on=true;last=performance.now();if(calm.matches)draw();go()},stop(){on=false},mood(m){mood=m==='wave'?'':m;if(m==='think'){lookAt=0;P=[];done?.();done=null}if(m==='wave'&&!P.length)act('wave')},look(x){to=x||null;if(!x)lookAt=s.t+.9},glance(y,p,t=1){hold=s.t+t;s.ty=y;s.tp=p},blink,act,step:think,draw,ratio:VW/VH};return api};
