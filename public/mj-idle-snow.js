/* Compatibility entry point for existing pages. Old idle snow and accumulation removed. */
(function(){
  if(window.__mjSnowStarted)return;
  window.__mjSnowStarted=true;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
  function start(){if(document.hidden){document.addEventListener('visibilitychange',function onVisible(){if(!document.hidden){document.removeEventListener('visibilitychange',onVisible);start();}});return;}
    import('/mj-three-snow.js').catch(function(){/* Decorative effect: leave original theme intact. */});
  }
  function idleStart(){if('requestIdleCallback' in window)window.requestIdleCallback(start,{timeout:2500});else window.setTimeout(start,1000);}
  if(document.readyState==='complete')idleStart();else window.addEventListener('load',idleStart,{once:true});
})();
