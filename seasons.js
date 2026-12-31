// Bảng 12 mùa. Mỗi mùa có tọa độ [ấm, sáng, trong], mỗi trục từ -1 đến 1.
// Các tọa độ là điểm xuất phát theo quy ước nghề, nên chỉnh lại bằng kết quả thử vải thật.
const c = (...pairs) => pairs.map(([name, hex]) => ({ name, hex: '#' + hex }));

export const SEASONS = {
  xuan_sang: { name: 'Xuân Sáng', en: 'Light Spring', at: [0.5, 0.9, 0.3], look: 'ấm, sáng, nhẹ', metal: 'Vàng sáng, vàng hồng',
    base: c(['Kem ấm', 'F8E8C4'], ['Lạc đà sáng', 'D9B27C'], ['Xám ấm nhạt', 'C9BFB0']),
    face: c(['Đào', 'FFC09F'], ['Hồng san hô nhạt', 'FF9E8A'], ['Vàng bơ', 'FBDD74'], ['Mint ấm', '9ADBB8']),
    accent: c(['Lam ngọc nhạt', '6CCFC4'], ['Xanh trời ấm', '7DB9E8']),
    more: c(['Hồng đào sáng', 'F7B2B7'], ['Xanh lá non', 'C3DD8E'], ['Hoa cà ấm', 'C9A7D8']),
    avoid: c(['Đen', '17181C'], ['Tím mận', '5A1550']) },
  xuan_am: { name: 'Xuân Ấm', en: 'Warm Spring', at: [1, 0.3, 0.4], look: 'ấm rõ, tươi', metal: 'Vàng sáng',
    base: c(['Kem ấm', 'F8E8C4'], ['Mật ong', 'A86B32'], ['Lạc đà sáng', 'D9B27C']),
    face: c(['San hô', 'FF7F5C'], ['Cam mơ', 'FBA74A'], ['Vàng bơ', 'FBDD74'], ['Lá mạ', '9CCB3B']),
    accent: c(['Lam ngọc', '2FB8AC'], ['Đỏ cam', 'E8432E']),
    more: c(['Hồng cá hồi', 'F79C86'], ['Xanh cỏ', '6FA23C'], ['Vàng nghệ', 'F2B21B']),
    avoid: c(['Hồng lạnh', 'E79BC0'], ['Xám lạnh', '8A93A0']) },
  xuan_trong: { name: 'Xuân Trong', en: 'Bright Spring', at: [0.4, 0.2, 1], look: 'tươi, trong, tương phản', metal: 'Vàng bóng',
    base: c(['Trắng ngà', 'FBF6EA'], ['Navy ấm', '1F3A68'], ['Nâu sô-cô-la', '5A3420']),
    face: c(['San hô tươi', 'FF5A3C'], ['Vàng nắng', 'FFD93B'], ['Xanh lá tươi', '18B56A'], ['Hồng tươi ấm', 'FF5C8A']),
    accent: c(['Xanh dương tươi', '1E88E5'], ['Lam ngọc', '2FB8AC']),
    more: c(['Cam tươi', 'FF8A1F'], ['Lá mạ tươi', '9BD32E'], ['Tím ấm', '7A4FD0']),
    avoid: c(['Hồng khói', 'B98C98'], ['Ô liu xám', '8B8A6A']) },
  ha_sang: { name: 'Hạ Sáng', en: 'Light Summer', at: [-0.5, 0.9, -0.2], look: 'lạnh, sáng, nhẹ', metal: 'Bạc mờ, vàng trắng',
    base: c(['Trắng sữa', 'EFEFEC'], ['Xám khói nhạt', 'C3C8CE'], ['Xanh denim nhạt', '8FA9C6']),
    face: c(['Hồng phấn', 'EFC3CE'], ['Lavender', 'C0B3DC'], ['Xanh baby', 'ADCCE6'], ['Bạc hà lạnh', 'BFDCD3']),
    accent: c(['Hồng sen', 'CF7F99'], ['Xanh dương dịu', '6FA0D0']),
    more: c(['Hồng dâu sữa', 'E3A0B5'], ['Vàng kem lạnh', 'F3EBC0'], ['Xám xanh nhạt', 'A9BCC6']),
    avoid: c(['Cam cháy', 'C4562B'], ['Đen', '17181C']) },
  ha_lanh: { name: 'Hạ Lạnh', en: 'Cool Summer', at: [-1, 0.2, -0.4], look: 'lạnh rõ, dịu', metal: 'Bạc, bạch kim mờ',
    base: c(['Xanh thép', '476079'], ['Xám khói', 'A9AFB6'], ['Trắng sữa', 'EFEFEC']),
    face: c(['Hồng sen', 'CF7F99'], ['Đỏ dâu', 'B54A63'], ['Hoa cà', '9285B4'], ['Xanh denim', '6788AC']),
    accent: c(['Mận dịu', '7B4A72'], ['Xanh biển lạnh', '3F7FA8']),
    more: c(['Mâm xôi', 'A93A68'], ['Xanh ngọc lạnh', '4F9C9E'], ['Tím oải hương', '8478B8']),
    avoid: c(['Cam mơ', 'FBA74A'], ['Mù tạt', 'CE9A2A']) },
  ha_diu: { name: 'Hạ Dịu', en: 'Soft Summer', at: [-0.3, 0, -1], look: 'lạnh nhẹ, pha xám', metal: 'Bạc mờ, vàng hồng nhạt',
    base: c(['Xám khói', 'A9AFB6'], ['Nâu hồng', '937A7C'], ['Xanh thép', '476079']),
    face: c(['Hồng khói', 'B98C98'], ['Xô thơm lạnh', '8DB0A4'], ['Xanh xám', '8AA0AE'], ['Tím khói', '9A93A8']),
    accent: c(['Đỏ dâu dịu', '9E5163'], ['Xanh rêu lạnh', '557A72']),
    more: c(['Be hồng', 'CDB7B2'], ['Mận khói', '6F5468'], ['Xanh khói đậm', '5E7486']),
    avoid: c(['Cam neon', 'FF6A1A'], ['Vàng chanh', 'F4EC4E']) },
  thu_diu: { name: 'Thu Dịu', en: 'Soft Autumn', at: [0.3, 0, -1], look: 'ấm nhẹ, pha đất', metal: 'Vàng mờ, đồng nhạt',
    base: c(['Yến mạch', 'E9D9B8'], ['Nâu cát', 'B08D6A'], ['Ô liu xám', '8B8A6A']),
    face: c(['Hồng đất', 'D08A6E'], ['Xanh xô thơm', '9A9A72'], ['Đào đất', 'D9AE8C'], ['Xanh cổ vịt dịu', '5F8583']),
    accent: c(['Gạch dịu', 'A85D45'], ['Vàng đồng', 'A87A2E']),
    more: c(['Rêu nhạt', '6F7350'], ['Nâu mocha', '7B5E4C'], ['Tím nâu dịu', '8E6A74']),
    avoid: c(['Fuchsia', 'D4147F'], ['Cobalt', '0B47B5']) },
  thu_am: { name: 'Thu Ấm', en: 'Warm Autumn', at: [1, -0.3, -0.3], look: 'ấm rõ, đậm sắc đất', metal: 'Vàng cổ, đồng',
    base: c(['Yến mạch', 'E9D9B8'], ['Caramel', 'B5793D'], ['Ca cao', '5C3A26']),
    face: c(['Cam đất', 'C4622D'], ['Mù tạt', 'CE9A2A'], ['Ô liu', '75732F'], ['Gạch', 'A2432B']),
    accent: c(['Xanh cổ vịt', '1F5C5B'], ['Vàng đồng', 'A87A2E']),
    more: c(['Đồng đỏ', '8F4A25'], ['Xanh rừng', '47592F'], ['Mơ chín', 'DE9550']),
    avoid: c(['Hồng phấn lạnh', 'EFC3CE'], ['Xanh băng', 'D5EAF6']) },
  thu_sau: { name: 'Thu Sâu', en: 'Deep Autumn', at: [0.5, -0.9, 0], look: 'ấm, sâu, đậm', metal: 'Vàng cổ, đồng đỏ',
    base: c(['Nâu đen', '3B2418'], ['Ca cao', '5C3A26'], ['Yến mạch', 'E9D9B8']),
    face: c(['Đỏ rượu ấm', '7A2A26'], ['Rêu', '4D5A2E'], ['Xanh cổ vịt', '1F5C5B'], ['Cam đất', 'C4622D']),
    accent: c(['Mù tạt', 'CE9A2A'], ['Gạch', 'A2432B']),
    more: c(['Tím cà', '4A2436'], ['Xanh dầu', '16404A'], ['Đồng cổ', '8C5E22']),
    avoid: c(['Hồng phấn', 'EFC3CE'], ['Lavender', 'C0B3DC']) },
  dong_sau: { name: 'Đông Sâu', en: 'Deep Winter', at: [-0.5, -0.9, 0.2], look: 'lạnh, sâu, đậm', metal: 'Bạc sáng',
    base: c(['Đen', '17181C'], ['Navy', '101C48'], ['Trắng tinh', 'F8FAFD']),
    face: c(['Đỏ rượu lạnh', '7D1030'], ['Tím mận', '5A1550'], ['Lục bảo sâu', '0E4A3C'], ['Tím hoàng gia', '4B2A9B']),
    accent: c(['Đỏ lạnh', 'C4002F'], ['Xanh băng', 'D5EAF6']),
    more: c(['Xám than', '3C4048'], ['Xanh cổ vịt lạnh', '0B4F63'], ['Hồng mâm xôi sâu', 'A0174F']),
    avoid: c(['Be vàng', 'E3CFA0'], ['Đào', 'FFC09F']) },
  dong_lanh: { name: 'Đông Lạnh', en: 'Cool Winter', at: [-1, -0.3, 0.5], look: 'lạnh rõ, sắc nét', metal: 'Bạc sáng, bạch kim',
    base: c(['Trắng tinh', 'F8FAFD'], ['Xám than', '3C4048'], ['Navy', '101C48']),
    face: c(['Đỏ lạnh', 'C4002F'], ['Cobalt', '0B47B5'], ['Fuchsia', 'D4147F'], ['Lục bảo', '00785A']),
    accent: c(['Tím hoàng gia', '4B2A9B'], ['Xanh băng', 'D5EAF6']),
    more: c(['Hồng băng', 'F3D3E2'], ['Xanh dương lạnh', '2F7FC8'], ['Rượu nho', '6B1440']),
    avoid: c(['Cam đất', 'C4622D'], ['Mù tạt', 'CE9A2A']) },
  dong_trong: { name: 'Đông Trong', en: 'Bright Winter', at: [-0.4, -0.1, 1], look: 'rực, trong, tương phản mạnh', metal: 'Bạc bóng',
    base: c(['Trắng tinh', 'F8FAFD'], ['Đen', '17181C'], ['Navy', '101C48']),
    face: c(['Đỏ thuần', 'E0112B'], ['Fuchsia', 'D4147F'], ['Xanh điện', '2437E0'], ['Ngọc tươi', '00A37A']),
    accent: c(['Vàng chanh', 'F4EC4E'], ['Xanh băng', 'D5EAF6']),
    more: c(['Tím điện', '6A1FD0'], ['Hồng nóng', 'FF3D94'], ['Xanh dương ngọc', '009FD6']),
    avoid: c(['Nâu cát', 'B08D6A'], ['Hồng khói', 'B98C98']) },
};

// Màu mang thông điệp, theo thứ tự các nét trong TRAITS. Đây là quy ước phối đồ, không phải phép đo tính cách.
export const TRAITS = { calm: 'Điềm tĩnh', warm: 'Ấm áp', decisive: 'Quyết đoán', bright: 'Lạc quan', balanced: 'Cân bằng', creative: 'Sáng tạo' };
const MESSAGE = {
  xuan_sang: ['Xanh trời ấm', 'Đào', 'Hồng san hô nhạt', 'Vàng bơ', 'Mint ấm', 'Lam ngọc nhạt'],
  xuan_am: ['Lam ngọc', 'Cam mơ', 'Đỏ cam', 'Vàng bơ', 'Lá mạ', 'San hô'],
  xuan_trong: ['Xanh dương tươi', 'Hồng tươi ấm', 'San hô tươi', 'Vàng nắng', 'Xanh lá tươi', 'Lam ngọc'],
  ha_sang: ['Xanh baby', 'Hồng phấn', 'Xanh dương dịu', 'Hồng sen', 'Bạc hà lạnh', 'Lavender'],
  ha_lanh: ['Xanh denim', 'Hồng sen', 'Đỏ dâu', 'Xanh biển lạnh', 'Xanh thép', 'Hoa cà'],
  ha_diu: ['Xanh xám', 'Hồng khói', 'Đỏ dâu dịu', 'Xô thơm lạnh', 'Xanh rêu lạnh', 'Tím khói'],
  thu_diu: ['Xanh cổ vịt dịu', 'Đào đất', 'Gạch dịu', 'Vàng đồng', 'Xanh xô thơm', 'Hồng đất'],
  thu_am: ['Xanh cổ vịt', 'Cam đất', 'Gạch', 'Mù tạt', 'Ô liu', 'Vàng đồng'],
  thu_sau: ['Xanh cổ vịt', 'Cam đất', 'Gạch', 'Mù tạt', 'Rêu', 'Đỏ rượu ấm'],
  dong_sau: ['Navy', 'Đỏ rượu lạnh', 'Đỏ lạnh', 'Xanh băng', 'Lục bảo sâu', 'Tím hoàng gia'],
  dong_lanh: ['Cobalt', 'Fuchsia', 'Đỏ lạnh', 'Xanh băng', 'Lục bảo', 'Tím hoàng gia'],
  dong_trong: ['Xanh điện', 'Fuchsia', 'Đỏ thuần', 'Vàng chanh', 'Ngọc tươi', 'Xanh băng'],
};
export const messageColor = (season, trait) => colorsOf(season).find((x) => x.name === MESSAGE[season][Object.keys(TRAITS).indexOf(trait)]);

// Mười hai màu của một nhánh: nền, gần mặt, nhấn và ba màu mở rộng
export const fullPalette = (id) => { const s = SEASONS[id]; return [...s.base, ...s.face, ...s.accent, ...s.more]; };
export const colorsOf = (id) => { const s = SEASONS[id]; return [...s.base, ...s.face, ...s.accent]; };

// Câu hỏi: dùng chung cho giao diện và cho việc kiểm tra dữ liệu ở máy chủ.
export const TESTS = {
  metal: { q: 'Đặt trang sức cạnh gương mặt, da đều màu hơn với', o: { gold: 'Vàng', silver: 'Bạc', unsure: 'Chưa rõ' } },
  white: { q: 'Áo nào làm mặt sáng hơn', o: { cream: 'Trắng kem', white: 'Trắng tinh', unsure: 'Chưa rõ' } },
  drape: { q: 'Khi thử vải, nhóm bạn chọn', o: { warm: 'Vải tông ấm', cool: 'Vải tông lạnh', unsure: 'Chưa thử' } },
  hair: { q: 'Tóc tự nhiên của bạn', o: { black: 'Đen', darkbrown: 'Nâu đen', brown: 'Nâu', light: 'Sáng hoặc bạc' } },
};
export const GOALS = {
  occasion: { q: 'Bạn cần phối đồ cho dịp nào', o: { work: 'Đi làm', client: 'Gặp khách hàng', interview: 'Phỏng vấn', present: 'Thuyết trình', daily: 'Ngày thường', travel: 'Dạo phố, du lịch', date: 'Hẹn hò', wedding: 'Dự cưới', formal: 'Lễ trang trọng', event: 'Tiệc, sự kiện' } },
  trait: { q: 'Nét tính cách bạn muốn thể hiện', o: TRAITS },
  mood: { q: 'Cảm xúc bạn muốn mang theo', o: { calm: 'Bình yên', confident: 'Tự tin', cheerful: 'Vui tươi', gentle: 'Dịu dàng', focused: 'Tập trung', romantic: 'Lãng mạn' } },
  style: { q: 'Phong cách bạn thích mặc', o: { minimal: 'Tối giản', classic: 'Cổ điển', soft: 'Mềm mại', bold: 'Nổi bật' } },
};

// Công thức 60, 30, 10: bối cảnh chọn màu nền, tính cách chọn màu gần mặt, cảm xúc chọn màu nhấn.
// Độ sáng và độ rực mong muốn của từng cảm xúc là quy ước phối đồ.
const MOOD = { calm: [0.8, 0.05], confident: [0.5, 0.2], cheerful: [0.82, 0.16], gentle: [0.85, 0.07], focused: [0.45, 0.05], romantic: [0.4, 0.13] };
const DARK = ['client', 'interview', 'formal'], LIGHT = ['daily', 'travel'];
function lightChroma(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), n = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * n, Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * n, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * n)];
}
export function lookFor(season, goals) {
  const near = messageColor(season, goals.trait), used = new Set([near.name]);
  const base = SEASONS[season].base.filter((x) => !used.has(x.name)).sort((a, b) => lightChroma(a.hex)[0] - lightChroma(b.hex)[0]);
  const main = base[DARK.includes(goals.occasion) ? 0 : LIGHT.includes(goals.occasion) ? base.length - 1 : Math.floor((base.length - 1) / 2)];
  used.add(main.name);
  const [tl, tc] = MOOD[goals.mood], gap = (x) => { const [l, c] = lightChroma(x.hex); return Math.hypot(l - tl, (c - tc) * 2.5); };
  const accent = colorsOf(season).filter((x) => !used.has(x.name)).sort((a, b) => gap(a) - gap(b))[0];
  return { main, near, accent };
}
