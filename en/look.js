// Phần kết quả nhìn thấy ngay: màu trên gương mặt, bộ phối theo dịp, bản đồ trang điểm.
// Màu gương mặt là số đo. Bộ phối và trang điểm là quy ước nghề, chuyên gia thử lại trên da.
import { SEASONS, colorsOf, lookFor } from './seasons.js';
import { hexOfLab, vn } from './indices.js';
import { hairLab } from './guide.js';

export function faceColors(m, tests) {
  const r = m.regions || {}, f = m.features || {}, cheeks = [r.left, r.right].filter(Boolean), cheek = cheeks.length ? [0, 1, 2].map((k) => cheeks.reduce((s, c) => s + c[k], 0) / cheeks.length) : null;
  return [['Cheeks', cheek], ['Forehead', r.forehead], ['Neck', r.neck], ['Lips', f.lip], ['Hair', f.hair && hairLab(m, tests)], ['Eyes', f.eye]].filter(([, v]) => v).map(([name, lab]) => ({ name, lab, hex: hexOfLab(lab) }));
}
const side = (v, lo, mid, hi) => (v > 0.15 ? hi : v < -0.15 ? lo : mid);
export const traitsOf = ({ warmth, light, clarity }) => [side(warmth, 'Cool', 'Neutral', 'Warm'), side(light, 'Deep', 'Medium', 'Light'), side(clarity, 'Soft', 'Medium', 'Clear')];

export function labWords(m) {
  return [
    { axis: 'L*, lightness', word: m.L >= 68 ? 'Light skin' : m.L >= 55 ? 'Medium skin' : 'Deep skin', value: vn(m.L), text: 'From 0, black, to 100, white. Sets how light the colours near the face should be.' },
    { axis: 'a*, green to red', word: m.a >= 16 ? 'Clearly pink' : m.a >= 9 ? 'Moderately pink' : 'Slightly pink', value: vn(m.a), text: 'The amount of pink in the skin. Blush and flushed skin raise this value.' },
    { axis: 'b*, blue to yellow', word: m.b >= 22 ? 'Clearly yellow' : m.b >= 14 ? 'Moderately yellow' : 'Slightly yellow', value: vn(m.b), text: 'The amount of yellow in the skin. Read it with a* to see whether the undertone is warm or cool.' },
  ];
}

const DAYS = [['Work', 'work', 'calm', 'focused'], ['Presentation', 'present', 'decisive', 'confident'], ['Date', 'date', 'warm', 'romantic'], ['Weekend', 'travel', 'bright', 'cheerful']];
export const outfitsFor = (id) => DAYS.map(([name, occasion, trait, mood]) => ({ name, ...lookFor(id, { occasion, trait, mood }) }));

const SHADES = {
  'Light coral': 'F0907A', 'Peach pink': 'EFA08C', 'Apricot pink': 'E58373', 'Coral': 'EE6C55', 'Red-orange': 'E04A32', 'Coral red': 'E2443A', 'Warm bright pink': 'F2606E', 'Earthy rose': 'B9705F', 'Peach beige': 'CC9079', 'Soft brick': 'A85D4B', 'Warm rose brown': '9C6455', 'Brick red': 'A23F2C', 'Burnt orange': 'B9532E', 'Russet': '7E3427', 'Warm burgundy': '7A2A26',
  'Powder pink': 'E9A5B4', 'Lotus pink': 'D6688C', 'Rose': 'CF8093', 'Raspberry': 'C24A73', 'Berry red': 'B4304F', 'Dusty pink': 'B07F8A', 'Smoky lilac': '9A7186', 'Soft berry': '9E5163', 'Cool rose brown': '96686C', 'Cool burgundy': '7D1030', 'Plum': '5E2148', 'Cool red': 'C4002F', 'Fuchsia': 'D4147F', 'True red': 'D8102C', 'Cherry red': 'A5112F',
  'Peach': 'F3AE93', 'Ripe apricot': 'EDA07A', 'Soft coral': 'EE8C78', 'Light terracotta': 'C98672', 'Cinnamon': 'B5694F', 'Cool blush': 'EDB3C0', 'Soft pink': 'D98FA0', 'Cool berry': 'CC6485', 'Smoky rose': 'BC8C96', 'Light plum': '9D5870',
  'Shimmer cream': 'EFDDBB', 'Champagne': 'DDBE8A', 'Bronze': 'B07A45', 'Honey brown': '8E5F38', 'Olive': '6E6B3A', 'Coffee': '5A3A28', 'Sage': '98996F', 'Warm taupe': '9A8270', 'Copper': '97502F', 'Pearl white': 'EEEAEA', 'Silver': 'BFC3C9', 'Rose taupe': 'B39A9B', 'Smoky violet': '8F879C', 'Blue-grey': '78879A', 'Charcoal': '45484F', 'Deep plum': '4E2E45', 'Navy': '1E2A4E', 'Lavender': 'BDB0D3',
  'Black-brown': '2E1F19', 'Chocolate': '4E3122', 'Soft brown': '6B4C3A', 'Grey-brown': '5B504C', 'Black': '17181C',
};
// Mỗi nhánh: má hồng | mắt | kẻ mắt | son môi
const MAKEUP = {
  xuan_sang: 'Peach,Soft coral,Ripe apricot|Shimmer cream,Champagne,Warm taupe,Honey brown|Soft brown,Chocolate|Peach pink,Light coral,Apricot pink,Coral', xuan_am: 'Ripe apricot,Soft coral,Peach|Shimmer cream,Champagne,Bronze,Honey brown|Chocolate,Soft brown|Light coral,Coral,Red-orange,Apricot pink', xuan_trong: 'Soft coral,Peach,Ripe apricot|Shimmer cream,Champagne,Bronze,Coffee|Black-brown,Chocolate|Coral,Warm bright pink,Coral red,Red-orange',
  ha_sang: 'Cool blush,Soft pink,Smoky rose|Pearl white,Lavender,Rose taupe,Blue-grey|Grey-brown,Charcoal|Powder pink,Rose,Lotus pink,Dusty pink', ha_lanh: 'Soft pink,Cool blush,Cool berry|Pearl white,Silver,Smoky violet,Blue-grey|Charcoal,Navy|Rose,Lotus pink,Raspberry,Berry red', ha_diu: 'Smoky rose,Soft pink,Light plum|Pearl white,Rose taupe,Smoky violet,Blue-grey|Grey-brown,Charcoal|Dusty pink,Cool rose brown,Smoky lilac,Soft berry',
  thu_diu: 'Light terracotta,Peach,Cinnamon|Shimmer cream,Warm taupe,Sage,Honey brown|Soft brown,Chocolate|Peach beige,Earthy rose,Warm rose brown,Soft brick', thu_am: 'Ripe apricot,Light terracotta,Cinnamon|Champagne,Bronze,Olive,Copper|Chocolate,Black-brown|Earthy rose,Burnt orange,Soft brick,Brick red', thu_sau: 'Cinnamon,Light terracotta,Ripe apricot|Champagne,Copper,Olive,Coffee|Black-brown,Chocolate|Soft brick,Brick red,Russet,Warm burgundy',
  dong_sau: 'Light plum,Cool berry,Soft pink|Silver,Smoky violet,Deep plum,Charcoal|Black,Navy|Berry red,Cherry red,Cool burgundy,Plum', dong_lanh: 'Cool berry,Soft pink,Cool blush|Pearl white,Silver,Blue-grey,Navy|Black,Navy|Raspberry,Fuchsia,Cool red,Cool burgundy', dong_trong: 'Cool berry,Cool blush,Soft pink|Pearl white,Silver,Charcoal,Navy|Black,Charcoal|Lotus pink,Fuchsia,Cool red,True red',
};
export function makeupFor(id, m) {
  const s = SEASONS[id], warm = s.at[0] > 0, clear = s.at[2] > 0.35, soft = s.at[2] < -0.35, all = colorsOf(id), neck = m.regions?.neck || m.regions?.left || [m.L, m.a, m.b];
  const [blush, eye, liner, lip] = MAKEUP[id].split('|').map((g) => g.split(',').map((name) => ({ name, hex: '#' + SHADES[name] })));
  return [
    { name: 'Foundation', shades: [{ name: m.regions?.neck ? 'Measured neck colour' : 'Measured skin colour', hex: hexOfLab(neck) }], note: `Choose a ${warm ? 'yellow or peach' : 'pink or neutral'} tone. Swatch it along the jawline in daylight rather than matching the colour code from the photo.` },
    { name: 'Blush', shades: blush, note: soft ? 'Sheer layer, soft matte texture.' : clear ? 'Translucent texture, placed high on the cheekbones.' : 'One medium layer, blended into the skin.' },
    { name: 'Eyes', shades: eye, note: warm ? 'Gold or bronze shimmer. Avoid silver and cool grey.' : 'Silver or pearl shimmer. Avoid orange and bronze.' },
    { name: 'Eyeliner', shades: liner, note: clear ? 'A defined line to preserve the contrast.' : soft || s.at[1] > 0.5 ? 'Avoid pure black and smudge the line softly.' : 'A fine line, deepening towards the outer corner.' },
    { name: 'Lipstick', shades: lip, note: `${soft ? 'Soft matte or satin' : clear ? 'Gloss or satin' : 'Satin'}. Avoid ${warm ? 'magenta and blue-based reds' : 'orange and yellow-browns'}.` },
    { name: 'Nail polish', shades: [s.face[0], s.face[1], s.accent[0], s.base[0]].filter((x, i, a) => all.includes(x) && a.indexOf(x) === i), note: `Taken directly from the ${s.name} palette, so nails and clothing match.` },
  ];
}
