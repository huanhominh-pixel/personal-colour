// Dựng báo cáo chuyên gia thành một file HTML tự chứa. Ảnh và font nằm trong file, không gọi mạng khi mở.
import { SEASONS, TRAITS, GOALS, fullPalette, colorsOf, messageColor, lookFor } from './seasons.js';
import { AXES } from './drape.js';
import { TUNING } from './color.js';
import { EVIDENCE } from './evidence.js';
import { nearStyle } from './palettes.js';
import { LEVEL_NAMES, CASE_NAMES, LIMITS } from './check.js';
import { bindHtml } from './lines.js';
import { hueOf, chromaOf, itaOf, itaGroup, deltaE, labOfHex, hexOfLab, ranking, sensitivity, vn } from './indices.js';
import { contrastOf, toneOf, hairLab, guideFor, combosFor, headline, summary } from './guide.js';
import { faceColors, traitsOf, labWords, outfitsFor, makeupFor } from './look.js';
import { NEEDS, TRY, fabricsOf } from './fabric.js';
import { esc, seasonWheel, huePlane, lightnessLadder, axes, rankBars, paletteMap, drapeBoard } from './charts.js';

const CSS = `@page{size:A4;margin:0}
:root{--ink:#231c1d;--soft:#65565a;--line:#e3cfc7;--pale:#fbf4f1}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#f0e0d9;color:var(--ink);font:400 13.5px/1.55 Manrope,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
.page{width:210mm;min-height:297mm;margin:24px auto;padding:14mm 18mm 18mm;background:#fff;position:relative;break-after:page}
.page:last-child{break-after:auto}
h1,h2,h3,p,dl,dd,table,figure{margin:0}
h1,h2{font-family:"Noto Serif",Georgia,serif}em{font-weight:300;font-style:normal}h1{font-weight:700;font-size:36px;line-height:1.14;letter-spacing:-.025em;}
h2{font-weight:700;font-size:21.5px;line-height:1.3;letter-spacing:-.02em}h1>*,h2>*{display:inline-block}h3,p,li,dd,td,small,figcaption,.sw span{text-wrap:balance}
h3{font-weight:600;font-size:14.5px;margin:24px 0 8px}
h2+p{margin-top:10px}p{max-width:44em}.soft{color:var(--soft)}b,.tag{font-weight:600}
.src{table-layout:fixed}.src th:nth-child(1){width:25%}.src th:nth-child(2){width:15%}.src td,.src th{padding-top:4px;padding-bottom:4px;font-size:11px;line-height:1.35}td.b{font-weight:600}
.foot{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;gap:10mm;font-size:11px;color:var(--soft)}
.chart{margin-top:16px}svg{display:block;width:100%;height:auto;overflow:visible}
svg text{font:400 11.5px Manrope,"Segoe UI",sans-serif;fill:var(--ink)}svg .s{fill:var(--soft)}svg .b{font-weight:600}
svg .halo{paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th,td{text-align:left;vertical-align:top;padding:6px 12px 6px 0;border-top:1px solid var(--line);font-weight:400;line-height:1.45}
thead th{font-weight:600;border:0}td.n,th.n{text-align:right;white-space:nowrap;padding-right:20px}td.tag{white-space:nowrap}.pill{display:inline-block;padding:1px 9px;border-radius:99px;font-size:11px;line-height:1.4;background:rgb(118 146 122/.16);color:#48604d;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pill.see{background:rgb(201 116 136/.17);color:#87404f}
.dense td,.dense th{padding-top:5px;padding-bottom:5px;font-size:11.5px;line-height:1.4}a{color:inherit}tr,figure,.combo{break-inside:avoid}
.cover{display:grid;grid-template-columns:78mm 1fr;gap:9mm;margin-top:5mm}
.cover img{width:100%;height:104mm;object-fit:cover;object-position:50% 40%;display:block;background:var(--pale)}
.chip{display:flex;height:13mm;margin-top:2px}.chip i{flex:1}.cap{font-size:11px;color:var(--soft);margin-top:6px}
.sw.face{grid-template-columns:repeat(3,1fr);row-gap:6px}.sw.face i{height:11mm}.best{display:grid;grid-template-columns:9fr 2fr;gap:6mm;margin-top:2mm}.best h3{margin-top:8px}.sw.two2{grid-template-columns:1fr 1fr}.best>:first-child .sw{grid-template-columns:repeat(6,1fr);row-gap:6px}.best .sw i{height:13mm}
.lab{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;margin-top:6mm}.lab span,.lab small{display:block;font-size:11px;color:var(--soft)}.lab b{display:block;font-weight:500;font-size:20px}.lab p{font-size:11.5px;line-height:1.4;margin:3px 0}
.nearby{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:10px}.hint{display:grid;grid-template-columns:9mm 1fr;gap:3mm;margin-top:7px;font-size:12px;line-height:1.4}.hint i{height:9mm}.wheel{width:112mm;margin:10px auto 0}.fits{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-top:14px;font-size:11px;line-height:1.35}.fits img,.fits .none{display:block;width:100%;aspect-ratio:5/6;object-fit:cover}.fits .strip{display:grid;grid-template-columns:repeat(3,1fr);height:6mm;margin-bottom:5px}.fits b{font-size:13px;display:block}
.mk{display:grid;grid-template-columns:52mm 1fr;gap:6mm;padding:8px 0;border-top:1px solid var(--line);break-inside:avoid}.mk p{font-size:11px;line-height:1.35}.mk .sw{grid-template-columns:repeat(4,1fr)}.mk .sw i{height:9mm}
.key{display:grid;grid-template-columns:repeat(4,1fr);gap:7mm;margin-top:5mm;border-top:1px solid var(--ink);padding-top:4mm}
.key dt{font-size:12px;color:var(--soft)}.key dd{font-size:22px;font-weight:500;letter-spacing:-.01em}.key small{font-size:11.5px;font-weight:400;letter-spacing:0;display:block;color:var(--soft);line-height:1.4}
.id{display:flex;justify-content:space-between;align-items:flex-start;gap:10mm;margin-bottom:3.5mm}.id dl{display:flex;gap:8mm}.id dt{font-size:11px;color:var(--soft)}.id dd{font-weight:600;overflow-wrap:anywhere}.id dl>:not(:first-child){white-space:nowrap}
.do{background:#f8e6e4;border-radius:4mm;padding:3.4mm 6mm;margin-top:4mm}.cover img{border-radius:4mm}.sw i,.look i,.hint i{border-radius:1.6mm}.two img,.two i{border-radius:3mm}.chip{border-radius:2mm;overflow:hidden}.do p{max-width:none}
.sw{display:grid;grid-template-columns:repeat(9,1fr);gap:2px}.sw i,.look i{display:block;height:13mm}.sw span{display:block;font-size:10px;line-height:1.3;padding-top:4px}.edge{border:1px solid var(--line)}
.row{display:grid;grid-template-columns:27mm 1fr 1fr;gap:6mm;margin-top:6mm;align-items:start}.row b{font-size:14.5px;display:block}.row>div:first-child{font-size:12px;line-height:1.45}
.two{display:grid;grid-template-columns:1fr 1fr;gap:2px}.two img,.two i{display:block;width:100%;aspect-ratio:5/6;object-fit:cover}.two figcaption{font-size:11px;line-height:1.3;padding-top:5px}
.box{display:inline-block;width:11px;height:11px;border:1px solid var(--ink);margin-right:6px;vertical-align:-1px}.on{background:var(--ink)}
.card i{display:block;width:34mm;height:7.5mm}.card td{vertical-align:middle;padding-top:4px;padding-bottom:4px}
.combos{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}.combo div{height:20mm;display:grid;grid-template-columns:2fr 1fr}.combo p{font-size:12px;margin-top:6px}
.look{display:grid;grid-template-columns:6fr 3fr 2fr;gap:2px;font-size:11.5px;line-height:1.35}.look i{margin-bottom:5px}
.sign{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:8px}.sign div{border-top:1px solid var(--ink);padding-top:6px;min-height:20mm;font-size:12px}
.cl{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-top:12px}.cl img,.cl i{display:block;width:100%;aspect-ratio:1/.96;object-fit:cover;border-radius:3mm}.cl b{display:block;margin-top:6px;font-size:13.5px}.cl span{font-size:11px}.cl .pill{margin-top:3px}
.dye{display:grid;grid-template-columns:25mm repeat(6,1fr);gap:2mm;align-items:center;font-size:12px}.dye img,.dye i{display:block;width:100%;height:16mm;object-fit:cover;border-radius:1.6mm}.dye span{font-size:10px;line-height:1.3;align-self:start}
.try{display:grid;grid-template-columns:repeat(5,1fr);gap:4mm;font-size:11px;line-height:1.4}.try b{display:block;font-size:12.5px;margin-bottom:2px}.look2{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:4mm}.look2 div{background:var(--pale);border-radius:3mm;padding:2.6mm 5mm}.look2 b{display:block}
@media screen and (max-width:820px){.page{width:auto;min-height:0;margin:0 0 12px;padding:24px 18px 60px}.foot{left:18px;right:18px}.cover{grid-template-columns:1fr}.key{grid-template-columns:1fr 1fr}h1{font-size:38px}.chart,.tw{overflow-x:auto}.chart svg{min-width:600px}.tw table{min-width:560px}.sw{grid-template-columns:repeat(3,1fr)}.row,.combos,.sign{grid-template-columns:1fr}}
@media print{body{background:#fff}.page{margin:0;min-height:0;height:296.8mm}}`;

const row = (cells, h) => `<tr>${cells.map((x) => { const [v, c] = Array.isArray(x) ? x : [x]; return `<${h ? 'th' : 'td'}${c ? ` class="${c}"` : ''}>${v}</${h ? 'th' : 'td'}>`; }).join('')}</tr>`;
const table = (head, rows, cls = '') => `<div class="tw"><table class="${cls}">${head ? `<thead>${row(head, 1)}</thead>` : ''}<tbody>${rows.map((r) => row(r)).join('')}</tbody></table></div>`;
const L = (hex) => labOfHex(hex)[0], fill = (hex) => `class="${L(hex) > 93 ? 'edge' : ''}" style="background:${hex}"`;
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const STATUS = { ok: 'Đạt', warn: 'Cần xem', retake: 'Chụp lại' };

// Những mẫu vải báo cáo cần: bốn mẫu lớn cùng một màu, rồi ba loại nên tìm trong sáu màu gần mặt
const nearSix = (id) => fullPalette(id).slice(-9).slice(0, 6);
export const clothsFor = (id) => { const { best, against } = fabricsOf(id), hero = SEASONS[id].face[0].hex; return [...[...best, against].map((f) => ({ tex: f.tex, hex: hero, width: 400 })), ...best.flatMap((f) => nearSix(id).map((x) => ({ tex: f.tex, hex: x.hex, width: 240 })))]; };

// Cụm đậm và cụm nhạt là hai khối liền, chung một hàng khi đủ chỗ
const two = (t) => { const i = t.indexOf(', ') < 0 ? (t.split(' ').length === 2 ? t.indexOf(' ') : -1) : t.indexOf(', ') + 1; return i < 0 ? t : `<span>${t.slice(0, i)}</span> <em>${t.slice(i + 1)}</em>`; };
export function buildReport({ label, age, date, photo, images = {}, cloths = {}, drapes = {}, m, result, checked, reviewed, worn = true, goals, expert, font, credit = '' }) {
  const tests = result.tests, a = SEASONS[checked.primary], b = SEASONS[checked.secondary], skin = [m.L, m.a, m.b], hex = hexOfLab(skin), r = m.regions || {}, ft = m.features || {};
  const cases = sensitivity(m, tests), rank = ranking(m, tests), margin = cases[0].margin, c = contrastOf(m, tests);
  const areas = [['Má trái', r.left], ['Má phải', r.right], ['Trán', r.forehead], ['Cổ', r.neck]].filter(([, v]) => v).map(([name, lab]) => ({ name, lab, hex: hexOfLab(lab) }));
  const near = () => { const n = nearStyle(checked.primary, checked.secondary, margin); return `<h3>Phong cách tiệm cận</h3><p>${esc(n.text)}</p><div class="nearby"><div><p class="soft">Màu hợp cả hai nhánh</p><div class="sw two2" style="grid-template-columns:repeat(4,1fr)">${n.shared.map((x) => `<div><i ${fill(x.hex)}></i><span>${esc(x.name)}<br>${x.hex}</span></div>`).join('')}</div></div><div><p class="soft">Dấu hiệu để nhận định</p>${n.signs.map((x) => `<div class="hint"><i ${fill(x.hex)}></i><p>${esc(x.text)}</p></div>`).join('')}</div></div>`; };
  const todo = checked.findings.filter((f) => f.status !== 'ok'), open = checked.confidence === 'open';
  const parts = [['Tóc', hairLab(m, tests)], ['Mắt', ft.eye || [m.eyeL, 0, 0]], ['Mày', ft.brow], ['Môi', ft.lip], ['Da', skin]].filter(([, v]) => v).map(([name, v]) => ({ name, L: v[0], hex: hexOfLab(v) }));
  const pal = (id) => ({ name: SEASONS[id].name, colors: colorsOf(id) }), all = { colors: fullPalette(checked.primary) }, pa = pal(checked.primary), pb = pal(checked.secondary);
  const mean = (p) => p.colors.reduce((s, x) => s + chromaOf(labOfHex(x.hex)), 0) / p.colors.length, [ca, cb] = [mean(pa), mean(pb)], ls = pa.colors.map((x) => L(x.hex));
  const combos = combosFor(checked.primary, c.level), low = combos.filter((x) => x.advice).length, kept = cases.filter((x) => x.primary === cases[0].primary).length;
  const swatches = (p) => `<div class="sw">${p.colors.map((x) => `<div><i ${fill(x.hex)}></i><span>${esc(x.name)}<br>${x.hex}</span></div>`).join('')}</div>`;
  const n = (v, d) => [vn(v, d), 'n'];
  const cheekGap = r.left && r.right ? Math.abs(hueOf(r.left) - hueOf(r.right)) : null;

  const index = [['Sắc độ C*', n(m.chroma), 'Độ đậm của sắc da'], ['Góc sắc h°', [vn(m.hue) + '°', 'n'], `${m.hue >= TUNING.hueNeutral ? 'Trên' : 'Dưới'} mốc trung tính ${vn(Math.abs(m.hue - TUNING.hueNeutral))}°`], ['Góc ITA°', [vn(itaOf(skin)) + '°', 'n'], `Nhóm ${itaGroup(itaOf(skin))}`]];
  if (cheekGap !== null) index.push(['Hai má lệch nhau ΔE*', n(deltaE(r.left, r.right)), `Lệch góc sắc ${vn(cheekGap)}°`]);
  if (ft.lip) index.push(['Môi đỏ hơn da Δa*', n(ft.lip[1] - m.a), 'Môi có son sẽ làm tăng chỉ số này']);

  const pages = [];
  const page = (foot, body) => pages.push(`<article class="page">${body}<div class="foot"><span>${foot}</span><span>${pages.length + 1}</span></div></article>`);

  page(esc(credit) || 'Kết luận là giả thuyết từ số đo ảnh, chờ khăn thử xác nhận', `<div class="id"><p><b>Personal Colour</b><br><span class="soft">Báo cáo phân tích</span></p><dl>${[['Khách', label], ['Tuổi', age], ['Ngày xuất báo cáo', date]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
  <h1>${two(esc(headline(checked, checked.confidence)))}</h1><div class="cover"><div>${photo ? `<img src="${esc(photo)}" alt="Ảnh chân dung">` : ''}</div>
  <div><p style="font-weight:600;font-size:15px">${traitsOf(result).map((t, i) => `${['Ấm lạnh', 'Sáng sâu', 'Trong dịu'][i]}: ${t.toLowerCase()}`).join('. ')}</p><p style="margin-top:3.5mm;font-size:15px;line-height:1.5">${esc(summary(m, checked, tests))}</p>
  <p class="soft" style="margin-top:3.5mm">Khăn thử trên gương mặt, dưới ánh sáng chuẩn, là bước xác nhận kết luận này.</p><h3 style="margin-top:4mm">Màu trên gương mặt</h3><div class="sw face">${faceColors(m, tests).map((x) => `<div><i ${fill(x.hex)}></i><span>${x.name}<br>${x.hex}</span></div>`).join('')}</div></div></div>
  <div class="best"><div><h3>Bảng ${a.name}, nên dùng</h3>${swatches(all)}</div><div><h3>Để xa mặt</h3><div class="sw two2">${a.avoid.map((x) => `<div><i ${fill(x.hex)}></i><span>${esc(x.name)}<br>${x.hex}</span></div>`).join('')}</div></div></div>
  <dl class="key">${[['Góc sắc h°', vn(m.hue) + '°', `Trung tính ở ${TUNING.hueNeutral}°`], ['Độ sáng da L*', vn(m.L), `ITA ${vn(itaOf(skin), 0)}°, nhóm ${itaGroup(itaOf(skin))}`], ['Tương phản', `${vn(c.gap, 0)} bậc`, `Mức ${c.name}`], ['Độ chắc', LEVEL_NAMES[checked.confidence], `Hai nhánh cách ${vn(margin, 3)}`]].map(([x, y, z]) => `<div><dt>${x}</dt><dd>${y}<small>${z}</small></dd></div>`).join('')}</dl>
  <div class="do"><p><b style="display:block">Việc cần làm trước khi chốt</b>${todo.length ? todo.slice(0, 2).map((f) => esc(f.action)).join(' ') : `So khăn của ${a.name} với ${b.name} dưới ánh sáng ban ngày để xác nhận.`}</p></div>`);

  page(`Mốc ${TUNING.hueNeutral}° là giá trị khởi điểm của ứng dụng, chưa hiệu chuẩn bằng khăn thử`, `<h2>Sắc da ${toneOf(m.hue)}${cheekGap === null ? '' : checked.findings.some((f) => f.id === 'cheeks' && f.status !== 'ok') ? `, hai má lệch nhau ${vn(cheekGap)}°` : ', hai má cùng sắc'}</h2>
  <p>Góc sắc h° cho biết da ngả vàng hay ngả hồng. Sắc độ C* cho biết ngả nhiều hay ít.</p><div class="lab">${labWords(m).map((x) => `<div><span>${x.axis}</span><b>${x.word}</b><p>${x.text}</p><small>Đo được ${x.value}</small></div>`).join('')}</div><div class="chart">${huePlane(areas)}</div><h3>Bảng chỉ số</h3>${table(['Chỉ số', ['Trị số', 'n'], 'Cách đọc'], index)}`);

  page('Khi xếp nhánh, độ sáng tóc lấy theo nhóm tóc đã chọn', `<h2>Da chênh ${vn(c.gap, 0)} bậc sáng so với tóc và mắt, tương phản ${c.name}</h2>
  <p>Khoảng cách sáng tối giữa da và các nét quanh nó là căn cứ của nghề để chọn mức tương phản khi phối.</p><div class="chart">${lightnessLadder(parts, 'Tóc', 'Da')}</div>
  <h3>Ba trục của kết quả</h3><div class="chart">${axes([result.warmth, result.light, result.clarity], [a, b], hex)}</div><p class="soft" style="margin-top:12px">Chấm tròn là khách. Vạch đứng là vị trí quy ước của hai nhánh gần nhất.</p><h3>Vị trí trên vòng mười hai nhánh</h3><div class="wheel">${seasonWheel(rank)}</div>`);

  page('Khoảng cách có trọng số trên ba trục', `<h2>${margin < LIMITS.margin ? `${a.name} và ${b.name} gần như hòa, chỉ cách nhau ${vn(margin, 3)}` : `${a.name} đứng đầu, cách ${b.name} ${vn(margin, 2)}`}</h2>
  <p>Thanh càng ngắn, nhánh càng gần số đo. Hai nhánh cách nhau dưới 0,12 thì ứng dụng ghi là giao thoa.</p><div class="chart">${rankBars(rank.map((x) => ({ name: SEASONS[x.id].name, d: x.d })))}</div>
  <h3>Kết luận có đứng vững khi đổi giả định không?</h3>${table(['Giả định', 'Nhánh gần nhất', 'Nhánh thứ hai', ['Cách nhau', 'n']], cases.map((x) => [CASE_NAMES[x.id], SEASONS[x.primary].name, SEASONS[x.secondary].name, n(x.margin, 3)]))}
  <p style="margin-top:10px">${SEASONS[cases[0].primary].name} đứng đầu ở ${kept} trên ${cases.length} giả định.</p>${['open', 'low'].includes(checked.confidence) ? near() : ''}`);

  page('Màu in và màu màn hình lệch so với vải thật. Ô vuông để chuyên gia đánh dấu khi thử', `<h2>Mười hai màu, trên cùng một gương mặt</h2>
  <p>Gương mặt giữ nguyên trong mọi ô, chỉ cân trắng khi ảnh có giấy trắng. Nhìn quầng mắt, má, viền môi và đường hàm trước, nhìn màu sau.</p>${drapeBoard(AXES, images, drapes)}`);

  page('Bảng màu và cách ứng dụng là quy ước nghề', `<h2>Bảng ${a.name} ${Math.abs(ca - cb) < 3 ? `rực ngang ${b.name}, C* trung bình ${vn(ca, 0)}` : `${ca > cb ? 'rực' : 'dịu'} hơn, C* trung bình ${vn(ca, 0)} so với ${vn(cb, 0)}`}</h2>
  <p>${a.name} trải từ L* ${vn(Math.min(...ls), 0)} đến ${vn(Math.max(...ls), 0)}. Hướng màu: ${a.look}.</p><div class="chart">${paletteMap(pa, pb, m.L)}</div>
  <h3>${b.name}, dùng để so</h3>${swatches(pb)}<h3>${a.name}, thẻ màu mang theo. Chuyên gia chấm sau khi thử</h3>${table(['Màu', '', 'Toàn thân', 'Một món', 'Điểm nhấn'], pa.colors.map((x) => [`<i ${fill(x.hex)}></i>`, `${esc(x.name)} <span class="soft">${x.hex}</span>`, ...Array(3).fill('<span class="box"></span>')]), 'card dense')}`);

  const combo = (x) => `<div class="combo"><div><span ${fill(x.base.hex)}></span><span ${fill(x.top.hex)}></span></div><p>${esc(x.top.name)}, ${esc(lower(x.base.name))}</p><p class="soft">Chênh ${vn(x.gap, 0)} bậc sáng. ${esc(x.advice)}</p></div>`;
  page('Cách ứng dụng là quy ước nghề', `<h2>${low ? `${low === 3 ? 'Cả ba' : low === 2 ? 'Hai trong ba' : 'Một trong ba'} cặp phối cần thêm một món, để đủ tương phản cao` : `Ba cặp phối, theo mức tương phản ${c.name} của khách`}</h2>
  <div class="combos" style="margin-top:16px">${combos.map(combo).join('')}</div>
  <h3>Ứng dụng theo nhóm</h3>${table(null, guideFor(checked.primary, c.level).map(([k, v]) => [[k, 'tag'], esc(v)]), 'dense')}
  ${goals ? (() => { const look = lookFor(checked.primary, goals), mc = messageColor(checked.primary, goals.trait); return `<h3>Nét khách muốn thể hiện: ${lower(TRAITS[goals.trait])}, màu ${lower(mc.name)}</h3><div class="look">${[['60% nền', look.main, 'occasion'], ['30% gần mặt', look.near, 'trait'], ['10% nhấn', look.accent, 'mood']].map(([k, x, g]) => `<div><i ${fill(x.hex)}></i><b>${k}</b><br>${esc(x.name)}<br><span class="soft">${GOALS[g].o[goals[g]]}</span></div>`).join('')}</div><p class="cap">Nét tính cách do khách chọn. Ứng dụng không suy ra tính cách từ gương mặt hay từ nhánh màu.</p>`; })() : ''}
  `);

  const fits = outfitsFor(checked.primary).map((o) => `<div>${images[o.near.hex] ? `<img src="${esc(images[o.near.hex])}" alt="Khách với màu ${esc(o.near.name)}">` : `<i class="none" style="background:${o.near.hex}"></i>`}<div class="strip">${[o.main, o.near, o.accent].map((x) => `<i style="background:${x.hex}"></i>`).join('')}</div><b>${o.name}</b>${esc(o.near.name)}, nền ${esc(lower(o.main.name))}, nhấn ${esc(lower(o.accent.name))}</div>`).join('');
  page(`${worn ? 'Màu áo được đổi trên chính ảnh của khách' : 'Áo trong ảnh không đổi màu được nên màu hiện thành ô phẳng'}. Trang điểm là quy ước nghề, thử trên da trước khi mua`, `<h2>Bốn bộ phối theo dịp, kèm bản đồ trang điểm</h2><div class="fits">${fits}</div>
  <h3>Bản đồ trang điểm</h3>${makeupFor(checked.primary, m).map((r) => `<div class="mk"><div><b>${r.name}</b><p>${esc(r.note)}</p></div><div class="sw">${r.shades.map((x) => `<div><i ${fill(x.hex)}></i><span>${esc(x.name)}<br>${x.hex}</span></div>`).join('')}</div></div>`).join('')}`);

  const fab = fabricsOf(checked.primary), hero = a.face[0], six = nearSix(checked.primary), cloth = (f, x) => (cloths[f.tex + x.hex] ? `<img src="${esc(cloths[f.tex + x.hex])}" alt="${esc(f.name)}, ${esc(x.name)}">` : `<i style="background:${x.hex}"></i>`);
  page('Ghép vải với nhánh là quy ước nghề. Mẫu vải là ảnh thật được đổi màu, chỉ cho thấy bề mặt', `<h2>Chọn vải cho ${a.name}, ba loại nên tìm và một loại để xa mặt</h2>
  <p>Cả bốn mẫu cùng nhuộm màu ${esc(lower(hero.name))} ${hero.hex}, chỉ khác bề mặt.</p><div class="cl">${[...fab.best, fab.against].map((f, i) => `<div>${cloth(f, hero)}<b>${esc(f.name)}</b><span class="soft">${esc(f.fibre)}</span>${i === 3 ? '<br><span class="pill see">Để xa mặt</span>' : ''}</div>`).join('')}</div>
  <div class="look2"><div><span class="soft">Bề mặt cần tìm</span><b>${esc(fab.look)}</b></div><div><span class="soft">Để xa mặt</span><b>${esc(fab.far)}</b></div></div>
  <h3>Ba loại vải trong sáu màu gần mặt</h3><div class="dye">${fab.best.map((f) => `<b>${esc(f.name)}</b>${six.map((x) => cloth(f, x)).join('')}`).join('')}<span></span>${six.map((x) => `<span>${esc(x.name)}<br>${x.hex}</span>`).join('')}</div>
  <h3>Chọn theo nhu cầu mặc</h3>${table(['Nhu cầu', 'Trong ba loại trên', 'Sợi nên tìm'], Object.values(NEEDS).map((k) => [[esc(k.name), 'tag'], esc(fab.best.filter(k.ok).map((f) => f.name).join(', ')) || 'Chưa có loại hợp', esc(k.text)]), 'dense')}
  <h3>Năm phép thử tại cửa hàng</h3><div class="try">${TRY.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('')}</div>`);

  const issues = checked.issues || [];
  page(reviewed ? 'AI Personal Colour chỉ nhận số đo, không nhận ảnh, và chỉ có thể giữ hoặc hạ độ chắc' : 'Chưa qua bước rà soát của AI Personal Colour', `<h2>${todo.length ? `Ứng dụng tự kiểm tra ${checked.findings.length} điểm, giữ lại ${todo.length} nghi vấn` : `${checked.findings.length} phép kiểm tra đều đạt`}</h2>
  <div style="margin-top:12px">${table(['Kết quả', 'Phát hiện', 'Xử lý'], [...todo, ...checked.findings.filter((f) => f.status === 'ok')].map((f) => [[`<span class="pill${f.status === 'ok' ? '' : ' see'}">${STATUS[f.status]}</span>`, 'tag'], esc(f.title), esc(f.action)]), 'dense')}</div>
  <h3>Rà soát lập luận</h3>${!reviewed ? '<p>Chưa qua bước rà soát của AI Personal Colour. Kết quả này mới qua các phép kiểm tra tự động.</p>' : issues.length ? table(null, issues.map((i) => [[i.severity === 'lower' ? 'Hạ độ chắc' : 'Lưu ý', 'tag'], esc(i.problem)]), 'dense') : '<p>AI Personal Colour đã đọc lại số đo và lập luận, không nêu thêm nghi vấn.</p>'}
  <h3>Chuyên gia thẩm định</h3><div class="sign"><div>Kết luận sau khi thử khăn${expert?.note ? `<p>${esc(expert.note)}</p>` : ''}</div><div>${expert?.name ? `${esc(expert.name)}, ${esc(date)}` : 'Chưa có chuyên gia ký. Họ tên, chữ ký, ngày'}</div></div>`);

  const src = (e) => `${e.sources.map((s) => `<a href="${esc(s.url)}">${esc(s.cite)}</a> (${esc(s.sample)})`).join('; ')}${e.sources.length ? '. ' : ''}${esc(e.limit)}`;
  page('Dẫn chứng đọc từ tóm tắt công bố của từng nghiên cứu', `<h2>Mỗi kết luận dựa vào đâu, và chưa chứng minh được gì</h2><div style="margin-top:12px">${table(['Kết luận', 'Mức dẫn chứng', 'Nguồn và giới hạn'], Object.values(EVIDENCE).map((e) => [esc(e.claim), [e.grade, 'b'], src(e)]), 'dense src')}</div>`);

  const faces = String(font || '').replace(/</g, '');
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Báo cáo Personal Colour, ${esc(label)}</title><style>${faces}${CSS}</style></head><body>${bindHtml(pages.join('')).replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2>${two(t)}</h2>`)}</body></html>`;
}
