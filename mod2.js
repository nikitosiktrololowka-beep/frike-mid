/* Frike Mod2: чистка интерфейса, FMM/MOD на старте, пасхалка в Финансах, фикс нижнего меню при простое */
(function(){
  'use strict';
  var KEEP = {jail:1, serv:1, lomb:1, acc:1, tax:1, bank:1};
  var HIDDEN = ['me','log','ads'];

  function hideNav(){
    var nav=document.getElementById('nav');
    if(!nav) return;
    for(var i=0;i<HIDDEN.length;i++){
      var b=nav.querySelector('button[data-v="'+HIDDEN[i]+'"]');
      if(b && b.style.display!=='none') b.style.display='none';
    }
    if(nav.style.gridTemplateColumns!=='repeat(5, 1fr)') nav.style.gridTemplateColumns='repeat(5, 1fr)';
    // субэкраны (с кнопкой «Назад» в .head) не должны показывать нижнее меню
    var v=document.getElementById('view');
    if(v && nav && !nav.hidden && v.querySelector('.head')){
      nav.hidden=true;
    }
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
  /* FMM + MOD на первом экране */
  function fmmStart(){
    var fk=document.querySelector('.start .fk');
    if(fk && !fk.getAttribute('data-fmm')){
      fk.setAttribute('data-fmm','1');
      fk.innerHTML='<div class="fmm-logo">FMM</div><div class="fmm-mod">MOD</div>';
    }
  }
  /* пасхалка: 5 нажатий на «Вклад» в Финансах → +700 000 ₽ и радужное свечение */
  function bindEgg(){
    if(window.__eggBound) return;
    window.__eggBound=1;
    try{
      document.addEventListener('click', function(ev){
        var v=document.getElementById('view');
        if(!v || !v.contains(ev.target)) return;
        var h=ev.target.closest ? ev.target.closest('h2') : null;
        if(!h || h.textContent.trim()!=='Вклад') return;
        window.__eggN=(window.__eggN||0)+1;
        if(window.__eggN>=5){
          window.__eggN=0;
          try{ localStorage.setItem('fk.mod.rainbow','1'); }catch(e){}
          if(window.__fkAddMoney) window.__fkAddMoney(700000);
          var card=h.closest('.card');
          if(card) card.classList.add('egg-rainbow');
        }
      }, true);
    }catch(e){}
  }
  function rainbowPersist(){
    var v=document.getElementById('view'); if(!v) return;
    if(!localStorage.getItem('fk.mod.rainbow')) return;
    var hs=v.querySelectorAll('h2');
    for(var i=0;i<hs.length;i++){
      if(hs[i].textContent.trim()==='Вклад'){
        var c=hs[i].closest('.card');
        if(c && !c.classList.contains('egg-rainbow')) c.classList.add('egg-rainbow');
      }
    }
  }
  function run(){
    hideNav(); filterApps(); removeNY(); adsInStock(); fmmStart(); bindEgg(); rainbowPersist();
  }
  var t=null;
  function schedule(){
    if(t) return;
    t=setTimeout(function(){ t=null; run(); }, 120);
  }
  function start(){
    var v=document.getElementById('view');
    if(!v){ setTimeout(start, 250); return; }
    new MutationObserver(schedule).observe(v, {childList:true});
    var nav=document.getElementById('nav');
    if(nav){
      try{ new MutationObserver(hideNav).observe(nav, {childList:true, attributes:true, attributeFilter:['hidden']}); }catch(e){}
    }
    setInterval(hideNav, 1500);
    schedule();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
