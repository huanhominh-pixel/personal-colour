// Bảng 12 mùa. Mỗi mùa có tọa độ [ấm, sáng, trong], mỗi trục từ -1 đến 1.
// Các tọa độ là điểm xuất phát theo quy ước nghề, nên chỉnh lại bằng kết quả thử vải thật.
const c = (...pairs) => pairs.map(([name, hex]) => ({ name, hex: '#' + hex }));

export const SEASONS = {
  xuan_sang: { name: 'Light Spring', en: 'Light Spring', at: [0.5, 0.9, 0.3], look: 'warm, light, delicate', metal: 'Light gold, rose gold',
    base: c(['Warm cream', 'F8E8C4'], ['Light camel', 'D9B27C'], ['Light warm grey', 'C9BFB0']),
    face: c(['Peach', 'FFC09F'], ['Light coral pink', 'FF9E8A'], ['Butter yellow', 'FBDD74'], ['Warm mint', '9ADBB8']),
    accent: c(['Light turquoise', '6CCFC4'], ['Warm sky blue', '7DB9E8']),
    more: c(['Light peach pink', 'F7B2B7'], ['Fresh leaf green', 'C3DD8E'], ['Warm lilac', 'C9A7D8']),
    avoid: c(['Black', '17181C'], ['Plum purple', '5A1550']) },
  xuan_am: { name: 'Warm Spring', en: 'Warm Spring', at: [1, 0.3, 0.4], look: 'clearly warm, fresh', metal: 'Light gold',
    base: c(['Warm cream', 'F8E8C4'], ['Honey', 'A86B32'], ['Light camel', 'D9B27C']),
    face: c(['Coral', 'FF7F5C'], ['Apricot orange', 'FBA74A'], ['Butter yellow', 'FBDD74'], ['Lime green', '9CCB3B']),
    accent: c(['Turquoise', '2FB8AC'], ['Orange-red', 'E8432E']),
    more: c(['Salmon pink', 'F79C86'], ['Grass green', '6FA23C'], ['Turmeric yellow', 'F2B21B']),
    avoid: c(['Cool pink', 'E79BC0'], ['Cool grey', '8A93A0']) },
  xuan_trong: { name: 'Bright Spring', en: 'Bright Spring', at: [0.4, 0.2, 1], look: 'bright, clear, contrasting', metal: 'Polished gold',
    base: c(['Ivory', 'FBF6EA'], ['Warm navy', '1F3A68'], ['Chocolate brown', '5A3420']),
    face: c(['Bright coral', 'FF5A3C'], ['Sunshine yellow', 'FFD93B'], ['Bright green', '18B56A'], ['Warm bright pink', 'FF5C8A']),
    accent: c(['Bright blue', '1E88E5'], ['Turquoise', '2FB8AC']),
    more: c(['Bright orange', 'FF8A1F'], ['Bright lime', '9BD32E'], ['Warm violet', '7A4FD0']),
    avoid: c(['Dusty pink', 'B98C98'], ['Grey olive', '8B8A6A']) },
  ha_sang: { name: 'Light Summer', en: 'Light Summer', at: [-0.5, 0.9, -0.2], look: 'cool, light, delicate', metal: 'Matte silver, white gold',
    base: c(['Soft white', 'EFEFEC'], ['Light smoke grey', 'C3C8CE'], ['Light denim', '8FA9C6']),
    face: c(['Powder pink', 'EFC3CE'], ['Lavender', 'C0B3DC'], ['Baby blue', 'ADCCE6'], ['Cool mint', 'BFDCD3']),
    accent: c(['Lotus pink', 'CF7F99'], ['Soft blue', '6FA0D0']),
    more: c(['Strawberry milk pink', 'E3A0B5'], ['Cool pale yellow', 'F3EBC0'], ['Light blue-grey', 'A9BCC6']),
    avoid: c(['Burnt orange', 'C4562B'], ['Black', '17181C']) },
  ha_lanh: { name: 'Cool Summer', en: 'Cool Summer', at: [-1, 0.2, -0.4], look: 'clearly cool, soft', metal: 'Silver, matte platinum',
    base: c(['Steel blue', '476079'], ['Smoke grey', 'A9AFB6'], ['Soft white', 'EFEFEC']),
    face: c(['Lotus pink', 'CF7F99'], ['Berry red', 'B54A63'], ['Lilac', '9285B4'], ['Denim blue', '6788AC']),
    accent: c(['Soft plum', '7B4A72'], ['Cool sea blue', '3F7FA8']),
    more: c(['Raspberry', 'A93A68'], ['Cool jade', '4F9C9E'], ['Lavender purple', '8478B8']),
    avoid: c(['Apricot orange', 'FBA74A'], ['Mustard', 'CE9A2A']) },
  ha_diu: { name: 'Soft Summer', en: 'Soft Summer', at: [-0.3, 0, -1], look: 'slightly cool, greyed', metal: 'Matte silver, pale rose gold',
    base: c(['Smoke grey', 'A9AFB6'], ['Rose brown', '937A7C'], ['Steel blue', '476079']),
    face: c(['Dusty pink', 'B98C98'], ['Cool sage', '8DB0A4'], ['Slate blue', '8AA0AE'], ['Smoky violet', '9A93A8']),
    accent: c(['Soft berry', '9E5163'], ['Cool moss', '557A72']),
    more: c(['Pink beige', 'CDB7B2'], ['Smoky plum', '6F5468'], ['Deep smoky blue', '5E7486']),
    avoid: c(['Neon orange', 'FF6A1A'], ['Lemon yellow', 'F4EC4E']) },
  thu_diu: { name: 'Soft Autumn', en: 'Soft Autumn', at: [0.3, 0, -1], look: 'slightly warm, earthy', metal: 'Matte gold, light bronze',
    base: c(['Oatmeal', 'E9D9B8'], ['Sand brown', 'B08D6A'], ['Grey olive', '8B8A6A']),
    face: c(['Earthy rose', 'D08A6E'], ['Sage green', '9A9A72'], ['Earthy peach', 'D9AE8C'], ['Soft teal', '5F8583']),
    accent: c(['Soft brick', 'A85D45'], ['Old gold', 'A87A2E']),
    more: c(['Light moss', '6F7350'], ['Mocha brown', '7B5E4C'], ['Soft purple-brown', '8E6A74']),
    avoid: c(['Fuchsia', 'D4147F'], ['Cobalt', '0B47B5']) },
  thu_am: { name: 'Warm Autumn', en: 'Warm Autumn', at: [1, -0.3, -0.3], look: 'clearly warm, rich and earthy', metal: 'Antique gold, bronze',
    base: c(['Oatmeal', 'E9D9B8'], ['Caramel', 'B5793D'], ['Cocoa', '5C3A26']),
    face: c(['Terracotta', 'C4622D'], ['Mustard', 'CE9A2A'], ['Olive', '75732F'], ['Brick', 'A2432B']),
    accent: c(['Teal', '1F5C5B'], ['Old gold', 'A87A2E']),
    more: c(['Copper', '8F4A25'], ['Forest green', '47592F'], ['Ripe apricot', 'DE9550']),
    avoid: c(['Cool powder pink', 'EFC3CE'], ['Icy blue', 'D5EAF6']) },
  thu_sau: { name: 'Deep Autumn', en: 'Deep Autumn', at: [0.5, -0.9, 0], look: 'warm, deep, rich', metal: 'Antique gold, copper',
    base: c(['Black-brown', '3B2418'], ['Cocoa', '5C3A26'], ['Oatmeal', 'E9D9B8']),
    face: c(['Warm burgundy', '7A2A26'], ['Moss', '4D5A2E'], ['Teal', '1F5C5B'], ['Terracotta', 'C4622D']),
    accent: c(['Mustard', 'CE9A2A'], ['Brick', 'A2432B']),
    more: c(['Aubergine', '4A2436'], ['Petrol blue', '16404A'], ['Antique bronze', '8C5E22']),
    avoid: c(['Powder pink', 'EFC3CE'], ['Lavender', 'C0B3DC']) },
  dong_sau: { name: 'Deep Winter', en: 'Deep Winter', at: [-0.5, -0.9, 0.2], look: 'cool, deep, rich', metal: 'Bright silver',
    base: c(['Black', '17181C'], ['Navy', '101C48'], ['Pure white', 'F8FAFD']),
    face: c(['Cool burgundy', '7D1030'], ['Plum purple', '5A1550'], ['Deep emerald', '0E4A3C'], ['Royal purple', '4B2A9B']),
    accent: c(['Cool red', 'C4002F'], ['Icy blue', 'D5EAF6']),
    more: c(['Charcoal', '3C4048'], ['Cool teal', '0B4F63'], ['Deep raspberry', 'A0174F']),
    avoid: c(['Yellow beige', 'E3CFA0'], ['Peach', 'FFC09F']) },
  dong_lanh: { name: 'Cool Winter', en: 'Cool Winter', at: [-1, -0.3, 0.5], look: 'clearly cool, crisp', metal: 'Bright silver, platinum',
    base: c(['Pure white', 'F8FAFD'], ['Charcoal', '3C4048'], ['Navy', '101C48']),
    face: c(['Cool red', 'C4002F'], ['Cobalt', '0B47B5'], ['Fuchsia', 'D4147F'], ['Emerald', '00785A']),
    accent: c(['Royal purple', '4B2A9B'], ['Icy blue', 'D5EAF6']),
    more: c(['Icy pink', 'F3D3E2'], ['Cool blue', '2F7FC8'], ['Wine', '6B1440']),
    avoid: c(['Terracotta', 'C4622D'], ['Mustard', 'CE9A2A']) },
  dong_trong: { name: 'Bright Winter', en: 'Bright Winter', at: [-0.4, -0.1, 1], look: 'vivid, clear, high contrast', metal: 'Polished silver',
    base: c(['Pure white', 'F8FAFD'], ['Black', '17181C'], ['Navy', '101C48']),
    face: c(['True red', 'E0112B'], ['Fuchsia', 'D4147F'], ['Electric blue', '2437E0'], ['Vivid jade', '00A37A']),
    accent: c(['Lemon yellow', 'F4EC4E'], ['Icy blue', 'D5EAF6']),
    more: c(['Electric violet', '6A1FD0'], ['Hot pink', 'FF3D94'], ['Cerulean', '009FD6']),
    avoid: c(['Sand brown', 'B08D6A'], ['Dusty pink', 'B98C98']) },
};

// Màu mang thông điệp, theo thứ tự các nét trong TRAITS. Đây là quy ước phối đồ, không phải phép đo tính cách.
export const TRAITS = { calm: 'Calm', warm: 'Warm-hearted', decisive: 'Decisive', bright: 'Optimistic', balanced: 'Balanced', creative: 'Creative' };
const MESSAGE = {
  xuan_sang: ['Warm sky blue', 'Peach', 'Light coral pink', 'Butter yellow', 'Warm mint', 'Light turquoise'],
  xuan_am: ['Turquoise', 'Apricot orange', 'Orange-red', 'Butter yellow', 'Lime green', 'Coral'],
  xuan_trong: ['Bright blue', 'Warm bright pink', 'Bright coral', 'Sunshine yellow', 'Bright green', 'Turquoise'],
  ha_sang: ['Baby blue', 'Powder pink', 'Soft blue', 'Lotus pink', 'Cool mint', 'Lavender'],
  ha_lanh: ['Denim blue', 'Lotus pink', 'Berry red', 'Cool sea blue', 'Steel blue', 'Lilac'],
  ha_diu: ['Slate blue', 'Dusty pink', 'Soft berry', 'Cool sage', 'Cool moss', 'Smoky violet'],
  thu_diu: ['Soft teal', 'Earthy peach', 'Soft brick', 'Old gold', 'Sage green', 'Earthy rose'],
  thu_am: ['Teal', 'Terracotta', 'Brick', 'Mustard', 'Olive', 'Old gold'],
  thu_sau: ['Teal', 'Terracotta', 'Brick', 'Mustard', 'Moss', 'Warm burgundy'],
  dong_sau: ['Navy', 'Cool burgundy', 'Cool red', 'Icy blue', 'Deep emerald', 'Royal purple'],
  dong_lanh: ['Cobalt', 'Fuchsia', 'Cool red', 'Icy blue', 'Emerald', 'Royal purple'],
  dong_trong: ['Electric blue', 'Fuchsia', 'True red', 'Lemon yellow', 'Vivid jade', 'Icy blue'],
};
export const messageColor = (season, trait) => colorsOf(season).find((x) => x.name === MESSAGE[season][Object.keys(TRAITS).indexOf(trait)]);

// Mười hai màu của một nhánh: nền, gần mặt, nhấn và ba màu mở rộng
export const fullPalette = (id) => { const s = SEASONS[id]; return [...s.base, ...s.face, ...s.accent, ...s.more]; };
export const colorsOf = (id) => { const s = SEASONS[id]; return [...s.base, ...s.face, ...s.accent]; };

// Câu hỏi: dùng chung cho giao diện và cho việc kiểm tra dữ liệu ở máy chủ.
export const TESTS = {
  metal: { q: 'Next to the face, which metal evens out the skin?', o: { gold: 'Gold', silver: 'Silver', unsure: 'Not sure' } },
  white: { q: 'Which top brightens the face?', o: { cream: 'Cream', white: 'Pure white', unsure: 'Not sure' } },
  drape: { q: 'In fabric tests, which group did you choose?', o: { warm: 'Warm fabrics', cool: 'Cool fabrics', unsure: 'Not tested' } },
  hair: { q: 'Your natural hair', o: { black: 'Black', darkbrown: 'Black-brown', brown: 'Brown', light: 'Light or silver' } },
};
export const GOALS = {
  occasion: { q: 'What occasion are you dressing for?', o: { work: 'Work', client: 'Client meeting', interview: 'Interview', present: 'Presentation', daily: 'Everyday', travel: 'Weekend, travel', date: 'Date', wedding: 'Wedding guest', formal: 'Formal ceremony', event: 'Party, event' } },
  trait: { q: 'Which personality trait would you like to express?', o: TRAITS },
  mood: { q: 'What feeling would you like to carry with you?', o: { calm: 'Peaceful', confident: 'Confident', cheerful: 'Cheerful', gentle: 'Gentle', focused: 'Focused', romantic: 'Romantic' } },
  style: { q: 'Your preferred style', o: { minimal: 'Minimal', classic: 'Classic', soft: 'Soft and fluid', bold: 'Statement' } },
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
