/* The page's own answers. No AI service: it compares a question with answers Shawon wrote (answers.json), on the visitor's device.
   ASK.find(text) -> {a: answer entry | null, sure: number, near: [questions], question: is it a question at all} */
{
const D=JSON.parse(document.getElementById('facts').textContent),A=D.answers.map(x=>({...x,r:x.w.map(w=>new RegExp(w,'gi')),x:x.not&&new RegExp(x.not,'i')}));
const STOP=new Set('a an the of to in on at for and or is are am was were be been do does did you your yours i me my we our us it its this that these those he his him shawon can could would should will with what which who how when where why from have has had there any some about so if not no yes please tell show give want need like get just really very hi hello hey'.split(' '));
const stem=w=>w.replace(/(ies)$/,'y').replace(/(ing|ed|es|s)$/,'').slice(0,9),bag=s=>new Set((s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!STOP.has(w)&&w.length>1).map(stem));
const N={};A.forEach(x=>{x.b=bag(x.q+' '+x.a);x.qb=bag(x.q);x.b.forEach(w=>N[w]=(N[w]||0)+1)});const rare=w=>Math.log(1+A.length/(N[w]||A.length*4));
const W=D.works.map(w=>({...w,b:bag(w.name),nr:new RegExp('\\b'+w.key+'\\b','i')}));
const Q=/\?\s*$|^\s*(who|what|whats|what's|how|why|when|where|which|can|could|do|does|did|are|is|have|has|will|would|should|may|tell|show|explain|describe|any)\b/i,SELF=/\b(you|your|yours|yourself|you're|shawon|he|his|him)\b/i,HELLO=/^\s*(hi|hello|hey|good (morning|evening|afternoon)|salam|assalamu ?alaikum|thanks?|thank you)\b[\s!.,]*(there|shawon)?[\s!.]*$/i;
function find(t){const s=' '+t.replace(/[’‘]/g,"'").trim()+' ',question=Q.test(t),b=bag(s);
 if(HELLO.test(t))return{question:true,a:{q:t.trim(),a:/thank/i.test(t)?'You are welcome.':'Hello. Type a job to see how I would do it, or ask me something.',l:null,n:['Who are you?','What can you build?']},sure:9,near:[]};
 /* a build named by its own name */
 const w=W.find(w=>w.nr.test(s));
 const S=A.map(x=>{let n=0;for(const r of x.r){r.lastIndex=0;const m=s.match(r);if(m)n+=3+Math.min(2,m.length-1)+Math.min(2,m[0].length/14)}if(x.x&&x.x.test(s))n-=6;let o=0;b.forEach(k=>{if(x.qb.has(k))o+=rare(k)*.9;else if(x.b.has(k))o+=rare(k)*.25});return{x,n:n+Math.min(2.4,o)}}).sort((a,b)=>b.n-a.n);
 const top=S[0];
 if(w&&!(top.n>=5&&/own|next|cost|price|extension|plugin/i.test(top.x.q)))return{question:true,a:{q:t.trim(),a:w.name+': '+w.text,l:[w.try,w.href],n:['Which builds can I open?','Who owns these products?']},sure:8,near:[]};
 return{question:question||SELF.test(s)&&top.n>=4,self:SELF.test(s),a:top.n>=3?top.x:null,sure:top.n,near:S.filter(z=>z.n>.5).slice(0,3).map(z=>z.x.q)}}
window.ASK={find,all:A.map(x=>x.q),get:q=>A.find(x=>x.q===q)};
}
