/* Aviation Analytics CL850 PILOT 1.5 — isolated candidate; not released. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AviationAnalytics=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ID=115407466, ORIGIN='https://zhuravlevpilot-tech.github.io', PATH='/holding-time-calculator/analytics-pilot-cl850-v1/';
const DEV='aviation.analytics.pilot.cl850.developer.v1', PWA='aviation.analytics.pilot.cl850.pwa.v1';
const GOALS=Object.freeze({download:'avi_download_click',calculation:'avi_calculation_completed',pwa:'avi_pwa_first_online'});
const PROBE=ORIGIN+PATH+'network-check.txt', TOKEN='AVIATION_ANALYTICS_NETWORK_V15';
const META=Object.freeze({calculator:'cl600_holding',version:'6.29'}), READY='yacounter'+ID+'inited';
const START_PROBE_MS=3000, EVENT_PROBE_MS=1200, SDK_MS=8000, READY_MS=8000;
function storage(w){try{const s=w.localStorage;s.getItem(DEV);return s;}catch(_){return null;}}
function developer(w){try{const s=storage(w);return !s||s.getItem(DEV)==='1';}catch(_){return true;}}
function setDeveloper(w,on){try{const s=storage(w);if(!s)return false;s.setItem(DEV,on?'1':'0');return s.getItem(DEV)===(on?'1':'0');}catch(_){return false;}}
function create(w,opts={}){
 const valid=ID===115407466&&ID!==115404807&&opts.productId==='cl600_holding'&&(opts.page===undefined||opts.page==='calculator');
 const allow=typeof opts.allowAnalytics==='function'?opts.allowAnalytics:()=>false;
 let stage='not_started',issue='',loadState='not_requested',network='not_checked',epoch=0,stopped=false,ready=false,starting=null,stub=null,tag=null,initCalled=false,hitAttempted=false,pwaPending=false;
 let probes=new Set(),waits=new Set(),sequence=0,command=false;
 let initialQueue=null,initQueued=false,readySignal=false,bootstrapRejected=0,probeHistory=[],sdkAtLoad='not_checked';
 const now=()=>typeof w.performance?.now==='function'?w.performance.now():Date.now();
 function queueHooked(){try{return Array.isArray(stub?.a)&&typeof stub.a.push==='function'&&stub.a.push!==Array.prototype.push;}catch(_){return false;}}
 function dispatchKind(){return typeof w.ym!=='function'?'unavailable':w.ym!==stub?'replaced':queueHooked()?'sdk_push_hook':'plain_bootstrap';}
 function clearPendingInit(){if(initialQueue&&initialQueue.push===Array.prototype.push)initialQueue.length=0;if(stub?.a!==initialQueue&&Array.isArray(stub?.a)&&stub.a.push===Array.prototype.push)stub.a.length=0;}

 function consumeCommand(){try{const h=w.location.hash;if(h!=='#avi-dev=1'&&h!=='#avi-dev=0')return false;setDeveloper(w,h==='#avi-dev=1');w.history.replaceState(null,'',w.location.pathname+w.location.search);return true;}catch(_){return true;}}
 command=consumeCommand();
 function notify(){try{opts.onDiagnostic?.();}catch(_){}}
 function base(){try{if(!valid)return 'INVALID_COUNTER_OR_PRODUCT';if(command)return 'DEVELOPER_COMMAND';if(w.location.origin!==ORIGIN)return 'ORIGIN_MISMATCH';if(w.location.pathname!==PATH&&w.location.pathname!==PATH+'index.html')return 'PATH_MISMATCH';if(w.location.search)return 'QUERY_PRESENT';if(w.location.hash)return 'HASH_PRESENT';if(!storage(w))return 'STORAGE_UNAVAILABLE';if(developer(w))return 'DEVELOPER_MODE';if(allow()!==true)return 'CONSENT_REQUIRED';if(stopped)return 'STOPPED_RELOAD_REQUIRED';if(w.navigator.onLine!==true)return 'OFFLINE_HINT';return '';}catch(_){return 'GUARD_EXCEPTION';}}
 function live(e){return e===epoch&&!base();}
 function block(r){issue=r;notify();return false;}
 function isSDK(){return loadState==='loaded'&&readySignal&&['replaced','sdk_push_hook'].includes(dispatchKind());}
 function diagnostics(){return {stage,reason:base()||(!ready?issue:'')||'NONE',lastIssue:issue||'NONE',script:loadState,initialized:ready,networkProbe:network,originMatches:w.location.origin===ORIGIN,pathMatches:w.location.pathname===PATH||w.location.pathname===PATH+'index.html',queryPresent:!!w.location.search,hashPresent:!!w.location.hash,storageAvailable:!!storage(w),online:w.navigator.onLine===true,developer:developer(w),consent:allow()===true,ymType:typeof w.ym,sdkAtLoad,dispatchKind:dispatchKind(),readySignal,initQueued,bootstrapRejected,hitAttempted,probeHistory:probeHistory.map(x=>({...x}))};}
 // Every action has a new, bounded, nonpersistent request. No cached positive result.
 async function probe(e,phase){
  if(!live(e))return false;
  const limit=['calculation','download','pwa'].includes(phase)?EVENT_PROBE_MS:START_PROBE_MS;
  const t=now(), record={phase,limitMs:limit,status:null,redirected:null,urlMatches:null,tokenMatches:null,result:'checking',elapsedMs:null};
  probeHistory.push(record);if(probeHistory.length>12)probeHistory.shift();
  let c,timer;const finish=(result)=>{record.result=result;record.elapsedMs=Math.max(0,Math.round(now()-t));if(e===epoch){network=result==='OK'?'confirmed':'failed';issue=result==='OK'?'':'NETWORK_NOT_CONFIRMED';}notify();return result==='OK';};
  if(typeof w.fetch!=='function'||typeof w.AbortController!=='function'||typeof w.crypto?.getRandomValues!=='function')return finish('PROBE_UNAVAILABLE');
  c=new w.AbortController();probes.add(c);network='checking';notify();
  try{
   const rnd=w.crypto.getRandomValues(new Uint32Array(2));
   const url=PROBE+'?r='+Date.now().toString(36)+'-'+(++sequence)+'-'+rnd[0].toString(16)+rnd[1].toString(16);
   const work=(async()=>{try{const r=await w.fetch(url,{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:c.signal});
    if(c.signal.aborted)return 'ABORTED';record.status=r.status;record.redirected=!!r.redirected;record.urlMatches=r.url===url;
    if(r.redirected)return 'REDIRECT';if(r.status!==200)return 'HTTP_STATUS';if(!record.urlMatches)return 'URL_MISMATCH';
    const body=await r.text();if(c.signal.aborted)return 'ABORTED';record.tokenMatches=body.trim()===TOKEN;return record.tokenMatches?'OK':'TOKEN_MISMATCH';
   }catch(err){if(c.signal.aborted)return 'ABORTED';record.errorType=['TypeError','AbortError','NetworkError','SecurityError'].includes(err?.name)?err.name:'Error';return 'FETCH_OR_BODY_ERROR';}})();
   const deadline=new Promise(resolve=>{timer=w.setTimeout(()=>{resolve('TIMEOUT');c.abort();},limit);});
   const aborted=new Promise(resolve=>c.signal.addEventListener('abort',()=>resolve('ABORTED'),{once:true}));
   const result=await Promise.race([work,deadline,aborted]);
   if(!live(e))return finish('GUARD_CHANGED');
   if(result==='OK'&&(c.signal.aborted||now()-t>limit))return finish('DEADLINE_EXCEEDED');
   return finish(result);
  }catch(_){return finish('PROBE_EXCEPTION');}
  finally{w.clearTimeout(timer);probes.delete(c);}
 }
 function cancel(reason){
  if(stopped)return;
  ++epoch;stopped=true;ready=false;stage='stopped';issue=reason;
  for(const c of probes)c.abort();for(const f of [...waits])f(false);
  clearPendingInit();
  if(tag){try{tag.remove();}catch(_){}}
  if(initCalled&&['replaced','sdk_push_hook'].includes(dispatchKind())){try{w.ym(ID,'destruct');}catch(_){}}
  initCalled=false;
  notify();
 }
 // Cancellable wait; register listeners before dispatching any SDK command.
 function waitFor(ms,register){let finish;const promise=new Promise(resolve=>{let clean=()=>{},timer;let done=false;finish=ok=>{if(done)return;done=true;w.clearTimeout(timer);waits.delete(finish);try{clean();}catch(_){}resolve(ok);};waits.add(finish);timer=w.setTimeout(()=>finish(false),ms);try{clean=register(finish)||(()=>{});if(done)clean();}catch(_){finish(false);}});return {promise,cancel:()=>finish(false)};}
 async function loadSDK(e){
  if(typeof w.ym!=='undefined')return block('YM_ALREADY_DEFINED');
  // Documented bootstrap shape, but only one init may enter our own plain array.
  // No hit/goal may enter it, even if the SDK retains the function reference.
  stub=function(){const method=arguments[1];if(arguments[0]!==ID){bootstrapRejected++;return;}
   if(method==='init'&&stage==='waiting_counter'&&!stopped&&initCalled&&!initQueued&&!base()){
    initQueued=true;return (stub.a=stub.a||[]).push(arguments);
   }
   if(queueHooked()&&(method==='destruct'||(readySignal&&!base()&&ready&&(method==='hit'||method==='reachGoal'))))return stub.a.push(arguments);
   bootstrapRejected++;
  };initialQueue=[];stub.a=initialQueue;stub.l=Date.now();w.ym=stub;
  tag=w.document.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';tag.src='https://mc.yandex.ru/metrika/tag.js';
  loadState='requested';stage='waiting_counter';notify();
  const signal=waitFor(READY_MS,finish=>{const handler=()=>{if(initCalled&&live(e)){readySignal=true;finish(true);}};w.document.addEventListener(READY,handler);return ()=>w.document.removeEventListener(READY,handler);});
  const wait=waitFor(SDK_MS,finish=>{tag.onload=()=>{loadState='loaded';finish(true);};tag.onerror=()=>{loadState='error';finish(false);};return ()=>{tag.onload=null;tag.onerror=null;};});
  // A single defer:true init is queued immediately before inserting the SDK,
  // as the documented bootstrap must be available when the library executes.
  // Both readiness and load are bounded; no application hit or goal is queued.
  try{if(!live(e)){cancel('GUARD_BEFORE_INIT');return false;}initCalled=true;w.ym(ID,'init',{defer:true,triggerEvent:true,webvisor:false,clickmap:false,trackLinks:false,trackHash:false,sendTitle:false,accurateTrackBounce:false,ssr:false,ecommerce:false,disableYtm:true,childIframe:false,url:ORIGIN+PATH,referrer:''});
   if(!live(e)||!initQueued){cancel('INIT_BOOTSTRAP_REJECTED');return false;}stage='loading_sdk';notify();w.document.head.appendChild(tag);
  }catch(_){wait.cancel();signal.cancel();cancel('SDK_INSERT_OR_INIT_FAILED');return false;}
  const loaded=await wait.promise;
  if(!live(e))return false;
  sdkAtLoad=dispatchKind();if(!loaded||typeof w.ym!=='function'){if(loadState==='requested')loadState='timeout';cancel('SDK_LOAD_FAILED');return false;}
  stage='waiting_counter';notify();
  const signaled=await signal.promise;if(!live(e))return false;
  if(!signaled){cancel('COUNTER_READY_TIMEOUT');return false;}
  if(!isSDK()){cancel('READY_WITHOUT_DISPATCH');return false;}return true;
 }
 function call(method,...args){if(!ready||base()||!isSDK())return false;try{w.ym(ID,method,...args);return true;}catch(_){return block('SDK_CALL_FAILED');}}
 async function event(key){
  if(!Object.hasOwn(GOALS,key)||key==='pwa')return false;
  // Never wait for SDK startup and never retain a failed event for later delivery.
  if(base()||!ready||!isSDK())return block(base()||'SDK_NOT_READY');
  const e=epoch;if(!await probe(e,key)){if(live(e))cancel('EVENT_NETWORK_NOT_CONFIRMED');return false;}if(!live(e)||!ready||!isSDK())return false;
  return call('reachGoal',GOALS[key],{...META});
 }
 async function firstPwa(e){
  if(pwaPending||!live(e)||!ready)return false;
  let s;try{if(!(w.navigator.standalone===true||w.matchMedia('(display-mode: standalone)').matches))return false;s=storage(w);if(!s||s.getItem(PWA)==='1')return false;}catch(_){return false;}
  pwaPending=true;try{
   if(!await probe(e,'pwa')||!live(e)||!ready||!isSDK())return false;
   // At-most-one ATTEMPT per local storage; undercount is preferred to replays on ambiguous delivery.
   if(s.getItem(PWA)==='1')return false;s.setItem(PWA,'1');if(s.getItem(PWA)!=='1')return false;
   return call('reachGoal',GOALS.pwa,{...META});
  }catch(_){return block('PWA_STORAGE_ERROR');}finally{pwaPending=false;}
 }
 async function runStart(){
  const b=base();if(b)return block(b);if(ready)return true;
  const e=epoch;stage='checking_network';notify();
  if(!await probe(e,'before_sdk')||!live(e)){if(live(e))stage='not_started';notify();return false;}
  if(!await probe(e,'before_init')||!live(e)){if(live(e))stage='not_started';notify();return false;}
  if(!await loadSDK(e)||!live(e))return false;
  if(!await probe(e,'before_hit')||!live(e)){if(live(e))cancel('NETWORK_BEFORE_HIT_FAILED');return false;}
  ready=true;stage='ready';issue='';hitAttempted=true;
  if(!call('hit',ORIGIN+PATH,{title:'Aviation Analytics CL850 PILOT',referer:'',params:{...META}})){cancel('HIT_CALL_FAILED');return false;}
  notify();await firstPwa(e);return live(e)&&ready;
 }
 function start(){if(starting)return starting;starting=runStart().catch(()=>{cancel('START_ERROR');return false;}).finally(()=>{starting=null;});return starting;}
 // No online-event replay. A fresh launch/explicit consent action is required after a stopped session.
 function onOffline(){cancel('OFFLINE_EVENT');}
 function onHash(){if(consumeCommand()){command=true;cancel('DEVELOPER_CHANGE');try{w.location.reload();}catch(_){}}else cancel('HASH_CHANGED');}
 function onStorage(e){if(e.key===DEV||e.key===null||allow()!==true)cancel('STORAGE_CHANGED');}
 w.addEventListener('offline',onOffline);w.addEventListener('hashchange',onHash);w.addEventListener('storage',onStorage);
 return Object.freeze({start,diagnostics,downloadClicked:()=>event('download'),calculationCompleted:()=>event('calculation'),stop:()=>cancel('STOPPED'),setDeveloperMode:on=>{const ok=setDeveloper(w,on===true);cancel('DEVELOPER_CHANGE');return ok;},isDeveloper:()=>developer(w)});
}
return Object.freeze({version:'1.5-cl850-pilot',counterId:ID,goals:GOALS,create});
});
