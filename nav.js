// an old address that ends in .html shows the clean one
if(/\.html$/.test(location.pathname)&&/^(sawon\.tech|localhost|127\.0\.0\.1)$/.test(location.hostname))history.replaceState(history.state,'',location.pathname.replace(/(\/)index\.html$|\.html$/,'$1')+location.search+location.hash);
// the phone menu closes after a choice, a click elsewhere or Escape
{const m=document.querySelector('#sitehead .sh-menu');
if(m){m.addEventListener('click',e=>{if(e.target.closest('a'))m.open=false});
document.addEventListener('click',e=>{if(!m.contains(e.target))m.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}})}}
// once, when the page has opened, a bird comes out of it and flies off, never over words, and not for people who asked for less movement
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData){const b=document.currentScript.src.replace(/nav\.js.*$/,'');addEventListener('load',()=>setTimeout(()=>{const s=document.createElement('script');s.src=b+'bird.js';document.body.append(s)},3400))}
// a link to a part that lives on the other of the two pages (the first one, or all work) goes there
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]'),h=a?.hash.slice(1);if(h&&h!=='chat'&&document.getElementById('facts')&&!document.getElementById(h)){e.preventDefault();location.href=(document.getElementById('sh-w')?window.INNER||'/all-work':window.OUTER||'/')+'#'+h}});
