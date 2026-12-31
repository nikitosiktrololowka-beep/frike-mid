/* Frike Mid mod: аватар, код переноса, установка (только веб), бонус-тост */
(function(){
  'use strict';
  var LS = window.localStorage, SS = window.sessionStorage;
  var K_AVA = 'fk.mod.ava';

  function ce(tag, cls, html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
  function toast(msg, ms){
    try{
      var d=document.getElementById('modToast');
      if(!d){ d=ce('div'); d.id='modToast';
        d.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:99999;background:rgba(20,20,26,.92);color:#fff;font:600 15px/1.3 system-ui,sans-serif;padding:12px 18px;border-radius:14px;max-width:86vw;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5);transition:opacity .35s';
        document.body.appendChild(d);
      }
      d.textContent=msg; d.style.opacity='1';
      clearTimeout(d._t); d._t=setTimeout(function(){ d.style.opacity='0'; }, ms||3500);
    }catch(e){}
  }

  /* ---------- аватар ---------- */
  function getAva(){ try{ return JSON.parse(LS.getItem(K_AVA)||'null'); }catch(e){ return null; } }
  function setAva(a){ if(a) LS.setItem(K_AVA, JSON.stringify(a)); else LS.removeItem(K_AVA); paintAva(); }
  function paintAva(){
    var a=getAva();
    var els=document.querySelectorAll('.who .av');
    for(var i=0;i<els.length;i++){
      var e=els[i];
      if(!e.hasAttribute('data-avo')) e.setAttribute('data-avo', e.textContent||'');
      var key=a?JSON.stringify(a):'';
      if(e.getAttribute('data-avk')===key) continue;
      e.setAttribute('data-avk', key);
      if(!a){ e.innerHTML=''; e.textContent=e.getAttribute('data-avo'); e.style.background=''; e.style.fontSize=''; continue; }
      e.textContent=''; e.innerHTML='';
      if(a.t==='img'){ var im=document.createElement('img'); im.src=a.v; im.alt=''; e.appendChild(im); }
      else { e.textContent=a.v; e.style.fontSize='30px'; }
      e.style.background='#fff';
    }
    var prev=document.getElementById('mavaPrev');
    if(prev){
      if(!a){ prev.innerHTML=''; prev.textContent='П'; }
      else if(a.t==='img'){ prev.innerHTML='<img alt="" src="'+a.v+'">'; }
      else { prev.innerHTML=''; prev.textContent=a.v; }
    }
  }
  function resizeToDataUrl(file, cb){
    var fr=new FileReader();
    fr.onload=function(){
      var img=new Image();
      img.onload=function(){
        var S=160, cv=document.createElement('canvas'); cv.width=S; cv.height=S;
        var ctx=cv.getContext('2d');
        var r=Math.max(S/img.width, S/img.height), w=img.width*r, h=img.height*r;
        ctx.drawImage(img, (S-w)/2, (S-h)/2, w, h);
        cb(cv.toDataURL('image/jpeg', 0.85));
      };
      img.src=fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- код переноса ---------- */
  async function packSave(str){
    if(window.CompressionStream){
      try{
        var cs=new CompressionStream('gzip');
        var w=cs.writable.getWriter(); w.write(new TextEncoder().encode(str)); w.close();
        var buf=await new Response(cs.readable).arrayBuffer();
        var u=new Uint8Array(buf), bin='';
        for(var i=0;i<u.length;i++) bin+=String.fromCharCode(u[i]);
        return 'FM1'+btoa(bin);
      }catch(e){}
    }
    return 'FM0'+encodeURIComponent(str);
  }
  async function unpackSave(code){
    if(code.indexOf('FM1')===0){
      var bin=atob(code.slice(3)), u=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
      var ds=new DecompressionStream('gzip');
      var w=ds.writable.getWriter(); w.write(u); w.close();
      var buf=await new Response(ds.readable).arrayBuffer();
      return new TextDecoder().decode(buf);
    }
    if(code.indexOf('FM0')===0) return decodeURIComponent(code.slice(3));
    throw new Error('bad');
  }
  function transferCard(){
    var c=ce('div','card'); c.setAttribute('data-mod','1');
    c.innerHTML='<h2>Код переноса</h2><p class="mu sm2">Код хранит весь прогресс. Сохрани его и вставь на другом телефоне — игра продолжится с того же места.</p>'+
      '<button class="b" id="mxferNew" style="width:100%">Создать код</button>'+
      '<textarea class="inp" id="mxferOut" readonly style="width:100%;height:70px;margin-top:8px;display:none;font-size:11px" spellcheck="false"></textarea>'+
      '<button class="b d sm" id="mxferCopy" style="width:100%;display:none">Скопировать код</button>'+
      '<textarea class="inp" id="mxferIn" placeholder="Вставь сюда код переноса" style="width:100%;height:70px;margin-top:10px;font-size:11px" spellcheck="false"></textarea>'+
      '<button class="b d" id="mxferGo" style="width:100%;margin-top:8px">Восстановить по коду</button>'+
      '<p class="mstat" id="mxferSt"></p>';
    c.querySelector('#mxferNew').addEventListener('click', async function(){
      var st=c.querySelector('#mxferSt'); st.textContent='Создаю код…';
      var raw=LS.getItem('fk.save')||'{}';
      var code=await packSave(raw);
      var out=c.querySelector('#mxferOut');
      out.value=code; out.style.display='block';
      c.querySelector('#mxferCopy').style.display='block';
      st.textContent='Код готов ('+code.length+' симв.). Скопируй его.';
    });
    c.querySelector('#mxferCopy').addEventListener('click', function(){
      var out=c.querySelector('#mxferOut');
      try{ out.select(); out.setSelectionRange(0, 999999); document.execCommand('copy'); toast('Код скопирован'); }catch(e){}
    });
    c.querySelector('#mxferGo').addEventListener('click', async function(){
      var st=c.querySelector('#mxferSt');
      var code=(c.querySelector('#mxferIn').value||'').replace(/\s+/g,'');
      if(!code){ st.textContent='Вставь код в поле выше'; return; }
      try{
        var raw=await unpackSave(code);
        JSON.parse(raw);
        SS.setItem('fk.mod.restore', raw);
        location.reload();
      }catch(e){ st.textContent='Код не подошёл'; }
    });
    return c;
  }

  /* ---------- установка (только веб-версия) ---------- */
  function installCard(){
    var c=ce('div','card'); c.setAttribute('data-mod','1');
    c.innerHTML='<h2>Установка</h2><p class="mu sm2">Скачай приложение или поставь игру иконкой на телефон.</p>'+
      '<a class="b" href="frike-mid-mod-1.6.apk" target="_blank" rel="noopener">Скачать APK (Android)</a>'+
      '<a class="b" href="frike-mid-mod-1.6.ipa" target="_blank" rel="noopener">Скачать IPA (iPhone)</a>'+
      '<a class="b d sm" href="USTANOVKA-IPA.txt" target="_blank" rel="noopener">Инструкция: IPA через ПК (txt)</a>'+
      '<a class="b d sm" href="USTANOVKA-IKONKA.txt" target="_blank" rel="noopener">Инструкция: иконка на телефоне (txt)</a>'+
      '<p class="mu sm2" style="margin-top:10px">Android: открой APK и установи. iPhone иконкой: открой сайт в Safari → «Поделиться» → «На экран „Домой“» → «Добавить».</p>';
    return c;
  }

  /* ---------- настройки ---------- */
  function isSettings(){
    var v=document.getElementById('view');
    return !!(v && v.querySelector('#cd') && v.querySelector('#nm'));
  }
  function avatarCard(){
    var c=ce('div','card'); c.setAttribute('data-mod','1');
    c.innerHTML='<h2>Аватарка</h2><p class="mu sm2">Можно поставить фото или эмодзи. Видна в профиле.</p>'+
      '<div class="sp" style="gap:12px;align-items:center"><span class="mprev" id="mavaPrev">П</span>'+
      '<div class="mrow" id="mavaRow" style="margin:0"></div></div>'+
      '<button class="b d sm" id="mavaFile" style="width:100%">Загрузить фото</button>'+
      '<input type="file" id="mavaInp" accept="image/*" hidden>'+
      '<button class="b d sm" id="mavaRst" style="width:100%;margin-top:8px">Сбросить</button>';
    var row=c.querySelector('#mavaRow');
    ['😀','😎','🤓','🤑','👑','🐱','🦊','🐼'].forEach(function(em){
      var b=ce('button','chip',em); b.type='button'; b.style.fontSize='21px'; b.style.lineHeight='1'; b.style.padding='6px 10px';
      b.addEventListener('click', function(){ setAva({t:'e', v:em}); });
      row.appendChild(b);
    });
    c.querySelector('#mavaFile').addEventListener('click', function(){ c.querySelector('#mavaInp').click(); });
    c.querySelector('#mavaInp').addEventListener('change', function(ev){
      var f=ev.target.files && ev.target.files[0]; if(!f) return;
      resizeToDataUrl(f, function(url){ setAva({t:'img', v:url}); toast('Аватарка обновлена'); });
    });
    c.querySelector('#mavaRst').addEventListener('click', function(){ setAva(null); });
    setTimeout(paintAva, 0);
    return c;
  }

  function enhance(){
    if(!isSettings()) return;
    var pg=document.querySelector('#view .pg');
    if(!pg || pg.getAttribute('data-mod')==='1'){ paintAva(); return; }
    var cards=[].slice.call(pg.querySelectorAll(':scope > .card'));
    var promo=null, name=null;
    cards.forEach(function(card){
      if(card.querySelector('#cd')) promo=card;
      else if(card.querySelector('#nm')) name=card;
    });
    if(!promo || !name) return;
    pg.setAttribute('data-mod','1');
    cards.forEach(function(card){ if(card!==promo && card!==name && card.parentNode) card.parentNode.removeChild(card); });
    pg.insertBefore(avatarCard(), promo);
    pg.appendChild(transferCard());
    if(!window.FKNative && !window.FK_NOINSTALL) pg.appendChild(installCard());
    paintAva();
  }

  /* ---------- наблюдатель ---------- */
  function observe(){
    var v=document.getElementById('view');
    if(!v){ setTimeout(observe, 300); return; }
    var mo=new MutationObserver(function(){
      if(mo._t) return;
      mo._t=setTimeout(function(){ mo._t=null; enhance(); }, 180);
    });
    mo.observe(v, {childList:true, subtree:true});
    enhance();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', observe);
  else observe();

  /* бонус-тост после первого захода */
  try{
    if(SS.getItem('fk.mod.justBonus')){
      SS.removeItem('fk.mod.justBonus');
      setTimeout(function(){ toast('🎁 Бонус первого входа: +50 000 ₽', 4500); }, 900);
    }
  }catch(e){}
})();
