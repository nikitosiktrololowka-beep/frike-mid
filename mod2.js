/* Frike mod2: чистка интерфейса — вкладки, приложения, баннер, объявления в складе.
   Оптимизировано: наблюдаем только #view, без innerText (не дёргаем layout), debounce 150 мс. */
(function(){
  'use strict';
  var KEEP = {jail:1, serv:1, lomb:1, acc:1, tax:1, bank:1};
  var HIDDEN = ['me','log','ads'];

  function hideNav(){
    for(var i=0;i<HIDDEN.length;i++){
      var b=document.querySelector('#nav button[data-v="'+HIDDEN[i]+'"]');
      if(b && b.style.display!=='none') b.style.display='none';
    }
    var n=document.getElementById('nav');
    if(n && n.style.gridTemplateColumns!=='repeat(5, 1fr)') n.style.gridTemplateColumns='repeat(5, 1fr)';
  }
  function filterApps(){
    var v=document.getElementById('view'); if(!v) return;
    var apps=v.getElementsByClassName('app');
    for(var i=0;i<apps.length;i++){
      var a=apps[i], dv=a.getAttribute('data-v')||'';
      if(!KEEP[dv] && a.style.display!=='none') a.style.display='none';
    }
  }
  function removeNY(){
    var ny=document.getElementsByClassName('nyc');
    for(var i=0;i<ny.length;i++) if(ny[i].style.display!=='none') ny[i].style.display='none';
  }
  function adsInStock(){
    var v=document.getElementById('view'); if(!v) return;
    if(v.querySelector('#madsbtn')) return;
    var txt=v.textContent;
    if(txt.indexOf('Мой склад')<0) return;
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
    hideNav(); filterApps(); removeNY(); adsInStock();
  }
  var t=null;
  function schedule(){
    if(t) return;
    t=setTimeout(function(){ t=null; run(); }, 150);
  }
  function start(){
    var v=document.getElementById('view');
    if(!v){ setTimeout(start, 250); return; }
    new MutationObserver(schedule).observe(v, {childList:true});
    schedule();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
