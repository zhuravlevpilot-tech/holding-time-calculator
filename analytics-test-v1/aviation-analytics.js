/* Aviation Analytics v1.0 — isolated transport test only, 2026-12-23. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.AviationAnalytics=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const ID=115407466, ORIGIN='https://zhuravlevpilot-tech.github.io';
  const DEV='aviation.analytics.test.developer.v1';
  const PRODUCTS=Object.freeze({cl600_holding:Object.freeze({path:'/holding-time-calculator/analytics-test-v1/',version:'6.29'})});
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
    const valid=Number.isSafeInteger(ID) && ID>0 && ID!==115404807 && !!product && !isCatalog && (opts.page===undefined || opts.page==='calculator');
    const allowAnalytics=typeof opts.allowAnalytics==='function'?opts.allowAnalytics:()=>false;
    const path=isCatalog?'/holding-time-calculator/catalog.html':product?.path;
    const title='Aviation Analytics TEST';
    const expectedPath=()=>{try{return w.location.pathname===path || (!isCatalog && w.location.pathname===path+'index.html');}catch(_){return false;}};
    let command=consumeDeveloperCommand(w), requested=false, initialized=false, failed=false, pwaPending=false, destroyed=false;
    let api=null;
    function permitted(){
      try{return valid && !command && !destroyed && !failed && w.location.origin===ORIGIN && expectedPath() && !w.location.search && !w.location.hash && !developer(w) && w.navigator.onLine===true && allowAnalytics()===true;}catch(_){return false;}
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
        const s=storage(w), key='aviation.analytics.test.pwa.v1.'+productId;
        if(!s || s.getItem(key)==='1')return false;
        pwaPending=true;
        const accepted=event('pwa',()=>{try{if(permitted())s.setItem(key,'1');}catch(_){} });
        if(!accepted)pwaPending=false;
        return accepted;
      }catch(_){return false;}
    }
    function start(){
      requested=true;
      if(!permitted())return false;
      if(initialized){firstPwa();return true;}
      try{
        // No collision with an independently installed tracker.
        if(typeof w.ym!=='undefined'){failed=true;return false;}
        const queue=function(){(queue.a=queue.a||[]).push(arguments);};queue.l=Date.now();w.ym=queue;
        // Use the live global function once the provider replaces its bootstrap stub.
        api=(...args)=>w.ym(...args);
        const tag=w.document.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';
        tag.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;
        tag.onerror=()=>{failed=true;};
        const cleanRef=''; // No raw incoming URL or query string forwarded by our own calls.
        api(ID,'init',{defer:true,webvisor:false,clickmap:false,trackLinks:false,trackHash:false,sendTitle:false,accurateTrackBounce:false,ssr:false,url:ORIGIN+path,referrer:cleanRef});
        initialized=true;
        if(!call('hit',ORIGIN+path,{title,referer:cleanRef,params:{calculator:isCatalog?'holding_catalog':productId,version:isCatalog?'catalog':product.version}})){failed=true;return false;}
        w.document.head.appendChild(tag);
        firstPwa();return true;
      }catch(_){failed=true;return false;}
    }
    function online(){if(requested)start();}
    function hashchange(){if(consumeDeveloperCommand(w)){command=true;try{w.location.reload();}catch(_){} }}
    try{w.addEventListener('online',online);w.addEventListener('hashchange',hashchange);}catch(_){}
    return Object.freeze({start,downloadClicked:()=>event('download'),calculationCompleted:()=>isCatalog?false:event('calculation'),
      stop:()=>{destroyed=true;try{w.removeEventListener('online',online);w.removeEventListener('hashchange',hashchange);}catch(_){}},
      // Requires reload for complete removal of an already-loaded third-party script.
      setDeveloperMode:(enabled)=>{const ok=setDeveloper(w,enabled===true);command=true;return ok;},
      isDeveloper:()=>developer(w)});
  }
  return Object.freeze({version:'1.0',counterId:ID,goals:GOALS,create,setDeveloperMode:setDeveloper});
});
