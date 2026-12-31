// Tìm gương mặt trong mọi kiểu ảnh. Bộ tìm chỉ nhạy khi mặt chiếm phần vừa phải của khung,
// nên khi soi cả ảnh không thấy thì nới khung (ảnh sát mặt), rồi soi từng ô (ảnh toàn thân).
export const box = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.hypot(p[454][0] - p[234][0], p[454][1] - p[234][1]) }; };
// Các khung cần soi, theo điểm ảnh của ảnh gốc: [x, y, rộng, cao]. Mỗi lượt là một nhóm khung.
export function passes(W, H) {
  const out = [[[0, 0, W, H]], [[-W * 0.35, -H * 0.35, W * 1.7, H * 1.7]]], long = Math.max(W, H);
  for (const k of [0.5, 0.3]) {
    const s = Math.round(long * k), line = (n) => (n <= s ? [(n - s) / 2] : Array.from({ length: Math.ceil((n - s) / (s / 2)) + 1 }, (_, i, a = Math.ceil((n - s) / (s / 2))) => (n - s) * i / a));
    out.push(line(H).flatMap((y) => line(W).map((x) => [x, y, s, s])));
  }
  return out;
}
// Bỏ mặt trùng do các ô chồng lên nhau, xếp mặt lớn nhất lên đầu
export function distinct(faces) {
  const kept = [];
  for (const p of [...faces].sort((a, b) => box(b).w - box(a).w)) { const a = box(p); if (!kept.some((q) => { const b = box(q); return Math.hypot(a.x - b.x, a.y - b.y) < b.w * 0.6; })) kept.push(p); }
  return kept;
}
// Người đứng xa phía sau có mặt nhỏ hơn hẳn thì không tính là hai khách
export const crowded = (kept) => kept.length > 1 && box(kept[1]).w > box(kept[0]).w * 0.55;
// Mặt nhỏ trong ảnh lớn: cắt lại quanh khách để đo trên điểm ảnh gốc. Trả về null khi giữ nguyên cả ảnh.
export function closeUp(p, W, H, max) {
  const b = box(p), k = Math.min(1, max / Math.max(W, H)); if (b.w * k >= 200) return null;
  const w = Math.min(W, b.w * 4.4), h = Math.min(H, b.w * 5), x = Math.max(0, Math.min(W - w, b.x - w / 2)), y = Math.max(0, Math.min(H - h, b.y - h * 0.42));
  return [x, y, w, h].map(Math.round);
}
// Mũi lệch hẳn về một bên má là mặt đang quay nghiêng
export const turned = (p) => { const d = (i) => Math.hypot(p[1][0] - p[i][0], p[1][1] - p[i][1]), a = d(234), b = d(454); return Math.max(a, b) / Math.max(1, Math.min(a, b)) > 2.2; };
// Ảnh nằm ngang hoặc lộn ngược: số lần xoay 90 độ theo chiều kim đồng hồ để đầu hướng lên
export const quarter = (p) => (4 - Math.round(Math.atan2(p[10][0] - p[152][0], p[152][1] - p[10][1]) / (Math.PI / 2))) % 4;
export const spin = ([x, y], q, W, H) => [[x, y], [H - y, x], [W - x, H - y], [y, W - x]][q];
// Ảnh cắt mất miệng hoặc cằm thì không đo được môi và cổ
export const cutOff = (p, W, H) => [152, 17, 50, 280].some((i) => p[i][0] < 0 || p[i][0] > W || p[i][1] < 0 || p[i][1] > H);
