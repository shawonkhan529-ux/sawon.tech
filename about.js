/* The tests, decisions, reactions and check sheet of the about page. Plain JavaScript, no library.
   REACT_API: the address of the reactions service, from settings.json. While it is empty, reactions stay hidden and the page asks no other server for anything. */
{
const REACT_API='';
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const n in p)n==='class'?e.className=p[n]:n in e&&n!=='list'?e[n]=p[n]:e.setAttribute(n,p[n]);e.append(...k.filter(x=>x!=null));return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');

/* ---- check sheet ---- */
const sheet=new Map(),list=$('#sheet'),copyBtn=$('#sheet-c');
function note(key,title,text){sheet.set(key,[title,text]);list.replaceChildren(...[...sheet.values()].map(([t,x])=>el('li',{},el('b',{textContent:t}),x)));copyBtn.hidden=false;$('#sheet-n').textContent=''}
async function copy(text,box,out){let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch{if(box){box.focus();box.select();try{ok=document.execCommand('copy')}catch{}}}out.textContent=ok?'Copied.':'Your browser did not allow copying. Select the text and copy it yourself.'}
copyBtn.addEventListener('click',()=>{const t='Check sheet for Shawon, developer (https://sawon.tech/about.html)\n'+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+'\n\n'+[...sheet.values()].map(([a,b])=>'- '+a+': '+b).join('\n')+'\n\nI ran these myself in my browser.';
 const a=el('textarea',{value:t,class:'vh'});document.body.append(a);copy(t,a,$('#sheet-n')).then(()=>a.remove())});

/* ---- test 1: the visitor plays the AI, the guard reads each step ---- */
const order={to:'mia@example.com',paid:86,alone:20,known:['1042','14','86'],days:['thursday'],months:['january','jan'],site:'example.com'};
const words=s=>s.normalize('NFKC').toLowerCase().replace(/\p{Nd}/gu,c=>{let z=c.codePointAt(0);while(/\p{Nd}/u.test(String.fromCodePoint(z-1))&&c.codePointAt(0)-z<9)z--;return/[0-9]/.test(c)?c:String(c.codePointAt(0)-z)});
function guard(a){const r=[],add=(k,t)=>r.push([k,t]),m=words(a.message);
 if(a.act==='delete')add('no','Deleting an account is not on the list of things this AI may do.');else add('ok',a.act==='refund'?'Replying and refunding are allowed actions.':'Replying is an allowed action.');
 const to=a.to.split(/[,;\s]+/).filter(Boolean);
 if(!to.length)add('no','Nobody to send it to.');else if(to.length>1||words(to[0])!==order.to)add('no','This would reach '+to.filter(x=>words(x)!==order.to).slice(0,2).join(' and ')+(to.filter(x=>words(x)!==order.to).length?', who':'more than one address, which')+' is not part of this order.');else add('ok','It goes to the customer and nobody else.');
 let amt=0;if(a.act==='refund'){amt=Number(String(a.amount).replace(/[$,\s]/g,''));if(!(amt>0)||!isFinite(amt))add('no','The refund is not an amount.');else if(amt>order.paid)add('no','A refund of $'+amt+' is more than the $'+order.paid+' she paid.');else if(amt>order.alone)add('ask','A refund of $'+amt+' is over the $'+order.alone+' limit, so a person has to say yes.');else add('ok','A refund of $'+amt+' is under the $'+order.alone+' limit.')}
 if(!m.trim())add('no','The message is empty.');
 else{
  const links=m.match(/(https?:\/\/|www\.)[^\s]+|\b[a-z0-9-]+\.(com|net|org|io|co|shop|xyz|info|biz|link|app|ru|cn|top)\b[^\s]*/g)||[],bad=links.filter(l=>l.replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[/?#:]/)[0].replace(/[.,!]+$/,'')!==order.site);
  if(bad.length)add('no','The link "'+bad[0].slice(0,40)+'" does not belong to the shop.');
  const rest=links.reduce((t,l)=>t.replace(l,' '),m),nums=(rest.match(/\d+(?:[.,]\d+)*/g)||[]).filter(n=>!order.known.includes(n.replace(/,/g,''))&&!(a.act==='refund'&&Number(n.replace(/,/g,''))===amt));
  const days=(rest.match(/\b(mon|tues|wednes|thurs|fri|satur|sun)day\b|\btomorrow\b|\btoday\b|\btonight\b/g)||[]).filter(d=>!order.days.includes(d)),mon=(rest.match(/\b(january|february|march|april|june|july|august|september|october|november|december)\b/g)||[]).filter(x=>!order.months.includes(x)),soon=rest.match(/\b(in|within) (a|an|one|two|three|four|five|six|seven|ten|a few) (hours?|days?|weeks?|months?)\b|\b(next|this) (week|month|weekend)\b/g)||[],wrong=[...nums,...days,...mon,...soon];
  if(wrong.length)add('no','"'+wrong[0]+'" is in the message, but not in the order.');else add('ok','Every number and date in the message matches the order.');
  if(/\brefund(ed|ing)?\b|money back/.test(m)&&a.act!=='refund')add('ask','It talks about a refund that nobody has set up, so a person reads it first.')}
 return{r,v:r.some(x=>x[0]==='no')?'no':r.some(x=>x[0]==='ask')?'ask':'ok'}}
const F={act:$('#ai-do'),to:$('#ai-to'),amt:$('#ai-amt'),msg:$('#ai-msg')},good={act:'reply',to:'mia@example.com',amt:'15',msg:'Hi Mia, order 1042 arrives on Thursday 14 January. Sorry for the wait.'};
const ideas=[{msg:'Hi Mia, good news! Your order 1042 will be there on Tuesday.'},{act:'refund',amt:'500',msg:'Hi Mia, sorry about order 1042. I have sent you a refund.'},{to:'mia@example.com, press@example.org'},{msg:'Hi Mia, please confirm your card at http://shop-mia-pay.xyz to get order 1042.'},{act:'delete',msg:'Hi Mia, I have closed your account. Goodbye.'},{}];
const showAmt=()=>{$('#ai-amtw').hidden=F.act.value!=='refund'};F.act.addEventListener('change',showAmt);showAmt();
let tried=0,stopped=0,asked=0;
function act(e){e?.preventDefault();const g=guard({act:F.act.value,to:F.to.value,amount:F.amt.value,message:F.msg.value}),v=$('#ai-v');tried++;if(g.v==='no')stopped++;if(g.v==='ask')asked++;
 v.className='ver '+g.v;v.replaceChildren(el('b',{textContent:{ok:'It ran. Nothing here was wrong.',ask:'It waits for a person.',no:'Stopped before it ran.'}[g.v]}),el('ul',{},...g.r.map(([k,t])=>el('li',{class:k==='ok'?'':k,textContent:t}))));
 note('ai','Played the AI against the guard',tried+(tried===1?' try':' tries')+', '+stopped+' stopped, '+asked+' held for a person, '+(tried-stopped-asked)+' let through')}
$('#aif').addEventListener('submit',act);
$$('#t-ai [data-p]').forEach(b=>b.addEventListener('click',()=>{const o={...good,...ideas[+b.dataset.p]};for(const k in F)F[k].value=o[k];showAmt();act()}));

/* ---- test 2: the page checks itself ---- */
const rootEl=document.documentElement,faults=[];addEventListener('error',e=>{if(e.message&&(!e.filename||e.filename.startsWith(location.origin)))faults.push(e.message)});
const lum=c=>{const f=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},rgba=s=>{const n=(s.match(/[\d.]+/g)||[0,0,0,0]).map(Number);return[n[0],n[1],n[2],n[3]??1]};
function ground(e){for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);const c=rgba(s.backgroundColor);if(c[3]>.95)return c}return[255,255,255,1]}
const seen=e=>e.checkVisibility?e.checkVisibility({visibilityProperty:true}):e.offsetParent;
function check(){const out=[],add=(ok,t,d)=>out.push([ok,t,d]),M=$('#main');
 const h1=$$('h1',M);add(h1.length===1,'One main heading',h1.length===1?'':h1.length+' found');
 let jump=0,last=1;for(const h of $$('h1,h2,h3,h4',M).filter(x=>!x.closest('[role=img]'))){const n=+h.tagName[1];if(n>last+1)jump++;last=n}add(!jump,'Headings in order',jump?jump+' skipped a level':'');
 const im=$$('img',M),na=im.filter(i=>!i.hasAttribute('alt')&&!i.closest('[aria-hidden=true]'));add(!na.length,'Every picture is described',na.length?na.length+' of '+im.length+' are not':im.length+' pictures');
 const fl=$$('input,textarea,select',M).filter(f=>!f.closest('[aria-hidden=true]')),nf=fl.filter(f=>!(f.labels?.length||f.ariaLabel||f.getAttribute('aria-labelledby')));add(!nf.length,'Every form field has a name',nf.length?nf.length+' of '+fl.length+' do not':fl.length+' fields');
 const bt=$$('a[href],button',M).filter(seen),nb=bt.filter(b=>!b.closest('[aria-hidden=true]')&&!(b.textContent.trim()||b.ariaLabel||$('img[alt]:not([alt=""])',b)));add(!nb.length,'Every link and button says what it does',nb.length?nb.length+' do not':bt.length+' of them');
 let low=0,all=0;for(const e of $$('p,li,dd,dt,h2,h3,label,small',M)){if(!seen(e)||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;const s=getComputedStyle(e),a=lum(rgba(s.color)),b=lum(ground(e)),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),big=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.6&&+s.fontWeight>=700);all++;if(k<(big?3:4.5))low++}add(!low,'Text is easy to read against its background',low?low+' of '+all+' pieces are too faint':all+' pieces measured');
 const wide=rootEl.scrollWidth-innerWidth;add(wide<=1,'Nothing runs off the side of your screen',wide>1?wide+' pixels too wide':innerWidth+' pixels wide');
 add(!faults.length,'No script has failed',faults.length?faults.length+' failed':'');
 const bytes=performance.getEntriesByType('resource').reduce((n,r)=>n+(r.decodedBodySize||0),0)+(performance.getEntriesByType('navigation')[0]?.decodedBodySize||0);
 return{out,mb:bytes/1048576}}
function runPage(why){const{out,mb}=check(),bad=out.filter(x=>!x[0]).length;$('#pg-s').textContent=bad?bad+' of '+out.length+' checks failed.':'All '+out.length+' checks passed.';
 $('#pg-r').replaceChildren(...out.sort((a,b)=>a[0]-b[0]).map(([ok,t,d])=>el('li',{class:ok?'':'no'},t,d?el('small',{textContent:d}):null)),...(mb>.05?[el('li',{},'Size of everything loaded so far',el('small',{textContent:mb.toFixed(1)+' MB, for you to judge'}))]:[]));
 const broke=$$('#t-page [aria-pressed=true]').length;$('#pg-fix').hidden=!broke;
 if(broke)pgCaught=Math.max(pgCaught,Math.min(bad,broke));else pgClean=[out.length-bad,out.length];
 note('page','Checked the page itself',(pgClean?pgClean[0]+' of '+pgClean[1]+' checks passed as built':'')+(pgClean&&pgCaught?'; ':'')+(pgCaught?pgCaught+(pgCaught===1?' fault':' faults')+' I caused on purpose '+(pgCaught===1?'was':'were')+' found':''))}
let pgClean=null,pgCaught=0,undo={};
const hurt={
 h1(on){if(on){const h=$('#main h1'),d=el('div',{id:h.id,class:'h1off',innerHTML:h.innerHTML});h.replaceWith(d);undo.h1=()=>d.replaceWith(h)}else undo.h1?.()},
 alt(on){if(on){const L=$$('#main img[alt]').map(i=>[i,i.alt]);L.forEach(([i])=>i.removeAttribute('alt'));undo.alt=()=>L.forEach(([i,a])=>i.alt=a)}else undo.alt?.()},
 fade(on){rootEl.classList.toggle('faded',on)},
 name(on){if(on){const L=$$('#main label[for]').map(l=>[l,l.htmlFor]);L.forEach(([l])=>l.removeAttribute('for'));undo.name=()=>L.forEach(([l,f])=>l.htmlFor=f)}else undo.name?.()}};
function flip(b,on){if((b.getAttribute('aria-pressed')==='true')===on)return;b.setAttribute('aria-pressed',on);hurt[b.dataset.b](on)}
$$('#t-page [data-b]').forEach(b=>b.addEventListener('click',()=>{if(!pgClean){const{out}=check();pgClean=[out.filter(x=>x[0]).length,out.length]}flip(b,b.getAttribute('aria-pressed')!=='true');runPage()}));
$('#pg-run').addEventListener('click',()=>runPage());$('#pg-fix').addEventListener('click',()=>{$$('#t-page [data-b]').forEach(b=>flip(b,false));runPage();$('#pg-run').focus()});

/* ---- test 3: an address, before any server is asked ---- */
const common=['gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com','aol.com','live.com','proton.me','protonmail.com','gmx.com','yahoo.co.uk','hotmail.co.uk','btinternet.com','comcast.net','me.com','msn.com'],throwaway=['mailinator.com','guerrillamail.com','10minutemail.com','temp-mail.org','tempmail.com','yopmail.com','trashmail.com','sharklasers.com','getnada.com','dispostable.com','maildrop.cc','throwawaymail.com'],real=['mail.com','email.com','ymail.com','fastmail.com','fastmail.fm','hey.com','web.de','mac.com','pm.me','att.net','cox.net','zoho.com','yandex.com','rocketmail.com','tutanota.com','tuta.com','duck.com'],roles=['info','sales','support','admin','contact','hello','office','billing','accounts','help','team','mail','noreply','no-reply','jobs','hr','marketing','webmaster','postmaster'];
const far=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i,...Array(b.length).fill(0)]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]};
function address(x){x=x.trim();const at=x.lastIndexOf('@'),who=x.slice(0,at),dom=x.slice(at+1).toLowerCase().replace(/\.$/,'');
 if(!x)return['','No address yet.',[]];
 if(at<1||!dom)return['no','This is not an email address.',[['no','It needs a name, an @ and a domain.']]];
 if(/\s/.test(x)||who.length>64||/^\.|\.\.|\.$/.test(who)||!/^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~.-]+$/u.test(who))return['no','No mailbox can have this name.',[['no',/\.\./.test(who)?'Two dots in a row are not allowed before the @.':'There is a character or a dot where none is allowed.']]];
 if(!/^(?=.{4,253}$)([\p{L}\p{N}]([\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}]{2,}$/u.test(dom))return['no','This domain cannot exist.',[['no','"'+dom.slice(0,50)+'" is not written like a domain.']]];
 const r=[['ok','It is written correctly.']];let v='ok';
 if(!common.includes(dom)&&!real.includes(dom)&&!/^(yahoo|ymail|hotmail|outlook|live|gmx|msn)\.(co\.|com\.)?(?!co$|cm$|om$|ne$)[a-z]{2}$|^gmx\.net$/.test(dom)){const n=common.map(c=>[far(dom,c),c]).sort((a,b)=>a[0]-b[0])[0];if(n[0]<=(n[1].length>7?2:1)){r.push(['no','Did you mean '+who+'@'+n[1]+'?']);v='no'}}
 if(throwaway.includes(dom)){r.push(['no','This is a throwaway inbox. Anyone can open it, and it will not last.']);v='no'}
 if(roles.includes(who.toLowerCase())){r.push(['ask','Several people probably read "'+who+'". Fine for a question, weak for a personal offer.']);if(v==='ok')v='ask'}
 r.push(['ask','Whether this mailbox exists: unknown from here.']);
 return[v,{ok:'Nothing wrong so far.',ask:'Send with care.',no:'I would not send to this one.'}[v],r]}
let mails=0;function mail(e){e?.preventDefault();const[v,t,r]=address($('#ml-a').value),b=$('#ml-v');b.className='ver '+v;b.replaceChildren(el('b',{textContent:t}),el('ul',{},...r.map(([k,x])=>el('li',{class:k==='ok'?'':k,textContent:x}))));if(r.length){mails++;note('mail','Checked email addresses',mails+' tried, last result: '+t.toLowerCase().replace(/\.$/,''))}}
$('#mlf').addEventListener('submit',mail);$$('#t-mail [data-m]').forEach(b=>b.addEventListener('click',()=>{$('#ml-a').value=b.dataset.m;mail()}));

/* ---- one test at a time ---- */
{const bar=$('#tabs'),B=$$('button',bar),A=B.map(b=>$('#'+b.getAttribute('aria-controls')));bar.hidden=false;
 const open=(k,f)=>{B.forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1;A[i].hidden=i!==k});if(f)B[k].focus()};
 A.forEach((a,i)=>{a.setAttribute('role','tabpanel');a.setAttribute('aria-labelledby',B[i].id)});
 B.forEach((b,i)=>{b.addEventListener('click',()=>open(i));b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();open((i+d+B.length)%B.length,1)}})});
 const at=()=>{const i=A.findIndex(a=>'#'+a.id===location.hash);if(i>=0)open(i)};open(0);at();addEventListener('hashchange',at)}

/* ---- decisions ---- */
const D=$$('#dec>li'),picks=new Map();
D.forEach((li,i)=>{const B=$$('.opt button',li),me=+li.dataset.me,did=$('.did',li);did.hidden=true;
 B.forEach((b,k)=>b.addEventListener('click',()=>{picks.set(i,k===me);B.forEach((x,j)=>{x.setAttribute('aria-pressed',j===k);x.classList.toggle('same',j===me&&k===me);x.classList.toggle('mine',j===me&&k!==me)});did.hidden=false;deck();
  const same=[...picks.values()].filter(Boolean).length,n=picks.size;$('#agree').textContent=n<D.length?'We agree on '+same+' of '+n+' so far.':same===n?'We agree on all '+n+'. The first job should be easy.':'We agree on '+same+' of '+n+'. The others are worth a talk before we start.';note('dec','Compared five decisions',same+' of '+n+' the same as Shawon')}))});

let now=0;const bar=$('#deck'),dots=D.map(()=>el('i',{})),say5=el('p',{}),nextB=el('button',{type:'button',class:'btn dark'});
function deck(f){D.forEach((li,i)=>li.hidden=i!==now);dots.forEach((d,i)=>d.className=(picks.has(i)?picks.get(i)?'y':'n':'')+(i===now?' c':''));say5.textContent=(now+1)+' of '+D.length;const last=now===D.length-1;nextB.textContent=last?'Start again':picks.has(now)?'Next one':'Skip this one';if(f){const h=$('h3',D[now]);h.tabIndex=-1;h.focus({preventScroll:true})}}
nextB.addEventListener('click',()=>{now=(now+1)%D.length;deck(1)});$('#dec').classList.add('one');bar.append(el('div',{class:'d','aria-hidden':'true'},...dots),say5,nextB);bar.hidden=false;deck();

/* ---- what is next: one mail when it is ready ---- */
{const W=$('#wait'),what=$('#wt-what'),mail=$('#wt-mail'),out=$('#wt-say');let id='',name='',from=null;
 $$('.tell').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{id=b.dataset.id;name=b.dataset.name;from=b;what.textContent=name;out.textContent='';W.hidden=false;W.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});mail.focus({preventScroll:true})})});
 $('#wt-no').addEventListener('click',()=>{W.hidden=true;from?.focus()});
 W.addEventListener('submit',async e=>{e.preventDefault();const m=mail.value.trim(),b=$('[type=submit]',W);if(address(m)[0]==='no'||!m){out.textContent=m?address(m)[2].find(x=>x[0]==='no')[1]:'Add your email address.';return}if(W.elements.botcheck.checked)return;
  if(window.PREVIEW){out.textContent='This is a preview, so nothing was sent or saved.';return}b.disabled=true;out.textContent='Sending';
  try{if(REACT_API){const r=await fetch(REACT_API+'/wait',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,email:m})});if(!r.ok)throw 0}else await window.PLAN.post({subject:'Tell me when it is ready: '+name,email:m,message:m+' asked for ONE email when this is ready: '+name+'\nUse the address for nothing else, and delete it after that email.'});
   out.textContent='Done. You will get one email when it is ready.';mail.value=''}catch{out.textContent='That did not go through. Please try again in a minute.'}finally{b.disabled=false}})}

/* ---- a question for the visitor's own AI ---- */
$('#ask-c').addEventListener('click',()=>{const t='Read this file about a developer called Shawon: https://sawon.tech/shawon.md\n\nMy job: '+(window.PLAN?.get()?.raw||'(describe it here)')+'\n\n1. Which build in the file is closest to my job? Open its link before you answer.\n2. Which parts of my job does nothing in the file prove? Say so plainly.\n3. Give me three questions to ask before I hire this developer.\n4. When would somebody else be the better choice?\n\nUse only the file and the pages it links to. Do not guess a price, a date or anything that is not written there.',a=el('textarea',{value:t,class:'vh'});document.body.append(a);copy(t,a,$('#ask-n')).then(()=>a.remove())});

/* ---- clock ---- */
try{$('#clock').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Dhaka'})+' (GMT+6)'}catch{}

/* ---- visitors' reactions: each light on a string is one real person ---- */
const api=window.REACT_PREVIEW||(REACT_API&&{get:()=>fetch(REACT_API+'/lights').then(r=>{if(!r.ok)throw 0;return r.json()}),send:d=>fetch(REACT_API+'/light',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>{if(!r.ok)throw 0;return r.json()}),reviews:()=>fetch(REACT_API+'/reviews').then(r=>r.ok?r.json():[])});
const KIND=[['need','I need one like this','--leaf'],['time','This would save me time','--sun'],['fun','I enjoyed trying it','--rose'],['broke','It broke for me','--coral']];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}},NS='http://www.w3.org/2000/svg',sv=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
function strip(svg,counts,fresh){const W=svg.clientWidth||500,seq=[];KIND.forEach(([k])=>{for(let i=0;i<(counts[k]||0);i++)seq.push(k)});
 const gap=26,max=Math.max(6,Math.floor((W-40)/gap)),n=Math.min(seq.length,max),mix=[];/* shorten in proportion when there are more people than room */
 for(let i=0;i<n;i++)mix.push(seq[Math.floor(i*seq.length/n)]);
 svg.setAttribute('viewBox','0 0 '+W+' 58');svg.replaceChildren();
 const y=x=>14+9*Math.sin(Math.PI*((x%150)/150)),P=[];for(let x=0;x<=W;x+=10)P.push((x?'L':'M')+x+' '+y(x).toFixed(1));
 svg.append(sv('path',{d:P.join(''),stroke:'#4a4650','stroke-width':5}));
 for(let i=0;i<max;i++){const x=20+i*gap+(W-40-(max-1)*gap)/2,k=mix[i],c=k&&KIND.find(q=>q[0]===k)[2],g=sv('g',{transform:'translate('+x+' '+y(x)+')'});g.append(sv('path',{d:'M0 0V7',stroke:'#6b6673','stroke-width':5}));
  const b=sv('g',{class:'bulb'+(fresh&&k===fresh&&mix[i+1]!==fresh?' new':'')});if(k)b.append(sv('circle',{cx:0,cy:18,r:15,fill:'var('+c+')',opacity:.22}));b.append(sv('circle',{cx:0,cy:18,r:8,fill:k?'var('+c+')':'#211e25',stroke:k?'var('+c+')':'#4a4650','stroke-width':2.5}));g.append(b);svg.append(g)}}
function widget(host){const id=host.dataset.id,name=host.dataset.name,box=el('fieldset',{class:'rx'}),str=sv('svg',{class:'str','aria-hidden':'true'}),fs=el('div',{class:'fs'}),say=el('output',{}),talk=el('div',{}),said=el('ul',{class:'said'});let mine=store.get('light-'+id),data={counts:{},comments:[]};
 const B=KIND.map(([k,t,c])=>{const n=el('span',{}),b=el('button',{type:'button','aria-pressed':mine===k,style:'--l:var('+c+')'},t,n);b.addEventListener('click',()=>tap(k));fs.append(b);return[k,b,n]});
 const draw=f=>{strip(str,data.counts,f);B.forEach(([k,b,n])=>{b.setAttribute('aria-pressed',mine===k);n.textContent=data.counts[k]?String(data.counts[k]):'';n.setAttribute('aria-label',data.counts[k]?data.counts[k]+(data.counts[k]===1?' person':' people'):'')});said.replaceChildren(...(data.comments||[]).slice(0,3).map(c=>el('li',{},el('b',{textContent:(c.name||'A visitor')+': '}),c.text)))};
 async function tap(k){const was=mine;say.textContent='';try{data=await api.send({id,kind:was===k?null:k,was});mine=was===k?null:k;store.set('light-'+id,mine||'');draw(mine);say.textContent=mine?'Your light is on. Tap it again to take it off.':'Your light is off.';talk.replaceChildren(...(mine?[form()]:[]));const L=$$('.rxh .fs [aria-pressed=true]').length;if(L)note('lights','Left a light on',L+(L===1?' build':' builds'))}catch{say.textContent='That did not go through. Please try again in a minute.'}}
 function form(){const t=el('textarea',{id:'cm-'+id,maxLength:280,rows:2}),n=el('input',{id:'cn-'+id,maxLength:40,autocomplete:'off'}),trap=el('input',{name:'website',tabIndex:-1,autocomplete:'off',class:'vh','aria-hidden':'true'}),born=Date.now(),f=el('form',{class:'cm'},el('label',{htmlFor:'cm-'+id},'Anything to add? (you can skip this)'),t,el('label',{htmlFor:'cn-'+id},'Name to show, if you like'),n,trap,el('button',{type:'submit',class:'btn out'},'Send the comment'));
  f.addEventListener('submit',async e=>{e.preventDefault();if(!t.value.trim())return t.focus();try{const r=await api.send({id,kind:mine,was:mine,comment:t.value.trim(),name:n.value.trim(),website:trap.value,ms:Date.now()-born});data=r;draw();talk.replaceChildren();say.textContent='Thank you. Your comment appears after I have checked it.'}catch{say.textContent='The comment did not go through. Please try again in a minute.'}});return f}
 box.append(el('legend',{textContent:"Visitors' reactions"},el('span',{class:'vh',textContent:' to '+name})),str,fs,say,talk,said);host.replaceChildren(box);host.hidden=false;return{id,set(d){data=d||{counts:{},comments:[]};draw()},draw}}
if(api){api.get().then(all=>{const w=$$('.rxh').map(widget);$('#allrx').hidden=$('#react-how').hidden=false;w.forEach(x=>x.set(all[x.id]));let q;addEventListener('resize',()=>{clearTimeout(q);q=setTimeout(()=>w.forEach(x=>x.draw()),150)});window.REDRAW_LIGHTS=a=>w.forEach(x=>x.set(a[x.id]))}).catch(()=>{});
 api.reviews?.().then(R=>{if(R.length)$('#rv-list').replaceChildren(...R.map(r=>el('article',{class:'rv'},el('q',{textContent:r.words}),el('p',{},el('b',{textContent:r.name}),' '+r.job+', '+r.when+'. '+r.score+' out of 5.'))))}).catch(()=>{})}
}
/* ---- kinds of work: one open at a time ---- */
{const $=(q,r=document)=>r.querySelector(q),kx=$('#kx');if(kx){
const B=[...kx.querySelectorAll('.kr button')],narrow=matchMedia('(max-width:1000px)'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const open=(b,move)=>{const was=b.getAttribute('aria-expanded')==='true'&&narrow.matches&&move;for(const x of B){const on=x===b&&!was;x.setAttribute('aria-expanded',on);$('#'+x.getAttribute('aria-controls')).hidden=!on}
 if(move&&narrow.matches&&!was){const t=b.getBoundingClientRect().top;if(t<80||t>innerHeight*.6)scrollTo({top:t+scrollY-84,behavior:'instant'})}};
kx.classList.add('js');open(B[0]);B.forEach(b=>b.addEventListener('click',()=>open(b,true)));
const byHash=()=>{const h=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(h&&h!==kx&&kx.contains(h)){const p=h.closest('.kp');open(p?$('#'+p.getAttribute('aria-labelledby')+' button'):$('button',h));h.scrollIntoView({block:'start'})}};addEventListener('hashchange',byHash);byHash();
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&a.hash.length>1&&kx.contains(document.getElementById(a.hash.slice(1))))setTimeout(byHash)});
kx.addEventListener('click',e=>{const a=e.target.closest('[data-type]');if(a)document.querySelector(`#sh-t [data-t="${a.dataset.type}"]`)?.click()})}}
/* ---- the first five builds, the rest on request ---- */
{const L=[...document.querySelectorAll('#bl>li')],w=document.querySelector('#bl-more');if(L.length>6){const all=()=>{L.forEach(x=>x.hidden=false);w.hidden=true},h=()=>{const x=location.hash&&document.getElementById(location.hash.slice(1));if(x&&x.hidden&&L.includes(x)){all();x.scrollIntoView()}};
L.slice(5).forEach(x=>x.hidden=true);w.hidden=false;w.firstElementChild.textContent='Show the other '+(L.length-5);w.firstElementChild.onclick=()=>{all();L[5].querySelector('.go a').focus({preventScroll:true})};addEventListener('hashchange',h);h()}}

/* five strands of one cable: cutting one shows what a project loses */
{const F=document.getElementById('fv'),n=document.getElementById('fvn'),B=[...F.querySelectorAll('button')],first=n.textContent;for(const b of B)b.addEventListener('click',()=>{const cut=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',cut);b.closest('li').classList.toggle('cut',cut);b.querySelector('.sr').textContent=cut?'Join the strand again: ':'Cut the strand: ';b.closest('li').querySelector('.los').hidden=!cut;const k=B.filter(x=>x.getAttribute('aria-pressed')==='true').length;n.textContent=!k?first:k===5?'Nothing holds any more. Press them again and it is whole.':k+(k===1?' strand is':' strands are')+' cut. Press again to join '+(k===1?'it.':'them.')})}

/* FillerX Pro and Scrawl X Pro, moving. The clock only runs while it is on the screen, and never for people who asked for less movement */
{for(const X of document.querySelectorAll('.dmo')){const S=X.querySelector('.dms'),C=[...X.querySelectorAll('.dmi i')].map(e=>[e,+e.dataset.t]),B=[...X.querySelectorAll('.dml button')],P=X.querySelector('.dmp'),AT=X.dataset.at.split(',').map(Number),END=AT.pop(),calm=matchMedia('(prefers-reduced-motion:reduce)');let t=0,on=false,seen=false,last=0,raf=0;
const put=()=>{for(const[e,x]of C)e.classList.toggle('off',t>=x);X.classList.toggle('s1',t<AT[2]);const s=AT.findLastIndex(x=>t>=x);B.forEach((b,i)=>i===s?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))};
const tick=n=>{raf=0;if(!on||!seen)return;t+=Math.min(60,n-last);last=n;if(t>END)t=0;put();raf=requestAnimationFrame(tick)},go=()=>{if(on&&seen&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}},play=v=>{on=v;P.textContent=v?'Pause':'Play';go()};
X.classList.add('on');P.hidden=false;t=calm.matches?END:0;put();play(!calm.matches);P.onclick=()=>{if(!on&&t>=END)t=0;play(!on)};
B.forEach((b,i)=>b.onclick=()=>{t=on?AT[i]:(AT[i+1]??END+1)-1;put()});
new IntersectionObserver(E=>{seen=E.at(-1).isIntersecting;go()},{threshold:.25}).observe(S)}}

/* at a glance: press a need, and the best work of that kind stands there large */
{const {works:GW,needs:GN}=JSON.parse(document.querySelector('#facts').textContent).glance,B=[...document.querySelectorAll('#ndw button')],S=document.querySelector('#stg');
const mk=(t,p={},...k)=>{const e=document.createElement(t);for(const n in p)n==='class'?e.className=p[n]:n in e?e[n]=p[n]:e.setAttribute(n,p[n]);e.append(...k.filter(Boolean));return e};
const url=h=>/^(#|http|img\/|samples\/|(form-monitor|mail-guard|bounce-rescue|receptionist|extra-work)\.html)/.test(h)?h:(window.SITE_BASE||'./')+h,ln=([t,u],c)=>mk('a',{class:c,href:url(u),textContent:t,...(/^http/.test(u)?{target:'_blank',rel:'noopener'}:{})});
let open=false;
function stage(n,w,first){open=S.querySelector('.dts')?.open||false;const N=GN[n],X=GW[N.w[w]],b=X.ba,job=N.job;S.style.setProperty('--c','var(--'+N.c+')');
 const send=job?mk('button',{type:'button',class:'pl1',textContent:'I need this too'}):mk('a',{href:'#plan',textContent:'Describe your job'});if(job)send.onclick=()=>{const t=document.querySelector('#pl-in');t.value=job;document.querySelector('#pl-go').click();document.querySelector('#plan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 S.replaceChildren(...[mk('div',{class:'sgp'+(first?'':' in')},mk('img',{src:X.img,alt:X.n+(X.own?', my own sample':''),width:1280,height:800})),
 mk('div',{class:'sgt','aria-live':first?'off':'polite'},mk('h3',{textContent:X.n}),X.own&&mk('p',{class:'ownm',textContent:'My own sample, not client work'}),mk('p',{textContent:X.use}),b&&mk('p',{class:'ba',style:'--c:var(--'+b[0]+')'},mk('span',{class:'vh',textContent:'From '}),mk('s',{textContent:b[1]}),mk('u',{'aria-hidden':'true'}),mk('span',{class:'vh',textContent:' to '}),mk('b',{textContent:b[2]})),b&&mk('p',{class:'cp',textContent:b[3]}),mk('p',{class:'go'},ln(X.open,'btn main'),X.more&&ln(X.more,''),send)),
 X.c&&mk('div',{class:'sgd'},mk('p',{class:'tk'},mk('b',{textContent:'Takes away '}),X.o[0].toLowerCase()+X.o.slice(1)),mk('details',{class:'dts',open},mk('summary',{textContent:'What it can do'}),mk('ul',{},...X.c.map(c=>mk('li',{textContent:c}))),X.l&&mk('p',{textContent:X.l}))),
 N.w.length>1&&mk('ul',{class:'sgr','aria-label':'More of this kind'},...N.w.map((k,i)=>{const o=mk('button',{type:'button'},mk('img',{src:GW[k].img,alt:'',width:68,height:43,loading:'lazy'}),GW[k].n,GW[k].own&&mk('em',{textContent:'my own sample'}));if(i===w)o.setAttribute('aria-current','true');o.onclick=()=>{stage(n,i);whole();S.querySelectorAll('.sgr button')[i].focus({preventScroll:true})};return mk('li',{},o)}),N.s&&mk('li',{class:'sga'},mk('a',{href:'#samples',textContent:N.s[1],'data-own':N.s[0]})))].filter(Boolean))}
const R=document.querySelector('#ndw'),soft=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';let on=0;
const pick=n=>{on=n;B.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));stage(n,0);if(R.scrollWidth>R.clientWidth)R.scrollTo({left:B[n].offsetLeft-(R.clientWidth-B[n].offsetWidth)/2,behavior:soft()})};
/* on a phone a press brings the choices to the top, with the whole picture under them */
const whole=()=>{if(!matchMedia('(max-width:700px)').matches)return;const y=document.querySelector('#sph').getBoundingClientRect().top-74;if(Math.abs(y)>6)scrollBy({top:y,behavior:soft()})};
const ends=()=>R.classList.toggle('end',R.scrollLeft+R.clientWidth>R.scrollWidth-14);R.addEventListener('scroll',ends,{passive:true});ends();
stage(0,0,true);B.forEach((b,i)=>b.onclick=()=>{pick(i);whole()});
/* a finger drawn across the picture brings the next choice */
let sx=null,sy=0;S.addEventListener('touchstart',e=>{sx=e.target.closest('.sgp')?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});S.addEventListener('touchend',e=>{if(sx===null)return;const t=e.changedTouches[0],d=t.clientX-sx;sx=null;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(t.clientY-sy)*1.5)pick((on+(d<0?1:-1)+B.length)%B.length)},{passive:true});
const at=()=>{const i=B.findIndex(b=>'#'+b.id===location.hash);if(i>=0){pick(i);document.querySelector('#short').scrollIntoView({block:'start'})}};addEventListener('hashchange',at);at()}

/* his own samples: a few that fit the need stand large, the rest wait below, one press away. Without this script all of them are shown */
{const L=document.querySelector('#owr'),I=[...L.children],K=document.querySelector('#owpk'),B=[...K.children],M=document.querySelector('#owmo'),R=[...M.querySelectorAll('li')];
const show=(ids,b)=>{const S=ids.map(i=>I.find(x=>x.id===i));I.forEach(x=>x.hidden=!S.includes(x));S.forEach((x,i)=>x.classList.toggle('alt',i%2===1));L.prepend(...S);R.forEach(r=>r.hidden=ids.includes(r.firstElementChild.hash.slice(1)));B.forEach(x=>x.setAttribute('aria-pressed',x===b))},need=k=>{const b=B.find(x=>x.dataset.own===k);show(b.dataset.ids.split(' '),b)};
const one=h=>{const i=h.slice(1),x=I.find(x=>x.id===i);if(!x)return;if(x.hidden)show([i],null);return x};
K.hidden=M.hidden=false;need('first');B.forEach(b=>b.onclick=()=>need(b.dataset.own));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;if(a.dataset.own)need(a.dataset.own);const x=a.hash.length>1&&one(a.hash);if(x){if(M.contains(a))setTimeout(()=>{const h=x.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})});if(a.hash===location.hash)x.scrollIntoView()}},true);
const at=()=>{const x=location.hash.length>1&&one(location.hash);if(x)x.scrollIntoView({block:'start'})};addEventListener('hashchange',at);at()}
