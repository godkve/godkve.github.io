const normalizar=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
export function relacionados(producto,productos,reglas){
  if(!producto||!reglas)return [];
  const texto=p=>normalizar(p.nombre+' '+p.categoria);
  const familiaTexto=p=>reglas.modo==='fixes'?normalizar(p.nombre):texto(p);
  const familias=p=>reglas.familias.filter(f=>new RegExp(f.patron,'i').test(familiaTexto(p))&&(!f.excluir||!new RegExp(f.excluir,'i').test(familiaTexto(p)))).map(f=>f.id);
  const origen=familias(producto),destinos=new Set(origen.flatMap(id=>reglas.familias.find(f=>f.id===id).complementos));
  const sistemas=p=>reglas.modo==='fixes'?p.modelos||[]:reglas.sistemas.filter(s=>new RegExp(s.patron,'i').test(normalizar(p.plataforma+' '+p.nombre))).map(s=>s.id);
  const compatibles=p=>sistemas(producto).some(s=>sistemas(p).includes(s));
  const elegibles=productos.filter(p=>p.id!==producto.id&&p.stock==='disponible');
  const principales=elegibles.filter(p=>compatibles(p)&&familias(p).some(f=>destinos.has(f)));
  const relleno=reglas.relleno?elegibles.filter(p=>new RegExp(reglas.relleno,'i').test(texto(p))):[];
  return [...new Map([...principales,...relleno].map(p=>[p.id,p])).values()].slice(0,8);
}
// Recomendaciones del carrito (07/12): lo que va con lo que ya está en el pedido, sin repetir lo que ya está.
// Se turnan los artículos, empezando por el último agregado, para que no salga todo de uno solo.
export function relacionadosDelCarrito(items,productos,reglas,max=4){
  if(!Array.isArray(items)||!items.length||!reglas)return [];
  const enCarrito=new Set(items.map(i=>i.id));
  const listas=[...items].reverse().map(i=>relacionados(productos.find(p=>p.id===i.id),productos,reglas).filter(p=>!enCarrito.has(p.id)));
  const elegidos=new Map();
  for(let k=0;elegidos.size<max&&listas.some(l=>k<l.length);k++)for(const l of listas){if(elegidos.size>=max)break;if(l[k]&&!elegidos.has(l[k].id))elegidos.set(l[k].id,l[k]);}
  return [...elegidos.values()];
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fotoSegura=r=>r.fotos?.[0]&&/^assets\/[\w./-]+\.webp$/.test(r.fotos[0].src)&&!r.fotos[0].src.includes('..');
const precio=r=>r.precio===null?'Consultar':new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(r.precio);
export function htmlRelacionados(p,productos,reglas){
  const lista=relacionados(p,productos,reglas);if(!lista.length)return '';
  return `<section class="related-section"><h3>Esto te puede servir</h3><p>Confirmá modelo y revisión antes de elegir.</p><div class="related-row">${lista.map(r=>`<button class="related-card" type="button" data-related="${esc(r.id)}">${fotoSegura(r)?`<img src="${esc(r.fotos[0].src)}" alt="" loading="lazy" width="120" height="100">`:'<span class="related-placeholder">Foto pendiente</span>'}<strong>${esc(r.nombre)}</strong><span>${esc(r.id)}</span><span>${precio(r)}</span></button>`).join('')}</div></section>`;
}
export function htmlCarritoRelacionados(items,productos,reglas){
  const lista=relacionadosDelCarrito(items,productos,reglas);if(!lista.length)return '';
  return `<section class="cart-related" aria-labelledby="cart-related-title"><h3 id="cart-related-title">Para sumar al pedido</h3><p>Van con lo que elegiste. Confirmá modelo y revisión.</p><ul>${lista.map(r=>`<li>${fotoSegura(r)?`<img src="${esc(r.fotos[0].src)}" alt="" loading="lazy" width="56" height="56">`:'<span class="cart-related-sin-foto" aria-hidden="true"></span>'}<div><button class="cart-related-name" type="button" data-related="${esc(r.id)}">${esc(r.nombre)}</button><span>${esc(r.id)} · ${precio(r)}</span></div><button class="cart-related-add" type="button" data-sumar="${esc(r.id)}" aria-label="Agregar ${esc(r.nombre)} al pedido">+ Agregar</button></li>`).join('')}</ul></section>`;
}
// Ya no abre una ventana al agregar (pedido de Kv, 07/12: «es invasivo»). Solo atiende los clics:
// una recomendación abre su ficha encima del carrito; «+ Agregar» la suma sin salir del carrito.
export function iniciarRelacionados({abrirFicha,agregar}){
  document.addEventListener('click',e=>{
    const sumar=e.target.closest('[data-sumar]');
    if(sumar){const botones=[...document.querySelectorAll('[data-sumar]')],i=botones.indexOf(sumar);agregar(sumar.dataset.sumar);const quedan=document.querySelectorAll('[data-sumar]');(quedan[Math.min(i,quedan.length-1)]||document.querySelector('#carrito button'))?.focus({preventScroll:true});return;}
    const b=e.target.closest('[data-related]');if(!b)return;
    document.querySelectorAll('dialog[open]:not(#carrito)').forEach(d=>d.close());abrirFicha(b.dataset.related);
  });
}
