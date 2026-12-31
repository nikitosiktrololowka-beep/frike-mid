/* мод: бонус +50 000 ₽ при первом заходе (один раз на сохранение) + отключение ботов-скупки */
(function(){
  try{
    var BONUS=50000;
    function addBonus(v){
      try{
        var s=JSON.parse(v), changed=false;
        if(typeof s.money==='number' && !s.b52){
          s.money+=BONUS; s.b52=1; changed=true;
          try{ sessionStorage.setItem('fk.mod.justBonus','1'); }catch(e){}
        }
        if(!s.b100){ s.xp=Math.max(s.xp||0, 500000); s.b100=1; changed=true; }
        // скупка: выключаем и убираем чаты-предложения от ботов
        if(s.want && s.want.on){ s.want.on=0; changed=true; }
        if(Array.isArray(s.th)){
          var th=s.th.filter(function(t){ return !(t && t.in); });
          if(th.length!==s.th.length){ s.th=th; changed=true; }
        }
        return changed ? JSON.stringify(s) : null;
      }catch(e){ return null; }
    }
    // чтение сохранения игрой
    var og=Storage.prototype.getItem;
    Storage.prototype.getItem=function(k){
      var v=og.call(this,k);
      if(k==='fk.save' && v){
        var nv=addBonus(v);
        if(nv){ try{ Storage.prototype.setItem.call(localStorage,k,nv); }catch(e){} v=nv; }
      }
      return v;
    };
    // новая игра: игра пишет первое сохранение (деньги 6000, без b50) — добавляем и перезагружаем один раз,
    // чтобы интерфейс подхватил сумму
    var os=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k==='fk.save' && v){
        var nv=addBonus(v);
        if(nv){
          os.call(this,k,nv);
          try{
            if(!sessionStorage.getItem('fk.mod.rl')){
              sessionStorage.setItem('fk.mod.rl','1');
              setTimeout(function(){ try{ location.reload(); }catch(e){} }, 80);
            }
          }catch(e){}
          return;
        }
      }
      return os.call(this,k,v);
    };
  }catch(e){}
})();
