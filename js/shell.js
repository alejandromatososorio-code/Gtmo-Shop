/* Gtmo Shop · estructura de la app: menú lateral, avisos, barra inferior y banner de promociones */
(function(){"use strict";
const {$,$$,esc,ls,S}=GS;
const BG=["#bar","#nt","#app",".foot","#tab"];

/* ===== Nivel de efectos: arranca en "lite" y sube a "std" solo si el teléfono va fluido (?fx=lite|std para probar) ===== */
(function(){
  const h=document.documentElement,q=new URLSearchParams(location.search).get("fx"),set=n=>{h.dataset.fx=n;GS.fx=n};
  if(q==="lite"||q==="std")return set(q);
  const c=navigator.connection||{},m=navigator.deviceMemory||4;
  if(c.saveData||/2g/.test(c.effectiveType||"")||m<=2||matchMedia("(prefers-reduced-motion: reduce)").matches)return set("lite");
  set("lite");
  const run=()=>setTimeout(()=>{let n=0,last=0,sum=0;(function f(t){if(last){sum+=t-last;n++}last=t;n<24?requestAnimationFrame(f):set(sum/n>34?"lite":"std")})(performance.now())},700);
  document.readyState==="complete"?run():addEventListener("load",run,{once:true});
})();

/* ===== Barra inferior, campana y punto del perfil ===== */
function tabActual(){
  const h=location.hash.replace(/^#\/?/,"").split("/")[0];
  return h==="categorias"||h==="c"||h==="ofertas"?"cat":h==="carrito"?"cart":h==="cuenta"||h==="envio"||h==="avisos"?"me":h===""||h==="p"||h==="favoritos"||h==="ayuda"?"home":"";
}
GS.shellPaint=()=>{
  const t=tabActual();
  $$("#tab a").forEach(a=>{if(a.dataset.tab===t)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  const e=GS.estado(),n=GS.avisosCount(),nb=$("#nb"),td=$("#tdot");
  if(nb){nb.textContent=n>9?"9+":n;nb.hidden=!n}
  const bell=$("#bell");if(bell)bell.setAttribute("aria-label",n?"Avisos: "+n+" sin atender":"Avisos");
  if(td)td.hidden=e.listo;
};

/* ===== Avisos: tareas pendientes + mensajes de la tienda ===== */
function lista(){
  const e=GS.estado(),a=[],cart=Object.values(S.cart).reduce((x,y)=>x+y,0);
  if(!e.cuenta)a.push({id:"t1",task:1,t:"Crea tu cuenta o inicia sesión",s:"Guarda tus datos y haz tus pedidos más rápido.",h:"#/cuenta",b:"Entrar"});
  else if(!e.perfil)a.push({id:"t2",task:1,t:"Configura tu perfil",s:"Falta: "+e.falta.join(", ")+". Lo necesitamos para hacer tus pedidos.",h:"#/cuenta",b:"Completar perfil"});
  else if(!e.envio)a.push({id:"t3",task:1,t:"Configura tus datos de envío",s:"Falta tu dirección de entrega: zona, dirección exacta y punto de referencia.",h:"#/envio",b:"Completar envío"});
  if(cart>0)a.push({id:"t4",soft:1,t:"Tienes "+cart+(cart===1?" producto":" productos")+" en tu carrito",s:e.listo?"Cuando quieras, confirma tu pedido por WhatsApp.":"Completa tus datos para poder enviarlo.",h:"#/carrito",b:"Ver carrito"});
  const vistos=ls.get("leidos",[]);
  ((S.d&&S.d.avisos)||[]).forEach(x=>{const [t,s]=String(x).split("|");a.push({id:"n"+GS.hash(x),t:(t||"").trim(),s:(s||"").trim(),nuevo:!vistos.includes("n"+GS.hash(x))})});
  return a;
}
GS.avisosCount=()=>lista().filter(x=>x.task||x.nuevo).length;
GS.avisosV=()=>{
  const a=lista(),ids=a.filter(x=>x.nuevo).map(x=>x.id);
  if(ids.length)setTimeout(()=>{ls.set("leidos",[...new Set([...ls.get("leidos",[]),...ids])].slice(-60));GS.shellPaint()},400);
  return `<h1 class="sec">Avisos</h1>`+(a.length?`<ul class="avs">${a.map(x=>`<li class="${x.task?"task":""}"><span class="ai" aria-hidden="true">${x.task?GS.ico("alert",20):x.soft?GS.ico("cart",20):GS.ico("bell",20)}</span><div><b>${esc(x.t)}</b>${x.nuevo?` <i class="nw">Nuevo</i>`:""}${x.s?`<br><span>${esc(x.s)}</span>`:""}</div>${x.h?`<a class="btn sm" href="${x.h}">${esc(x.b)}</a>`:""}</li>`).join("")}</ul>`:`<p class="empty">Estás al día. No tienes avisos pendientes.</p>`);
};

/* ===== Menú lateral ===== */
const dr=$("#drawer"),scrim=$("#scrim"),mb=$("#menu");
const TEMAS=[["claro","sun","Claro"],["oscuro","moon","Oscuro"],["sistema","monitor","Sistema"]];
function temaHTML(){
  const t=window.GSTema?GSTema.get():"sistema";
  return `<p class="dr-t">Apariencia</p><div class="tema" role="group" aria-label="Tema de la tienda">${TEMAS.map(([k,ic,n])=>`<button type="button" data-tema="${k}" aria-pressed="${k===t}">${GS.ico(ic,22)}<span>${n}</span></button>`).join("")}</div>`;
}
function drawerHTML(){
  const e=GS.estado(),a=GS.acc(),d=S.d,ok=e.cuenta;
  const nm=ok&&a?esc((a.n||"").split(" ")[0]||"Mi cuenta"):"¡Hola!";
  const li=(h,ic,t,cl)=>`<a href="${h}"><span class="${cl||"ti"}" aria-hidden="true">${GS.ico(ic,20)}</span>${t}</a>`;
  const lc=c=>`<a href="#/c/${esc(c.id)}"><span class="qi sm c-${GS.ck(c.id)}" aria-hidden="true">${GS.catIco(c,20)}</span>${esc(c.n)}</a>`;
  return `<div class="dr-head"><div class="dr-user"><span class="av">${ok?GS.avatar():GS.ico("user",22)}</span><div><b>${nm}</b><small>${ok?esc(a.e):"Entra para pedir más rápido"}</small></div></div><button type="button" class="ib dark" id="dr-x" aria-label="Cerrar menú">${GS.ico("x",22,2)}</button></div>
<nav class="dr-nav" aria-label="Menú">${li("#/","home","Inicio")}<a href="#/ofertas"><span class="qi sm c-off" aria-hidden="true">${GS.ico("flame",20)}</span>Ofertas</a>
${d?`<p class="dr-t">Categorías</p>${d.cats.map(lc).join("")}`:""}
<p class="dr-t">Mi cuenta</p>${li("#/avisos","bell","Avisos")}${li("#/favoritos","heart","Favoritos")}${li("#/envio","pin","Datos de envío")}${li("#/cuenta","user",ok?"Mi perfil":"Entrar o crear cuenta")}
<p class="dr-t">Ayuda</p>${li("#/ayuda","help","Cómo comprar")}${d?`<a href="${GS.waLink("Hola, necesito ayuda con Gtmo Shop")}" rel="noopener"><span class="ti" aria-hidden="true">${GS.ico("chat",20)}</span>Escríbenos por WhatsApp</a>`:""}
<button type="button" data-inst hidden><span class="ti" aria-hidden="true">${GS.ico("download",20)}</span>Instalar app</button>
${ok?`<button type="button" data-logout><span class="ti" aria-hidden="true">${GS.ico("logout",20)}</span>Cerrar sesión</button>`:""}</nav>${temaHTML()}`;
}
function abrir(){
  dr.innerHTML=drawerHTML();if(GS.inst)$$("[data-inst]",dr).forEach(b=>b.hidden=false);
  dr.inert=false;dr.setAttribute("aria-hidden","false");BG.forEach(s=>{const n=$(s);if(n)n.inert=true});
  document.documentElement.classList.add("dr-on");mb.setAttribute("aria-expanded","true");
  setTimeout(()=>{const x=$("#dr-x");if(x)x.focus()},50);
}
function cerrar(foco){
  if(!document.documentElement.classList.contains("dr-on"))return;
  document.documentElement.classList.remove("dr-on");dr.inert=true;dr.setAttribute("aria-hidden","true");
  BG.forEach(s=>{const n=$(s);if(n)n.inert=false});mb.setAttribute("aria-expanded","false");if(foco)mb.focus();
}
GS.closeMenu=cerrar;
mb.addEventListener("click",()=>document.documentElement.classList.contains("dr-on")?cerrar(true):abrir());
scrim.addEventListener("click",()=>cerrar(true));
addEventListener("keydown",e=>{if(e.key==="Escape")cerrar(true)});
dr.addEventListener("click",e=>{if(e.target.closest("a,[data-logout]"))cerrar(false);if(e.target.closest("#dr-x"))cerrar(true)});
addEventListener("hashchange",()=>cerrar(false));

/* ===== Instalar como app ===== */
addEventListener("beforeinstallprompt",e=>{e.preventDefault();GS.inst=e;$$("[data-inst]").forEach(b=>b.hidden=false)});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-inst]");if(!b||!GS.inst)return;GS.inst.prompt();GS.inst=null;$$("[data-inst]").forEach(x=>x.hidden=true);cerrar(false)});

/* ===== Banner de promociones ===== */
const COL=["teal","orange","red","blue","purple","dark"],ART={teal:"bag",orange:"userplus",red:"tag",blue:"truck",purple:"zap",dark:"box"};
function slides(){
  const d=S.d,custom=(d.banners||[]).filter(b=>b&&b.t);
  if(custom.length)return custom;
  const out=[{t:"Bienvenido a Gtmo Shop",s:"Todo lo que buscas, directo a tu casa en Guantánamo.",b:"Explorar",l:"#/categorias",c:"teal"}];
  if(d.prods.some(p=>p.o&&p.s))out.push({t:"Ofertas para ti",s:"Productos con precio rebajado por tiempo limitado.",b:"Ver ofertas",l:"#/ofertas",c:"red"});
  if(!GS.estado().cuenta)out.push({t:"Crea tu cuenta gratis",s:"Guarda tus datos de envío y pide en segundos.",b:"Crear cuenta",l:"#/cuenta",c:"orange"});
  return out;
}
GS.bannerHTML=()=>{
  const a=slides();if(!a.length)return "";
  const n=a.length;
  return `<section class="bn" aria-roledescription="carrusel" aria-label="Promociones"><div class="bn-track" id="bnt" tabindex="0">${a.map((x,i)=>{
    const c=COL.includes(x.c)?x.c:"teal",l=/^(#\/|https:\/\/)/.test(x.l||"")?x.l:"#/",ext=/^https/.test(l);
    return `<a class="bn-s bn-${c}" href="${esc(l)}"${ext?' rel="noopener" target="_blank"':""} aria-roledescription="diapositiva" aria-label="${i+1} de ${n}">${x.m?"":`<span class="bn-art" aria-hidden="true">${GS.ico(ART[c]||"bag",56,1.6)}</span>`}${x.m?`<img class="bn-img" src="img/banners/${esc(x.m)}" alt="" decoding="async"${i?' loading="lazy"':""}>`:""}<span class="bn-tx"><b>${esc(x.t)}</b>${x.s?`<span>${esc(x.s)}</span>`:""}${x.b?`<i class="bn-b">${esc(x.b)}</i>`:""}</span></a>`}).join("")}</div>
${n>1?`<div class="bn-ctl"><div class="bn-dots">${a.map((_,i)=>`<button type="button" data-bn="${i}" aria-label="Ir a la promoción ${i+1}" aria-current="${i===0}"></button>`).join("")}</div><button type="button" class="bn-pp" id="bnpp" aria-label="Pausar promociones" aria-pressed="false">❚❚</button></div>`:""}</section>`;
};
let tm=0,idx=0,paused=false;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function ir(i){const t=$("#bnt");if(!t)return;const n=t.children.length;idx=(i+n)%n;t.scrollTo({left:t.clientWidth*idx,behavior:reduced?"auto":"smooth"})}
function dots(){const t=$("#bnt");if(!t)return;idx=Math.round(t.scrollLeft/Math.max(1,t.clientWidth));$$("[data-bn]").forEach((b,i)=>b.setAttribute("aria-current",String(i===idx)));$$(".bn-s").forEach((x,i)=>x.classList.toggle("on",i===idx))}
function play(){clearInterval(tm);tm=0;const t=$("#bnt");if(!t||t.children.length<2||reduced||paused)return;tm=setInterval(()=>{if(document.hidden)return;ir(idx+1)},5000)}
GS.bannerInit=()=>{
  clearInterval(tm);tm=0;idx=0;const t=$("#bnt");if(!t)return;
  t.addEventListener("scroll",()=>{clearTimeout(t._d);t._d=setTimeout(dots,80)},{passive:true});
  ["pointerdown","focusin","mouseenter"].forEach(ev=>t.addEventListener(ev,()=>{clearInterval(tm);tm=0}));
  ["mouseleave","focusout"].forEach(ev=>t.addEventListener(ev,play));
  t.addEventListener("touchend",()=>setTimeout(play,6000),{passive:true});
  if(reduced){const p=$("#bnpp");if(p)p.hidden=true}
  dots();play();
};
GS.bannerStop=()=>{clearInterval(tm);tm=0};
document.addEventListener("click",e=>{
  const d=e.target.closest&&e.target.closest("[data-bn]");
  if(d){ir(+d.dataset.bn);play();return}
  const p=e.target.closest&&e.target.closest("#bnpp");
  if(p){paused=!paused;p.setAttribute("aria-pressed",String(paused));p.textContent=paused?"▶":"❚❚";p.setAttribute("aria-label",paused?"Reanudar promociones":"Pausar promociones");paused?GS.bannerStop():play()}
});

/* ===== Tema: Claro / Oscuro / Sistema ===== */
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("[data-tema]");if(!t||!window.GSTema)return;
  GSTema.set(t.dataset.tema);$$("[data-tema]").forEach(b=>b.setAttribute("aria-pressed",String(b===t)));
});

/* ===== Botón central con el logo: atajos rápidos ===== */
function atajos(){
  if(!S.d||typeof HTMLDialogElement==="undefined")return;
  const d=document.createElement("dialog");d.className="sheet";d.setAttribute("aria-labelledby","sh-t");
  d.innerHTML=`<div class="sh-in"><div class="sh-grab" aria-hidden="true"></div><div class="sh-top"><h2 id="sh-t" tabindex="-1" autofocus>Atajos</h2><button type="button" class="ib dark" data-shx aria-label="Cerrar atajos">${GS.ico("x",22,2)}</button></div>
<div class="sh-grid"><a class="sh-a c-off" href="#/ofertas">${GS.ico("flame",28)}<span>Ofertas</span></a><button type="button" class="sh-a c-tec" data-sh="buscar">${GS.ico("search",28)}<span>Buscar</span></button><a class="sh-a c-hogar" href="${GS.waLink("Hola, necesito ayuda con Gtmo Shop")}" rel="noopener">${GS.ico("chat",28)}<span>WhatsApp</span></a><button type="button" class="sh-a c-alim" data-sh="compartir">${GS.ico("share",28)}<span>Compartir tienda</span></button></div></div>`;
  d.addEventListener("click",async e=>{
    if(e.target===d||e.target.closest("[data-shx]")||e.target.closest("a"))return d.close();
    const b=e.target.closest("[data-sh]");if(!b)return;
    if(b.dataset.sh==="buscar"){d.close();scrollTo(0,0);setTimeout(()=>{const q=$("#q");if(q)q.focus()},120)}
    else{
      const url=location.origin+location.pathname;
      try{if(navigator.share){await navigator.share({title:"Gtmo Shop",text:"Compra en Guantánamo y confirma tu pedido por WhatsApp.",url});d.close()}
      else{await navigator.clipboard.writeText(url);d.close();GS.toast("Enlace copiado")}}
      catch(x){if(x&&x.name!=="AbortError"){d.close();GS.toast("No pudimos compartir. Copia el enlace desde la barra del navegador.")}}
    }
  });
  d.addEventListener("close",()=>d.remove());
  document.body.appendChild(d);d.showModal();
}
const fab=$("#fab");if(fab)fab.addEventListener("click",atajos);
})();
