(function(){"use strict";
const $=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>[...(c||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const fmt=n=>new Intl.NumberFormat("es").format(n)+" CUP";
const ls={get(k,f){try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const S={d:null,cart:ls.get("cart",{}),fav:ls.get("fav",[]),q:"",cat:"",sort:"rel",off:false,pago:ls.get("pago","ce"),u:ls.get("u",{n:"",z:""})};
const app=$("#app"),P=id=>S.d.prods.find(p=>p.i===id),C=id=>S.d.cats.find(c=>c.id===id)||{n:"",e:"📦"};
let tt;function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),1800)}
const count=()=>Object.values(S.cart).reduce((a,b)=>a+b,0);
const total=()=>Object.entries(S.cart).reduce((a,[i,q])=>{const p=P(i);return a+(p?p.p*q:0)},0);
function save(bump){ls.set("cart",S.cart);ls.set("fav",S.fav);const n=count(),b=$("#cn");b.textContent=n;b.hidden=!n;if(bump){b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}}
function add(id,q){const p=P(id);if(!p||!p.s)return false;S.cart[id]=Math.min(20,(S.cart[id]||0)+q);if(S.cart[id]<=0)delete S.cart[id];save(q>0);return true}
const line=(p,q)=>"• "+q+" x "+p.n+" - "+fmt(p.p*q);
let LAST=null;function wa(lines,tot,pg,items){const code=Math.random().toString(36).slice(2,7).toUpperCase(),u=S.u;LAST={ref:code,n:u.n,z:u.z,pg,items};
const t=["Hola, quiero hacer un pedido en "+S.d.marca+" (ref. "+code+"):",...lines,"Total: "+fmt(tot),"Pago: "+(S.d.pagos[pg]||""),u.n?"Nombre: "+u.n:"",u.z?"Zona: "+u.z:""].filter(Boolean).join("\n");
return "https://wa.me/"+String(S.d.wa).replace(/\D/g,"")+"?text="+encodeURIComponent(t)}
const img=p=>p.m?`<img src="img/productos/${esc(p.m)}" alt="" width="300" height="300" loading="lazy" decoding="async">`:"";
function ping(t,id){try{navigator.sendBeacon("/api/evento",new Blob([JSON.stringify({t,id})],{type:"application/json"}))}catch(e){}}
addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG")e.target.remove()},true);
function card(p){const c=C(p.c),off=p.o?Math.round((1-p.p/p.o)*100):0,f=S.fav.includes(p.i);
return `<article class="card"><a class="ph c-${esc(p.c)}" href="#/p/${esc(p.i)}" aria-label="${esc(p.n)}"><span aria-hidden="true">${c.e}</span>${img(p)}${off?`<i class="tag">-${off}%</i>`:""}${p.s?"":`<i class="tag out">Agotado</i>`}</a><div class="bd"><h3><a href="#/p/${esc(p.i)}">${esc(p.n)}</a></h3><button class="fav" data-fav="${esc(p.i)}" aria-pressed="${f}" aria-label="Guardar ${esc(p.n)} en favoritos">♥</button><p class="pr"><b>${fmt(p.p)}</b>${p.o?`<s>${fmt(p.o)}</s>`:""}</p><button class="btn sm" data-add="${esc(p.i)}"${p.s?"":" disabled"}>${p.s?"Añadir al carrito":"Agotado"}</button></div></article>`}
function home(){const d=S.d;return `<section class="hero"><h1>Pide hoy y recibe en tu casa</h1><p>Elige tus productos, arma el carrito y confirma el pedido por WhatsApp. Sin registros.</p></section>
<div class="chips" role="group" aria-label="Categorías"><button class="chip" data-cat="" aria-pressed="${!S.cat}">Todo</button>${d.cats.map(c=>`<button class="chip" data-cat="${esc(c.id)}" aria-pressed="${S.cat===c.id}">${c.e} ${esc(c.n)}</button>`).join("")}</div>
<div class="tools"><span id="cnt" aria-live="polite"></span><label class="chk"><input type="checkbox" id="off"${S.off?" checked":""}> Solo ofertas</label><label>Ordenar <select id="sort"><option value="rel">Destacados</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option></select></label></div><div class="grid" id="grid"></div>`}
function lista(){const a=S.d.prods.filter(p=>(!S.cat||p.c===S.cat)&&(!S.off||p.o)&&(!S.q||norm(p.n+" "+p.d).includes(norm(S.q))));
if(S.sort==="asc")a.sort((x,y)=>x.p-y.p);if(S.sort==="desc")a.sort((x,y)=>y.p-x.p);return a}
function drawGrid(){const g=$("#grid");if(!g)return;const a=lista();g.innerHTML=a.length?a.map(card).join(""):`<p class="empty">No encontramos productos para esa búsqueda. Escríbenos por WhatsApp y te ayudamos a conseguirlo.</p>`;$("#cnt").textContent=a.length+(a.length===1?" producto":" productos")}
function nf(){return `<section class="box"><h1>No encontramos esa página</h1><a class="btn" href="#/">Volver al catálogo</a></section>`}
function prod(id){const p=P(id);if(!p)return nf();const c=C(p.c),d=S.d,rel=d.prods.filter(x=>x.c===p.c&&x.i!==p.i).slice(0,4);
return `<p class="bc"><a href="#/">Inicio</a> / ${esc(c.n)}</p><article class="pd"><div class="ph big c-${esc(p.c)}"><span aria-hidden="true">${c.e}</span>${p.m?img(p):"<em>Foto pendiente</em>"}</div><div class="info"><h1>${esc(p.n)}</h1><p class="pr big"><b>${fmt(p.p)}</b>${p.o?`<s>${fmt(p.o)}</s>`:""}</p><p class="note">${esc(p.e)}. ${p.s?"Disponible":"Agotado por ahora"}</p><p>${esc(p.d)}</p><ul class="ft">${p.f.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><h2>Métodos de pago</h2><ul class="tags">${p.g.map(k=>`<li>${esc(d.pagos[k]||k)}</li>`).join("")}</ul><h2>Envío</h2><p>${esc(d.envio)}</p><div class="acts"><button class="btn" data-add="${esc(p.i)}"${p.s?"":" disabled"}>Añadir al carrito</button>${p.s?`<a class="btn wa" href="${wa([line(p,1)],p.p,p.g[0],[{i:p.i,q:1}])}">Pedir por WhatsApp</a>`:""}</div></div></article><h2 class="sec">Más de ${esc(c.n)}</h2><div class="grid">${rel.map(card).join("")}</div>`}
function cartV(){const ids=Object.keys(S.cart).filter(P);if(!ids.length)return `<section class="box"><h1>Tu carrito está vacío</h1><p>Añade productos y envía el pedido por WhatsApp.</p><a class="btn" href="#/">Ver catálogo</a></section>`;
return `<h1 class="sec">Tu carrito</h1><ul class="lines">${ids.map(i=>{const p=P(i),q=S.cart[i];return `<li><span class="ph mini c-${esc(p.c)}" aria-hidden="true">${C(p.c).e}</span><div><a href="#/p/${esc(p.i)}">${esc(p.n)}</a><br><small>${fmt(p.p)}</small></div><div class="qty"><button data-q="${esc(i)}" data-d="-1" aria-label="Quitar una unidad de ${esc(p.n)}">−</button><b>${q}</b><button data-q="${esc(i)}" data-d="1" aria-label="Añadir una unidad de ${esc(p.n)}">+</button></div></li>`}).join("")}</ul>
<section class="box"><p class="tot">Total: <b>${fmt(total())}</b></p><label>Tu nombre<input id="un" autocomplete="name" maxlength="60" value="${esc(S.u.n)}"></label><label>Zona o dirección<input id="uz" autocomplete="street-address" maxlength="120" value="${esc(S.u.z)}"></label><label>Cómo quieres pagar<select id="pg">${Object.entries(S.d.pagos).map(([k,v])=>`<option value="${esc(k)}"${k===S.pago?" selected":""}>${esc(v)}</option>`).join("")}</select></label><a class="btn wa" id="send" href="#">Enviar pedido por WhatsApp</a><p class="note">El pago y la entrega se confirman por WhatsApp.</p></section>`}
function updSend(){const a=$("#send");if(!a)return;const ids=Object.keys(S.cart).filter(P);a.href=wa(ids.map(i=>line(P(i),S.cart[i])),total(),S.pago,ids.map(i=>({i,q:S.cart[i]})))}
function favV(){const a=S.d.prods.filter(p=>S.fav.includes(p.i));return `<h1 class="sec">Tus favoritos</h1>`+(a.length?`<div class="grid">${a.map(card).join("")}</div>`:`<p class="empty">Aún no guardaste nada. Toca el corazón en un producto.</p>`)}
function ayuda(){return `<h1 class="sec">Cómo comprar</h1><ol class="steps box"><li>Busca o elige una categoría y abre el producto.</li><li>Toca «Añadir al carrito» en todo lo que quieras.</li><li>En el carrito escribe tu nombre y tu zona, y elige cómo pagar.</li><li>Toca «Enviar pedido por WhatsApp». Te confirmamos disponibilidad, envío y pago.</li></ol><section class="box"><h2>Envío</h2><p>${esc(S.d.envio)}</p><h2>Pago</h2><p>Aceptamos: ${Object.values(S.d.pagos).map(esc).join(", ")}. Cada producto indica sus métodos disponibles.</p></section>`}
function route(keep){if(!S.d)return;const h=location.hash.replace(/^#\/?/,"").split("/");let v,t=S.d.marca;
if(h[0]==="p"){const p=P(h[1]);v=prod(h[1]);if(p){t=p.n+" - "+t;if(!keep)ping("v",p.i)}}else if(h[0]==="carrito"){v=cartV();t="Carrito - "+t}else if(h[0]==="ayuda"){v=ayuda();t="Cómo comprar - "+t}else if(h[0]==="favoritos"){v=favV();t="Favoritos - "+t}else{v=home()}
app.innerHTML=v;document.title=t;if($("#grid")){$("#sort").value=S.sort;drawGrid()}if($("#send"))updSend();if(!keep){scrollTo(0,0);app.focus({preventScroll:true})}}
document.addEventListener("click",e=>{if(e.target.id==="retry")return location.reload();if(e.target.closest&&e.target.closest("a.wa")){ping("w",(location.hash.match(/^#\/p\/([\w-]+)/)||[0,"carrito"])[1]);if(LAST)try{navigator.sendBeacon("/api/pedido",new Blob([JSON.stringify(LAST)],{type:"application/json"}))}catch(_){}}const b=e.target.closest("[data-add],[data-fav],[data-cat],[data-q]");if(!b||!S.d)return;
if(b.dataset.add!==undefined){const p=P(b.dataset.add);if(add(b.dataset.add,1))toast("Añadido: "+p.n)}
else if(b.dataset.fav!==undefined){const i=S.fav.indexOf(b.dataset.fav);i<0?S.fav.push(b.dataset.fav):S.fav.splice(i,1);save();b.setAttribute("aria-pressed",i<0);if(/favoritos/.test(location.hash))route(true)}
else if(b.dataset.cat!==undefined){S.cat=b.dataset.cat;$$("[data-cat]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.cat===S.cat));drawGrid()}
else if(b.dataset.q!==undefined){add(b.dataset.q,+b.dataset.d);route(true)}});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="q"){S.q=t.value;if(!/^#?\/?$/.test(location.hash))location.hash="#/";else drawGrid()}
else if(t.id==="off"){S.off=t.checked;drawGrid()}else if(t.id==="sort"){S.sort=t.value;drawGrid()}
else if(t.id==="un"||t.id==="uz"){S.u[t.id==="un"?"n":"z"]=t.value.trim();ls.set("u",S.u);updSend()}
else if(t.id==="pg"){S.pago=t.value;ls.set("pago",S.pago);updSend()}});
addEventListener("hashchange",()=>route());
let ev=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();ev=e;const i=$("#inst");if(i)i.hidden=false});
$("#inst").addEventListener("click",()=>{if(ev){ev.prompt();ev=null;$("#inst").hidden=true}});
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
fetch("/api/catalogo").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch("data/catalogo.json").then(r=>r.json())).then(d=>{S.d=d;if(!d.pagos[S.pago])S.pago=Object.keys(d.pagos)[0];save();route()})
.catch(()=>{app.innerHTML=`<section class="box"><h1>No pudimos cargar el catálogo</h1><p>Revisa tu conexión e inténtalo de nuevo.</p><button class="btn" id="retry">Reintentar</button></section>`});
})();
