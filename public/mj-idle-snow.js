/* Compatibility entry point for existing pages. Old idle snow and accumulation removed. */
(function(){
  if(window.__mjSnowStarted)return;
  window.__mjSnowStarted=true;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
  function start(){if(document.hidden){document.addEventListener('visibilitychange',function onVisible(){if(!document.hidden){document.removeEventListener('visibilitychange',onVisible);start();}});return;}
    import('/mj-three-snow.js').catch(function(){/* Decorative effect: leave original theme intact. */});
  }
  if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
