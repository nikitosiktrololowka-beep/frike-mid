/* Frike Mid mod: настройки (аватар, аккаунт Google, GitHub), облачное сохранение, бонус-тост */
(function(){
  'use strict';
  var LS = window.localStorage, SS = window.sessionStorage;
  var REPO = 'https://github.com/nikitosiktrololowka-beep/frike-mid';
  var SITE = 'https://nikitosiktrololowka-beep.github.io/frike-mid/';
  var APK  = 'https://github.com/nikitosiktrololowka-beep/frike-mid/raw/main/frike-mid-mod-1.6.apk';
  var API  = 'https://textdb.dev/api/data/';
  var K_MAIL = 'fk.mod.mail', K_AVA = 'fk.mod.ava', K_CODE = 'fk.mod.code', K_XFER = 'fk.mod.xfer';

  /* ---------- утилиты ---------- */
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

  /* ---------- облако (textdb.dev) ---------- */
  function keyFor(m){
    var h=5381; m=m.toLowerCase();
    for(var i=0;i<m.length;i++) h=((h<<5)+h+m.charCodeAt(i))|0;
    return 'fkmid_'+((h>>>0).toString(36));
  }
  async function enc(str){
    if(!window.CompressionStream) return 'raw:'+encodeURIComponent(str);
    var cs=new CompressionStream('gzip');
    var w=cs.writable.getWriter(); w.write(new TextEncoder().encode(str)); w.close();
    var buf=await new Response(cs.readable).arrayBuffer();
    var u=new Uint8Array(buf), bin='';
    for(var i=0;i<u.length;i++) bin+=String.fromCharCode(u[i]);
    return 'gz:'+btoa(bin);
  }
  async function dec(s){
    if(s.indexOf('raw:')===0) return decodeURIComponent(s.slice(4));
    var bin=atob(s.slice(3)), u=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    var ds=new DecompressionStream('gzip');
    var w=ds.writable.getWriter(); w.write(u); w.close();
    var buf=await new Response(ds.readable).arrayBuffer();
    return new TextDecoder().decode(buf);
  }
  async function cloudGet(mail){
    try{
      var k=keyFor(mail);
      var r=await fetch(API+k+'_m',{cache:'no-store'});
      if(!r.ok) return null;
      var t=await r.text(); if(!t) return null;
      var meta=JSON.parse(t), n=meta.n|0; if(!n) return null;
      var parts=[];
      for(var i=0;i<n;i++){
        var rr=await fetch(API+k+'_'+i,{cache:'no-store'});
        if(!rr.ok) return null;
        var s=await rr.text(); if(!s) return null;
        parts.push(s);
      }
      var json=await dec(parts.join(''));
      JSON.parse(json);
      return json;
    }catch(e){ console.warn('cloudGet',e); return null; }
  }
  function genCode(){
    var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', n=Math.floor(Math.random()*90+10), s='';
    for(var i=0;i<3;i++) s+=A[Math.floor(Math.random()*A.length)];
    return n+'#'+s;
  }
  async function cloudPut(mail, json, code){
    var k=keyFor(mail), e=await enc(json), CH=6000, n=Math.ceil(e.length/CH);
    for(var i=0;i<n;i++){
      var r=await fetch(API+k+'_'+i,{method:'POST',body:e.slice(i*CH,(i+1)*CH)});
      if(!r.ok) throw new Error('HTTP '+r.status);
    }
    var meta={n:n,t:Date.now()};
    if(code) meta.c=code;
    var r2=await fetch(API+k+'_m',{method:'POST',body:JSON.stringify(meta)});
    if(!r2.ok) throw new Error('HTTP '+r2.status);
    return n;
  }
  async function sendMailCode(mail, code){
    try{
      var cfg = window.MOD_MAIL_CONFIG || {};
      if(!cfg.serviceId || !cfg.templateId || !cfg.publicKey) return false;
      var r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          service_id: cfg.serviceId, template_id: cfg.templateId, user_id: cfg.publicKey,
          template_params: { to_email: mail, email: mail, to_name: mail, code: code, message: 'Код входа в Frike Mid: ' + code }
        })
      });
      return r.ok;
    }catch(e){ return false; }
  }
  async function cloudGetCode(mail){
    try{
      var k=keyFor(mail);
      var r=await fetch(API+k+'_m',{cache:'no-store'});
      if(!r.ok) return null;
      var t=await r.text(); if(!t) return null;
      var meta=JSON.parse(t);
      return meta.c||null;
    }catch(e){ return null; }
  }
  var pushT=null;
  function schedulePush(){
    if(!LS.getItem(K_MAIL) && !LS.getItem(K_XFER)) return;
    clearTimeout(pushT);
    pushT=setTimeout(function(){ syncPush(true); }, 2500);
  }
  function syncPush(silent){
    var x=LS.getItem(K_XFER);
    if(x){ cloudPut('xfer:'+x, LS.getItem('fk.save')||'{}').catch(function(){}); }
    var m=LS.getItem(K_MAIL); if(!m) return;
    var raw=LS.getItem('fk.save'); if(!raw) return;
    var st=document.getElementById('maccSt');
    cloudPut(m, raw, LS.getItem(K_CODE)||undefined).then(function(){ if(st) st.textContent='Сохранено в аккаунт ✓'; })
      .catch(function(e){ if(st) st.textContent='Нет связи с облаком, попробуем позже'; console.warn(e); });
  }
  // автосинхронизация при каждом сохранении игры
  try{
    var os=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      os.apply(this, arguments);
      if(k==='fk.save') schedulePush();
    };
  }catch(e){}

  /* ---------- настройки ---------- */
  function mail(){ return LS.getItem(K_MAIL)||''; }
  function isSettings(){
    var v=document.getElementById('view');
    return !!(v && v.querySelector('#cd') && v.querySelector('#nm'));
  }
  function refresh(){
    var pg=document.querySelector('#view .pg');
    if(pg && pg.getAttribute('data-mod')==='1'){ pg.removeAttribute('data-mod'); enhance(); }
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

  function accountCard(){
    var c=ce('div','card'); c.setAttribute('data-mod','1');
    var m=mail();
    if(!m){
      c.innerHTML='<h2>Аккаунт Google</h2><p class="mu sm2">Войди по Gmail — на почту придёт код аккаунта. По коду прогресс вернётся после удаления игры или на новом телефоне.</p>'+
        '<input class="inp" id="maccMail" placeholder="твой@gmail.com" autocomplete="off" spellcheck="false">'+
        '<button class="b" id="maccIn" style="margin-top:8px">Получить код на почту</button>'+
        '<div id="maccStep2" style="display:none;margin-top:8px">'+
          '<input class="inp" id="maccCodeIn" placeholder="Код из письма, например 25#FdI" autocomplete="off" spellcheck="false">'+
          '<button class="b" id="maccCodeGo" style="margin-top:8px">Войти с кодом</button>'+
        '</div>'+
        '<p class="mstat" id="maccSt"></p><div id="maccChoice"></div>';
      var stepMail='';
      c.querySelector('#maccIn').addEventListener('click', async function(){
        var inp=c.querySelector('#maccMail'), st=c.querySelector('#maccSt');
        var ml=(inp.value||'').trim().toLowerCase();
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ml)){ st.textContent='Впиши адрес Gmail, например name@gmail.com'; return; }
        st.textContent='Проверяю аккаунт…';
        var exists=await cloudGetCode(ml);
        stepMail=ml;
        var code=genCode();
        LS.setItem(K_CODE, code);
        st.textContent='Отправляю код на '+ml+'…';
        var sent=false;
        try{ sent = await sendMailCode(ml, code); }catch(e){}
        try{
          await cloudPut(ml, LS.getItem('fk.save')||'{}', code);
          st.textContent = sent ? ('Код отправлен на '+ml+'. Проверь почту (и спам).')
                                : ('Почта не настроена — код: '+code+' (запиши его)');
        }catch(e){ st.textContent='Нет связи с облаком. Код: '+code; }
        c.querySelector('#maccStep2').style.display='block';
      });
      c.querySelector('#maccCodeGo').addEventListener('click', async function(){
        var st=c.querySelector('#maccSt');
        var v=(c.querySelector('#maccCodeIn').value||'').trim().toUpperCase();
        var ml=stepMail||(c.querySelector('#maccMail').value||'').trim().toLowerCase();
        if(!v){ st.textContent='Введи код из письма'; return; }
        var real=await cloudGetCode(ml);
        if(real && v!==String(real).toUpperCase()){ st.textContent='Код не подошёл. Проверь письмо или запроси новый.'; return; }
        var cloud=await cloudGet(ml);
        LS.setItem(K_MAIL, ml); LS.setItem(K_CODE, v);
        if(cloud){ LS.setItem('fk.save', cloud); }
        toast('Вы вошли: '+ml);
        location.reload();
      });
    } else {
      if(!LS.getItem(K_CODE)) LS.setItem(K_CODE, genCode());
      c.innerHTML='<h2>Аккаунт Google</h2><p class="mu sm2">Вы вошли как <b>'+m.replace(/</g,'&lt;')+'</b>. Код аккаунта: <b>'+LS.getItem(K_CODE)+'</b>. Прогресс автоматически сохраняется в облаке.</p>'+
        '<button class="b d sm" id="maccPush" style="width:100%">Сохранить сейчас</button>'+
        '<button class="b d sm" id="maccPull" style="width:100%;margin-top:8px">Загрузить из аккаунта</button>'+
        '<button class="b d sm" id="maccOut" style="width:100%;margin-top:8px">Выйти</button>'+
        '<p class="mstat" id="maccSt"></p>';
      c.querySelector('#maccPush').addEventListener('click', function(){ syncPush(false); toast('Сохраняю…'); });
      c.querySelector('#maccPull').addEventListener('click', async function(){
        var st=c.querySelector('#maccSt'); st.textContent='Загружаю…';
        var cloud=await cloudGet(m);
        if(cloud){ LS.setItem('fk.save', cloud); location.reload(); }
        else st.textContent='В аккаунте пока нет сохранения';
      });
      c.querySelector('#maccOut').addEventListener('click', function(){ LS.removeItem(K_MAIL); refresh(); });
    }
    return c;
  }

  function genXfer(){
    var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s='';
    for(var i=0;i<2;i++) s+=A[Math.floor(Math.random()*A.length)];
    s+='#';
    for(var j=0;j<3;j++) s+=A[Math.floor(Math.random()*A.length)];
    return s;
  }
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
      var code=(c.querySelector('#mxferIn').value||'').trim();
      if(!code){ st.textContent='Вставь код в поле выше'; return; }
      try{
        var raw=await unpackSave(code);
        JSON.parse(raw);
        LS.setItem('fk.save', raw);
        location.reload();
      }catch(e){ st.textContent='Код не подошёл'; }
    });
    return c;
  }

  function githubCard(){
    var c=ce('div','card'); c.setAttribute('data-mod','1');
    c.innerHTML='<h2>GitHub</h2><p class="mu sm2">Сайт с игрой и APK лежат на GitHub.</p>'+
      '<a class="b" href="'+SITE+'" target="_blank" rel="noopener">Открыть сайт</a>'+
      '<a class="b d" href="'+APK+'" target="_blank" rel="noopener">Скачать APK</a>'+
      '<p class="mu sm2" style="margin-top:12px"><b>Иконка на iPhone:</b> открой сайт в Safari → «Поделиться» → «На экран „Домой“» → «Добавить». Игра будет открываться с иконки как приложение.</p>'+
      '<p class="mu sm2">Оптимизация включена: без снега и лишних перерисовок.</p>';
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
    pg.insertBefore(accountCard(), promo);
    pg.appendChild(transferCard());
    pg.appendChild(githubCard());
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
