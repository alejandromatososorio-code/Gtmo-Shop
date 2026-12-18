/* Gtmo Shop · utilidades compartidas (se carga primero) */
(function(){"use strict";
const GS=window.GS={};
GS.$=(s,c)=>(c||document).querySelector(s);
GS.$$=(s,c)=>[...(c||document).querySelectorAll(s)];
GS.esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
GS.norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
GS.nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".");
GS.fmt=n=>GS.nf(n)+" CUP";
/* Monedas: CUP sin decimales, USD con hasta 2 decimales (350 USD · 20,8 USD) */
GS.nu=n=>{const r=Math.round((+n||0)*100)/100,i=Math.trunc(r),f=Math.round((r-i)*100);return String(i).replace(/\B(?=(\d{3})+(?!\d))/g,".")+(f?","+String(f).padStart(2,"0").replace(/0$/,""):"")};
GS.mon=(n,m)=>m==="USD"?GS.nu(n)+" USD":GS.nf(n)+" CUP";
GS.fxd=()=>(GS.S.d&&GS.S.d.fx)||{usd:0,pm:{}};
GS.mm=k=>(GS.fxd().pm[k]||{}).mon||"CUP";
GS.pp=(p,k)=>!p.pr?p.p:(p.pr[k]!=null?p.pr[k]:null);
GS.main=p=>GS.mon(p.p,p.mn);
GS.pagoName=k=>(GS.S.d&&GS.S.d.pagos[k])||k;
/* Métodos que sirven para todo el carrito, y el que está elegido ahora */
GS.pagosOk=its=>Object.keys(GS.S.d.pagos).filter(k=>its.every(p=>p.g.includes(k)&&GS.pp(p,k)!=null));
GS.pagoDe=its=>{const ok=GS.pagosOk(its);if(!ok.length)return null;if(ok.includes(GS.S.pago))return GS.S.pago;return its[0]&&ok.includes(its[0].pb)?its[0].pb:ok[0]};
GS.hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return (h>>>0).toString(36)};
GS.ls={
  get(k,f){try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
let tt;
GS.toast=t=>{const e=GS.$("#toast");if(!e)return;e.textContent=t;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),2600)};
GS.ping=(t,id)=>{try{navigator.sendBeacon("/api/evento",new Blob([JSON.stringify({t,id})],{type:"application/json"}))}catch(e){}};
/* Estado compartido de la tienda */
GS.S={d:null,cart:GS.ls.get("cart",{}),fav:GS.ls.get("fav",[]),q:"",cat:"",sort:"rel",off:false,pago:GS.ls.get("pago",""),ck:null};
GS.waLink=txt=>"https://wa.me/"+String((GS.S.d&&GS.S.d.wa)||"").replace(/\D/g,"")+(txt?"?text="+encodeURIComponent(txt):"");
})();
