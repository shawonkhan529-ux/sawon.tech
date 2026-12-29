// an old address that ends in .html shows the clean one
if(/\.html$/.test(location.pathname)&&/^(sawon\.tech|localhost|127\.0\.0\.1)$/.test(location.hostname))history.replaceState(history.state,'',location.pathname.replace(/(\/)index\.html$|\.html$/,'$1')+location.search+location.hash);
// the phone menu closes after a choice, a click elsewhere or Escape
{const m=document.querySelector('#sitehead .sh-menu');
if(m){m.addEventListener('click',e=>{if(e.target.closest('a'))m.open=false});
document.addEventListener('click',e=>{if(!m.contains(e.target))m.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}})}}
