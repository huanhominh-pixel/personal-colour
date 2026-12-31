// Kho dẫn chứng của ứng dụng. Mỗi kết luận mang đúng một nhãn. Tóm tắt đối chiếu ngày 31.12.2026 qua Consensus và PubMed.
export const GRADES = ['Có nghiên cứu', 'Có, còn hẹp', 'Trái chiều', 'Quy ước nghề', 'Ước lượng của ứng dụng'];
const paper = (id) => `https://consensus.app/papers/details/w:${id}/?utm_source=claude_code`;

export const EVIDENCE = {
  phone_colour: { claim: 'Đo sắc da qua ảnh từ máy ảnh phổ thông', grade: 'Có nghiên cứu', sources: [
    { cite: 'Kang và cộng sự, 2025', url: paper('a2c536ac-8396-451d-a37d-61a7cad084ec'), sample: '965 người Hàn Quốc, bản thảo chưa bình duyệt' },
    { cite: 'Ouyang và cộng sự, 2026', url: paper('6383b612-7aa4-440c-b97b-27aaca67e2f0'), sample: '105 người Trung Quốc' }],
    limit: 'Cần hiệu chỉnh màu. Góc sắc h° chỉ khớp ở mức trung bình với máy đo da (r = 0,57), kém hơn độ sáng và ITA°.' },
  ita_hue: { claim: 'Đọc da bằng cả ITA° và góc sắc h°', grade: 'Có nghiên cứu', sources: [
    { cite: 'Hou và cộng sự, 2024', url: paper('1775244e-d8e5-4404-923d-e6ad9db0759e'), sample: '4.500 phụ nữ Trung Quốc, 18 đến 45 tuổi' },
    { cite: 'Del Bino và Bernerd, 2013', url: 'https://doi.org/10.1111/bjd.12529', sample: '3.500 phụ nữ ở nhiều vùng, dùng cho nhóm ITA°' }],
    limit: 'Hai chỉ số không luôn cùng chiều trên một người. ITA° được xây dựng từ làn da châu Âu.' },
  clothing_skin: { claim: 'Màu trang phục làm đổi cách nhìn làn da', grade: 'Có, còn hẹp', sources: [
    { cite: 'Zhang và cộng sự, 2025', url: paper('615b4cd2-a98f-40c4-9f76-1ba26c1a8606'), sample: '22 áo trơn, người quan sát trẻ Trung Quốc' }],
    limit: 'Nghiên cứu chỉ đo cảm nhận da trắng hơn. Áo có độ sáng thấp làm da trông trắng hơn. Đây không phải thước đo hợp hay không hợp.' },
  skin_match: { claim: 'Chọn màu trang phục theo sắc da', grade: 'Trái chiều', sources: [
    { cite: 'Perrett và Sprengelmeyer, 2021', url: paper('a95969fd-acf3-43f3-b12c-aeb13c121430'), sample: '12 gương mặt nữ da trắng, 96 và 75 người chấm' },
    { cite: 'Perrett, 2025', url: paper('4b3be702-e5a1-404c-9405-ffc28eb0cc8b'), sample: 'Gương mặt nữ da trắng, hai thí nghiệm' }],
    limit: 'Nghiên cứu năm 2021 thấy da sáng hợp xanh lạnh, da rám hợp cam đỏ. Nghiên cứu năm 2025 thấy màu mắt quyết định nhiều hơn, sắc da ảnh hưởng ít. Chưa có thử nghiệm tương đương trên người Việt.' },
  contrast: { claim: 'Chênh lệch giữa da với mắt, mày, môi đổi cách nhìn gương mặt', grade: 'Có nghiên cứu', sources: [
    { cite: 'Porcheron và cộng sự, 2017', url: 'https://doi.org/10.3389/fpsyg.2017.01208', sample: 'Ảnh phụ nữ 20 đến 80 tuổi thuộc bốn nhóm, người chấm Pháp và Trung Quốc' }],
    limit: 'Nghiên cứu về cảm nhận tuổi, không phải về chọn màu áo. Việc phối sáng tối theo độ tương phản là quy ước nghề.' },
  context: { claim: 'Màu cạnh gương mặt đổi cảm nhận da đều hay không', grade: 'Có nghiên cứu', sources: [
    { cite: 'Russell và cộng sự, 2019', url: 'https://doi.org/10.1167/19.13.11', sample: 'Bốn thí nghiệm' },
    { cite: 'Batres và cộng sự, 2026', url: paper('159b3495-aa79-4b22-be1b-c2190725f408'), sample: 'Hai thí nghiệm, đổi màu nền và màu tóc' }],
    limit: 'Hiệu ứng đến từ độ chênh sáng tối với vùng kề bên. Chưa thử trực tiếp bằng bộ khăn mười hai nhánh.' },
  auto_season: { claim: 'Máy xếp mùa từ ảnh', grade: 'Có, còn hẹp', sources: [
    { cite: 'Ou và cộng sự, 2026', url: paper('f5a960be-224c-4811-8262-d08cdc0a125a'), sample: 'Bộ ảnh Deep Armocromia' }],
    limit: 'Tỷ lệ đúng khoảng 55%, nhóm Xuân bị bỏ sót nhiều nhất. Vì vậy kết quả của máy cần khăn thử để xác nhận.' },
  twelve_types: { claim: 'Hệ mười hai nhánh và bảng màu từng nhánh', grade: 'Quy ước nghề', sources: [
    { cite: 'Cassidy, 2012', url: paper('47263622-9df8-425e-8a4a-365b748d3c32'), sample: 'Phân tích ba hệ thống đang dùng trong nghề' }],
    limit: 'Các hệ đều nói là dựa trên ba chiều màu, nhưng tác giả thấy ba chiều này hiếm khi được áp dụng cho từng bảng màu.' },
  personality: { claim: 'Màu yêu thích nói lên tính cách', grade: 'Trái chiều', sources: [
    { cite: 'Jonauskaitė và cộng sự, 2021', url: paper('3eda79a6-fc22-48f6-9db0-1c8b53219315'), sample: '323 người nói tiếng Pháp, không thấy liên hệ' },
    { cite: 'Jue và Ha, 2022', url: paper('016330c7-37c1-408e-b41c-c4d113a9967c'), sample: '854 người Hàn Quốc, có liên hệ' }],
    limit: 'Ứng dụng không suy ra tính cách từ gương mặt, từ nhánh hay từ màu yêu thích. Nét tính cách do khách chọn.' },
  colour_emotion: { claim: 'Màu gợi liên tưởng cảm xúc khá giống nhau giữa các nước', grade: 'Có nghiên cứu', sources: [
    { cite: 'Jonauskaitė và cộng sự, 2020', url: paper('1884feba-f470-4cda-ab17-b080a1651bbb'), sample: '4.598 người, 30 quốc gia' },
    { cite: 'Jonauskaitė và cộng sự, 2025', url: paper('a2ecc7be-364f-4699-b2fd-9a821c36c7a4'), sample: 'Tổng quan 132 bài, 42.266 người' }],
    limit: 'Đây là liên tưởng với màu nói chung. Chưa chứng minh mặc màu đó sẽ đổi cảm xúc của người mặc hay người nhìn.' },
  neutral_58: { claim: 'Mốc trung tính của góc sắc da ở 58°', grade: 'Ước lượng của ứng dụng', sources: [], limit: 'Giá trị khởi điểm, chưa hiệu chuẩn bằng khăn thử trên khách thật.' },
  margin_012: { claim: 'Hai nhánh cách nhau từ 0,12 mới coi là tách được', grade: 'Ước lượng của ứng dụng', sources: [], limit: 'Giá trị khởi điểm, chưa hiệu chuẩn bằng khăn thử trên khách thật.' },
};
