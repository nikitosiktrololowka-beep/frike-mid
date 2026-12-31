/* Frike mod2: чистка интерфейса — вкладки, приложения, баннер, объявления в складе */
(function(){
  'use strict';
  var KEEP = {jail:1, serv:1, lomb:1, acc:1, tax:1, bank:1};
  function hideNav(){
    ['me','log','ads'].forEach(function(v){
      var b=document.querySelector('#nav button[data-v="'+v+'"]');
      if(b) b.style.display='none';
    });
  }
  function navUnused(){
    var n=document.querySelector('#nav');
    if(!n) return;
    n.style.gridTemplateColumns='repeat(5,1fr)';
  }
  function filterApps(){
    var v=document.getElementById('view'); if(!v) return;
    var apps=v.querySelectorAll('button.app');
    if(!apps.length) return;
    for(var i=0;i<apps.length;i++){
      var a=apps[i], dv=a.getAttribute('data-v')||'';
      if(!KEEP[dv]) a.style.display='none';
    }
  }
  function removeNY(){
    var ny=document.querySelectorAll('#view .nyc');
    for(var i=0;i<ny.length;i++) ny[i].style.display='none';
  }
  function adsInStock(){
    var v=document.getElementById('view'); if(!v) return;
    if(!/Мой склад/.test(v.innerText)) return;
    if(v.querySelector('#madsbtn')) return;
    var pg=v.querySelector('.pg'); if(!pg) return;
    var b=document.createElement('button');
    b.id='madsbtn'; b.className='b d'; b.style.width='100%'; b.style.marginTop='10px';
    b.textContent='📢 Объявления';
    b.addEventListener('click', function(){
      var t=document.querySelector('#nav button[data-v="ads"]');
      if(t) t.click();
    });
    pg.appendChild(b);
  }
  function run(){
    hideNav(); navUnused(); filterApps(); removeNY(); adsInStock();
  }
  var t=null;
  new MutationObserver(function(){ if(t) return; t=setTimeout(function(){ t=null; run(); }, 80); })
    .observe(document.documentElement, {childList:true, subtree:true});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
