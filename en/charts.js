// Biểu đồ của báo cáo và của ứng dụng. Mỗi hàm nhận dữ liệu và trả về một chuỗi SVG hoặc HTML tĩnh.
import { TUNING } from './color.js';
import { SEASONS } from './seasons.js';
import { hueOf, chromaOf, labOfHex, vn } from './indices.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const D = Math.PI / 180, svg = (box, label, body, small) => `<svg${small ? ' class="sm"' : ''} viewBox="${box}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const grey = (L) => { const y = L > 8 ? ((L + 16) / 116) ** 3 : L / 903.3, g = Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055)); return `rgb(${g},${g},${g})`; };

// points: [{ name, lab, hex }]. Mặt phẳng a*, b*, hai trục cùng tỉ lệ.
export function huePlane(points, small = false) {
  const R = Math.max(31, Math.ceil(Math.max(...points.map((p) => chromaOf(p.lab))) + 3)), k = 356 / R, ox = 60, oy = 372, N = TUNING.hueNeutral, S = TUNING.hueSpan;
  const X = (a) => ox + a * k, Y = (b) => oy - b * k, ray = (h, r) => [X(r * Math.cos(h * D)), Y(r * Math.sin(h * D))], q = (v) => v.map((n) => n.toFixed(1)).join(' ');
  let s = '';
  for (const c of [10, 20, 30]) s += `<path d="M${X(c)} ${oy}A${c * k} ${c * k} 0 0 0 ${ox} ${Y(c)}" fill="none" stroke="#d8d8d8"/><text class="s" x="${X(c)}" y="${oy + 17}" text-anchor="middle">C* ${c}</text>`;
  s += `<path d="M${ox} ${oy}L${q(ray(N - S, R))}A${R * k} ${R * k} 0 0 0 ${q(ray(N + S, R))}Z" fill="#e9e9e9"/><path d="M${ox} ${oy}L${q(ray(N, R))}" stroke="#1c1c1c"/><path d="M${ox} ${Y(R)}V${oy}H${X(R)}" fill="none" stroke="#1c1c1c"/>`;
  const [tx, ty] = ray(N, R * 1.1);
  s += `<text class="b" x="${tx}" y="${ty + 4}" text-anchor="middle">${N}°, neutral</text><text x="${X(R * 0.93)}" y="${Y(R * 0.72)}">Pinker, leaning cool</text><text x="${ox + 10}" y="${Y(R * 1.03)}">Yellower, leaning warm</text>`;
  // Nhãn hai bên, đẩy ra khi các điểm nằm sát nhau
  const placed = points.map((p) => ({ ...p, x: X(p.lab[1]), y: Y(p.lab[2]) })).sort((a, b) => a.x - b.x).map((p, i, all) => ({ ...p, left: i < all.length / 2, ly: p.y + 5 }));
  // Nhãn không được che chấm của điểm khác: đổi bên nếu bên kia trống
  const hits = (p, left) => placed.some((o) => o !== p && Math.abs(o.y - p.y) < 18 && (left ? o.x < p.x && o.x > p.x - 120 : o.x > p.x && o.x < p.x + 120));
  for (const p of placed) if (hits(p, p.left) && !hits(p, !p.left)) p.left = !p.left;
  for (const side of [true, false]) { const g = placed.filter((p) => p.left === side).sort((a, b) => a.ly - b.ly); g.forEach((p, i) => { if (i && p.ly - g[i - 1].ly < (small ? 24 : 17)) p.ly = g[i - 1].ly + (small ? 24 : 17); }); }
  for (const p of placed) s += `<circle cx="${p.x}" cy="${p.y}" r="9" fill="${p.hex}" stroke="#1c1c1c" stroke-width="1.5"/>`;
  for (const p of placed) s += `<text class="b halo" x="${p.x + (p.left ? -15 : 15)}" y="${p.ly}" text-anchor="${p.left ? 'end' : 'start'}">${esc(p.name)} ${vn(hueOf(p.lab))}°</text>`;
  return svg('-40 -45 700 445', 'Position of each skin area on the a* b* plane', s, small);
}

// items: [{ name, L, hex }]. from, to: tên hai mục cần nối bằng ngoặc.
export function lightnessLadder(items, from, to, small = false) {
  const X = (L) => 10 + L * 6.4, B = 206, sorted = items.toSorted((a, b) => a.L - b.L), rows = [];
  for (const it of sorted) { let n = 0; while (rows.some((r) => r.n === n && Math.abs(X(r.L) - X(it.L)) < (small ? 88 : 40))) n++; rows.push({ ...it, n }); }
  let s = `<defs><linearGradient id="thang">${Array.from({ length: 21 }, (_, i) => `<stop offset="${i * 5}%" stop-color="${grey(i * 5)}"/>`).join('')}</linearGradient></defs><rect x="10" y="${B + 4}" width="640" height="20" fill="url(#thang)" stroke="#b1b1b1"/>`;
  // Cột cao vẽ trước để cột thấp không bị che
  for (const r of rows.toSorted((a, b) => b.n - a.n)) { const h = 38 + r.n * 42; s += `<rect x="${X(r.L) - (r.n ? 5 : 14)}" y="${B - h}" width="${r.n ? 10 : 28}" height="${h}" fill="${r.hex}" stroke="#fff"/>${r.n ? `<rect x="${X(r.L) - 14}" y="${B - h}" width="28" height="12" fill="${r.hex}" stroke="#fff"/>` : ''}`; }
  for (const r of rows) { const h = 38 + r.n * 42; s += `<text class="b halo" x="${X(r.L)}" y="${B - h - 7}" text-anchor="middle">${esc(r.name)} ${vn(r.L, 0)}</text>`; }
  const top = B - 38 - Math.max(...rows.map((r) => r.n)) * 42 - 46;
  const a = items.find((i) => i.name === from), b = items.find((i) => i.name === to);
  if (a && b) { const [l, r] = [Math.min(a.L, b.L), Math.max(a.L, b.L)]; s += `<path d="M${X(l)} ${top + 18}V${top + 8}H${X(r)}V${top + 18}" fill="none" stroke="#1c1c1c"/><text class="b" x="${X((l + r) / 2)}" y="${top + 1}" text-anchor="middle">${esc(from)} and ${esc(to.toLowerCase())} are ${vn(r - l, 0)} points apart</text>`; }
  return svg(`0 ${top - 14} 660 ${264 - top}`, 'Lightness of hair, eyes, brows, lips and skin', s + `<text class="s" x="10" y="${B + 41}">Dark, L* 0</text><text class="s" x="650" y="${B + 41}" text-anchor="end">Light, L* 100</text>`, small);
}

// you: [ấm, sáng, trong]. marks: [{ name, at }], hai nhánh gần nhất.
export function axes(you, marks, hex, small = false) {
  let s = '', tags = ''; // nhãn vẽ sau cùng, để vạch không cắt qua chữ
  [['Cool', 'Warm'], ['Deep', 'Light'], ['Soft', 'Clear']].forEach(([lo, hi], i) => {
    const X = (t) => 70 + (t + 1) * 255, y = (small ? 70 : 44) + i * (small ? 122 : 74), near = Math.abs(marks[0].at[i] - marks[1].at[i]) < 0.45;
    s += `<path d="M70 ${y}H580M325 ${y - 4}V${y + 4}" stroke="#1c1c1c"/><text x="58" y="${y + 4}" text-anchor="end">${lo}</text><text x="592" y="${y + 4}">${hi}</text>`;
    marks.forEach((m, k) => { const name = `${esc(m.name)} ${vn(m.at[i])}`, half = name.length * 5.6; if (small) { s += `<path d="M${X(m.at[i])} ${y - (k ? 39 : 14)}V${y + 8}" stroke="#1c1c1c"/>`; tags += `<text class="s halo" x="${Math.max(half, Math.min(660 - half, X(m.at[i])))}" y="${y - (k ? 45 : 18)}" text-anchor="middle">${name}</text>`; return; } const left = m.at[i] < marks[1 - k].at[i] || (m.at[i] === marks[1 - k].at[i] && !k); s += `<path d="M${X(m.at[i])} ${y - 14}V${y + 8}" stroke="#1c1c1c"/><text class="s" x="${X(m.at[i]) + (near ? (left ? -4 : 4) : 0)}" y="${y - 19}" text-anchor="${near ? (left ? 'end' : 'start') : 'middle'}">${esc(m.name)} ${vn(m.at[i])}</text>`; });
    s += `<circle cx="${X(you[i])}" cy="${y}" r="8" fill="${hex}" stroke="#1c1c1c" stroke-width="1.5"/><text class="b" x="${X(you[i])}" y="${y + (small ? 30 : 24)}" text-anchor="middle">${vn(you[i], 2)}</text>`;
  });
  return svg(`0 0 660 ${small ? 350 : 222}`, 'The client’s position on the three axes', s + tags, small);
}

// rows: [{ name, d }], gần nhất đứng đầu.
export function rankBars(rows, small = false) {
  const x0 = small ? 152 : 94, H = small ? 32 : 24, k = (small ? 412 : 480) / Math.max(...rows.map((x) => x.d));
  return svg(`0 0 660 ${rows.length * H}`, 'Distance to the twelve sub-seasons', rows.map((x, i) => { const top = i < 2, b = top ? 'b' : ''; return `<text class="${b}" x="${x0 - 10}" y="${i * H + H / 2 + (small ? 6 : 3)}" text-anchor="end">${esc(x.name)}</text><rect x="${x0}" y="${i * H + (H - 15) / 2}" width="${(x.d * k).toFixed(1)}" height="15" fill="${top ? '#1c1c1c' : '#b1b1b1'}"/><text class="${b}" x="${(x0 + 8 + x.d * k).toFixed(1)}" y="${i * H + H / 2 + (small ? 6 : 3)}">${vn(x.d, top ? 3 : 2)}</text>`; }).join(''), small);
}

// a, b: { name, colors: [{ name, hex }] }
export function paletteMap(a, b, skinL, small = false) {
  const X = (L) => 60 + L * 5.6, Y = (c) => 230 - Math.min(c, 108) * 2; let s = '';
  for (const c of [0, 25, 50, 75, 100]) s += `<path d="M60 ${Y(c)}H620" stroke="${c ? '#e9e9e9' : '#1c1c1c'}"/><text class="s" x="50" y="${Y(c) + 4}" text-anchor="end">${c}</text>`;
  for (const L of [0, 20, 40, 60, 80, 100]) s += `<text class="s" x="${X(L)}" y="248" text-anchor="middle">${L}</text>`;
  s += `<text x="60" y="6">Chroma C*, higher is more vivid</text><text x="620" y="${small ? 276 : 268}" text-anchor="end">Lightness L*</text><path d="M${X(skinL)} 14V230" stroke="#1c1c1c" stroke-dasharray="3 3"/><text class="halo" x="${X(skinL) + (skinL > 50 ? -6 : 6)}" y="${small ? 32 : 24}" text-anchor="${skinL > 50 ? 'end' : 'start'}">Client’s skin</text>`;
  for (const { hex } of a.colors) { const v = labOfHex(hex); s += `<circle cx="${X(v[0])}" cy="${Y(chromaOf(v))}" r="9" fill="${hex}" stroke="#1c1c1c"/>`; }
  for (const { hex } of b.colors) { const v = labOfHex(hex); s += `<rect x="${X(v[0]) - 8}" y="${Y(chromaOf(v)) - 8}" width="16" height="16" fill="${hex}" stroke="#1c1c1c"/>`; }
  return svg(`0 -12 660 ${small ? 300 : 284}`, 'Lightness and chroma of the two palettes', s + `<circle cx="70" cy="${small ? 270 : 264}" r="7" fill="#fff" stroke="#1c1c1c"/><text x="84" y="${small ? 276 : 268}">${esc(a.name)}</text><rect x="${small ? 216 : 170}" y="${small ? 263 : 257}" width="14" height="14" fill="#fff" stroke="#1c1c1c"/><text x="${small ? 238 : 191}" y="${small ? 276 : 268}">${esc(b.name)}</text>`, small);
}

// axesList: trục và cặp khăn của drape.js. images: { '#HEX': data URI }. answers: phiếu chấm.
const ASK = { warmth: 'Which drape evens out the skin?', light: 'Which drape keeps the eye on the face?', clarity: 'Which drape defines the lip line more clearly?' };
export const askFor = (id) => ASK[id];
export function drapeBoard(axesList, images, answers = {}) {
  const cell = (c, on, side) => `<figure>${images[c.hex] ? `<img src="${esc(images[c.hex])}" alt="${esc(c.name)} drape">` : `<i style="background:${c.hex}"></i>`}<figcaption><span class="box${on ? ' on' : ''}"></span>${esc(c.name)}<br>${side}</figcaption></figure>`;
  return axesList.map((x) => `<div class="row"><div><b>${x.a} or ${x.b.toLowerCase()}</b>${ASK[x.id]}</div>${x.pairs.slice(0, 2).map((p) => `<div class="two">${cell(p.a, answers[p.id] === 'a', x.a)}${cell(p.b, answers[p.id] === 'b', x.b)}</div>`).join('')}</div>`).join('');
}

// Vòng mười hai nhánh theo thứ tự quen dùng trong nghề. Chấm càng to, nhánh càng gần số đo.
const RING = ['xuan_trong', 'xuan_am', 'xuan_sang', 'ha_sang', 'ha_lanh', 'ha_diu', 'thu_diu', 'thu_am', 'thu_sau', 'dong_sau', 'dong_lanh', 'dong_trong'];
export function seasonWheel(rank, small = false) {
  const at = Object.fromEntries(rank.map((x, i) => [x.id, { ...x, i }])), [near, far] = [rank[0].d, rank.at(-1).d], cx = 230, cy = 165, R = 118;
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#b1b1b1"/>`;
  RING.forEach((id, k) => {
    const t = (k * 30 + 15 - 90) * D, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t), { d, i } = at[id], r = 7 + 14 * (1 - (d - near) / (far - near || 1)), o = R + r + 9, right = Math.cos(t) > 0;
    s += `<circle data-id="${id}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${SEASONS[id].face[0].hex}" stroke="${i < 2 ? '#1c1c1c' : '#fff'}" stroke-width="${i < 2 ? 2.5 : 1}"/><text class="${i < 2 ? 'b' : 's'}" x="${(cx + o * Math.cos(t)).toFixed(1)}" y="${(cy + o * Math.sin(t) + 4).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${esc(SEASONS[id].name)}</text>`;
  });
  return svg('0 0 460 330', `Twelve sub-season wheel, closest is ${SEASONS[rank[0].id].name}`, s + `<text class="b" x="${cx}" y="${cy - 2}" text-anchor="middle">${esc(SEASONS[rank[0].id].name)}</text><text class="s" x="${cx}" y="${cy + 16}" text-anchor="middle">closest to the measurements</text>`, small);
}
