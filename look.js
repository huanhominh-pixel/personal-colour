// Phần kết quả nhìn thấy ngay: màu trên gương mặt, bộ phối theo dịp, bản đồ trang điểm.
// Màu gương mặt là số đo. Bộ phối và trang điểm là quy ước nghề, chuyên gia thử lại trên da.
import { SEASONS, colorsOf, lookFor } from './seasons.js';
import { hexOfLab, vn } from './indices.js';
import { hairLab } from './guide.js';

export function faceColors(m, tests) {
  const r = m.regions || {}, f = m.features || {}, cheeks = [r.left, r.right].filter(Boolean), cheek = cheeks.length ? [0, 1, 2].map((k) => cheeks.reduce((s, c) => s + c[k], 0) / cheeks.length) : null;
  return [['Má', cheek], ['Trán', r.forehead], ['Cổ', r.neck], ['Môi', f.lip], ['Tóc', f.hair && hairLab(m, tests)], ['Mắt', f.eye]].filter(([, v]) => v).map(([name, lab]) => ({ name, lab, hex: hexOfLab(lab) }));
}
const side = (v, lo, mid, hi) => (v > 0.15 ? hi : v < -0.15 ? lo : mid);
export const traitsOf = ({ warmth, light, clarity }) => [side(warmth, 'Lạnh', 'Trung tính', 'Ấm'), side(light, 'Sâu', 'Vừa', 'Sáng'), side(clarity, 'Dịu', 'Vừa', 'Trong')];

export function labWords(m) {
  return [
    { axis: 'L*, độ sáng', word: m.L >= 68 ? 'Da sáng' : m.L >= 55 ? 'Da trung bình' : 'Da sâu', value: vn(m.L), text: 'Từ 0 là đen đến 100 là trắng. Quyết định độ sáng của màu đặt gần mặt.' },
    { axis: 'a*, lục sang đỏ', word: m.a >= 16 ? 'Hồng rõ' : m.a >= 9 ? 'Hồng vừa' : 'Ít hồng', value: vn(m.a), text: 'Lượng hồng trên da. Phấn má và da ửng đỏ làm tăng số này.' },
    { axis: 'b*, lam sang vàng', word: m.b >= 22 ? 'Vàng rõ' : m.b >= 14 ? 'Vàng vừa' : 'Ít vàng', value: vn(m.b), text: 'Lượng vàng trên da. Đọc cùng a* để biết sắc da ấm hay lạnh.' },
  ];
}

const DAYS = [['Đi làm', 'work', 'calm', 'focused'], ['Thuyết trình', 'present', 'decisive', 'confident'], ['Hẹn hò', 'date', 'warm', 'romantic'], ['Dạo phố', 'travel', 'bright', 'cheerful']];
export const outfitsFor = (id) => DAYS.map(([name, occasion, trait, mood]) => ({ name, ...lookFor(id, { occasion, trait, mood }) }));

const SHADES = {
  'San hô nhạt': 'F0907A', 'Đào hồng': 'EFA08C', 'Hồng mơ': 'E58373', 'San hô': 'EE6C55', 'Cam đỏ': 'E04A32', 'Đỏ san hô': 'E2443A', 'Hồng tươi ấm': 'F2606E', 'Hồng đất': 'B9705F', 'Be đào': 'CC9079', 'Gạch dịu': 'A85D4B', 'Nâu hồng ấm': '9C6455', 'Đỏ gạch': 'A23F2C', 'Cam cháy': 'B9532E', 'Nâu đỏ': '7E3427', 'Đỏ rượu ấm': '7A2A26',
  'Hồng phấn': 'E9A5B4', 'Hồng sen': 'D6688C', 'Hoa hồng': 'CF8093', 'Mâm xôi': 'C24A73', 'Đỏ dâu': 'B4304F', 'Hồng khói': 'B07F8A', 'Hoa cà khói': '9A7186', 'Đỏ dâu dịu': '9E5163', 'Nâu hồng lạnh': '96686C', 'Đỏ rượu lạnh': '7D1030', 'Mận': '5E2148', 'Đỏ lạnh': 'C4002F', 'Fuchsia': 'D4147F', 'Đỏ thuần': 'D8102C', 'Đỏ anh đào': 'A5112F',
  'Đào': 'F3AE93', 'Mơ chín': 'EDA07A', 'San hô mềm': 'EE8C78', 'Đất nung nhạt': 'C98672', 'Quế': 'B5694F', 'Phấn lạnh': 'EDB3C0', 'Hồng dịu': 'D98FA0', 'Dâu lạnh': 'CC6485', 'Khói hồng': 'BC8C96', 'Mận nhạt': '9D5870',
  'Kem óng': 'EFDDBB', 'Sâm banh': 'DDBE8A', 'Đồng': 'B07A45', 'Nâu mật': '8E5F38', 'Ô liu': '6E6B3A', 'Cà phê': '5A3A28', 'Xô thơm': '98996F', 'Taupe ấm': '9A8270', 'Đồng đỏ': '97502F', 'Trắng ngọc': 'EEEAEA', 'Bạc': 'BFC3C9', 'Hồng taupe': 'B39A9B', 'Tím khói': '8F879C', 'Xám xanh': '78879A', 'Xám than': '45484F', 'Mận sâu': '4E2E45', 'Navy': '1E2A4E', 'Lavender': 'BDB0D3',
  'Nâu đen': '2E1F19', 'Sô-cô-la': '4E3122', 'Nâu mềm': '6B4C3A', 'Nâu xám': '5B504C', 'Đen': '17181C',
};
// Mỗi nhánh: má hồng | mắt | kẻ mắt | son môi
const MAKEUP = {
  xuan_sang: 'Đào,San hô mềm,Mơ chín|Kem óng,Sâm banh,Taupe ấm,Nâu mật|Nâu mềm,Sô-cô-la|Đào hồng,San hô nhạt,Hồng mơ,San hô', xuan_am: 'Mơ chín,San hô mềm,Đào|Kem óng,Sâm banh,Đồng,Nâu mật|Sô-cô-la,Nâu mềm|San hô nhạt,San hô,Cam đỏ,Hồng mơ', xuan_trong: 'San hô mềm,Đào,Mơ chín|Kem óng,Sâm banh,Đồng,Cà phê|Nâu đen,Sô-cô-la|San hô,Hồng tươi ấm,Đỏ san hô,Cam đỏ',
  ha_sang: 'Phấn lạnh,Hồng dịu,Khói hồng|Trắng ngọc,Lavender,Hồng taupe,Xám xanh|Nâu xám,Xám than|Hồng phấn,Hoa hồng,Hồng sen,Hồng khói', ha_lanh: 'Hồng dịu,Phấn lạnh,Dâu lạnh|Trắng ngọc,Bạc,Tím khói,Xám xanh|Xám than,Navy|Hoa hồng,Hồng sen,Mâm xôi,Đỏ dâu', ha_diu: 'Khói hồng,Hồng dịu,Mận nhạt|Trắng ngọc,Hồng taupe,Tím khói,Xám xanh|Nâu xám,Xám than|Hồng khói,Nâu hồng lạnh,Hoa cà khói,Đỏ dâu dịu',
  thu_diu: 'Đất nung nhạt,Đào,Quế|Kem óng,Taupe ấm,Xô thơm,Nâu mật|Nâu mềm,Sô-cô-la|Be đào,Hồng đất,Nâu hồng ấm,Gạch dịu', thu_am: 'Mơ chín,Đất nung nhạt,Quế|Sâm banh,Đồng,Ô liu,Đồng đỏ|Sô-cô-la,Nâu đen|Hồng đất,Cam cháy,Gạch dịu,Đỏ gạch', thu_sau: 'Quế,Đất nung nhạt,Mơ chín|Sâm banh,Đồng đỏ,Ô liu,Cà phê|Nâu đen,Sô-cô-la|Gạch dịu,Đỏ gạch,Nâu đỏ,Đỏ rượu ấm',
  dong_sau: 'Mận nhạt,Dâu lạnh,Hồng dịu|Bạc,Tím khói,Mận sâu,Xám than|Đen,Navy|Đỏ dâu,Đỏ anh đào,Đỏ rượu lạnh,Mận', dong_lanh: 'Dâu lạnh,Hồng dịu,Phấn lạnh|Trắng ngọc,Bạc,Xám xanh,Navy|Đen,Navy|Mâm xôi,Fuchsia,Đỏ lạnh,Đỏ rượu lạnh', dong_trong: 'Dâu lạnh,Phấn lạnh,Hồng dịu|Trắng ngọc,Bạc,Xám than,Navy|Đen,Xám than|Hồng sen,Fuchsia,Đỏ lạnh,Đỏ thuần',
};
export function makeupFor(id, m) {
  const s = SEASONS[id], warm = s.at[0] > 0, clear = s.at[2] > 0.35, soft = s.at[2] < -0.35, all = colorsOf(id), neck = m.regions?.neck || m.regions?.left || [m.L, m.a, m.b];
  const [blush, eye, liner, lip] = MAKEUP[id].split('|').map((g) => g.split(',').map((name) => ({ name, hex: '#' + SHADES[name] })));
  return [
    { name: 'Kem nền', shades: [{ name: m.regions?.neck ? 'Màu cổ đo được' : 'Màu da đo được', hex: hexOfLab(neck) }], note: `Chọn tông ${warm ? 'vàng hoặc đào' : 'hồng hoặc trung tính'}. Quệt thử dọc xương hàm dưới ánh sáng ban ngày, không chọn theo mã màu trên ảnh.` },
    { name: 'Má hồng', shades: blush, note: soft ? 'Tán mỏng, chất lì mềm.' : clear ? 'Chất trong, đặt cao trên gò má.' : 'Một lớp vừa, viền tan vào da.' },
    { name: 'Mắt', shades: eye, note: warm ? 'Nhũ vàng hoặc đồng. Tránh bạc và xám lạnh.' : 'Nhũ bạc hoặc ngọc trai. Tránh cam và đồng.' },
    { name: 'Kẻ mắt', shades: liner, note: clear ? 'Nét rõ để giữ độ tương phản.' : soft || s.at[1] > 0.5 ? 'Tránh đen tuyền, nét tán mềm.' : 'Nét mảnh, đậm dần về đuôi mắt.' },
    { name: 'Son môi', shades: lip, note: `${soft ? 'Lì mềm hoặc satin' : clear ? 'Bóng hoặc satin' : 'Satin'}. Tránh ${warm ? 'hồng tím và đỏ ánh lam' : 'cam và nâu vàng'}.` },
    { name: 'Sơn móng', shades: [s.face[0], s.face[1], s.accent[0], s.base[0]].filter((x, i, a) => all.includes(x) && a.indexOf(x) === i), note: `Lấy thẳng từ bảng ${s.name} để màu móng hài hòa với trang phục.` },
  ];
}
