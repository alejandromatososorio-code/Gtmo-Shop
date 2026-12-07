/* Gtmo Shop · iconos propios en SVG (trazo, 24×24). Sustituyen a los emojis y heredan el color del texto. */
(function(){"use strict";
const GS=window.GS;
const P={
home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.7V19a1 1 0 0 0 1 1H10v-5h4v5h3.5a1 1 0 0 0 1-1V9.7"/>',
flame:'<path d="M12 3c.6 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-1.7.7-3 1.7-4 .2 1.3.9 2 1.8 2.3C11 8.5 11.2 5.6 12 3z"/>',
bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"/>',
pin:'<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
userplus:'<circle cx="10" cy="8" r="4"/><path d="M2.5 21a7.5 7.5 0 0 1 15 0M19 8v6M16 11h6"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.8M12 17h.01"/>',
chat:'<path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.1-4.3A8.5 8.5 0 1 1 20.5 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
logout:'<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M16 8l4 4-4 4M20 12H9"/>',
download:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19h14"/>',
cart:'<path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
cartplus:'<path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M13 8.6v4M11 10.6h4"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>',
box:'<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
bag:'<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
tag:'<path d="M5 19 19 5"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
zap:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
truck:'<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
wallet:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h3"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
/* categorías */
electro:'<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="13.5" r="4.2"/><path d="M7.5 6.5h.01M10.5 6.5h.01"/>',
tec:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M10.5 18.5h3"/>',
hogar:'<path d="M5 11V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2"/><path d="M3.5 13a2 2 0 0 1 4 0v2h9v-2a2 2 0 0 1 4 0v4.5h-17z"/><path d="M6 17.5V20M18 17.5V20"/>',
ropa:'<path d="M8.5 3.5 4 6l2 4 2-1V20h8V9l2 1 2-4-4.5-2.5a3.5 3.5 0 0 1-7 0z"/>',
alim:'<path d="M3 9h18l-1.8 10a2 2 0 0 1-2 1.6H6.8a2 2 0 0 1-2-1.6z"/><path d="M8 9l3-5M16 9l-3-5M9.5 13v4M14.5 13v4"/>'
};
const KEYS=["electro","tec","hogar","ropa","alim"];
GS.ico=(n,s,w)=>{const g=P[n];if(!g)return"";s=s||24;return'<svg class="i" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+g+'</svg>'};
function key(c){
  if(c&&KEYS.indexOf(c.id)>=0)return c.id;
  const n=GS.norm(((c&&c.n)||"")+" "+((c&&c.id)||""));
  if(/electro|aparato|cocina|refriger|lavador/.test(n))return"electro";
  if(/tecnolog|celular|movil|telefon|comput|audio|televis/.test(n))return"tec";
  if(/hogar|casa|mueble|colchon|decor/.test(n))return"hogar";
  if(/ropa|moda|calzado|zapato|vestid/.test(n))return"ropa";
  if(/aliment|comida|super|bebida|mercado/.test(n))return"alim";
  return"box";
}
GS.ck=id=>{const d=GS.S&&GS.S.d,c=d&&d.cats.find(x=>x.id===id);return key(c||{id:id,n:""})};
GS.catIco=(c,s)=>GS.ico(key(c),s);
})();
