// Entrar por consola (07/12): botones grandes arriba del catálogo. «foto» = el artículo cuya foto (emparejada, limpia) representa al grupo. Cada grupo junta los modelos de una consola
// (PS4 = PS4, Fat, Slim y Pro). Todo modelo del catálogo tiene que caer en un grupo: lo controla la prueba.
export const GRUPOS = [
  { id: 'ps5', nombre: 'PS5', familia: 'PlayStation', modelos: ['PS5', 'PS5 Slim'], foto: 'SF-CON-269' },
  { id: 'ps4', nombre: 'PS4', familia: 'PlayStation', modelos: ['PS4', 'PS4 Fat', 'PS4 Slim', 'PS4 Pro'], foto: 'SF-LAS-360' },
  { id: 'ps3', nombre: 'PS3', familia: 'PlayStation', modelos: ['PS3', 'PS3 Slim', 'PS3 Super Slim'], foto: 'SF-LAS-295' },
  { id: 'psp', nombre: 'PSP y PS Vita', familia: 'PlayStation', modelos: ['PSP', 'PS Vita'], foto: 'SF-PAN-387' },
  { id: 'ps2', nombre: 'PS2 y PS1', familia: 'PlayStation', modelos: ['PS2', 'PS2 Slim', 'PS1'], foto: 'SF-LAS-294' },
  { id: 'switch', nombre: 'Switch', familia: 'Nintendo', modelos: ['Nintendo Switch', 'Nintendo Switch Lite', 'Nintendo Switch OLED', 'Nintendo Switch V1', 'Nintendo Switch V2'], foto: 'SF-CON-334' },
  { id: 'switch2', nombre: 'Switch 2', familia: 'Nintendo', modelos: ['Nintendo Switch 2'], foto: 'SF-FAN-416' },
  { id: '3ds', nombre: '3DS y DS', familia: 'Nintendo', modelos: ['3DS', '3DS XL', 'New 3DS', 'New 3DS XL', 'New 2DS XL', 'DS', 'DS Lite'], foto: 'SF-PAN-392' },
  { id: 'retro', nombre: 'Nintendo retro', familia: 'Nintendo', modelos: ['GameCube', 'Nintendo 64', 'N64', 'Wii U', 'Game Boy Advance SP', 'Game Boy Color', 'Nintendo'], foto: 'SF-REP-434' },
  { id: 'series', nombre: 'Xbox Series', familia: 'Xbox', modelos: ['Xbox Series S', 'Xbox Series X', 'Xbox Elite Series 2'], foto: 'SF-FAN-368' },
  { id: 'one', nombre: 'Xbox One', familia: 'Xbox', modelos: ['Xbox One', 'Xbox One S', 'Xbox One X', 'Xbox Elite'], foto: 'SF-JOY-283' },
  { id: '360', nombre: 'Xbox 360', familia: 'Xbox', modelos: ['Xbox 360'], foto: 'SF-REP-438' },
  { id: 'universal', nombre: 'Universales', familia: 'Universal', modelos: ['Universal'], foto: 'SF-REP-443' },
  { id: 'pc', nombre: 'PC y accesorios', familia: 'PC', modelos: ['PC', 'Impresora'] },
];

const fotoValida = p => p?.fotos?.[0] && /^assets\/[\w./-]+\.webp$/.test(p.fotos[0].pequena) && !p.fotos[0].pequena.includes('..');

export function contarGrupos(productos) {
  return GRUPOS.map(g => {
    const lista = productos.filter(p => p.modelos.some(m => g.modelos.includes(m)));
    const elegida = productos.find(p => p.id === g.foto && fotoValida(p))
      || lista.filter(fotoValida).sort((a, b) => (b.destacado === true) - (a.destacado === true) || (b.stock === 'disponible') - (a.stock === 'disponible'))[0];
    return { ...g, total: lista.length, foto: fotoValida(elegida) ? elegida.fotos[0].pequena : null };
  }).filter(g => g.total > 0);
}

export const sinGrupo = productos => [...new Set(productos.flatMap(p => p.modelos))].filter(m => !GRUPOS.some(g => g.modelos.includes(m)));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function htmlConsolas(grupos, activo = '') {
  // Cajonera de taller (07/12): cada consola es un cajón con su etiqueta, la foto, la cantidad y el tirador.
  return grupos.map(g => `<button class="console-tile" type="button" data-grupo="${esc(g.id)}" aria-pressed="${g.id === activo}">`
    + `<span class="porta"><span>${esc(g.nombre)}</span></span>`
    + (g.foto ? `<img src="${esc(g.foto)}" alt="" width="72" height="72" loading="lazy">` : '<span class="console-tile-sin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5"/></svg></span>')
    + `<small>${g.total} ${g.total === 1 ? 'repuesto' : 'repuestos'}</small><span class="tirador" aria-hidden="true"></span></button>`).join('');
}
