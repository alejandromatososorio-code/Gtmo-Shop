// API de la tienda: Cloudflare Pages Functions + D1. Binding: DB. Secretos: ADMIN_PASSWORD, SESSION_SECRET
const enc=new TextEncoder(),DIA=()=>new Date().toISOString().slice(0,10);
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...h}});
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function hmac(k,m){const x=await crypto.subtle.importKey("raw",enc.encode(k),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64(await crypto.subtle.sign("HMAC",x,enc.encode(m)))}
async function sesion(req,env){const m=/(?:^|; )sid=([^;]+)/.exec(req.headers.get("cookie")||"");if(!m)return false;const[e,s]=m[1].split(".");return +e>Date.now()&&s===await hmac(env.SESSION_SECRET,"s"+e)}
const sha=async m=>b64(await crypto.subtle.digest("SHA-256",enc.encode(m)));
const MUNIS=["Guantánamo","Manuel Tames","El Salvador","San Antonio","Imías","Baracoa"];
// Verifica con Supabase el token de sesión del cliente y devuelve el usuario (o null). Variables: SUPABASE_URL, SUPABASE_KEY
async function usuarioSb(req,env){
  const m=/^Bearer ([\w.-]{20,4000})$/.exec(req.headers.get("authorization")||"");
  if(!m||!env.SUPABASE_URL||!env.SUPABASE_KEY)return null;
  try{const r=await fetch(String(env.SUPABASE_URL).replace(/\/+$/,"")+"/auth/v1/user",{headers:{apikey:env.SUPABASE_KEY,authorization:"Bearer "+m[1]}});
    if(!r.ok)return null;const u=await r.json();return u&&u.id&&u.email?u:null}catch(e){return null}
}
const t=(x,n)=>String(x??"").trim().slice(0,n),num=x=>Math.max(0,Math.round(+x||0));
const lista=(x,n,m)=>(Array.isArray(x)?x:[]).map(v=>t(v,m)).filter(Boolean).slice(0,n);
export function valProd(d){d=d||{};const p={i:t(d.i,20).replace(/[^\w-]/g,""),n:t(d.n,100),c:t(d.c,30),p:dec(d.p),o:dec(d.o),pb:/^[a-z]{2,4}$/.test(t(d.pb,4))?t(d.pb,4):"",pv:(()=>{const o={};if(d.pv&&typeof d.pv==="object")for(const[k,v]of Object.entries(d.pv).slice(0,8))if(/^[a-z]{2,4}$/.test(k)&&dec(v)>0)o[k]=dec(v);return o})(),e:t(d.e,20)||"Nuevo",s:d.s?1:0,d:t(d.d,600),f:lista(d.f,10,80),g:lista(d.g,8,4).filter(k=>/^[a-z]{2,4}$/.test(k)),m:t(d.m,80).replace(/[^\w.-]/g,""),t:d.t==="g"?"g":"p",prov:t(d.prov,80),com:Math.min(100,Math.max(0,+d.com||0)),act:d.act===0||d.act===false?0:1};
p.pv=Object.fromEntries(Object.entries(p.pv).filter(([k])=>p.g.includes(k)));if(!p.g.includes(p.pb))p.pb="";
return p.i&&p.n&&p.c&&p.p>0?p:null}
export function valConf(d){d=d||{};const pagos={},cats=[];
for(const[k,v]of Object.entries(d.pagos||{}).slice(0,8))if(/^[a-z]{2,4}$/.test(k)&&t(v,30))pagos[k]=t(v,30);
for(const c of(Array.isArray(d.cats)?d.cats:[]).slice(0,12))if(/^[a-z0-9-]{2,20}$/.test(c&&c.id)&&t(c.n,30))cats.push({id:c.id,n:t(c.n,30),e:t(c.e,4)||"📦"});
const wa=String(d.wa||"").replace(/\D/g,"").slice(0,15);
const banners=(Array.isArray(d.banners)?d.banners:[]).slice(0,8).map(x=>({t:t(x&&x.t,60),s:t(x&&x.s,120),b:t(x&&x.b,24),l:/^(#\/[\w\/-]{0,60}|https:\/\/[^\s"'<>]{4,200})$/.test(String(x&&x.l||""))?String(x.l):"",c:["teal","orange","red","blue","purple","dark"].includes(x&&x.c)?x.c:"teal",m:t(x&&x.m,80).replace(/[^\w.-]/g,"").replace(/^\.+/,"")})).filter(x=>x.t);
const avisos=(Array.isArray(d.avisos)?d.avisos:[]).slice(0,10).map(v=>t(v,200)).filter(Boolean);
const fi=d.fx&&typeof d.fx==="object"?d.fx:{},fpm={};
for(const k of Object.keys(pagos)){const x=(fi.pm&&fi.pm[k])||{};fpm[k]={mon:x.mon?(x.mon==="USD"?"USD":"CUP"):(esUsd(pagos[k])?"USD":"CUP"),rec:Math.min(100,dec(x.rec))}}
const fx={usd:Math.min(1e5,dec(fi.usd)),pm:fpm};
return t(d.marca,40)&&wa&&Object.keys(pagos).length&&cats.length?{marca:t(d.marca,40),wa,envio:t(d.envio,300),pagos,cats,banners,avisos,fx}:null}
/* ===== Monedas: un precio base + tasa del dólar + recargo por método (Zelle +4 %, etc.) ===== */
const dec=x=>Math.max(0,Math.round((+x||0)*100)/100);
const rd=(x,mon)=>mon==="USD"?Math.round(x*100)/100:Math.round(x);
const esUsd=n=>/usd|d[oó]lar|zelle|paypal|usdt/i.test(String(n));
export const fxCfg=c=>{const f=(c&&c.fx)||{},pg=c&&c.pagos&&Object.keys(c.pagos).length?c.pagos:null,pm={};
for(const[k,n]of Object.entries(pg||{ce:"Efectivo CUP",ct:"Transferencia CUP",pp:"PayPal",zl:"Zelle"})){const x=f.pm&&f.pm[k];pm[k]=x?{mon:x.mon==="USD"?"USD":"CUP",rec:+x.rec||0}:{mon:esUsd(n)?"USD":"CUP",rec:0}}
return{usd:+f.usd>0?+f.usd:0,pm}};
const pbDe=(q,fx)=>{const pm=fx.pm||{};if(q.pb&&q.g.includes(q.pb))return q.pb;return q.g.find(k=>(pm[k]||{mon:"CUP"}).mon==="CUP")||""};
/* q = {p, pb, pv, g}: p es el precio escrito en la moneda del método principal pb (sin pb = producto antiguo, en CUP) */
export function precios(q,fx){const pm=fx.pm||{},tasa=fx.usd||0,legacy=!(q.pb&&q.g.includes(q.pb)),pb=pbDe(q,fx),mp=legacy?{mon:"CUP",rec:0}:(pm[pb]||{mon:"CUP",rec:0}),
nb=q.p/(1+(mp.rec||0)/100),usd=mp.mon==="USD"?nb:tasa?nb/tasa:null,cup=mp.mon==="CUP"?nb:tasa?nb*tasa:null,pr={};
for(const k of q.g){const o=+(q.pv&&q.pv[k]);if(o>0){pr[k]=o;continue}if(k===pb&&!legacy){pr[k]=q.p;continue}
const m=pm[k]||{mon:"CUP",rec:0},b=m.mon==="USD"?usd:cup;if(b==null)continue;pr[k]=rd(b*(1+(m.rec||0)/100),m.mon)}
return{pr,pb,cup:cup==null?0:cup}}
const pj=(r,fx)=>{const g=JSON.parse(r.g),q={p:r.p,pb:r.pb||"",pv:JSON.parse(r.pv||"{}"),g},{pr,pb,cup}=precios(q,fx);
return{i:r.id,n:r.n,c:r.c,p:pr[pb]!=null?pr[pb]:r.p,mn:(fx.pm[pb]||{}).mon||"CUP",...(pb?{pb}:{}),pr,cp:Math.round(cup),...(r.o?{o:r.o}:{}),e:r.e,s:r.s,d:r.d,f:JSON.parse(r.f),g,...(r.m?{m:r.m}:{}),...(r.t==="g"?{t:"g"}:{})}};
const DEF={marca:"Gtmo Shop",wa:"5356799321",envio:"Entrega a domicilio en Guantánamo (el coste depende de la zona) o recogida. Se confirma por WhatsApp.",pagos:{ce:"Efectivo CUP",ct:"Transferencia CUP",pp:"PayPal",zl:"Zelle"},cats:[{id:"electro",n:"Electrodomésticos",e:"🔌"},{id:"tec",n:"Tecnología",e:"📱"},{id:"hogar",n:"Hogar",e:"🏠"},{id:"ropa",n:"Ropa",e:"👕"},{id:"alim",n:"Alimentos",e:"🛒"}]};
// Si la base aún no tiene categorías o métodos de pago guardados, el panel usa estos por defecto (y se guardan con el primer producto)
const completa=c=>({...c,marca:c.marca||DEF.marca,wa:c.wa||DEF.wa,envio:c.envio==null?DEF.envio:c.envio,pagos:c.pagos&&Object.keys(c.pagos).length?c.pagos:DEF.pagos,cats:c.cats&&c.cats.length?c.cats:DEF.cats,fx:fxCfg(c)});
const configCompleta=c=>!!(c.marca&&c.wa&&c.pagos&&Object.keys(c.pagos).length&&c.cats&&c.cats.length);
function errProd(d,c){d=d||{};const f=[],fx=c.fx||{usd:0,pm:{}},g=lista(d.g,8,4),pb=t(d.pb,4),mon=k=>(fx.pm[k]||{}).mon||"CUP";
if(!t(d.n,100))f.push("el nombre");if(!(dec(d.p)>0))f.push("el precio");if(!(c.cats||[]).some(x=>x.id===t(d.c,30)))f.push("la categoría");
if(!g.some(k=>c.pagos&&c.pagos[k]))f.push("al menos un método de pago");else if(!g.includes(pb))f.push("el método en el que pones el precio");
if(f.length)return "Revisa: "+f.join(", ")+".";
const pvo=d.pv&&typeof d.pv==="object"?d.pv:{};
if(!fx.usd&&g.some(k=>mon(k)!==mon(pb)&&!(dec(pvo[k])>0)))return "Primero pon en Ajustes cuántos CUP vale 1 USD (Cambio de moneda), o escribe a mano el precio de cada método.";
return ""}
// Fotos subidas desde el panel: se guardan en D1 (gratis, sin tarjeta). Identificador = huella de la imagen
const IMG_DDL="CREATE TABLE IF NOT EXISTS imagenes(id TEXT PRIMARY KEY,mime TEXT NOT NULL,b TEXT NOT NULL,ts INTEGER NOT NULL)";
const tipoImg=x=>x.startsWith("\xff\xd8\xff")?"image/jpeg":x.startsWith("\x89PNG")?"image/png":(x.startsWith("RIFF")&&x.slice(8,12)==="WEBP")?"image/webp":null;
const limpiaImg=async db=>{try{await db.prepare("DELETE FROM imagenes WHERE ts<? AND id NOT IN (SELECT m FROM productos WHERE m<>'')").bind(Date.now()-36e5).run()}catch(e){}};
let _mig=false;
async function mig(db){if(_mig)return;const r=await db.prepare("PRAGMA table_info(productos)").all(),h=new Set(r.results.map(x=>x.name));
if(!h.has("pb"))try{await db.prepare("ALTER TABLE productos ADD COLUMN pb TEXT NOT NULL DEFAULT ''").run()}catch(e){}
if(!h.has("pv"))try{await db.prepare("ALTER TABLE productos ADD COLUMN pv TEXT NOT NULL DEFAULT '{}'").run()}catch(e){}_mig=true}
async function conf(db){const r=await db.prepare("SELECT k,v FROM config").all(),c={};for(const x of r.results)c[x.k]=JSON.parse(x.v);return c}
const setConf=(db,c)=>Object.entries(c).map(([k,v])=>db.prepare("INSERT INTO config(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k,JSON.stringify(v)));
const up=(db,p)=>db.prepare("INSERT INTO productos(id,n,c,p,o,e,s,d,f,g,m,t,prov,com,act,pb,pv) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET n=excluded.n,c=excluded.c,p=excluded.p,o=excluded.o,pb=excluded.pb,pv=excluded.pv,e=excluded.e,s=excluded.s,d=excluded.d,f=excluded.f,g=excluded.g,m=excluded.m,t=excluded.t,prov=excluded.prov,com=excluded.com,act=excluded.act").bind(p.i,p.n,p.c,p.p,p.o,p.e,p.s,p.d,JSON.stringify(p.f),JSON.stringify(p.g),p.m,p.t,p.prov,p.com,p.act,p.pb,JSON.stringify(p.pv));
export async function onRequest({request:req,env,params}){
const url=new URL(req.url),ruta=[].concat(params.ruta||[]).join("/"),m=req.method,db=env.DB,purge=()=>caches.default.delete(new Request(url.origin+"/api/catalogo"));
if(!db)return J({error:"Base de datos no configurada"},503);
try{
await mig(db);
if(ruta==="catalogo"&&m==="GET"){const key=new Request(url.origin+"/api/catalogo");let r=await caches.default.match(key);if(r)return r;
const c=await conf(db);if(!c.marca)return J({error:"Catálogo vacío"},503);
const p=await db.prepare("SELECT * FROM productos WHERE act=1 ORDER BY rowid").all();
const fx=fxCfg(c);r=J({marca:c.marca,wa:c.wa,pagos:c.pagos,fx,envio:c.envio,cats:c.cats,banners:c.banners||[],avisos:c.avisos||[],prods:p.results.map(x=>pj(x,fx))},200,{"cache-control":"public, max-age=60"});await caches.default.put(key,r.clone());return r}
if(ruta.startsWith("img/")&&m==="GET"){const id=ruta.slice(4);if(!/^u_[\w-]{10,32}$/.test(id))return J({error:"No encontrado"},404);
const key=new Request(url.origin+"/api/img/"+id);let r=await caches.default.match(key);if(r)return r;
let f=null;try{f=await db.prepare("SELECT mime,b FROM imagenes WHERE id=?").bind(id).first()}catch(e){}
if(!f)return J({error:"No encontrado"},404);const s=atob(f.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
r=new Response(u,{headers:{"content-type":f.mime,"cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});await caches.default.put(key,r.clone());return r}
let b={};if(m!=="GET"){const o=req.headers.get("origin");if(o&&o!==url.origin)return J({error:"Origen no permitido"},403);
if(m!=="DELETE"){if(!(req.headers.get("content-type")||"").includes("json"))return J({error:"Tipo no soportado"},415);b=await req.json().catch(()=>null);if(!b)return J({error:"JSON no válido"},400)}}
if(ruta==="evento"&&m==="POST"){const tp=b.t==="v"||b.t==="w"?b.t:null,id=/^[\w-]{1,20}$/.test(b.id||"")?b.id:null;if(!tp||!id)return J({error:"Datos no válidos"},400);
await db.prepare("INSERT INTO eventos(dia,tipo,pid,n) VALUES(?,?,?,1) ON CONFLICT(dia,tipo,pid) DO UPDATE SET n=n+1").bind(DIA(),tp,id).run();return J({ok:true})}
if(ruta==="perfil"&&m==="GET"){const u=await usuarioSb(req,env);if(!u)return J({error:"No autorizado"},401);
const r=await db.prepare("SELECT nombre,tel,muni,zona,dir,ref,mk FROM leads WHERE email=?").bind(String(u.email).toLowerCase()).first();
return J({ok:true,existe:!!r,n:r?r.nombre:"",t:r?r.tel:"",m:r?r.muni:"",z:r?r.zona:"",dir:r?r.dir:"",ref:r?r.ref:"",mk:r?r.mk:0})}
if(ruta==="cuenta"&&m==="POST"){const ip="c:"+(req.headers.get("cf-connecting-ip")||"x"),now=Date.now(),r=await db.prepare("SELECT n,ts FROM intentos WHERE ip=?").bind(ip).first(),vig=r&&now-r.ts<36e5;
if(vig&&r.n>=40)return J({error:"Demasiados intentos. Prueba más tarde."},429);
if(b.web)return J({ok:true});
const u=await usuarioSb(req,env);
if(!u&&env.SUPABASE_URL)return J({error:"Inicia sesión para continuar"},401);
const em=u?String(u.email).toLowerCase():t(b.e,120).toLowerCase(),tk=/^[a-f0-9]{32}$/.test(b.tk||"")?b.tk:null,tel=String(b.t||"").replace(/\D/g,"").slice(0,15),mu=MUNIS.includes(b.m)?b.m:"",zo=t(b.z,60),di=t(b.dir,160),rf=t(b.ref,120);
let nom=t(b.n,80).replace(/\s+/g," ");
if(!u&&(!/^[a-z0-9._%+-]{3,64}@gmail\.com$/.test(em)||nom.split(" ").length<2||nom.length<5||!tk))return J({error:"Datos no válidos"},400);
const h=await sha(u?"sb:"+u.id:tk),ex=await db.prepare("SELECT tkh,nombre,tel,muni,zona,mk,dir,ref FROM leads WHERE email=?").bind(em).first();
if(u&&nom.length<2)nom=ex?ex.nombre:t((u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name))||em.split("@")[0],80);
const mk=b.mk===undefined?(ex?ex.mk:0):(b.mk?1:0),k=(n,o)=>n||(ex?ex[o]:""),tl=tel.length>=8?tel:"",
st=[db.prepare("INSERT INTO intentos(ip,n,ts) VALUES(?,?,?) ON CONFLICT(ip) DO UPDATE SET n=excluded.n,ts=excluded.ts").bind(ip,vig?r.n+1:1,vig?r.ts:now)];
if(!ex)st.push(db.prepare("INSERT INTO leads(email,nombre,tel,muni,zona,mk,tkh,ts,upd,dir,ref) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(em,nom,tl,mu,zo,mk,h,now,now,di,rf));
else if(u||ex.tkh===h)st.push(db.prepare("UPDATE leads SET nombre=?,tel=?,muni=?,zona=?,mk=?,tkh=?,upd=?,dir=?,ref=? WHERE email=?").bind(nom,k(tl,"tel"),k(mu,"muni"),k(zo,"zona"),mk,h,now,k(di,"dir"),k(rf,"ref"),em));
await db.batch(st);return J({ok:true})}
if(ruta==="pedido"&&m==="POST"){const ip="p:"+(req.headers.get("cf-connecting-ip")||"x"),now=Date.now(),r=await db.prepare("SELECT n,ts FROM intentos WHERE ip=?").bind(ip).first(),vig=r&&now-r.ts<36e5;
if(vig&&r.n>=20)return J({error:"Demasiados pedidos"},429);
const ref=/^[A-Z0-9]{4,8}$/.test(b.ref||"")?b.ref:null,it=(Array.isArray(b.items)?b.items:[]).slice(0,20).map(x=>({i:t(x&&x.i,20),q:Math.min(20,num(x&&x.q))})).filter(x=>x.i&&x.q>0);
if(!ref||!it.length)return J({error:"Datos no válidos"},400);
const[ps,pv]=await Promise.all([db.prepare("SELECT id,n,p,pb,pv,g,com,prov FROM productos WHERE act=1 AND s=1 AND id IN ("+it.map(()=>"?").join(",")+")").bind(...it.map(x=>x.i)).all(),db.prepare("SELECT n,com FROM proveedores").all()]);
const fxp=fxCfg(await conf(db)),pgk=t(b.pg,4);
const cd=Object.fromEntries(pv.results.map(x=>[x.n,x.com])),lin=[];
for(const x of it){const p=ps.results.find(y=>y.id===x.i);if(p){const pr=precios({p:p.p,pb:p.pb||"",pv:JSON.parse(p.pv||"{}"),g:JSON.parse(p.g||"[]")},fxp);lin.push({i:p.id,n:p.n,q:x.q,p:Math.round(pr.cup),pm:pr.pr[pgk]!=null?pr.pr[pgk]:null,prov:p.prov,com:p.com>0?p.com:(cd[p.prov]||0)})}}
if(!lin.length)return J({error:"Productos no disponibles"},400);
const dt=b.d&&typeof b.d==="object"?b.d:{},det=JSON.stringify({t:t(dt.t,20),m:MUNIS.includes(dt.m)?dt.m:"",z:t(dt.z,60),dir:t(dt.dir,160),ref:t(dt.ref,120),tipo:dt.tipo==="recogida"?"recogida":"domicilio",hora:t(dt.hora,8),dom:t(dt.dom,40)});
const mpg=(fxp.pm[pgk]||{}).mon||"CUP",tm=lin.every(l=>l.pm!=null)?rd(lin.reduce((a,l)=>a+l.pm*l.q,0),mpg):0,det2=JSON.stringify({...JSON.parse(det),pg:pgk,tm,mon:mpg});
const total=lin.reduce((a,l)=>a+l.p*l.q,0),com=lin.reduce((a,l)=>a+Math.round(l.p*l.q*l.com/100),0);
await db.batch([db.prepare("INSERT OR IGNORE INTO pedidos(ref,ts,cli,zona,pago,lin,total,com,det) VALUES(?,?,?,?,?,?,?,?,?)").bind(ref,now,t(b.n,80),t(b.z,120),pgk,JSON.stringify(lin),total,com,det2),
db.prepare("INSERT INTO intentos(ip,n,ts) VALUES(?,?,?) ON CONFLICT(ip) DO UPDATE SET n=excluded.n,ts=excluded.ts").bind(ip,vig?r.n+1:1,vig?r.ts:now)]);return J({ok:true})}
if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||env.SESSION_SECRET.length<16)return J({error:"Faltan los secretos del servidor"},500);
if(ruta==="login"&&m==="POST"){const ip=req.headers.get("cf-connecting-ip")||"x",now=Date.now(),r=await db.prepare("SELECT n,ts FROM intentos WHERE ip=?").bind(ip).first();
if(r&&r.n>=5&&now-r.ts<9e5)return J({error:"Demasiados intentos. Espera 15 minutos."},429);
if(await hmac(env.SESSION_SECRET,"p"+t(b.clave,200))!==await hmac(env.SESSION_SECRET,"p"+env.ADMIN_PASSWORD)){const n=r&&now-r.ts<9e5?r.n+1:1;
await db.prepare("INSERT INTO intentos(ip,n,ts) VALUES(?,?,?) ON CONFLICT(ip) DO UPDATE SET n=excluded.n,ts=excluded.ts").bind(ip,n,now).run();return J({error:"Clave incorrecta"},401)}
await db.prepare("DELETE FROM intentos WHERE ip=?").bind(ip).run();const e=now+432e5;
return J({ok:true},200,{"set-cookie":"sid="+e+"."+await hmac(env.SESSION_SECRET,"s"+e)+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200"})}
if(ruta==="logout"&&m==="POST")return J({ok:true},200,{"set-cookie":"sid=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"});
if(!ruta.startsWith("admin/"))return J({error:"No encontrado"},404);
if(!await sesion(req,env))return J({error:"No autorizado"},401);
if(ruta==="admin/datos"&&m==="GET"){const d7=new Date(Date.now()-6*864e5).toISOString().slice(0,10);
const[c,p,ev,top,hoy]=await Promise.all([conf(db),db.prepare("SELECT * FROM productos ORDER BY rowid").all(),db.prepare("SELECT tipo,SUM(n) n FROM eventos WHERE dia>=? GROUP BY tipo").bind(d7).all(),
db.prepare("SELECT pid,SUM(n) n FROM eventos WHERE tipo='v' AND dia>=? GROUP BY pid ORDER BY n DESC LIMIT 5").bind(d7).all(),db.prepare("SELECT COALESCE(SUM(n),0) n FROM eventos WHERE tipo='w' AND dia=?").bind(DIA()).first()]);
const[pd,ld,pr]=await Promise.all([db.prepare("SELECT id,ref,ts,est,cli,zona,pago,lin,total,com,cob,nota,det FROM pedidos ORDER BY id DESC LIMIT 300").all(),db.prepare("SELECT email,nombre,tel,muni,zona,mk,ts FROM leads ORDER BY ts DESC LIMIT 3000").all(),db.prepare("SELECT n,tel,nota,com FROM proveedores ORDER BY n").all()]);
return J({ped:pd.results.map(o=>({...o,lin:JSON.parse(o.lin),det:JSON.parse(o.det||"{}")})),leads:ld.results,provs:pr.results,config:completa(c),prods:p.results.map(r=>({...pj(r,completa(c).fx),prov:r.prov,com:r.com,act:r.act,bp:r.p,pvr:JSON.parse(r.pv||"{}")})),ev:ev.results,top:top.results,hoy:hoy.n})}
if(ruta.startsWith("admin/cliente/")&&m==="DELETE"){await db.prepare("DELETE FROM leads WHERE email=?").bind(decodeURIComponent(ruta.slice(14)).toLowerCase()).run();return J({ok:true})}
if(ruta==="admin/producto"&&m==="POST"){const c0=await conf(db),c=completa(c0),er=errProd(b,c);if(er)return J({error:er},400);const p=valProd(b);if(!p)return J({error:"Revisa nombre, categoría y precio"},400);
const st=[up(db,p)];if(!configCompleta(c0)||!c0.fx)st.unshift(...setConf(db,{marca:c.marca,wa:c.wa,envio:c.envio,pagos:c.pagos,cats:c.cats,fx:c.fx,banners:c0.banners||[],avisos:c0.avisos||[]}));
await db.batch(st);await limpiaImg(db);await purge();return J({ok:true,id:p.i})}
if(ruta==="admin/estado"&&m==="POST"){const i=t(b.i,20).replace(/[^\w-]/g,""),a=[],v=[];if(!i)return J({error:"Datos no válidos"},400);
if(b.s!==undefined){a.push("s=?");v.push(b.s?1:0)}if(b.act!==undefined){a.push("act=?");v.push(b.act?1:0)}if(!a.length)return J({error:"Datos no válidos"},400);
await db.prepare("UPDATE productos SET "+a.join(",")+" WHERE id=?").bind(...v,i).run();await purge();return J({ok:true})}
if(ruta==="admin/imagen"&&m==="POST"){const s=String(b.data||"").replace(/^data:[^,]*,/,"");if(!/^[A-Za-z0-9+/]+=*$/.test(s)||s.length>480000)return J({error:"La foto es demasiado grande o no es válida"},400);
let x;try{x=atob(s)}catch(e){return J({error:"Foto no válida"},400)}const mime=tipoImg(x);if(!mime)return J({error:"Usa una foto JPG, PNG o WebP"},400);
const id="u_"+(await sha(s)).slice(0,16);await db.prepare(IMG_DDL).run();
await db.prepare("INSERT INTO imagenes(id,mime,b,ts) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET ts=excluded.ts").bind(id,mime,s,Date.now()).run();return J({ok:true,id})}
if(ruta.startsWith("admin/producto/")&&m==="DELETE"){await db.prepare("DELETE FROM productos WHERE id=?").bind(ruta.slice(15)).run();await limpiaImg(db);await purge();return J({ok:true})}
if(ruta==="admin/config"&&m==="POST"){const c=valConf(b);if(!c)return J({error:"Revisa marca, WhatsApp, pagos y categorías"},400);await db.batch(setConf(db,c));await purge();return J({ok:true})}
if(ruta==="admin/pedido"&&m==="POST"){const id=num(b.id),est=["nuevo","confirmado","entregado","cancelado"].includes(b.est)?b.est:null;if(!id||!est)return J({error:"Datos no válidos"},400);
await db.prepare("UPDATE pedidos SET est=?,cob=?,nota=? WHERE id=?").bind(est,b.cob?1:0,t(b.nota,300),id).run();return J({ok:true})}
if(ruta==="admin/proveedor"&&m==="POST"){const n=t(b.n,80);if(!n)return J({error:"Falta el nombre"},400);
await db.prepare("INSERT INTO proveedores(n,tel,nota,com) VALUES(?,?,?,?) ON CONFLICT(n) DO UPDATE SET tel=excluded.tel,nota=excluded.nota,com=excluded.com").bind(n,t(b.tel,40),t(b.nota,300),Math.min(100,Math.max(0,+b.com||0))).run();return J({ok:true})}
if(ruta==="admin/importar"&&m==="POST"){const n=await db.prepare("SELECT COUNT(*) n FROM productos").first();if(n.n>0)return J({error:"Ya hay productos; no se importa encima"},409);
const d=await(await env.ASSETS.fetch(new Request(url.origin+"/data/catalogo.json"))).json(),c=valConf(d);if(!c)return J({error:"Catálogo de ejemplo no válido"},500);
await db.batch([...setConf(db,c),...d.prods.map(valProd).filter(Boolean).map(p=>up(db,p))]);await purge();return J({ok:true})}
return J({error:"No encontrado"},404)}catch(e){const x=String(e&&e.message||"");console.error(x);if(/no such (table|column)/i.test(x))return J({error:"Falta actualizar la base de datos: ejecuta db/fase4.sql y db/fase5.sql en D1."},500);return J({error:"Error del servidor"},500)}}
