/* Gtmo Shop · tema Claro / Oscuro / Sistema (se carga en <head> para que no haya parpadeo) */
(function(){"use strict";
var d=document.documentElement,K="gs-tema",mq=null;
try{mq=matchMedia("(prefers-color-scheme: dark)")}catch(e){}
d.classList.add("js");
function get(){try{var v=localStorage.getItem(K);return v==="claro"||v==="oscuro"?v:"sistema"}catch(e){return"sistema"}}
function apply(m){
  var dark=m==="oscuro"||(m==="sistema"&&!!mq&&mq.matches);
  d.dataset.theme=dark?"dark":"light";d.dataset.tema=m;
  var t=document.querySelector('meta[name="theme-color"]');if(t)t.setAttribute("content",dark?"#0c2f2d":"#0f766e");
}
window.GSTema={get:get,set:function(m){try{if(m==="sistema")localStorage.removeItem(K);else localStorage.setItem(K,m)}catch(e){}apply(m)}};
apply(get());
if(mq&&mq.addEventListener)mq.addEventListener("change",function(){if(get()==="sistema")apply("sistema")});
})();
