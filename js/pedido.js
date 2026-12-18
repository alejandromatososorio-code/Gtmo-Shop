/* Gtmo Shop · carrito, datos del pedido y envío por WhatsApp */
(function(){"use strict";
const {$,$$,esc,fmt,ls,toast,S}=GS,ENVIO=GS.ENVIO;
const P=id=>S.d.prods.find(p=>p.i===id),C=id=>S.d.cats.find(c=>c.id===id)||{n:"",e:"📦"};
const items=()=>Object.keys(S.cart).filter(P).map(i=>({p:P(i),q:S.cart[i]}));
const count=()=>Object.values(S.cart).reduce((a,b)=>a+b,0);
/* Un solo método de pago para todo el pedido; cada producto se cobra a su precio en ese método */
const pagoSel=()=>GS.pagoDe(items().map(x=>x.p)),monSel=()=>GS.mm(pagoSel());
const unit=p=>{const k=pagoSel();return k?GS.pp(p,k):null};
const subtotal=()=>items().reduce((a,x)=>a+(unit(x.p)||0)*x.q,0);
const subFor=k=>items().reduce((a,x)=>a+(GS.pp(x.p,k)||0)*x.q,0);
const money=n=>GS.mon(n,monSel());
/* Domicilio expresado en la moneda del método elegido (null si falta la tasa del dólar) */
const domM=d=>{const t=GS.fxd().usd;if(monSel()==="USD")return!d.cup?d.usd:t?d.usd+d.cup/t:null;return!d.usd?d.cup:t?d.cup+d.usd*t:null};
const redon=n=>monSel()==="USD"?Math.round(n*100)/100:Math.round(n);
function save(bump){
  ls.set("cart",S.cart);ls.set("fav",S.fav);
  const n=count();
  $$(".cc").forEach(b=>{b.textContent=n;b.hidden=!n;if(bump){b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}});
  if(GS.shellPaint)GS.shellPaint();
}
function add(id,q){const p=P(id);if(!p||!p.s)return false;S.cart[id]=Math.min(20,(S.cart[id]||0)+q);if(S.cart[id]<=0)delete S.cart[id];save(q>0);return true}

/* Los datos del pedido se rellenan con el perfil y los datos de envío; el cliente puede corregirlos */
function initCk(){const a=GS.acc(),p=GS.prof(),e=GS.env(),old=S.ck||{};
  S.ck={n:a.n,t:p.t,m:p.m,z:e.z,dir:e.dir,ref:e.ref,tipo:"domicilio",hora:old.hora||""}}

function lineas(){return `<ul class="lines">${items().map(({p,q})=>`<li><span class="ph mini c-${GS.ck(p.c)}" aria-hidden="true"><span class="ic">${GS.catIco(C(p.c),28)}</span></span><div><a href="#/p/${esc(p.i)}">${esc(p.n)}</a><br><small>${unit(p)==null?"—":money(unit(p))}</small></div><div class="qty"><button data-q="${esc(p.i)}" data-d="-1" aria-label="Quitar una unidad de ${esc(p.n)}">−</button><b>${q}</b><button data-q="${esc(p.i)}" data-d="1" aria-label="Agregar una unidad de ${esc(p.n)}">+</button></div></li>`).join("")}</ul>`}
function gate(st){
  const [txt,href]=!st.cuenta?["Crear mi cuenta","#/cuenta"]:!st.perfil?["Completar mi perfil","#/cuenta"]:["Completar datos de envío","#/envio"];
  return `<section class="box gate"><h2>Antes de pedir, completa tus datos</h2><p class="note">Los necesitamos para coordinar tu entrega. Solo lo haces una vez.</p>
<ul class="check"><li class="${st.cuenta?"ok":""}">Crear tu cuenta</li><li class="${st.perfil?"ok":""}">Completar tu perfil</li><li class="${st.envio?"ok":""}">Agregar tus datos de envío</li></ul>
<a class="btn" href="${href}" data-next="#/carrito">${txt}</a></section>`;
}
function hint(){const c=S.ck;
  if(c.tipo==="recogida")return "Te indicaremos por WhatsApp dónde y cómo recoger tu pedido.";
  if(ENVIO.usd.munis.includes(c.m))return "Las entregas a "+c.m+" se coordinan de forma semanal. Te avisamos por WhatsApp el día de entrega.";
  return "Indica la hora aproximada en la que puedes recibir tu pedido.";}
function checkout(){const c=S.ck;
  return `<section class="box ck"><h2>Datos del pedido</h2>
<label>Nombre y apellidos<input data-ck="n" autocomplete="name" maxlength="80" value="${esc(c.n)}"></label>
<label>Teléfono<input data-ck="t" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${esc(c.t)}"></label>
<label>Provincia<input value="Guantánamo" readonly></label>
<label>Municipio<select data-ck="m">${GS.munisOpts(c.m)}</select></label>
<label>Localidad, zona o barrio<span id="ckz">${GS.zonaHTML(c.m,c.z,"ck-z",'data-ck="z"')}</span></label>
<label>Dirección exacta<input data-ck="dir" maxlength="160" autocomplete="street-address" value="${esc(c.dir)}"></label>
${GS.refHTML("ck-ref",'data-ck="ref"',c.ref)}
<h2>Entrega</h2>
<label>Tipo de entrega<select data-ck="tipo"><option value="domicilio"${c.tipo==="domicilio"?" selected":""}>A domicilio</option><option value="recogida"${c.tipo==="recogida"?" selected":""}>Recogida en tienda</option></select></label>
<label>Hora aproximada<input data-ck="hora" type="time" value="${esc(c.hora)}"></label>
<p class="hint" id="ck-hint">${esc(hint())}</p>
<label>Cómo quieres pagar<select id="pg">${GS.pagosOk(items().map(x=>x.p)).map(k=>`<option value="${esc(k)}"${k===pagoSel()?" selected":""}>${esc(GS.pagoName(k))} · ${GS.mon(subFor(k),GS.mm(k))}</option>`).join("")}</select></label><p class="note">Los precios de arriba cambian según el método que elijas. Pagas en la moneda de ese método.</p>
<div class="sum" id="sum" aria-live="polite"></div>
<p class="err" id="err" role="alert"></p>
<button type="button" class="btn wa" id="send">Enviar pedido por WhatsApp</button>
<p class="note">Al enviar se abre WhatsApp con tu pedido listo. Te confirmamos disponibilidad, precio final y entrega por ahí.</p></section>`;
}
function cartV(){
  const its=items();
  if(!its.length)return `<section class="box"><h1>Tu carrito está vacío</h1><p>Agrega productos y confirma tu pedido por WhatsApp.</p><a class="btn" href="#/">Ver catálogo</a></section>`;
  const st=GS.estado();
  if(!st.listo)return `<h1 class="sec">Tu carrito</h1>${lineas()}<p class="tot box">Subtotal: <b>${pagoSel()?money(subtotal()):"—"}</b></p>${gate(st)}`;
  if(!S.ck)initCk();
  return `<h1 class="sec">Tu carrito</h1>${lineas()}${checkout()}`;
}
function updSum(){
  const el=$("#sum");if(!el||!S.ck)return;const c=S.ck,sub=subtotal(),d=GS.domicilio(c.m,c.z,c.tipo,items());
  const dom=d?d.tx:"Elige tu zona",dm=d?domM(d):null,tot=!d?money(sub):dm!=null?money(redon(sub+dm)):money(sub)+" + "+d.tx+" de domicilio";
  el.innerHTML=`<div class="sm-row"><span>Productos</span><b>${money(sub)}</b></div><div class="sm-row"><span>Costo del domicilio</span><b>${esc(dom)}</b></div><div class="sm-row tt"><span>Total</span><b>${esc(tot)}</b></div>`;
}
const h12=v=>{const[h,m]=v.split(":").map(Number);return((h%12)||12)+":"+String(m).padStart(2,"0")+" "+(h<12?"AM":"PM")};
const refCode=()=>Math.random().toString(36).slice(2,7).toUpperCase();
function validar(){
  const c=S.ck,e=[];
  if(!GS.okNombre(c.n))e.push(["n","Escribe tu nombre y apellidos."]);
  if(!GS.tel(c.t))e.push(["t","Escribe un teléfono válido."]);
  if(!ENVIO.munis.includes(c.m))e.push(["m","Selecciona tu municipio."]);
  else if(!GS.zonaOk(c.m,c.z))e.push(["z","Elige o escribe tu localidad, zona o barrio."]);
  if(String(c.dir).trim().length<5)e.push(["dir","Escribe tu dirección exacta."]);
  if(String(c.ref).trim().length<3)e.push(["ref","Escribe un punto de referencia."]);
  if(!/^\d{2}:\d{2}$/.test(c.hora))e.push(["hora","Indica la hora aproximada."]);
  if(!pagoSel())e.push(["","Estos productos no comparten un método de pago. Haz pedidos por separado."]);
  const ag=items().find(x=>!x.p.s);if(ag)e.push(["","«"+ag.p.n+"» está agotado. Quítalo del carrito para continuar."]);
  if(!e.length&&!GS.domicilio(c.m,c.z,c.tipo,items()))e.push(["z","No pudimos calcular el domicilio. Revisa tu zona."]);
  return e;
}
function mensaje(ref,d){
  const c=S.ck,its=items(),sub=subtotal(),fecha=new Date().toLocaleDateString("es",{day:"2-digit",month:"2-digit",year:"numeric"}),dm=domM(d),
    tot=dm!=null?money(redon(sub+dm)):money(sub)+" + "+d.tx+" de domicilio";
  return ["*NUEVO PEDIDO · "+S.d.marca+"*","Ref.: "+ref,"",
    "*1. DATOS DE LA OPERACIÓN*","Fecha: "+fecha,"",
    "*2. DATOS DEL CLIENTE*","Nombre y apellidos: "+c.n.trim(),"Teléfono: "+GS.tel(c.t),"Provincia: Guantánamo","Municipio: "+c.m,
    "Localidad / zona: "+c.z.trim(),"Dirección exacta: "+c.dir.trim(),"Punto de referencia: "+c.ref.trim(),"",
    "*3. DETALLES DEL PEDIDO*","Producto / Modelo:",
    ...its.map(x=>"• "+x.p.n+" | Cantidad: "+x.q+" | Precio autorizado: "+money(unit(x.p))),
    "Método de pago: "+GS.pagoName(pagoSel())+" ("+monSel()+")","Importe total: "+tot,"",
    "*4. DATOS DE ENTREGA*","Tipo de entrega: "+(c.tipo==="recogida"?"Recogida en tienda":"A domicilio"),
    "Costo del domicilio: "+d.tx,"Dirección de entrega: La misma del cliente","Hora aproximada: "+h12(c.hora)].join("\n");
}
function enviar(){
  const el=$("#err"),e=validar();
  if(e.length){el.innerHTML=e.map(x=>esc(x[1])).join("<br>");const f=e.find(x=>x[0]);if(f){const i=$('[data-ck="'+f[0]+'"]');if(i&&i.focus)i.focus()}return}
  el.textContent="";
  const c=S.ck,its=items(),d=GS.domicilio(c.m,c.z,c.tipo,its),ref=refCode(),url=GS.waLink(mensaje(ref,d));
  const body={ref,n:c.n.trim(),z:c.m+" · "+c.z.trim(),pg:pagoSel(),items:its.map(x=>({i:x.p.i,q:x.q})),
    d:{t:GS.tel(c.t),m:c.m,z:c.z.trim(),dir:c.dir.trim(),ref:c.ref.trim(),tipo:c.tipo,hora:c.hora,dom:d.tx}};
  try{navigator.sendBeacon("/api/pedido",new Blob([JSON.stringify(body)],{type:"application/json"}))}catch(_){}
  GS.ping("w","carrito");
  location.href=url;
}

/* ===== Eventos del formulario del pedido ===== */
function onCk(e){
  const t=e.target,k=t.dataset&&t.dataset.ck;
  if(t.id==="pg"){S.pago=t.value;ls.set("pago",S.pago);GS.route(true);return}
  if(!k||!S.ck)return;
  S.ck[k]=t.value;
  if(k==="m"&&e.type==="change"){S.ck.z=t.value==="Manuel Tames"?"Jamaica":"";$("#ckz").innerHTML=GS.zonaHTML(S.ck.m,S.ck.z,"ck-z",'data-ck="z"')}
  if(k==="m"||k==="tipo"){const h=$("#ck-hint");if(h)h.textContent=hint()}
  updSum();
}
document.addEventListener("input",onCk);
document.addEventListener("change",onCk);
document.addEventListener("click",e=>{if(e.target.id==="send")enviar()});

GS.cart={add,count,save,items,subtotal,view:cartV,updSum,lineas};
})();
