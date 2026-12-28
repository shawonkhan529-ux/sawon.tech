/* One 3D stage beside the article. Plain WebGL2, no library. The scene follows the paragraph being read. */
const Stage=(()=>{
const {PI,cos,sin,tan,min,max,abs,hypot,exp}=Math,rad=d=>d*PI/180,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>x*x*(3-2*x);
/* 4x4 matrices, column by column */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const move=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),size=(x,y,z)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]);
const turnX=a=>new Float32Array([1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1]),turnZ=a=>new Float32Array([cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1]);
const lens=(f,as,n,q)=>{const t=1/tan(rad(f)/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(q+n)/(n-q),-1,0,0,2*q*n/(n-q),0])};
const all=(...m)=>m.reduce(mul);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* a mesh is a list of numbers: place 3, normal 3, colour 3, skin 1, length 1, angle 1, direction 3 */
const V=15,cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
const mesh=()=>({v:[],i:[]});
/* a tube along points; the frame is carried along, so it never twists. rads and cols may change on the way (plugs, lenses) */
function tube(m,P,r,col,skin,o={}){
 const n=P.length,sd=o.sides||18,b0=m.v.length/V,len=[0];let N=null;
 for(let i=1;i<n;i++)len.push(len[i-1]+hypot(...[0,1,2].map(k=>P[i][k]-P[i-1][k])));
 for(let i=0;i<n;i++){
  const a=o.rads?P[0]:P[max(0,i-1)],b=o.rads?P[n-1]:P[min(n-1,i+1)],t=unit([0,1,2].map(k=>b[k]-a[k]));
  if(!N)N=o.up||(abs(t[2])<.9?[0,0,1]:[1,0,0]);const d=N[0]*t[0]+N[1]*t[1]+N[2]*t[2];N=unit(N.map((x,k)=>x-d*t[k]));
  const B=cross(t,N),rr=o.rads?o.rads[i]:r,c=o.cols?o.cols[i]:col,f=o.flat||1,face=o.face?o.face[i]:0,sk=o.skins?o.skins[i]:skin;
  for(let j=0;j<=sd;j++){const w=j/sd*2*PI,x=cos(w),y=sin(w),q=[0,1,2].map(k=>N[k]*x*f+B[k]*y),g=face?t.map(k=>k*face):unit([0,1,2].map(k=>N[k]*x+B[k]*y*f));
   m.v.push(P[i][0]+q[0]*rr,P[i][1]+q[1]*rr,P[i][2]+q[2]*rr,...g,...c,sk,len[i],j/sd,...t)}}
 for(let i=0;i<n-1;i++)for(let j=0;j<sd;j++){const a=b0+i*(sd+1)+j,b=a+sd+1;m.i.push(a,b,a+1,a+1,b,b+1)}
}
/* a turned part: [length, radius, colour, skin, end radius]; every step gets its own flat shoulder */
function turned(m,at,parts,o={}){const P=[],rads=[],cols=[],skins=[],face=[];let x=0,pr=0;const put=(r,c,s,f)=>{P.push(at(x));rads.push(r);cols.push(c);skins.push(s);face.push(f)};
 parts.forEach(([l,r,c,s,e])=>{const f=r>pr?-1:1;put(pr,c,s,f);put(r,c,s,f);put(r,c,s,0);x+=l;put(e??r,c,s,0);pr=e??r});const q=parts[parts.length-1];put(pr,q[2],q[3],1);put(0,q[2],q[3],1);
 tube(m,P,0,0,0,{...o,rads,cols,skins,face})}
function box(m,x,y,z,w,h,d,c,skin){[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(n=>{const u=n[0]?[0,1,0]:[1,0,0],v=cross(n,u),b=m.v.length/V;
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q])=>{const k=[0,1,2].map(e=>n[e]+u[e]*p+v[e]*q);m.v.push(x+k[0]*w/2,y+k[1]*h/2,z+k[2]*d/2,...n,...c,skin,0,0,...u)});m.i.push(b,b+1,b+2,b,b+2,b+3)})}
/* smooth line through points */
function smooth(K,n=10){const P=[];for(let j=0;j<K.length-1;j++){const a=K[j-1]||K[j],b=K[j],d=K[j+1],e=K[j+2]||d;for(let h=0;h<n;h++){const t=h/n,q=t*t,c=q*t;P.push([0,1,2].map(x=>.5*(2*b[x]+(d[x]-a[x])*t+(2*a[x]-5*b[x]+4*d[x]-e[x])*q+(3*b[x]-a[x]-3*d[x]+e[x])*c)))}}P.push(K[K.length-1]);return P}

function start(root,make){
 const cv=root.querySelector('canvas'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL2');
 const shader=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const program=(vs,fs,more=[])=>{const p=gl.createProgram(),u={};gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));
  ['p','n','c','k','t',...more].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const at=n=>u[n]??(u[n]=gl.getUniformLocation(p,n));
  return{use(o={}){gl.useProgram(p);for(const n in o){const v=o[n],l=at(n);if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);else gl['uniform'+v.length+'f'](l,...v)}return this},int(n,v){gl.uniform1i(at(n),v);return this}}};
 const load=m=>{const a=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW);
  [3,3,3,3,3].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,V*4,o*4);return o+n},0);gl.bindVertexArray(null);
  return{bind(){gl.bindVertexArray(a)},
  /* new places for the same corners */
  set(v){gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW)},draw(times){gl.bindVertexArray(a);times?gl.drawElementsInstanced(gl.TRIANGLES,m.i.length,gl.UNSIGNED_SHORT,0,times):gl.drawElements(gl.TRIANGLES,m.i.length,gl.UNSIGNED_SHORT,0)}}};
 const texture=(w,h,data=null,mips=true)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mips?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mips&&data)gl.generateMipmap(gl.TEXTURE_2D);return t};
 const target=(w,h)=>{const t=texture(w,h),f=gl.createFramebuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,f,w,h}};
 const bind=(t,n=0)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
 const kit={gl,program,load,texture,target,bind,calm,root,wake:()=>wake()};
 const scene=make(kit),pick=n=>{const g={};for(const k in scene.base)g[k]=scene.steps[n][k]??scene.base[k];return g},now=pick(scene.first),st={W:0,H:0,step:'',t0:0,drag:[0,0],hover:[0,0]};
 let goal={...now},running=0,last=0,seen=true;
 function resize(){const r=min(devicePixelRatio||1,cv.clientWidth<700?1.75:2),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;st.W=w;st.H=h;if(cv.width!==(w*r|0)||cv.height!==(h*r|0)){cv.width=w*r|0;cv.height=h*r|0}}
 /* the eye looks at a point; tilt 0 is straight from above */
 function eye(s){const as=st.W/st.H,fit=1.1*max(1,1/as),k=[0,1].map(i=>st.drag[i]+st.hover[i]),t=clamp(s.tilt+k[1],0,86);
  return all(move(0,(s.up||0)*(st.W<700?2.1:1),0),lens(30,as,.3,40),move(0,0,-s.dist*fit),turnX(-rad(t)),turnZ(rad(s.yaw+k[0])),move(-s.tx,-s.ty,-s.tz))}
 function go(name){if(name===st.step||!scene.steps[name])return;const was=st.step;st.step=name;st.t0=performance.now();st.drag=[0,0];goal=pick(name);
  if(scene.steps[name].jump&&!calm)Object.assign(now,goal,scene.steps[name].jump);
  scene.enter&&scene.enter(name,was,now);root.dataset.step=name;wake()}
 function frame(t){running=0;if(!seen||document.hidden)return;const dt=min(.05,(t-last)/1000||.016);last=t;resize();
  const s=scene.steps[st.step],time=(t-st.t0)/1000,g=s&&s.play?{...goal,...s.play(calm?s.still||0:time)}:goal;let far=0;
  for(const k in g){const d=g[k]-now[k];if(calm||abs(d)<1e-4)now[k]=g[k];else if(scene.rate&&scene.rate[k]){now[k]+=max(-scene.rate[k]*dt,min(scene.rate[k]*dt,d));far=1}else{now[k]+=d*(1-exp(-dt*(scene.speed[k]||4)));far=max(far,abs(d)/(k==='tilt'||k==='yaw'?40:1))}}
  for(let i=0;i<2;i++){const d=(st.aim||[0,0])[i]-st.hover[i];st.hover[i]+=d*(calm?1:1-exp(-dt*3));far=max(far,abs(d)/40)}
  const busy=scene.draw(now,eye(now),st,t,calm?(s&&s.still)??99:time);if(!calm&&(far>.002||busy||(s&&(s.play||s.run===1||time<(s.run||0))))||busy===2)wake()}
 function wake(){if(!running&&seen){running=1;requestAnimationFrame(frame)}}
 /* which paragraph is being read */
 const marks=[...document.querySelectorAll('[data-s]')];
 function read(){const r=root.getBoundingClientRect(),side=r.width<innerWidth*.7,top=side?r.top:min(r.bottom,innerHeight*.6),line=top+(innerHeight-top)*(side?.52:.42);let name=scene.first,on=null;
  for(const m of marks){if(m.getBoundingClientRect().top<=line){name=m.dataset.s;on=m}else break}
  marks.forEach(m=>m.classList.toggle('now',m===on));go(name)}
 let q=0;const later=()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;read()})}};
 addEventListener('scroll',later,{passive:true});kit.again=()=>{scene.words&&scene.words(1);wake()};addEventListener('resize',()=>{later();wake()});
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',()=>wake());
 /* turn it by hand: drag with a finger or the mouse; a mouse alone leans it a little */
 let from=null;cv.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY,...st.drag];cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(from){st.drag=[from[2]+(e.clientX-from[0])*.35,clamp(from[3]-(e.clientY-from[1])*(e.pointerType==='mouse'?.25:0),-60,40)];wake()}});
 ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>from=null));
 if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',e=>{st.aim=[(e.clientX/innerWidth-.5)*12,(e.clientY/innerHeight-.5)*-7];wake()},{passive:true});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('live')});
 resize();read();root.classList.add('live');wake();
 return{go,now,st,scene,eye,gl,wake};
}
return{start,mesh,tube,turned,box,smooth,rgb,mul,move,size,turnX,turnZ,clamp,ease,rad};
})();

/* The building kit for the scenes: rounded panels with real text on them, cables, lit parts, soft shadows. */
const Kit=(()=>{
const {mesh,tube,turned,smooth,rgb,mul,move,size,turnX,turnZ,clamp,ease}=Stage,PI=Math.PI;
const C={ink:'#141216',ink2:'#211e25',line:'#4a4650',mute:'#8f8a97',soft:'#f1f0f4',rule:'#dcd9e1',white:'#ffffff',coral:'#ff5b3e',sun:'#ffc83d',leaf:'#38d39f',sky:'#5aa9ff',rose:'#ff8fc7',grey:'#b9b5c0',dark:'#2c2832'},col=x=>typeof x==='string'?rgb(C[x]||x):x;
const turnY=a=>new Float32Array([Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1]),D2R=PI/180;
/* flat on the table, or standing and facing the reader; turns in degrees */
const lay=(x,y,z,o={})=>[move(x,y,z),turnZ((o.rz||0)*D2R),turnX((o.rx||0)*D2R),turnY((o.ry||0)*D2R),size(o.s||1,o.s||1,o.s||1)].reduce(mul),stand=(x,y,z,o={})=>lay(x,y,z,{...o,rx:90+(o.rx||0)});
/* a slab with round corners and a soft edge; its front carries a picture. Skin 10 is the front */
function slab(w,h,d,r,n=5){const m=mesh(),e=Math.min(.018,d/2.2,r||.018),P=[];r=Math.min(Math.max(r,.001),w/2,h/2);
 [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]].forEach(([x,y,a])=>{for(let i=0;i<=n;i++){const t=(a+i/n*90)*D2R,c=Math.cos(t),s=Math.sin(t);P.push([x*(w/2-r)+c*r,y*(h/2-r)+s*r,c,s])}});
 const N=P.length,ring=(z,k,nz,skin)=>P.forEach(p=>{const x=p[0]-p[2]*k,y=p[1]-p[3]*k,q=nz===0?[p[2],p[3],0]:nz===1?[0,0,1]:nz===-1?[0,0,-1]:[p[2]*.7,p[3]*.7,.7];m.v.push(x,y,z,...q,1,1,1,skin,x/w+.5,.5-y/h,1,0,0)});
 const join=(a,b)=>{for(let i=0;i<N;i++){const j=(i+1)%N;m.i.push(a+i,a+j,b+j,a+i,b+j,b+i)}},cap=(a,f)=>{for(let i=1;i<N-1;i++)f>0?m.i.push(a,a+i,a+i+1):m.i.push(a,a+i+1,a+i)};
 ring(-d/2,0,0,2);ring(d/2-e,0,0,2);join(0,N);ring(d/2-e,0,.7,2);ring(d/2,e,.7,2);join(2*N,3*N);ring(d/2,e,1,10);cap(4*N,1);ring(-d/2,0,-1,2);cap(5*N,-1);return m}

const VERT=`precision highp float;in vec3 p,n,c,k,t;in vec3 i0,i1,i2;uniform mat4 eye,at,sun;uniform float many;uniform vec3 beat;out vec3 vn,vc,vk,vt,vp;out vec4 vs;out float vg;
void main(){vec3 q=p;vc=c;if(many>.5){q=p*i1+i0;vc=c*i2;}float g=0.;if(beat.y>0.){float d=(k.y-beat.x)/beat.y;g=exp(-d*d)*step(k.x,.5)*beat.z;q+=n*g*.03;}
vec4 w=at*vec4(q,1.);mat3 R=mat3(at);vn=normalize(R*(many>.5?n/max(i1,vec3(1e-4)):n));vt=normalize(R*t+vec3(1e-5));vk=k;vp=w.xyz;vg=g;vs=sun*vec4(w.xyz+vn*.012,1.);gl_Position=eye*w;}`;
const FRAG=`precision highp float;precision highp sampler2DShadow;in vec3 vn,vc,vk,vt,vp;in vec4 vs;in float vg;uniform vec3 from,tint,lit,rim;uniform float tex,alpha,glow,many;uniform sampler2D pic;uniform sampler2DShadow dark;out vec4 o;
float shade(){vec3 s=vs.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99)return 1.;float a=0.;for(int i=0;i<12;i++){float f=float(i)*2.4,r=sqrt(float(i)+.5)/3.46*.0062;a+=texture(dark,vec3(s.xy+vec2(cos(f),sin(f))*r,s.z-.0022));}return a/12.;}
void main(){vec3 n=normalize(vn),c=vc*tint,E=normalize(from);float id=floor(vk.x+.5),gloss=.28,sharp=26.;vec3 T=normalize(vt),B=normalize(cross(T,n));
if(id>11.5){float r=length(vp.xy-lit.xy)/lit.z,s=mix(.45,1.,shade());vec3 q=mix(vec3(.155,.142,.172)*s,vec3(.078,.071,.086),smoothstep(.15,1.,r));o=vec4(q,1.);return;}
if(tex>.5&&id<9.5)c=vc*rim;vec3 K=normalize(vec3(-.42,-.52,.76)),F=normalize(vec3(.8,-.2,.35));
if(id>9.5&&tex>.5){vec3 q=texture(pic,vk.yz).rgb*tint;float d=max(dot(n,K),0.),s=shade();q*=mix(.7,1.,smoothstep(0.,.55,d)*mix(.55,1.,s)+.15);float h=pow(max(dot(n,normalize(K+E)),0.),60.)*.10*s;o=vec4(q+h+tint*glow*.25,alpha);return;}
if(id>10.5){float w=length(vec2(fwidth(vp.x),fwidth(vp.y))),q=length(fract(vp.xy/.04)-.5)*.04;c=mix(c,vec3(.74,.73,.77),(1.-smoothstep(.0026,.0026+w,q))*clamp(1.4-w/.012,0.,1.));gloss=.05;}
else if(id<.5){float m=mod(vk.y,.62),x=(m-.05)/.036,on=step(0.,x)*step(x,7.)*step(.42,fract(x))*step(abs(vk.z-.28),.035)*step(vk.x,.2);c=mix(c,vec3(1.,.95,.92),on*.7);gloss=.5;sharp=36.;}
else if(id<1.5){float f=vk.y*150.;n=normalize(n+T*sin(f)*.45);c*=.86+.2*cos(f);gloss=.35;}
else if(id<2.5){gloss=.26;}
else if(id<3.5){gloss=1.;sharp=40.;c*=.62+.55*(.5+.5*sin(n.z*6.+n.x*4.));}
else if(id<4.5){float f=step(.5,fract(vk.z*36.));n=normalize(n+B*(f-.5)*.9);c*=.75+.5*f;gloss=.12;}
float d=dot(n,K),s=shade(),l=mix(.36,1.02,smoothstep(-.4,.9,d)*mix(.35,1.,s))+.17*max(dot(n,F),0.);
float h=pow(max(dot(n,normalize(K+E)),0.),sharp)*gloss*s,r=pow(1.-max(dot(n,E),0.),3.)*.13;
vec3 q=c*l+h+r*vec3(.75,.8,1.);q=mix(q,vec3(1.),vg*.75);q=mix(q,c*1.05,glow);o=vec4(q,alpha);}`;
const DEEP=`precision highp float;in vec3 p,n,k;in vec3 i0,i1;uniform mat4 eye,at;uniform float many;void main(){vec3 q=many>.5?p*i1+i0:p;gl_Position=eye*at*vec4(q,1.);}`,NONE=`precision highp float;out vec4 o;void main(){o=vec4(1.);}`;

/* ---- a small painter for the panels: 100 steps are one unit of the scene ---- */
const FONT={i:'Instrument,sans-serif',b:'Bricolage,Instrument,sans-serif',m:'ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace'};
function painter(x,w,h){const g={x,w,h,
 bg(c){x.fillStyle=C[c]||c;x.fillRect(0,0,w,h);return g},
 r(a,b,c,d,r,f,s,k=1){x.beginPath();x.roundRect(a,b,c,d,r);if(f){x.fillStyle=C[f]||f;x.fill()}if(s){x.lineWidth=k;x.strokeStyle=C[s]||s;x.stroke()}return g},
 t(s,a,b,z,c='ink',o={}){x.font=`${o.w||(o.f==='b'?700:o.f==='m'?500:600)} ${z}px ${FONT[o.f||'i']}`;x.textAlign=o.al||'left';x.textBaseline='alphabetic';x.fillStyle=C[c]||c;x.fillText(s,a,b,o.max);return g},
 /* text in a box: breaks into lines, gives back where it ended */
 wrap(s,a,b,z,c,W,o={}){x.font=`${o.w||600} ${z}px ${FONT[o.f||'i']}`;let l='',y=b;for(const q of s.split(' ')){const n=l?l+' '+q:q;if(l&&x.measureText(n).width>W){g.t(l,a,y,z,c,o);l=q;y+=z*(o.lh||1.25)}else l=n}g.t(l,a,y,z,c,o);return y},
 /* code: a list of lines, each a list of [text, colour] or a plain text */
 code(L,a,b,z,lh=1.5){L.forEach((l,i)=>{let q=a;(typeof l==='string'?[[l,'#f3f1f6']]:l).forEach(([s,c])=>{g.t(s,q,b+i*z*lh,z,c||'#f3f1f6',{f:'m'});q+=x.measureText(s).width})});return g},
 line(a,b,c,d,s,k=1,dash){x.beginPath();x.setLineDash(dash||[]);x.moveTo(a,b);x.lineTo(c,d);x.strokeStyle=C[s]||s;x.lineWidth=k;x.stroke();x.setLineDash([]);return g},
 path(d,a,b,k,s,lw=1.6,fill){x.save();x.translate(a,b);x.scale(k,k);const p=new Path2D(d);if(fill){x.fillStyle=C[fill]||fill;x.fill(p)}if(s){x.lineWidth=lw/k*1;x.lineCap=x.lineJoin='round';x.strokeStyle=C[s]||s;x.stroke(p)}x.restore();return g},
 dot(a,b,r,f){x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=C[f]||f;x.fill();return g},
 pill(s,a,b,z,f,c='ink',o={}){x.font=`${o.w||600} ${z}px ${FONT[o.f||'i']}`;const W=x.measureText(s).width+z*1.3,H=z*1.75,l=o.al==='center'?a-W/2:o.al==='right'?a-W:a;g.r(l,b,W,H,o.r??H/2,f);g.t(s,l+z*.65,b+z*1.24,z,c,o.f?{f:o.f,w:o.w}:{w:o.w});return W},
 wide(s,z,o={}){x.font=`${o.w||600} ${z}px ${FONT[o.f||'i']}`;return x.measureText(s).width}};return g}
const TICK='M-6 0L-2 4L6-5',CROSS='M-5-5L5 5M5-5L-5 5';

function scene(def){
 const root=document.getElementById('stage');if(!root||!self.WebGL2RenderingContext)return root&&document.documentElement.classList.remove('s3');
 try{const it=Stage.start(root,kit=>build(root,kit,def));Kit.live=it}catch(e){console.warn(e.stack||e);document.documentElement.classList.remove('s3')}}

function build(root,kit,def){
 const {gl,program,load,bind,calm}=kit,$=s=>root.querySelector(s),say=$('.say'),nums=$('.nums'),note=$('.note');
 const main=program(VERT,FRAG,['i0','i1','i2']),deep=program(DEEP,NONE,['i0','i1','i2']),SH=1024;
 const dark=gl.createTexture(),df=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,dark);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SH,SH,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));
 gl.bindFramebuffer(gl.FRAMEBUFFER,df);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dark,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const blank=kit.texture(1,1,new Uint8Array([255,255,255,255]),false),aniso=gl.getExtension&&gl.getExtension('EXT_texture_filter_anisotropic');
 /* the lamp looks from the reader's upper left */
 const L=[-.42,-.52,.76].map(v=>v/Math.hypot(.42,.52,.76)),X=[-L[1],L[0],0].map(v=>v/Math.hypot(L[0],L[1])),Y=[L[1]*X[2]-L[2]*X[1],L[2]*X[0]-L[0]*X[2],L[0]*X[1]-L[1]*X[0]];
 const lamp=(c,R)=>{const V=new Float32Array([X[0],Y[0],-L[0],0,X[1],Y[1],-L[1],0,X[2],Y[2],-L[2],0,0,0,0,1]);return mul(new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,1/(R*2.2),0,0,0,0,1]),mul(V,move(-c[0],-c[1],-c[2])))};
 const store={},faces={};let list=[],epoch=0;
 const keep=(k,f)=>store[k]||(store[k]=load(f()));
 const D={C,col,TICK,CROSS,lay,stand,mul,move,size,ease,clamp,calm,root,
  /* time helper: 0 before a, 1 after b */
  on:(t,a,b)=>ease(clamp((t-a)/(b-a))),
  slab:(w,h,d=.05,r=.05)=>keep(`s${w},${h},${d},${r}`,()=>slab(w,h,d,r)),
  tube:(k,P,r=.03,c='white',skin=0)=>{const K=keep('t'+k,()=>{const m=mesh();tube(m,smooth(P.map(p=>[p[0],p[1],p[2]||0]),10),r,col(c),skin,{sides:14});store['l'+k]=m.v[m.v.length-5];return m});K.len=store['l'+k];return K},
  /* a cable that moves: same number of points every time */
  rope(k,P,r=.03,skin=0){const m=mesh(),key='r'+k;tube(m,smooth(P.map(p=>[p[0],p[1],p[2]||0]),8),r,[1,1,1],skin,{sides:12});if(store[key])store[key].set(m.v);else store[key]=load(m);store[key].len=m.v[m.v.length-5];return store[key]},
  part:(k,f)=>keep('p'+k,()=>{const m=mesh();f(m,{turned,box:Stage.box,tube,smooth,col,slab:(w,h,d,r,at,c)=>{const q=slab(w,h,d,r),b=m.v.length/15,C1=col(c);for(let i=0;i<q.v.length;i+=15){const v=q.v.slice(i,i+15);v[0]+=at[0];v[1]+=at[1];v[2]+=at[2];v[6]*=C1[0];v[7]*=C1[1];v[8]*=C1[2];if(v[9]===10)v[9]=2;m.v.push(...v)}q.i.forEach(i=>m.i.push(i+b))}});return m}),
  /* a picture painted once and again only when its words change */
  face(id,w,h,state,paint){const f=faces[id]||(faces[id]={}),key=state+'|'+epoch;if(f.key!==key){f.key=key;const q=Math.min((Math.max(w,h)>2.8?2048:1024)/Math.max(w,h),def.dense||400),W=Math.round(w*q),H=Math.round(h*q),c=f.c||(f.c=document.createElement('canvas'));c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.setTransform(W/(w*100),0,0,H/(h*100),0,0);paint(painter(x,w*100,h*100));const d=x.getImageData(0,0,W,H).data,B=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);
    if(f.t&&f.W===W&&f.H===H){bind(f.t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,B);gl.generateMipmap(gl.TEXTURE_2D)}else{if(f.t)gl.deleteTexture(f.t);f.t=kit.texture(W,H,B);f.W=W;f.H=H;if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8)}}return f.t},
  put(m,at,o={}){if(o.a>.97)o.a=1;if((o.a??1)>.01)list.push({m,at,o});return D},
  /* a panel in one go: size, place, words */
  panel(id,w,h,at,state,paint,o={}){return D.put(D.slab(w,h,o.d||.05,o.r??.06),at,{...o,t:D.face(id,w,h,state,paint),c:o.c||'white'})},
  /* the same part many times: rows of place 3, size 3, colour 3 */
  many(id,m,rows,at,o={}){const n=rows.length/9;if(!n)return D;const b=store['m'+id]||(store['m'+id]=gl.createBuffer());gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,rows,gl.DYNAMIC_DRAW);list.push({m,at,o,n,b});return D},
  words(a,b,c,bad){D.w=[a||'',b||'',c||'',!!bad];return D}};
 let said='';
 const talk=()=>{const [a,b,c,bad]=D.w||['','','',false],k=[a,b,c,bad].join('|');if(k===said)return;said=k;note.textContent=a;say.textContent=b;nums.innerHTML=c;root.classList.toggle('bad',bad&&!!b)};
 /* see: how wide a piece of the scene has to fit */
 for(const k in def.steps){const q=def.steps[k];if(q.see)q.dist=q.see/.53}
 const obj=def.setup?def.setup(D):null;
 /* the page's own letters may arrive after the first picture */
 if(document.fonts&&document.fonts.load)Promise.all(['600 20px Instrument','700 20px Bricolage'].map(f=>document.fonts.load(f))).then(()=>{epoch++;kit.wake()}).catch(()=>{});
 const M4=at=>at||size(1,1,1);
 function pass(q,p,set){for(const e of q){const o=e.o;p.use({at:M4(e.at),many:e.n?1:0});if(set)set(e,o);if(e.n){e.m.bind();gl.bindBuffer(gl.ARRAY_BUFFER,e.b);[5,6,7].forEach((l,i)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12);gl.vertexAttribDivisor(l,1)});e.m.draw(e.n);[5,6,7].forEach(l=>{gl.vertexAttribDivisor(l,0);gl.disableVertexAttribArray(l)})}else e.m.draw()}}
 const floor=keep('floor',()=>{const m=mesh(),n=48;m.v.push(0,0,0,0,0,1,1,1,1,12,0,0,1,0,0);for(let i=0;i<=n;i++){const a=i/n*2*PI;m.v.push(Math.cos(a),Math.sin(a),0,0,0,1,1,1,1,12,0,0,1,0,0)}for(let i=1;i<=n;i++)m.i.push(0,i,i+1);return m});
 return{first:def.first||Object.keys(def.steps)[0],speed:{tilt:2.4,yaw:2.4,dist:2.4,tx:2.4,ty:2.4,tz:2.4,up:2.4,...def.speed},rate:def.rate,base:{tilt:62,yaw:-18,dist:4.6,tx:0,ty:0,tz:.4,up:.1,...def.base},steps:def.steps,
 enter(n,w,now){said='';def.enter&&def.enter(n,w,now,D)},words(){said=''},
 draw(s,eye,st,t,time){
  list=[];D.w=null;D.st=st;const more=def.draw(D,s,st,time,obj,t),step=def.steps[st.step]||{};
  if(!D.w){const w=step.say||[];D.words(...(typeof w==='function'?w(s,time):w))}talk();
  const ti=s.tilt*D2R,ya=s.yaw*D2R,from=[-Math.sin(ya)*Math.sin(ti),-Math.cos(ya)*Math.sin(ti),Math.cos(ti)],R=typeof def.reach==='function'?def.reach(s):def.reach||2.6,cen=def.centre?def.centre(s):[s.tx,s.ty,Math.max(.2,s.tz*.7)],sun=lamp(cen,R);
  const solid=list.filter(e=>(e.o.a??1)>.985),clear=list.filter(e=>(e.o.a??1)<=.985);
  gl.bindFramebuffer(gl.FRAMEBUFFER,df);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);deep.use({eye:sun});pass(solid.filter(e=>!e.o.noshade),deep);gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clearColor(.078,.071,.086,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  bind(dark,1);bind(blank,0);const G=def.ground===false?null:[cen[0],cen[1],def.wide||4.2];
  main.use({eye,sun,from,lit:G||[0,0,1],tex:0,alpha:1,glow:0,tint:[1,1,1],beat:[0,0,0]}).int('pic',0).int('dark',1);
  if(G){main.use({at:mul(move(G[0],G[1],def.low||0),size(G[2],G[2],1)),many:0});floor.draw()}
  const set=(e,o)=>{main.use({tint:col(o.c||'white'),rim:col(o.side||o.c||'white'),tex:o.t?1:0,alpha:o.a??1,glow:o.glow||0,beat:o.beat?[o.beat[0],o.beat[1]||.12,o.beat[2]??1]:[0,0,0]});bind(o.t||blank,0)};
  pass(solid,main,set);
  if(clear.length){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);pass(clear,main,set);gl.depthMask(true);gl.disable(gl.BLEND)}
  return more}}}
return{scene,C,col,turn:a=>turnX(a*D2R)}})();

/* Bounce rescue: the real n8n canvas in 3D. Places, names and links come from the workflow file itself, and one of its sample bounces runs through it. */
Kit.scene((()=>{
const N=[["When a bounce arrives","gm",-5.4125,-0.345,0.24,"Gmail Trigger",0,1],["Try it with sample bounces","cl",-5.4125,0.155,0.24,"",0,1],["When one bounce is handed over","li",-5.4125,-0.845,0.24,"",0,1],["Every morning at 8","ck",-5.4125,-1.345,0.24,"",0,1],["Settings","ed",-4.8375,-0.595,0.24,"manual",0,0],["Sample run?","if",-4.2625,-0.595,0.24,"",["true","false"],0],["Load sample bounces","cd",-3.6875,-0.095,0.24,"",0,0],["Create the tracker if missing","tb",-3.6875,-0.845,0.24,"",0,0],["What started this run?","sw",-3.1125,-0.885,0.32,"mode: Rules",["Morning check","New bounce mail","One bounce"],0],["Read each failed address","cd",-2.3075,1.055,0.24,"",0,0],["Only bounces not seen before","tb",-1.7325,1.055,0.24,"",0,0],["Add it to the tracker","tb",-1.1575,1.055,0.24,"",0,0],["Give each bounce its own run","lo",-0.5825,1.055,0.24,"",0,0],["Look up past rescues","tb",-2.3075,-0.345,0.24,"",0,0],["Get the message that failed","gm",-1.7325,-0.345,0.24,"getAll: message",0,0],["Find out why it failed","cd",-1.1575,-0.345,0.24,"",0,0],["Can another address help?","if",-0.5825,-0.345,0.24,"",["true","false"],0],["Is it a sample bounce?","if",0.2225,-0.095,0.24,"",["true","false"],0],["Check the failed address","gl",0.7975,-0.345,0.24,"POST: truzelo.com/api/verify",0,0],["Search my mailbox for this person","gm",1.3725,-0.345,0.24,"getAll: message",0,0],["Collect possible addresses","cd",1.9475,-0.095,0.24,"",0,0],["Is there an address to check?","if",2.5225,-0.095,0.24,"",["true","false"],0],["Check each possible address","gl",3.0975,0.155,0.24,"POST: truzelo.com/api/verify",0,0],["Compare and explain","cd",3.6725,-0.095,0.24,"",0,0],["What happens next?","sw",4.2475,-0.385,0.32,"mode: Rules",["Sample","Ask me","Save it"],0],["See what would happen","ed",5.0525,0.155,0.24,"manual",0,0],["Note that I was asked","tb",-2.3075,-1.945,0.24,"",0,0],["Ask me where it should go","gm",-1.7325,-1.945,0.24,"sendAndWait: message",0,0],["Read my answer","cd",-1.1575,-1.945,0.24,"",0,0],["What did I choose?","sw",-0.5825,-1.985,0.32,"mode: Rules",["Do not send","Resend","I typed one"],0],["Check the address I typed","gl",0.1075,-2.295,0.24,"POST: truzelo.com/api/verify",0,0],["Can it receive mail?","if",0.6825,-2.295,0.24,"",["true","false"],0],["Explain and ask again","cd",0.6825,-2.845,0.24,"",0,0],["Mark it as being sent","tb",1.6025,-1.945,0.24,"",0,0],["Get the full message and files","gm",2.1775,-1.945,0.24,"get: message",["Success","Error"],0],["Did it have files?","if",2.7525,-1.945,0.24,"",["true","false"],0],["Resend it with the files","gm",3.3275,-1.745,0.24,"send: message",["Success","Error"],0],["Resend it","gm",3.3275,-2.245,0.24,"send: message",["Success","Error"],0],["Record the rescue","tb",4.0175,-1.945,0.24,"",0,0],["Say what went wrong","cd",4.0175,-2.545,0.24,"",0,0],["Save the outcome","tb",0.1075,-1.555,0.24,"",0,0],["Find full mailboxes due today","tb",-2.3075,2.155,0.24,"",0,0],["Get every open bounce","tb",-2.3075,2.655,0.24,"",0,0],["Write my morning list","cd",-1.7325,2.655,0.24,"",0,0],["Mail me the list","gm",-1.1575,2.655,0.24,"send: message",0,0],["Mark these cases as told","tb",-0.0075,2.655,0.24,"",0,0],["Split the list into rows","cd",-0.5825,2.655,0.24,"",0,0],["Save the failed resend","tb",4.6425,-2.545,0.24,"",0,0]],
L=[[0,0,4],[1,0,4],[2,0,4],[3,0,4],[4,0,5],[5,0,6],[5,1,7],[7,0,8],[8,0,41],[8,0,42],[8,1,9],[8,2,13],[9,0,10],[10,0,11],[11,0,12],[13,0,14],[14,0,15],[6,0,15],[15,0,16],[16,0,17],[16,1,24],[17,0,20],[17,1,18],[18,0,19],[19,0,20],[20,0,21],[21,0,22],[21,1,23],[22,0,23],[23,0,24],[24,0,25],[24,1,26],[24,2,40],[26,0,27],[27,0,28],[28,0,29],[29,1,33],[29,2,30],[29,0,40],[30,0,31],[31,0,33],[31,1,32],[32,0,27],[33,0,34],[34,0,35],[34,1,39],[35,0,36],[35,1,37],[36,0,38],[36,1,39],[37,0,38],[37,1,39],[39,0,47],[41,0,12],[42,0,43],[43,0,44],[44,0,46],[46,0,45]],
R=[["Rescue bounced Gmail messages: find the right address, approve, resend","A quote or invoice that bounces is easy to miss. This workflow does more than log the bounce. It finds out why the mail failed, looks for the right address, asks you, and sends the original message again with its files. Nothing goes to anyone else until you choose.\n\n### How it works\n1. A bounce arrives in Gmail. Each failed address gets its own row in a tracker and its own run.\n2. The server's answer becomes plain words: wrong address, full mailbox, refused mail or too large.\n3. For a wrong address it searches people who wrote to you, your earlier fixes and typing mistakes. Truzelo checks which of them can receive mail.\n4. You get a mail with the findings and a form. Pick an address, type one, or leave it.\n5. The original is resent once. If that bounces too, it stops and tells you.\n6. Full mailboxes are checked again later. Every morning you get one list of what still needs you.\n\n### Setup\n1. Run **Try it with sample bounces**. It needs no accounts.\n2. Connect Gmail to all Gmail nodes.\n3. Add your Truzelo API key as a Bearer Auth credential in the three check nodes.\n4. Publish the workflow. The tracker table creates itself.\n\n### Customization\nChange the limits in **Settings**. Leave `ask_me_at` empty to be asked in the mailbox that got the bounce.\n\nMade for one-to-one mail, not bulk campaigns. Tested on n8n 2.50.20 and n8n Cloud 3.7.6.",-4.9325,2.35,1.6,1.75,1],["Start and settings","All four starts share one Settings node. The sample run needs no accounts and stops before any mail or tracker.",-4.145,-0.375,3.175,2.4,7],["New bounce: one run for each address","One bounce mail can report several addresses. The tracker makes sure none is handled twice. Full mailboxes that are due again come in here too.",-1.415,1.15,2.325,0.95,7],["1. Find out why it failed","Reads the server's answer. Only a wrong address goes on to the search. A refused mail needs a fix in your domain settings, so another address would not help.",-1.415,-0.225,2.325,1.4,7],["2. Look for the right address","Uses people who really wrote to you, earlier fixes and typing mistakes. It never guesses name patterns. Truzelo then checks each one, and ruled-out addresses stay visible with the reason.",2.8425,-0.025,5.78,1.8,7],["3. You decide","Only an address from the list, or one you type, can be used. A typed address is checked first. No answer in time puts the case on your morning list.",-0.7825,-2.275,3.59,1.9,7],["4. Resend once and record it","Sends the original text and files to the one address you chose, never to the others on the first mail. If Gmail refuses, the case stays open.",3.3575,-2.05,4.05,1.85,7],["Every morning: nothing gets lost","Mails you one list of open cases, only when something new is on it.",-1.1275,2.525,2.9,1.4,7],["Keep this mailbox private. Anyone who opens the link in this mail can choose for you.","",-1.7025,-2.4125,0.55,0.325,3]];
/* icons: Lucide (ISC licence), Gmail's own mark as n8n shows it */
const IC={cd:['#ff9922','M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1'],tb:['#ff6900','M12 3v18M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M3 15h18'],gl:['#3a42e9','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20'],ed:['#3a42e9','M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z'],ck:['#323232','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l-3 2'],cl:['#323232','M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074zM6.3 14.2a6 6 0 1 1 8-7.9M4 17.600a10 10 0 1 1 14-13'],li:['#323232','M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4'],lo:['#ff6900','M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'],if:['#00786f','M2 6H22M18.500 2.500L22 6 18.500 9.500M7 6c3 0 5 2 5 5v3a4 4 0 0 0 4 4h6M18.500 14.500L22 18 18.500 21.500'],sw:['#5fabf7','M2 4H22M19 1L22 4 19 7M7 4c3 0 5 2 5 5v7a4 4 0 0 0 4 4h6M19 17L22 20 19 23M12 12H22M19 9L22 12 19 15']};
const GM=[['#4285F4','M58.182 192.05V93.14L27.507 65.077 0 49.504v125.091c0 9.658 7.825 17.455 17.455 17.455z'],['#34A853','M197.818 192.05h40.727c9.659 0 17.455-7.826 17.455-17.455V49.505l-31.156 17.837-27.026 25.798z'],['#EA4335','m58.182 93.14-4.174-38.647 4.174-36.989L128 69.868l69.818-52.364 4.67 34.992-4.67 40.644L128 145.504z'],['#FBBC04','M197.818 17.504V93.14L256 49.504V26.231c0-21.585-24.64-33.89-41.89-20.945z'],['#C5221F','m0 49.504 26.759 20.07L58.182 93.14V17.504L41.89 5.286C24.61-7.66 0 4.646 0 26.23z']];
const BOLT='M4 14a1 1 0 0 1-.78-1.630l9.900-10.200a.5.5 0 0 1 .860.460l-1.920 6.020A1 1 0 0 0 13 10h7a1 1 0 0 1 .780 1.630l-9.900 10.200a.5.5 0 0 1-.860-.460l1.920-6.020A1 1 0 0 0 11 14z',CLIP='M13.234 20.252 21 12.300M16 6l-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486';
/* the order of one real rescue: the bounce mail, then a run of its own, then the answer */
const SEQ=[0,4,5,7,8,9,10,11,12,2,4,5,7,8,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,33,34,35,36,38],DAY=[3,4,5,7,8,42,43,44,46,45];
/* the code of the step "Find out why it failed", word for word */
function diagnose(c) {
  const said = String(c.server_said || '').toLowerCase();
  const code = String(c.smtp_code || '');
  const result = (kind, reason, next, next_step = '') => ({ kind, reason, next, next_step });

  if (c.gmail_error) return result('gmail', 'Gmail could not be read when this bounce came in.', 'needs_you', 'Check the Gmail connection in n8n, then resend by hand.');
  if (!c.found) return result('no_original', 'I could not find the message in your Sent folder.', 'needs_you', 'Open the bounce mail and resend by hand if it matters.');
  if (c.second_bounce) return result('second_bounce', 'The new address bounced too.', 'needs_you', 'Call or message this person. The workflow never tries a third address by itself.');
  if (/domain.{0,60}(not found|couldn.t be found|does not exist|no such)|nxdomain|dns error|host unknown|unrouteable/.test(said) || code === '5.1.2')
    return result('wrong_domain', 'The part after the @ does not exist.', 'find');
  if (/no such user|user unknown|unknown user|does not exist|address not found|recipient not found|unknown recipient|invalid recipient|no mailbox|address rejected|mailbox unavailable|disabled|inactive/.test(said) || /^5\.1\.(1|0|3|6|10)$|^5\.2\.1$/.test(code))
    return result('wrong_address', 'This mailbox does not exist or was closed.', 'find');
  if (/quota|mailbox (is )?full|insufficient storage|out of storage/.test(said) || /^[45]\.2\.2$/.test(code))
    return result('full', 'The mailbox is full.', 'waiting', 'Checked again automatically.');
  if (/^5\.7\./.test(code) || /spam|blocked|block ?list|black ?list|policy|dmarc|dkim|spf|unauthenticated|reputation/.test(said))
    return result('refused', 'Their server refused your mail. The address may be fine.', 'needs_you', 'Another address will not help. Check SPF, DKIM and DMARC of your domain and read the server answer.');
  if (/too large|size limit|exceeds/.test(said) || /^5\.(2\.3|3\.4)$/.test(code))
    return result('too_large', 'The message was too large for them.', 'needs_you', 'Send a link to the files instead.');
  if (/^4\./.test(code) || /timed? ?out|temporar|try again|connection refused/.test(said))
    return result('no_answer', 'Their server did not take the mail in time.', 'waiting', 'Checked again automatically.');
  return result('unclear', 'The server gave no clear reason.', 'needs_you', 'Read the server answer and decide by hand.');
}
const NEXT=d=>d.next==='find'?'Next: look for the right address and ask you.':d.next==='waiting'?'Next: try again in 3 days, up to 3 times.':d.next_step||'Next: put it on your morning list.';

const BAD='custmer@example.org',OK='customer@example.org',SAID='550 5.1.1 The email account that you tried to reach does not exist.',SUBJ='Your quote 118';
const PAPER='#efeef2',RUN='#ff6d5a',DONE='#1f9d6b',GREY='#a3a0ab',TOP=.035;
/* n8n draws its lines as curves; lines that run back go around */
const way=(a,o,b)=>{const p=N[a],q=N[b],n=p[6]?p[6].length:1,y0=p[3]+(n===1?0:n===2?(o?-.04:.04):(1-o)*.08),x0=p[2]+.12,x1=q[2]-.12,y1=q[3],z=.058;
 if(x1>x0){const c=(x1-x0)*.5,P=[];for(let i=0;i<=8;i++){const t=i/8,u=1-t;P.push([u*u*u*x0+3*u*u*t*(x0+c)+3*u*t*t*(x1-c)+t*t*t*x1,u*u*u*y0+3*u*u*t*y0+3*u*t*t*y1+t*t*t*y1,z])}return P}
 const r=x0+.055,l=x1-.115,d=a===24?-.7075:a===31?-2.645:-3.1575,e=.03,C=[];
 [[x0,y0],[r-e,y0],[r,y0-e],[r,d+e],[r-e,d],[(r+l)/2,d],[l+e,d],[l,d+(y1>d?e:-e)],[l,y1-(y1>d?e:-e)],[l+e,y1],[x1,y1]].forEach((p,i,A)=>{C.push([p[0],p[1],z]);const q=A[i+1];if(q&&Math.hypot(q[0]-p[0],q[1]-p[1])>.12){C.push([p[0]+(q[0]-p[0])*.04,p[1]+(q[1]-p[1])*.04,z],[p[0]+(q[0]-p[0])*.96,p[1]+(q[1]-p[1])*.96,z])}});return C};
const PATH=L.map(l=>way(...l)),LEN=PATH.map(P=>P.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-P[i][0],p[1]-P[i][1]),0)),find=(a,b)=>L.findIndex(l=>l[0]===a&&l[2]===b);
const walk=(P,len,f)=>{let d=f*len;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],h=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=h||i===P.length-1){const k=h?Math.min(1,d/h):0;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}d-=h}};
/* where the mail is: on a step, on the line to the next one, or jumping into the new run */
const along=(W,g)=>{const i=Math.min(W.length-1,Math.max(0,Math.floor(g))),f=g-i,a=N[W[i]],b=N[W[i+1]];if(!b||f<=0)return[a[2],a[3],0];const k=f<.3?0:f>.9?1:(f-.3)/.6,e=find(W[i],W[i+1]);
 if(e<0){return[a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k,Math.sin(k*Math.PI)*.9]}const p=walk(PATH[e],LEN[e],k);return f<.3?[a[2]+(p[0]-a[2])*f/.3,a[3]+(p[1]-a[3])*f/.3,0]:f>.9?[p[0]+(b[2]-p[0])*(f-.9)*10,p[1]+(b[3]-p[1])*(f-.9)*10,0]:[p[0],p[1],0]};
/* each part of the page plays its stretch of the run, holds, and plays it again */
const PLAY={open:[0,34,1.9,3.5,1.6],bounce:[0,3,.9,3.4,3.6],catch:[4,8,.9,4.5],why:[9,17,1.5,6],look:[17,25,1.05,4],decide:[25,28.98,.55,3.2,0],send:[29,34,.95,5],later:[0,9,1.2,6],end:[34,34,1,9]};
const tt=(n,t)=>{const q=PLAY[n];if(!q)return[34,t,t];if(n==='decide'){const u=t%12;return[u<2.2?25+u*.92:u<7.6?27:Math.min(28.98,27+(u-7.6)*.9),u,12]}const w=q[4]||0,T=w+(q[1]-q[0])/q[2]+q[3],u=t%T;return[Math.min(q[1],q[0]+Math.max(0,u-w)*q[2]),u,T]};
const follow=(n,x0,x1,k,o={})=>t=>{const g=tt(n,t)[0],P=along(SEQ,g);return{tx:Math.min(x1,Math.max(x0,P[0]+k)),...o}};
/* on a phone the camera goes closer and looks at one card at a time */
const phone=S=>{if(innerWidth>=700)return S;const cam=(n,see,f)=>{const was=S[n].play;S[n].play=t=>({...(was?was(t):{}),dist:see/.53,...(f?f(tt(n,t)[1],t):{})})};
 cam('bounce',2.0,u=>u>.9&&u<2.5?{tx:-3.75}:{tx:-4.85});cam('catch',2.25,()=>({tz:.5}));cam('why',2.15,u=>u<5?{}:u<7.4?{tx:-2.1,tz:.5}:{tx:-1.05,tz:.5});cam('look',1.95,()=>({tz:.55}));
 cam('decide',1.75,u=>u<4.200||u>10.8?{tx:-2.05,tz:.72,ty:-1.7}:{tx:-1.0,tz:.72,ty:-1.75});cam('send',2.0,()=>({tz:.45}));cam('later',1.95,u=>u<6?{tx:-2.0}:{tx:-.95,tz:.6});cam('try',1.95,(u,t)=>!own||t<1?{tx:-2.0}:{tx:-.95});return S};
let own=null;
self.BOUNCE={diagnose,show(o){own=o;const k=Kit.live;if(k){k.go('try');k.st.t0=performance.now();k.wake()}}};
return{first:'open',reach:s=>Math.min(6.4,Math.max(1.7,s.dist*.4)),wide:16,low:-.12,dense:900,base:{tilt:50,yaw:-12,dist:4.4,tz:.2,up:.1},speed:{tx:3,ty:3},
steps:phone({
 open:{see:11.7,tilt:38,yaw:-27,tx:-.1,ty:-.1,tz:0,up:.12,run:1,still:11,play:t=>{const [g,u,T]=tt('open',t),P=along(SEQ,g);return u>2.2&&g<33.9?{dist:8.2,tx:P[0]*.94+.25,ty:P[1]*.9,tilt:50,yaw:-20+Math.sin(t*.3)*6,tz:.15}:{yaw:-27+Math.sin(t*.22)*4}},say:['All 48 steps of this workflow, moved closer together. The mail you see running is a sample case.']},
 bounce:{see:2.7,tilt:60,yaw:14,tx:-4.75,ty:-.35,tz:.4,run:1,still:7.6,say:['A quote goes out to an address with one letter missing.','','']},
 catch:{see:2.75,tilt:58,yaw:-12,tx:-1.45,ty:1.25,tz:.4,run:1,still:7,say:['One bounce, one row in the tracker, one run of its own. The same bounce never starts twice.']},
 why:{see:2.7,tilt:58,yaw:10,tx:-1.45,ty:-.1,tz:.45,run:1,still:10,play:t=>{const g=tt('why',t)[0];return g<14?{tx:-3.7,ty:-.35}:{tx:-1.45,ty:-.05}}},
 look:{see:2.6,tilt:58,yaw:-12,ty:.1,tz:.45,run:1,still:10.5,play:follow('look',.85,3.3,.1)},
 decide:{see:2.6,tilt:62,yaw:8,tx:-1.5,ty:-1.75,tz:.58,run:1,still:3.9},
 send:{see:2.7,tilt:58,yaw:-10,ty:-1.7,tz:.4,run:1,still:9,play:follow('send',-.2,3.55,.25)},
 later:{see:2.7,tilt:58,yaw:12,tx:-1.35,ty:2.75,tz:.45,run:1,still:12,say:['What still needs a person comes as one list in the morning.','','']},
 try:{see:2.7,tilt:60,yaw:6,tx:-1.45,ty:-.05,tz:.5,run:1,still:3},
 end:{see:11.7,tilt:38,yaw:24,tx:-.1,ty:-.1,tz:0,up:.12,run:1,still:3,play:t=>({yaw:24+Math.sin(t*.22)*5}),say:['48 steps on one canvas. Nothing is sent to anyone else without a person\'s choice.']}}),
setup(D){
 const pin=D.part('pin',(m,k)=>k.turned(m,d=>[0,0,d],[[.012,.02,k.col('white'),2],[.004,.02,k.col('white'),2,.012]],{sides:14})),tip=D.part('tip',(m,k)=>k.turned(m,d=>[d,0,0],[[.034,.02,[1,1,1],2,.001]],{sides:10}));
 const line=PATH.map((P,i)=>{const m=D.part('l'+i,(m,k)=>k.tube(m,k.smooth(P,L[i][0]===24&&L[i][1]===1?4:6),.006,[1,1,1],.4,{sides:8}));return m});
 const base=D.part('base',(m,k)=>k.slab(12.3,7.300,.1,.16,[-.1,0,-.052],'#cfccd6')),dots=D.part('dots',(m,k)=>Stage.box(m,-.1,0,-.004,12.0,7.0,.008,k.col('#d3d1d9'),11));
 const P=[],T=[];N.forEach(n=>{const c=[1,1,1,.62,.60,.66],w=n[6]?n[6].length:1;for(let o=0;o<w;o++)P.push(n[2]+.12,n[3]+(w===1?0:w===2?(o?-.04:.04):(1-o)*.08),.05,1,1,1,.72,.70,.76);if(!n[7]){P.push(n[2]-.12,n[3],.05,1,1,1,.72,.70,.76);T.push(n[2]-.172,n[3],.058,1,1,1,.64,.62,.69)}});
 const seen=new Set();const quad=D.part('quad',m=>{[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach(([x,y])=>m.v.push(x,y,0,0,0,1,1,1,1,10,x+.5,.5-y,1,0,0));m.i.push(0,1,2,0,2,3)});return{quad,pin,tip,line,base,dots,P:new Float32Array(P),T:new Float32Array(T)}},
draw(D,s,st,t,o){
 const {lay,stand,on,clamp}=D,step=st.step,near=s.dist<13,W=step==='later'?DAY:step==='try'?(own&&diagnose(own).next==='find'?[13,14,15,16,17,18,19,20]:[13,14,15,16,24,40]):SEQ,[g,u,T]=step==='try'?[own?Math.min(W.length-1,t*1.1):-1,t,t]:tt(step,t),zoom=clamp(s.dist/5.2,1,3.8),out=s.dist*.62;
 /* words that lie flat on the canvas */
 const flat=(id,w,h,x,y,z,state,paint)=>D.put(o.quad,D.mul(lay(x,y,z),D.size(w,h,1)),{t:D.face(id,w,h,state,paint),noshade:1});
 const inView=(x,y,m=0)=>!near||(Math.abs(x-s.tx)<out+m&&(y-s.ty<out*2.6+m&&s.ty-y<out*1.2+m));
 D.put(o.base,null,{noshade:1});D.put(o.dots,null,{noshade:1});
 /* the frames of the canvas with their real words */
 R.forEach(([a,b,x,y,w,h,c],i)=>{const bg=c===1?'#fff8b8':c===3?'#ffdede':PAPER,wide=w>2.8;if(!inView(x,y,w/2))return;D.panel('r'+i,w,h,lay(x,y,.012+(c===3?.004:0)),'r',q=>{q.bg(bg);const X=q.x;q.r(.3,.3,q.w-.6,q.h-.6,1.5,null,c===1?'#e8dc8a':c===3?'#f3b9b9':'#cfcdd6',.6);
   if(c===3){q.wrap(a,3,6,3.300,'#2b2830',q.w-6);return}
   const e=q.wrap(a,4,8.500,c===1?6.200:5.400,'#26232b',q.w-8);let y=e+(c===1?6.500:6);
   (b||'').split('\n').forEach(l=>{if(!l){y+=1.200;return}const H=l.startsWith('### ');y=q.wrap(l.replace(/^### /,'').replace(/[*`]/g,''),4,y,H?4.300:3.350,H?'#26232b':'#4b4753',c===1?q.w-8:Math.min(q.w-8,220),{w:H?600:500})+(H?5.200:4.900)})},{d:.022,r:.018,side:c===1?'#ece08f':c===3?'#efb3b3':'#d6d3dd',noshade:1})});
 /* how far the run has come at every step */
 const last={},done=i=>last[i]!==undefined;W.forEach((n,i)=>{if(g>=i-.05)last[n]=i});const all=step==='end';
 const now=!all&&g>=0?W[Math.round(g)]:-1,busy=!all&&!(step==='bounce'&&u<PLAY.bounce[4])&&Math.abs(g-Math.round(g))<.42;
 L.forEach((l,i)=>{const P=PATH[i],m=P[P.length>>1];if(!inView(m[0],m[1],LEN[i]/2))return;let k=-1;for(let j=0;j<W.length-1;j++)if(W[j]===l[0]&&W[j+1]===l[2]&&g>j+.05)k=j;const f=k<0?0:g-k,hot=f>0&&f<1&&!all,mm=o.line[i],len=LEN[i];
  D.put(mm,null,{c:all?(l[0]===1||l[0]===6?GREY:DONE):k<0?GREY:f>=1?DONE:RUN,beat:hot?[clamp((f-.3)/.6)*len,.10]:all?[((t*.9+i*.37)%3)*len/1.4,.09]:0})});
 D.many('pin',o.pin,o.P,null);D.many('tip',o.tip,o.T,null,{noshade:1});
 N.forEach(([name,ic,x,y,h,sub,outs,trig],i)=>{if(!inView(x,y))return;const isDone=all||(done(i)&&!(i===now&&busy)),run=i===now&&busy,up=run?.085:isDone?.03:0,k=run?'r':isDone?'d':'i',z=TOP+.035+up,c=run?RUN:isDone?DONE:'#c9c6d0';
  if(run)D.put(D.slab(.31,h+.07,.012,.07),lay(x,y,TOP+.004),{c:RUN,glow:.9,a:.55+.35*Math.sin(t*9),noshade:1});
  D.put(D.slab(.24,h,.07,trig?.09:.036),lay(x,y,z),{t:D.face('n'+ic+k+(trig?'t':''),.24,h,k,q=>{q.bg('#fff');const a=q.w/2,b=q.h/2;if(ic==='gm'){GM.forEach(([f,p])=>q.path(p,a-5.200,b-3.920,10.400/256,null,1,f))}else q.path(IC[ic][1],a-5.200,b-5.200,10.400/24,IC[ic][0],.92);q.r(.35,.35,q.w-.7,q.h-.7,trig?8.600:3.300,null,c,run||isDone?.95:.45)}),c:'white',side:c});
  if(isDone&&near)D.panel('tk',.062,.062,lay(x+.075,y-h/2+.045,z+.042),'k',q=>{q.bg(DONE);q.path(D.TICK,3.100,3.100,.30,'white',.85)},{d:.012,r:.031,side:DONE,noshade:1});
  if(near){if(trig)flat('bolt',.05,.06,x-.165,y,.027,'b',q=>{q.bg(PAPER);q.path(BOLT,.4,.6,.18,null,1,'#26232b')});
   const two=name.length>19,H=(two?.115:.07)+(sub?.04:0);flat('t'+i,.53,H,x,y-h/2-.012-H/2,.026,'t',q=>{q.bg(PAPER);const c=q.w/2,W=q.x;W.font='600 4.200px Instrument,sans-serif';let A=[name];if(two){const w=name.split(' ');let a='';while(w.length&&W.measureText(a+' '+w[0]).width<46)a=(a+' '+w.shift()).trim();A=[a,w.join(' ')]}A.forEach((l,j)=>q.t(l,c,4.600+j*4.300,4.100,'#26232b',{al:'center'}));if(sub)q.t(sub,c,4.600+A.length*4.300-.4,2.900,'#77727f',{al:'center',w:500})});
   if(outs)outs.forEach((n,j)=>{const w=Math.min(.27,n.length*.0165+.02),yy=outs.length===2?(j?-.04:.04):(1-j)*.08;flat('o'+i+j,w,.04,x+.15+w/2,y+yy,.066,'o',q=>{q.bg(PAPER);q.t(n,1,2.900,2.900,'#77727f',{w:500,max:q.w-1.5})})})}});
 /* the mail itself, on its way */
 const good=W===SEQ&&(step==='send'||(step==='open'&&g>28)||(step==='decide'&&g>28)),env=(x,y,z,k=1,q={})=>D.panel('env'+(step==='try')+good,.36,.235,stand(x,y,z,{rx:q.rx??-34,rz:q.rz||0,s:k}),'e',p=>{const c=good?DONE:'#e8432a';p.bg('#fffdf6');p.line(0,0,18,13,'#d8d2c0',.7);p.line(36,0,18,13,'#d8d2c0',.7);p.r(0,20.800,36,2.700,0,c);p.t(step==='try'?'Your bounce mail':good?OK:BAD,18,18.300,2.800,c,{al:'center',w:700});p.dot(18,9.600,3.600,c);p.path(good?D.TICK:D.CROSS,18,9.600,.34,'white',1)},{d:.022,r:.014,side:'#e4dcc6',a:q.a??1});
 const hop=(k=1)=>{const P=along(W,g),z=.16+.10*k+P[2]+Math.abs(Math.sin(Math.min(1,(g%1)/.95)*Math.PI))*.05*k;env(P[0],P[1]+.10*k,z+(near?.06:0),k)};
 if((['open','catch','why','look','send'].includes(step)||(step==='try'&&own))&&!(step==='send'&&g>33.9)&&!(step==='open'&&g>=34))hop(step==='open'?clamp(s.dist/6,1.2,3):1);
 const sheet=(id,w,h,x,y,z,state,paint,q={})=>D.panel(id,w,h,stand(x,y,z,{rx:q.rx??-14,rz:q.rz||0,s:q.s||1}),state,paint,{d:.03,r:.035,side:'#d5d2dc',a:1,...q});
 const pop=(a,b)=>D.calm?1:on(u,a,b);
 if(step==='bounce'){const fly=on(u,1,1.9),back=on(u,2.300,3.300),hit=u>1.95&&u<2.7,X=-5.15+fly*1.55-back*1.7,Y=-.05+fly*.25-back*.42;
  /* the quote as it was sent */
  sheet('quote',.98,.8,-5.0,.12,.62,'q'+(u>3.2),q=>{q.bg('#fff');q.r(0,0,q.w,13,0,'#f2f0f6');q.t('Sent',6,9,5.400,'#6b6673');q.t(SUBJ,6,23,8,'ink',{w:700});q.t('To',6,33.500,5,'#8f8a97');q.t(BAD,14,33.500,5.400,u>3.2?'#c03a22':'ink',{w:600});q.line(6,38,q.w-6,38,'#e6e3ea',.6);[70,82,58].forEach((w,i)=>q.r(6,43+i*6,w,2.400,1.2,'#dcd9e3'));q.r(6,63,44,11,3,'#f2f0f6','#dcd9e3',.6);q.path(CLIP,8.500,64.800,.32,'#6b6673',.9);q.t('quote-118.pdf',18.500,70.300,5,'#4b4652')},{rz:-4});
  /* the server it was sent to */
  sheet('serv',.92,.62,-3.62,.05,.55,'s'+(u>1.95),q=>{q.bg('ink');q.t('Mail server of example.org',6,11,5.200,'#bdb8c4');if(u>1.95){q.t('550 5.1.1',6,25,9,'#ff8a74',{f:'m',w:700});q.wrap('The email account that you tried to reach does not exist.',6,35,5.400,'#f3f1f6',80,{f:'i',w:500})}else q.t('Is there a custmer here?',6,26,6.400,'#f3f1f6')},{rz:6,side:'dark'});
  if(u>.9&&u<PLAY.bounce[4])env(X,Y-.12*back,.5+Math.sin(fly*Math.PI)*.35*(1-back)+back*(1-back)*1.1-back*.2,1,{rx:-22,rz:back*(1-back)*40});else if(u>=PLAY.bounce[4])hop();
  D.words(u<1.95?'A quote goes out to an address with one letter missing.':'The server refuses it, and the bounce lands in Gmail. This is where such mails usually stay unnoticed.',u<1.95?'':'The workflow starts by itself.')}
 if(step==='catch'){const r=u>2.4?1:0,again=u>4.2;
  sheet('tab',1.75,.68,-1.45,1.72,.62,'t'+r+again,q=>{q.bg('#fff');q.path(IC.tb[1],6,4.500,.36,IC.tb[0],1);q.t('Bounce rescue',18,11.600,6.400,'ink',{w:700});q.t('the tracker, an n8n data table',22+q.wide('Bounce rescue',6.4,{w:700}),11.600,5,'#8f8a97',{w:500});q.r(0,17,q.w,9,0,'#f2f0f6');[['recipient',6],['subject',82],['status',138]].forEach(([a,x])=>q.t(a,x,23.300,4.700,'#77727f',{f:'m'}));if(r){q.t(BAD,6,35.500,5.700,'ink',{f:'m'});q.t(SUBJ,82,35.500,5.700,'ink');q.pill('new',138,29.500,5,'#ffe3dc','#b8321b')}q.line(0,41,q.w,41,'#ebe8ef',.6);if(again){q.path(D.CROSS,10,52,.4,'#c03a22',1.4);q.t('The same bounce once more: already in the list, nothing starts.',18,54,4.900,'#4b4652',{w:500})}},{})}
 if(step==='why'){const c={smtp_code:'5.1.1',server_said:SAID,found:true},d=diagnose(c),v=g>=16;
  if(g>13.4)sheet('said',1.32,.42,-2.2,.40,.62,'a',q=>{q.bg('ink');q.t('What the server said',6,10,5,'#bdb8c4');q.wrap(SAID,6,20,5.800,'#f3f1f6',120,{f:'m',w:500,lh:1.35})},{side:'dark',rz:4});
  if(v)sheet('plain',1.24,.54,-.74,.30,.66,'b',q=>{q.bg('#fff');q.r(0,0,3,q.h,0,DONE);q.t('What you read',9,11,5,'#77727f');q.wrap(d.reason,9,23,8,'ink',108,{w:700});q.t('Next: look for the right address',9,46,5.600,'#127a50',{w:600})},{rz:-4,rx:-10});
  D.words(g<13.5?'The bounce gets a run of its own and passes the settings.':'The step reads the server\'s answer and turns it into plain words.',v?d.reason:'')}
 if(step==='look'){const A=[[BAD,'The mailbox does not exist.',0,18.6],[OK,'Wrote to you on 24 Nov 2026.',1,23],['office@example.org','Same company, wrote on 26 Oct 2026.',1,23]],n=A.map(a=>g>a[3]),seen=g>19.6;
  sheet('found',1.62,.94,s.tx+.12,.52,.66,n.join()+seen+(g>24),q=>{q.bg('#fff');q.t(g>=24?'What I found':seen?'People who wrote to you before':'Does this address exist?',7,13,7,'ink',{w:700});A.forEach(([a,b,ok,at],i)=>{if(i&&!seen)return;const y=20+i*23.500,v=n[i];q.r(6,y,q.w-12,20,3.500,v?(ok?'#e6f7f0':'#ffe9e4'):'#f4f3f7');q.dot(16,y+10,5,v?(ok?DONE:'#e8432a'):'#c9c6d0');if(v)q.path(ok?D.TICK:D.CROSS,16,y+10,.46,'white',1.4);q.t(a,26,y+9,6.600,'ink',{f:'m',w:600});q.t(i?(v?'Can receive mail. '+b:b):v?b:'Checking with Truzelo',26,y+16.200,4.900,'#5d5866',{w:500})})},{rz:-3});
  D.words(g<19?'Truzelo checks whether the address can receive mail.':g<21?'It searches your own mailbox for this person. It never guesses names.':'Every address it finds is checked before you see it.',g>23?'2 addresses can receive mail':'')}
 if(step==='decide'){const a=g<27.05,cl=u>5.6,pick=u>6.4,go=u>7.300,cur=(x,y,z)=>D.put(D.part('tip2',(m,k)=>k.turned(m,d=>[0,0,d],[[.014,.012,k.col('white'),2,.03],[.2,.03,k.col('white'),2,.034],[.02,.034,k.col('coral'),2,.014]],{sides:18})),lay(x,y,z,{rx:-58,rz:16}));
  const m1=pop(.9,1.6),form=on(u,4.200,4.900);
  if(m1>.02)sheet('mail',1.3,1.2,-2.02-form*.14,-1.42+form*.06,.74,'m',q=>{q.bg('#fff');q.r(0,0,q.w,15,0,'#f2f0f6');GM.forEach(([f,p])=>q.path(p,6,4.300,8/256,null,1,f));q.t('Your mail to '+BAD+' came back',18,10,4.900,'ink',{w:700});let y=q.wrap(`"${SUBJ}" did not reach Sample Customer at ${BAD}.`,8,26,5.200,'ink',114,{w:500,lh:1.3});q.t('This mailbox does not exist or was closed.',8,y+7.500,5.200,'ink',{w:500});q.t('What I found:',8,y+19,5.200,'ink',{w:500});y+=28;[[OK,'Sample Customer wrote to you on 24 Nov 2026.'],['office@example.org','Someone else at this company.']].forEach(([a,b])=>{q.path(D.TICK,11,y-1.700,.34,DONE,1.300);q.t(a+' (can receive mail)',16,y,5.100,'ink',{w:600});q.t(b,16,y+6.300,4.500,'#5d5866',{w:500});y+=16});q.t('Nothing is sent until you choose.',8,y+1,5.200,'ink',{w:600});q.r(8,y+5.500,56,12.500,2.500,RUN);q.t('Choose what happens',36,y+13.700,5.200,'white',{al:'center'})},{rz:5,a:m1});
  if(form>.02)sheet('form',1.28,1.3,-.86+(1-form)*.5,-1.62,.76,'f'+cl+pick+go,q=>{q.bg('#fff');q.t('Where should this mail go?',q.w/2,14,7.400,'ink',{al:'center',w:700});q.t(`It was sent to ${BAD}`,q.w/2,22.500,4.500,'#77727f',{al:'center',w:500});q.t(`with the subject "${SUBJ}".`,q.w/2,28.500,4.500,'#77727f',{al:'center',w:500});q.t('What should happen? *',9,39,5,'ink',{w:600});q.r(9,42,q.w-18,12.500,2.500,'#fff',cl&&!pick?RUN:'#cfcdd6',.8);q.t(pick?'Send it to '+OK:'Select an option ...',13,50,5.200,pick?'ink':'#8f8a97',{w:pick?600:500});q.path('M-2-1L0 1L2-1',q.w-15,48.300,1.300,'#6b6673',1);
    if(cl&&!pick){q.r(9,56,q.w-18,58,2.500,'#fff','#cfcdd6',.8);['Send it to '+OK,'Send it to office@example.org','Send it to the address I type below','Do not send, put it on my morning list','Do not send, close it'].forEach((l,i)=>{if(!i)q.r(10,57,q.w-20,11.200,2,'#ffe9e4');q.t(l,13,64.500+i*11.200,4.900,'ink',{w:i?500:600})})}
    else{q.t('Another address',9,67,5,'ink',{w:600});q.r(9,70,q.w-18,12.500,2.500,'#fff','#cfcdd6',.8);q.t('name@example.com',13,78,5.200,'#b9b5c0',{w:500})}
    q.r(9,116-(cl&&!pick?0:22),q.w-18,12.500,2.500,go?'#d94b39':RUN);q.t('Do it',q.w/2,124.300-(cl&&!pick?0:22),5.600,'white',{al:'center'})},{rz:-4,a:form});
  if(form>.9){const p=pick?on(u,6.500,7.100):0;cur(-1.18+p*.38,-1.74,.87-p*.44-(go&&u<7.5?.02:0))}else if(u<1.5)hop();
  D.words(u<4.300||u>10?'You get one mail with everything it found. The workflow waits.':'One choice in a form. Only an address from the list, or one you type, can be used.',pick?'Send it to '+OK:'')}
 if(step==='send'){const f=on(u,5.500,6.600);
  if(g>31.2)sheet('files',.74,.36,Math.min(3.0,s.tx-.35),-1.18,.55,'f',q=>{q.bg('#fff');q.t('The original, with its file',6,10,4.900,'#77727f');q.r(6,15,q.w-12,15,3,'#f2f0f6');q.path(CLIP,9.500,18.300,.38,'#6b6673',.9);q.t('quote-118.pdf',21,24.800,6,'ink')},{rz:5});
  if(f>.01){sheet('inbox',1.42,.74,3.95,-1.18+(1-f)*.2,.66,'i'+(g>=34),q=>{q.bg('#fff');q.r(0,0,q.w,14,0,'#e6f7f0');q.t(OK,6,9.600,5.600,'#127a50',{f:'m',w:600});q.dot(12,29,5.500,'#5aa9ff');q.t('Y',12,31.200,5.600,'white',{al:'center'});q.t(SUBJ,22,28,7.400,'ink',{w:700});q.t('from you@example.com',22,35.500,4.800,'#77727f',{w:500});[104,88].forEach((w,i)=>q.r(22,42+i*6,w,2.400,1.2,'#dcd9e3'));q.r(22,56,48,11,3,'#f2f0f6','#dcd9e3',.6);q.path(CLIP,24.500,57.800,.32,'#6b6673',.9);q.t('quote-118.pdf',34.500,63.300,5,'#4b4652')},{rz:-4,a:f})}
  D.words(g<33?'The original goes out again, to the one address you chose, with its text and files.':'It arrives, and the tracker says "resent". If this address bounces too, the workflow stops and tells you.',g>=33.5?'Your quote 118 has arrived.':'')}
 if(step==='later'){const f=pop(6,6.800),c=diagnose({smtp_code:'5.7.26',server_said:'550 5.7.26 This mail is unauthenticated, which poses a security risk.',found:true});
  sheet('full',1.02,.5,-2.15,2.62,.56,'f',q=>{q.bg('#fff8b8');q.t('full-mailbox@example.com',6,11,5,'ink',{f:'m'});q.t('The mailbox is full.',6,23,7.400,'ink',{w:700});q.t('Tried again in 3 days, up to 3 times',6,33,4.800,'#5d5866',{w:500});q.t('"Order confirmation"',6,42,4.800,'#5d5866',{w:500})},{rz:6,side:'#e8dc8a'});
  if(f>.01)sheet('list',1.5,.92,-.72,2.72,.78,'l',q=>{q.bg('#fff');q.r(0,0,q.w,15,0,'#f2f0f6');GM.forEach(([f,p])=>q.path(p,6,4.300,8/256,null,1,f));q.t('1 bounced mail needs you',18,10.300,5.600,'ink',{w:700});q.t('These could not be fixed without you:',8,26,5.200,'ink',{w:500});q.dot(10,35.200,.9,'ink');q.t('refused@example.com, Offer for spring',14,37,5.300,'ink',{w:700});const y=q.wrap(c.reason,14,45,5.100,'ink',128,{w:500,lh:1.3});q.wrap(c.next_step,14,y+8,5.100,'ink',128,{w:500,lh:1.3})},{rz:-4,a:f});
  D.words('A full mailbox is tried again later. What still needs a person comes as one list every morning.',f>.5?'One mail, only when something is new':'')}
 if(step==='try'){const c=own,d=c&&diagnose(c),k=c?c.server_said:'';
  if(!c)D.words('Paste an answer from your own bounce mail. The step\'s own code reads it here, in your browser.');
  else{const f=pop(.2,.9),e=pop(.9,1.6);sheet('you',1.22,.62,-2.3,.40,.62,'y'+k,q=>{q.bg('ink');q.t('Your bounce mail',6,10,5,'#bdb8c4');q.x.save();q.x.beginPath();q.x.rect(0,12,q.w,q.h-16);q.x.clip();q.wrap(k.slice(0,190),6,20,5.300,'#f3f1f6',110,{f:'m',w:500,lh:1.35});q.x.restore()},{side:'dark',rz:4,a:f});
   sheet('ans',1.36,.66,-.70,.3,.70,'z'+d.reason+d.next,q=>{const G=d.next==='find'?DONE:d.next==='waiting'?'#c98a00':'#c03a22';q.bg('#fff');q.r(0,0,3,q.h,0,G);q.t('What it means',9,11,5,'#77727f');const y=q.wrap(d.reason,9,22,7,'ink',120,{w:700,lh:1.2});q.wrap(NEXT(d),9,y+10,5,G,120,{w:600,lh:1.3})},{rz:-4,rx:-10,a:e});
   D.words('This is the code of the step "Find out why it failed".',d.reason,'',d.next==='needs_you')}}
 return 0}}})());
