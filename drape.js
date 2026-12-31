// Phiếu thử vải: danh sách cặp vải và cách tính gợi ý. Dùng chung cho trang chuyên gia và máy chủ.
import { nearestSeasons } from './color.js';

const p = (id, a, ah, b, bh) => ({ id, a: { name: a, hex: '#' + ah }, b: { name: b, hex: '#' + bh } });
// Đổi tên và mã màu ở đây cho khớp bộ vải thật của bạn. Giữ nguyên id sau khi đã có phiếu.
export const AXES = [
  { id: 'warmth', name: 'Nhiệt độ', a: 'Ấm', b: 'Lạnh', pairs: [
    p('w1', 'Đỏ cam', 'D9432F', 'Đỏ anh đào', 'C0143C'), p('w2', 'Hồng đào', 'F5A58C', 'Hồng phấn', 'EBA3BC'),
    p('w3', 'Vàng nghệ', 'E3AE2B', 'Vàng chanh', 'E6DD55'), p('w4', 'Nâu caramel', 'A9713A', 'Nâu xám', '7F6C70')] },
  { id: 'light', name: 'Độ sáng', a: 'Sáng', b: 'Sâu', pairs: [
    p('l1', 'Hồng nhạt', 'F3C9CC', 'Đỏ rượu', '6E1E2C'), p('l2', 'Xanh nhạt', 'BFD6E8', 'Navy', '1B2A52'), p('l3', 'Be sáng', 'E8DCC6', 'Nâu đậm', '4A3226')] },
  { id: 'clarity', name: 'Độ rực', a: 'Trong', b: 'Dịu', pairs: [
    p('c1', 'Đỏ tươi', 'D8202F', 'Đỏ khói', 'A65B57'), p('c2', 'Xanh lá tươi', '1DA765', 'Xô thơm', '8BA58F'), p('c3', 'Xanh dương tươi', '1F6FE0', 'Xanh xám', '7F95AA')] },
];
export const PAIR_IDS = AXES.flatMap((x) => x.pairs.map((q) => q.id));
export const MIN_PER_AXIS = 2;

export const CHOICES = {
  daylight: { q: 'Ánh sáng', o: { window: 'Cạnh cửa sổ ban ngày', lamp: 'Đèn ban ngày 5.000 đến 6.500 K', other: 'Ánh sáng khác' } },
  makeup: { q: 'Gương mặt', o: { bare: 'Mặt mộc', makeup: 'Có trang điểm' } },
  certainty: { q: 'Mức chắc chắn của bạn', o: { high: 'Chắc chắn', medium: 'Tương đối', low: 'Còn phân vân' } },
};
export const standard = (s) => s.daylight !== 'other' && s.makeup === 'bare';

// Điểm mỗi trục từ -1 đến 1. Trả về null khi chưa đủ cặp vải.
export function suggest(answers) {
  const score = {};
  for (const x of AXES) {
    const v = x.pairs.map((q) => ({ a: 1, b: -1, same: 0 })[answers[q.id]]).filter((n) => n !== undefined);
    if (v.length < MIN_PER_AXIS) return null;
    score[x.id] = v.reduce((s, n) => s + n, 0) / v.length;
  }
  const ranked = nearestSeasons(score.warmth, score.light, score.clarity);
  return { score, primary: ranked[0].id, secondary: ranked[1].id };
}

export const GROUPS = { xuan: 'Xuân', ha: 'Hạ', thu: 'Thu', dong: 'Đông' };
export const groupOf = (season) => season.split('_')[0];
export const EYES = { black: 'Đen', darkbrown: 'Nâu đậm', brown: 'Nâu', light: 'Sáng màu' };

export const CONSENT_VERSION = '2026-12';
export const CONSENT_HOW = { screen: 'Khách tự đọc và xác nhận trên máy', paper: 'Khách ký phiếu giấy' };
export const CONSENT = {
  use: 'Tôi từ 18 tuổi trở lên và đồng ý cho lưu tên, liên hệ, số đo màu da, phiếu thử vải để tư vấn màu sắc cá nhân cho tôi. Ảnh của tôi không được lưu.',
  research: 'Tôi đồng ý cho dùng số đo và kết quả của tôi, không kèm tên và liên hệ, để cải thiện phần mềm.',
  rights: 'Tôi có thể xem, sửa, rút lại đồng ý hoặc yêu cầu xóa hồ sơ bất cứ lúc nào. Mục thứ hai là tùy chọn và không ảnh hưởng đến buổi tư vấn.',
};
