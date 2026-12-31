// Điều khiển chính: nạp ảnh, tìm khuôn mặt, đặt điểm đo, cân trắng, mở sáu tab, rà soát và xuất báo cáo.
import { whiteBalance, measure, toLinear } from './color.js';
import { SEASONS } from './seasons.js';
import { hueOf, hexOfLab, vn } from './indices.js';
import { analyse, newTests, advicePayload, adviceOf } from './analysis.js';
import { prepareDrape, drawDrape, hairSpot } from './segment.js';
import { headline } from './guide.js';
import { LEVEL_NAMES } from './check.js';
import { renderTabs, el } from './tabs.js';
import { setupQueue } from './queue.js';
import { renderPalettes } from './palettes.js';
import { renderHome } from './home.js';
import { setupInstall } from './install.js';
import { makeReport, deliver, share, saveToFolder, pause } from './export.js';
import { WEB } from './dom.js';
import { keepLines } from './lines.js';
import { checkPerson, personOf } from './person.js';
import { passes, distinct, crowded, closeUp, turned, box, quarter, spin, cutOff } from './faces.js';

{ const plain = globalThis.fetch; globalThis.fetch = (u, o = {}) => (/^\/?api\//.test(u) ? plain(u, { ...o, headers: { ...o.headers, 'X-Lang': 'en' } }) : plain(u, o)); }

const $ = (id) => document.getElementById(id);
// Chuyên gia mở trang này từ hồ sơ khách: chỉ chụp và đo, rồi lưu số đo. Ảnh vẫn không rời máy.
const clientId = new URLSearchParams(location.search).get('khach')?.match(/^\d+$/)?.[0];
const MAX = 1400, canvas = $('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
let local = false, code = '', cur = null, photo = null, adding = false, tabs = null, thumbs = new Map(), slot = 'a';

function say(id, text, bad = false) { $(id).textContent = text; $(id).classList.toggle('bad', bad); }
let page = '';
// Bản đã cài và trang mở từ hồ sơ khách vào thẳng màn phân tích
const FIRST = clientId || matchMedia('(display-mode: standalone)').matches ? 'start' : 'home';
function show(name, push = true) {
  if (adding && name === 'result') { adding = false; photo = null; } // bấm lùi giữa chừng thì bỏ việc thêm ảnh, để ảnh sau không bị tính cho khách này
  $('app').dataset.view = name; $('nav').hidden = ['result', 'measure', 'saved'].includes(name) || !!clientId;
  for (const b of document.querySelectorAll('#nav [data-go]')) b.toggleAttribute('aria-current', name === 'palettes' && b.dataset.go === `p:${page.includes('~') ? 'so-sanh' : page}`);
  document.querySelectorAll('main [data-view]').forEach((s) => { s.hidden = s.dataset.view !== name; });
  $('drop').hidden = !['start', 'saved'].includes(name); $('photo').hidden = name !== 'measure'; $('person').hidden = adding || !!clientId;
  for (const id of ['view', 'under', 'export', 'other']) $(id).hidden = name !== 'result';
  $('who').textContent = name === 'result' ? cur.label : name === 'measure' ? photo.label : ''; say('export-msg', '');
  if (push) history.pushState({ view: name, page }, '');
  scrollTo(0, 0); document.querySelector(`main [data-view="${name}"] h1`)?.focus({ preventScroll: true });
}
const home = () => show(cur ? 'result' : photo ? 'measure' : 'start');
function palette(id, push = true) { if (id === null) return home(); page = id; renderPalettes($('palettes'), id, palette); show('palettes', push); }
addEventListener('popstate', (e) => { const v = e.state?.view || FIRST; if (v === 'palettes') return palette(e.state.page, false); show((v === 'result' && cur) || (v === 'measure' && photo) || ['home', 'saved'].includes(v) ? v : 'start', false); });

// ---- Tìm khuôn mặt, chạy trên máy ----
let landmarker;
function loadLandmarker() {
  landmarker ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import('../vendor/vision_bundle.mjs');
    return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(new URL('../vendor/wasm', import.meta.url).href), { baseOptions: { modelAssetPath: 'vendor/face_landmarker.task', delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 3 });
  })().catch((e) => { landmarker = undefined; throw e; });
  return landmarker;
}
function patch(x, y, r) {
  const { width, height } = canvas, x0 = Math.max(0, Math.round(x - r)), y0 = Math.max(0, Math.round(y - r)), w = Math.min(width, Math.round(x + r)) - x0, h = Math.min(height, Math.round(y + r)) - y0;
  if (w <= 0 || h <= 0) return [];
  const { data } = ctx.getImageData(x0, y0, w, h), out = [];
  for (let i = 0; i < data.length; i += 4) out.push([data[i], data[i + 1], data[i + 2]]);
  return out;
}

// Vùng lấy mẫu theo số mốc của MediaPipe Face Mesh. Cổ và tóc suy từ trục mặt, chuyên gia kéo lại được.
function spotsFrom(p, fw) {
  const H = Math.hypot(p[10][0] - p[152][0], p[10][1] - p[152][1]), up = [(p[10][0] - p[152][0]) / H, (p[10][1] - p[152][1]) / H], off = (q, k) => [q[0] + up[0] * k * H, q[1] + up[1] * k * H];
  const spot = (id, name, r, ...at) => ({ id, name, r: r * fw, at, dx: 0, dy: 0, base: [0, 1].map((k) => at.reduce((s, q) => s + q[k], 0) / at.length) });
  return [spot('left', 'Left cheek', 0.035, p[50], p[205]), spot('right', 'Right cheek', 0.035, p[280], p[425]), spot('forehead', 'Forehead', 0.035, p[151], p[9]), spot('neck', 'Neck', 0.045, off(p[152], -0.2)),
    spot('hair', 'Hair', 0.045, off(p[10], 0.3)), spot('brow', 'Brows', 0.014, [0, 1].map((k) => (p[105][k] + p[52][k]) / 2)), spot('lip', 'Lips', 0.022, [0, 1].map((k) => (p[14][k] + p[17][k]) / 2))];
}
const IRIS = [[468, 469], [473, 474]];
function samples(ph) {
  const out = Object.fromEntries(ph.spots.map((s) => [s.id, s.at.flatMap(([x, y]) => patch(x + s.dx, y + s.dy, s.r))]));
  out.eye = IRIS.flatMap(([m, e]) => patch(ph.p[m][0], ph.p[m][1], Math.max(2, Math.hypot(ph.p[e][0] - ph.p[m][0], ph.p[e][1] - ph.p[m][1]) * 0.6)));
  return out;
}

// Cổ tối hơn má quá xa thì điểm đang rơi vào tóc, áo cổ cao, hoặc ảnh lộn ngược
function neckOff() { const { regions: g } = measure(samples(photo), whiteBalance(null)); return !!g?.neck && !!g.left && !!g.right && g.neck[0] < (g.left[0] + g.right[0]) / 2 - 30; }
// Safari mở được ảnh HEIC bằng thẻ ảnh dù createImageBitmap từ chối, nên thử cả hai cách
async function decode(blob) {
  try { const b = await createImageBitmap(blob, { imageOrientation: 'from-image' }); return { image: b, W: b.width, H: b.height, close: () => b.close() }; } catch { /* thử cách sau */ }
  const url = URL.createObjectURL(blob), image = new Image();
  try { image.src = url; await image.decode(); return { image, W: image.naturalWidth, H: image.naturalHeight, close: () => URL.revokeObjectURL(url) }; } catch { URL.revokeObjectURL(url); throw new Error('This photo could not be opened. Please convert it to JPG or PNG.'); }
}
async function openPhoto(blob, item = {}) {
  photo = null; // ảnh mới hỏng thì không được đo bằng điểm của người trước
  const bmp = await decode(blob); let { image, W, H } = bmp;
  // rect tính theo ảnh gốc, có thể rộng hơn ảnh. Nền trắng để ảnh PNG trong suốt không thành nền đen.
  const draw = (c, [x, y, w, h], size) => { const k = Math.min(1, size / Math.max(w, h)), t = c.getContext('2d', { willReadFrequently: true }); c.width = Math.round(w * k); c.height = Math.round(h * k); t.fillStyle = '#fff'; t.fillRect(0, 0, c.width, c.height); t.drawImage(image, -x * k, -y * k, W * k, H * k); return k; };
  let finder;
  try { finder = await loadLandmarker(); } catch (e) { console.error(e); throw new Error('The face detector could not be loaded. Check your connection and try again.'); }
  const look = (c, [x, y], k) => finder.detect(c).faceLandmarks.map((f) => f.map((q) => [q.x * c.width / k + x, q.y * c.height / k + y]));
  let faces = [], p, rect = [0, 0, W, H];
  try {
    const c = el('canvas');
    for (const [i, group] of passes(W, H).entries()) {
      for (const q of group) { faces.push(...look(c, q, draw(c, q, i ? 768 : MAX))); if (i > 1) await pause(); }
      if (faces.length) break;
    }
    faces = distinct(faces);
    if (!faces.length) throw new Error('No face was found. Please use a front-facing photo in good light.');
    if (crowded(faces)) throw new Error('There is more than one person in this photo. Please use a photo of the client alone.');
    p = faces[0]; const q = quarter(p);
    if (q) { // máy ảnh không ghi chiều: tự xoay cho đầu hướng lên. Giới hạn cỡ vì iPhone không cho khung vẽ quá lớn
      const s = Math.min(1, 4000 / Math.max(W, H)), [w, h] = q % 2 ? [H, W] : [W, H], up = Object.assign(el('canvas'), { width: Math.round(w * s), height: Math.round(h * s) }), t = up.getContext('2d');
      t.translate(up.width / 2, up.height / 2); t.rotate(q * Math.PI / 2); t.drawImage(image, -W * s / 2, -H * s / 2, W * s, H * s);
      p = p.map((a) => spin(a, q, W, H).map((v) => v * s)); image = up; W = up.width; H = up.height; rect = [0, 0, W, H];
    }
    if (cutOff(p, W, H)) throw new Error('Part of the face is cut off. Please use a photo that shows the forehead, mouth and neck.');
    const near = closeUp(p, W, H, MAX); if (near) rect = near;
    // Cắt gần hơn thì tìm lại một lần, để các mốc khớp với điểm ảnh gốc
    const k = draw(canvas, rect, MAX); if (near || q) { const b = box(p), again = look(canvas, rect, k).find((q) => Math.hypot(box(q).x - b.x, box(q).y - b.y) < b.w * 0.5); if (again) p = again; }
    p = p.map(([x, y]) => [(x - rect[0]) * k, (y - rect[1]) * k]);
  } finally { bmp.close(); }
  const fw = box(p).w;
  if (fw < 120) throw new Error('The face is a little small. Please use a closer photo.');
  const spots = spotsFrom(p, fw), hair = spots.find((s) => s.id === 'hair');
  try { const at = await hairSpot(canvas, p, hair.base, hair.r); if (at) { hair.base = at; hair.at = [at]; } } catch (e) { console.error(e); } // không có mô hình thì giữ điểm suy từ trục mặt
  photo = { p, fw, spots, wb: null, turned: turned(p), label: (item.name || 'Client').replace(/\.[^.]+$/, ''), inbox: item.file || !item.name ? null : item.name };
}

// ---- Điểm đo ----
function drawPoints() {
  const { width: W, height: H } = canvas, place = (b, x, y) => { b.style.left = `${x / W * 100}%`; b.style.top = `${y / H * 100}%`; };
  $('points').replaceChildren(...photo.spots.map((s) => {
    const b = el('button', { type: 'button' }, el('span', { textContent: s.name })); b.setAttribute('aria-label', `Measuring point: ${s.name.toLowerCase()}. Use the arrow keys to move it`);
    const out = ['left', 'brow', 'lip', 'neck'].includes(s.id), move = (x, y) => { x = Math.max(0, Math.min(W, x)); y = Math.max(0, Math.min(H, y)); s.dx = x - s.base[0]; s.dy = y - s.base[1]; place(b, x, y); const flip = out ? x > W * 0.15 : x > W * 0.85; b.classList.toggle('flip', flip); b.style.setProperty('--w', `${(flip ? x : W - x) / W * 100}cqw`); };
    move(s.base[0] + s.dx, s.base[1] + s.dy);
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); b.onpointermove = (q) => { const r = canvas.getBoundingClientRect(); move((q.clientX - r.left) * W / r.width, (q.clientY - r.top) * H / r.height); }; };
    b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; readings(); };
    b.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const n = photo.fw * (e.shiftKey ? 0.05 : 0.01); move(s.base[0] + s.dx + d[0] * n, s.base[1] + s.dy + d[1] * n); readings(); };
    return b;
  }));
  if (photo.paper) { const b = el('i', { className: 'paper', style: 'position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #fff;box-shadow:0 0 0 1.5px #1c1c1c;pointer-events:none' }); place(b, ...photo.paper); $('points').append(b); }
}
// Số đọc trực tiếp. Chế độ hồ sơ khách không hiện số, để không ảnh hưởng phiếu thử vải.
function readings() {
  if (clientId) return;
  const m = measure(samples(photo), photo.wb || whiteBalance(null)); if (m.error) return $('readings').replaceChildren(el('p', { className: 'msg bad', textContent: m.error }));
  const all = { ...m.regions, ...m.features }, tr = (tag, c) => el('tr', {}, ...c.map((x) => el(tag, {}, x)));
  $('readings').replaceChildren(el('div', { className: 'tw' }, el('table', {}, el('thead', {}, tr('th', ['Point', 'L*', 'a*', 'b*', 'Hue angle'])), el('tbody', {}, ...photo.spots.filter((s) => all[s.id]).map((s) => { const v = all[s.id]; return tr('td', [el('span', {}, el('i', { style: `background:${hexOfLab(v)}` }), s.name), ...v.map((x) => vn(x)), ['left', 'right', 'forehead', 'neck'].includes(s.id) ? vn(hueOf(v)) + '°' : '']); })))));
}
canvas.addEventListener('click', (e) => {
  if (!photo) return;
  const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) * canvas.width / b.width, y = (e.clientY - b.top) * canvas.height / b.height, wb = whiteBalance(patch(x, y, Math.max(8, canvas.width * 0.012)));
  photo.paper = [x, y]; photo.wb = wb.error ? null : wb; say('paper-msg', wb.error || 'White paper sampled.', !!wb.error); drawPoints(); readings();
});
async function toMeasure(blob, item) {
  await openPhoto(blob, item); const warn = photo.turned ? 'The face is turned to one side, so the cheeks may be lit unevenly. A front-facing photo is recommended.' : neckOff() ? 'The neck point is on hair or clothing. Please drag it onto the skin of the neck.' : ''; say('paper-msg', warn, !!warn); const who = adding || clientId ? null : personOf(item?.name); $('p-name').value = who?.name || ''; $('p-age').value = who?.age || ''; show('measure'); drawPoints(); readings();
}

// Cân trắng cả ảnh để màu da trên màn hình cùng chuẩn với mã màu của khăn.
function balanced(wb) {
  const c = el('canvas', { width: canvas.width, height: canvas.height }), x = c.getContext('2d'), im = ctx.getImageData(0, 0, c.width, c.height);
  if (wb.used) { const t = wb.gains.map((g) => Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = Math.min(1, toLinear(i) * g); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); })); for (let i = 0; i < im.data.length; i += 4) for (let k = 0; k < 3; k++) im.data[i + k] = t[k][im.data[i + k]]; }
  x.putImageData(im, 0, 0); return c;
}
function newClient(wb, who) {
  const m = measure(samples(photo), wb); if (m.error) throw new Error(m.error);
  return { label: who.name, age: who.age, inbox: photo.inbox, m, tests: newTests(m), goals: {}, drapes: {}, shots: [], expert: {}, review: null, source: balanced(wb), p: photo.p, layer: null };
}

async function measured(wb) {
  if (clientId) { const m = measure(samples(photo), wb); return m.error ? say('paper-msg', m.error, true) : saveMeasure(m); }
  try {
    if (adding) { const m = measure(samples(photo), wb); if (m.error) throw new Error(m.error); cur.shots.push(m); adding = false; photo = null; show('result'); tabs.go(5); return; }
    const who = checkPerson($('p-name').value, $('p-age').value); if (who.error) { $(who.field === 'name' ? 'p-name' : 'p-age').focus(); throw new Error(who.error); }
    cur = newClient(wb, who);
  } catch (e) { return say('paper-msg', e.message, true); }
  photo = null; thumbs = new Map(); slot = 'a';
  const { checked } = analyse(cur), first = (id) => ({ ...SEASONS[id].face[0], side: SEASONS[id].name }); cur.stage = { a: first(checked.primary), b: first(checked.secondary) };
  tabs = renderTabs($('result'), act); show('result'); tabs.go(0); drawStage();
  const c = cur;
  prepareDrape(c.source, c.p).then((layer) => { c.layer = layer; }).catch((e) => { console.error(e); c.layerError = 'The garment could not be separated in this photo. Everything else still works.'; }).finally(() => { if (c === cur) { drawStage(); tabs.update(); } });
  if (local || code) review();
}
$('paper-ok').onclick = () => measured(photo.wb || whiteBalance(null));
$('measure-back').onclick = () => { photo = null; if (adding) { adding = false; show('result'); } else show('start'); };
async function saveMeasure({ L, a, b, eyeL, wb, warnings }) {
  $('paper-ok').disabled = true; say('paper-msg', 'Saving the measurements.');
  try {
    const res = await fetch(`/api/expert/clients/${clientId}/measure`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ L, a, b, eyeL, wb, warnings }) });
    if (!res.ok) return say('paper-msg', (await res.json()).error, true);
    photo = null; ctx.clearRect(0, 0, canvas.width, canvas.height); show('saved');
  } catch { say('paper-msg', 'The server could not be reached. Please try again.', true); } finally { $('paper-ok').disabled = false; }
}

// ---- Ảnh lớn: ảnh gốc, màu A, màu B trên cùng một khung hình ----
function drawStage() {
  const v = $('view'), { a, b } = cur.stage;
  if (cur.layer) { v.width = 900; drawDrape(v, cur.layer, slot === 'o' ? null : cur.stage[slot].hex); } else { v.width = cur.source.width; v.height = cur.source.height; v.getContext('2d').drawImage(cur.source, 0, 0); }
  const tone = [cur.m.regions.left || cur.m.regions.right, cur.m.features?.lip, cur.m.features?.hair].filter(Boolean).map(hexOfLab), face = `linear-gradient(90deg, ${tone.map((h, i) => `${h} ${i * 100 / tone.length}% ${(i + 1) * 100 / tone.length}%`).join(', ')})`;
  const one = (id, top, sub, hex) => { const x = el('button', { type: 'button', disabled: !cur.layer, onclick: () => { slot = id; drawStage(); } }, el('i', { style: `background:${hex || face}` }), el('span', {}, el('b', { textContent: top }), sub)); x.setAttribute('aria-pressed', slot === id); x.dataset.k = id; return x; };
  const k = $('under').contains(document.activeElement) && document.activeElement.dataset.k;
  $('under').replaceChildren(one('o', 'Original photo', cur.layer ? 'Comparison' : 'Separating the garment'), one('a', a.name, a.side, a.hex), one('b', b.name, b.side, b.hex), ...(cur.layer && !cur.layer.usable ? [el('p', { className: 'note', textContent: `${cur.layer.reason} Colours are shown as a flat panel below the neck. To try them on the garment, use a photo with a plain, lighter top.` })] : []));
  if (k) $('under').querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
}

// ---- Gọi Claude ----
async function post(url, body, ms, withCode = true) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(ms), body: JSON.stringify(withCode && code && !local ? { ...body, code } : body) });
  const d = await res.json(); if (!res.ok) throw Object.assign(new Error(d.error), { known: true }); return d;
}
const why = (e) => (e.known ? e.message : navigator.onLine ? 'The server could not be reached. Please try again.' : 'You are offline. This step needs a connection.');
async function reviewOf(c) {
  if (WEB) return;
  const a = analyse(c); if (a.reviewed) return;
  try { c.review = { key: a.key, issues: (await post('/api/review', a.payload, 60_000)).issues }; c.reviewMsg = ''; } catch (e) { c.reviewMsg = `The review could not be completed. ${why(e)}`; }
}
async function review() { const c = cur; if (c.reviewing) return; c.reviewing = true; tabs.update(); await reviewOf(c); c.reviewing = false; if (c === cur) tabs.update(); }

const act = {
  palette: (id) => palette(id),
  client: () => cur, analysis: () => analyse(cur), review,
  edited() { if ($('export').file) resetExport(); },
  set(patch) { act.edited(); Object.assign(cur, patch); tabs.update(); },
  stage(a, b, to = 'a', look = true) { cur.stage = { a, b }; slot = to; drawStage(); tabs.update(); if (look && $('stage').getBoundingClientRect().bottom < 200) $('stage').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  // Ô nhỏ được vẽ một lần cho mỗi màu rồi dùng lại
  thumb(hex) { let c = thumbs.get(hex); if (!c) { c = el('canvas', { width: 300, height: 360 }); thumbs.set(hex, c); const layer = cur.layer; pause().then(() => drawDrape(c, layer, hex)); } return c; },
  codeField() { if (local) return null; const i = el('input', { type: 'text', value: code, maxLength: 64, autocomplete: 'off', autocapitalize: 'off', oninput: () => { code = i.value.trim(); } }); i.dataset.k = 'code'; return el('label', { className: 'field' }, el('span', { textContent: 'Workshop code' }), i); },
  addShot() { adding = true; $('library').multiple = false; show('start'); say('photo-msg', `Choose one more photo of ${cur.label}.`); },
  async advise() {
    const c = cur, body = advicePayload(c, analyse(c)); c.advising = true; c.adviceMsg = ''; tabs.update();
    try { c.advice = { key: adviceOf.key(body), data: await post('/api/report', body, 130_000) }; } catch (e) { c.adviceMsg = why(e); }
    c.advising = false; if (c === cur) tabs.update();
  },
  full(list, i) {
    const d = $('full'), at = (n) => { i = (n + list.length) % list.length; d.style.background = list[i].hex; $('full-name').textContent = list[i].name; d.style.color = list[i] && (parseInt(list[i].hex.slice(3, 5), 16) < 130) ? '#fff' : '#1c1c1c'; };
    let x0 = null; at(i); $('full-prev').onclick = () => at(i - 1); $('full-next').onclick = () => at(i + 1); $('full-close').onclick = () => d.close();
    d.onpointerdown = (e) => { x0 = e.clientX; }; d.onpointerup = (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) at(i + (e.clientX < x0 ? 1 : -1)); x0 = null; };
    d.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) at(i + s); }; d.showModal();
  },
};

// ---- Xuất báo cáo ----
async function finish(c, send) {
  const who = checkPerson(c.label, c.age); if (who.error) throw new Error(who.error);
  c.label = who.name; c.age = who.age;
  if (!c.layer) try { c.layer = await prepareDrape(c.source, c.p); } catch (e) { console.error(e); } // vẫn xuất được, thay ảnh đổi áo bằng ô màu
  if (local || code) await reviewOf(c);
  const a = analyse(c), text = await send(await makeReport(c, a));
  // Mỗi khách ghi mã lỗi một lần, để tìm lỗi lặp lại. Không gửi số đo, tên hay ảnh.
  if (!c.logged && !WEB) { c.logged = true; post('/api/findings', { ids: a.checked.findings.filter((f) => f.status !== 'ok').map((f) => f.id) }, 10_000, false).catch(() => { c.logged = false; }); }
  return text;
}
const resetExport = () => { const b = $('export'); clearTimeout(b.timer); b.disabled = false; b.title = ''; b.file = null; b.textContent = 'Export PDF report'; };
const saved = () => { const b = $('export'); b.textContent = 'Report saved'; b.timer = setTimeout(resetExport, 4000); };
$('export').onclick = async () => {
  const ready = $('export').file; if (ready) { const text = await share(ready); if (text && $('export').file === ready) { resetExport(); say('export-msg', text); saved(); } return; }
  const c = cur, b = $('export'), here = () => c === cur; resetExport(); b.disabled = true; b.textContent = 'Creating PDF'; say('export-msg', '');
  // Nút tự báo kết quả rồi trở lại. Câu đầy đủ dành cho trình đọc màn hình và khi rê chuột, chỉ hiện chữ khi có lỗi.
  let text = '', bad = false, file = null;
  try { ({ text, file = null, bad = false } = await finish(c, (html) => deliver(c, html))); } catch (e) { console.error(e); bad = true; text = `The report could not be exported. ${e.message}`; }
  if (!here()) return; // đã sang khách khác
  resetExport(); say('export-msg', text, bad); b.title = text;
  if (file) { b.file = file; b.textContent = 'Save or share the report'; } else if (!bad) saved();
  tabs.update();
};
// Phân tích tự động ảnh trong thư mục: điểm đo mặc định, không có giấy trắng nên độ chắc thấp hơn.
async function auto(blob, item) {
  const who = personOf(item.name); if (!who) throw new Error('The file name does not include the client’s name and age.');
  await openPhoto(blob, item); const c = newClient(whiteBalance(null), who); photo = null;
  const text = await finish(c, (html) => saveToFolder(item.name, html)), { checked } = analyse(c);
  return `${headline(checked, checked.confidence)}, ${LEVEL_NAMES[checked.confidence].toLowerCase()}. ${text}`;
}

// ---- Khởi động ----
const agreed = () => { if (clientId || $('agree').checked) return true; say('photo-msg', 'Tick the client consent box before opening the photo.', true); $('agree').focus(); return false; };
const gate = (job) => async (blob, item) => { if (!agreed()) throw new Error('The client’s consent must be confirmed first.'); $('drop').classList.add('busy'); say('photo-msg', 'Finding the face. The first time may take a few seconds.'); try { const r = await job(blob, item); say('photo-msg', ''); return r; } catch (e) { say('photo-msg', e.message, true); throw e; } finally { $('drop').classList.remove('busy'); } };
let queue;
// Đang ở màn chọn ảnh mà bấm Bắt đầu phân tích: mở ảnh đang chờ, chưa có ảnh thì mở hộp chọn ảnh
function begin() { if (!agreed() || queue?.start()) return; say('photo-msg', 'Choose a portrait to begin.'); $('library').click(); }
const take = (files) => { if (files.length && agreed()) { if (adding || clientId) gate(toMeasure)(files[0], { file: files[0], name: files[0].name }).catch(() => {}); else queue.add(files); } };
for (const id of ['selfie', 'library']) { $(id).addEventListener('click', (e) => { if (!agreed()) e.preventDefault(); }); $(id).addEventListener('change', (e) => { const f = [...e.target.files]; e.target.value = ''; take(f); }); }
$('agree').onchange = () => say('photo-msg', '');
for (const t of ['dragenter', 'dragover']) addEventListener(t, (e) => { e.preventDefault(); $('drop').classList.add('over'); });
for (const t of ['dragleave', 'drop']) addEventListener(t, (e) => { e.preventDefault(); if (t === 'drop' || !e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', (e) => { if (!$('drop').hidden) take([...e.dataTransfer.files]); });
$('other').onclick = () => { cur = photo = null; adding = false; resetExport(); $('agree').checked = false; thumbs = new Map(); $('library').multiple = true; show('start'); queue.refresh(); };
keepLines(document.body);
renderHome($('home'), palette, home);
$('nav').onclick = (e) => { const go = e.target.closest('[data-go]')?.dataset.go; if (!go) return; if (go === 'start') return $('app').dataset.view === 'start' ? begin() : home(); if (go.startsWith('p:')) return palette(go.slice(2)); if ($('app').dataset.view !== 'home') show('home'); if (go !== 'home') $(go).scrollIntoView({ behavior: 'smooth' }); };
$('saved-again').onclick = () => show('start');
$('saved-back').onclick = () => { location.href = `chuyen-gia#/khach/${clientId}`; };
setupInstall({ buttons: [$('install'), $('install-home')], hint: $('install-hint'), update: $('update') });
history.replaceState({ view: FIRST }, ''); show(FIRST, false);
if (clientId) { $('agree').closest('label').hidden = true; $('library').multiple = false; }
if (!WEB) try { local = (await (await fetch('/api/mode')).json()).local === true; } catch { /* mất mạng: chạy như bản trên mạng */ }
if (!clientId) queue = setupQueue($('queue'), { local, open: gate(toMeasure), auto: gate(auto) });
loadLandmarker().catch(() => {});
