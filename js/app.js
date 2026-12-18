/* Gtmo Shop · catálogo, rutas y arranque */
(function(){"use strict";
const {$,$$,esc,norm,fmt,toast,S}=GS,app=$("#app"),CT=()=>GS.cart;
const P=id=>S.d.prods.find(p=>p.i===id),C=id=>S.d.cats.find(c=>c.id===id)||{n:"",e:"📦"};
const src=m=>/^u_/.test(m)?"/api/img/"+m:"img/productos/"+m;
const img=p=>p.m?`<img src="${esc(src(p.m))}" alt="" width="300" height="300" loading="lazy" decoding="async">`:"";
addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG"&&!e.target.closest("#acct,.av"))e.target.remove()},true);

const otros=p=>{if(!p.pr)return"";const ks=p.g.filter(k=>k!==p.pb&&GS.pp(p,k)!=null);return ks.length?`<small class="alt">${ks.map(k=>esc(GS.pagoName(k))+" "+GS.mon(GS.pp(p,k),GS.mm(k))).join(" · ")}</small>`:""};
function selPago(p){const ks=p.g.filter(k=>GS.pp(p,k)!=null);return ks.includes(S.pago)?S.pago:(ks.includes(p.pb)?p.pb:ks[0])}
const opcionesPago=p=>{const ks=p.g.filter(k=>GS.pp(p,k)!=null),sel=selPago(p);if(!ks.length)return"";
return `<h2>Elige cómo pagar</h2><ul class="pgo" data-pid="${esc(p.i)}">${ks.map(k=>`<li><button type="button" class="pgb" data-pg="${esc(k)}" aria-pressed="${k===sel}"><span>${esc(GS.pagoName(k))}</span><b>${GS.mon(GS.pp(p,k),GS.mm(k))}</b></button></li>`).join("")}</ul>`};
function card(p){
  const c=C(p.c),off=p.o?Math.round((1-p.p/p.o)*100):0,f=S.fav.includes(p.i);
  return `<article class="card"><a class="ph c-${GS.ck(p.c)}" href="#/p/${esc(p.i)}" aria-label="${esc(p.n)}"><span class="ic" aria-hidden="true">${GS.catIco(c,64)}</span>${img(p)}${off?`<i class="tag">-${off}%</i>`:""}${p.s?"":`<i class="tag out">Agotado</i>`}</a>
<div class="bd"><h3><a href="#/p/${esc(p.i)}">${esc(p.n)}</a></h3><button class="fav" data-fav="${esc(p.i)}" aria-pressed="${f}" aria-label="Guardar ${esc(p.n)} en favoritos">${GS.ico("heart",22)}</button>
<p class="pr"><b>${GS.main(p)}</b>${p.o?`<s>${GS.mon(p.o,p.mn)}</s>`:""}</p>${otros(p)}<button class="btn sm" data-add="${esc(p.i)}"${p.s?"":" disabled"}>${p.s?GS.ico("cartplus",18,2)+" Agregar":"Agotado"}</button></div></article>`;
}
const tools=(chk)=>`<div class="tools"><span id="cnt" aria-live="polite"></span>${chk?`<label class="chk"><input type="checkbox" id="off"${S.off?" checked":""}> Solo ofertas</label>`:""}<label>Ordenar <select id="sort"><option value="rel">Destacados</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option></select></label></div>`;
function quick(){
  const d=S.d;
  return `<nav class="qa" aria-label="Categorías"><a href="#/ofertas"><span class="qi c-off" aria-hidden="true">${GS.ico("flame",28)}</span>Ofertas</a>${d.cats.map(c=>`<a href="#/c/${esc(c.id)}"><span class="qi c-${GS.ck(c.id)}" aria-hidden="true">${GS.catIco(c,28)}</span>${esc(c.n)}</a>`).join("")}</nav>`;
}
const trust=()=>`<ul class="tr" aria-label="Ventajas de comprar en Gtmo Shop"><li>${GS.ico("truck",24)}Entrega a domicilio</li><li>${GS.ico("chat",24)}Pedido por WhatsApp</li><li>${GS.ico("wallet",24)}Varias formas de pago</li></ul>`;
function home(){
  const d=S.d;
  if(S.q.trim())return `<h1 class="sec">Resultados para «${esc(S.q.trim())}»</h1>${tools(false)}<div class="grid" id="grid"></div>`;
  const of=d.prods.filter(p=>p.o&&p.s).slice(0,12);
  return `<h1 class="vh">Gtmo Shop</h1>${GS.bannerHTML()}${quick()}${trust()}`+
  (of.length?`<section aria-labelledby="h-of"><div class="sh"><h2 id="h-of">Ofertas</h2><a href="#/ofertas">Ver todas</a></div><div class="hs">${of.map(card).join("")}</div></section>`:"")+
  `<div class="sh"><h2>Todos los productos</h2></div>${tools(true)}<div class="grid" id="grid" data-all="1"></div>`;
}
function lista(cat,off){
  const q=S.q.trim(),a=S.d.prods.filter(p=>(!cat||p.c===cat)&&(!off||p.o)&&(!q||norm(p.n+" "+p.d).includes(norm(q))));
  const cp=x=>x.cp||x.p;if(S.sort==="asc")a.sort((x,y)=>cp(x)-cp(y));if(S.sort==="desc")a.sort((x,y)=>cp(y)-cp(x));return a;
}
function drawGrid(){
  const g=$("#grid");if(!g)return;
  const all=g.dataset.all,a=lista(g.dataset.cat||"",g.dataset.off==="1"||(all&&S.off));
  g.innerHTML=a.length?a.map(card).join(""):`<p class="empty">No encontramos productos. Escríbenos por WhatsApp y te ayudamos a conseguirlo.</p>`;
  const c=$("#cnt");if(c)c.textContent=a.length+(a.length===1?" producto":" productos");
}
const nf=()=>`<section class="box"><h1>No encontramos esa página</h1><a class="btn" href="#/">Volver al inicio</a></section>`;
function catsV(){
  return `<h1 class="sec">Categorías</h1><div class="cts">${S.d.cats.map(c=>{const n=S.d.prods.filter(p=>p.c===c.id).length;return `<a class="ct" href="#/c/${esc(c.id)}"><span class="qi lg c-${GS.ck(c.id)}" aria-hidden="true">${GS.catIco(c,34)}</span><b>${esc(c.n)}</b><small>${n} ${n===1?"producto":"productos"}</small></a>`}).join("")}</div>`;
}
function catV(id){
  const c=S.d.cats.find(x=>x.id===id);if(!c)return nf();
  return `<p class="bc"><a href="#/categorias">Categorías</a> / ${esc(c.n)}</p><h1 class="sec hd"><span class="qi sm c-${GS.ck(c.id)}" aria-hidden="true">${GS.catIco(c,22)}</span>${esc(c.n)}</h1>${tools(false)}<div class="grid" id="grid" data-cat="${esc(c.id)}"></div>`;
}
const ofV=()=>`<h1 class="sec hd"><span class="qi sm c-off" aria-hidden="true">${GS.ico("flame",22)}</span>Ofertas</h1>${tools(false)}<div class="grid" id="grid" data-off="1"></div>`;
function prod(id){
  const p=P(id);if(!p)return nf();
  const c=C(p.c),d=S.d,rel=d.prods.filter(x=>x.c===p.c&&x.i!==p.i).slice(0,4);
  return `<p class="bc"><a href="#/">Inicio</a> / <a href="#/c/${esc(p.c)}">${esc(c.n)}</a></p><article class="pd"><div class="ph big c-${GS.ck(p.c)}"><span class="ic" aria-hidden="true">${GS.catIco(c,96)}</span>${p.m?img(p):"<em>Foto pendiente</em>"}</div>
<div class="info"><h1>${esc(p.n)}</h1><p class="pr big"><b id="pbig">${p.pr?GS.mon(GS.pp(p,selPago(p)),GS.mm(selPago(p))):GS.main(p)}</b>${p.o&&(!p.pr||selPago(p)===p.pb)?`<s id="pold">${GS.mon(p.o,p.mn)}</s>`:""}</p><p class="note">${esc(p.e)}. ${p.s?"Disponible":"Agotado por ahora"}</p><p>${esc(p.d)}</p>
<ul class="ft">${p.f.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${p.pr?opcionesPago(p):`<h2>Métodos de pago</h2><ul class="tags">${p.g.map(k=>`<li>${esc(d.pagos[k]||k)}</li>`).join("")}</ul>`}
<h2>Envío</h2><p>${esc(d.envio)}</p><div class="acts"><button class="btn" data-add="${esc(p.i)}"${p.s?"":" disabled"}>${p.s?"Agregar al carrito":"Agotado"}</button></div></div></article>
${rel.length?`<h2 class="sec">Más de ${esc(c.n)}</h2><div class="grid">${rel.map(card).join("")}</div>`:""}`;
}
function favV(){
  const a=S.d.prods.filter(p=>S.fav.includes(p.i));
  return `<h1 class="sec">Tus favoritos</h1>`+(a.length?`<div class="grid">${a.map(card).join("")}</div>`:`<p class="empty">Aún no guardaste nada. Toca el corazón en un producto.</p>`);
}
function ayuda(){
  const E=GS.ENVIO;
  const fila=(z,v)=>`<tr><td>${esc(z)}</td><td>${v}</td></tr>`;
  return `<h1 class="sec">Cómo comprar</h1><ol class="steps box"><li>Crea tu cuenta o entra con Google.</li><li>Completa tu perfil y tus datos de envío. Solo lo haces una vez.</li><li>Elige tus productos y toca «Agregar al carrito».</li><li>En el carrito revisa tus datos, indica la hora aproximada de entrega y toca «Enviar pedido por WhatsApp». Te confirmamos disponibilidad, precio final y entrega.</li></ol>
<section class="box"><h2>Pago</h2><p>Aceptamos: ${Object.values(S.d.pagos).map(esc).join(", ")}. Cada producto indica sus métodos disponibles.</p></section>
<section class="box"><h2>Costo del domicilio</h2><p class="note">Tarifa fija según tu zona. Si prefieres, también puedes recoger tu pedido en tienda.</p>
<div class="tblw"><table class="tbl"><caption class="vh">Costo del domicilio por zona</caption><thead><tr><th scope="col">Zona</th><th scope="col">Costo</th></tr></thead><tbody>${Object.entries(E.zonas).map(([z,v])=>fila(z,fmt(v))).join("")}${fila("Jamaica (Manuel Tames)",fmt(E.fijo["Manuel Tames"].cup))}${fila("El Salvador",fmt(E.fijo["El Salvador"].cup))}</tbody></table></div>
<h3>Baracoa, San Antonio e Imías</h3><p class="note">Las entregas se coordinan de forma semanal y te avisamos antes por WhatsApp.</p>
<div class="tblw"><table class="tbl"><thead><tr><th scope="col">Pedido</th><th scope="col">Costo</th></tr></thead><tbody>${fila("Equipos pequeños (ollas, batidoras, cafeteras)",E.usd.pequeno+" USD")}${fila("Combos de equipos",E.usd.combo+" USD")}${fila("Equipos grandes (lavadoras, televisores, colchones)",E.usd.grande+" USD")}</tbody></table></div></section>`;
}
function route(keep){
  if(!S.d)return;
  if(GS.bannerStop)GS.bannerStop();
  const h=location.hash.replace(/^#\/?/,"").split("/");let v,t=S.d.marca;
  if(h[0]!==""&&S.q){S.q="";const q=$("#q");if(q)q.value=""}
  if(h[0]==="p"){const p=P(h[1]);v=prod(h[1]);if(p){t=p.n+" - "+t;if(!keep)GS.ping("v",p.i)}}
  else if(h[0]==="carrito"){v=CT().view();t="Carrito - "+t}
  else if(h[0]==="cuenta"){v=GS.cuentaV();t="Mi cuenta - "+t}
  else if(h[0]==="envio"){v=GS.envioV();t="Datos de envío - "+t}
  else if(h[0]==="avisos"){v=GS.avisosV();t="Avisos - "+t}
  else if(h[0]==="categorias"){v=catsV();t="Categorías - "+t}
  else if(h[0]==="c"){v=catV(h[1]);t=(C(h[1]).n||"Categoría")+" - "+t}
  else if(h[0]==="ofertas"){v=ofV();t="Ofertas - "+t}
  else if(h[0]==="ayuda"){v=ayuda();t="Cómo comprar - "+t}
  else if(h[0]==="favoritos"){v=favV();t="Favoritos - "+t}
  else v=home();
  app.innerHTML=v;document.title=t;
  if(!keep){app.classList.remove("pg");void app.offsetWidth;app.classList.add("pg")}
  if($("#grid")){const s=$("#sort");if(s)s.value=S.sort;drawGrid()}
  if($("#sum"))CT().updSum();
  if($("#bnt"))GS.bannerInit();
  GS.paint();
  if(!keep){scrollTo(0,0);app.focus({preventScroll:true})}
}
GS.route=route;

/* Efecto "volar al carrito" (solo en nivel std; un puntito que viaja hasta el icono del carrito) */
function fly(btn){
  if(GS.fx!=="std"||!btn||!btn.animate)return;
  const cart=$("#tab [data-tab=cart] svg")||$(".cartbtn svg");if(!cart)return;
  const a=btn.getBoundingClientRect(),b=cart.getBoundingClientRect();if(!a.width||!b.width)return;
  const d=document.createElement("i");d.className="fly";document.body.appendChild(d);
  const x0=a.left+a.width/2-9,y0=a.top+a.height/2-9,x1=b.left+b.width/2-9,y1=b.top+b.height/2-9;
  const an=d.animate([{transform:`translate3d(${x0}px,${y0}px,0) scale(1)`,opacity:1},{transform:`translate3d(${(x0+x1)/2}px,${Math.min(y0,y1)-60}px,0) scale(.8)`,opacity:1,offset:.5},{transform:`translate3d(${x1}px,${y1}px,0) scale(.3)`,opacity:.4}],{duration:620,easing:"cubic-bezier(.4,0,.6,1)"});
  an.onfinish=an.oncancel=()=>d.remove();
}

document.addEventListener("click",e=>{
  if(e.target.id==="retry")return location.reload();
  const pg=e.target.closest&&e.target.closest("[data-pg]");
  if(pg&&S.d){const ul=pg.closest(".pgo"),p=P(ul&&ul.dataset.pid);if(!p)return;S.pago=pg.dataset.pg;GS.ls.set("pago",S.pago);
    ul.querySelectorAll("[data-pg]").forEach(x=>x.setAttribute("aria-pressed",x===pg));
    const big=$("#pbig");if(big)big.textContent=GS.mon(GS.pp(p,S.pago),GS.mm(S.pago));const old=$("#pold");if(old)old.hidden=S.pago!==p.pb;return}
  const b=e.target.closest&&e.target.closest("[data-add],[data-fav],[data-q]");if(!b||!S.d)return;
  if(b.dataset.add!==undefined){const p=P(b.dataset.add);if(CT().add(b.dataset.add,1)){toast("Agregado: "+p.n);fly(b)}}
  else if(b.dataset.fav!==undefined){const i=S.fav.indexOf(b.dataset.fav);i<0?S.fav.push(b.dataset.fav):S.fav.splice(i,1);CT().save();b.setAttribute("aria-pressed",i<0);if(/favoritos/.test(location.hash))route(true)}
  else if(b.dataset.q!==undefined){CT().add(b.dataset.q,+b.dataset.d);route(true)}
});
let modoBusqueda=false;
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="q"){
    S.q=t.value;const on=!!S.q.trim();
    if(!/^#?\/?$/.test(location.hash)){location.hash="#/";return}
    if(on!==modoBusqueda){modoBusqueda=on;route(true)}else drawGrid();
  }
  else if(t.id==="off"){S.off=t.checked;drawGrid()}
  else if(t.id==="sort"){S.sort=t.value;drawGrid()}
});
addEventListener("hashchange",()=>{modoBusqueda=!!S.q.trim();route()});

if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

GS.paintHead();
if(GS.auth)GS.auth.init();
fetch("/api/catalogo").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("data/catalogo.json").then(r=>r.json()))
.then(d=>{S.d=d;if(S.pago&&!d.pagos[S.pago])S.pago="";CT().save();route();GS.syncPendiente();setTimeout(GS.bienvenida,500)})
.catch(()=>{app.innerHTML=`<section class="box"><h1>No pudimos cargar el catálogo</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button class="btn" id="retry">Reintentar</button></section>`});
})();
