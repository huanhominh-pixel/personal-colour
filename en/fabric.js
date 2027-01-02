// Gợi ý chất liệu vải theo mười hai nhánh. Ghép vải với nhánh là quy ước nghề, suy từ cách bề mặt vải phản chiếu ánh sáng.
// Ảnh vải trong anh/vai là ảnh chụp thật đã đổi sang xám: xám giữa là màu nhuộm, sáng hơn hoặc tối hơn là nếp và sợi.
import { SEASONS, fullPalette } from './seasons.js';
import { el, duo, tint } from './dom.js';

// Mỗi loại: tên, sợi thường gặp, ảnh bề mặt, mã sợi để lọc theo nhu cầu, thin là vải mỏng nhẹ
const F = {
  voan: { name: 'Chiffon', fibre: 'silk, polyester', tex: 'voan', of: ['silk', 'poly'], thin: true },
  cotton_mong: { name: 'Light cotton', fibre: 'cotton', tex: 'tron', of: ['cotton'], thin: true },
  lanh_mong: { name: 'Light linen', fibre: 'linen, linen and cotton', tex: 'gac', of: ['linen'], thin: true },
  satin_mo: { name: 'Matte satin', fibre: 'silk, cupro', tex: 'satin', of: ['silk'] },
  cotton_min: { name: 'Fine cotton', fibre: 'cotton', tex: 'tron', of: ['cotton'], thin: true },
  satin_nhe: { name: 'Light satin', fibre: 'silk, viscose', tex: 'satin', of: ['silk'] },
  cotton_bong: { name: 'Polished cotton', fibre: 'mercerised cotton', tex: 'tron', of: ['cotton'], thin: true },
  cheo_min: { name: 'Fine twill', fibre: 'cotton, wool', tex: 'cheo', of: ['cotton', 'wool'] },
  satin_bong: { name: 'Glossy satin', fibre: 'silk, polyester', tex: 'bong', of: ['silk', 'poly'] },
  cotton_trang: { name: 'Dense cotton', fibre: 'cotton', tex: 'tron', of: ['cotton'] },
  lanh_tho: { name: 'Textured linen', fibre: 'linen', tex: 'lanh', of: ['linen'], thin: true },
  cheo: { name: 'Twill', fibre: 'cotton', tex: 'cheo', of: ['cotton'] },
  len_dan: { name: 'Knitted wool', fibre: 'wool, cotton', tex: 'len', of: ['wool', 'cotton'] },
  len_dom: { name: 'Flecked wool', fibre: 'wool blends', tex: 'dom', of: ['wool'] },
  len_ke: { name: 'Striped wool', fibre: 'wool', tex: 'soi', of: ['wool'] },
  nhung_tam: { name: 'Corduroy', fibre: 'cotton', tex: 'tam', of: ['cotton'] },
  lyocell: { name: 'Lyocell', fibre: 'wood pulp', tex: 'tron', of: ['lyocell'], thin: true },
  len_min: { name: 'Fine wool', fibre: 'merino wool, cashmere', tex: 'cheo', of: ['wool'] },
  nhung: { name: 'Velvet', fibre: 'silk, viscose', tex: 'nhung', of: ['silk'] },
  lanh_giat: { name: 'Washed linen', fibre: 'linen', tex: 'gac', of: ['linen'], thin: true },
  denim: { name: 'Soft denim', fibre: 'cotton', tex: 'jean', of: ['cotton'] },
  satin_day: { name: 'Heavy satin', fibre: 'silk, polyester', tex: 'bong', of: ['silk', 'poly'] },
  tho: { name: 'Raw canvas', fibre: 'cotton, linen', tex: 'tho', of: ['cotton', 'linen'] },
};
// Ba loại nên chọn, một loại đối chứng, bề mặt cần tìm, loại nên để xa mặt
const PICK = {
  xuan_sang: [['voan', 'cotton_mong', 'lanh_mong'], 'nhung', 'Thin, soft, a slight warm sheen', 'Velvet, thick leather, heavy felted wool'],
  xuan_am: [['lanh_tho', 'cheo', 'len_dan'], 'satin_bong', 'Visible yarn, light, dry to the touch', 'Glossy satin with a silver sheen'],
  xuan_trong: [['satin_nhe', 'cotton_bong', 'cheo_min'], 'lanh_giat', 'Flat, bright, little fuzz', 'Washed linen, faded denim'],
  ha_sang: [['voan', 'satin_mo', 'cotton_min'], 'tho', 'Thin, smooth, a pearly sheen', 'Thick felted wool, raw undyed canvas'],
  ha_lanh: [['satin_mo', 'lyocell', 'len_min'], 'tho', 'Smooth, draping, moderate sheen', 'Raw undyed canvas, suede'],
  ha_diu: [['lanh_giat', 'denim', 'len_min'], 'satin_bong', 'Matte, soft, a washed look', 'Glossy satin, metallic fabric'],
  thu_diu: [['lanh_tho', 'len_ke', 'len_dom'], 'satin_bong', 'Matte, visible yarn, warm to the touch', 'Glossy silk, glossy polyester'],
  thu_am: [['len_dom', 'len_ke', 'nhung_tam'], 'satin_bong', 'Raised yarn, thick, matte', 'Glossy satin, sheer chiffon'],
  thu_sau: [['nhung_tam', 'len_ke', 'len_dan'], 'voan', 'Thick, raised, dark and warm', 'Pale chiffon, light cotton'],
  dong_sau: [['nhung', 'satin_day', 'len_min'], 'voan', 'Thick, smooth, dark and cool', 'Raw linen, pale chiffon'],
  dong_lanh: [['satin_bong', 'len_min', 'nhung'], 'lanh_tho', 'Smooth, thick, glossy or very dark', 'Raw linen, fuzzy wool'],
  dong_trong: [['satin_bong', 'cheo_min', 'cotton_trang'], 'len_dan', 'Flat, crisp, clearly glossy', 'Fuzzy wool, greyed fabrics'],
};
export const fabricsOf = (id) => { const [best, against, look, far] = PICK[id]; return { best: best.map((k) => F[k]), against: F[against], look, far }; };

// Nhu cầu mặc không phụ thuộc nhánh màu, chỉ phụ thuộc sợi và độ dày
export const NEEDS = {
  hot: { name: 'Hot, humid weather', text: 'Linen, light cotton or lyocell.', ok: (f) => !!f.thin && f.of.some((x) => ['linen', 'cotton', 'lyocell'].includes(x)) },
  cold: { name: 'Cold rooms', text: 'Fine wool, silk or light felted wool.', ok: (f) => !f.thin && f.of.some((x) => ['wool', 'silk'].includes(x)) },
  itch: { name: 'Skin that itches easily', text: 'Cotton or silk. With wool, test it on the wrist first.', ok: (f) => f.of.some((x) => ['cotton', 'silk'].includes(x)) },
  iron: { name: 'Little ironing', text: 'Wool, silk or polyester.', ok: (f) => f.of.some((x) => ['wool', 'silk', 'poly'].includes(x)) },
};
const FIBRES = [
  ['Cotton', 'Cotton boll', '18% of all fibre', '8.5%', 'Soft, creases easily'],
  ['Linen', 'Flax stem', 'Europe about 70%, mostly France', '12%', 'Cool to the touch, creases very easily'],
  ['Wool', 'Sheep fleece', 'China 20%, Australia 16%', '16%', 'Warm, may itch'],
  ['Silk', 'Silkworm cocoon', 'China 53%, India 41%', '11%', 'Takes dye well, harmed by sunlight'],
  ['Viscose', 'Wood pulp', '5% of all fibre', '13%', 'Drapes well, absorbs moisture well'],
  ['Lyocell', 'Wood pulp', '0.4% of all fibre', '13%', 'Smooth, draping'],
  ['Polyester', 'Petroleum', '59% of all fibre', '0.4%', 'Creases little, absorbs little moisture'],
];
export const TRY = [['Read the label', 'Check the fibre content, because one fabric name can cover many fibres.'], ['Hold it under the chin', 'Stand by a window in daylight and look at the face, not the fabric.'], ['Crush it for ten seconds', 'Squeeze it, then let go to see how much it creases.'], ['Touch it to the wrist', 'The skin on the wrist tells you whether it itches.'], ['Hold it up to the light', 'If you can clearly see your hand behind it, it needs a lining.']];

// Nhuộm ảnh xám: cùng một công thức với bộ mẫu vải của workshop. Màu đậm cần nếp rõ hơn để còn thấy chất vải.
export function dye(grey, hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), k = c[0] < 70 ? 1.35 : 1, out = new Uint8ClampedArray(grey.length);
  for (let i = 0; i < grey.length; i += 4) { const z = k * (grey[i] - 128) / 180; for (let j = 0; j < 3; j++) out[i + j] = z < 0 ? c[j] * (1 + z) : c[j] + (255 - c[j]) * z * 0.55; out[i + 3] = 255; }
  return out;
}
const greys = new Map();
function grey(tex) {
  if (!greys.has(tex)) greys.set(tex, (async () => { const img = new Image(); img.src = `anh/vai/${tex}.jpg`; await img.decode(); const c = el('canvas', { width: img.naturalWidth, height: img.naturalHeight }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height); })().catch((e) => { greys.delete(tex); throw e; }));
  return greys.get(tex);
}
export function swatch(tex, hex, label) {
  const c = el('canvas', { width: 420, height: 520, className: 'cloth' }); c.style.background = hex; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
  grey(tex).then((g) => c.getContext('2d').putImageData(new ImageData(dye(g.data, hex), g.width, g.height), 0, 0)).catch((e) => console.error(e)); // không tải được ảnh vải thì còn lại ô màu
  return c;
}
// Mẫu vải đã nhuộm dạng ảnh JPEG, để nhúng vào báo cáo
export async function clothUrl(tex, hex, width) {
  const g = await grey(tex), full = el('canvas', { width: g.width, height: g.height }), c = el('canvas', { width, height: Math.round(width * g.height / g.width) });
  full.getContext('2d').putImageData(new ImageData(dye(g.data, hex), g.width, g.height), 0, 0); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(full, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.88);
}
const p = (textContent, className = 'quiet') => el('p', { className, textContent });
const press = (key, props, on, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; b.setAttribute('aria-pressed', on); return b; };

// Bốn mẫu vải cùng một màu. state: { hex, need }, pick(màu) và want(nhu cầu) do nơi gọi quyết định
export function fabricBlock(id, state, pick, want) {
  const list = fullPalette(id), now = list.find((x) => x.hex === state.hex) || SEASONS[id].face[0], { best, against, look, far } = fabricsOf(id), need = NEEDS[state.need];
  const fig = (f, away) => el('figure', { className: away ? 'away' : '' }, swatch(f.tex, now.hex, `${f.name}, ${now.name}`), el('figcaption', {}, el('b', { textContent: f.name }), el('small', { textContent: f.fibre }), away ? el('span', { className: 'mark no', textContent: 'Keep away from the face' }) : need?.ok(f) ? el('span', { className: 'mark', textContent: 'Fits your need' }) : null));
  return el('div', { className: 'fabric' },
    el('div', { className: 'dyes' }, ...list.map((x) => press(`dye:${x.hex}`, { title: x.name, ariaLabel: x.name, onclick: () => pick(x) }, x.hex === now.hex, tint(x.hex)))),
    el('p', { className: 'dye-name' }, el('b', { textContent: now.name }), ` ${now.hex}`),
    el('div', { className: 'cloths' }, ...best.map((f) => fig(f)), fig(against, true)),
    el('dl', { className: 'verdict' }, ...[['Surface to look for', look], ['Keep away from the face', far]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))),
    el('div', { className: 'needs' }, el('b', { textContent: 'You need fabric for' }), el('div', { className: 'chips' }, ...Object.entries(NEEDS).map(([k, n]) => press(`need:${k}`, { textContent: n.name, onclick: () => want(state.need === k ? null : k) }, state.need === k))), need ? p(best.some(need.ok) ? need.text : `${need.text} None of the three above fits, so look for these fibres in your colours.`) : null));
}
// Dùng trong thư viện: khối tự giữ màu và nhu cầu đang chọn
export function fabricPicker(id) {
  const box = el('div'), state = {}, draw = () => { const k = box.contains(document.activeElement) && document.activeElement.dataset.k; box.replaceChildren(fabricBlock(id, state, (x) => { state.hex = x.hex; draw(); }, (n) => { state.need = n; draw(); })); if (k) box.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); };
  draw(); return box;
}
export const FABRIC_NOTE = 'Matching fabrics to sub-seasons is a professional convention, inferred from how surfaces reflect light. No study has tested it directly. The swatches are real photos that have been recoloured. They show the surface only and do not confirm the fibre content.';

export function fabricPage(open) {
  const head = (t) => duo('h2', t), one = (tex, name, text) => el('figure', {}, swatch(tex, '#B54A63', name), el('figcaption', {}, el('b', { textContent: name }), el('small', { textContent: text })));
  return [
    head('One colour, |different surfaces.'), p('All four swatches are dyed the same berry red, #B54A63. The surface makes the colour look brighter, deeper or softer.'),
    el('div', { className: 'cloths' }, one('bong', 'Satin', 'Glossy, with clear light and dark areas. The colour looks brighter.'), one('nhung', 'Velvet', 'The pile traps light. The colour looks deep and dark.'), one('cheo', 'Twill', 'Fine diagonal lines, a slight sheen, even colour.'), one('tho', 'Canvas', 'Visible yarn, matte. The colour looks softer.')),
    head('Fabrics |for the twelve sub-seasons.'), p('Choose a sub-season to try all twelve colours on each fabric.'),
    el('div', { className: 'weaves' }, ...Object.keys(SEASONS).map((id) => { const { best, look } = fabricsOf(id); return el('button', { type: 'button', onclick: () => open(id, 'vai') }, el('span', { className: 'trio' }, ...best.map((f, i) => swatch(f.tex, SEASONS[id].face[i].hex, `${f.name}, ${SEASONS[id].face[i].name}`))), el('b', { textContent: SEASONS[id].name }), el('span', { textContent: best.map((f) => f.name).join(', ') }), el('small', { textContent: look })); })),
    head('Where do |fibres come from?'), p('A fabric name describes how it is woven. Only the label tells you the fibre.'),
    el('div', { className: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Fibre', 'Made from', 'Output and where it is produced', 'Moisture regain', 'Good to know'].map((x) => el('th', { textContent: x })))), el('tbody', {}, ...FIBRES.map((r) => el('tr', {}, ...r.map((x) => el('td', { textContent: x }))))))),
    head('Five tests |in the shop.'), el('ol', { className: 'need five' }, ...TRY.map(([b, t]) => el('li', {}, el('b', { textContent: b }), p(t, '')))),
    p(FABRIC_NOTE, 'source'),
    p('Data: Textile Exchange, Materials Market Report 2025 and 2026. Moisture regain from GB/T 9994-2018. Surface and colour: Frontiers in Virtual Reality 2023, Tekstil ve Konfeksiyon 2024. Original photos: Unsplash and Pexels.', 'source'),
  ];
}
