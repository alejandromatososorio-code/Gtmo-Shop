(function(){"use strict";
const $=(s,c)=>(c||document).querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const nf=n=>new Intl.NumberFormat("es").format(n),fmt=n=>nf(n)+" CUP",root=$("#adm");let D=null,tab="res",edit=null,q="",pe=null,fe="";
const mny=(n,m)=>m==="USD"?new Intl.NumberFormat("es",{maximumFractionDigits:2}).format(n)+" USD":nf(n)+" CUP";
const fxo=()=>(D&&D.config&&D.config.fx)||{usd:0,pm:{}},monK=k=>(fxo().pm[k]||{}).mon||"CUP",recK=k=>+(fxo().pm[k]||{}).rec||0;
const rdm=(x,m)=>m==="USD"?Math.round(x*100)/100:Math.round(x);
/* Mismo cálculo que el servidor: precio base -> precio de cada método (tasa del dólar + recargo), salvo los puestos a mano */
function calcP(q){const tasa=fxo().usd||0,mp=monK(q.pb),nb=q.p/(1+recK(q.pb)/100),usd=mp==="USD"?nb:tasa?nb/tasa:null,cup=mp==="CUP"?nb:tasa?nb*tasa:null,pr={};
for(const k of q.g){const o=+q.pv[k];if(o>0){pr[k]=o;continue}if(k===q.pb){pr[k]=q.p;continue}const m=monK(k),b=m==="USD"?usd:cup;if(b==null)continue;pr[k]=rdm(b*(1+recK(k)/100),m)}return pr}
async function api(m,p,b){
  let r;try{r=await fetch("/api/"+p,{method:m,headers:{"content-type":"application/json"},body:b?JSON.stringify(b):undefined})}catch(e){throw Object.assign(new Error("Sin conexión con el servidor. Revisa tu internet."),{st:0})}
  const j=(r.headers.get("content-type")||"").includes("json")?await r.json().catch(()=>({})):null;
  if(j===null)throw Object.assign(new Error(r.status===404||r.status===405?"Aquí no existe el servidor (/api). Este panel solo funciona en la dirección de Cloudflare Pages, no en github.io":"El servidor respondió algo inesperado ("+r.status+")"),{st:r.status,nosrv:1});
  if(!r.ok)throw Object.assign(new Error(j.error||"Error"),{st:r.status});return j}
const msg=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),2600)};
const AYUDA=[[/Base de datos no configurada/i,"En Cloudflare: tu proyecto de Pages › Settings › Bindings › agrega «D1 database» con el nombre de variable DB y vuelve a desplegar."],[/secretos/i,"En Cloudflare: Settings › Variables and Secrets: crea ADMIN_PASSWORD y SESSION_SECRET (mínimo 16 caracteres) y vuelve a desplegar."],[/actualizar la base de datos/i,"En Cloudflare: D1 › tu base › Console: ejecuta db/fase4.sql y luego db/fase5.sql (una sola vez cada una)."],[/Aquí no existe el servidor/i,"Abre el panel desde la dirección que termina en .pages.dev (o tu dominio de Cloudflare) + /admin/."]];
async function cargar(){try{D=await api("GET","admin/datos");draw()}catch(e){if(e.st===401)return login();const h=(AYUDA.find(a=>a[0].test(e.message))||[])[1]||"Si es la primera vez, sigue los pasos del LEEME.";root.innerHTML=`<section class="box"><h1>No se pudo abrir el panel</h1><p><b>${esc(e.message)}</b></p><p class="note">${esc(h)}</p><button class="btn" id="rt">Reintentar</button></section>`}}
function login(){root.innerHTML=`<form class="box" id="lg"><h1>Panel de administración</h1><label>Clave<input type="password" id="ck" autocomplete="current-password" required></label><button class="btn" type="submit">Entrar</button><p class="note" id="le" role="alert"></p></form>`}
function draw(){root.innerHTML=`<nav class="chips" aria-label="Secciones">${[["res","Resumen"],["ped","Pedidos"],["prod","Productos"],["cli","Clientes"],["prv","Proveedores"],["aj","Ajustes"]].map(([k,n])=>`<button class="chip" data-t="${k}" aria-pressed="${tab===k}">${n}</button>`).join("")}<button class="chip" id="out">Salir</button></nav>${({res,ped:pedV,prod:prods,cli:cliV,prv:prvV,aj:ajustes})[tab]()}`}
function res(){const ev=k=>(D.ev.find(x=>x.tipo===k)||{n:0}).n,P=D.prods,nom=i=>(P.find(p=>p.i===i)||{n:i}).n;
return `<div class="grid kpi">${[["Pedidos nuevos",D.ped.filter(o=>o.est==="nuevo").length],["Ventas entregadas (CUP)",nf(D.ped.filter(o=>o.est==="entregado").reduce((a,o)=>a+o.total,0))],["Comisión por cobrar (CUP)",nf(D.ped.filter(o=>o.est==="entregado"&&!o.cob).reduce((a,o)=>a+o.com,0))],["Productos visibles",P.filter(p=>p.act).length],["Agotados",P.filter(p=>p.act&&!p.s).length],["Vistas de producto (7 días)",ev("v")],["Pedidos enviados a WhatsApp (7 días)",ev("w")],["Pedidos a WhatsApp hoy",D.hoy],["Clientes registrados",D.leads.length],["Con permiso de correos",D.leads.filter(l=>l.mk).length]].map(([a,b])=>`<div class="box"><b class="big">${b}</b><span>${a}</span></div>`).join("")}</div><section class="box"><h2>Los más vistos</h2><ol class="steps">${D.top.length?D.top.map(x=>`<li>${esc(nom(x.pid))}: ${x.n} vistas</li>`).join(""):"<li>Aún no hay datos</li>"}</ol></section>`}
/* ===== PRODUCTOS ===== */
let pf="todos",pc="",busy=0,cf=null;
const CAT=id=>(D.config.cats||[]).find(c=>c.id===id)||{n:"Sin categoría",e:"📦"};
const srcImg=m=>!m?"":/^u_/.test(m)?"/api/img/"+m:"../img/productos/"+m;
const est=p=>!p.act?"oculto":p.s?"disp":"agot",EST={disp:"Disponible",agot:"Agotado",oculto:"Oculto"};
const filtrados=()=>{const k=q.toLowerCase();return D.prods.filter(p=>(!k||(p.n+" "+(p.prov||"")).toLowerCase().includes(k))&&(!pc||p.c===pc)&&(pf==="todos"||est(p)===pf))};
const cuenta=k=>D.prods.filter(p=>k==="todos"||est(p)===k).length;
function item(p){const c=CAT(p.c),e=est(p),im=srcImg(p.m);
return `<li class="pi ${e}"><span class="th" aria-hidden="true"><i>${esc(c.e)}</i>${im?`<img src="${esc(im)}" alt="" width="64" height="64" loading="lazy">`:""}</span><div class="pb"><b>${esc(p.n)}</b><small>${mny(p.p,p.mn)} · ${esc(c.n)}</small><span class="st st-${e}">${EST[e]}</span></div>
<div class="pk"><button class="btn sm" data-ed="${esc(p.i)}">Editar</button><button class="btn sm ghost" data-sk="${esc(p.i)}">${p.s?"Marcar agotado":"Reponer"}</button><button class="btn sm ghost" data-vis="${esc(p.i)}">${p.act?"Quitar de la tienda":"Mostrar en la tienda"}</button></div></li>`}
const pl=()=>filtrados().map(item).join("")||`<li class="vacio">${D.prods.length?"Ningún producto coincide con el filtro.":"Aún no tienes productos. Toca «+ Nuevo producto» (o importa el catálogo de ejemplo en Ajustes)."}</li>`;
const prods=()=>{if(edit)return form();return `${fxo().usd?"":`<p class="err">Falta el cambio del dólar. Ve a Ajustes › Cambio de moneda para que los precios se calculen solos.</p>`}<div class="tools row"><input id="aq" type="search" placeholder="Buscar producto o proveedor" aria-label="Buscar" value="${esc(q)}"><button class="btn sm" id="nw">+ Nuevo producto</button></div>
<div class="chips" role="group" aria-label="Filtrar por estado">${[["todos","Todos"],["disp","Disponibles"],["agot","Agotados"],["oculto","Ocultos"]].map(([k,n])=>`<button class="chip" data-pf="${k}" aria-pressed="${pf===k}">${n} (${cuenta(k)})</button>`).join("")}</div>
<label class="fc"><span class="vh">Categoría</span><select id="pcat"><option value="">Todas las categorías</option>${(D.config.cats||[]).map(c=>`<option value="${esc(c.id)}"${pc===c.id?" selected":""}>${esc(c.e)} ${esc(c.n)}</option>`).join("")}</select></label>
<ul class="lines plist" id="pl">${pl()}</ul>`};
function form(){const p=edit,c=D.config,pg=c.pagos||{},cats=c.cats||[],nuevo=!p.i,sel=nuevo&&!p.g?Object.keys(pg):(p.g||[]),ests=["Nuevo","Usado","Reacondicionado"];
if(p.e&&!ests.includes(p.e))ests.push(p.e);const im=srcImg(p.m),pre=p.c||(cats[0]&&cats[0].id)||"",pbPre=p.pb&&sel.includes(p.pb)?p.pb:(sel.find(k=>monK(k)==="USD")||sel[0]||"");
return `<form class="box pform" id="pf" novalidate><div class="fh"><button type="button" class="btn sm ghost" id="cx">← Volver</button><h2>${nuevo?"Nuevo producto":"Editar producto"}</h2></div>
<p class="err" id="ferr" role="alert" hidden></p>
<div class="foto"><div class="fp" id="fp">${im?`<img src="${esc(im)}" alt="Foto del producto">`:"<span>Sin foto</span>"}</div><div class="fa"><label class="btn sm" for="ff">${im?"Cambiar foto":"Subir foto desde la galería"}</label><input id="ff" type="file" accept="image/*" class="vh"><button type="button" class="btn sm ghost" id="fq"${im?"":" hidden"}>Quitar foto</button><small id="fs" class="note">JPG, PNG o WebP. Se reduce sola para que la tienda cargue rápido.</small></div></div>
<input type="hidden" name="m" value="${esc(p.m||"")}">
<label>Nombre *<input name="n" maxlength="100" autocomplete="off" value="${esc(p.n)}"><small class="fe" data-fe="n"></small></label>
<label>Categoría *<select name="c">${cats.map(x=>`<option value="${esc(x.id)}"${x.id===pre?" selected":""}>${esc(x.e)} ${esc(x.n)}</option>`).join("")}</select><small class="fe" data-fe="c">${cats.length?"":"No hay categorías. Créalas en Ajustes."}</small></label>
<fieldset><legend>Métodos de pago *</legend>${Object.entries(pg).map(([k,v])=>`<label class="chk"><input type="checkbox" name="g" value="${esc(k)}"${sel.includes(k)?" checked":""}> ${esc(v)}</label>`).join("")||"<small class=\"fe\">No hay métodos de pago. Créalos en Ajustes.</small>"}<small class="fe" data-fe="g"></small></fieldset>
<fieldset><legend>Precio *</legend><div class="two"><label>Precio<input name="p" type="number" min="0" step="any" inputmode="decimal" value="${p.bp!=null?p.bp:(p.p||"")}"><small class="fe" data-fe="p"></small></label>
<label>El precio está en<select name="pb">${sel.map(k=>`<option value="${esc(k)}"${k===pbPre?" selected":""}>${esc(pg[k]||k)} (${monK(k)})</option>`).join("")}</select><small class="fe" data-fe="pb"></small></label></div>
<label>Precio anterior (opcional, en la misma moneda)<input name="o" type="number" min="0" step="any" inputmode="decimal" value="${p.o||""}"><small class="fe" data-fe="o"></small></label>
<div id="ptab" aria-live="polite"></div></fieldset>
<label>Estado del producto<select name="e">${ests.map(x=>`<option${x===(p.e||"Nuevo")?" selected":""}>${esc(x)}</option>`).join("")}</select></label>
<label>Descripción<textarea name="d" rows="3" maxlength="600">${esc(p.d)}</textarea></label>
<label>Características (una por línea)<textarea name="f" rows="3">${esc((p.f||[]).join("\n"))}</textarea></label>

<label>Tamaño para el domicilio (Baracoa, San Antonio e Imías)<select name="t"><option value="p"${p.t==="g"?"":" selected"}>Pequeño (ollas, batidoras, cafeteras)</option><option value="g"${p.t==="g"?" selected":""}>Grande (lavadoras, televisores, colchones)</option></select></label>
<label class="chk sw"><input type="checkbox" name="s"${p.s===0?"":" checked"}> Hay existencias <small>(desmárcalo cuando se agote)</small></label>
<label class="chk sw"><input type="checkbox" name="act"${p.act===0?"":" checked"}> Visible en la tienda</label>
<details class="adv"><summary>Datos internos (solo tú los ves)</summary><label>Proveedor<input name="prov" list="pvs" maxlength="80" value="${esc(p.prov)}"><datalist id="pvs">${D.provs.map(x=>`<option value="${esc(x.n)}">`).join("")}</datalist></label>
<label>Comisión % (0 usa la del proveedor)<input name="com" type="number" min="0" max="100" step="0.5" value="${p.com||0}"></label></details>
<div class="sb"><button class="btn" type="submit" id="sv">Guardar producto</button><button class="btn ghost" type="button" id="cx2">Cancelar</button>${p.i?`<button class="btn danger" type="button" id="del">Eliminar</button>`:""}</div></form>`}
function syncPb(){const f=$("#pf"),sl=f.elements.pb,g=new FormData(f).getAll("g"),cur=sl.value;sl.innerHTML=g.map(k=>`<option value="${esc(k)}">${esc(D.config.pagos[k]||k)} (${monK(k)})</option>`).join("");sl.value=g.includes(cur)?cur:(g[0]||"")}
function pintaTab(){const f=$("#pf");if(!f)return;const x=new FormData(f),g=x.getAll("g"),pb=x.get("pb"),base=+x.get("p")||0,pvs=edit.pvs||(edit.pvs={}),pg=D.config.pagos||{},t=$("#ptab");
if(!g.length||!pb){t.innerHTML='<p class="note">Marca los métodos de pago para ver el precio de cada uno.</p>';return}
const pr=base>0?calcP({p:base,pb,pv:pvs,g}):{},falta=!fxo().usd&&g.some(k=>monK(k)!==monK(pb)&&!(pvs[k]>0));
t.innerHTML='<p class="note">Precio que verá el cliente con cada método. Se calcula solo con el cambio y los recargos de Ajustes; puedes corregir cualquiera a mano.</p>'+
g.map(k=>{const man=pvs[k]>0,prin=k===pb,rc=recK(k);return `<div class="pr-row${man?" man":""}"><span>${esc(pg[k]||k)}<small>${monK(k)}${rc?" · +"+rc+"%":""}${prin?" · principal":""}</small></span><input type="number" min="0" step="any" inputmode="decimal" data-pm="${esc(k)}" value="${pr[k]!=null?pr[k]:""}" aria-label="Precio en ${esc(pg[k]||k)}"${prin?" disabled":""}>${man?`<button type="button" class="btn sm ghost" data-pa="${esc(k)}" aria-label="Volver al cálculo automático">↺ Auto</button>`:""}</div>`}).join("")+
(falta?'<p class="err">Falta el cambio del dólar: pónlo en Ajustes › Cambio de moneda, o escribe a mano los precios que faltan.</p>':"")}
function validar(f){const x=new FormData(f),er={},p=+x.get("p"),o=+x.get("o");
if(!String(x.get("n")).trim())er.n="Escribe el nombre del producto.";
if(!x.get("c"))er.c="Elige una categoría.";
if(!(p>0))er.p="Escribe un precio mayor que 0.";
if(!x.get("pb"))er.pb="Elige en qué método pones el precio.";
if(o>0&&p>0&&o<=p)er.o="Debe ser mayor que el precio actual (o déjalo vacío).";
if(!x.getAll("g").length)er.g="Elige al menos un método de pago.";return er}
function mostrarErr(er){const f=$("#pf");f.querySelectorAll(".fe").forEach(e=>{e.textContent=""});f.querySelectorAll(".bad").forEach(e=>e.classList.remove("bad"));
const ks=Object.keys(er),b=$("#ferr");
if(!ks.length){b.hidden=true;return true}
ks.forEach(k=>{const s=f.querySelector(`[data-fe="${k}"]`);if(s){s.textContent=er[k];s.parentElement.classList.add("bad")}});
b.textContent="Revisa los campos marcados en rojo ("+ks.length+").";b.hidden=false;
const a=f.querySelector(".bad");(a||b).scrollIntoView({block:"center"});return false}
/* Foto: se reduce en el teléfono (máx. ~1000 px, WebP/JPG) y se sube al servidor */
const blobDe=(cv,q)=>new Promise(r=>cv.toBlob(b=>{if(b&&b.type==="image/webp")return r(b);cv.toBlob(r,"image/jpeg",q)},"image/webp",q));
const leerUrl=b=>new Promise((ok,ko)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=()=>ko(new Error("No pude leer la foto"));fr.readAsDataURL(b)});
async function comprimir(file){
  if(file.size>25e6)throw new Error("La foto pesa demasiado (máximo 25 MB).");
  let im;try{im=await createImageBitmap(file)}catch(e){im=await new Promise((ok,ko)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("No pude abrir esa foto. Prueba con otra (JPG, PNG o WebP)."))};i.src=u})}
  const W=im.width||im.naturalWidth,H=im.height||im.naturalHeight;if(!W||!H)throw new Error("La foto no es válida.");
  let bl=null;
  for(const[lado,q]of[[1000,.82],[1000,.7],[800,.7],[800,.58],[640,.5]]){
    const k=Math.min(1,lado/Math.max(W,H)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(W*k));cv.height=Math.max(1,Math.round(H*k));
    const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);
    bl=await blobDe(cv,q);if(bl&&bl.size<=240000)break}
  if(!bl||bl.size>340000)throw new Error("No pude reducir esa foto lo suficiente. Prueba con otra.");
  const url=await leerUrl(bl);return{url,b64:url.split(",")[1],kb:bl.size/1024}}
async function subirFoto(file){const fs=$("#fs"),fp=$("#fp"),sv=$("#sv"),mi=$("#pf [name=m]");busy=1;if(sv)sv.disabled=true;fs.textContent="Preparando la foto…";
  try{const d=await comprimir(file);fp.innerHTML=`<img src="${d.url}" alt="Vista previa de la foto">`;fs.textContent="Subiendo…";
    const r=await api("POST","admin/imagen",{data:d.b64});mi.value=r.id;$("#fq").hidden=false;fs.textContent="Foto lista ("+Math.round(d.kb)+" KB). Toca «Guardar producto» para publicarla."}
  catch(e){if(e.st===401){login();msg("Tu sesión caducó. Entra de nuevo.");return}fs.textContent=e.message||"No se pudo subir la foto. Inténtalo otra vez."}
  finally{busy=0;if(sv)sv.disabled=false}}
/* ===== AJUSTES ===== */
const slug=(n,used)=>{let b=GSnorm(n).replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,20).replace(/-+$/,"");if(b.length<2)b="cat"+Math.random().toString(36).slice(2,5);let s=b,i=2;while(used.has(s))s=b.slice(0,17)+"-"+i++;used.add(s);return s};
const GSnorm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const keyDe=(n,used)=>{const L=GSnorm(n).replace(/[^a-z]/g,"");let k=(L.slice(0,3)+"xx").slice(0,Math.max(2,Math.min(3,L.length)));
while(used.has(k)){k=Array.from({length:3},()=>"abcdefghijklmnopqrstuvwxyz"[Math.random()*26|0]).join("")}used.add(k);return k};
const catRows=()=>cf.cats.map((x,i)=>`<div class="er"><input class="em" data-cf="cats" data-i="${i}" data-f="e" maxlength="4" value="${esc(x.e)}" aria-label="Emoji de la categoría ${i+1}" placeholder="📦"><input data-cf="cats" data-i="${i}" data-f="n" maxlength="30" value="${esc(x.n)}" aria-label="Nombre de la categoría ${i+1}" placeholder="Nombre de la categoría"><button type="button" class="btn sm ghost" data-rm="cats" data-i="${i}" aria-label="Quitar categoría ${esc(x.n)}">✕</button></div>`).join("");
const pgRows=()=>cf.pagos.map((x,i)=>`<div class="er pg"><input data-cf="pagos" data-i="${i}" data-f="n" maxlength="30" value="${esc(x.n)}" aria-label="Nombre del método de pago ${i+1}" placeholder="Ej.: Zelle"><select data-cf="pagos" data-i="${i}" data-f="mon" aria-label="Moneda de ${esc(x.n)}"><option value="CUP"${x.mon==="USD"?"":" selected"}>CUP</option><option value="USD"${x.mon==="USD"?" selected":""}>USD</option></select><label class="rc">+<input data-cf="pagos" data-i="${i}" data-f="rec" type="number" min="0" max="100" step="0.5" inputmode="decimal" value="${x.rec||0}" aria-label="Recargo en % de ${esc(x.n)}">%</label><button type="button" class="btn sm ghost" data-rm="pagos" data-i="${i}" aria-label="Quitar método ${esc(x.n)}">✕</button></div>`).join("");
function ajustes(){const c=D.config;if(!cf)cf={cats:(c.cats||[]).map(x=>({...x})),pagos:Object.entries(c.pagos||{}).map(([k,n])=>({k,n,mon:monK(k),rec:recK(k)}))};
return `<form class="box" id="cf"><h2>Datos de la tienda</h2><label>Nombre de la tienda<input name="marca" required maxlength="40" value="${esc(c.marca)}"></label>
<label>WhatsApp (con prefijo de país, solo números)<input name="wa" required inputmode="numeric" value="${esc(c.wa)}"></label>
<label>Texto de envío<textarea name="envio" rows="3" maxlength="300">${esc(c.envio)}</textarea></label>
<h2>Categorías</h2><p class="note">Las que aparecen en la tienda y en el formulario de productos. Escribe un emoji y el nombre.</p><div id="catl">${catRows()}</div><button type="button" class="btn sm ghost" id="addcat">+ Añadir categoría</button>
<h2>Cambio de moneda</h2><label>1 USD equivale a (CUP)<input name="usd" type="number" min="0" step="any" inputmode="decimal" value="${esc(c.fx&&c.fx.usd||"")}" placeholder="Ej.: 970"></label><p class="note">Al cambiarlo, todos los precios calculados de la tienda se actualizan solos. Los que corrijas a mano en un producto no cambian.</p>
<h2>Métodos de pago</h2><p class="note">Moneda = en qué moneda se paga con ese método. «+%» = recargo que se suma al precio al pagar así (ej.: Zelle +4).</p><div id="pgl">${pgRows()}</div><button type="button" class="btn sm ghost" id="addpg">+ Añadir método de pago</button>
<details class="adv"><summary>Banners y avisos (avanzado)</summary>
<label>Banners de la portada (una línea por banner: Título|Subtítulo|Botón|enlace|color|imagen). Colores: teal, orange, red, blue, purple, dark. Enlace: #/ofertas, #/categorias, #/c/electro… La imagen es opcional (archivo en img/banners/). Si lo dejas vacío se usan banners automáticos<textarea name="banners" rows="5" placeholder="Ofertas de diciembre|Hasta 20% en electrodomésticos|Ver ofertas|#/ofertas|red">${esc((c.banners||[]).map(x=>[x.t,x.s,x.b,x.l,x.c,x.m].join("|")).join("\n"))}</textarea></label>
<label>Avisos para todos los clientes (uno por línea; opcional «Título|Texto»). Salen en la campana<textarea name="avisos" rows="3" maxlength="1500" placeholder="Entregas especiales esta semana|Pedidos hasta el jueves">${esc((c.avisos||[]).join("\n"))}</textarea></label></details>
<button class="btn" type="submit">Guardar ajustes</button></form>${D.prods.length?"":`<section class="box"><h2>Empezar rápido</h2><p>Carga los 20 productos de ejemplo para editarlos.</p><button class="btn" id="imp">Importar catálogo de ejemplo</button></section>`}`}
const ES=["nuevo","confirmado","entregado","cancelado"],fd=ts=>new Date(ts).toLocaleString("es",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
function agg(){const m={},g=n=>m[n]||(m[n]={n,np:0,ped:0,vta:0,com:0,pen:0,tel:"",nota:"",cd:0});
D.provs.forEach(p=>Object.assign(g(p.n),{tel:p.tel,nota:p.nota,cd:p.com}));D.prods.forEach(p=>{if(p.prov)g(p.prov).np++});
D.ped.forEach(o=>{if(o.est!=="entregado")return;const s=new Set();o.lin.forEach(l=>{const x=g(l.prov||"Sin proveedor"),c=Math.round(l.p*l.q*l.com/100);x.vta+=l.p*l.q;x.com+=c;if(!o.cob)x.pen+=c;s.add(x.n)});s.forEach(n=>m[n].ped++)});return Object.values(m)}
const detV=o=>{const d=o.det||{};return d.dir?`<p class="note">${esc(d.tipo==='recogida'?'Recogida en tienda':'A domicilio')}${d.dom?' ('+esc(d.dom)+')':''} · Tel. ${esc(d.t)}<br>${esc(d.m)} · ${esc(d.z)} · ${esc(d.dir)}<br>Ref.: ${esc(d.ref)} · Hora: ${esc(d.hora)}</p>`:""};
function pedV(){const a=D.ped.filter(o=>!fe||o.est===fe);return `<div class="chips" role="group" aria-label="Filtrar por estado">${[["","Todos"],...ES.map(e=>[e,e[0].toUpperCase()+e.slice(1)])].map(([k,n])=>`<button class="chip" data-fe="${k}" aria-pressed="${fe===k}">${n}</button>`).join("")}</div><ul class="lines ped">${a.map(o=>`<li><div><b>${esc(o.ref)}</b> <small>${fd(o.ts)}</small><br><small>${esc(o.cli||"Sin nombre")}${o.zona?", "+esc(o.zona):""}</small><ul class="ft">${o.lin.map(l=>`<li>${l.q} x ${esc(l.n)}${l.prov?" ("+esc(l.prov)+")":""}</li>`).join("")}</ul>${detV(o)}<b>${o.det&&o.det.tm?mny(o.det.tm,o.det.mon):fmt(o.total)}</b> <small>${o.det&&o.det.tm?esc((D.config.pagos||{})[o.det.pg]||o.det.pg)+" · ≈ "+fmt(o.total)+" · ":""}Comisión ${fmt(o.com)}</small><div class="pa"><select data-o="${o.id}" data-k="est" aria-label="Estado del pedido ${esc(o.ref)}">${ES.map(e=>`<option${e===o.est?" selected":""}>${e}</option>`).join("")}</select><label class="chk"><input type="checkbox" data-o="${o.id}" data-k="cob"${o.cob?" checked":""}> Comisión cobrada</label><input data-o="${o.id}" data-k="nota" maxlength="300" placeholder="Nota" aria-label="Nota del pedido" value="${esc(o.nota)}"><button class="btn sm" data-cp="${o.id}">Copiar resumen para el proveedor</button></div></div></li>`).join("")||"<li>No hay pedidos todavía. Aparecen cuando alguien toca «Enviar pedido por WhatsApp».</li>"}</ul>`}
let cq="";
const cl=()=>D.leads.filter(l=>!cq||(l.nombre+" "+l.email+" "+l.muni).toLowerCase().includes(cq.toLowerCase()));
const clLi=()=>cl().map(l=>`<li><div><b>${esc(l.nombre)}</b><br><small>${esc(l.email)}${l.tel?" · "+esc(l.tel):""}<br>${esc(l.muni||"Sin municipio")}${l.zona?" · "+esc(l.zona):""} · ${fd(l.ts)} · ${l.mk?"Acepta correos":"No quiere correos"}</small></div><button class="btn sm danger" data-lx="${esc(l.email)}">Borrar</button></li>`).join("")||"<li>Aún no hay clientes registrados.</li>";
function cliV(){return `<section class="box"><h2>Clientes registrados</h2><p class="note">${D.leads.length} en total. ${D.leads.filter(l=>l.mk).length} aceptaron recibir correos (solo a ellos debes enviar promociones).</p><div class="pa"><button class="btn sm" id="lcsv">Descargar CSV (con permiso)</button><button class="btn sm ghost" id="lcp">Copiar correos (con permiso)</button></div></section><div class="tools"><input id="cq" type="search" placeholder="Buscar nombre, correo o municipio" aria-label="Buscar clientes" value="${esc(cq)}"></div><ul class="lines" id="cl">${clLi()}</ul>`}
const csvc=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
function expCsv(){const a=D.leads.filter(l=>l.mk),r=[["Nombre","Correo","Telefono","Municipio","Zona","Fecha de registro"],...a.map(l=>[l.nombre,l.email,l.tel,l.muni,l.zona,new Date(l.ts).toISOString().slice(0,10)])].map(x=>x.map(csvc).join(",")).join("\n"),
u=URL.createObjectURL(new Blob(["\ufeff"+r],{type:"text/csv;charset=utf-8"})),el=document.createElement("a");el.href=u;el.download="clientes-gtmo-shop.csv";document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);msg(a.length+" clientes exportados")}
function copiar(id){const o=D.ped.find(x=>x.id===+id);if(!o)return;const t="Pedido "+o.ref+"\n"+o.lin.map(l=>"• "+l.q+" x "+l.n+" ("+fmt(l.p)+" c/u)").join("\n")+"\nCliente: "+(o.cli||"-")+(o.det&&o.det.t?"\nTeléfono: "+o.det.t:"")+"\nZona: "+(o.zona||"-")+(o.det&&o.det.dir?"\nDirección: "+o.det.dir+"\nReferencia: "+o.det.ref+"\nEntrega: "+(o.det.tipo==="recogida"?"Recogida":"Domicilio "+(o.det.dom||""))+" · Hora: "+o.det.hora:"")+"\nPago: "+((D.config.pagos||{})[o.pago]||"-")+(o.det&&o.det.tm?" · Importe: "+mny(o.det.tm,o.det.mon):"");
navigator.clipboard.writeText(t).then(()=>msg("Resumen copiado"),()=>msg("No se pudo copiar"))}
function prvV(){const a=agg();return `${pe?`<form class="box" id="vf"><h2>Proveedor</h2><label>Nombre<input name="n" required maxlength="80" value="${esc(pe.n)}"${pe.nuevo?"":" readonly"}></label><label>Teléfono o contacto<input name="tel" maxlength="40" value="${esc(pe.tel)}"></label><label>Comisión por defecto %<input name="com" type="number" min="0" max="100" step="0.5" value="${pe.com||0}"></label><label>Notas (cuenta, horarios, condiciones)<textarea name="nota" rows="3" maxlength="300">${esc(pe.nota)}</textarea></label><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" id="pvx">Cancelar</button></form>`:`<button class="btn sm" id="pvn">Nuevo proveedor</button>`}<ul class="lines">${a.map(x=>`<li><div><b>${esc(x.n)}</b><br><small>${x.np} productos. ${x.ped} pedidos entregados. Ventas ${fmt(x.vta)}. Comisión ${fmt(x.com)}, por cobrar ${fmt(x.pen)}.</small></div><button class="btn sm" data-pv="${esc(x.n)}">Editar</button></li>`).join("")||"<li>Aún no hay proveedores. Escribe el nombre en un producto o crea uno aquí.</li>"}</ul>`}
async function run(fn,ok){try{await fn();if(ok)msg(ok)}catch(e){if(e.st===401){login();msg("Tu sesión caducó. Entra de nuevo.");return}msg(e.message)}}
const keep=fn=>{const y=scrollY;fn();scrollTo(0,y)};
addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG"&&e.target.closest(".th"))e.target.remove()},true);
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.t){tab=d.t;edit=null;pe=null;cf=null;draw()}
else if(b.id==="rt")cargar();
else if(b.id==="out")run(async()=>{await api("POST","logout",{});login()});
else if(b.id==="nw"){edit={pvs:{}};draw();pintaTab();scrollTo(0,0)}
else if(d.ed){const p0=D.prods.find(p=>p.i===d.ed);edit={...p0,pvs:{...(p0.pvr||{})}};draw();pintaTab();scrollTo(0,0)}
else if(d.pa){delete edit.pvs[d.pa];pintaTab()}
else if(b.id==="cx"||b.id==="cx2"){if(busy)return msg("Espera a que termine de subir la foto");edit=null;draw()}
else if(b.id==="fq"){$("#pf [name=m]").value="";$("#fp").innerHTML="<span>Sin foto</span>";b.hidden=true;$("#fs").textContent="Foto quitada. Toca «Guardar producto» para confirmar."}
else if(d.pf!==undefined){pf=d.pf;keep(draw)}
else if(d.sk){const p=D.prods.find(x=>x.i===d.sk),nv=p.s?0:1;run(async()=>{await api("POST","admin/estado",{i:p.i,s:nv});p.s=nv;keep(draw)},nv?"Disponible de nuevo":"Marcado como agotado")}
else if(d.vis){const p=D.prods.find(x=>x.i===d.vis),nv=p.act?0:1;run(async()=>{await api("POST","admin/estado",{i:p.i,act:nv});p.act=nv;keep(draw)},nv?"Visible en la tienda otra vez":"Quitado de la tienda (puedes mostrarlo cuando quieras)")}
else if(b.id==="del"){if(confirm("¿Eliminar «"+edit.n+"» para siempre?\n\nSi solo se agotó, es mejor «Marcar agotado» o «Quitar de la tienda»."))run(async()=>{await api("DELETE","admin/producto/"+edit.i);edit=null;await cargar()},"Producto eliminado")}
else if(b.id==="addcat"){cf.cats.push({id:"",n:"",e:"📦"});$("#catl").innerHTML=catRows();const a=document.querySelectorAll("#catl [data-f=n]");a[a.length-1].focus()}
else if(b.id==="addpg"){cf.pagos.push({k:"",n:"",mon:"CUP",rec:0});$("#pgl").innerHTML=pgRows();const a=document.querySelectorAll("#pgl [data-f=n]");a[a.length-1].focus()}
else if(d.rm){const i=+d.i,x=cf[d.rm][i];
  if(cf[d.rm].length<2)return msg(d.rm==="cats"?"Debe quedar al menos una categoría":"Debe quedar al menos un método de pago");
  if(d.rm==="cats"){const n=x.id?D.prods.filter(p=>p.c===x.id).length:0;if(n)return msg("«"+x.n+"» tiene "+n+" producto"+(n>1?"s":"")+". Cámbialos de categoría antes de quitarla.");cf.cats.splice(i,1);$("#catl").innerHTML=catRows()}
  else{const n=x.k?D.prods.filter(p=>(p.g||[]).includes(x.k)).length:0;if(n&&!confirm("«"+x.n+"» está activo en "+n+" producto(s). ¿Quitarlo igual?"))return;cf.pagos.splice(i,1);$("#pgl").innerHTML=pgRows()}}
else if(b.id==="lcsv")expCsv();
else if(b.id==="lcp"){const m=D.leads.filter(l=>l.mk).map(l=>l.email).join(", ");navigator.clipboard.writeText(m).then(()=>msg("Correos copiados"),()=>msg("No se pudo copiar"))}
else if(d.lx&&confirm("¿Borrar este cliente? No se puede deshacer."))run(async()=>{await api("DELETE","admin/cliente/"+encodeURIComponent(d.lx));await cargar()},"Cliente borrado");
else if(d.cp)copiar(d.cp);else if(d.fe!==undefined){fe=d.fe;draw()}
else if(d.pv){pe=D.provs.find(x=>x.n===d.pv)||{n:d.pv,tel:"",nota:"",com:0};draw();scrollTo(0,0)}
else if(b.id==="pvn"){pe={n:"",tel:"",nota:"",com:0,nuevo:1};draw();scrollTo(0,0)}else if(b.id==="pvx"){pe=null;draw()}
else if(b.id==="imp")run(async()=>{await api("POST","admin/importar",{});await cargar()},"Catálogo de ejemplo importado")});
root.addEventListener("input",e=>{const t=e.target;
if(t.id==="aq"){q=t.value;$("#pl").innerHTML=pl()}else if(t.id==="cq"){cq=t.value;$("#cl").innerHTML=clLi()}
else if(t.dataset.cf){cf[t.dataset.cf][+t.dataset.i][t.dataset.f]=t.value}
else if(t.dataset.pm){const v=+t.value;if(v>0)edit.pvs[t.dataset.pm]=v;else delete edit.pvs[t.dataset.pm]}
else if(t.closest&&t.closest("#pf")){const s=t.closest("label"),f=s&&s.querySelector(".fe");if(f&&f.textContent){f.textContent="";s.classList.remove("bad")}if(t.name==="p")pintaTab()}});
root.addEventListener("change",e=>{const t=e.target;
if(t.id==="pcat"){pc=t.value;keep(draw);return}
if(t.dataset.cf){cf[t.dataset.cf][+t.dataset.i][t.dataset.f]=t.value;return}
if(t.name==="g"){syncPb();pintaTab();return}
if(t.name==="pb"||t.dataset.pm){pintaTab();return}
if(t.id==="ff"){const f=t.files&&t.files[0];t.value="";if(f)subirFoto(f);return}
const o=t.dataset.o&&D.ped.find(x=>x.id===+t.dataset.o);if(!o)return;
if(t.dataset.k==="est")o.est=t.value;else if(t.dataset.k==="cob")o.cob=t.checked?1:0;else o.nota=t.value.trim();
run(async()=>{await api("POST","admin/pedido",{id:o.id,est:o.est,cob:o.cob,nota:o.nota})},"Pedido actualizado")});
root.addEventListener("submit",e=>{e.preventDefault();const f=e.target,x=new FormData(f);
if(f.id==="lg")run(async()=>{try{await api("POST","login",{clave:$("#ck").value})}catch(er){$("#le").textContent=er.message;throw er}await cargar()});
else if(f.id==="pf"){if(busy)return msg("Espera a que termine de subir la foto");if(!mostrarErr(validar(f)))return;
  const sv=$("#sv");sv.disabled=true;
  run(async()=>{try{await api("POST","admin/producto",{i:edit.i||"p"+Date.now().toString(36),n:x.get("n"),c:x.get("c"),p:x.get("p"),o:x.get("o"),pb:x.get("pb"),pv:Object.fromEntries(Object.entries(edit.pvs||{}).filter(([k,v])=>x.getAll("g").includes(k)&&v>0)),e:x.get("e"),d:x.get("d"),f:String(x.get("f")).split("\n"),g:x.getAll("g"),m:x.get("m"),t:x.get("t"),prov:x.get("prov"),com:x.get("com"),s:x.has("s")?1:0,act:x.has("act")?1:0})}catch(er){sv.disabled=false;throw er}
    edit=null;await cargar();scrollTo(0,0)},"Guardado ✔ En la tienda se verá en 1 minuto")}
else if(f.id==="vf")run(async()=>{await api("POST","admin/proveedor",{n:x.get("n"),tel:x.get("tel"),nota:x.get("nota"),com:x.get("com")});pe=null;await cargar()},"Proveedor guardado");
else if(f.id==="cf"){const uc=new Set(),up=new Set(),cats=cf.cats.filter(c=>c.n.trim()).map(c=>({id:c.id||"",n:c.n.trim(),e:(c.e||"").trim()||"📦"})),pagos=cf.pagos.filter(p=>p.n.trim()).map(p=>({k:p.k||"",n:p.n.trim(),mon:p.mon==="USD"?"USD":"CUP",rec:+p.rec||0}));
  if(!cats.length||!pagos.length)return msg("Pon al menos una categoría y un método de pago");
  cats.forEach(c=>{if(c.id)uc.add(c.id)});pagos.forEach(p=>{if(p.k)up.add(p.k)});
  cats.forEach(c=>{if(!c.id)c.id=slug(c.n,uc)});pagos.forEach(p=>{if(!p.k)p.k=keyDe(p.n,up)});
  run(async()=>{await api("POST","admin/config",{marca:x.get("marca"),wa:x.get("wa"),envio:x.get("envio"),pagos:Object.fromEntries(pagos.map(p=>[p.k,p.n])),fx:{usd:+x.get("usd")||0,pm:Object.fromEntries(pagos.map(p=>[p.k,{mon:p.mon,rec:p.rec}]))},cats,
  banners:String(x.get("banners")).split("\n").map(l=>l.split("|").map(v=>v.trim())).filter(a=>a[0]).map(a=>({t:a[0],s:a[1]||"",b:a[2]||"",l:a[3]||"",c:a[4]||"teal",m:a[5]||""})),
  avisos:String(x.get("avisos")).split("\n").map(v=>v.trim()).filter(Boolean)});cf=null;await cargar()},"Ajustes guardados")}});
cargar()})();
