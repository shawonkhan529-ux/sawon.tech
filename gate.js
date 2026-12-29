/* The hero: a real website stands there, comes apart into the four layers it is made of (design, buttons and pictures, code, server), and one
   button is pressed: the light runs down a glass rod through the code to the server and back, and the page answers. Then it snaps shut into the next site.
   Plain WebGL2, no library: one slab shape for every part, lit by a small studio in the shader. The words beside it are in the page itself (#gts). */
{
/* k = its colour, P = parts lifted off the page (x y w h radius height), B = the button that is pressed, a = the page's answer, c and b = code of that kind, h = the first lines, which the light reads */
const SHOW=[
{f:'fixraw',k:[.25,.84,.56],B:[791,355,121,39,19],a:'Audit started',P:[[128,46,122,50,10,40],[1032,52,120,40,20,90],[1125,504,118,29,14,70],[372,350,412,48,14,46],[30,556,724,216,14,34],[786,556,440,214,14,60]],
 c:'@audit.onclick = ^async () => {\n  ^const page = ^await open(address)\n  ^const faults = check(page)\n  show(faults, page.score)\n}\n\n^function check(page) {\n  ^return rules.filter(r =>\n    !r.holds(page))\n}',b:'<^button>\n  Audit website\n</^button>\n\n@button {\n  color: ~#04140c;\n  background:\n    ~#41d68a;\n}'},
{f:'truzelo',k:[.50,.48,1],B:[284,418,147,38,8],a:'List checked',P:[[22,18,172,46,8,40],[1052,22,220,40,12,80],[296,230,772,172,10,46],[1150,256,128,96,12,90],[445,421,62,32,15,70],[296,488,980,60,10,50],[284,632,124,84,12,70]],
 c:'@verify.onclick = ^async () => {\n  ^const list = lines(box.value)\n  ^const known = ^await ask(list)\n  show(known)\n}\n\n^async ^function ask(list) {\n  ^for (^const mail ^of list)\n    known.push(\n      ^await server.reaches(mail))',b:'<^button>\n  Start\n  verifying\n</^button>\n\n@button {\n  color: ~#ffffff;\n  background:\n    ~#3a34d6;\n}'},
{f:'photo',k:[1,.62,.22],B:[272,305,151,32,6],a:'Photo checked',P:[[14,14,104,24,6,40],[1165,13,96,31,8,90],[14,74,198,60,10,60],[1040,182,194,148,12,90],[242,472,194,84,10,46],[656,472,192,84,10,70],[864,472,188,84,10,50],[1068,472,190,84,10,80]],
 c:'@check.onclick = ^async () => {\n  ^const photo = ^await read(file)\n  ^const faults = measure(photo)\n  show(faults, photo)\n}\n\n^function measure(p) {\n  ^return [edges(p), light(p),\n    colour(p), size(p)].flat()\n}',b:'<^button>\n  Check your\n  images\n</^button>\n\n@button {\n  color: ~#2b1502;\n  background:\n    ~#f7922d;\n}'},
{f:'video',k:[1,.80,.45],B:[317,544,241,45,22],a:'Video checked',P:[[316,14,172,46,8,40],[1176,18,100,38,14,90],[1040,158,236,474,24,70],[950,230,74,72,12,110],[806,546,92,42,18,60],[318,610,350,54,10,40]],
 c:'@check.onclick = ^async () => {\n  ^const clip = ^await read(video)\n  ^const holds = watch(clip)\n  show(holds.score, holds.why)\n}\n\n^function watch(clip) {\n  ^const first = clip.cut(0, 3)\n  ^return score(first, clip.sound)\n}',b:'<^button>\n  Check and fix\n  my video\n</^button>\n\n@button {\n  color: ~#23180a;\n  background:\n    ~#e5c07f;\n}'},
{f:'vexovix',k:[.62,.58,1],B:[75,643,208,53,26],a:'Store opened',P:[[74,22,178,48,10,40],[1040,28,112,36,12,80],[296,643,191,53,26,60],[640,84,372,330,14,60],[400,24,230,40,10,46],[1010,60,240,330,14,100]],
 c:'@browse.onclick = ^async () => {\n  ^const list = ^await themes.all()\n  ^const mine = list.filter(fits)\n  show(mine)\n}\n\n^function fits(theme) {\n  ^return theme.kind === wanted\n    && theme.demo.isLive\n}',b:'<^button>\n  Browse\n  the store\n</^button>\n\n@button {\n  color: ~#111318;\n  background:\n    ~#ffffff;\n}'}];
/* on a phone: the site's own phone page, 485 wide. h = height of the picture, y(v) = where the view starts when v of it fits, B = what may be pressed and the answer (the last one in view wins), P = parts */
const POCKET=[
{h:436,y:v=>v<300?8:0,B:[[290,10,119,40,20,'Trial opened'],[32,444,421,43,21,'Audit started']],P:[[22,9,112,42,12,40],[419,9,42,42,10,80],[48,146,390,92,8,60],[24,383,437,60,14,40]]},
{h:430,y:v=>0,B:[[388,19,87,32,8,'Account opened'],[361,260,102,39,9,'List checked']],P:[[18,17,132,36,6,40],[296,15,40,40,20,80],[20,84,340,76,6,50],[20,347,450,57,12,60]]},
{h:430,y:v=>v<300?Math.max(119,374-v):0,B:[[30,325,168,36,8,'Photo checked']],P:[[10,13,40,40,10,70],[56,20,96,26,4,40],[312,15,120,35,8,50],[439,15,36,36,9,90],[30,162,382,64,6,46],[207,325,178,36,8,80]]},
{h:430,y:v=>v<330?134:0,B:[[13,145,318,31,15,'Video checked'],[321,16,152,40,20,'Video checked']],P:[[14,17,178,38,6,40],[240,20,73,32,16,80],[13,196,324,118,6,50]]},
{h:430,y:v=>v<246?Math.max(130,372-v):v<336?124:40,B:[[206,325,121,38,19,'Themes opened']],P:[[17,60,146,38,10,40],[17,325,75,38,19,60],[100,325,98,38,19,40],[335,325,83,38,19,60],[17,196,266,36,6,46],[34,431,129,38,19,60]]}];
const $=q=>document.querySelector(q),root=$('#gate'),cv=root.querySelector('canvas'),still=root.querySelector('.still'),pic=still.querySelector('img'),L=[...document.querySelectorAll('#gts>li')],LB=[...root.querySelectorAll('.glb')],stop=$('#gstop'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=SHOW.length,mod=a=>((a%N)+N)%N,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},settle=x=>{x=cl(x);return 1-Math.pow(1-x,3)*Math.cos(x*4)},src=i=>`img/about/${small?'m':'h'}-${SHOW[i].f}.webp`;let small=innerWidth<=600;
let now=0;const say=i=>{now=i;L.forEach((x,j)=>{x.classList.toggle('now',i===j);x.firstElementChild.setAttribute('aria-pressed',i===j)})};say(0);
let gl=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})}catch{}
if(!gl){root.classList.add('off');L.forEach((x,i)=>x.firstElementChild.onclick=()=>{say(i);pic.previousElementSibling?.remove();pic.src=src(i)});stop.hidden=true}else{
/* ---- one shape for every part: a slab with round corners and a turned edge; its size is set in the shader */
const V=[],I=[];{const SEG=8,ring=[];for(let c=0;c<4;c++)for(let i=0;i<=SEG;i++){const a=(c+i/SEG)*Math.PI/2;ring.push([[1,-1,-1,1][c],[1,1,-1,-1][c],Math.cos(a),Math.sin(a)])}
 const prof=[];for(let i=0;i<4;i++){const a=i*Math.PI/6;prof.push([1-Math.sin(a),-(1-Math.cos(a)),0,Math.sin(a),Math.cos(a)])}for(let i=3;i>=0;i--){const a=i*Math.PI/6;prof.push([1-Math.sin(a),1-Math.cos(a),1,Math.sin(a),-Math.cos(a)])}
 const M=ring.length;for(const p of prof)for(const r of ring)V.push(...r,...p);const f=prof.length*M;V.push(0,0,0,0,1,0,0,0,1, 0,0,0,0,1,0,1,0,-1);
 for(let i=0;i<M;i++){const j=(i+1)%M;I.push(f,i,j,f+1,f-M+j,f-M+i);for(let k=0;k<prof.length-1;k++){const a=k*M;I.push(a+i,a+M+i,a+M+j,a+i,a+M+j,a+j)}}}
const VS=`layout(location=0) in vec4 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;
uniform vec4 H;uniform vec3 P;uniform float E;uniform mat3 R;uniform vec4 S;uniform vec2 W;uniform float D;
out vec3 L,G,n,Q;
void main(){L=vec3(a.xy*(H.xy-H.z)+a.zw*max(H.z-b.x*E,0.),b.z>.5?-H.w+b.y*E:b.y*E);n=vec3(a.zw*c.x,c.y);G=L+P;Q=R*(G+vec3(0,0,66.));
 vec3 q=vec3(Q.xy,Q.z-66.*S.w);Q=q;float w=(D-q.z)/D;gl_Position=vec4((S.x*2./W.x-1.)*w+S.z*q.x*2./W.x,(1.-S.y*2./W.y)*w+S.z*q.y*2./W.y,((D+5000.+400.)*w*D-2.*(D+5000.)*400.)/(D+5000.-400.)/D,w);}`;
const FS=`in vec3 L,G,n,Q;out vec4 o;uniform mat3 R;uniform vec4 H;uniform float D,gap,press,E;uniform int kind;uniform sampler2D T,U;uniform vec3 K;
uniform vec4 B[9];uniform vec2 BZ[9];uniform int nb;uniform vec2 A[5];uniform float head,lit,wave,wamp;uniform vec4 row;uniform vec3 led;uniform vec2 pul,pv;uniform float Yh;
const vec3 KEY=vec3(-.31,.56,.77);
float h1(float x){return fract(sin(x*91.7)*43758.55);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float rr(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
/* the studio: a large soft lamp above, a white card low on the left, a thin coloured lamp on the right */
vec3 env(vec3 d,float r){float s=mix(.03,.42,r);vec3 c=mix(vec3(.022,.020,.028),vec3(.10,.095,.125),smoothstep(-1.,1.,d.y));
 c+=vec3(1.,.97,.93)*1.25*smoothstep(.58-s,.58+s,d.y)*smoothstep(1.05+s,.55-s,abs(d.x+.2))*mix(1.,.55,r);
 c+=vec3(.86,.90,1.)*.62*smoothstep(.72-s,.72+s,dot(d,vec3(-.72,-.55,.42)))*mix(1.,.6,r);
 c+=(K*.7+.3)*1.1*smoothstep(.10+s,.0,abs(d.x-.80))*smoothstep(-.7,.1,d.y)*mix(1.,.35,r);return c;}
float box(vec2 q,vec2 h,float s){return smoothstep(-s,s,h.x-abs(q.x))*smoothstep(-s,s,h.y-abs(q.y));}
void main(){vec3 l=n,V=normalize(vec3(0,0,D)-Q),k3=vec3(0);bool top=n.z>.6;vec3 ld=KEY*R;vec2 slant=ld.xy/max(ld.z,.35);
 vec3 base=vec3(.30,.29,.33);float ro=.42,sh=1.,flatc=0.;vec3 pic=vec3(0);float isPic=0.;
 float line=n1(G.y*.55)+.6*n1(G.y*1.7);float fine=1.-smoothstep(.6,2.2,fwidth(G.y));
 if(kind<4&&gap>0.&&top){float s=8.+gap*.17;vec2 q=L.xy+slant*gap;sh*=1.-.80*box(q,vec2(664.,Yh),s);sh*=1.-.45*exp(-gap/90.);}
 if(kind==0){base=vec3(.20,.19,.22);if(top){float d=rr(L.xy,vec2(640.,Yh-24.),12.);float aa=max(fwidth(d),.6);isPic=1.-smoothstep(-aa,aa,d);vec2 uv=vec2(L.x/1280.+.5,pv.x+pv.y*(.5-L.y/(2.*Yh-48.)));pic=texture(T,uv).rgb;
   float bd=rr(L.xy-B[0].xy,B[0].zw,BZ[0].x);pic*=mix(1.,smoothstep(-4.,3.,bd)*.6+.4,step(.5,BZ[0].y));pic*=1.-.45*BZ[0].y/18.*smoothstep(16.,0.,bd)*step(0.,bd);
   ro=.38;l.z*=1.;base*=1.-.6*smoothstep(5.,0.,abs(d-2.));
   /* the way the light takes on the page: from the button to the rim, along the rim to the glass rod */
   float run=0.,g=1e4,at=0.;for(int i=0;i<4;i++){vec2 e=A[i+1]-A[i];float m=length(e);if(m<.5)continue;float t=clamp(dot(L.xy-A[i],e)/(m*m),0.,1.);float q=length(L.xy-A[i]-e*t);if(q<g){g=q;at=run+t*m;}run+=m;}
   float on=smoothstep(head+8.,head-8.,at)*lit,hd=exp(-pow((at-head)/70.,2.))*lit;k3+=(K*.8+.2)*(on*.75*exp(-g/7.)+hd*1.1*exp(-g/16.))+vec3(1)*(on*.6+hd)*smoothstep(4.5,2.,g);
   if(press>0.)k3+=K*press*exp(-pow((bd-(1.-press)*90.)/14.,2.))*1.0;}}
 else if(kind==1){base=vec3(.20,.195,.215);ro=.42;if(top){for(int i=0;i<9;i++){if(i>=nb)break;vec2 c=L.xy-B[i].xy;float d=rr(c,B[i].zw+5.,BZ[i].x+5.),z=BZ[i].y;float a=max(fwidth(d),.7);float in_=1.-smoothstep(-a,a,d);
    base=mix(base,vec3(.085,.08,.10),in_);l.xy+=in_*normalize(c/(B[i].zw)+1e-4)*smoothstep(-9.,0.,d)*-.7;base+=.35*smoothstep(2.5,.5,abs(d-1.5));
    vec2 q=c+slant*(z+6.);sh*=1.-.72*box(q,B[i].zw,5.+z*.16)*smoothstep(0.,12.,z);}
   float gr=rr(L.xy,vec2(642.,Yh-22.),20.);base*=1.-.55*smoothstep(3.,1.,abs(gr));}}
 else if(kind==2){base=vec3(.085,.095,.15);ro=.40;if(top){vec2 uv=vec2(L.x/1328.+.5,.5-L.y/(2.*Yh));vec3 t=texture(T,uv).rgb;float y=Yh-L.y;float hl=smoothstep(row.x-3.,row.x+3.,y)*smoothstep(row.y+3.,row.y-3.,y)*row.z*smoothstep(-655.,-650.,L.x)*smoothstep(row.w+60.,row.w-60.,L.x);
   k3+=t*(.92+.5*hl)+K*hl*.42;float e=max(max(t.r,t.g),t.b);sh=mix(sh,1.,.0);base*=1.-.7*e;float gr=rr(L.xy,vec2(646.,Yh-18.),20.);base*=1.-.6*smoothstep(3.,1.,abs(gr));}}
 else if(kind==3){base=vec3(.40,.39,.44);ro=.34;sh=mix(sh,1.,.25);if(top){vec2 uv=vec2(L.x/1328.+.5,.5-L.y/(2.*Yh)),e=vec2(1.3/1328.,.65/Yh);float kh=Yh/424.;vec4 t=texture(T,uv);base=t.rgb;k3+=t.rgb*smoothstep(.72,.9,min(t.r,min(t.g,t.b)))*.42;float hx=texture(U,uv+vec2(e.x,0)).r-texture(U,uv-vec2(e.x,0)).r,hy=texture(U,uv-vec2(0,e.y)).r-texture(U,uv+vec2(0,e.y)).r;l.xy-=vec2(hx,hy)*2.6;
   sh*=.55+.45*smoothstep(.0,.55,texture(U,uv).r);
   for(int i=0;i<3;i++){vec2 c=vec2(604.,(262.-float(i)*262.)*kh);float d=length(L.xy-c);float a=led[i];k3+=(vec3(.22,.9,.62)*.9*(1.-a)+(K*.5+.6)*1.3*a)*(smoothstep(13.,10.,d)+.55*exp(-d/26.)*(.35+a));float rb=rr(L.xy-vec2(0.,c.y),vec2(632.,122.*kh),16.);k3+=K*a*(.9*smoothstep(4.,1.,abs(rb))+.13*step(rb,0.));}}}
 else if(kind==4){vec2 uv=vec2(clamp(G.x,B[0].x-B[0].z+2.,B[0].x+B[0].z-2.)/1280.+.5,pv.x+pv.y*(.5-clamp(G.y,B[0].y-B[0].w+2.,B[0].y+B[0].w-2.)/(2.*Yh-48.)));pic=texture(T,uv).rgb;isPic=1.;if(!top){flatc=1.;}}
 else if(kind==5){base=vec3(.72,.71,.74);ro=.16;}
 else if(kind==6){base=vec3(.55,.62,.68);ro=.05;float d=abs(G.z-pul.x);k3+=(K*.75+.25)*(.16+pul.y*(1.5*exp(-d/90.)+.35))+vec3(1)*pul.y*exp(-d/40.);}
 else if(kind==7){pic=texture(T,vec2(L.x/H.x*.5+.5,.5-L.y/H.y*.5)).rgb;isPic=1.;if(!top)pic=vec3(.86);}
 if(top&&kind<4){float dc=length(L.xy-vec2(636.,Yh-28.));k3+=K*wamp*(1.1*exp(-pow((dc-wave)/80.,2.))+.10*smoothstep(wave,wave-300.,dc));
   if(kind>0){vec2 c=abs(L.xy)-vec2(636.,Yh-28.);float hd=length(c);base=mix(base,vec3(.03),smoothstep(13.,11.,hd));base+=.5*smoothstep(3.,1.,abs(hd-13.5));}}
 if(fine>0.&&kind<4)l.y+=(line-.8)*.05*fine;
 vec3 N=normalize(R*normalize(l));vec3 r=normalize(reflect(-V,N)+Q*vec3(.00062,.00078,.0003));vec3 lp=vec3(-700.,1150.,1500.)-Q;float far=dot(lp,lp)/3.6e6;vec3 kd=lp/sqrt(dot(lp,lp));float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
 float df=max(dot(N,kd),0.)/mix(1.,far,.8);vec3 dif=vec3(1.,.97,.94)*df*sh*.95+vec3(.20,.20,.26)*mix(.6,1.,sh);
 vec3 metal=base*(dif*.72+env(r,ro)*1.15*mix(.45,1.,sh))+env(r,ro)*fr*.35;
 vec3 face=pic*mix(1.,mix(.80,1.03,df)*mix(.72,1.,sh),flatc>.5?1.:step(3.5,float(kind))*.8);if(flatc>.5)face=face*.55+env(r,.22)*.32;
 face+=env(r,.06)*(.035+.6*fr)*smoothstep(.985,.90,nv);
 vec3 c=mix(metal,face,isPic)+k3;c=mix(c,1.-exp(-c*1.25),smoothstep(.75,1.4,max(c.r,max(c.g,c.b)))*(1.-isPic));o=vec4(c,1);}`;
const FLAT=`layout(location=0) in vec4 a;uniform vec4 C;uniform vec2 W;out vec2 u;uniform float z;void main(){u=a.zw*1.42;vec2 p=C.xy+u*C.zw;gl_Position=vec4(p.x*2./W.x-1.,1.-p.y*2./W.y,z,1);}`;
const GLOW=`in vec2 u;uniform vec4 q;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){float d=length(u);float a=q.a<0.?-q.a*pow(max(0.,1.-d),1.6):q.a*(exp(-d*d*22.)+.35*exp(-d*d*4.))*smoothstep(1.,.7,d);a+=(h(gl_FragCoord.xy)-.5)/200.*step(.01,a);o=vec4((q.a<0.?q.rgb:mix(q.rgb,vec3(1),exp(-d*d*60.)))*a,0.);}`;
const make=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);const at={};return{p,on(){gl.useProgram(p)},at:k=>at[k]??(at[k]=gl.getUniformLocation(p,k)),f(k,...v){gl['uniform'+v.length+'f'](this.at(k),...v)},i(k,v){gl.uniform1i(this.at(k),v)},v2(k,v){gl.uniform2fv(this.at(k),v)},v4(k,v){gl.uniform4fv(this.at(k),v)},m(k,v){gl.uniformMatrix3fv(this.at(k),false,v)}}};
const solid=make(VS,FS),glow=make(FLAT,GLOW);
const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);[[0,4,0],[1,3,16],[2,2,28]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
/* ---- pictures and drawn plates */
const an=gl.getExtension('EXT_texture_filter_anisotropic'),tex=s=>{const t=gl.createTexture();return fill(t,s)};
function fill(t,s){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,s);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
let T=[],first=true,Y=424;const load=(i,done)=>{if(T[i]){if(T[i].ok)done?.();return}const t=T[i]={ok:false},m=i===0&&first?pic:new Image();if(i===0&&!first)m.src=src(0);if(i===0)first=false;if(i)m.src=src(i);const put=()=>{if(T[i]!==t)return;t.tex=tex(m);t.ok=true;done?.();kick()};(m.decode?m.decode():Promise.reject()).then(put,()=>{if(m.complete&&m.naturalWidth)put();else{m.onload=put;m.onerror=()=>{T[i]=null}}})};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:false})]};
let phone=innerWidth<=900;const JET='ShJet,ui-monospace,Menlo,Consolas,monospace',HUE={'^':'#ff8a73','@':'#ffc83d','~':'#5fd9ae'};
/* code: ^word is a word of the language, @word a name, ~word a value */
function code(i){const[c,x]=canvas(1328,Math.round(Y*2)),s=SHOW[i],size=phone?57:34,lh=phone?80:50,top=phone?24:24;x.fillStyle='#000';x.fillRect(0,0,1328,Y*2);x.textBaseline='middle';
 const put=(txt,X)=>txt.split('\n').forEach((l,j)=>{const YY=top+lh*(j+.5);if(YY>c.height-18)return;let cx=X;x.font=`500 ${size}px ${JET}`;for(const w of l.split(/([\^@~][#\w]+)/)){const h=HUE[w[0]];x.fillStyle=h||'#eceaf4';const t=h?w.slice(1):w;x.fillText(t,cx,YY);cx+=x.measureText(t).width}});
 put(s.c,54);if(!phone)put(s.b,900);return c}
const rowOf=j=>{const lh=phone?80:50,top=24;return[top+lh*j+4,top+lh*(j+1)-4]};
function tile(i){const[c,x]=canvas(640,160);x.fillStyle='#fbfaf7';x.fillRect(0,0,640,160);x.fillStyle='#17a673';x.beginPath();x.arc(82,80,42,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=12;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(62,82);x.lineTo(77,97);x.lineTo(103,65);x.stroke();x.fillStyle='#17131a';let z=72;do x.font=`700 ${z}px Instrument,system-ui,sans-serif`;while(x.measureText(view(i).a).width>465&&(z-=2));x.textBaseline='middle';x.fillText(view(i).a,148,84);return c}
/* the server: three units in a frame, drawn once as colour and as height */
function server(){const k=Y/424,HT=Math.round(Y*2),[c,x]=canvas(1328,HT),[d,y]=canvas(1328,HT),f=Math.min(1,k*1.08);x.fillStyle='#4c4a50';x.fillRect(0,0,1328,HT);y.fillStyle='#8c8c8c';y.fillRect(0,0,1328,HT);
 const mark=(i,X,Y)=>{x.save();x.translate(X,Y);x.strokeStyle='#fbfaff';x.lineWidth=8;x.lineCap=x.lineJoin='round';x.beginPath();if(i===0){x.moveTo(-40,-18);x.lineTo(40,-18);x.moveTo(18,-38);x.lineTo(40,-18);x.lineTo(18,2);x.moveTo(40,26);x.lineTo(-40,26);x.moveTo(-18,8);x.lineTo(-40,26);x.lineTo(-18,44)}else if(i===1){x.ellipse(0,-30,40,14,0,0,7);x.moveTo(-40,-30);x.lineTo(-40,30);x.ellipse(0,30,40,14,0,Math.PI,0,true);x.lineTo(40,-30);x.moveTo(-40,0);x.ellipse(0,0,40,14,0,Math.PI,0,true)}else{x.roundRect(-42,-36,84,72,10);x.moveTo(-32,24);x.lineTo(-10,-4);x.lineTo(8,16);x.lineTo(20,4);x.lineTo(34,24)}x.stroke();x.restore()},both=(X,Y,w,h,r,a,b)=>{for(const[g,f]of[[x,a],[y,b]])if(f){g.fillStyle=f;g.beginPath();g.roundRect(X,Y,w,h,r);g.fill()}},W=[['Requests','a page is asked for'],['Database','what must be kept'],['Files','pictures and pages']];
 W.forEach(([a,b],i)=>{const Y=(40+i*262)*k;both(26,Y-6*k,1276,256*k,22,'#1b1a1f','#202020');both(32,Y,1264,244*k,16,'#5d5b62','#c8c8c8');const tw=phone?760:640,gw=1264-tw-70;
  both(58,Y+26*k,gw,192*k,10,'#26242b','#5a5a5a');for(let j=0;j<Math.floor(gw/62);j++){const X=66+j*62;both(X,Y+34*k,54,176*k,6,'#4d4a56','#b4b4b4');for(let q=0;q<5;q++)both(X+10,Y+(48+q*20)*k,34,10*k,5*k,'#0c0b0e','#161616');both(X+12,Y+168*k,30,28*k,5,'#3a3742','#7a7a7a')}
  x.textAlign='right';x.textBaseline='alphabetic';x.fillStyle='#fbfaff';x.font=`700 ${(phone?92:62)*f}px Instrument,system-ui,sans-serif`;x.fillText(a,phone?1190:1075,Y+(phone?112:86)*k);x.fillStyle='#dedae6';x.font=`500 ${(phone?56:38)*f}px Instrument,system-ui,sans-serif`;x.fillText(b,phone?1190:1075,Y+(phone?186:136)*k);
  if(!phone)mark(i,1155,Y+(i?122:88));
  both(1252,Y+122*k-16,32,32,16,'#17151a','#3c3c3c')});return[c,d]}
let srvT,srvH;const slots=[{i:-1},{i:-1}];
let seenV=[];const view=i=>{if(!small)return SHOW[i];const Q=POCKET[i],k=1280/485,v=(2*Y-48)/k,y0=Math.min(Q.y(v),Math.max(0,Q.h-v));if(seenV[i]?.v===v)return seenV[i];const on=p=>p[1]>=y0+1&&p[1]+p[3]<=y0+v-3,at=p=>[p[0]*k,(p[1]-y0)*k,p[2]*k,p[3]*k,p[4]*k],b=Q.B.filter(on).at(-1)||Q.B[0];return seenV[i]={v,k:SHOW[i].k,B:at(b),a:b[5],P:Q.P.filter(on).map(p=>[...at(p),p[5]]),pv:[y0/Q.h,v/Q.h]}};
const prep=i=>{let s=slots.find(s=>s.i===i);if(s)return s;s=slots.find(s=>s.i!==cur)||slots[0];s.i=i;s.code=s.code?fill(s.code,code(i)):tex(code(i));s.tile=s.tile?fill(s.tile,tile(i)):tex(tile(i));return s};
/* ---- where things stand */
let tight=false,low=false,W=1,HH=1,dpr=1,shut={x:0,y:0,s:1},open={x:0,y:0,s:1,yaw:-.5,pitch:.55,gap:440},cur=0,sharp=1;
const D=6500,Z=[0,-24,-56,-82],DEEP=[22,30,24,50],mul=(a,b)=>{const m=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)m.push(a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]);return m};
const rot=(yaw,pitch)=>{const c=Math.cos(yaw),s=Math.sin(yaw),C=Math.cos(pitch),Q=Math.sin(pitch);return mul([1,0,0,0,C,Q,0,-Q,C],[c,0,-s,0,1,0,s,0,c])};
const spot=(m,p,v)=>{const z0=p[2]+66,q=[0,1,2].map(r=>m[r]*p[0]+m[3+r]*p[1]+m[6+r]*z0);q[2]-=66;const w=(D-q[2])/D;return[v.x+v.s*q[0]/w,v.y-v.s*q[1]/w,q[2]]};
function size(){const was=phone,ws=small,wy=Y;phone=innerWidth<=900;small=innerWidth<=600;const b=cv.getBoundingClientRect(),r=still.getBoundingClientRect();Y=small?Math.round(664*r.height/r.width):424;if(ws!==small){T=[];first=false;want=0;pend=aim=-1;load(cur,()=>{load(mod(cur+1));load(mod(cur+2))})}W=b.width;HH=b.height;dpr=Math.min(devicePixelRatio||1,2)*sharp;const w=Math.round(W*dpr),h=Math.round(HH*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 shut={x:r.left-b.left+r.width/2,y:r.top-b.top+r.height/2,s:r.width/1328};
 Object.assign(open,phone&&HH/W>.98?{yaw:-.40,pitch:.62,gap:560}:{yaw:-.50,pitch:.52,gap:420});if(small){const k=cl((HH/W-.5)/.42),mm=(a,b)=>a+(b-a)*k;Object.assign(open,{yaw:-mm(.74,.44),pitch:mm(.15,.56),gap:mm(300,500)})}
 const m=rot(open.yaw,open.pitch),v={x:0,y:0,s:1};let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<4;i++)for(const X of[-664,664])for(const y of[-Y,Y]){const[a,c]=spot(m,[X,y,Z[i]-i*open.gap],v);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,c);y1=Math.max(y1,c)}
 low=small&&HH/W<=.74;root.classList.toggle('low',low);tight=phone?HH/W<=.98:HH<470;root.classList.toggle('tight',tight);const left=r.left-b.left,right=left+r.width,A=low?[84,W-4,5,HH-7]:phone?[HH/W>.98?60:small?92:104,W-6,31,HH-4]:[left+6,Math.min(W-10,left+still.parentNode.clientWidth*0+Math.max(r.width,colW())+26),28,HH-14];
 open.s=Math.min((A[1]-A[0])/(x1-x0),(A[3]-A[2])/(y1-y0));open.x=(A[0]+A[1])/2-open.s*(x0+x1)/2;open.y=(A[2]+A[3])/2-open.s*(y0+y1)/2;
 if((was!==phone||ws!==small||wy!==Y)&&srvT){slots.forEach(s=>s.i=-1);const[c,d]=server();fill(srvT,c);fill(srvH,d);prep(cur)}}
const colW=()=>{const g=$('.hs').getBoundingClientRect(),r=still.getBoundingClientRect();return g.left-r.left-50};
/* ---- one round: it stands, comes apart, answers one press, and turns shut into the next */
const TA=.7,TB=1.32,TC=3.15,TD=3.87;const hold=()=>small?-2:0;let t=hold(),dir=1,from=1,swapped=false,run=!calm,seen=true,ready=false,raf=0,last=0,mx=0,my=0,px=0,py=0,want=0;
const S={};function state(){let o=[0,0,0,0],e=0,yaw=0,pitch=0,ck=-1;
 if(t<TA);else if(t<TB){const x=t-TA;o=[0,1,2,3].map(i=>settle((x-(3-i)*.045)/.46));e=io(x/.56)}else if(t<TC){o=[1,1,1,1];e=1;ck=t-TB}
 else{const x=(t-TC)/(TD-TC);if(x<.44){const y=x/.44,c=from*(1-io(y*1.08));o=[c,c,c,c];e=c;yaw=mix(open.yaw*from,-dir*Math.PI/2,y*y)-open.yaw*e}else yaw=dir*Math.PI/2*(1-settle((x-.44)/.56))}
 S.o=o;S.e=e;S.yaw=yaw+open.yaw*e;S.pitch=open.pitch*e;S.ck=ck;return S}
const box=([x,y,w,h])=>[x+w/2-640,Y-24-y-h/2,w/2,h/2];
function draw(){if(!T[cur]?.ok)return;const s=state(),q=view(cur),sl=prep(cur),K=q.k,m=rot(s.yaw+mx*.10*(1-.4*s.e),s.pitch+my*.07),v={x:mix(shut.x,open.x,s.e),y:mix(shut.y,open.y,s.e),s:mix(shut.s,open.s,s.e)},z=Z.map((a,i)=>a-i*open.gap*s.o[i]),ck=s.ck;
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(vao);
 const light=(x,y,rx,ry,col,a,dz=-1)=>{glow.on();glow.f('W',W,HH);glow.f('C',x,y,rx,ry);glow.f('q',...col,a);glow.f('z',dz);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)};
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);light(v.x+(phone?0:20),HH*.5,Math.min(shut.x*1.12,W*.62),HH*.5,K.map(x=>x*.75+.18),-.22);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 /* the press, and where the light is */
 const c=ck<0?9:ck,bb=box(q.B),lift=18*s.o[1]*(ck<0&&t<TC?1:1),down=c<9?ss(0,.10,c)*(1-ss(.16,.34,c)):0,way=[[bb[0],bb[1]]],R=652,Tp=Y-12,Ye=Y-28;
 {const dr=640-bb[0],du=Y-24-bb[1],dd=Y-24+bb[1];if(du<=dr&&du<=dd)way.push([bb[0],Tp],[636,Tp],[636,Ye]);else if(dr<=dd)way.push([R,bb[1]],[R,Ye],[636,Ye]);else way.push([bb[0],-Tp],[R,-Tp],[R,Ye])}
 let len=0;for(let i=1;i<way.length;i++)len+=Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);
 const back=z[0]-20,zS=z[3],go=c<.98?mix(back,z[1],ss(.42,.52,c))+(z[2]-z[1])*ss(.56,.64,c)+(zS-z[2])*ss(.82,.92,c):mix(zS,back,ss(1.14,1.30,c)),pow=c<9?(c>.40&&c<1.36?1:0):0;
 const head=c<1?len*ss(.08,.44,c):len*(1-ss(1.26,1.44,c)),lit=c<9?(c<.6?ss(.06,.12,c)*(1-ss(.5,.7,c)*.65):c<1.26?.35:mix(.9,0,ss(1.42,1.62,c))):0;
 solid.on();solid.m('R',m);solid.f('S',v.x,v.y,v.s,1);solid.f('W',W,HH);solid.f('D',D);solid.f('K',...K);solid.f('Yh',Y);solid.f('pv',...(q.pv||[0,1]));solid.i('T',0);solid.i('U',1);solid.f('head',head);solid.f('lit',lit);solid.f('row',0,0,0,0);solid.f('led',0,0,0);solid.f('pul',go,pow);
 solid.v2('A[0]',[0,1,2,3,4].flatMap(i=>way[Math.min(i,way.length-1)]));
 const bind=(a,u=0)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,a)};
 const slab=(kind,x,y,zz,hx,hy,r,deep,edge)=>{solid.i('kind',kind);solid.f('H',hx,hy,r,deep);solid.f('P',x,y,zz);solid.f('E',edge);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)};
 const waveAt=(a,b)=>{solid.f('wave',ss(a,a+.5,c)*1500);solid.f('wamp',c<9?ss(a,a+.05,c)*(1-ss(a+.2,a+.5,c))*b:0)};
 /* the page */
 bind(T[cur].tex);waveAt(9,0);const pz=lift*(1-down*1.25);solid.f('press',c<9&&c<.5?1-ss(.02,.46,c):0);solid.f('gap',0);solid.i('nb',1);solid.v4('B[0]',bb);solid.v2('BZ[0]',[q.B[4],lift]);slab(0,0,0,z[0],664,Y,34,DEEP[0],4);
 if(lift>.3){slab(4,bb[0],bb[1],z[0]+pz,bb[2],bb[3],Math.max(3,q.B[4]),Math.max(4,pz+4),2)}
 /* the answer comes up beside the button */
 const ans=ck<0?0:settle((c-1.34)/.26)*1;if(ans>0){const aw=phone?330:230,ah=aw/4,ax=cl(bb[0]+(bb[0]>0?-1:1)*30,-640+aw+24,640-aw-24),ay=bb[1]+bb[3]+ah+62>Y-24?bb[1]-bb[3]-ah-26:bb[1]+bb[3]+ah+62;bind(sl.tile);slab(7,ax,ay,z[0]+4+70*ans,aw*mix(.7,1,ans),ah*mix(.7,1,ans),20,16,5);bind(T[cur].tex)}
 /* buttons and pictures */
 const parts=[[...q.B,100],...q.P],bz=parts.map(p=>p[5]*1.15*s.o[2]*(1)+0);solid.f('gap',z[0]-DEEP[0]-z[1]);solid.i('nb',parts.length);solid.v4('B[0]',parts.flatMap(box));solid.v2('BZ[0]',parts.flatMap((p,i)=>[p[4],bz[i]]));waveAt(.50,1);slab(1,0,0,z[1],664,Y,34,DEEP[1],4);
 parts.forEach((p,i)=>{const b=box(p),hit=i===0?ss(.5,.56,c)*(1-ss(.62,.8,c))*26:0,h=bz[i]-(c<9?hit:0);solid.v4('B[0]',b);slab(4,b[0],b[1],z[1]-2+h,b[2],b[3],Math.max(3,p[4]),14,2.5);if(h>14)slab(5,b[0],b[1],z[1]-10+h,5,5,5,h,1)});
 /* code */
 const r0=(c-.62)/.075,ri=Math.floor(r0),ra=c<9&&r0>=0&&c<1.24?1-ss(.98,1.24,c):0,rw=rowOf(cl(ri,0,3));bind(sl.code);solid.f('gap',z[1]-DEEP[1]-z[2]);waveAt(.60,.7);solid.f('row',rw[0],rw[1],ra,mix(-600,phone?664:240,cl(r0-cl(ri,0,3))));slab(2,0,0,z[2],664,Y,34,DEEP[2],4);
 /* server */
 bind(srvT);bind(srvH,1);solid.f('gap',z[2]-DEEP[2]-z[3]);waveAt(.88,.9);const b_=(a,b)=>c<9?ss(a,a+.05,c)*(1-ss(b,b+.22,c)):0;solid.f('led',b_(.90,1.02),b_(.98,1.14),b_(1.05,1.12)*.5);slab(3,0,0,z[3],664,Y,34,DEEP[3],5);
 /* four rods hold it together; the glass one carries the light */
 const deep=back-z[3];if(deep>90)for(const[x,y]of[[-636,Ye],[-636,-Ye],[636,-Ye],[636,Ye]])slab(x>0&&y>0?6:5,x,y,back,x>0&&y>0?9:7,x>0&&y>0?9:7,x>0&&y>0?9:7,deep,1);
 if(pow&&deep>90){const p=spot(m,[636,Ye,go],v),w=(D-p[2]),n=((D+5400)*w-2*(D+5000)*400)/(D+4600)/w,r=70*v.s*2.2;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);gl.depthMask(false);light(p[0],p[1],r,r,K,.95,n-.012);gl.depthMask(true);gl.disable(gl.BLEND)}
 /* the names of the layers */
 const show=calm?1:cl((s.o[0]-.8)*6)*(t<TC?1:0),on=c>8||calm?-1:c<.46?0:c<.62?1:c<.88?2:c<1.2?3:0;wide=LB.map(e=>e.offsetWidth);LB.forEach((e,i)=>{const p=spot(m,[-664,i?Y:-Y,z[i]],v);e.style.opacity=show*(on<0||on===i?1:.5);e.classList.toggle('on',on===i);const w=wide[i];if(low){e.style.opacity=show*(on<0?+(i===0):+(on===i));e.style.transform=`translate(9px,${HH/2}px) translateY(-50%)`;return}e.style.transform=!i?`translate(${Math.max(8,p[0]-14)}px,${p[1]+9}px)`:`translate(${Math.max(8,p[0]-(phone?6:16)-w)}px,${p[1]+(tight&&i===1?15:phone?0:8)}px) translateY(-100%)`})}
/* ---- time */
let aim=-1,pend=-1;const next=()=>aim>=0?aim:mod(cur+dir),turn=d=>{want=0;dir=d;const s=state();from=t<TC?s.e:0;if(calm){if(T[next()]?.ok){cur=next();say(cur);prep(cur);draw()}else{load(next(),()=>turn(d))}return}if(!T[next()]?.ok){want=d;load(next());return}t=TC;swapped=false};
function step(dt){const ez=Math.min(1,dt*9);mx+=(px-mx)*ez;my+=(py-my)*ez;if(want&&T[mod(cur+want)]?.ok)turn(want);if(pend>=0&&t<TC&&T[pend]?.ok){aim=pend;pend=-1;turn(aim>cur?1:-1)}
 const still_=!run&&t>=TB&&t<TC&&t+dt>=TC;if(still_){t=TC-.001;return Math.abs(px-mx)+Math.abs(py-my)>.002}
 if(t<TC&&t+dt>=TC){if(!T[mod(cur+1)]?.ok){load(mod(cur+1));t=TC-.001;return true}dir=1;from=1;swapped=false}
 t+=dt;if(t>=TC&&!swapped&&t>TC+(TD-TC)*.44){swapped=true;cur=next();aim=-1;say(cur);prep(cur);setTimeout(()=>{load(mod(cur+1));load(mod(cur+2))},60)}if(t>=TD){t=hold();setTimeout(()=>{const n=mod(cur+1);if(ready&&t<TA)prep(n)},30)}return true}
let slow=.016,frames=0;function tick(n){raf=0;const raw=(n-last)/1000||0;last=n;if(raw>.002&&raw<1){slow=slow*.85+raw*.15;if(++frames>14&&slow>.034&&sharp>.5){sharp*=.75;frames=0;slow=.02;size()}}const busy=step(Math.min(.25,raw));draw();if(busy&&seen&&!document.hidden)kick()}
function kick(){if(!raf&&ready&&!calm)raf=requestAnimationFrame(tick);else if(calm&&ready)draw()}
const wake=()=>{if(!raf)last=performance.now();kick()};
L.forEach((x,i)=>x.firstElementChild.onclick=()=>{if(i===cur&&t<TC)return;if(calm){const f=()=>{cur=i;say(i);prep(i);draw()};T[i]?.ok?f():load(i,f);return}pend=i;load(i);wake()});
/* pausing leaves it open, so there is something to look at */
stop.hidden=calm;stop.onclick=()=>{run=!run;stop.textContent=run?'Pause':'Play';if(run&&t>TC-.01&&t<TC){t=TC-.002}wake()};
let x0=null,y0=0,done=false;cv.addEventListener('pointerdown',e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;done=false});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();if(e.pointerType==='mouse'){px=cl((e.clientX-b.left-shut.x)/(shut.s*664),-1,1);py=cl((e.clientY-b.top-shut.y)/(b.height/2),-1,1);wake()}if(x0!==null&&!done&&Math.abs(e.clientX-x0)>30){done=true;turn(e.clientX<x0?1:-1);wake()}});
cv.addEventListener('pointerup',e=>{if(x0!==null&&!done&&Math.abs(e.clientY-y0)<12){turn(1);wake()}x0=null});for(const k of['pointercancel','pointerleave'])cv.addEventListener(k,()=>{x0=null;px=py=0;wake()});
document.addEventListener('visibilitychange',wake);new IntersectionObserver(E=>{seen=E.at(-1).isIntersecting;wake()}).observe(cv);
const fonts=Promise.race([Promise.all([document.fonts.load(`500 40px ShJet`,'Ab'),document.fonts.load('700 40px Instrument','Ab')]).catch(()=>{}),new Promise(r=>setTimeout(r,700))]);
load(0,()=>fonts.then(()=>{if(!gl.getProgramParameter(solid.p,gl.LINK_STATUS)){root.classList.add('off');console.warn(gl.getProgramInfoLog(solid.p));return}root.classList.add('on');size();const[c,d]=server();srvT=tex(c);srvH=tex(d);if(calm)t=TB+.001,t=TC-.001;ready=true;draw();still.style.visibility='hidden';last=performance.now();wake();setTimeout(()=>{load(1);load(2);load(N-1)},60);new ResizeObserver(()=>{size();draw()}).observe(cv)}));
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;still.style.visibility='';root.classList.remove('on');root.classList.add('off')});
if(location.hash==='#gate-test')window.GATE={hold(){ready=false;cancelAnimationFrame(raf);raf=0;t=0;cur=0;say(0);swapped=false},run(s){for(let i=0;i<Math.round(s*60);i++)step(1/60);draw()},point(x,y){px=mx=x;py=my=y},get t(){return t},set t(x){t=x},get cur(){return cur},get run_(){return run},get slow(){return slow},get sharp(){return sharp},pick(i){cur=i;say(i);prep(i);draw()},load,T};
}}
