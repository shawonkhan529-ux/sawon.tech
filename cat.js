/* Plug the cat: one picture sheet (made in Blender, hair by hair) put together live on a canvas. Tail, body, paw and head are layers;
   the eyes are drawn under the face, so they can look anywhere. Eyes move first and fast, the head follows, as with a real cat. */
window.CAT=(M,url)=>{
const {W,H,fr,neck,floor,eyes,yaw,u,er}=M,[X0,Y0,VW,VH]=M.view,R=u*er,cv=document.createElement('canvas'),g=cv.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),calm=matchMedia('(prefers-reduced-motion:reduce)');
cv.setAttribute('aria-hidden','true');let im=null,k=1,css=120,raf=0,on=false,last=0,seen=true;
/* the iris, painted once */
const iris=document.createElement('canvas');{const n=160,c=n/2,q=iris.getContext('2d');iris.width=iris.height=n;const G=q.createRadialGradient(c,c,8,c,c,c);[[0,'#d9a93c'],[.36,'#cfa53b'],[.58,'#a9a13d'],[.80,'#7f8a35'],[.90,'#4b5421'],[.97,'#1d1f0f'],[1,'#12130b']].forEach(([a,b])=>G.addColorStop(a,b));q.fillStyle=G;q.arc(c,c,c,0,7);q.fill();q.globalCompositeOperation='source-atop';
 for(let i=0;i<230;i++){const a=i/230*6.2832+rnd(-.01,.01),r0=rnd(.30,.5)*c,r1=rnd(.62,.90)*c,b=rnd(-.03,.03);q.strokeStyle=i%3?`rgba(255,226,130,${rnd(.05,.26)})`:`rgba(58,50,10,${rnd(.08,.3)})`;q.lineWidth=rnd(.6,1.7);q.beginPath();q.moveTo(c+Math.cos(a)*r0,c+Math.sin(a)*r0);q.lineTo(c+Math.cos(a+b)*r1,c+Math.sin(a+b)*r1);q.stroke()}}
/* what it does right now */
const s={hy:0,hv:0,ey:0,ep:0,ty:0,tp:0,dil:.5,dt:.5,lid:'o',arm:'a0',tilt:0,tt:0,t:0,lift:0};let blinkAt=2,Q=[],lookAt=1.5,hold=0,mood='',wv=0,flick=0,mouse=null,mouseT=-9,to=null;
const put=(n,dx=0,dy=0)=>{const f=fr[n];if(f)g.drawImage(im,f[0],f[1],f[2],f[3],f[4]+dx,f[5]+dy,f[2],f[3])};
function eye(c,side,shift){const x=c[0]+shift,y=c[1],a=(s.hy+s.ey-side*2.2)*Math.PI/180,p=s.ep*Math.PI/180,nx=Math.sin(a)*Math.cos(p),nz=Math.sin(p),ny=Math.cos(a)*Math.cos(p),D=.58*R,r=.83*R,ix=x+nx*D,iy=y-nz*D,ro=Math.atan2(-nz,nx||1e-6);
 let G=g.createRadialGradient(x,y,R*.5,x,y,R*1.02);G.addColorStop(0,'#8d8566');G.addColorStop(1,'#3b2f22');g.fillStyle=G;g.beginPath();g.arc(x,y,R*1.02,0,7);g.fill();
 g.save();g.beginPath();g.arc(x,y,R*1.03,0,7);g.clip();g.translate(ix,iy);g.rotate(ro);g.scale(Math.max(.3,ny),1);g.rotate(-ro);g.drawImage(iris,-r,-r,2*r,2*r);
 const pw=r*(.13+.56*s.dil),ph=r*(.70+.03*s.dil);g.fillStyle='#070605';g.beginPath();g.ellipse(0,0,pw,ph,0,0,7);g.fill();g.restore();
 G=g.createLinearGradient(0,y-R*.72,0,y+R*.7);G.addColorStop(0,'rgba(12,7,3,.62)');G.addColorStop(.30,'rgba(12,7,3,.10)');G.addColorStop(.55,'rgba(12,7,3,0)');G.addColorStop(1,'rgba(255,240,190,.10)');g.fillStyle=G;g.beginPath();g.arc(x,y,R*1.02,0,7);g.fill();
 const hx=x-R*.30+nx*R*.10,hy=y-R*.30-nz*R*.08;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(hx,hy,R*.135,R*.17,-.25,0,7);g.fill();g.fillStyle='rgba(214,232,255,.38)';g.beginPath();g.ellipse(x+R*.30+nx*R*.08,y+R*.26,R*.15,R*.10,-.5,0,7);g.fill()}
function draw(){if(!im)return;const br=Math.sin(s.t*2.1),bs=1+.005*br,hb=-1.5*br;g.setTransform(k,0,0,k,-X0*k,(-Y0+s.lift)*k);g.clearRect(X0-9,Y0-s.lift-9,VW+18,VH+18);
 const tp=(Math.sin(s.t*(.9+flick*2.2))+.35*Math.sin(s.t*2.3+1))/1.35;put('t'+cl(Math.round((tp+1)/2*(M.tails-1)),0,M.tails-1));
 g.save();g.translate(floor[0],floor[1]);g.scale(1,bs);g.translate(-floor[0],-floor[1]);put('body');g.restore();
 let i=0;yaw.forEach((y,j)=>{if(Math.abs(y-s.hy)<Math.abs(yaw[i]-s.hy))i=j});const y=yaw[i],sh=(s.hy-y)*1.15;
 g.save();g.translate(neck[0],neck[1]+hb);g.rotate(s.tilt*Math.PI/180);g.translate(-neck[0],-neck[1]);eye(eyes[y][0],-1,sh);eye(eyes[y][1],1,sh);put('h'+y,sh);if(s.lid!=='o')put('h'+y+s.lid,sh);g.restore();put(s.arm,0,hb*.5)}
const blink=slow=>{if(!Q.length)Q=slow?[['h',.16],['s',.42],['h',.22],['o',0]]:[['h',.045],['s',.075],['h',.05],['o',0]]};
/* where to look, in degrees: 0,0 is into the visitor's eyes */
const aim=(x,y)=>{const b=cv.getBoundingClientRect();if(!b.width)return;const cx=b.left+b.width*(neck[0]-X0)/VW,cy=b.top+b.height*(eyes[0][0][1]-Y0)/VH,d=Math.max(260,innerWidth*.42);s.ty=cl(Math.atan2(x-cx,d)*57.3,-56,56);s.tp=cl(-Math.atan2(y-cy,d)*57.3,-24,22)};
function think(dt){s.t+=dt;const T=s.t;
 if(Q.length){s.lid=Q[0][0];Q[0][1]-=dt;if(Q[0][1]<=0)Q.shift();if(!Q.length)s.lid='o'}else if(T>blinkAt){blink(Math.random()<.22);blinkAt=T+rnd(2.2,6.5)}
 if(to){const b=to.getBoundingClientRect?.();if(b&&b.width)aim(b.left+b.width*.4,b.top+b.height*.5)}
 else if(hold>T){}else if(mouse&&T-mouseT<2.6)aim(mouse[0],mouse[1]);
 else if(mood==='think'){if(T>lookAt){s.ty=rnd(-34,-16);s.tp=rnd(9,17);lookAt=T+rnd(.7,1.3);s.tt=rnd(3,6)}}
 else if(T>lookAt){const r=Math.random();if(r<.55){s.ty=rnd(-3,3);s.tp=rnd(-2,2);s.tt=r<.12?rnd(-8,8):0;lookAt=T+rnd(1.6,3.6)}else{s.ty=rnd(-44,40);s.tp=rnd(-12,12);s.tt=0;lookAt=T+rnd(.8,2)}flick=Math.random()<.25?1:0}
 /* the head turns when the eyes would have to go too far; the eyes jump and then hold still on the target */
 const want=Math.abs(s.ty-s.hy)>9||Math.abs(s.hy)>24?cl(s.ty*.72,-30,30):s.hy;s.hv+=((want-s.hy)*70-s.hv*15)*dt;s.hy=cl(s.hy+s.hv*dt,-31,31);
 const ey=cl(s.ty-s.hy,-24,24),q=1-Math.exp(-dt*34);s.ey+=(ey-s.ey)*q;s.ep+=(cl(s.tp,-17,17)-s.ep)*q;s.tilt+=(s.tt-s.tilt)*(1-Math.exp(-dt*5));
 s.dt=mood==='think'?.62:mouse&&T-mouseT<2.6?.60:.44;s.dil+=(s.dt+.03*Math.sin(T*1.7)-s.dil)*(1-Math.exp(-dt*3));
 if(mood==='wave'||wv>0){const up=mood==='wave';wv=cl(wv+dt*(up?1:-1)*3.4,0,1);if(up)wv=Math.min(1,wv);s.arm=wv>=1?['w0','w1','w2','w3','w3','w2','w1','w0'][Math.floor((T*11)%8)]:'a'+Math.round(wv*4)}else s.arm='a0'}
function tick(n){raf=0;if(!on)return;const dt=Math.min(.05,(n-last)/1000);if(dt>=.028||s.arm[0]==='w'){last=n;think(dt);draw()}go()}
function go(){if(on&&!raf&&im&&seen&&!document.hidden&&!calm.matches)raf=requestAnimationFrame(tick)}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mouse=[e.clientX,e.clientY];mouseT=s.t},{passive:true});addEventListener('pointerdown',e=>{mouse=[e.clientX,e.clientY];mouseT=s.t},{passive:true});document.addEventListener('visibilitychange',()=>{last=performance.now();go()});
new IntersectionObserver(E=>{seen=E.at(-1).isIntersecting;last=performance.now();go()}).observe(cv);
const api={cv,s,ready:null,size(h){css=h;const d=Math.min(2.5,devicePixelRatio||1);k=Math.min(1.15,h*d/VH);cv.width=Math.round(VW*k);cv.height=Math.round(VH*k);cv.style.height=h+'px';cv.style.width=Math.round(h*VW/VH)+'px';k=cv.height/VH;draw()},
 load:()=>api.ready??=(async()=>{const i=new Image();i.src=url;await i.decode();im=i;draw()})(),
 play(){on=true;last=performance.now();if(calm.matches)draw();go()},stop(){on=false},mood(m){mood=m;if(m==='think')lookAt=0;if(m==='wave'){to=null;hold=s.t+1.6;s.ty=s.tp=0;s.tt=-6}else if(!m)s.tt=0},look(x){to=x||null;if(!x)lookAt=s.t+.9},glance(y,p,t=1){hold=s.t+t;s.ty=y;s.tp=p},blink,ratio:VW/VH};return api};
