(function(){'use strict';
 const A=window.AviationAnalytics, KEY='aviation.analytics.test.consent.v13', $=id=>document.getElementById(id), PATH='/holding-time-calculator/analytics-test-v13/';
 const enabled=A.counterId===115407466;
 const allowed=()=>{try{return enabled&&localStorage.getItem(KEY)==='1'}catch(_){return false}};
 let cleanup='not_requested',sw='not_registered';
 const api=A.create(window,{productId:'cl600_holding',page:'calculator',allowAnalytics:allowed,onDiagnostic:()=>status()});
 const log=s=>{$('log').textContent=new Date().toISOString()+' '+s+'\n'+$('log').textContent.slice(0,3000)};
 function cleanURL(){
  const p=location.pathname;
  if(location.origin!=='https://zhuravlevpilot-tech.github.io'||(p!==PATH&&p!==PATH+'index.html')||location.hash){cleanup='blocked';return false;}
  if(!location.search){cleanup='already_clean';return true;}
  try{history.replaceState(null,'',p);cleanup=location.search?'failed':'removed';return cleanup==='removed';}catch(_){cleanup='failed';return false;}
 }
 function standalone(){try{return navigator.standalone===true||window.matchMedia('(display-mode: standalone)').matches}catch(_){return false}}
 function status(){
  $('status').textContent=(enabled?'Тестовый счётчик '+A.counterId:'Счётчик не настроен — отправка заблокирована')+' · Разрешение: '+(allowed()?'да':'нет')+' · Developer Mode: '+(api.isDeveloper()?'да':'нет')+' · Сеть: '+(navigator.onLine?'онлайн':'офлайн');
  $('allow').disabled=!enabled;
  $('diag').textContent=JSON.stringify({...api.diagnostics(),urlCleanup:cleanup,standalone:standalone(),serviceWorker:sw},null,2);
 }
 function start(){if(!enabled||!cleanURL()){log('Очистка URL не выполнена; отправка заблокирована');status();return false;}const ok=api.start();log(ok?'Инициализация запрошена; доставка не подтверждена':'Инициализация не выполнена');status();return ok;}
 $('allow').onclick=()=>{try{if(!enabled||!cleanURL()){log('Очистка URL не выполнена; отправка заблокирована');status();return;}localStorage.setItem(KEY,'1');if(!allowed())throw Error('consent');const ok=api.start();log(ok?'Инициализация запрошена; доставка не подтверждена':'Инициализация не выполнена')}catch(_){log('Хранилище недоступно')}status()};
 $('deny').onclick=()=>{api.stop();try{localStorage.removeItem(KEY);if(allowed())throw Error('consent');location.reload()}catch(_){log('Не удалось сохранить отзыв разрешения; модуль остановлен, не перезагружай страницу до устранения ошибки');status()}};
 for(const [id,on] of [['devon',true],['devoff',false]])$(id).onclick=()=>{if(api.setDeveloperMode(on))location.reload();else {log('Не удалось сохранить режим');status()}};
 $('calc').onclick=()=>{log(api.calculationCompleted()?'Вызов цели поставлен в API; доставка не подтверждена':'Цель не отправлена');status()};
 $('download').addEventListener('click',()=>{log(api.downloadClicked()?'Вызов цели поставлен в API; доставка не подтверждена':'Цель не отправлена');status()});
 $('refresh').onclick=status;
 window.addEventListener('online',()=>{if(allowed()&&!api.diagnostics().initialized)start();else status()});window.addEventListener('offline',status);
 if(allowed())start();else status();
 if('serviceWorker' in navigator){sw='registering';status();navigator.serviceWorker.register('./service-worker.js',{scope:'./'}).then(r=>{sw=r.active?'active':'registered';status();if(navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(x=>{if(x.scope===location.origin+PATH){sw='active';status()}})}).catch(()=>{sw='registration_error';status()});}
})();
