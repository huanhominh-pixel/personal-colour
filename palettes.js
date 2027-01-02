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
  ['Mùa Xuân', ['xuan_sang', 'xuan_am', 'xuan_trong'], 'Ấm và tươi. Màu trông như có nắng.'],
  ['Mùa Hạ', ['ha_sang', 'ha_lanh', 'ha_diu'], 'Lạnh và êm. Màu trông như qua một lớp sương.'],
  ['Mùa Thu', ['thu_diu', 'thu_am', 'thu_sau'], 'Ấm và trầm. Màu của đất, lá khô và gia vị.'],
  ['Mùa Đông', ['dong_sau', 'dong_lanh', 'dong_trong'], 'Lạnh và rõ. Màu sâu hoặc sắc, tương phản mạnh.'],
];
// Câu gợi hình | cách nhận ra và cách phối
const TEXT = {
  xuan_sang: 'Nắng sớm trên cánh đào.|Độ sáng quyết định, ấm đi kèm. Tổng thể da, tóc, mắt đều nhẹ. Phối các màu sáng cạnh nhau, dùng lạc đà sáng thay cho màu đậm.',
  xuan_am: 'Mật ong và san hô.|Sắc ấm quyết định. Vàng, cam và san hô làm da đều màu. Phối nền kem hoặc mật ong với một màu tươi gần mặt.',
  xuan_trong: 'Hoa tươi dưới nắng trưa.|Độ rực quyết định, nghiêng ấm. Phối một màu tươi với trắng ngà hoặc navy ấm. Màu pha xám dễ làm mặt mờ đi.',
  ha_sang: 'Sương sớm trên hoa cẩm tú cầu.|Độ sáng quyết định, nghiêng lạnh. Phối các màu phấn cùng độ sáng, thay đen bằng xanh denim nhạt hoặc xám khói.',
  ha_lanh: 'Mặt nước biển lúc trời râm.|Sắc lạnh quyết định, độ rực vừa. Phối cùng một họ xanh hoặc hồng, đậm nhạt nối nhau.',
  ha_diu: 'Hồng khô và khói.|Độ dịu quyết định, nghiêng lạnh. Phối cùng tông với các màu pha xám. Màu thuần dễ lấn át khuôn mặt.',
  thu_diu: 'Yến mạch, đất và xô thơm.|Độ dịu quyết định, nghiêng ấm. Phối các màu đất gần nhau về độ sáng, chất liệu mờ. Tránh đen tuyền cạnh gương mặt.',
  thu_am: 'Gốm nung và nghệ.|Sắc ấm quyết định, màu có chiều sâu. Phối cam đất, mù tạt với caramel hoặc ca cao.',
  thu_sau: 'Rượu vang, rêu và gỗ sẫm.|Độ sâu quyết định, nghiêng ấm. Lấy nâu đen làm nền, thêm một màu đậm gần mặt.',
  dong_sau: 'Bầu trời đêm và rượu mận.|Độ sâu quyết định, nghiêng lạnh. Lấy đen hoặc navy làm nền, thêm trắng tinh để tạo tương phản.',
  dong_lanh: 'Tuyết và đá sapphire.|Sắc lạnh quyết định, nét rõ. Phối trắng tinh hoặc xám than với một màu lạnh đậm.',
  dong_trong: 'Mực đỏ trên giấy trắng.|Độ rực quyết định, nghiêng lạnh. Phối đen và trắng với một màu thuần. Màu đất làm mặt thiếu sức sống.',
};
export function about(id) {
  const [w, l, c] = SEASONS[id].at, [line, text] = TEXT[id].split('|');
  return { tone: `${w > 0 ? 'Ấm' : 'Lạnh'}${Math.abs(w) <= 0.5 ? ' trung tính' : ''}`, contrast: `tương phản ${c > 0.8 || (l < -0.6 && c >= 0) ? 'cao' : c < -0.8 || l > 0.6 ? 'thấp' : 'vừa'}`, line, text };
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
  const reason = C > Math.max(...Cs) ? 'Quá rực' : v[0] < Math.min(...Ls) ? 'Quá đậm' : v[0] > Math.max(...Ls) ? 'Quá sáng' : w > 0 && v[2] < 6 ? 'Ngả lạnh' : w < 0 && v[2] > 12 ? 'Ngả ấm' : c > 0.35 && C < 30 ? 'Pha xám, thiếu độ trong' : c < 0 && C > 45 ? 'Rực so với cả bảng' : v[0] < 40 ? 'Nặng khi đặt cạnh gương mặt' : v[0] > 70 ? 'Nhạt, làm mặt thiếu khối' : 'Khác sắc với bảng này';
  // Thay bằng màu cùng họ sắc và không lệch quá xa về độ sáng. Bảng không có thì không gợi ý.
  const drop = (o) => Math.abs(labOfHex(o.hex)[0] - v[0]), cost = (o) => hueGap(o.hex, x.hex) + drop(o);
  return { reason, swap: own.filter((o) => drop(o) <= 45 && hueGap(o.hex, x.hex) <= 70 && cost(o) <= 90 && (C < 10) === (chromaOf(labOfHex(o.hex)) < 10)).toSorted((a, b) => cost(a) - cost(b))[0] };
}
const list = (a) => a.map((x) => x.name.toLowerCase()).join(', ').replace(/^./, (x) => x.toUpperCase());
export function essentials(id) {
  const mk = makeupFor(id, { regions: { neck: [70, 10, 18] } }), of = (n) => list(mk.find((r) => r.name === n).shades), hair = guideFor(id, 'medium').find(([n]) => n === 'Tóc')[1].split('.')[0];
  return [['Son môi', of('Son môi')], ['Má hồng', of('Má hồng')], ['Màu tóc', hair], ['Trang sức', SEASONS[id].metal], ['Màu nền', list(SEASONS[id].base)]];
}
export function quick(id) {
  const s = SEASONS[id], [w, l] = s.at, dark = fullPalette(id).toSorted((a, b) => labOfHex(a.hex)[0] - labOfHex(b.hex)[0])[0].name.toLowerCase(), near = Object.keys(SEASONS).filter((x) => x !== id).toSorted((a, b) => gap(id, a) - gap(id, b))[0];
  return [
    ['Mặc đen được không?', s.base.some((x) => x.name === 'Đen') ? 'Được, đen nằm trong màu nền của nhánh này.' : `Nên để đen xa mặt, ở quần hoặc giày. Gần mặt thì thay bằng ${dark}${l > 0.5 ? ', màu đậm nhất của bảng' : ''}.`],
    ['Vàng hay bạc?', `${w > 0 ? 'Vàng' : 'Bạc'}. Cụ thể: ${s.metal.toLowerCase()}. Thử cả hai cạnh gương mặt để xác nhận.`],
    ['Trắng tinh hay trắng kem?', w > 0 ? 'Trắng kem hoặc trắng ngà. Trắng tinh có ánh lam, dễ làm da ấm trông vàng hơn.' : id.startsWith('dong') ? 'Trắng tinh. Trắng kem ngả vàng, dễ làm da lạnh trông xỉn.' : 'Trắng sữa dịu. Trắng tinh có thể gắt, trắng kem ngả vàng.'],
    ['Mượn màu nhánh khác được không?', `Được, bắt đầu từ ${SEASONS[near].name} vì gần nhất trên ba trục. Thử từng màu cạnh gương mặt trước khi mua.`],
  ];
}
export const mistakes = (id) => PAIRS.filter((p) => p.includes(id)).map((p) => { const o = p[0] === id ? p[1] : p[0], { axis, d } = compare(id, o), word = AXIS[axis][d[axis] > 0 ? 1 : 2]; return `Xếp nhầm sang ${SEASONS[o].name}. ${SEASONS[id].name} ${word}, nên thử trục ${AXIS[axis][0].toLowerCase()} trước.`; });

export const PAIRS = [['xuan_trong', 'dong_trong'], ['xuan_trong', 'xuan_am'], ['xuan_sang', 'xuan_trong'], ['xuan_sang', 'xuan_am'], ['xuan_sang', 'ha_sang'], ['xuan_am', 'thu_am'], ['ha_sang', 'ha_lanh'], ['ha_sang', 'ha_diu'], ['ha_lanh', 'ha_diu'], ['ha_lanh', 'dong_lanh'], ['ha_diu', 'thu_diu'], ['ha_lanh', 'dong_sau'], ['thu_diu', 'thu_am'], ['thu_diu', 'thu_sau'], ['thu_am', 'thu_sau'], ['thu_sau', 'dong_sau'], ['dong_sau', 'dong_lanh'], ['dong_lanh', 'dong_trong'], ['dong_sau', 'dong_trong'], ['xuan_am', 'thu_diu']];
export const AXIS = [['Ấm lạnh', 'ấm hơn', 'lạnh hơn'], ['Sáng sâu', 'sáng hơn', 'sâu hơn'], ['Trong dịu', 'trong hơn', 'dịu hơn']];
const LOOK = ['Hai màu cùng họ, một ấm một lạnh. Xem quầng mắt và viền môi: bên đúng làm da đều màu, bên sai làm da vàng hoặc xám.', 'Hai màu cùng họ, khác độ sáng. Xem đường hàm: màu quá sâu kéo bóng xuống mặt, màu quá sáng làm mặt nhạt.', 'Hai màu cùng họ, khác độ rực. Xem mắt đi đâu trước: vào khuôn mặt là đúng, vào áo là màu quá rực.'];
export function compare(a, b) {
  const A = SEASONS[a], B = SEASONS[b], d = A.at.map((v, k) => v - B.at[k]), axis = [0, 1, 2].reduce((m, k) => (Math.abs(d[k]) > Math.abs(d[m]) ? k : m), 0);
  const of = (x) => { const v = labOfHex(x.hex); return [v[2], v[0], chromaOf(v)]; };
  // Hai màu cùng họ, khác nhau nhiều trên trục quyết định và ít trên hai trục còn lại
  let test, best = -Infinity;
  const pick = (z) => [...z.face, ...z.accent, ...z.more];
  for (const x of pick(A)) for (const y of pick(B)) { const turn = hueGap(x.hex, y.hex), p = of(x), q = of(y), lead = (p[axis] - q[axis]) * Math.sign(d[axis]); if (lead <= 0 || turn > 60) continue; const s = Math.min(lead, 35) - 0.6 * [0, 1, 2].filter((k) => k !== axis).reduce((t, k) => t + Math.abs(p[k] - q[k]), 0) - (axis ? turn * 0.6 : 0); if (s > best) { best = s; test = [x, y]; } }
  const [name, up, down] = AXIS[axis];
  return { axis, test, d, text: `Trục ${name.toLowerCase()} quyết định: ${A.name} ${d[axis] > 0 ? up : down}, ${B.name} ${d[axis] > 0 ? down : up}.`, how: LOOK[axis] };
}

// Phong cách tiệm cận: khi hai nhánh gần bằng nhau, chỉ ra nên bắt đầu từ đâu và nhìn gì để tự nhận định
export function nearStyle(a, b, margin) {
  const A = SEASONS[a], B = SEASONS[b], c = compare(a, b), far = (x) => Math.min(...fullPalette(b).map((y) => Math.hypot(...labOfHex(x.hex).map((v, k) => v - labOfHex(y.hex)[k]))));
  const shared = fullPalette(a).map((x) => [far(x), x]).sort((x, y) => x[0] - y[0]).slice(0, 4).map((x) => x[1]);
  const sign = (s, x) => ({ hex: x.hex, name: x.name, text: `Nghiêng về ${s.name} khi ${x.name.toLowerCase()} làm da đều màu hơn. Hướng màu: ${s.look}.` });
  return { shared, signs: [sign(A, c.test[0]), sign(B, c.test[1])], how: c.how,
    text: `${margin < 0.12 ? `Số đo nằm ở giữa ${A.name} và ${B.name}, chỉ chênh ${vn(margin, 3)}. ` : `Số đo gần ${A.name} hơn ${B.name}, nhưng còn điểm cần xem lại. `}Hãy bắt đầu từ ${A.name}: ${A.look}. ${c.text}` };
}

const grid = (list, cls = '') => el('div', { className: `tiles ${cls}` }, ...list.map((x) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex }))));
const bars = (id, n) => el('span', { className: 'bars' }, ...SEASONS[id].face.slice(0, n).map((x) => tint(x.hex)));
const h = (t, text) => duo(t, text), tag = (textContent) => el('p', { className: 'tag', textContent });
const two = (id) => SEASONS[id].name.replace(' ', ' |');
const link = (textContent, onclick, cls = 'link') => el('button', { type: 'button', className: cls, textContent, onclick });

// page: '' thư viện, 'xuan_sang' một nhánh, 'xuan_sang~ha_sang' một cặp
export function renderPalettes(root, page, open) {
  const [a, b] = page.split('~').filter((x) => SEASONS[x]), title = (t) => duo('h1', t, { tabIndex: -1 });
  const back = link(b ? 'Tất cả các cặp' : 'Mười hai mùa màu', () => open(b ? 'so-sanh' : ''));
  if (a && b) {
    const c = compare(a, b), side = (id, x) => el('div', {}, h('h2', SEASONS[id].name), h('p', `${about(id).tone}, ${about(id).contrast}`), grid(fullPalette(id), 'six'), link('Xem bảng đầy đủ', () => open(id)));
    root.replaceChildren(back, tag('So sánh hai nhánh'), title(`${SEASONS[a].name} |hay ${SEASONS[b].name}?`), el('p', { className: 'lead', textContent: c.text }),
      el('div', { className: 'duel' }, ...c.test.map((x, i) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: `Đại diện ${SEASONS[[a, b][i]].name}, ${x.hex}` })))),
      h('h3', 'Thử hai màu này cạnh gương mặt'), h('p', c.how),
      h('h3', 'Khác nhau trên ba trục'), el('dl', { className: 'verdict' }, ...AXIS.map(([name, up, down], k) => el('div', {}, h('dt', `${name}, chênh ${vn(Math.abs(c.d[k]), 1)}`), h('dd', Math.abs(c.d[k]) < 0.15 ? 'Gần như bằng nhau' : `${SEASONS[a].name} ${c.d[k] > 0 ? up : down}`)))),
      el('div', { className: 'pal versus' }, side(a), side(b)));
  } else if (a) {
    const s = SEASONS[a], t = about(a);
    root.replaceChildren(back, el('div', { className: 'season' }, el('div', { className: 'stripes' }, ...[...s.base.slice(0, 2), ...s.face].map((x) => tint(x.hex))), el('div', {}, tag('Nhánh màu'), title(two(a)), h('p', `${s.en}. ${t.tone}, ${t.contrast}`), el('p', { className: 'line', textContent: t.line }), h('p', `Hướng màu ${s.look}. ${FAMILIES.find(([, ids]) => ids.includes(a))[2]}`), h('p', `Kim loại: ${s.metal.toLowerCase()}.`))),
      h('h2', 'Mười hai màu |nên dùng.'), grid(fullPalette(a), 'six tall'),
      el('div', { className: 'halves' }, el('div', {}, h('h3', 'Điểm nhấn'), grid([...s.accent, ...s.more])), el('div', {}, h('h3', 'Màu nền'), grid(s.base))),
      h('h2', 'Cách |mặc.'), h('p', t.text), el('div', { className: 'combos' }, ...combosFor(a, t.contrast.endsWith('cao') ? 'high' : t.contrast.endsWith('thấp') ? 'low' : 'medium').map((x) => el('div', {}, el('div', {}, tint(x.top.hex), tint(x.base.hex)), h('b', `${x.top.name}, ${x.base.name.toLowerCase()}`)))),
      el('h2', { id: 'vai' }, el('span', { className: 'run', textContent: 'Chất liệu' }), ' ', el('em', { textContent: 'nên chọn.' })), h('p', 'Bấm một màu để nhuộm thử cả bốn mẫu. Ba mẫu đầu hợp với nhánh này, mẫu cuối để đối chiếu.'), fabricPicker(a), el('p', { className: 'source', textContent: FABRIC_NOTE }), link('Xem cả mười hai nhánh và nguồn gốc sợi', () => open('vai')),
      h('h2', 'Màu |để xa mặt.'), h('p', 'Nếu thích, dùng ở quần, giày hoặc túi.'), el('div', { className: 'tiles six tall far-list' }, ...farColors(a).map((x) => { const w = whyFar(a, x); return el('div', {}, tint(x.hex), h('b', x.name), h('small', x.hex), h('p', `${w.reason}.${w.swap ? ` Thay bằng ${w.swap.name.toLowerCase()}.` : ''}`)); })),
      h('h2', 'Năm món |cần chọn đúng màu.'), el('dl', { className: 'essentials' }, ...essentials(a).map(([k, v]) => el('div', {}, h('dt', k), h('dd', v)))),
      h('h2', 'Lỗi |thường gặp.'), el('ul', { className: 'plain' }, ...mistakes(a).map((x) => h('li', x))),
      h('h2', 'Dễ |nhầm với.'), el('div', { className: 'pairlist' }, ...PAIRS.filter((p) => p.includes(a)).map((p) => pair(p, open))),
      h('h2', 'Hỏi |nhanh.'), el('div', { className: 'faq' }, ...quick(a).map(([q, t]) => el('details', {}, h('summary', q), h('p', t)))),
      el('div', { className: 'act' }, h('p', `Trang này là màu tiêu biểu của ${s.name}. Kết luận cho từng khách cần số đo từ ảnh và khăn thử.`), link('Phân tích ảnh khách', () => open(null), 'btn')),
      h('h2', 'Các |nhánh khác.'), el('div', { className: 'cards' }, ...Object.keys(SEASONS).filter((x) => x !== a).toSorted((x, y) => gap(a, x) - gap(a, y)).slice(0, 6).map((id) => card(id, open))));
  } else if (page === 'bang') {
    root.replaceChildren(tag('Mười hai nhánh, mỗi nhánh mười hai màu'), title('Bảng |màu.'), el('p', { className: 'lead', textContent: 'Mỗi nhánh có mười hai màu nên dùng, nhóm nên để xa mặt, gợi ý son và cách phối. Đây là quy ước nghề, dùng để đối chiếu và tập nhận màu.' }),
      ...FAMILIES.map(([name, ids, line]) => el('section', { className: 'family' }, h('h2', name.replace(' ', ' |') + '.'), h('p', line), el('div', { className: 'cards' }, ...ids.map((id) => card(id, open))))));
  } else if (page === 'vai') {
    root.replaceChildren(tag('Màu và chất liệu'), title('Chọn vải |theo màu của bạn.'), el('p', { className: 'lead', textContent: 'Cùng một màu, đổi bề mặt vải là màu trông khác đi. Mỗi nhánh có ba loại vải nên tìm và một bề mặt nên để xa mặt.' }), ...fabricPage((id, at) => { open(id); document.getElementById(at)?.scrollIntoView(); }));
  } else if (page === 'so-sanh') {
    root.replaceChildren(tag('So sánh nhánh màu'), title('Thật ra |là nhánh nào?'), el('p', { className: 'lead', textContent: 'Hai nhánh cạnh nhau rất dễ nhầm. Mỗi cặp dưới đây có trục quyết định và hai màu vải để phân định.' }), el('div', { className: 'pairlist' }, ...PAIRS.map((p) => pair(p, open))));
  } else if (page === 'sao') {
    const have = WEB && fetch('anh/nguoi-noi-tieng/co-san.json').then((r) => r.json()).catch(() => []); // bản web chỉ gọi những ảnh đã có
    const people = starList(), fig = (x) => { const file = `${slug(x.name)}.jpg`, img = el('img', { alt: x.name, loading: 'lazy', onerror: () => img.remove() }), load = () => { img.src = `anh/nguoi-noi-tieng/${file}`; }; if (WEB) { img.hidden = true; have.then((l) => { if (l.includes(file)) { img.hidden = false; load(); } else img.remove(); }); } else load(); return el('span', { className: 'face' }, ...fullPalette(x.id).slice(0, 9).map((c) => tint(c.hex)), img); };
    const cards = people.map((x) => { const n = el('button', { type: 'button', onclick: () => open(x.id) }, fig(x), h('b', x.name), el('small', { textContent: SEASONS[x.id].name })); n.dataset.star = slug(x.name); return n; }), slots = cards.map((n) => el('div', { className: 'star' }, n));
    root.replaceChildren(tag('Màu của người nổi tiếng'), title('Họ thuộc |nhánh màu nào?'), el('p', { className: 'lead', textContent: 'Mỗi người được xếp vào một trong mười hai nhánh, kèm bảng màu tiêu biểu của nhánh đó. Bấm vào một người để xem bảng đầy đủ, rồi đo thử trên ảnh của bạn.' }), tag(`${people.length} người, xếp theo tên`), el('div', { className: 'stars' }, ...slots), el('p', { className: 'source', textContent: STARS_NOTE }));
    fetch('anh/nguoi-noi-tieng/nguon-anh.txt').then((r) => (r.ok ? r.text() : '')).then((t) => { const c = readCredits(t); for (const n of cards) if (c[n.dataset.star]) n.append(el('small', { textContent: 'Ảnh: ' + c[n.dataset.star] })); }).catch(() => {});
    // Trên máy của chủ ứng dụng: thêm ảnh ngay dưới từng người
    if (!WEB) fetch('api/mode').then((r) => r.json()).then((d) => { if (d.local) slots.forEach((s, i) => s.append(addPhoto(cards[i].dataset.star, people[i].name, () => renderPalettes(root, page, open)))); }).catch(() => {});
  } else {
    root.replaceChildren(tag('Hệ mười hai nhánh'), title('Mười hai |mùa màu.'), el('p', { className: 'lead', textContent: 'Mười hai nhánh được xếp theo sắc da ấm hay lạnh, độ tương phản và độ sâu. Chọn nhánh giống bạn nhất để đọc, hoặc đo từ một tấm ảnh.' }),
      ...FAMILIES.map(([name, ids]) => el('section', { className: 'family' }, h('h2', name.replace(' ', ' |') + '.'), el('div', { className: 'slim' }, ...ids.map((id) => el('button', { type: 'button', onclick: () => open(id) }, el('span', { className: 'four' }, ...SEASONS[id].face.map((x) => tint(x.hex))), el('span', {}, h('b', SEASONS[id].name), el('small', { textContent: `${about(id).tone}, ${about(id).contrast}` }))))))));
  }
}
function addPhoto(id, name, done) {
  const pick = el('input', { type: 'file', accept: 'image/*' }), credit = el('input', { type: 'text', maxLength: 200, placeholder: 'Tác giả, giấy phép, nơi tải' }), msg = el('small', { className: 'say' }), save = el('button', { type: 'button', className: 'btn small', textContent: 'Lưu ảnh' }), form = el('div', { className: 'credit-in', hidden: true }, credit, save);
  credit.setAttribute('aria-label', `Nguồn ảnh của ${name}`); msg.setAttribute('role', 'status');
  pick.onchange = () => { if (!pick.files[0]) return; form.hidden = false; msg.textContent = `Đã chọn ${pick.files[0].name}. Ghi nguồn rồi lưu.`; credit.focus(); };
  save.onclick = async () => {
    if (credit.value.trim().length < 5) { msg.textContent = 'Hãy ghi tác giả và giấy phép, ví dụ: Jane Doe, CC BY 4.0, Wikimedia Commons.'; return credit.focus(); }
    save.disabled = true; msg.textContent = 'Đang lưu.';
    try {
      const bmp = await createImageBitmap(pick.files[0], { imageOrientation: 'from-image' }).catch(() => { throw new Error('Không mở được ảnh này. Hãy dùng JPG hoặc PNG.'); }), k = Math.min(1, 900 / bmp.width), c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); const body = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
      const res = await fetch(`api/stars/photo?${new URLSearchParams({ slug: id, credit: credit.value.trim() })}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body }); if (!res.ok) throw new Error((await res.json()).error);
      const y = scrollY; done(); scrollTo(0, y);
    } catch (e) { msg.textContent = e.message; save.disabled = false; }
  };
  return el('div', { className: 'add' }, el('label', { className: 'btn small line file' }, pick, 'Thêm hoặc đổi ảnh'), form, msg);
}
export const card = (id, open) => { const t = about(id); return el('button', { type: 'button', className: 'card', onclick: () => open(id) }, h('b', two(id)), h('small', t.line), mini(fullPalette(id)), h('span', `${t.tone}, ${t.contrast}`)); };
const pair = ([a, b], open) => el('button', { type: 'button', onclick: () => open(`${a}~${b}`) }, bars(a, 3), bars(b, 3), el('span', { textContent: `${SEASONS[a].name} và ${SEASONS[b].name}` }));
