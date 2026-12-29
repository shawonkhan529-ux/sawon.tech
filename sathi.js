// With an address here the list turns into a button that opens Sathi.
const SATHI_URL='';
{const $=s=>document.querySelector(s),f=$('#st-f');if(f){
if(SATHI_URL){const a=document.createElement('a');a.className='btn';a.href=SATHI_URL;a.textContent='Open Sathi';f.querySelector('h3').textContent='Try it on your own work';f.querySelectorAll('p,label,input,textarea,button').forEach(x=>x.remove());f.append(a)}
f.addEventListener('submit',async e=>{e.preventDefault();const n=$('#st-n'),m=$('#st-m'),u=$('#st-u'),b=f.querySelector('.btn'),v=m.value.trim(),w=u.value.trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){n.textContent=v?'That address is not complete yet. It looks like name@company.com.':'Add your email address first.';m.focus();return}
 if(!w){n.textContent='One line on what you would use it for, so Shawon knows where to start.';u.focus();return}
 if(f.elements.botcheck.checked)return;if(window.PREVIEW){n.textContent='This is a preview, so nothing was sent.';return}
 b.disabled=true;n.textContent='Sending';try{await window.PLAN.post({subject:'Sathi, first users',email:v,message:v+' wants to be among the first with Sathi.\n\nWould use it for: '+w+'\n\nUse the address for Sathi and nothing else.'});n.textContent='You are on the list. Shawon will write to you at '+v+'.';m.value=u.value=''}catch{n.textContent='That did not go through. Please try again in a minute.'}finally{b.disabled=false}});
}}
