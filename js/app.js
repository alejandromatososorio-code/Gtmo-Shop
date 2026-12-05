/* Gtmo Shop · catálogo, rutas y arranque */
(function(){"use strict";
const {$,$$,esc,norm,fmt,toast,S}=GS,app=$("#app"),CT=()=>GS.cart;
const P=id=>S.d.prods.find(p=>p.i===id),C=id=>S.d.cats.find(c=>c.id===id)||{n:"",e:"📦"};
const img=p=>p.m?`<img src="img/productos/${esc(p.m)}" alt="" width="300" height="300" loading="lazy" decoding="async">`:"";
addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG"&&!e.target.closest("#acct,.av"))e.target.remove()},true);

function card(p){
  const c=C(p.c),off=p.o?Math.round((1-p.p/p.o)*100):0,f=S.fav.includes(p.i);
  return `<article class="card"><a class="ph c-${esc(p.c)}" href="#/p/${esc(p.i)}" aria-label="${esc(p.n)}"><span aria-hidden="true">${c.e}</span>${img(p)}${off?`<i class="tag">-${off}%</i>`:""}${p.s?"":`<i class="tag out">Agotado</i>`}</a>
<div class="bd"><h3><a href="#/p/${esc(p.i)}">${esc(p.n)}</a></h3><button class="fav" data-fav="${esc(p.i)}" aria-pressed="${f}" aria-label="Guardar ${esc(p.n)} en favoritos">♥</button>
<p class="pr"><b>${fmt(p.p)}</b>${p.o?`<s>${fmt(p.o)}</s>`:""}</p><button class="btn sm" data-add="${esc(p.i)}"${p.s?"":" disabled"}>${p.s?"Agregar al carrito":"Agotado"}</button></div></article>`;
}
function home(){
  const d=S.d;
  return `<section class="hero"><h1>Pide hoy y recibe en tu casa</h1><p>Elige tus productos, agrégalos al carrito y confirma tu pedido por WhatsApp.</p>
<ol class="how"><li><b>1</b> Crea tu cuenta</li><li><b>2</b> Arma tu carrito</li><li><b>3</b> Confirma por WhatsApp</li></ol></section>
<div class="chips" role="group" aria-label="Categorías"><button class="chip" data-cat="" aria-pressed="${!S.cat}">Todo</button>${d.cats.map(c=>`<button class="chip" data-cat="${esc(c.id)}" aria-pressed="${S.cat===c.id}">${c.e} ${esc(c.n)}</button>`).join("")}</div>
<div class="tools"><span id="cnt" aria-live="polite"></span><label class="chk"><input type="checkbox" id="off"${S.off?" checked":""}> Solo ofertas</label><label>Ordenar <select id="sort"><option value="rel">Destacados</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option></select></label></div><div class="grid" id="grid"></div>`;
}
function lista(){
  const a=S.d.prods.filter(p=>(!S.cat||p.c===S.cat)&&(!S.off||p.o)&&(!S.q||norm(p.n+" "+p.d).includes(norm(S.q))));
  if(S.sort==="asc")a.sort((x,y)=>x.p-y.p);if(S.sort==="desc")a.sort((x,y)=>y.p-x.p);return a;
}
function drawGrid(){
  const g=$("#grid");if(!g)return;const a=lista();
  g.innerHTML=a.length?a.map(card).join(""):`<p class="empty">No encontramos productos para esa búsqueda. Escríbenos por WhatsApp y te ayudamos a conseguirlo.</p>`;
  $("#cnt").textContent=a.length+(a.length===1?" producto":" productos");
}
const nf=()=>`<section class="box"><h1>No encontramos esa página</h1><a class="btn" href="#/">Volver al catálogo</a></section>`;
function prod(id){
  const p=P(id);if(!p)return nf();
  const c=C(p.c),d=S.d,rel=d.prods.filter(x=>x.c===p.c&&x.i!==p.i).slice(0,4);
  return `<p class="bc"><a href="#/">Inicio</a> / ${esc(c.n)}</p><article class="pd"><div class="ph big c-${esc(p.c)}"><span aria-hidden="true">${c.e}</span>${p.m?img(p):"<em>Foto pendiente</em>"}</div>
<div class="info"><h1>${esc(p.n)}</h1><p class="pr big"><b>${fmt(p.p)}</b>${p.o?`<s>${fmt(p.o)}</s>`:""}</p><p class="note">${esc(p.e)}. ${p.s?"Disponible":"Agotado por ahora"}</p><p>${esc(p.d)}</p>
<ul class="ft">${p.f.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><h2>Métodos de pago</h2><ul class="tags">${p.g.map(k=>`<li>${esc(d.pagos[k]||k)}</li>`).join("")}</ul>
<h2>Envío</h2><p>${esc(d.envio)}</p><div class="acts"><button class="btn" data-add="${esc(p.i)}"${p.s?"":" disabled"}>${p.s?"Agregar al carrito":"Agotado"}</button></div></div></article>
<h2 class="sec">Más de ${esc(c.n)}</h2><div class="grid">${rel.map(card).join("")}</div>`;
}
function favV(){
  const a=S.d.prods.filter(p=>S.fav.includes(p.i));
  return `<h1 class="sec">Tus favoritos</h1>`+(a.length?`<div class="grid">${a.map(card).join("")}</div>`:`<p class="empty">Aún no guardaste nada. Toca el corazón en un producto.</p>`);
}
function ayuda(){
  const E=GS.ENVIO;
  const fila=(z,v)=>`<tr><td>${esc(z)}</td><td>${v}</td></tr>`;
  return `<h1 class="sec">Cómo comprar</h1><ol class="steps box"><li>Crea tu cuenta con tu nombre completo y tu Gmail.</li><li>Completa tu perfil y tus datos de envío. Solo lo haces una vez.</li><li>Elige tus productos y toca «Agregar al carrito».</li><li>En el carrito revisa tus datos, indica la hora aproximada de entrega y toca «Enviar pedido por WhatsApp». Te confirmamos disponibilidad, precio final y entrega.</li></ol>
<section class="box"><h2>Pago</h2><p>Aceptamos: ${Object.values(S.d.pagos).map(esc).join(", ")}. Cada producto indica sus métodos disponibles.</p></section>
<section class="box"><h2>Costo del domicilio</h2><p class="note">Tarifa fija según tu zona. Si prefieres, también puedes recoger tu pedido en tienda.</p>
<div class="tblw"><table class="tbl"><caption class="vh">Costo del domicilio por zona</caption><thead><tr><th scope="col">Zona</th><th scope="col">Costo</th></tr></thead><tbody>${Object.entries(E.zonas).map(([z,v])=>fila(z,fmt(v))).join("")}${fila("Jamaica (Manuel Tames)",fmt(E.fijo["Manuel Tames"].cup))}${fila("El Salvador",fmt(E.fijo["El Salvador"].cup))}</tbody></table></div>
<h3>Baracoa, San Antonio e Imías</h3><p class="note">Las entregas se coordinan de forma semanal y te avisamos antes por WhatsApp.</p>
<div class="tblw"><table class="tbl"><thead><tr><th scope="col">Pedido</th><th scope="col">Costo</th></tr></thead><tbody>${fila("Equipos pequeños (ollas, batidoras, cafeteras)",E.usd.pequeno+" USD")}${fila("Combos de equipos",E.usd.combo+" USD")}${fila("Equipos grandes (lavadoras, televisores, colchones)",E.usd.grande+" USD")}</tbody></table></div></section>`;
}
function route(keep){
  if(!S.d)return;
  const h=location.hash.replace(/^#\/?/,"").split("/");let v,t=S.d.marca;
  if(h[0]==="p"){const p=P(h[1]);v=prod(h[1]);if(p){t=p.n+" - "+t;if(!keep)GS.ping("v",p.i)}}
  else if(h[0]==="carrito"){v=CT().view();t="Carrito - "+t}
  else if(h[0]==="cuenta"){v=GS.cuentaV();t="Mi cuenta - "+t}
  else if(h[0]==="envio"){v=GS.envioV();t="Datos de envío - "+t}
  else if(h[0]==="ayuda"){v=ayuda();t="Cómo comprar - "+t}
  else if(h[0]==="favoritos"){v=favV();t="Favoritos - "+t}
  else v=home();
  app.innerHTML=v;document.title=t;
  if($("#grid")){$("#sort").value=S.sort;drawGrid()}
  if($("#sum"))CT().updSum();
  GS.paint();
  if(!keep){scrollTo(0,0);app.focus({preventScroll:true})}
}
GS.route=route;

document.addEventListener("click",e=>{
  if(e.target.id==="retry")return location.reload();
  const b=e.target.closest&&e.target.closest("[data-add],[data-fav],[data-cat],[data-q]");if(!b||!S.d)return;
  if(b.dataset.add!==undefined){const p=P(b.dataset.add);if(CT().add(b.dataset.add,1))toast("Agregado: "+p.n)}
  else if(b.dataset.fav!==undefined){const i=S.fav.indexOf(b.dataset.fav);i<0?S.fav.push(b.dataset.fav):S.fav.splice(i,1);CT().save();b.setAttribute("aria-pressed",i<0);if(/favoritos/.test(location.hash))route(true)}
  else if(b.dataset.cat!==undefined){S.cat=b.dataset.cat;$$("[data-cat]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.cat===S.cat));drawGrid()}
  else if(b.dataset.q!==undefined){CT().add(b.dataset.q,+b.dataset.d);route(true)}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="q"){S.q=t.value;if(!/^#?\/?$/.test(location.hash))location.hash="#/";else drawGrid()}
  else if(t.id==="off"){S.off=t.checked;drawGrid()}
  else if(t.id==="sort"){S.sort=t.value;drawGrid()}
});
addEventListener("hashchange",()=>route());

let ev=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ev=e;const i=$("#inst");if(i)i.hidden=false});
$("#inst").addEventListener("click",()=>{if(ev){ev.prompt();ev=null;$("#inst").hidden=true}});
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

GS.paintHead();
fetch("/api/catalogo").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("data/catalogo.json").then(r=>r.json()))
.then(d=>{S.d=d;if(!d.pagos[S.pago])S.pago=Object.keys(d.pagos)[0];$(".demo").hidden=!d.demo;CT().save();route();GS.syncPendiente();setTimeout(GS.bienvenida,500)})
.catch(()=>{app.innerHTML=`<section class="box"><h1>No pudimos cargar el catálogo</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button class="btn" id="retry">Reintentar</button></section>`});
})();
