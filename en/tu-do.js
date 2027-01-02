// Tủ đồ: từ nhánh màu đã nhận ra, gợi ý trọn bộ vải, trang sức, giày và đồng hồ theo dịp mặc.
// Ghép món đồ với nhánh là quy ước nghề. Ảnh trong anh/phu-kien là ảnh chụp thật, riêng giày được nhuộm thử theo mã màu.
import { SEASONS, fullPalette } from './seasons.js';
import { contrastOf } from './guide.js';
import { labOfHex, hexOfLab } from './indices.js';
import { fabricsOf, fabricBlock, swatch } from './fabric.js';
import { el, duo, tint } from './dom.js';

export const OCCASIONS = { daily: 'Everyday', work: 'Office', party: 'Party', weekend: 'Weekend' };
// Thứ tự bề mặt vải ưu tiên cho từng dịp, chọn trong ba loại hợp với nhánh
const WEAVE = { daily: ['tron', 'gac', 'len', 'dom', 'voan', 'bong'], work: ['cheo', 'soi', 'tron', 'satin', 'lanh'], party: ['bong', 'satin', 'nhung', 'voan', 'tam', 'lanh'], weekend: ['jean', 'lanh', 'len', 'tam', 'gac', 'cheo'] };
export const METALS = { gold: { name: 'Gold', img: 'vang' }, rose: { name: 'Rose gold', img: 'hong' }, silver: { name: 'Silver, white gold', img: 'bac' } };
export const metalsOf = (id) => (SEASONS[id].at[0] > 0 ? ['gold', 'rose', 'silver'] : ['silver', 'rose', 'gold']);
const SIZE = { low: ['nho', 'Small and fine'], medium: ['vua', 'Medium'], high: ['lon', 'Statement'] }, STEPS = ['low', 'medium', 'high'];
const WATCH = {
  gold: { daily: ['dh-vang-so', 'Slim metal bracelet'], work: ['dh-vang-ngay', 'Small square dial'], party: ['dh-vang-tiec', 'Bracelet style'], weekend: ['dh-vang-choi', 'Warm-coloured leather strap'] },
  rose: { daily: ['dh-hong-ngay', 'Mesh strap'], work: ['dh-hong-so', 'Pale leather strap'], party: ['dh-hong-tiec', 'Pink dial'], weekend: ['dh-the-thao', 'Digital dial'] },
  silver: { daily: ['dh-bac-ngay', 'Steel bracelet'], work: ['dh-bac-so', 'Mesh strap, plain dial'], party: ['dh-bac-tiec', 'Polished steel bracelet'], weekend: ['dh-bac-choi', 'Black rubber strap'] },
};
const STONES = {
  xuan_sang: ['sang', ['Rose quartz', 'F4C6C0'], ['Cream pearl', 'F4E8D4'], ['Pale peridot', 'C6DB84']],
  xuan_am: ['am', ['Citrine', 'E9A83A'], ['Coral', 'F2765A'], ['Turquoise', '3DB8B0']],
  xuan_trong: ['trong', ['Emerald', '14945A'], ['Yellow topaz', 'F5C242'], ['Fire opal', 'FF6A35']],
  ha_sang: ['sang', ['Aquamarine', 'A9D6E0'], ['White pearl', 'EDEBE8'], ['Pale lilac quartz', 'C9B8E0']],
  ha_lanh: ['lanh', ['Pale amethyst', 'A08CC8'], ['Pale sapphire', '6F92C4'], ['Grey pearl', 'C5C8CF']],
  ha_diu: ['lanh', ['Moonstone', 'D3DAE2'], ['Labradorite', '7C8F9C'], ['Soft purple fluorite', '9C8FB2']],
  thu_diu: ['diu', ['Brown agate', 'A8764F'], ['Pale jade', '93A886'], ['Smoky quartz', '8A7260']],
  thu_am: ['am', ['Amber', 'C9781F'], ['Tiger\'s eye', '8E5A26'], ['Carnelian', 'B9472A']],
  thu_sau: ['am', ['Garnet', '7A1F26'], ['Tiger\'s eye', '8E5A26'], ['Deep jade', '2F5A3C']],
  dong_sau: ['sau', ['Dark sapphire', '14244F'], ['Onyx', '17181C'], ['Deep ruby', '7E1030']],
  dong_lanh: ['lanh', ['Sapphire lam', '1F4FA8'], ['Clear white stone', 'EEF2F6'], ['Deep amethyst', '5A2E8C']],
  dong_trong: ['trong', ['Red spinel', 'D2143A'], ['Emerald', '14945A'], ['Clear white stone', 'EEF2F6']],
};
export const stonesOf = (id) => ({ img: `da-${STONES[id][0]}`, list: STONES[id].slice(1).map(([name, hex]) => ({ name, hex: '#' + hex })) });
const SHOES = [['giay-bet', 'Flats'], ['giay-khoi', 'Block heels'], ['giay-got', 'High heels']];

// Trọn bộ cho một dịp. level là độ tương phản đo được trên gương mặt, quyết định cỡ trang sức: dự tiệc tăng một cỡ, dịp khác giảm một cỡ.
export function outfitOf(id, occ, level) {
  const s = SEASONS[id], { best } = fabricsOf(id), fabric = WEAVE[occ].map((t) => best.find((f) => f.tex === t)).find(Boolean) || best[0], metal = metalsOf(id)[0], deep = s.base.toSorted((a, b) => labOfHex(a.hex)[0] - labOfHex(b.hex)[0]);
  const size = STEPS[Math.max(0, Math.min(2, STEPS.indexOf(level) + (occ === 'party' ? 1 : -1)))], top = { daily: s.face[0], work: s.face[1], party: s.accent[0], weekend: s.face[2] }[occ];
  const shoe = { daily: { img: 'giay-bet', name: 'Flats', color: deep[1] }, work: { img: 'giay-khoi', name: 'Block heels', color: deep[0] }, party: metal === 'gold' ? { img: 'giay-vang', name: 'Gold sandals' } : { img: 'giay-bac', name: 'Silver sandals' }, weekend: { img: 'giay-the-thao', name: 'White trainers' } }[occ];
  return { fabric, top, metal, size, shoe, watch: WATCH[metal][occ] };
}

// Nhuộm giày: giữ nếp sáng tối của ảnh gốc, chỉ đổi màu trong vùng mặt nạ
export function dyeShoe(px, mask, hex) {
  const to = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), out = new Uint8ClampedArray(px), L = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2], all = [];
  for (let i = 0; i < px.length; i += 4) if (mask[i] > 230) all.push(L(i));
  const mid = all.sort((a, b) => a - b)[Math.floor(all.length * 0.6)] || 1;
  for (let i = 0; i < px.length; i += 4) { const k = mask[i] / 255; if (k < 0.02) continue; const x = L(i) / mid - 1; for (let j = 0; j < 3; j++) { const v = x < 0 ? to[j] * Math.max(0, 1 + x * 0.95) : to[j] + (255 - to[j]) * Math.min(0.75, x * 0.34); out[i + j] = px[i + j] * (1 - k) + v * k; } }
  return out;
}
const src = (name) => `anh/phu-kien/${name}.jpg`, kept = new Map();
function pixels(name) {
  if (!kept.has(name)) kept.set(name, (async () => { const img = new Image(); img.src = src(name); await img.decode(); const c = el('canvas', { width: img.naturalWidth, height: img.naturalHeight }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height); })().catch((e) => { kept.delete(name); throw e; }));
  return kept.get(name);
}
function shoePic(name, hex, label) {
  const c = el('canvas', { width: 720, height: 720, className: 'item' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
  Promise.all([pixels(name), pixels(name + '-m')]).then(([a, m]) => c.getContext('2d').putImageData(new ImageData(dyeShoe(a.data, m.data, hex), a.width, a.height), 0, 0)).catch((e) => console.error(e));
  return c;
}
const pic = (name, alt) => el('img', { className: 'item', src: src(name), alt, loading: 'lazy', width: 720, height: 720 });
const p = (textContent, className = 'quiet') => el('p', { className, textContent }), h3 = (textContent) => el('h3', { textContent });
const press = (key, props, on, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; b.setAttribute('aria-pressed', !!on); return b; };
const low = (t) => t.toLowerCase();
const dots = (list) => el('ul', { className: 'dots' }, ...list.map((x) => el('li', {}, tint(x.hex), el('span', { textContent: x.name }))));
const fig = (image, name, note, mark, no) => el('figure', {}, image, el('figcaption', {}, el('b', { textContent: name }), el('small', { textContent: note }), mark && el('span', { className: no ? 'mark no' : 'mark', textContent: mark })));

// Bốn ảnh nhỏ ngay sau kết luận, dẫn sang Tủ đồ
export function teaser(c, id, open) {
  const o = outfitOf(id, 'work', contrastOf(c.m, c.tests).level);
  return el('div', { className: 'teaser' }, el('div', { className: 'four-up' }, swatch(o.fabric.tex, o.top.hex, o.fabric.name), pic(`${METALS[o.metal].img}-${SIZE[o.size][0]}`, 'Jewellery'), shoePic(o.shoe.img, o.shoe.color.hex, 'Shoes'), pic(o.watch[0], 'Watches')),
    el('div', {}, el('b', { textContent: `Your ${SEASONS[id].name} wardrobe` }), p('Fabric, jewellery, shoes and watches for four occasions.'), press('wardrobe', { className: 'btn', textContent: 'Open wardrobe', onclick: open })));
}

export function wardrobe(c, id, act) {
  const s = SEASONS[id], w = c.wear || { occ: 'daily', have: {} }, k = contrastOf(c.m, c.tests), o = outfitOf(id, w.occ, k.level), list = fullPalette(id), top = list.find((x) => x.hex === c.stage?.a.hex && c.stage.a.side === s.name) || o.top, set = (patch) => act.set({ wear: { ...w, ...patch } });
  const wear = (x) => act.stage({ ...x, side: s.name }, act.client().stage.b, 'a', false), metals = metalsOf(id), stones = stonesOf(id);
  const skin = { name: 'Close to skin', hex: hexOfLab([c.m.L, c.m.a, c.m.b]) }, shades = [...s.base, s.accent[0], skin], shoe = shades.find((x) => x.name === w.shoe) || o.shoe.color || s.base[0];
  const shoeColor = o.shoe.color && (shades.find((x) => x.name === w.shoe) || o.shoe.color);
  const four = [
    ['fabric', 'Fabric', swatch(o.fabric.tex, top.hex, `${o.fabric.name}, ${top.name}`), o.fabric.name, top.name],
    ['jewel', 'Jewellery', pic(`${METALS[o.metal].img}-${SIZE[o.size][0]}`, `Jewellery, ${low(METALS[o.metal].name)}`), METALS[o.metal].name, SIZE[o.size][1]],
    ['shoe', 'Shoes', shoeColor ? shoePic(o.shoe.img, shoeColor.hex, `${o.shoe.name}, ${shoeColor.name}`) : pic(o.shoe.img, o.shoe.name), o.shoe.name, shoeColor ? shoeColor.name : w.occ === 'party' ? 'Matches the jewellery' : 'Goes with the whole palette'],
    ['watch', 'Watches', pic(o.watch[0], `Watch, ${low(o.watch[1])}`), METALS[o.metal].name, o.watch[1]],
  ];
  const own = (x) => !!w.have[`${w.occ}:${x}`], miss = four.filter(([x]) => !own(x)).map(([, n]) => low(n)).join(', ');
  return [
    duo('h2', 'A complete set |in your colours'), p(`Choose an occasion. Fabric, jewellery, shoes and watch follow the ${s.name} palette.`),
    el('div', { className: 'chips occ' }, ...Object.entries(OCCASIONS).map(([x, t]) => press(`occ:${x}`, { textContent: t, onclick: () => { set({ occ: x }); wear(outfitOf(id, x, k.level).top); } }, x === w.occ))),
    el('div', { className: 'kit' }, ...four.map(([x, part, image, name, note]) => el('figure', {}, image, el('figcaption', {}, el('small', { className: 'part', textContent: part }), el('b', { textContent: name }), el('small', { textContent: note })), press(`have:${x}`, { className: 'own', textContent: own(x) ? 'Already at home' : 'I have this', onclick: () => set({ have: { ...w.have, [`${w.occ}:${x}`]: !own(x) } }) }, own(x))))),
    el('p', { className: 'kit-note', role: 'status', textContent: !miss ? 'You have the full set for this occasion. Nothing more to buy.' : four.some(([x]) => own(x)) ? `Still to find: ${miss}.` : 'Mark what you already own. Only look for what is missing.' }),

    h3('Fabrics'), p('Tap a colour to dye all four fabrics. The top in the large photo changes to match.'), fabricBlock(id, { hex: top.hex, need: c.need }, wear, (need) => act.set({ need })),

    h3('Jewellery and stones'), p(`Metal sits close to the face, so read it like a collar colour. Facial contrast is ${k.name}. Suggested size: ${low(SIZE[k.level][1])}. Go smaller for everyday and larger for parties.`),
    el('div', { className: 'goods three' }, ...metals.map((m, i) => fig(pic(`${METALS[m].img}-${SIZE[k.level][0]}`, `Jewellery, ${low(METALS[m].name)}`), METALS[m].name, ['Start here', 'Bridges warm and cool', 'If you like it, wear it on the hand'][i], ['Best choice', 'Works', 'Keep away from the face'][i], i === 2))),
    el('div', { className: 'gem' }, pic(stones.img, 'Stones illustrating this colour group'), el('div', {}, el('b', { textContent: 'Stones to look for' }), dots(stones.list), p('Choose by the colour you see, not by the name of the stone. Glass or semi-precious stones in the same colour have a similar effect.'))),

    h3('Shoes'), p('Tap a colour to dye all three styles. A shade close to the skin makes the legs look longer.'),
    el('div', { className: 'shades' }, ...shades.map((x) => press(`shoe:${x.name}`, { onclick: () => set({ shoe: x.name }) }, x === shoe, tint(x.hex), el('span', { textContent: x.name })))),
    el('div', { className: 'goods' }, ...SHOES.map(([img, name]) => fig(shoePic(img, shoe.hex, `${name}, ${shoe.name}`), name, shoe.name)), fig(pic(metals[0] === 'gold' ? 'giay-vang' : 'giay-bac', 'Metallic sandals'), metals[0] === 'gold' ? 'Gold sandals' : 'Silver sandals', 'For parties')),

    h3('Watches'), p(`Match the case to the jewellery: ${low(METALS[metals[0]].name)}. If the tone is off, change the strap before buying another watch.`),
    el('div', { className: 'goods' }, ...Object.entries(OCCASIONS).map(([x, t]) => { const [img, note] = WATCH[metals[0]][x]; return fig(pic(img, `Watch, ${low(note)}`), t, note, x === w.occ && 'Selected occasion'); })),
    el('div', { className: 'strap' }, el('b', { textContent: 'Strap colours to choose' }), dots(s.base)),
    p('Matching fabrics, metals, stones and shoes to a sub-season is a professional convention, not a research finding. Photos illustrate colour and style, and shoe colours are digitally dyed. Photos: Unsplash and Pexels.', 'source'),
  ];
}
