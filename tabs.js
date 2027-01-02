// Sáu tab phân tích. Mỗi lần dữ liệu đổi thì vẽ lại tab đang mở và trả con trỏ về đúng nút vừa bấm.
import { SEASONS, TESTS, GOALS, TRAITS, colorsOf, messageColor, lookFor } from './seasons.js';
import { el, duo, WEB } from './dom.js';
import { nearStyle } from './palettes.js';
import { adviceOf } from './analysis.js';
import { fabricBlock } from './fabric.js';
import { AXES } from './drape.js';
import { EVIDENCE } from './evidence.js';
import { LEVEL_NAMES, CASE_NAMES } from './check.js';
import { hueOf, itaOf, itaGroup, hexOfLab, labOfHex, ranking, sensitivity, vn } from './indices.js';
import { contrastOf, hairLab, guideFor, combosFor, headline, summary } from './guide.js';
import { faceColors, traitsOf, labWords, outfitsFor, makeupFor } from './look.js';
import { seasonWheel, huePlane, lightnessLadder, axes, rankBars, paletteMap, askFor } from './charts.js';

export { el };
const p = (textContent, className = 'quiet') => el('p', { className, textContent }), h2 = (text) => duo('h2', text), h3 = (textContent) => el('h3', { textContent });
const small = () => { const w = document.getElementById('tab-body')?.clientWidth; return w ? w < 620 : innerWidth < 600; };
// Chọn số cột cho hẹp, vừa, rộng sao cho hàng cuối trống ít ô nhất
export const columns = (n) => [[4, 3], [6, 5, 7], [9, 8, 10, 7]].map((list) => list.map((c) => [c, (c - n % c) % c]).sort((a, b) => a[1] - b[1])[0][0]);
const fit = (n) => columns(n).map((c, i) => `--c${i}:${c}`).join(';');
const chart = (innerHTML) => el('div', { className: 'chart', innerHTML });
const btn = (key, props, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; return b; };
const press = (b, on) => { b.setAttribute('aria-pressed', !!on); return b; };
const ink = (hex) => (labOfHex(hex)[0] < 58 ? '#fff' : '#1c1c1c');
const cells = (tag, list) => el('tr', {}, ...list.map((x) => el(tag, {}, x)));
const table = (head, rows) => el('div', { className: 'tw' }, el('table', {}, el('thead', {}, cells('th', head)), el('tbody', {}, ...rows.map((r) => cells('td', r)))));
const chips = (name, options, value, pick) => el('div', { className: 'chips' }, ...Object.entries(options).map(([v, t]) => press(btn(`${name}:${v}`, { textContent: t, onclick: () => pick(v) }), v === value)));
const asks = (defs, values, pick) => el('div', { className: 'asks' }, ...Object.entries(defs).map(([k, d]) => el('fieldset', {}, el('legend', { textContent: d.q }), chips(k, d.o, values[k], (v) => pick(k, v)))));
const words = (list) => el('dl', { className: 'verdict' }, ...list.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
const tiles = (list, big) => el('div', { className: big ? 'tiles measured' : 'tiles' }, ...list.map((x) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex }))));
const tint = (hex) => el('i', { style: `background:${hex}` });

// Khối đọc thêm khi hai nhánh gần nhau: bắt đầu từ đâu, màu nào hợp cả hai, dấu hiệu nào nghiêng về bên nào
function near(c, checked, act) {
  const r = ranking(c.m, c.tests), n = nearStyle(checked.primary, checked.secondary, r[1].d - r[0].d), A = SEASONS[checked.primary].name, B = SEASONS[checked.secondary].name, more = (t, page) => el('button', { type: 'button', className: 'link', textContent: t, onclick: () => act.palette(page) });
  return [el('div', { className: 'near' }, h3('Phong cách tiệm cận'), p(n.text), el('div', { className: 'halves' }, el('div', {}, h3('Màu hợp cả hai nhánh'), tiles(n.shared)), el('div', {}, h3('Dấu hiệu để nhận định'), ...n.signs.map((x) => el('div', { className: 'sign' }, tint(x.hex), p(x.text))))), p(n.how),
    el('div', { className: 'btns' }, more(`Đọc về ${A}`, checked.primary), more(`Đọc về ${B}`, checked.secondary), more('So hai nhánh', `${checked.primary}~${checked.secondary}`)))];
}

export function renderTabs(root, act) {
  let now = 0;
  const bar = el('div', { className: 'tabs' }), body = el('section'); bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Các phần phân tích'); body.id = 'tab-body'; body.setAttribute('role', 'tabpanel');

  const TABS = [
    ['Kết luận', (c, a) => {
      const { checked } = a, todo = checked.findings.find((f) => f.status !== 'ok'), s = SEASONS[checked.primary], b = SEASONS[checked.secondary], [t1, t2, t3] = traitsOf(a.result);
      // Bấm một ô màu để mặc thử lên ảnh lớn
      const wear = (list, tag, key) => el('div', { className: 'tiles tap fit', style: fit(list.length) }, ...list.map((x) => press(btn(`${key}:${x.name}`, { disabled: !c.layer, onclick: () => act.stage({ ...x, side: tag }, c.stage.b) }, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex })), c.stage?.a.hex === x.hex && c.stage.a.side === tag)));
      return [duo('h1', headline(checked, checked.confidence).replace(', ', ', |').replace(/^([^,|]+) ([^ ,|]+)$/, '$1 |$2')), p(summary(c.m, checked, c.tests), 'lead'),
        words([['Độ chắc', LEVEL_NAMES[checked.confidence]], ['Ấm lạnh', t1], ['Sáng sâu', t2], ['Trong dịu', t3]]),
        ...(['open', 'low'].includes(checked.confidence) ? near(c, checked, act) : []),
        h3('Màu trên gương mặt khách'), tiles(faceColors(c.m, c.tests), true),
        h3(`Nên đặt gần mặt, bảng ${s.name}`), p('Bấm một màu để mặc thử lên ảnh.'), wear([...s.face, ...s.accent, ...s.more], s.name, 'near'),
        el('div', { className: 'halves' }, el('div', {}, h3('Màu nền hằng ngày'), wear(s.base, s.name, 'base')), el('div', {}, h3('Để xa mặt'), wear(s.avoid, 'Để xa mặt', 'far'))),
        h3(`Có thể mượn từ ${b.name}`), p('Nhánh gần thứ hai. Thử trên da trước khi dùng.'), wear(b.face, b.name, 'lend'),
        el('div', { className: 'btns' }, btn('pal', { className: 'btn small line', textContent: `Bảng ${s.name} đầy đủ`, onclick: () => act.palette(checked.primary) }), btn('duel', { className: 'btn small line', textContent: `So ${s.name} với ${b.name}`, onclick: () => act.palette(`${checked.primary}~${checked.secondary}`) })),
        el('div', { className: 'act' }, el('p', { textContent: todo ? todo.action : `So khăn của ${SEASONS[checked.primary].name} với ${SEASONS[checked.secondary].name} dưới ánh sáng ban ngày để xác nhận.` }), btn('go3', { className: 'btn', textContent: 'Mở khăn thử', onclick: () => go(3, true) })),
        h3('Kết quả thử trên da thật'), p('Thử vải thật được tính nặng hơn ảnh. Đổi câu trả lời thì kết luận tính lại ngay. Nhóm tóc do máy đoán từ ảnh, sửa nếu sai.'), el('div', { style: 'margin-top:20px' }, asks(TESTS, c.tests, (k, v) => act.set({ tests: { ...c.tests, [k]: v } })))];
    }],
    ['Ba trục', (c, { result, checked }) => {
      const s = [SEASONS[checked.primary], SEASONS[checked.secondary]], names = { left: 'Má trái', right: 'Má phải', forehead: 'Trán', neck: 'Cổ' }, list = Object.entries(names).filter(([k]) => c.m.regions[k]).map(([k, name]) => ({ name, lab: c.m.regions[k], hex: hexOfLab(c.m.regions[k]) }));
      const rank = ranking(c.m, c.tests), far = ['ấm lạnh', 'sáng sâu', 'trong dịu'].map((n, i) => [n, Math.abs(s[0].at[i] - s[1].at[i])]).sort((x, y) => y[1] - x[1])[0][0];
      return [h2(`Trục ${far} |phân biệt ${s[0].name} và ${s[1].name}`), p('Ba con số đo từ da quyết định phần lớn kết luận.'),
        el('div', { className: 'lab' }, ...labWords(c.m).map((x) => el('div', {}, el('span', { textContent: x.axis }), el('b', { textContent: x.word }), el('p', { textContent: x.text }), el('small', { textContent: `Đo được ${x.value}` })))),
        h3('Vị trí trên vòng mười hai nhánh'), p('Chấm càng to, nhánh càng gần số đo.'), el('div', { className: 'wheel chart', innerHTML: seasonWheel(rank, small()) }),
        h3('Vị trí trên ba trục'), p('Chấm tròn là khách. Vạch đứng là vị trí quy ước của hai nhánh gần nhất.'),
        chart(axes([result.warmth, result.light, result.clarity], s, hexOfLab([c.m.L, c.m.a, c.m.b]), small())),
        h3('Khoảng cách tới mười hai nhánh'), p('Thanh càng ngắn, nhánh càng gần số đo.'), chart(rankBars(rank.map((x) => ({ name: SEASONS[x.id].name, d: x.d })), small())),
        h3('Sắc da theo từng vùng'), chart(huePlane(list, small())), h3('Số đo gốc'),
        table(['Vùng', 'L*', 'a*', 'b*', 'Góc sắc', 'ITA', 'Nhóm ITA'], list.map((x) => [el('span', {}, tint(x.hex), x.name), ...x.lab.map((v) => vn(v)), vn(hueOf(x.lab)) + '°', vn(itaOf(x.lab), 0) + '°', itaGroup(itaOf(x.lab))]))];
    }],
    ['Tương phản', (c) => {
      const k = contrastOf(c.m, c.tests), f = c.m.features || {}, skin = [c.m.L, c.m.a, c.m.b], hair = hairLab(c.m, c.tests);
      const parts = [['Tóc', hair], ['Mắt', f.eye || [c.m.eyeL, 0, 0]], ['Mày', f.brow], ['Môi', f.lip], ['Da', skin]].filter(([, v]) => v).map(([name, v]) => ({ name, L: v[0], hex: hexOfLab(v) }));
      return [h2(`Da chênh ${vn(k.gap, 0)} bậc sáng, |tương phản ${k.name}`), p('Mỗi mẫu đặt đúng độ sáng L* của nó. Theo quy ước nghề, khoảng cách càng rộng thì gương mặt càng chịu được phối sáng tối mạnh.'),
        chart(lightnessLadder(parts, 'Tóc', 'Da', small())), h3('Cách dùng khi phối'), p({ high: 'Chênh độ sáng trên 40 bậc giữa hai món chính. Trang sức cỡ nổi bật.', medium: 'Chênh độ sáng khoảng 25 đến 40 bậc giữa hai món chính. Trang sức cỡ vừa.', low: 'Phối các màu gần nhau về độ sáng, chênh dưới 25 bậc. Trang sức nhỏ, nét mảnh.' }[k.level]), p('Khách nhuộm tóc sang độ sáng khác thì đo lại phần này.')];
    }],
    ['Khăn thử', (c, a) => {
      const out = [h2('Mười cặp màu, |trên cùng một gương mặt'), p('Bấm một cặp để đưa lên ảnh lớn, rồi đổi qua lại giữa hai màu. Gương mặt giữ nguyên, chỉ cân trắng khi ảnh có giấy trắng.'), p('Màu màn hình lệch so với vải thật, nên dùng để chọn cặp khăn rồi thử lại dưới ánh sáng ban ngày.')];
      if (!c.layer) return [...out, p(c.layerError || 'Đang tách trang phục khỏi ảnh. Lần đầu có thể mất vài giây.', 'msg')];
      for (const x of AXES) out.push(h3(`${x.a} hay ${x.b.toLowerCase()}`), p(askFor(x.id)), el('div', { className: 'pairs' }, ...x.pairs.map((q) => {
        const on = c.stage?.a.hex === q.a.hex && c.stage?.b.hex === q.b.hex, rate = el('div', { className: 'rate' }); rate.setAttribute('role', 'group'); rate.setAttribute('aria-label', `Chấm cặp ${q.a.name} và ${q.b.name}`);
        for (const [v, t] of [['a', `Khăn ${x.a.toLowerCase()}`], ['same', 'Như nhau'], ['b', `Khăn ${x.b.toLowerCase()}`]]) rate.append(press(btn(`${q.id}:${v}`, { textContent: t, onclick: () => act.set({ drapes: { ...c.drapes, [q.id]: c.drapes[q.id] === v ? undefined : v } }) }), c.drapes[q.id] === v));
        return el('div', {}, press(btn(`pair:${q.id}`, { className: 'pair', onclick: () => act.stage({ ...q.a, side: x.a }, { ...q.b, side: x.b }) }, act.thumb(q.a.hex), act.thumb(q.b.hex), el('span', { textContent: `${q.a.name}, ${x.a.toLowerCase()}` }), el('span', { textContent: `${q.b.name}, ${x.b.toLowerCase()}` })), on), rate);
      })));
      out.push(h3('Phiếu khăn'), p(a.sheet ? `Phiếu khăn nghiêng về ${SEASONS[a.sheet.primary].name}, kế đến ${SEASONS[a.sheet.secondary].name}. ${a.sheet.primary === a.checked.primary ? 'Trùng với số đo ảnh.' : `Số đo ảnh cho ${SEASONS[a.checked.primary].name}. Khi khác nhau, tin khăn thật.`}` : 'Chấm ít nhất hai cặp ở mỗi trục để xem phiếu khăn nghiêng về nhánh nào.'), h3('So hai nhánh gần nhất'));
      const [i, j] = [a.checked.primary, a.checked.secondary];
      const pal = (id, slot) => el('div', {}, el('h4', { textContent: SEASONS[id].name }), el('div', { className: 'sw' }, ...colorsOf(id).map((x) => press(btn(`${slot}:${x.name}`, { textContent: x.name, style: `background:${x.hex};color:${ink(x.hex)}`, onclick: () => { const v = { ...x, side: SEASONS[id].name }; act.stage(slot === 'a' ? v : c.stage.a, slot === 'b' ? v : c.stage.b, slot); } }), c.stage?.[slot].hex === x.hex && c.stage[slot].side === SEASONS[id].name))), p(`Để xa mặt: ${SEASONS[id].avoid.map((x) => x.name.toLowerCase()).join(', ')}.`, 'far'));
      return [...out, el('div', { className: 'pal' }, pal(i, 'a'), pal(j, 'b')), chart(paletteMap({ name: SEASONS[i].name, colors: colorsOf(i) }, { name: SEASONS[j].name, colors: colorsOf(j) }, c.m.L, small()))];
    }],
    ['Ứng dụng', (c, a) => {
      const { checked } = a, said = adviceOf(c, a), id = checked.primary, k = contrastOf(c.m, c.tests), g = c.goals, mc = g.trait && messageColor(id, g.trait), full = Object.keys(GOALS).every((x) => g[x]), look = full && lookFor(id, g), all = colorsOf(id);
      return [h2('Bốn bộ phối |trên chính ảnh của khách'), p('Màu áo trong ảnh là màu gần mặt. Dải dưới là nền, gần mặt và nhấn.'),
        el('div', { className: 'outfits' }, ...outfitsFor(id).map((o) => btn('fit:' + o.name, { onclick: () => act.stage({ ...o.near, side: o.name }, act.client().stage.b) }, c.layer ? act.thumb(o.near.hex) : tint(o.near.hex), el('span', { className: 'strip' }, tint(o.main.hex), tint(o.near.hex), tint(o.accent.hex)), el('b', { textContent: o.name }), el('small', { textContent: `${o.near.name}, nền ${o.main.name.toLowerCase()}, nhấn ${o.accent.name.toLowerCase()}` })))),
        h3(`Chất liệu hợp với ${SEASONS[id].name}`), p('Bấm một màu để nhuộm thử bốn mẫu vải. Áo trong ảnh lớn đổi theo cùng màu. Ghép vải với nhánh là quy ước nghề.'), fabricBlock(id, { hex: c.stage?.a.hex, need: c.need }, (x) => act.stage({ ...x, side: SEASONS[id].name }, act.client().stage.b, 'a', false), (need) => act.set({ need })),
        h3('Bản đồ trang điểm'), p('Mã màu để đối chiếu tại quầy. Đây là quy ước nghề, thử trên da trước khi mua.'),
        el('div', { className: 'makeup' }, ...makeupFor(id, c.m).map((r) => el('div', {}, el('div', {}, el('b', { textContent: r.name }), el('p', { textContent: r.note })), tiles(r.shades)))),
        h3('Khách muốn người khác cảm nhận nét nào trước?'), p('Nét tính cách do khách chọn. Ứng dụng không suy ra tính cách từ gương mặt hay từ nhánh màu. Liên tưởng màu là xu hướng chung, có thể khác ở từng người.'),
        el('div', { style: 'margin-top:24px' }, asks(GOALS, g, (x, v) => { act.set({ goals: { ...g, [x]: v } }); if (x === 'trait') { const m = messageColor(id, v); act.stage({ ...m, side: SEASONS[id].name }, act.client().stage.b, 'a', false); } })),
        mc && el('div', { className: 'msgc' }, tint(mc.hex), el('div', {}, el('b', { textContent: mc.name }), p(`Màu của bảng ${SEASONS[id].name} dành cho nét ${TRAITS[g.trait].toLowerCase()}. Đặt ở áo, khăn hoặc phụ kiện gần mặt.`))),
        look && h3('Bộ phối cho dịp này'), look && el('div', { className: 'look' }, ...[['60% nền', look.main, 'occasion'], ['30% gần mặt', look.near, 'trait'], ['10% nhấn', look.accent, 'mood']].map(([t, x, q]) => el('div', {}, tint(x.hex), el('b', { textContent: t }), x.name, el('br'), GOALS[q].o[g[q]]))),
        full && !WEB && h3('Lời tư vấn'), full && !WEB && (said ? advice(said, all) : el('div', {}, p('AI Personal Colour viết lời tư vấn từ số đo và các câu trả lời, không nhận ảnh hay tên khách.'), act.codeField(), el('div', { className: 'btns' }, btn('advise', { className: 'btn', textContent: c.advising ? 'Đang viết' : 'Viết lời tư vấn', disabled: c.advising, onclick: act.advise })), p(c.adviceMsg || '', 'msg'))),
        h3(`Chín nhóm ứng dụng cho nhánh ${SEASONS[id].name}`), el('ul', { className: 'groups' }, ...guideFor(id, k.level).map(([t, v]) => el('li', {}, el('b', { textContent: t }), el('span', { textContent: v })))),
        h3('Ba cặp phối'), el('div', { className: 'combos' }, ...combosFor(id, k.level).map((x) => el('div', {}, el('div', {}, el('span', { style: `background:${x.base.hex}` }), el('span', { style: `background:${x.top.hex}` })), `${x.top.name}, ${x.base.name.toLowerCase()}. Chênh ${vn(x.gap, 0)} bậc sáng. ${x.advice}`))),
        h3('Thẻ màu mang theo'), p('Chạm một màu để phóng kín màn hình và đặt cạnh món đồ tại cửa hàng.'), el('div', { className: 'sw wide fit', style: `margin-top:12px;${fit(all.length)}` }, ...all.map((x, n) => btn(`card:${n}`, { textContent: x.name, style: `background:${x.hex};color:${ink(x.hex)}`, onclick: () => act.full(all, n) })))];
    }],
    ['Kiểm tra', (c, a) => {
      const { checked } = a, bad = checked.findings.filter((f) => f.status !== 'ok'), list = [...bad, ...checked.findings.filter((f) => f.status === 'ok')], cases = sensitivity(c.m, c.tests);
      const line = (label, strong, text, warn) => el('li', { className: warn ? 'bad' : '' }, el('div', { className: 'st' }, el('span', { textContent: label })), el('p', {}, el('strong', { textContent: strong + (text ? '. ' : '') }), text));
      const field = (k, label, tag) => { const i = el(tag, { value: c.expert[k] || '', maxLength: k === 'name' ? 120 : 600, oninput: () => { c.expert[k] = i.value; act.edited(); } }); i.dataset.k = 'expert:' + k; return el('label', { className: 'field' }, el('span', { textContent: label }), i); };
      return [h2(bad.length ? `${checked.findings.length} phép kiểm tra, |${bad.length} điểm cần chuyên gia xem` : `${checked.findings.length} phép kiểm tra đều đạt`),
        el('ul', { className: 'checks' }, ...list.map((f) => line({ ok: 'Đạt', warn: 'Cần xem', retake: 'Chụp lại' }[f.status], f.title, f.status === 'ok' && f.action === 'Không cần xử lý.' ? '' : f.action, f.status !== 'ok'))),
        h3('AI Personal Colour rà soát lập luận'), a.reviewed ? (checked.issues.length ? el('ul', { className: 'checks', style: 'margin-top:0' }, ...checked.issues.map((i) => line(i.severity === 'lower' ? 'Hạ độ chắc' : 'Lưu ý', i.problem, '', i.severity === 'lower'))) : p('AI Personal Colour đã đọc lại số đo và lập luận, không nêu thêm nghi vấn.'))
          : WEB ? p('Các kiểm tra ở trên đã chạy ngay trên máy này. Bước AI Personal Colour đọc lại lập luận chỉ có ở bản cài trên máy của chuyên gia.') : el('div', {}, p(c.reviewing ? 'AI Personal Colour đang đọc lại số đo và lập luận.' : c.reviewMsg || 'Chưa qua bước rà soát của AI Personal Colour.'), act.codeField(), el('div', { className: 'btns' }, btn('review', { className: 'btn small', textContent: 'Rà soát với AI Personal Colour', disabled: c.reviewing, onclick: () => act.review() }))),
        h3('Kết luận có đứng vững khi đổi giả định không?'), table(['Giả định', 'Nhánh gần nhất', 'Nhánh thứ hai', 'Cách nhau'], cases.map((x) => [CASE_NAMES[x.id], SEASONS[x.primary].name, SEASONS[x.secondary].name, vn(x.margin, 3)])),
        h3('So nhiều ảnh của cùng khách'), p(c.shots.length ? `Đang so ${c.shots.length + 1} ảnh.` : 'Đo thêm một hai ảnh khác để biết kết quả có lặp lại không.'), el('div', { className: 'btns' }, btn('shot', { className: 'btn small line', textContent: 'Đo thêm ảnh của khách này', onclick: act.addShot })),
        h3('Mỗi kết luận dựa vào đâu'), table(['Kết luận', 'Mức dẫn chứng', 'Nguồn và giới hạn'], Object.values(EVIDENCE).map((e) => [e.claim, el('span', { className: 'grade', textContent: e.grade }), el('span', {}, ...e.sources.flatMap((s) => [el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: s.cite }), ` (${s.sample}). `]), e.limit)])),
        h3('Thông tin khách trên báo cáo'), el('div', { className: 'person' }, ...[['label', 'Họ tên khách', 60], ['age', 'Tuổi', 3]].map(([k, label, max]) => { const i = el('input', { value: c[k] ?? '', maxLength: max, inputMode: k === 'age' ? 'numeric' : 'text', autocomplete: 'off', oninput: () => { c[k] = i.value; act.edited(); } }); i.dataset.k = 'person:' + k; return el('label', { className: 'field' }, el('span', { textContent: label }), i); })),
        h3('Chuyên gia thẩm định'), p('Phần này được in vào trang ký của báo cáo.'), field('note', 'Kết luận sau khi thử khăn', 'textarea'), field('name', 'Họ tên chuyên gia', 'input')];
    }],
  ];

  function advice(d, all) {
    const by = Object.fromEntries(all.map((x) => [x.name, x]));
    return el('div', {}, p(d.tom_tat, ''), h3('Thông điệp'), p(d.thong_diep, ''), h3('Vì sao có kết quả này'), el('ul', { className: 'plain' }, ...d.ly_do.map((t) => el('li', { textContent: t }))),
      ...d.bo_do.flatMap((o) => [h3(o.ten), p(o.mo_ta, ''), el('div', { className: 'look', style: 'margin-top:12px' }, ...[['Nền', o.nen], ['Gần mặt', o.gan_mat], ['Nhấn', o.nhan]].map(([t, n]) => el('div', {}, tint(by[n].hex), el('b', { textContent: t }), n)))]),
      h3('Trang điểm'), p(d.trang_diem, ''), h3('Phụ kiện'), p(d.phu_kien, ''), h3('Bước tiếp theo'), p(d.buoc_tiep, ''), p('Phần này do AI Personal Colour viết.'));
  }

  const buttons = TABS.map(([name], i) => { const b = btn(`tab:${i}`, { textContent: name, onclick: () => go(i) }); b.id = `tab-${i}`; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tab-body'); return b; });
  bar.append(...buttons); root.replaceChildren(bar, body);
  let narrow = small(); new ResizeObserver(() => { if (body.clientWidth && small() !== narrow && root.contains(body)) { narrow = !narrow; update(); } }).observe(body);
  bar.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go((now + d + TABS.length) % TABS.length, true); } };

  function update() {
    const k = document.activeElement?.dataset?.k, inside = body.contains(document.activeElement);
    buttons.forEach((b, i) => { b.setAttribute('aria-selected', i === now); b.tabIndex = i === now ? 0 : -1; }); body.setAttribute('aria-labelledby', `tab-${now}`);
    body.replaceChildren(...TABS[now][1](act.client(), act.analysis()).filter(Boolean));
    if (inside && k) body.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  }
  function go(i, focus) {
    now = i; update(); const top = bar.parentElement.getBoundingClientRect().top + scrollY; if (scrollY > top) scrollTo(0, top);
    if (focus) buttons[i].focus({ preventScroll: true }); bar.scrollLeft = buttons[i].offsetLeft - 60;
  }
  return { update, go };
}
