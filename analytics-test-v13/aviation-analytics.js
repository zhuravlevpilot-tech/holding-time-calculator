/* Aviation Analytics v1.0 — isolated full PWA test v1.3, 2026-12-23. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.AviationAnalytics=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const ID=115407466, ORIGIN='https://zhuravlevpilot-tech.github.io';
  const DEV='aviation.analytics.test.developer.v13';
  const PRODUCTS=Object.freeze({cl600_holding:Object.freeze({path:'/holding-time-calculator/analytics-test-v13/',version:'6.29'})});
  const GOALS=Object.freeze({download:'avi_download_click',calculation:'avi_calculation_completed',pwa:'avi_pwa_first_online'});
  function storage(w){try{const s=w.localStorage; s.getItem(DEV); return s;}catch(_){return null;}}
  function developer(w){try{const s=storage(w);return !s || s.getItem(DEV)==='1';}catch(_){return true;}}
  function setDeveloper(w,value){
    try{const s=storage(w);if(!s)return false;s.setItem(DEV,value?'1':'0');return s.getItem(DEV)===(value?'1':'0');}catch(_){return false;}
  }
  function consumeDeveloperCommand(w){
    try{const hash=w.location.hash; if(hash!=='#avi-dev=1' && hash!=='#avi-dev=0')return false;
      setDeveloper(w,hash==='#avi-dev=1');
      try{w.history.replaceState(null,'',w.location.pathname+w.location.search);}catch(_){}
      return true; // This navigation never initializes analytics, even when disabling developer mode.
    }catch(_){return true;}
  }
  function create(w,options){
    const opts=options||{}, productId=opts.productId, product=Object.hasOwn(PRODUCTS,productId)?PRODUCTS[productId]:null, isCatalog=opts.page==='holding_catalog';
    const valid=ID===115407466 && ID!==115404807 && !!product && !isCatalog && (opts.page===undefined || opts.page==='calculator');
    const allowAnalytics=typeof opts.allowAnalytics==='function'?opts.allowAnalytics:()=>false;
    const path=isCatalog?'/holding-time-calculator/catalog.html':product?.path;
    const title='Aviation Analytics TEST';
    const expectedPath=()=>{try{return w.location.pathname===path || (!isCatalog && w.location.pathname===path+'index.html');}catch(_){return false;}};
    let command=consumeDeveloperCommand(w), requested=false, initialized=false, failed=false, pwaPending=false, destroyed=false;
    let api=null, stage='not_started', issue='', loadState='not_requested';
    function notify(){try{opts.onDiagnostic?.();}catch(_){}}
    function block(reason){issue=reason;return false;}
    function reason(){
      try{
        if(!valid)return 'INVALID_COUNTER_OR_PRODUCT';
        if(command)return 'DEVELOPER_COMMAND';
        if(destroyed)return 'STOPPED';
        if(failed)return issue||'PREVIOUS_FAILURE';
        if(w.location.origin!==ORIGIN)return 'ORIGIN_MISMATCH';
        if(!expectedPath())return 'PATH_MISMATCH';
        if(w.location.search)return 'QUERY_PRESENT';
        if(w.location.hash)return 'HASH_PRESENT';
        if(!storage(w))return 'STORAGE_UNAVAILABLE';
        if(developer(w))return 'DEVELOPER_MODE';
        if(w.navigator.onLine!==true)return 'OFFLINE';
        if(allowAnalytics()!==true)return 'CONSENT_REQUIRED';
        return '';
      }catch(e){return 'GUARD_EXCEPTION:'+String(e?.name||'Error');}
    }
    function permitted(){return reason()==='';}
    function diagnostics(){
      return {stage,reason:reason()||'NONE',lastIssue:issue||'NONE',script:loadState,initialized,originMatches:w.location.origin===ORIGIN,pathMatches:expectedPath(),queryPresent:!!w.location.search,hashPresent:!!w.location.hash,storageAvailable:!!storage(w),online:w.navigator.onLine===true,developer:developer(w),consent:allowAnalytics()===true,ymType:typeof w.ym};
    }
    function call(method,...args){try{if(!permitted() || !initialized || typeof api!=='function')return false;api(ID,method,...args);return true;}catch(_){return false;}}
    function event(key,callback){
      if(!Object.hasOwn(GOALS,key))return false;
      const params={calculator:productId,version:product.version};
      return callback?call('reachGoal',GOALS[key],params,callback):call('reachGoal',GOALS[key],params);
    }
    function firstPwa(){
      if(isCatalog || !permitted() || !initialized || pwaPending)return false;
      try{
        const standalone=w.navigator.standalone===true || w.matchMedia('(display-mode: standalone)').matches;
        if(!standalone)return false;
        const s=storage(w), key='aviation.analytics.test.pwa.v13.'+productId;
        if(!s || s.getItem(key)==='1')return false;
        pwaPending=true;
        const accepted=event('pwa',()=>{try{if(permitted())s.setItem(key,'1');}catch(_){} });
        if(!accepted)pwaPending=false;
        return accepted;
      }catch(_){return false;}
    }
    function start(){
      requested=true;
      if(!permitted())return block(reason());
      issue='';
      if(initialized){firstPwa();return true;}
      try{
        // No collision with an independently installed tracker.
        stage='check_ym';
        if(typeof w.ym!=='undefined'){failed=true;return block('YM_ALREADY_DEFINED');}
        stage='bootstrap';
        const queue=function(){(queue.a=queue.a||[]).push(arguments);};queue.l=Date.now();w.ym=queue;
        // Use the live global function once the provider replaces its bootstrap stub.
        api=(...args)=>w.ym(...args);
        stage='create_tag';
        const tag=w.document.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';
        tag.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;
        tag.onerror=()=>{failed=true;issue='SCRIPT_LOAD_ERROR';loadState='error';notify();};
        tag.onload=()=>{loadState='loaded';notify();};
        const cleanRef=''; // No raw incoming URL or query string forwarded by our own calls.
        stage='init_queue';
        api(ID,'init',{defer:true,webvisor:false,clickmap:false,trackLinks:false,trackHash:false,sendTitle:false,accurateTrackBounce:false,ssr:false,url:ORIGIN+path,referrer:cleanRef});
        initialized=true;
        stage='hit_queue';
        if(!call('hit',ORIGIN+path,{title,referer:cleanRef,params:{calculator:isCatalog?'holding_catalog':productId,version:isCatalog?'catalog':product.version}})){failed=true;return block('HIT_QUEUE_FAILED');}
        stage='append_tag';loadState='requested';
        w.document.head.appendChild(tag);
        stage='queued';firstPwa();return true;
      }catch(e){failed=true;return block('EXCEPTION_AT_'+stage+':'+String(e?.name||'Error'));}
    }
    function online(){if(requested)start();}
    function hashchange(){if(consumeDeveloperCommand(w)){command=true;try{w.location.reload();}catch(_){} }}
    try{w.addEventListener('online',online);w.addEventListener('hashchange',hashchange);}catch(_){}
    return Object.freeze({start,diagnostics,downloadClicked:()=>event('download'),calculationCompleted:()=>isCatalog?false:event('calculation'),
      stop:()=>{destroyed=true;try{w.removeEventListener('online',online);w.removeEventListener('hashchange',hashchange);}catch(_){}},
      // Requires reload for complete removal of an already-loaded third-party script.
      setDeveloperMode:(enabled)=>{const ok=setDeveloper(w,enabled===true);command=true;return ok;},
      isDeveloper:()=>developer(w)});
  }
  return Object.freeze({version:'1.3-test',counterId:ID,goals:GOALS,create,setDeveloperMode:setDeveloper});
});
