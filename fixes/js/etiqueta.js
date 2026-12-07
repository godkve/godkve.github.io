// Etiqueta de taller (07/12): el sello de Fixes en cada tarjeta. Código SF grande, nombre, y consola, tipo y modelo,
// en fondo claro como las etiquetas de la cajonera del local. Las barras son de adorno: no se escanean.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const tipoCorto = categoria => String(categoria || '').split(/\s+y\s+/)[0].split(' ')[0] || 'Repuesto';
export const modeloCorto = modelos => (modelos || []).map(m => String(m).replace(/^Nintendo (?=\S)/, '')).join(' / ');

// Patrón fijo que sale del código: el mismo código da siempre las mismas barras.
export function barras(codigo) {
  const s = String(codigo || '');
  let x = 0, out = '';
  for (const ch of s + [...s].reverse().join('')) {
    const v = ch.charCodeAt(0);
    const w = 1 + (v % 3), g = 1 + ((v >> 2) % 2);
    out += `<rect x="${x}" width="${w}" height="22"/>`;
    x += w + g;
  }
  return `<svg class="barras" viewBox="0 0 ${Math.max(x, 1)} 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">${out}</svg>`;
}

export function htmlEtiqueta(p) {
  const modelo = modeloCorto(p.modelos);
  return `<div class="etiqueta">${barras(p.id)}<p class="code">${esc(p.id)}</p>`
    + `<h3><button type="button" data-ficha="${esc(p.id)}">${esc(p.nombre)}</button></h3>`
    + `<dl class="etiqueta-datos"><div><dt>Consola</dt><dd>${esc(p.consola)}</dd></div><div><dt>Tipo</dt><dd>${esc(tipoCorto(p.categoria))}</dd></div>`
    + `<div class="etiqueta-modelo"><dt>Modelo</dt><dd title="${esc(modelo)}">${esc(modelo)}</dd></div></dl></div>`;
}
