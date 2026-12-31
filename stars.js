// Nhánh màu của người nổi tiếng: nhận định từ ảnh công khai của một trang phân tích màu, không phải số đo của ứng dụng.
export const STARS_NOTE = 'Cách xếp nhánh lấy theo yureeai.com, xem ngày 31.12.2026. Đó là nhận định từ ảnh công khai. Những người có tên ở đây chưa xác nhận, và ứng dụng này chưa đo màu của họ. Dải màu là bảng tiêu biểu của nhánh, không phải màu yêu thích do họ công bố.';
export const STARS = {
  xuan_sang: ['Amanda Seyfried', 'Gwyneth Paltrow', 'Nicole Kidman'], xuan_am: ['Amy Adams', 'Blake Lively', 'Emma Stone'], xuan_trong: ['Christina Aguilera', 'Olivia Wilde'],
  ha_sang: ['Cate Blanchett', 'Margot Robbie', 'Reese Witherspoon'], ha_lanh: ['Emilia Clarke', 'Emily Blunt', 'Natalie Portman'], ha_diu: ['Dakota Johnson', 'Kate Moss', 'Rosamund Pike'],
  thu_diu: ['Cindy Crawford', 'Emma Watson', 'Jennifer Aniston'], thu_am: ['Beyoncé', 'Gigi Hadid', 'Julia Roberts'], thu_sau: ['Angelina Jolie', 'Halle Berry', "Lupita Nyong'o"],
  dong_sau: ['Audrey Hepburn', 'Dua Lipa', 'Jennie'], dong_lanh: ['Anne Hathaway', 'Jisoo', 'Lily Collins'], dong_trong: ['Alexandra Daddario', 'Courteney Cox', 'Lucy Liu'],
};
export const starList = () => Object.entries(STARS).flatMap(([id, names]) => names.map((name) => ({ name, id }))).toSorted((a, b) => a.name.localeCompare(b.name, 'en'));
// Ảnh do người dùng tự bỏ vào public/anh/nguoi-noi-tieng, tên file theo slug. Ghi công nằm trong nguon-anh.txt.
export const slug = (name) => name.normalize('NFD').replace(/[^a-zA-Z0-9 -]/g, '').trim().toLowerCase().replace(/ +/g, '-');
export const readCredits = (text) => Object.fromEntries(text.split(/\r?\n/).filter((l) => !l.startsWith('#')).map((l) => l.match(/^([a-z0-9-]+):\s*(.+)$/)).filter(Boolean).map((m) => [m[1], m[2].trim()]));
