/* мод: бонус +50 000 ₽, отключение ботов-скупки, новые модели в объявлениях */
(function(){
  try{
    var BONUS=50000;
    // новые модели: [id, цена, памяти варианты, цвета, вид]
    var NEWM=[
      ['pixel10',62900,[128,256],['серый','голубой','чёрный'],'slab'],
      ['pixel10pro',84900,[128,256,512],['серый','белый','чёрный'],'slab'],
      ['pixel10proxl',99900,[256,512,1024],['серый','белый','голубой'],'slab'],
      ['pixel11',74900,[128,256],['серый','голубой','зелёный'],'slab'],
      ['pixel11pro',94900,[128,256,512],['серый','белый','чёрный'],'slab'],
      ['pixel11proxl',114900,[256,512,1024],['серый','белый','голубой'],'slab'],
      ['galaxya555g',24500,[128,256],['голубой','чёрный','фиолетовый'],'slab'],
      ['galaxya57',29900,[128,256],['голубой','чёрный','фиолетовый'],'slab'],
      ['galaxys26',78900,[128,256,512],['голубой','чёрный','белый'],'slab'],
      ['galaxys26plus',92900,[256,512],['голубой','чёрный','серый'],'slab'],
      ['galaxyzflip7',64900,[256,512],['мятный','чёрный','синий'],'flip'],
      ['galaxyzfold7',109900,[256,512,1024],['чёрный','синий','серебристый'],'fold'],
      ['iphone18',103900,[256,512],['чёрный','голубой','розовый'],'slab'],
      ['xiaomi16',64900,[256,512],['чёрный','белый','зелёный'],'slab'],
      ['oneplus15',67900,[256,512],['чёрный','зелёный','белый'],'slab'],
      ['pc5080',260000,[2048,4096],['чёрный'],'pc'],
      ['pcultra',920000,[4096,8192],['чёрный'],'pc'],
      ['nbmbp14m5',230000,[512,1024],['чёрный','серебристый'],'nb'],
      ['nbrogstrix18',210000,[1024,2048],['чёрный'],'nb'],
      ['mon4k',79000,[1],['чёрный'],'mon'],
      ['ipadprom5',95000,[256,512,1024],['серый','белый'],'tab']
    ];
    var MNAMES=['Артём','Денис','Иван','Максим','Кирилл','Павел','Роман','Егор'];
    var FNAMES=['Анна','Мария','Ольга','Дарья','Полина','Ксения','Алиса','Елена'];
    var WHY=['Продаю, потому что купил новый.','Не пригодился, лежит без дела.','Нужны деньги, продаю срочно.','Переезжаю, распродаю лишнее.','Подарили, но мне не подошёл.'];
    var TXT=['Всё работает, к использованию готов.','Аккуратно пользовался, состояние отличное.','Полный комплект, почти как новый.','Продаю недорого, торг возможен.','Отличный вариант за свои деньги.','Состояние хорошее, проверка на месте.'];
    function rnd(a,b){ return a+Math.floor(Math.random()*(b-a+1)); }
    function pick(arr){ return arr[rnd(0,arr.length-1)]; }
    function addNewAds(s){
      if(!Array.isArray(s.ads) || !s.ads.length) return false;
      var have={}, i;
      for(i=0;i<s.ads.length;i++){ if(s.ads[i] && s.ads[i].ph) have[s.ads[i].ph.m]=1; }
      var mx=s.nid||0;
      for(i=0;i<s.ads.length;i++){ if(s.ads[i] && s.ads[i].id>mx) mx=s.ads[i].id; }
      var changed=false;
      for(var j=0;j<NEWM.length;j++){
        var nu=NEWM[j], id=nu[0];
        if(have[id]) continue;
        var tpl=s.ads[rnd(0,s.ads.length-1)] || s.ads[0];
        var npc={};
        for(var k in tpl.npc){ npc[k]=tpl.npc[k]; }
        var female=Math.random()<0.3;
        npc.x=female?'f':'m';
        npc.n=female?pick(FNAMES):pick(MNAMES);
        npc.s=rnd(1000,9999);
        npc.hon=Math.random()<0.5?1:0;
        npc.box=rnd(1,2);
        npc.why=pick(WHY);
        npc.yr=rnd(2014,2025);
        npc.rt=Math.round((3.8+Math.random()*1.2)*100)/100;
        npc.tech=rnd(5,85);
        var wear=rnd(72,98), batt=(nu[4]==='pc'||nu[4]==='mon'||nu[4]==='nb'||nu[4]==='tab')?100:rnd(86,100);
        var mk=Math.round(nu[1]*(0.65+wear/300)/100)*100;
        var ask=Math.round(mk*(1.04+Math.random()*0.12)/100)*100;
        var lim=Math.round(mk*(0.84+Math.random()*0.1)/100)*100;
        mx++;
        s.ads.push({
          id:mx,
          ph:{m:id, mem:pick(nu[2]), col:pick(nu[3]), wear:wear, batt:batt, def:[], seed:rnd(1000,9999)},
          npc:npc,
          dec:[],
          at:{k:tpl.at.k, n:tpl.at.n},
          mk:mk, ask:ask, lim:lim,
          txt:pick(TXT),
          t0:tpl.t0, ttl:tpl.ttl
        });
        have[id]=1; changed=true;
      }
      if(changed){ s.nid=mx; }
      return changed;
    }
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
        // новые модели в ленте объявлений
        try{ if(addNewAds(s)) changed=true; }catch(e){}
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
