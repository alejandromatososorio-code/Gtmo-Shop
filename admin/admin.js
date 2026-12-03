(function(){"use strict";
const $=(s,c)=>(c||document).querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const nf=n=>new Intl.NumberFormat("es").format(n),fmt=n=>nf(n)+" CUP",root=$("#adm");let D=null,tab="res",edit=null,q="",pe=null,fe="";
async function api(m,p,b){const r=await fetch("/api/"+p,{method:m,headers:{"content-type":"application/json"},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||"Error"),{st:r.status});return j}
const msg=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),2600)};
async function cargar(){try{D=await api("GET","admin/datos");draw()}catch(e){e.st===401?login():root.innerHTML=`<p class="box">${esc(e.message)}. Si es la primera vez, sigue los pasos del LEEME.</p>`}}
function login(){root.innerHTML=`<form class="box" id="lg"><h1>Panel de administración</h1><label>Clave<input type="password" id="ck" autocomplete="current-password" required></label><button class="btn" type="submit">Entrar</button><p class="note" id="le" role="alert"></p></form>`}
function draw(){root.innerHTML=`<nav class="chips" aria-label="Secciones">${[["res","Resumen"],["ped","Pedidos"],["prod","Productos"],["prv","Proveedores"],["aj","Ajustes"]].map(([k,n])=>`<button class="chip" data-t="${k}" aria-pressed="${tab===k}">${n}</button>`).join("")}<button class="chip" id="out">Salir</button></nav>${({res,ped:pedV,prod:prods,prv:prvV,aj:ajustes})[tab]()}`}
function res(){const ev=k=>(D.ev.find(x=>x.tipo===k)||{n:0}).n,P=D.prods,nom=i=>(P.find(p=>p.i===i)||{n:i}).n;
return `<div class="grid kpi">${[["Pedidos nuevos",D.ped.filter(o=>o.est==="nuevo").length],["Ventas entregadas (CUP)",nf(D.ped.filter(o=>o.est==="entregado").reduce((a,o)=>a+o.total,0))],["Comisión por cobrar (CUP)",nf(D.ped.filter(o=>o.est==="entregado"&&!o.cob).reduce((a,o)=>a+o.com,0))],["Productos visibles",P.filter(p=>p.act).length],["Agotados",P.filter(p=>p.act&&!p.s).length],["Vistas de producto (7 días)",ev("v")],["Pedidos enviados a WhatsApp (7 días)",ev("w")],["Pedidos a WhatsApp hoy",D.hoy]].map(([a,b])=>`<div class="box"><b class="big">${b}</b><span>${a}</span></div>`).join("")}</div><section class="box"><h2>Los más vistos</h2><ol class="steps">${D.top.length?D.top.map(x=>`<li>${esc(nom(x.pid))}: ${x.n} vistas</li>`).join(""):"<li>Aún no hay datos</li>"}</ol></section>`}
const pl=()=>D.prods.filter(p=>!q||(p.n+" "+p.prov).toLowerCase().includes(q.toLowerCase())).map(p=>`<li><div><b>${esc(p.n)}</b><br><small>${fmt(p.p)}. ${p.act?(p.s?"Disponible":"Agotado"):"Oculto"}${p.prov?". "+esc(p.prov)+" ("+p.com+"%)":""}</small></div><button class="btn sm" data-ed="${esc(p.i)}">Editar</button></li>`).join("")||"<li>Sin productos. Importa el ejemplo en Ajustes.</li>";
const prods=()=>`<div class="tools"><input id="aq" type="search" placeholder="Buscar producto o proveedor" aria-label="Buscar" value="${esc(q)}"><button class="btn sm" id="nw">Nuevo producto</button></div>${edit?form():""}<ul class="lines" id="pl">${pl()}</ul>`;
function form(){const p=edit,pg=D.config.pagos||{};return `<form class="box" id="pf"><h2>${p.i?"Editar producto":"Nuevo producto"}</h2>
<label>Nombre<input name="n" required maxlength="100" value="${esc(p.n)}"></label>
<label>Categoría<select name="c">${(D.config.cats||[]).map(c=>`<option value="${esc(c.id)}"${c.id===p.c?" selected":""}>${esc(c.n)}</option>`).join("")}</select></label>
<label>Precio (CUP)<input name="p" type="number" min="1" required inputmode="numeric" value="${p.p||""}"></label>
<label>Precio anterior (opcional)<input name="o" type="number" min="0" inputmode="numeric" value="${p.o||""}"></label>
<label>Estado (Nuevo, Usado...)<input name="e" maxlength="20" value="${esc(p.e||"Nuevo")}"></label>
<label>Descripción<textarea name="d" rows="3" maxlength="600">${esc(p.d)}</textarea></label>
<label>Características (una por línea)<textarea name="f" rows="3">${esc((p.f||[]).join("\n"))}</textarea></label>
<fieldset><legend>Métodos de pago</legend>${Object.entries(pg).map(([k,v])=>`<label class="chk"><input type="checkbox" name="g" value="${esc(k)}"${(p.g||[]).includes(k)?" checked":""}> ${esc(v)}</label>`).join("")}</fieldset>
<label>Foto (nombre del archivo en img/productos/)<input name="m" maxlength="80" value="${esc(p.m)}"></label>
<label>Proveedor (solo tú lo ves)<input name="prov" list="pvs" maxlength="80" value="${esc(p.prov)}"><datalist id="pvs">${D.provs.map(x=>`<option value="${esc(x.n)}">`).join("")}</datalist></label>
<label>Comisión % (0 usa la del proveedor)<input name="com" type="number" min="0" max="100" step="0.5" value="${p.com||0}"></label>
<label class="chk"><input type="checkbox" name="s"${p.s===0?"":" checked"}> Hay existencias</label><label class="chk"><input type="checkbox" name="act"${p.act===0?"":" checked"}> Visible en la tienda</label>
<button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" id="cx">Cancelar</button>${p.i?`<button class="btn danger" type="button" id="del">Eliminar</button>`:""}</form>`}
function ajustes(){const c=D.config;return `<form class="box" id="cf"><h2>Ajustes de la tienda</h2><label>Nombre de la tienda<input name="marca" required maxlength="40" value="${esc(c.marca)}"></label>
<label>WhatsApp (con prefijo de país, solo números)<input name="wa" required inputmode="numeric" value="${esc(c.wa)}"></label>
<label>Texto de envío<textarea name="envio" rows="3" maxlength="300">${esc(c.envio)}</textarea></label>
<label>Métodos de pago (una línea por método: clave=Nombre)<textarea name="pagos" rows="4">${esc(Object.entries(c.pagos||{}).map(([k,v])=>k+"="+v).join("\n"))}</textarea></label>
<label>Categorías (una por línea: id|Nombre|emoji)<textarea name="cats" rows="5">${esc((c.cats||[]).map(x=>x.id+"|"+x.n+"|"+x.e).join("\n"))}</textarea></label>
<button class="btn" type="submit">Guardar ajustes</button></form>${D.prods.length?"":`<section class="box"><h2>Empezar rápido</h2><p>Carga los 20 productos de ejemplo para editarlos.</p><button class="btn" id="imp">Importar catálogo de ejemplo</button></section>`}`}
const ES=["nuevo","confirmado","entregado","cancelado"],fd=ts=>new Date(ts).toLocaleString("es",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
function agg(){const m={},g=n=>m[n]||(m[n]={n,np:0,ped:0,vta:0,com:0,pen:0,tel:"",nota:"",cd:0});
D.provs.forEach(p=>Object.assign(g(p.n),{tel:p.tel,nota:p.nota,cd:p.com}));D.prods.forEach(p=>{if(p.prov)g(p.prov).np++});
D.ped.forEach(o=>{if(o.est!=="entregado")return;const s=new Set();o.lin.forEach(l=>{const x=g(l.prov||"Sin proveedor"),c=Math.round(l.p*l.q*l.com/100);x.vta+=l.p*l.q;x.com+=c;if(!o.cob)x.pen+=c;s.add(x.n)});s.forEach(n=>m[n].ped++)});return Object.values(m)}
function pedV(){const a=D.ped.filter(o=>!fe||o.est===fe);return `<div class="chips" role="group" aria-label="Filtrar por estado">${[["","Todos"],...ES.map(e=>[e,e[0].toUpperCase()+e.slice(1)])].map(([k,n])=>`<button class="chip" data-fe="${k}" aria-pressed="${fe===k}">${n}</button>`).join("")}</div><ul class="lines ped">${a.map(o=>`<li><div><b>${esc(o.ref)}</b> <small>${fd(o.ts)}</small><br><small>${esc(o.cli||"Sin nombre")}${o.zona?", "+esc(o.zona):""}</small><ul class="ft">${o.lin.map(l=>`<li>${l.q} x ${esc(l.n)}${l.prov?" ("+esc(l.prov)+")":""}</li>`).join("")}</ul><b>${fmt(o.total)}</b> <small>Comisión ${fmt(o.com)}</small><div class="pa"><select data-o="${o.id}" data-k="est" aria-label="Estado del pedido ${esc(o.ref)}">${ES.map(e=>`<option${e===o.est?" selected":""}>${e}</option>`).join("")}</select><label class="chk"><input type="checkbox" data-o="${o.id}" data-k="cob"${o.cob?" checked":""}> Comisión cobrada</label><input data-o="${o.id}" data-k="nota" maxlength="300" placeholder="Nota" aria-label="Nota del pedido" value="${esc(o.nota)}"><button class="btn sm" data-cp="${o.id}">Copiar resumen para el proveedor</button></div></div></li>`).join("")||"<li>No hay pedidos todavía. Aparecen cuando alguien toca «Enviar pedido por WhatsApp».</li>"}</ul>`}
function copiar(id){const o=D.ped.find(x=>x.id===+id);if(!o)return;const t="Pedido "+o.ref+"\n"+o.lin.map(l=>"• "+l.q+" x "+l.n+" ("+fmt(l.p)+" c/u)").join("\n")+"\nCliente: "+(o.cli||"-")+"\nZona: "+(o.zona||"-")+"\nPago: "+((D.config.pagos||{})[o.pago]||"-");
navigator.clipboard.writeText(t).then(()=>msg("Resumen copiado"),()=>msg("No se pudo copiar"))}
function prvV(){const a=agg();return `${pe?`<form class="box" id="vf"><h2>Proveedor</h2><label>Nombre<input name="n" required maxlength="80" value="${esc(pe.n)}"${pe.nuevo?"":" readonly"}></label><label>Teléfono o contacto<input name="tel" maxlength="40" value="${esc(pe.tel)}"></label><label>Comisión por defecto %<input name="com" type="number" min="0" max="100" step="0.5" value="${pe.com||0}"></label><label>Notas (cuenta, horarios, condiciones)<textarea name="nota" rows="3" maxlength="300">${esc(pe.nota)}</textarea></label><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" id="pvx">Cancelar</button></form>`:`<button class="btn sm" id="pvn">Nuevo proveedor</button>`}<ul class="lines">${a.map(x=>`<li><div><b>${esc(x.n)}</b><br><small>${x.np} productos. ${x.ped} pedidos entregados. Ventas ${fmt(x.vta)}. Comisión ${fmt(x.com)}, por cobrar ${fmt(x.pen)}.</small></div><button class="btn sm" data-pv="${esc(x.n)}">Editar</button></li>`).join("")||"<li>Aún no hay proveedores. Escribe el nombre en un producto o crea uno aquí.</li>"}</ul>`}
async function run(fn,ok){try{await fn();if(ok)msg(ok)}catch(e){msg(e.message)}}
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.t){tab=b.dataset.t;edit=null;pe=null;draw()}
else if(b.id==="out")run(async()=>{await api("POST","logout",{});login()});
else if(b.id==="nw"){edit={};draw();$("#pf").scrollIntoView()}
else if(b.dataset.ed){edit=D.prods.find(p=>p.i===b.dataset.ed);draw();$("#pf").scrollIntoView()}
else if(b.id==="cx"){edit=null;draw()}
else if(b.id==="del"&&confirm("¿Eliminar este producto? No se puede deshacer."))run(async()=>{await api("DELETE","admin/producto/"+edit.i);edit=null;await cargar()},"Producto eliminado");
else if(b.dataset.cp)copiar(b.dataset.cp);else if(b.dataset.fe!==undefined){fe=b.dataset.fe;draw()}
else if(b.dataset.pv){pe=D.provs.find(x=>x.n===b.dataset.pv)||{n:b.dataset.pv,tel:"",nota:"",com:0};draw();$("#vf").scrollIntoView()}
else if(b.id==="pvn"){pe={n:"",tel:"",nota:"",com:0,nuevo:1};draw();$("#vf").scrollIntoView()}else if(b.id==="pvx"){pe=null;draw()}
else if(b.id==="imp")run(async()=>{await api("POST","admin/importar",{});await cargar()},"Catálogo de ejemplo importado")});
root.addEventListener("input",e=>{if(e.target.id==="aq"){q=e.target.value;$("#pl").innerHTML=pl()}});
root.addEventListener("change",e=>{const t=e.target,o=t.dataset.o&&D.ped.find(x=>x.id===+t.dataset.o);if(!o)return;
if(t.dataset.k==="est")o.est=t.value;else if(t.dataset.k==="cob")o.cob=t.checked?1:0;else o.nota=t.value.trim();
run(async()=>{await api("POST","admin/pedido",{id:o.id,est:o.est,cob:o.cob,nota:o.nota})},"Pedido actualizado")});
root.addEventListener("submit",e=>{e.preventDefault();const f=e.target,x=new FormData(f);
if(f.id==="lg")run(async()=>{try{await api("POST","login",{clave:$("#ck").value})}catch(er){$("#le").textContent=er.message;throw er}await cargar()});
else if(f.id==="pf")run(async()=>{await api("POST","admin/producto",{i:edit.i||"p"+Date.now().toString(36),n:x.get("n"),c:x.get("c"),p:x.get("p"),o:x.get("o"),e:x.get("e"),d:x.get("d"),f:String(x.get("f")).split("\n"),g:x.getAll("g"),m:x.get("m"),prov:x.get("prov"),com:x.get("com"),s:x.has("s")?1:0,act:x.has("act")?1:0});edit=null;await cargar()},"Guardado. En la tienda se verá en 1 minuto");
else if(f.id==="vf")run(async()=>{await api("POST","admin/proveedor",{n:x.get("n"),tel:x.get("tel"),nota:x.get("nota"),com:x.get("com")});pe=null;await cargar()},"Proveedor guardado");
else if(f.id==="cf")run(async()=>{await api("POST","admin/config",{marca:x.get("marca"),wa:x.get("wa"),envio:x.get("envio"),
pagos:Object.fromEntries(String(x.get("pagos")).split("\n").map(l=>l.split("=")).filter(a=>a[0]&&a[1]).map(a=>[a[0].trim(),a.slice(1).join("=").trim()])),
cats:String(x.get("cats")).split("\n").map(l=>l.split("|")).filter(a=>a[0]&&a[1]).map(a=>({id:a[0].trim(),n:a[1].trim(),e:(a[2]||"").trim()}))});await cargar()},"Ajustes guardados")});
cargar()})();
