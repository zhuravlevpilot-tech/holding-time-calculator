(function(){'use strict';
 const A=window.AviationAnalytics, KEY='aviation.analytics.test.consent.v1', $=id=>document.getElementById(id);
 const enabled=Number.isSafeInteger(A.counterId)&&A.counterId>0&&A.counterId!==115404807;
 const allowed=()=>{try{return enabled&&localStorage.getItem(KEY)==='1'}catch(_){return false}};
 const api=A.create(window,{productId:'cl600_holding',page:'calculator',allowAnalytics:allowed});
 const log=s=>{$('log').textContent=new Date().toISOString()+' '+s+'\n'+$('log').textContent.slice(0,3000)};
 function status(){ $('status').textContent=(enabled?'Тестовый счётчик '+A.counterId:'Счётчик не настроен — отправка заблокирована')+' · Разрешение: '+(allowed()?'да':'нет')+' · Developer Mode: '+(api.isDeveloper()?'да':'нет')+' · Сеть: '+(navigator.onLine?'онлайн':'офлайн'); $('allow').disabled=!enabled; }
 $('allow').onclick=()=>{try{localStorage.setItem(KEY,'1');log(api.start()?'Инициализация запрошена; доставка не подтверждена':'Инициализация не выполнена')}catch(_){log('Хранилище недоступно')}status()};
 $('deny').onclick=()=>{try{localStorage.removeItem(KEY)}catch(_){}api.stop();location.reload()};
 for(const [id,on] of [['devon',true],['devoff',false]])$(id).onclick=()=>{if(api.setDeveloperMode(on))location.reload();else log('Не удалось сохранить режим')};
 $('calc').onclick=()=>log(api.calculationCompleted()?'Вызов цели поставлен в API; доставка не подтверждена':'Цель не отправлена');
 $('download').addEventListener('click',()=>log(api.downloadClicked()?'Вызов цели поставлен в API; доставка не подтверждена':'Цель не отправлена'));
 window.addEventListener('online',status);window.addEventListener('offline',status);
 api.start();status();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js',{scope:'./'}).catch(()=>log('Регистрация SW не подтверждена'));
})();
