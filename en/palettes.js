// Thư viện bảng màu: bốn mùa, mười hai nhánh và các cặp dễ nhầm. Toàn bộ là quy ước nghề.
import { SEASONS, fullPalette } from './seasons.js';
import { combosFor, guideFor } from './guide.js';
import { makeupFor } from './look.js';
import { labOfHex, chromaOf, vn } from './indices.js';
import { toLinear } from './color.js';
import { STARS_NOTE, starList, slug, readCredits } from './stars.js';
import { el, duo, mini, tint, WEB } from './dom.js';
import { fabricPage, fabricPicker, FABRIC_NOTE } from './fabric.js';

export const FAMILIES = [
  ['Spring palettes', ['xuan_sang', 'xuan_am', 'xuan_trong'], 'Warm and fresh. Colours that seem touched by sunlight.'],
  ['Summer palettes', ['ha_sang', 'ha_lanh', 'ha_diu'], 'Cool and gentle. Colours seen as if through a light mist.'],
  ['Autumn palettes', ['thu_diu', 'thu_am', 'thu_sau'], 'Warm and muted. The colours of earth, dry leaves and spices.'],
  ['Winter palettes', ['dong_sau', 'dong_lanh', 'dong_trong'], 'Cool and clear. Deep or sharp colours with strong contrast.'],
];
// Câu gợi hình | cách nhận ra và cách phối
const TEXT = {
  xuan_sang: 'Early sunlight on peach blossom.|Light is the dominant trait, supported by warmth. Skin, hair and eyes are all delicate. Pair light colours together and replace dark neutrals with light camel.',
  xuan_am: 'Honey and coral.|Warm is the dominant trait. Yellow, orange and coral even out the skin. Pair a cream or honey neutral with one fresh colour near the face.',
  xuan_trong: 'Fresh flowers in the midday sun.|Bright is the dominant trait, with a warm lean. Pair one bright colour with ivory or warm navy. Greyed colours can easily dull the face.',
  ha_sang: 'Morning mist on hydrangeas.|Light is the dominant trait, with a cool lean. Pair pastels of equal lightness and replace black with light denim or smoke grey.',
  ha_lanh: 'The sea under an overcast sky.|Cool is the dominant trait, with medium chroma. Stay within one family of blues or pinks, moving gradually from light to dark.',
  ha_diu: 'Dried roses and smoke.|Soft is the dominant trait, with a cool lean. Dress tone on tone in greyed colours. Pure colours can easily overpower the face.',
  thu_diu: 'Oatmeal, earth and sage.|Soft is the dominant trait, with a warm lean. Pair earth tones of similar lightness in matte fabrics. Avoid pure black beside the face.',
  thu_am: 'Terracotta and turmeric.|Warm is the dominant trait, in colours with depth. Pair terracotta and mustard with caramel or cocoa.',
  thu_sau: 'Wine, moss and dark wood.|Deep is the dominant trait, with a warm lean. Use black-brown as the neutral and add one deep colour near the face.',
  dong_sau: 'Night sky and plum wine.|Deep is the dominant trait, with a cool lean. Use black or navy as the neutral and add pure white for contrast.',
  dong_lanh: 'Snow and sapphire.|Cool is the dominant trait, with crisp definition. Pair pure white or charcoal with one deep, cool colour.',
  dong_trong: 'Red ink on white paper.|Bright is the dominant trait, with a cool lean. Pair black and white with one pure colour. Earth tones drain life from the face.',
};
export function about(id) {
  const [w, l, c] = SEASONS[id].at, [line, text] = TEXT[id].split('|');
  return { tone: `${w > 0 ? 'Warm' : 'Cool'}${Math.abs(w) <= 0.5 ? ' neutral' : ''}`, contrast: `${c > 0.8 || (l < -0.6 && c >= 0) ? 'high' : c < -0.8 || l > 0.6 ? 'low' : 'medium'} contrast`, line, text };
}
const gap = (a, b) => Math.hypot(...SEASONS[a].at.map((v, k) => v - SEASONS[b].at[k]));
// Hai màu quy ước cần tránh, thêm bốn màu gần mặt của nhánh xa nhất
export function farColors(id) {
  const own = new Set(fullPalette(id).map((x) => x.hex)), far = Object.keys(SEASONS).toSorted((a, b) => gap(id, b) - gap(id, a)), out = [];
  for (const x of [...SEASONS[id].avoid, ...far.flatMap((f) => SEASONS[f].face)]) if (out.length < 6 && !own.has(x.hex) && !out.some((o) => o.hex === x.hex)) out.push(x);
  return out;
}

// Vì sao màu này không hợp, tính từ số đo của màu so với cả bảng, kèm màu gần nhất nên thay
// Góc sắc theo OKLab, vì Lab đẩy xanh lam về phía tím
function okHue(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), n = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return Math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.808675766 * n, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * n) * 180 / Math.PI;
}
export const hueGap = (x, y) => { const t = Math.abs(okHue(x) - okHue(y)) % 360; return Math.min(t, 360 - t); };
export function whyFar(id, x) {
  const own = fullPalette(id), labs = own.map((o) => labOfHex(o.hex)), [w, , c] = SEASONS[id].at, v = labOfHex(x.hex), C = chromaOf(v), Ls = labs.map((l) => l[0]), Cs = labs.map(chromaOf);
  const reason = C > Math.max(...Cs) ? 'Too vivid' : v[0] < Math.min(...Ls) ? 'Too dark' : v[0] > Math.max(...Ls) ? 'Too light' : w > 0 && v[2] < 6 ? 'Too cool' : w < 0 && v[2] > 12 ? 'Too warm' : c > 0.35 && C < 30 ? 'Greyed, lacking clarity' : c < 0 && C > 45 ? 'Too vivid for this palette' : v[0] < 40 ? 'Heavy beside the face' : v[0] > 70 ? 'Pale, flattens the features' : 'Outside this palette’s hue range';
  // Thay bằng màu cùng họ sắc và không lệch quá xa về độ sáng. Bảng không có thì không gợi ý.
  const drop = (o) => Math.abs(labOfHex(o.hex)[0] - v[0]), cost = (o) => hueGap(o.hex, x.hex) + drop(o);
  return { reason, swap: own.filter((o) => drop(o) <= 45 && hueGap(o.hex, x.hex) <= 70 && cost(o) <= 90 && (C < 10) === (chromaOf(labOfHex(o.hex)) < 10)).toSorted((a, b) => cost(a) - cost(b))[0] };
}
const list = (a) => a.map((x) => x.name.toLowerCase()).join(', ').replace(/^./, (x) => x.toUpperCase());
export function essentials(id) {
  const mk = makeupFor(id, { regions: { neck: [70, 10, 18] } }), of = (n) => list(mk.find((r) => r.name === n).shades), hair = guideFor(id, 'medium').find(([n]) => n === 'Hair')[1].split('.')[0];
  return [['Lipstick', of('Lipstick')], ['Blush', of('Blush')], ['Hair colour', hair], ['Jewellery', SEASONS[id].metal], ['Neutrals', list(SEASONS[id].base)]];
}
export function quick(id) {
  const s = SEASONS[id], [w, l] = s.at, dark = fullPalette(id).toSorted((a, b) => labOfHex(a.hex)[0] - labOfHex(b.hex)[0])[0].name.toLowerCase(), near = Object.keys(SEASONS).filter((x) => x !== id).toSorted((a, b) => gap(id, a) - gap(id, b))[0];
  return [
    ['Can I wear black?', s.base.some((x) => x.name === 'Black') ? 'Yes, black is one of the neutrals for this sub-season.' : `Keep black away from the face, in trousers or shoes. Near the face, use ${dark} instead${l > 0.5 ? ', the deepest colour in the palette' : ''}.`],
    ['Gold or silver?', `${w > 0 ? 'Gold' : 'Silver'}. Specifically: ${s.metal.toLowerCase()}. Try both beside the face to confirm.`],
    ['Pure white or cream?', w > 0 ? 'Cream or ivory. Pure white has a blue cast that can make warm skin look more yellow.' : id.startsWith('dong') ? 'Pure white. Cream leans yellow and can make cool skin look dull.' : 'Soft white. Pure white can look harsh, and cream leans yellow.'],
    ['Can I borrow colours from another sub-season?', `Yes, start with ${SEASONS[near].name}, the closest on the three axes. Try each colour beside your face before buying.`],
  ];
}
export const mistakes = (id) => PAIRS.filter((p) => p.includes(id)).map((p) => { const o = p[0] === id ? p[1] : p[0], { axis, d } = compare(id, o), word = AXIS[axis][d[axis] > 0 ? 1 : 2]; return `Mistaken for ${SEASONS[o].name}. ${SEASONS[id].name} is ${word}, so test the ${AXIS[axis][0].toLowerCase()} axis first.`; });

export const PAIRS = [['xuan_trong', 'dong_trong'], ['xuan_trong', 'xuan_am'], ['xuan_sang', 'xuan_trong'], ['xuan_sang', 'xuan_am'], ['xuan_sang', 'ha_sang'], ['xuan_am', 'thu_am'], ['ha_sang', 'ha_lanh'], ['ha_sang', 'ha_diu'], ['ha_lanh', 'ha_diu'], ['ha_lanh', 'dong_lanh'], ['ha_diu', 'thu_diu'], ['ha_lanh', 'dong_sau'], ['thu_diu', 'thu_am'], ['thu_diu', 'thu_sau'], ['thu_am', 'thu_sau'], ['thu_sau', 'dong_sau'], ['dong_sau', 'dong_lanh'], ['dong_lanh', 'dong_trong'], ['dong_sau', 'dong_trong'], ['xuan_am', 'thu_diu']];
export const AXIS = [['Warm–cool', 'warmer', 'cooler'], ['Light–deep', 'lighter', 'deeper'], ['Clear–soft', 'clearer', 'softer']];
const LOOK = ['Two colours from one family, one warm and one cool. Look at the under-eye area and the lip line: the right one evens out the skin, the wrong one turns it yellow or grey.', 'Two colours from one family, different in lightness. Look at the jawline: a colour that is too deep casts shadow onto the face, and one that is too light washes it out.', 'Two colours from one family, different in chroma. Notice where the eye goes first: to the face means the colour is right, to the garment means it is too vivid.'];
export function compare(a, b) {
  const A = SEASONS[a], B = SEASONS[b], d = A.at.map((v, k) => v - B.at[k]), axis = [0, 1, 2].reduce((m, k) => (Math.abs(d[k]) > Math.abs(d[m]) ? k : m), 0);
  const of = (x) => { const v = labOfHex(x.hex); return [v[2], v[0], chromaOf(v)]; };
  // Hai màu cùng họ, khác nhau nhiều trên trục quyết định và ít trên hai trục còn lại
  let test, best = -Infinity;
  const pick = (z) => [...z.face, ...z.accent, ...z.more];
  for (const x of pick(A)) for (const y of pick(B)) { const turn = hueGap(x.hex, y.hex), p = of(x), q = of(y), lead = (p[axis] - q[axis]) * Math.sign(d[axis]); if (lead <= 0 || turn > 60) continue; const s = Math.min(lead, 35) - 0.6 * [0, 1, 2].filter((k) => k !== axis).reduce((t, k) => t + Math.abs(p[k] - q[k]), 0) - (axis ? turn * 0.6 : 0); if (s > best) { best = s; test = [x, y]; } }
  const [name, up, down] = AXIS[axis];
  return { axis, test, d, text: `The ${name.toLowerCase()} axis decides: ${A.name} is ${d[axis] > 0 ? up : down}, ${B.name} is ${d[axis] > 0 ? down : up}.`, how: LOOK[axis] };
}

// Phong cách tiệm cận: khi hai nhánh gần bằng nhau, chỉ ra nên bắt đầu từ đâu và nhìn gì để tự nhận định
export function nearStyle(a, b, margin) {
  const A = SEASONS[a], B = SEASONS[b], c = compare(a, b), far = (x) => Math.min(...fullPalette(b).map((y) => Math.hypot(...labOfHex(x.hex).map((v, k) => v - labOfHex(y.hex)[k]))));
  const shared = fullPalette(a).map((x) => [far(x), x]).sort((x, y) => x[0] - y[0]).slice(0, 4).map((x) => x[1]);
  const sign = (s, x) => ({ hex: x.hex, name: x.name, text: `Leans ${s.name} if ${x.name.toLowerCase()} evens out the skin better. Colour direction: ${s.look}.` });
  return { shared, signs: [sign(A, c.test[0]), sign(B, c.test[1])], how: c.how,
    text: `${margin < 0.12 ? `The measurements fall between ${A.name} and ${B.name}, only ${vn(margin, 3)} apart. ` : `The measurements are closer to ${A.name} than to ${B.name}, but some points still need review. `}Start with ${A.name}: ${A.look}. ${c.text}` };
}

const grid = (list, cls = '') => el('div', { className: `tiles ${cls}` }, ...list.map((x) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex }))));
const bars = (id, n) => el('span', { className: 'bars' }, ...SEASONS[id].face.slice(0, n).map((x) => tint(x.hex)));
const h = (t, text) => duo(t, text), tag = (textContent) => el('p', { className: 'tag', textContent });
const two = (id) => SEASONS[id].name.replace(' ', ' |');
const link = (textContent, onclick, cls = 'link') => el('button', { type: 'button', className: cls, textContent, onclick });

// page: '' thư viện, 'xuan_sang' một nhánh, 'xuan_sang~ha_sang' một cặp
export function renderPalettes(root, page, open) {
  const [a, b] = page.split('~').filter((x) => SEASONS[x]), title = (t) => duo('h1', t, { tabIndex: -1 });
  const back = link(b ? 'All pairs' : 'Twelve colour seasons', () => open(b ? 'so-sanh' : ''));
  if (a && b) {
    const c = compare(a, b), side = (id, x) => el('div', {}, h('h2', SEASONS[id].name), h('p', `${about(id).tone}, ${about(id).contrast}`), grid(fullPalette(id), 'six'), link('View the full palette', () => open(id)));
    root.replaceChildren(back, tag('Compare two sub-seasons'), title(`${SEASONS[a].name} |or ${SEASONS[b].name}?`), el('p', { className: 'lead', textContent: c.text }),
      el('div', { className: 'duel' }, ...c.test.map((x, i) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: `${SEASONS[[a, b][i]].name} representative, ${x.hex}` })))),
      h('h3', 'Try these two colours beside the face'), h('p', c.how),
      h('h3', 'Differences on the three axes'), el('dl', { className: 'verdict' }, ...AXIS.map(([name, up, down], k) => el('div', {}, h('dt', `${name}, difference ${vn(Math.abs(c.d[k]), 1)}`), h('dd', Math.abs(c.d[k]) < 0.15 ? 'Almost equal' : `${SEASONS[a].name} ${c.d[k] > 0 ? up : down}`)))),
      el('div', { className: 'pal versus' }, side(a), side(b)));
  } else if (a) {
    const s = SEASONS[a], t = about(a);
    root.replaceChildren(back, el('div', { className: 'season' }, el('div', { className: 'stripes' }, ...[...s.base.slice(0, 2), ...s.face].map((x) => tint(x.hex))), el('div', {}, tag('Sub-season'), title(two(a)), h('p', `${t.tone}, ${t.contrast}`), el('p', { className: 'line', textContent: t.line }), h('p', `Colour direction: ${s.look}. ${FAMILIES.find(([, ids]) => ids.includes(a))[2]}`), h('p', `Metals: ${s.metal.toLowerCase()}.`))),
      h('h2', 'Twelve colours |to wear.'), grid(fullPalette(a), 'six tall'),
      el('div', { className: 'halves' }, el('div', {}, h('h3', 'Accents'), grid([...s.accent, ...s.more])), el('div', {}, h('h3', 'Neutrals'), grid(s.base))),
      h('h2', 'How |to wear them.'), h('p', t.text), el('div', { className: 'combos' }, ...combosFor(a, t.contrast.startsWith('high') ? 'high' : t.contrast.startsWith('low') ? 'low' : 'medium').map((x) => el('div', {}, el('div', {}, tint(x.top.hex), tint(x.base.hex)), h('b', `${x.top.name}, ${x.base.name.toLowerCase()}`)))),
      el('h2', { id: 'vai' }, el('span', { className: 'run', textContent: 'Fabrics' }), ' ', el('em', { textContent: 'to choose.' })), h('p', 'Tap a colour to dye all four swatches. The first three suit this sub-season, and the last is there for comparison.'), fabricPicker(a), el('p', { className: 'source', textContent: FABRIC_NOTE }), link('See all twelve sub-seasons and where fibres come from', () => open('vai')),
      h('h2', 'Colours |to keep away from the face.'), h('p', 'If you love them, wear them as trousers, shoes or bags.'), el('div', { className: 'tiles six tall far-list' }, ...farColors(a).map((x) => { const w = whyFar(a, x); return el('div', {}, tint(x.hex), h('b', x.name), h('small', x.hex), h('p', `${w.reason}.${w.swap ? ` Use ${w.swap.name.toLowerCase()} instead.` : ''}`)); })),
      h('h2', 'Five items |worth getting right.'), el('dl', { className: 'essentials' }, ...essentials(a).map(([k, v]) => el('div', {}, h('dt', k), h('dd', v)))),
      h('h2', 'Common |mistakes.'), el('ul', { className: 'plain' }, ...mistakes(a).map((x) => h('li', x))),
      h('h2', 'Easily |confused with.'), el('div', { className: 'pairlist' }, ...PAIRS.filter((p) => p.includes(a)).map((p) => pair(p, open))),
      h('h2', 'Quick |answers.'), el('div', { className: 'faq' }, ...quick(a).map(([q, t]) => el('details', {}, h('summary', q), h('p', t)))),
      el('div', { className: 'act' }, h('p', `This page shows the typical colours of ${s.name}. A conclusion for each client needs photo measurements and drapes.`), link('Analyse a client photo', () => open(null), 'btn')),
      h('h2', 'Other |sub-seasons.'), el('div', { className: 'cards' }, ...Object.keys(SEASONS).filter((x) => x !== a).toSorted((x, y) => gap(a, x) - gap(a, y)).slice(0, 6).map((id) => card(id, open))));
  } else if (page === 'bang') {
    root.replaceChildren(tag('Twelve sub-seasons, twelve colours each'), title('Colour |palettes.'), el('p', { className: 'lead', textContent: 'Each sub-season has twelve colours to wear, a group to keep away from the face, lipstick ideas and pairing guidance. These are professional conventions, for comparison and for training the eye.' }),
      ...FAMILIES.map(([name, ids, line]) => el('section', { className: 'family' }, h('h2', name.replace(' ', ' |') + '.'), h('p', line), el('div', { className: 'cards' }, ...ids.map((id) => card(id, open))))));
  } else if (page === 'vai') {
    root.replaceChildren(tag('Colour and fabric'), title('Choose fabric |for your colours.'), el('p', { className: 'lead', textContent: 'Change the surface and the same colour looks different. Each sub-season has three fabrics to look for and one surface to keep away from the face.' }), ...fabricPage((id, at) => { open(id); document.getElementById(at)?.scrollIntoView(); }));
  } else if (page === 'so-sanh') {
    root.replaceChildren(tag('Compare sub-seasons'), title('Which sub-season |is it really?'), el('p', { className: 'lead', textContent: 'Neighbouring sub-seasons are easy to confuse. Each pair below has a deciding axis and two fabric colours that tell them apart.' }), el('div', { className: 'pairlist' }, ...PAIRS.map((p) => pair(p, open))));
  } else if (page === 'sao') {
    const have = WEB && fetch('anh/nguoi-noi-tieng/co-san.json').then((r) => r.json()).catch(() => []); // bản web chỉ gọi những ảnh đã có
    const people = starList(), fig = (x) => { const file = `${slug(x.name)}.jpg`, img = el('img', { alt: x.name, loading: 'lazy', onerror: () => img.remove() }), load = () => { img.src = `anh/nguoi-noi-tieng/${file}`; }; if (WEB) { img.hidden = true; have.then((l) => { if (l.includes(file)) { img.hidden = false; load(); } else img.remove(); }); } else load(); return el('span', { className: 'face' }, ...fullPalette(x.id).slice(0, 9).map((c) => tint(c.hex)), img); };
    const cards = people.map((x) => { const n = el('button', { type: 'button', onclick: () => open(x.id) }, fig(x), h('b', x.name), el('small', { textContent: SEASONS[x.id].name })); n.dataset.star = slug(x.name); return n; }), slots = cards.map((n) => el('div', { className: 'star' }, n));
    root.replaceChildren(tag('Celebrity colours'), title('Which sub-season |are they?'), el('p', { className: 'lead', textContent: 'Each person is placed in one of twelve sub-seasons and shown with its typical palette. Select a person to see the full palette, then measure your own photo.' }), tag(`${people.length} people, sorted by name`), el('div', { className: 'stars' }, ...slots), el('p', { className: 'source', textContent: STARS_NOTE }));
    fetch('anh/nguoi-noi-tieng/nguon-anh.txt').then((r) => (r.ok ? r.text() : '')).then((t) => { const c = readCredits(t); for (const n of cards) if (c[n.dataset.star]) n.append(el('small', { textContent: 'Photo: ' + c[n.dataset.star] })); }).catch(() => {});
    // Trên máy của chủ ứng dụng: thêm ảnh ngay dưới từng người
    if (!WEB) fetch('api/mode').then((r) => r.json()).then((d) => { if (d.local) slots.forEach((s, i) => s.append(addPhoto(cards[i].dataset.star, people[i].name, () => renderPalettes(root, page, open)))); }).catch(() => {});
  } else {
    root.replaceChildren(tag('The twelve sub-season system'), title('Twelve |colour seasons.'), el('p', { className: 'lead', textContent: 'The twelve sub-seasons are arranged by undertone, contrast and depth. Choose the one that looks most like you, or measure from a photo.' }),
      ...FAMILIES.map(([name, ids]) => el('section', { className: 'family' }, h('h2', name.replace(' ', ' |') + '.'), el('div', { className: 'slim' }, ...ids.map((id) => el('button', { type: 'button', onclick: () => open(id) }, el('span', { className: 'four' }, ...SEASONS[id].face.map((x) => tint(x.hex))), el('span', {}, h('b', SEASONS[id].name), el('small', { textContent: `${about(id).tone}, ${about(id).contrast}` }))))))));
  }
}
function addPhoto(id, name, done) {
  const pick = el('input', { type: 'file', accept: 'image/*' }), credit = el('input', { type: 'text', maxLength: 200, placeholder: 'Author, licence, source' }), msg = el('small', { className: 'say' }), save = el('button', { type: 'button', className: 'btn small', textContent: 'Save photo' }), form = el('div', { className: 'credit-in', hidden: true }, credit, save);
  credit.setAttribute('aria-label', `Photo source for ${name}`); msg.setAttribute('role', 'status');
  pick.onchange = () => { if (!pick.files[0]) return; form.hidden = false; msg.textContent = `Selected ${pick.files[0].name}. Add the source, then save.`; credit.focus(); };
  save.onclick = async () => {
    if (credit.value.trim().length < 5) { msg.textContent = 'Please enter the author and licence, for example: Jane Doe, CC BY 4.0, Wikimedia Commons.'; return credit.focus(); }
    save.disabled = true; msg.textContent = 'Saving.';
    try {
      const bmp = await createImageBitmap(pick.files[0], { imageOrientation: 'from-image' }).catch(() => { throw new Error('This photo could not be opened. Please use JPG or PNG.'); }), k = Math.min(1, 900 / bmp.width), c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); const body = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
      const res = await fetch(`api/stars/photo?${new URLSearchParams({ slug: id, credit: credit.value.trim() })}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body }); if (!res.ok) throw new Error((await res.json()).error);
      const y = scrollY; done(); scrollTo(0, y);
    } catch (e) { msg.textContent = e.message; save.disabled = false; }
  };
  return el('div', { className: 'add' }, el('label', { className: 'btn small line file' }, pick, 'Add or change photo'), form, msg);
}
export const card = (id, open) => { const t = about(id); return el('button', { type: 'button', className: 'card', onclick: () => open(id) }, h('b', two(id)), h('small', t.line), mini(fullPalette(id)), h('span', `${t.tone}, ${t.contrast}`)); };
const pair = ([a, b], open) => el('button', { type: 'button', onclick: () => open(`${a}~${b}`) }, bars(a, 3), bars(b, 3), el('span', { textContent: `${SEASONS[a].name} and ${SEASONS[b].name}` }));
