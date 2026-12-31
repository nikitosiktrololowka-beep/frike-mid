/* мод: бонус +50 000 ₽, отключение ботов-скупки, новые модели в объявлениях, перенос сохранения */
(function(){
  try{
    var BONUS=50000;
    var OG=Storage.prototype.getItem, OS=Storage.prototype.setItem;
    var pending=null;
    try{
      pending=sessionStorage.getItem('fk.mod.restore');
      if(pending){ sessionStorage.removeItem('fk.mod.restore'); }
    }catch(e){}
    if(pending){ try{ OS.call(localStorage,'fk.save',pending); }catch(e){} }
    var NEWM=[["pixel10", 62900, [128, 256], ["серый", "голубой", "чёрный"], "slab"], ["pixel10pro", 84900, [128, 256, 512], ["серый", "белый", "чёрный"], "slab"], ["pixel10proxl", 99900, [256, 512, 1024], ["серый", "белый", "голубой"], "slab"], ["pixel11", 74900, [128, 256], ["серый", "голубой", "зелёный"], "slab"], ["pixel11pro", 94900, [128, 256, 512], ["серый", "белый", "чёрный"], "slab"], ["pixel11proxl", 114900, [256, 512, 1024], ["серый", "белый", "голубой"], "slab"], ["galaxya555g", 24500, [128, 256], ["голубой", "чёрный", "фиолетовый"], "slab"], ["galaxya57", 29900, [128, 256], ["голубой", "чёрный", "фиолетовый"], "slab"], ["galaxys26", 78900, [128, 256, 512], ["голубой", "чёрный", "белый"], "slab"], ["galaxys26plus", 92900, [256, 512], ["голубой", "чёрный", "серый"], "slab"], ["galaxyzflip7", 64900, [256, 512], ["мятный", "чёрный", "синий"], "flip"], ["galaxyzfold7", 109900, [256, 512, 1024], ["чёрный", "синий", "серебристый"], "fold"], ["iphone18", 103900, [256, 512], ["чёрный", "голубой", "розовый"], "slab"], ["xiaomi16", 64900, [256, 512], ["чёрный", "белый", "зелёный"], "slab"], ["oneplus15", 67900, [256, 512], ["чёрный", "зелёный", "белый"], "slab"], ["pc5080", 260000, [2048, 4096], ["чёрный"], "pc"], ["pcultra", 920000, [4096, 8192], ["чёрный"], "pc"], ["nbmbp14m5", 230000, [512, 1024], ["чёрный", "серебристый"], "nb"], ["nbrogstrix18", 210000, [1024, 2048], ["чёрный"], "nb"], ["mon4k", 79000, [1], ["чёрный"], "mon"], ["ipadprom5", 95000, [256, 512, 1024], ["серый", "белый"], "tab"], ["sonyxm6", 32000, [1], ["чёрный", "серебристый"], "aud"], ["airpodspro3", 23000, [1], ["белый"], "aud"], ["airpodsmaxusbc", 52000, [1], ["синий", "оранжевый", "фиолетовый"], "aud"], ["boseultra", 28000, [1], ["чёрный", "белый"], "aud"], ["beatsstudiopro", 19000, [1], ["чёрный", "песочный"], "aud"], ["marshallmajor5", 12000, [1], ["чёрный"], "aud"], ["jbltune770", 7500, [1], ["чёрный", "белый", "синий"], "aud"], ["galaxybuds3pro", 17000, [1], ["серебристый", "белый"], "aud"], ["pixelbudspro2", 17000, [1], ["чёрный", "серый", "розовый"], "aud"], ["nothingeara", 6500, [1], ["белый", "чёрный", "жёлтый"], "aud"], ["sennheiserm4", 24000, [1], ["чёрный", "белый"], "aud"], ["hyperxcloud3", 9500, [1], ["чёрный", "красный"], "aud"], ["razerblacksharkv2", 13000, [1], ["чёрный", "белый"], "aud"], ["logitechg435", 4500, [1], ["чёрный", "белый", "сиреневый"], "aud"], ["honorchoicex5", 2800, [1], ["белый", "чёрный"], "aud"], ["redmibuds6pro", 5500, [1], ["чёрный", "белый", "синий"], "aud"], ["freebudspro4", 14000, [1], ["чёрный", "белый", "зелёный"], "aud"], ["jblcharge6", 14000, [1], ["чёрный", "синий", "красный"], "snd"], ["jblgo4", 4000, [1], ["чёрный", "синий", "красный"], "snd"], ["marshallemberton3", 15000, [1], ["чёрный", "кремовый"], "snd"], ["yandexmax", 20000, [1], ["чёрный"], "snd"], ["yandexmini2", 6000, [1], ["чёрный", "белый", "синий"], "snd"], ["ps4slim", 20000, [512, 1024], ["чёрный", "белый"], "con"], ["ps5slim", 60000, [1024], ["белый"], "con"], ["ps5digital", 40000, [825], ["белый"], "con"], ["ps3superslim", 12000, [500], ["чёрный"], "con"], ["xboxones", 16000, [500, 1024], ["белый"], "con"], ["xboxonex", 22000, [1024], ["чёрный"], "con"], ["xbox360", 7000, [250, 500], ["белый", "чёрный"], "con"], ["segamd", 5000, [1], ["чёрный"], "con"], ["dreamcast", 6500, [1], ["белый"], "con"], ["gamecube", 6500, [1], ["фиолетовый", "серебристый"], "con"], ["wii", 5000, [512], ["белый", "чёрный"], "con"], ["wiiu", 8000, [8000, 32000], ["чёрный", "белый"], "con"], ["n64", 7000, [1], ["серый"], "con"], ["snes", 6000, [1], ["серый"], "con"], ["switchv1", 16000, [32, 64], ["серый", "неон"], "port"], ["switchv2", 19000, [32, 64], ["серый", "неон"], "port"], ["psp2000", 7000, [1], ["чёрный", "белый", "серебристый"], "port"], ["psvita2000", 14000, [1], ["чёрный", "белый", "голубой"], "port"], ["steamdeck512", 38000, [512], ["чёрный"], "port"], ["rogallyx", 60000, [1024], ["чёрный"], "port"], ["dualshock3", 1800, [1], ["чёрный"], "pad"], ["xboxelite2", 12000, [1], ["чёрный", "белый"], "pad"], ["switchpro", 5500, [1], ["чёрный"], "pad"], ["8bitdo", 6000, [1], ["чёрный", "белый"], "pad"], ["ipadmini7", 49000, [128, 256, 512], ["серый", "белый"], "tab"], ["ipad11", 30000, [128, 256], ["серебристый", "белый"], "tab"], ["galaxytabs10ultra", 70000, [256, 512, 1024], ["серый"], "tab"], ["mipad7", 25000, [128, 256], ["серый", "синий"], "tab"], ["awatch11", 32000, [1], ["чёрный", "серебристый"], "wch"], ["gwatch8", 19000, [1], ["чёрный", "серебристый"], "wch"], ["miband10", 3500, [1], ["чёрный", "розовый"], "wch"]];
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
          npc:npc, dec:[], at:{k:tpl.at.k, n:tpl.at.n},
          mk:mk, ask:ask, lim:lim, txt:pick(TXT), t0:tpl.t0, ttl:tpl.ttl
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
        if(s.want && s.want.on){ s.want.on=0; changed=true; }
        if(Array.isArray(s.th)){
          var th=s.th.filter(function(t){ return !(t && t.in); });
          if(th.length!==s.th.length){ s.th=th; changed=true; }
        }
        try{ if(addNewAds(s)) changed=true; }catch(e){}
        return changed ? JSON.stringify(s) : null;
      }catch(e){ return null; }
    }
    Storage.prototype.getItem=function(k){
      var v;
      if(k==='fk.save' && pending){ v=pending; pending=null; try{ OS.call(localStorage,k,v); }catch(e){} }
      else v=OG.call(this,k);
      if(k==='fk.save' && v){
        var nv=addBonus(v);
        if(nv){ try{ OS.call(localStorage,k,nv); }catch(e){} v=nv; }
      }
      return v;
    };
    Storage.prototype.setItem=function(k,v){
      if(k==='fk.save' && v){
        var nv=addBonus(v);
        if(nv){
          OS.call(this,k,nv);
          try{
            if(!sessionStorage.getItem('fk.mod.rl')){
              sessionStorage.setItem('fk.mod.rl','1');
              setTimeout(function(){ try{ location.reload(); }catch(e){} }, 80);
            }
          }catch(e){}
          return;
        }
      }
      return OS.call(this,k,v);
    };
  }catch(e){}
})();
