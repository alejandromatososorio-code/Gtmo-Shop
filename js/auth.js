/* Gtmo Shop · inicio de sesión: correo + contraseña y Google (Supabase Auth)
   La librería oficial se carga solo cuando hace falta (js/vendor/supabase.js). */
(function(){"use strict";
const {$,$$,esc,ls,toast}=GS,CFG=window.GS_CFG||{},C=GS.core,KEY="gs-auth";
const enabled=!!(CFG.supabaseUrl&&CFG.supabaseKey);
let sb=null,loading=null,pulling=false,volviendo=/[?&]code=/.test(location.search);
setTimeout(()=>{volviendo=false},8000);
const stored=()=>{try{return !!localStorage.getItem(KEY)}catch(e){return false}};
const base=()=>location.origin+location.pathname;
const nav=h=>{if(location.hash===h){if(GS.route)GS.route()}else location.hash=h};

/* ===== Carga de la librería y eventos de sesión ===== */
function load(){
  if(!enabled)return Promise.reject(new Error("off"));
  if(sb)return Promise.resolve(sb);
  if(loading)return loading;
  loading=new Promise((ok,ko)=>{
    const s=document.createElement("script");s.src="js/vendor/supabase.js";
    s.onload=()=>{try{
      sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{flowType:"pkce",detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:KEY}});
      sb.auth.onAuthStateChange((ev,ses)=>{setTimeout(()=>alCambiar(ev,ses),0)});
      ok(sb)}catch(e){loading=null;ko(e)}};
    s.onerror=()=>{loading=null;ko(new Error("carga"))};
    document.head.appendChild(s)});
  return loading;
}
async function token(){
  if(!enabled)return null;
  if(!sb&&!stored())return null;
  try{const s=await load(),r=await s.auth.getSession();return r.data&&r.data.session?r.data.session.access_token:null}catch(e){return null}
}
function alCambiar(ev,ses){
  volviendo=false;
  if(ev==="PASSWORD_RECOVERY"){GS.am="newpass";nav("#/cuenta");return}
  if(ses&&ses.user)return entrar(ses.user,ev);
  if(ev==="SIGNED_OUT"||ev==="INITIAL_SESSION"){const a=C.acc();if(a&&a.sb){C.setAcc(null);C.persist();GS.paint();if(GS.route)GS.route(true)}}
}
function entrar(u,ev){
  const md=u.user_metadata||{};let a=C.acc();const nuevo=!a||!a.sb||a.uid!==u.id;
  if(nuevo){
    const n=GS.clean(md.full_name||md.name||""),pref=ls.get("mkpref",1);
    a={n:GS.okNombre(n)?n:(a&&a.n&&!a.sb?a.n:n),e:String(u.email||"").toLowerCase(),mk:(md.mk===0||md.mk===1)?md.mk:(pref?1:0),sb:1,uid:u.id,pv:(u.app_metadata&&u.app_metadata.provider)||"email",ts:Date.now(),sync:0};
    C.setAcc(a);C.persist();
  }
  if(!nuevo&&a.sync)return;
  if(pulling)return;pulling=true;
  traer().then(()=>GS.sync()).then(()=>{
    pulling=false;GS.paint();
    if(!nuevo){if(GS.route)GS.route(true);return}
    if(/^#\/(envio|carrito)/.test(location.hash)){if(GS.route)GS.route(true);return}
    const st=GS.estado();
    toast(st.listo?"Sesión iniciada":"¡Listo! Completa tu perfil para poder pedir");
    const nx=st.listo?(GS.next||"#/"):"#/cuenta";GS.next="";nav(nx);
  }).catch(()=>{pulling=false});
}
/* En un dispositivo nuevo, recupera lo guardado en el servidor */
async function traer(){
  const t=await token();if(!t)return;
  try{
    const r=await fetch("/api/perfil",{headers:{authorization:"Bearer "+t}});if(!r.ok)return;
    const d=await r.json();if(!d||!d.ok||!d.existe)return;
    const a=C.acc(),p=C.prof(),e=C.env();
    if(d.n&&!GS.okNombre(a.n))a.n=d.n;
    if(!p.t&&d.t)p.t=String(d.t);if(!p.m&&d.m)p.m=String(d.m);
    if(!e.z&&d.z)e.z=String(d.z);if(!e.dir&&d.dir)e.dir=String(d.dir);if(!e.ref&&d.ref)e.ref=String(d.ref);
    if(d.mk===0||d.mk===1)a.mk=d.mk;
    C.setAcc(a);C.setProf(p);C.setEnv(e);C.persist();
  }catch(x){}
}

/* ===== Mensajes de error en español ===== */
function msgErr(er){
  const m=String(er&&er.message||"").toLowerCase(),c=String(er&&er.code||"");
  if(c==="invalid_credentials"||m.includes("invalid login"))return "Correo o contraseña incorrectos.";
  if(c==="email_not_confirmed"||m.includes("not confirmed"))return "Primero confirma tu correo: abre el enlace que te enviamos.";
  if(c==="user_already_exists"||m.includes("already registered"))return "Ese correo ya tiene cuenta. Inicia sesión.";
  if(c==="weak_password"||m.includes("password should"))return "La contraseña es muy débil. Usa al menos 8 caracteres.";
  if(c==="over_email_send_rate_limit"||c==="over_request_rate_limit"||m.includes("rate limit"))return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
  if(m.includes("fetch")||m.includes("network")||m.includes("carga")||(er&&er.name==="AuthRetryableFetchError"))return "Sin conexión. Revisa tu internet e inténtalo de nuevo.";
  return "No pudimos completar la acción. Inténtalo de nuevo.";
}
const busy=(f,on)=>{$$("button",f).forEach(b=>{b.disabled=on})};
const mkOf=n=>{const b=n&&n.closest(".authbox,.dlgin"),c=b&&b.querySelector("[data-mkp]");return c?(c.checked?1:0):1};

/* ===== Acciones ===== */
async function google(btn){
  ls.set("mkpref",mkOf(btn));btn.disabled=true;
  try{const s=await load(),r=await s.auth.signInWithOAuth({provider:"google",options:{redirectTo:base()}});if(r.error)throw r.error}
  catch(e){btn.disabled=false;toast("No pudimos conectar con Google. Inténtalo otra vez o usa tu correo.")}
}
async function registrar(f){
  const x=new FormData(f);if(x.get("web"))return;
  const n=GS.clean(x.get("n")),e=GS.clean(x.get("e")).toLowerCase(),p=String(x.get("p")||"");
  if(!GS.okNombre(n))return GS.err(f,"Escribe tu nombre completo (nombre y apellidos).","n");
  if(!GS.okGmail(e))return GS.err(f,"Escribe un correo Gmail válido, por ejemplo tunombre@gmail.com. Si no tienes Gmail, usa «Continuar con Google».","e");
  if(p.length<8)return GS.err(f,"La contraseña debe tener al menos 8 caracteres.","p");
  const mk=mkOf(f);ls.set("mkpref",mk);busy(f,true);
  try{
    const s=await load(),r=await s.auth.signUp({email:e,password:p,options:{data:{full_name:n,mk},emailRedirectTo:base()}});
    if(r.error)throw r.error;
    if(r.data&&r.data.user&&r.data.user.identities&&r.data.user.identities.length===0){busy(f,false);return GS.err(f,"Ese correo ya tiene cuenta. Toca «Iniciar sesión».")}
    if(!r.data.session){GS.am="check";GS.checkMail=e;if(GS.route)GS.route(true)}
  }catch(er){busy(f,false);GS.err(f,msgErr(er))}
}
async function iniciar(f){
  const x=new FormData(f),e=GS.clean(x.get("e")).toLowerCase(),p=String(x.get("p")||"");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return GS.err(f,"Escribe tu correo.","e");
  if(!p)return GS.err(f,"Escribe tu contraseña.","p");
  busy(f,true);
  try{const s=await load(),r=await s.auth.signInWithPassword({email:e,password:p});if(r.error)throw r.error;busy(f,false)}
  catch(er){busy(f,false);GS.err(f,msgErr(er))}
}
async function olvide(f){
  const e=GS.clean(new FormData(f).get("e")).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return GS.err(f,"Escribe el correo de tu cuenta.","e");
  busy(f,true);
  try{const s=await load(),r=await s.auth.resetPasswordForEmail(e,{redirectTo:base()});if(r.error)throw r.error;
    GS.am="check";GS.checkMail=e;GS.checkReset=1;if(GS.route)GS.route(true)}
  catch(er){busy(f,false);GS.err(f,msgErr(er))}
}
async function nueva(f){
  const p=String(new FormData(f).get("p")||"");
  if(p.length<8)return GS.err(f,"La contraseña debe tener al menos 8 caracteres.","p");
  busy(f,true);
  try{const s=await load(),r=await s.auth.updateUser({password:p});if(r.error)throw r.error;GS.am="login";toast("Contraseña actualizada");nav("#/cuenta")}
  catch(er){busy(f,false);GS.err(f,msgErr(er))}
}
async function salirYa(){const s=sb||(stored()?await load().catch(()=>null):null);if(s)await s.auth.signOut({scope:"local"})}

/* ===== Pantallas ===== */
const gIcon='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.3-4 6.8-9.9 6.8-16.9z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.3-4.6 2.1-8.8 2.1-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const mkBox='<label class="chk mk"><input type="checkbox" data-mkp checked> Quiero recibir ofertas y novedades por correo (opcional)</label>';
const gBtn='<button type="button" class="btn gbtn" data-google>'+gIcon+' Continuar con Google</button>';
const eye=(n,ac,ph)=>`<div class="fld"><label for="pw">Contraseña</label><span class="pw"><input id="pw" name="p" type="password" required minlength="8" maxlength="72" autocomplete="${ac}" placeholder="${ph}"><button type="button" class="eye" data-eye aria-pressed="false" aria-label="Mostrar contraseña">Ver</button></span></div>`;
const trap='<input class="trap" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">';
GS.welcomeAuth=()=>`<div class="authbox">${gBtn}<p class="or"><span>o</span></p><div class="wbtns"><button type="button" class="btn" data-wgo="reg">Crear cuenta con mi correo</button><button type="button" class="btn ghost" data-wgo="login">Ya tengo cuenta · Iniciar sesión</button></div>${mkBox}</div>`;
GS.authV=()=>{
  const m=GS.am||"reg";
  if(m==="check")return `<section class="box"><h1>${GS.checkReset?"Revisa tu correo":"Un último paso"}</h1><p>${GS.checkReset?"Si ese correo tiene cuenta, te enviamos un enlace para crear una contraseña nueva a ":"Te enviamos un enlace de confirmación a "}<b>${esc(GS.checkMail||"")}</b>.</p><p class="note">${GS.checkReset?"Ábrelo en este mismo navegador. Si no llega, mira en Spam.":"Ábrelo y luego vuelve aquí a iniciar sesión. Si no llega, mira en Spam."}</p><button class="btn" data-am="login">Iniciar sesión</button></section>`;
  if(m==="newpass")return `<h1 class="sec">Crea tu contraseña nueva</h1><form class="box" data-f="anew" novalidate>${eye("p","new-password","Mínimo 8 caracteres")}<p class="err" role="alert"></p><button class="btn" type="submit">Guardar contraseña</button></form>`;
  const tabs=`<div class="seg" role="group" aria-label="Elige una opción"><button type="button" data-am="reg" aria-pressed="${m==="reg"}">Crear cuenta</button><button type="button" data-am="login" aria-pressed="${m!=="reg"}">Iniciar sesión</button></div>`;
  let fm="";
  if(m==="reg")fm=`<form class="fm" data-f="areg" novalidate><label>Nombre completo<input name="n" autocomplete="name" maxlength="80" required placeholder="Nombre y apellidos"></label><label>Correo Gmail<input name="e" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="tunombre@gmail.com"></label>${eye("p","new-password","Mínimo 8 caracteres")}${trap}<p class="err" role="alert"></p><button class="btn" type="submit">Crear mi cuenta</button></form>`;
  else if(m==="login")fm=`<form class="fm" data-f="alog" novalidate><label>Correo<input name="e" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="tucorreo@gmail.com"></label>${eye("p","current-password","Tu contraseña")}<p class="err" role="alert"></p><button class="btn" type="submit">Entrar</button><button type="button" class="lk lkb" data-am="forgot">¿Olvidaste tu contraseña?</button></form>`;
  else fm=`<form class="fm" data-f="afor" novalidate><p class="note">Escribe tu correo y te enviamos un enlace para crear una contraseña nueva.</p><label>Correo<input name="e" type="email" inputmode="email" autocomplete="email" maxlength="120" required></label><p class="err" role="alert"></p><button class="btn" type="submit">Enviar enlace</button><button type="button" class="lk lkb" data-am="login">Volver</button></form>`;
  return `<h1 class="sec">${m==="reg"?"Crea tu cuenta":m==="login"?"Inicia sesión":"Recupera tu cuenta"}</h1><div class="box authbox">${m==="forgot"?"":mkBox+gBtn+'<p class="or"><span>o con tu correo</span></p>'+tabs}${fm}<p class="note">Guardamos tu nombre y tu correo para gestionar tu cuenta. Para darte de baja o borrar tus datos, escríbenos por WhatsApp.</p></div>`;
};

/* ===== Eventos ===== */
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("[data-google],[data-am],[data-eye],[data-wgo]");if(!t)return;
  if(t.hasAttribute("data-google"))google(t);
  else if(t.dataset.am){GS.am=t.dataset.am;GS.checkReset=0;if(GS.route)GS.route(true)}
  else if(t.hasAttribute("data-eye")){const i=t.parentElement.querySelector("input"),v=i.type==="password";i.type=v?"text":"password";t.textContent=v?"Ocultar":"Ver";t.setAttribute("aria-pressed",String(v));t.setAttribute("aria-label",v?"Ocultar contraseña":"Mostrar contraseña")}
  else if(t.dataset.wgo){const d=t.closest("dialog");ls.set("mkpref",mkOf(t));GS.am=t.dataset.wgo;if(d)d.close();nav("#/cuenta")}
});
document.addEventListener("submit",e=>{
  const f=e.target,k=f&&f.dataset&&f.dataset.f,fn=({areg:registrar,alog:iniciar,afor:olvide,anew:nueva})[k];
  if(!fn)return;e.preventDefault();fn(f);
});

/* ===== API pública ===== */
GS.auth={enabled,token,signOut:salirYa,volviendo:()=>volviendo,
  init(){
    if(!enabled)return;
    const q=location.search+location.hash;
    if(/error_description=/.test(q)){toast("No pudimos completar el inicio de sesión. Inténtalo otra vez.");try{history.replaceState(null,"",base()+"#/cuenta")}catch(x){}}
    else if(stored()||/[?&]code=/.test(location.search))load().catch(()=>{});
  }};
})();
