/* Gtmo Shop · cuenta, perfil, datos de envío, tarifas y avisos */
(function(){"use strict";
const {$,$$,esc,ls,toast,S,fmt}=GS;

/* ===== TARIFAS Y ZONAS (único sitio donde se editan) ===== */
const ENVIO={
  munis:["Guantánamo","Manuel Tames","El Salvador","San Antonio","Imías","Baracoa"],
  /* Zonas del municipio Guantánamo y su costo fijo de domicilio (CUP) */
  zonas:{"Sur":300,"1 de Mayo":400,"Coquitos del Jaibo":400,"Centro":400,"Loma del Chivo":450,"Raposo":500,"Norte":500,"Isleta":500,
    "Caribe (después del 13 Norte)":600,"San Justo":600,"Cocos-Confluente":600,"Río Guaso":700,"Reparto Dabul":700,"Villa Toa":700,"Reparto Obrero":700,"Santa María":1000},
  /* Municipios con tarifa fija única (CUP). Manuel Tames fija su zona en Jamaica */
  fijo:{"Manuel Tames":{zona:"Jamaica",cup:2000},"El Salvador":{cup:2000}},
  /* Municipios con tarifa en USD según el tamaño del pedido */
  usd:{munis:["San Antonio","Imías","Baracoa"],pequeno:5,combo:10,grande:20}
};
GS.ENVIO=ENVIO;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);

/* ===== Estado guardado en el dispositivo ===== */
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,"0")).join("");
function tk(){let t=ls.get("tk","");if(!/^[a-f0-9]{32}$/.test(t)){t=hex(16);ls.set("tk",t)}return t}
let acc=ls.get("acc",null),prof=ls.get("prof",{t:"",m:""}),env=ls.get("env",{z:"",dir:"",ref:""});
GS.acc=()=>acc;GS.prof=()=>prof;GS.env=()=>env;

/* ===== Validaciones ===== */
const clean=s=>String(s||"").trim().replace(/\s+/g," ");
GS.okNombre=s=>{s=clean(s);const w=s.split(" ");return s.length>=5&&s.length<=80&&w.length>=2&&w[0].length>=2&&/^[\p{L}'.\- ]+$/u.test(s)};
GS.tel=s=>{const d=String(s||"").replace(/\D/g,"");return d.length>=8&&d.length<=15?d:""};
const okGmail=e=>/^[a-z0-9._%+-]{3,64}@gmail\.com$/.test(e);
GS.okGmail=okGmail;GS.clean=clean;
GS.zonaOk=(m,z)=>m==="Guantánamo"?own(ENVIO.zonas,z):m==="Manuel Tames"?z==="Jamaica":ENVIO.munis.includes(m)&&clean(z).length>=2;
GS.estado=()=>{
  const cuenta=!!acc&&(!(GS.auth&&GS.auth.enabled)||!!acc.sb),
    perfil=cuenta&&GS.okNombre(acc.n)&&!!GS.tel(prof.t)&&ENVIO.munis.includes(prof.m),
    envio=perfil&&GS.zonaOk(prof.m,env.z)&&clean(env.dir).length>=5&&clean(env.ref).length>=3,
    falta=[];
  if(cuenta&&!GS.okNombre(acc.n))falta.push("nombre completo");
  if(cuenta&&!GS.tel(prof.t))falta.push("teléfono");
  if(cuenta&&!ENVIO.munis.includes(prof.m))falta.push("municipio");
  return{cuenta,perfil,envio,listo:envio,falta};
};

/* ===== Domicilio: costo fijo según zona ===== */
GS.domicilio=(m,z,tipo,its)=>{
  if(tipo==="recogida")return{cup:0,usd:0,tx:"No aplica"};
  const f=ENVIO.fijo[m];
  if(f)return{cup:f.cup,usd:0,tx:fmt(f.cup)};
  if(ENVIO.usd.munis.includes(m)){
    const u=(its||[]).reduce((a,x)=>a+x.q,0),g=(its||[]).some(x=>x.p.t==="g"),
      usd=g?ENVIO.usd.grande:u>=2?ENVIO.usd.combo:ENVIO.usd.pequeno,
      nivel=g?"equipo grande":u>=2?"combo de equipos":"equipo pequeño";
    return{cup:0,usd,tx:usd+" USD ("+nivel+")"};
  }
  if(m==="Guantánamo"&&own(ENVIO.zonas,z))return{cup:ENVIO.zonas[z],usd:0,tx:fmt(ENVIO.zonas[z])};
  return null;
};
function tarifaTxt(m,z){
  if(ENVIO.usd.munis.includes(m))return "Domicilio a "+m+": "+ENVIO.usd.pequeno+" USD equipos pequeños · "+ENVIO.usd.combo+" USD combos · "+ENVIO.usd.grande+" USD equipos grandes. Las entregas a este municipio se coordinan de forma semanal y te avisamos por WhatsApp.";
  const d=GS.domicilio(m,z,"domicilio",[]);
  if(m==="Guantánamo")return d?"Costo del domicilio a "+z+": "+d.tx+".":"El costo del domicilio depende de tu zona. Lo verás al elegirla.";
  return d?"Costo del domicilio a "+(m==="Manuel Tames"?"Jamaica":m)+": "+d.tx+".":"";
}
GS.tarifaTxt=tarifaTxt;

/* ===== Campos reutilizables (perfil, envío y carrito) ===== */
GS.zonaHTML=(m,v,id,attr)=>{
  attr=attr||'name="z"';
  if(!m)return `<input id="${id}" disabled placeholder="Primero elige tu municipio">`;
  if(m==="Manuel Tames")return `<input id="${id}" ${attr} value="Jamaica" readonly>`;
  if(m==="Guantánamo")return `<select id="${id}" ${attr} required><option value="">Elige tu zona o barrio</option>${Object.keys(ENVIO.zonas).map(z=>`<option${z===v?" selected":""}>${esc(z)}</option>`).join("")}</select>`;
  return `<input id="${id}" ${attr} required maxlength="60" autocomplete="off" placeholder="Escribe tu localidad, zona o barrio" value="${esc(v||"")}">`;
};
GS.refHTML=(id,attr,val)=>`<div class="fld"><div class="lbl"><label for="${id}">Punto de referencia</label><button type="button" class="info-btn" data-info="${id}-ayuda" aria-expanded="false" aria-controls="${id}-ayuda" aria-label="¿Qué es un punto de referencia?">i</button></div>
<input id="${id}" ${attr} required maxlength="120" autocomplete="off" placeholder="Ej.: frente al parque" value="${esc(val||"")}">
<p class="hint" id="${id}-ayuda" hidden>Un punto de referencia es un lugar conocido que ayuda a encontrar tu casa. Ejemplos: detrás de la bodega, frente al parque, al lado del consultorio.</p></div>`;
const munisOpts=v=>`<option value="">Selecciona tu municipio</option>`+ENVIO.munis.map(m=>`<option${m===v?" selected":""}>${esc(m)}</option>`).join("");
GS.munisOpts=munisOpts;

/* ===== Cabecera y avisos ===== */
const foto=()=>{const f=ls.get("foto","");return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)?f:""};
const inicial=()=>acc&&acc.n?esc(acc.n.trim().charAt(0).toUpperCase()):"";
const avatar=()=>foto()?`<img src="${foto()}" alt="">`:acc?`<span aria-hidden="true">${inicial()}</span>`:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`;
GS.paintHead=()=>{const a=$("#acct");if(!a)return;const e=GS.estado();a.dataset.p=e.listo?"0":"1";
  a.setAttribute("aria-label",e.listo?"Mi cuenta":e.cuenta?"Mi cuenta: faltan datos por completar":"Crear mi cuenta");a.innerHTML=`<span class="av">${avatar()}</span>`};
function banner(){
  if(!/^#?\/?$/.test(location.hash)||S.q)return "";
  const e=GS.estado();if(e.listo)return "";
  const T=!e.cuenta?["Crea tu cuenta o inicia sesión","#/cuenta"]:!e.perfil?["Completa tu perfil para poder pedir","#/cuenta"]:["Agrega tus datos de envío para poder pedir","#/envio"];
  return `<a class="strip" href="${T[1]}"><span>${T[0]}</span><b aria-hidden="true">›</b></a>`;
}
GS.paint=()=>{const n=$("#nt");if(n)n.innerHTML=banner();GS.paintHead();if(GS.shellPaint)GS.shellPaint()};

/* ===== Sincronización con el servidor (captación de datos) ===== */
async function sync(){
  if(!acc)return;
  const sb=!!(GS.auth&&GS.auth.enabled),tkn=sb?await GS.auth.token():null;
  if(sb&&!tkn)return;
  try{
    const h={"content-type":"application/json"};if(tkn)h.authorization="Bearer "+tkn;
    const r=await fetch("/api/cuenta",{method:"POST",headers:h,
      body:JSON.stringify({tk:tk(),n:acc.n,e:acc.e,mk:acc.mk?1:0,t:prof.t||"",m:prof.m||"",z:env.z||"",dir:env.dir||"",ref:env.ref||""})});
    if(r.ok&&acc){acc.sync=1;ls.set("acc",acc)}
  }catch(e){}
}
GS.syncPendiente=()=>{if(acc&&!acc.sync)sync()};GS.sync=sync;
const persistir=()=>{ls.set("acc",acc);ls.set("prof",prof);ls.set("env",env);S.ck=null};

/* ===== Vistas ===== */
const regForm=()=>`<form class="box" data-f="reg" novalidate>
<label>Nombre completo<input name="n" autocomplete="name" maxlength="80" required placeholder="Nombre y apellidos"></label>
<label>Correo Gmail<input name="e" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="tunombre@gmail.com"></label>
<label class="chk"><input type="checkbox" name="mk" checked> Quiero recibir ofertas y novedades de Gtmo Shop por correo</label>
<input class="trap" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="err" role="alert"></p>
<button class="btn" type="submit">Crear mi cuenta</button>
<p class="note">Guardamos tu nombre y tu correo para gestionar tu cuenta. Para darte de baja o borrar tus datos, escríbenos por WhatsApp.</p></form>`;
GS.cuentaV=()=>{
  if(!GS.estado().cuenta)return GS.auth&&GS.auth.enabled?GS.authV():`<h1 class="sec">Crea tu cuenta</h1><p class="note">Es gratis y toma menos de un minuto. Con ella guardas tus datos y haces tus pedidos más rápido.</p>${regForm()}`;
  const st=GS.estado(),f=foto();
  return `<h1 class="sec">Mi perfil</h1>
<form class="box" data-f="perfil" novalidate>
<div class="avrow"><span class="av big">${avatar()}</span><div class="avbtns"><label class="btn sm ghost fbtn">${f?"Cambiar foto":"Subir foto"}<input class="vh" type="file" accept="image/*" data-foto></label>${f?`<button type="button" class="btn sm ghost" data-foto-del>Quitar</button>`:""}</div></div>
<p class="hint">La foto es opcional y se queda solo en tu dispositivo.</p>
<label>Nombre completo<input name="n" autocomplete="name" maxlength="80" required value="${esc(acc.n)}"></label>
<label>Correo<input type="email" value="${esc(acc.e)}" readonly></label>
<label>Teléfono<input name="t" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required placeholder="Ej.: 5X XXX XXX" value="${esc(prof.t)}"></label>
<label>Provincia<select disabled aria-describedby="prv-n"><option>Guantánamo</option></select></label><p class="hint" id="prv-n">Por ahora solo atendemos la provincia de Guantánamo.</p>
<label>Municipio<select name="m" required>${munisOpts(prof.m)}</select></label>
<label class="chk"><input type="checkbox" name="mk"${acc.mk?" checked":""}> Quiero recibir ofertas y novedades por correo</label>
<p class="err" role="alert"></p><button class="btn" type="submit">Guardar perfil</button></form>
<section class="box"><h2>Datos de envío</h2>${st.envio?`<p>${esc(prof.m)} · ${esc(env.z)}<br>${esc(env.dir)}<br><small>Referencia: ${esc(env.ref)}</small></p>`:`<p class="note">${st.perfil?"Aún no los has completado.":"Primero guarda tu perfil."}</p>`}<a class="btn${st.perfil?"":" ghost"}" href="#/envio">${st.envio?"Editar datos de envío":"Completar datos de envío"}</a></section>
<section class="box"><h2>Privacidad</h2><p class="note">Guardamos tu nombre, correo, teléfono, municipio y datos de envío para gestionar tu cuenta y tus pedidos. Solo te escribimos con ofertas si lo aceptaste (puedes cambiarlo arriba). Para darte de baja o borrar tus datos, escríbenos por WhatsApp.</p><button type="button" class="btn ghost" data-logout>Cerrar sesión en este dispositivo</button></section>`;
};
GS.envioV=()=>{
  const st=GS.estado();
  if(!st.cuenta)return `<section class="box"><h1>Primero crea tu cuenta</h1><p>Necesitamos tu cuenta antes de pedir tus datos de envío.</p><a class="btn" href="#/cuenta">Crear mi cuenta</a></section>`;
  if(!st.perfil)return `<section class="box"><h1>Completa tu perfil</h1><p>Falta: ${esc(st.falta.join(", "))}. Después podrás agregar tus datos de envío.</p><a class="btn" href="#/cuenta">Completar perfil</a></section>`;
  return `<p class="bc"><a href="#/cuenta">Mi perfil</a> / Datos de envío</p><h1 class="sec">Datos de envío</h1>
<form class="box" data-f="envio" novalidate>
<label>Municipio<input value="${esc(prof.m)}" readonly></label><p class="hint">Es el municipio de tu perfil. <a class="lk" href="#/cuenta">Cambiarlo</a></p>
<label>Localidad, zona o barrio<span id="env-zc">${GS.zonaHTML(prof.m,env.z,"env-z")}</span></label>
<label>Dirección exacta<input name="dir" required maxlength="160" autocomplete="street-address" placeholder="Calle, número de casa, entre calles…" value="${esc(env.dir)}"></label>
${GS.refHTML("env-ref",'name="ref"',env.ref)}
<p class="note" id="tarifa">${esc(tarifaTxt(prof.m,env.z))}</p>
<p class="err" role="alert"></p><button class="btn" type="submit">Guardar datos de envío</button></form>`;
};

/* ===== Acciones ===== */
const go=h=>{if(location.hash===h){if(GS.route)GS.route()}else location.hash=h};
const err=(f,msg,name)=>{const e=$(".err",f);if(e)e.textContent=msg;const i=name&&f.elements[name];if(i&&i.focus)i.focus()};
function registrar(f){
  const x=new FormData(f);if(x.get("web"))return;
  const n=clean(x.get("n")),e=clean(x.get("e")).toLowerCase();
  if(!GS.okNombre(n))return err(f,"Escribe tu nombre completo (nombre y apellidos).","n");
  if(!okGmail(e))return err(f,"Escribe un correo Gmail válido, por ejemplo tunombre@gmail.com.","e");
  acc={n,e,mk:x.has("mk")?1:0,ts:Date.now(),sync:0};persistir();sync();
  const d=f.closest("dialog");if(d)d.close();
  toast("¡Cuenta creada! Ahora completa tu perfil");GS.paint();
  go("#/cuenta");
}
function guardarPerfil(f){
  const x=new FormData(f),n=clean(x.get("n")),t=GS.tel(x.get("t")),m=String(x.get("m")||"");
  if(!GS.okNombre(n))return err(f,"Escribe tu nombre completo (nombre y apellidos).","n");
  if(!t)return err(f,"Escribe un teléfono válido para poder contactarte.","t");
  if(!ENVIO.munis.includes(m))return err(f,"Selecciona tu municipio.","m");
  const antes=GS.estado();
  acc.n=n;acc.sync=0;acc.mk=x.has("mk")?1:0;prof={t,m};
  if(!GS.zonaOk(m,env.z))env.z=m==="Manuel Tames"?"Jamaica":"";
  persistir();sync();GS.paint();
  const st=GS.estado();
  if(st.perfil&&!st.envio){toast("Perfil guardado. Ahora agrega tus datos de envío");go("#/envio")}
  else if(st.listo&&!antes.listo){toast("¡Todo listo! Ya puedes hacer pedidos");const nx=GS.next||"#/";GS.next="";go(nx)}
  else{toast("Perfil guardado");if(GS.route)GS.route(true)}
}
function guardarEnvio(f){
  const x=new FormData(f),z=clean(prof.m==="Manuel Tames"?"Jamaica":x.get("z")),dir=clean(x.get("dir")),ref=clean(x.get("ref"));
  if(!GS.zonaOk(prof.m,z))return err(f,"Elige o escribe tu localidad, zona o barrio.","z");
  if(dir.length<5)return err(f,"Escribe tu dirección exacta: calle, número de casa y detalles.","dir");
  if(ref.length<3)return err(f,"Escribe un punto de referencia. Toca la «i» si necesitas un ejemplo.","ref");
  const antes=GS.estado();
  env={z,dir,ref};acc.sync=0;persistir();sync();GS.paint();
  if(!antes.listo){toast("¡Todo listo! Ya puedes hacer pedidos");const nx=GS.next||"#/";GS.next="";go(nx)}
  else toast("Datos de envío guardados");
}
async function cerrarSesion(){
  if(!confirm("¿Cerrar sesión en este dispositivo? Se borrarán tu perfil y tus datos de envío guardados aquí."))return;
  try{if(GS.auth&&GS.auth.enabled)await GS.auth.signOut()}catch(e){}
  ["acc","prof","env","foto"].forEach(k=>ls.del(k));
  acc=null;prof={t:"",m:""};env={z:"",dir:"",ref:""};S.ck=null;GS.paint();toast("Sesión cerrada");go("#/");
}
async function procesarFoto(file){
  if(!file||!/^image\//.test(file.type))return toast("Elige una imagen de tu galería");
  try{
    let src;
    if(window.createImageBitmap)src=await createImageBitmap(file);
    else src=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=r.result};r.onerror=ko;r.readAsDataURL(file)});
    const w=src.width,h=src.height,s=Math.min(w,h),c=document.createElement("canvas");c.width=c.height=256;
    c.getContext("2d").drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,256,256);
    if(src.close)src.close();
    if(!ls.set("foto",c.toDataURL("image/jpeg",.82)))return toast("No hay espacio para guardar la foto");
    GS.paint();if(GS.route)GS.route(true);toast("Foto actualizada");
  }catch(e){toast("No pudimos leer esa imagen")}
}

/* ===== Bienvenida: se abre al entrar si aún no hay cuenta ===== */
GS.bienvenida=()=>{
  if(GS.estado().cuenta||/^#\/cuenta/.test(location.hash)||typeof HTMLDialogElement==="undefined"||(GS.auth&&GS.auth.volviendo&&GS.auth.volviendo()))return;
  try{if(sessionStorage.getItem("gsw"))return;sessionStorage.setItem("gsw","1")}catch(e){}
  const on=GS.auth&&GS.auth.enabled,d=document.createElement("dialog");d.className="dlg bv";d.setAttribute("aria-labelledby","w-t");
  d.innerHTML=`<div class="bv-hero"><button type="button" class="bv-x" data-wclose aria-label="Cerrar">${GS.ico("x",22)}</button><span class="bv-art" aria-hidden="true">${GS.ico("bag",34,1.8)}</span><h2 id="w-t" tabindex="-1" autofocus>Bienvenido a Gtmo Shop</h2><p>Crea tu cuenta gratis y guardamos tus datos de envío para que pidas más rápido.</p></div>
<div class="dlgin"><ul class="bv-perks"><li>${GS.ico("zap",20)}Pide en segundos</li><li>${GS.ico("tag",20)}Ofertas y novedades</li><li>${GS.ico("truck",20)}Entrega a domicilio</li></ul>${on?GS.welcomeAuth():regForm()}</div>`;
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
  document.body.appendChild(d);d.addEventListener("close",()=>d.remove());d.showModal();
};

/* ===== Eventos delegados ===== */
document.addEventListener("submit",e=>{const f=e.target;if(!f||!f.dataset||!f.dataset.f)return;const fn=({reg:registrar,perfil:guardarPerfil,envio:guardarEnvio})[f.dataset.f];if(!fn)return;e.preventDefault();fn(f)});
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("[data-info],[data-logout],[data-foto-del],[data-wclose],[data-next]");if(!t)return;
  if(t.dataset.info){const p=document.getElementById(t.dataset.info);if(p){p.hidden=!p.hidden;t.setAttribute("aria-expanded",String(!p.hidden))}}
  else if(t.hasAttribute("data-logout"))cerrarSesion();
  else if(t.hasAttribute("data-foto-del")){ls.del("foto");GS.paint();if(GS.route)GS.route(true);toast("Foto eliminada")}
  else if(t.hasAttribute("data-wclose")){const d=t.closest("dialog");if(d)d.close()}
  else if(t.dataset.next)GS.next=t.dataset.next;
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.matches&&t.matches("[data-foto]"))procesarFoto(t.files&&t.files[0]);
  else if(t.name==="z"&&t.form&&t.form.dataset.f==="envio"){const p=$("#tarifa");if(p)p.textContent=tarifaTxt(prof.m,t.value)}
});
GS.go=go;GS.err=err;GS.avatar=avatar;
GS.core={acc:()=>acc,setAcc:v=>{acc=v},prof:()=>prof,setProf:v=>{prof=v},env:()=>env,setEnv:v=>{env=v},persist:persistir};
})();
