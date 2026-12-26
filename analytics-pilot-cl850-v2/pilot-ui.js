(function(){'use strict';
const A=window.AviationAnalytics,KEY='aviation.analytics.pilot.cl850.consent.v2',PATH='/holding-time-calculator/analytics-pilot-cl850-v2/',$=x=>document.getElementById('avi-pilot-'+x);
const allowed=()=>{try{return A.counterId===115407466&&localStorage.getItem(KEY)==='1'}catch(_){return false}};
let api,cleanup='not_requested';
function status(){if(!api)return;const d=api.diagnostics();$('status').textContent='Тестовый счётчик '+A.counterId+' · Разрешение: '+(allowed()?'да':'нет')+' · Developer Mode: '+(api.isDeveloper()?'да':'нет')+' · Сеть: '+d.networkProbe;$('diag').textContent=JSON.stringify({...d,urlCleanup:cleanup,standalone:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,serviceWorker:navigator.serviceWorker?.controller?'active':'not_controlling'},null,2);}
const log=s=>{$('log').textContent=new Date().toISOString()+' '+s+'\n'+$('log').textContent.slice(0,3000)};
api=A.create(window,{productId:'cl600_holding',page:'calculator',allowAnalytics:allowed,onDiagnostic:status});
function cleanURL(){if(location.origin!=='https://zhuravlevpilot-tech.github.io'||![PATH,PATH+'index.html'].includes(location.pathname)||location.hash){cleanup='blocked';return false;}if(!location.search){cleanup='already_clean';return true;}try{history.replaceState(null,'',location.pathname);cleanup=location.search?'failed':'removed';return cleanup==='removed';}catch(_){cleanup='failed';return false;}}
async function start(){if(!cleanURL()){status();return false;}const ok=await api.start();log(ok?'Инициализация выполнена; доставка не подтверждена':'Инициализация не выполнена');status();return ok;}
function result(p){return Promise.resolve(p).then(ok=>{log(ok?'Вызов цели передан изолированному API; доставка не подтверждена':'Цель не отправлена');status();return ok;},()=>{log('Цель не отправлена');status();return false;});}
window.__aviationPilotAnalytics=Object.freeze({calculationCompleted:()=>result(api.calculationCompleted())});
$('allow').onclick=()=>{try{if(!cleanURL())return;localStorage.setItem(KEY,'1');if(allowed())void start();}catch(_){status();}};
$('deny').onclick=()=>{api.stop();try{localStorage.removeItem(KEY);if(!allowed())location.reload();}catch(_){status();}};
for(const [id,on] of [['devon',true],['devoff',false]])$(id).onclick=()=>{if(api.setDeveloperMode(on))location.reload();else status();};
let downloading=false;
$('download').addEventListener('click',async e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();if(downloading)return;downloading=true;
 // Hold navigation only until the bounded live network probe/goal dispatch.
 // Always initiate the file action even if analytics is unavailable.
 const link=e.currentTarget;
 try{await result(api.downloadClicked());}catch(_){}finally{
  try{const a=document.createElement('a');a.href=link.href;a.download=link.download;a.style.display='none';document.body.appendChild(a);a.click();a.remove();}finally{downloading=false;}
 }
});
$('refresh').onclick=status;window.addEventListener('online',status);window.addEventListener('offline',status);
if(allowed())void start();else status();
})();
