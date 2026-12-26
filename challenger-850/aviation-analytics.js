(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AviationAnalytics=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ID=115404807, ORIGIN='https://zhuravlevpilot-tech.github.io', PATH='/holding-time-calculator/challenger-850/';
const DEV='aviation.analytics.production.developer.v1', PWA='aviation.analytics.production.cl850.pwa.v1';
const GOALS=Object.freeze({download:'avi_download_click',calculation:'avi_calculation_completed',pwa:'avi_pwa_first_online'});
const PROBE=ORIGIN+PATH+'network-check.txt', TOKEN='AVIATION_ANALYTICS_PRODUCTION_V1';
const START_PROBE_MS=3000,EVENT_PROBE_MS=1200;
function storage(w){try{const s=w.localStorage;s.getItem(DEV);return s;}catch(_){return null;}}
function developer(w){try{const s=storage(w);return !s||s.getItem(DEV)==='1';}catch(_){return true;}}
function setDeveloper(w,on){try{const s=storage(w);if(!s)return false;s.setItem(DEV,on?'1':'0');return s.getItem(DEV)===(on?'1':'0');}catch(_){return false;}}
function create(w,opts={}){
 const valid=opts.productId==='cl600_holding'&&opts.page==='calculator';
 const allow=typeof opts.allowAnalytics==='function'?opts.allowAnalytics:()=>false;
 let stage='not_started',issue='',network='not_checked',epoch=0,stopped=false,ready=false,starting=null,frame=null,nonce='',seq=0,hitAttempted=false,command=false,pwaPending=false,frameState='not_requested';
 let probes=new Set(),pending=new Map(),sequence=0,probeHistory=[];
 const now=()=>typeof w.performance?.now==='function'?w.performance.now():Date.now();
 function notify(){try{opts.onDiagnostic?.();}catch(_){}}
 function base(){try{if(!valid)return 'INVALID_PRODUCT';if(command)return 'DEVELOPER_COMMAND';if(w.location.origin!==ORIGIN||![PATH,PATH+'index.html'].includes(w.location.pathname))return 'LOCATION_MISMATCH';if(w.location.search||w.location.hash)return 'URL_NOT_CLEAN';if(!storage(w))return 'STORAGE_UNAVAILABLE';if(developer(w))return 'DEVELOPER_MODE';if(allow()!==true)return 'CONSENT_REQUIRED';if(stopped)return 'STOPPED_RELOAD_REQUIRED';if(w.navigator.onLine!==true)return 'OFFLINE_HINT';return '';}catch(_){return 'GUARD_EXCEPTION';}}
 function live(e){return e===epoch&&!base();}
 function block(r){issue=r;notify();return false;}
 function diagnostics(){return {stage,reason:base()||(!ready?issue:'')||'NONE',lastIssue:issue||'NONE',initialized:ready,networkProbe:network,frame:frameState,sandbox:frame?.getAttribute('sandbox')||'not_present',parentHasYandexSDK:typeof w.ym!=='undefined',hitAttempted,developer:developer(w),consent:allow()===true,online:w.navigator.onLine===true,probeHistory:probeHistory.map(x=>({...x}))};}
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

 function cancel(reason){if(stopped)return;stopped=true;++epoch;ready=false;stage='stopped';issue=reason;for(const c of probes)c.abort();for(const finish of [...pending.values()])finish(false);if(frame){try{frame.remove();}catch(_){}frame=null;}frameState='removed';notify();}
 function receive(ev){if(!frame||ev.source!==frame.contentWindow||ev.origin!=='null')return;const d=ev.data;if(!d||d.protocol!=='avi-bridge-v2'||d.nonce!==nonce||!Number.isSafeInteger(d.id)||typeof d.ok!=='boolean'||Object.keys(d).length!==4)return;pending.get(d.id)?.(d.ok);}
 w.addEventListener('message',receive);
 function request(kind,limit){return new Promise(resolve=>{if(!frame||!live(epoch)||!['init','hit','download','calculation','pwa'].includes(kind)){resolve(false);return;}const id=++seq;let timer;const finish=ok=>{if(!pending.has(id))return;pending.delete(id);w.clearTimeout(timer);resolve(ok);};pending.set(id,finish);timer=w.setTimeout(()=>finish(false),limit);try{frame.contentWindow.postMessage({protocol:'avi-bridge-v2',nonce,id,kind},'*');}catch(_){finish(false);}});}
 async function openFrame(e){
  if(typeof w.ym!=='undefined')return block('PARENT_SDK_PRESENT');
  const rnd=w.crypto.getRandomValues(new Uint32Array(4));nonce=Array.from(rnd,x=>x.toString(16).padStart(8,'0')).join('');
  frame=w.document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('referrerpolicy','no-referrer');frame.setAttribute('aria-hidden','true');frame.hidden=true;frame.src=ORIGIN+PATH+'analytics-frame.html';frameState='loading';stage='loading_frame';notify();
  const loaded=await new Promise(resolve=>{let done=false,timer;const finish=ok=>{if(done)return;done=true;w.clearTimeout(timer);pending.delete(-1);if(frame){frame.onload=null;frame.onerror=null;}resolve(ok);};pending.set(-1,finish);timer=w.setTimeout(()=>finish(false),5000);frame.onload=()=>finish(true);frame.onerror=()=>finish(false);try{w.document.body.appendChild(frame);}catch(_){finish(false);}});
  if(!loaded||!live(e)){if(live(e))cancel('FRAME_LOAD_FAILED');return false;}
  frameState='initializing';notify();const ok=await request('init',10000);if(!ok||!live(e)){if(live(e))cancel('FRAME_SDK_NOT_READY');return false;}frameState='ready';return true;
 }
 async function event(key){if(!['download','calculation'].includes(key))return false;if(base()||!ready)return block(base()||'FRAME_NOT_READY');const e=epoch;if(!await probe(e,key)){if(live(e))cancel('EVENT_NETWORK_NOT_CONFIRMED');return false;}if(!live(e)||!ready)return false;const ok=await request(key,1000);if(!ok&&live(e))cancel('FRAME_EVENT_NOT_ACKNOWLEDGED');return ok&&live(e);}
 async function firstPwa(e){if(pwaPending||!live(e)||!ready)return false;let s;try{if(!(w.navigator.standalone===true||w.matchMedia('(display-mode: standalone)').matches))return false;s=storage(w);if(!s||s.getItem(PWA)==='1')return false;}catch(_){return false;}pwaPending=true;try{if(!await probe(e,'pwa')||!live(e)||!ready)return false;if(s.getItem(PWA)==='1')return false;s.setItem(PWA,'1');if(s.getItem(PWA)!=='1')return false;return await request('pwa',1000);}catch(_){return false;}finally{pwaPending=false;}}
 async function runStart(){const b=base();if(b)return block(b);if(ready)return true;const e=epoch;stage='checking_network';notify();if(!await probe(e,'before_frame')||!live(e)){if(live(e))cancel('NETWORK_NOT_CONFIRMED');return false;}if(!await openFrame(e)||!live(e))return false;if(!await probe(e,'before_hit')||!live(e)){if(live(e))cancel('NETWORK_BEFORE_HIT_FAILED');return false;}hitAttempted=true;if(!await request('hit',1000)||!live(e)){if(live(e))cancel('HIT_NOT_ACKNOWLEDGED');return false;}ready=true;stage='ready';issue='';notify();await firstPwa(e);return live(e)&&ready;}
 function start(){if(starting)return starting;starting=runStart().catch(()=>{cancel('START_ERROR');return false;}).finally(()=>{starting=null;});return starting;}
 function consumeCommand(){try{const h=w.location.hash;if(h!=='#avi-dev=1'&&h!=='#avi-dev=0')return false;setDeveloper(w,h==='#avi-dev=1');w.history.replaceState(null,'',w.location.pathname+w.location.search);return true;}catch(_){return true;}}
 command=consumeCommand();w.addEventListener('offline',()=>cancel('OFFLINE_EVENT'));w.addEventListener('pagehide',()=>cancel('PAGE_HIDDEN'));w.addEventListener('hashchange',()=>{if(consumeCommand()){command=true;cancel('DEVELOPER_CHANGE');try{w.location.reload();}catch(_){}}else cancel('HASH_CHANGED');});w.addEventListener('storage',e=>{if(e.key===DEV||e.key===null||allow()!==true)cancel('STORAGE_CHANGED');});
 return Object.freeze({start,diagnostics,downloadClicked:()=>event('download'),calculationCompleted:()=>event('calculation'),stop:()=>cancel('STOPPED'),setDeveloperMode:on=>{const ok=setDeveloper(w,on===true);cancel('DEVELOPER_CHANGE');return ok;},isDeveloper:()=>developer(w)});
}
return Object.freeze({version:'1.0-cl850-production-candidate',counterId:ID,goals:GOALS,create});
});