// Kho dẫn chứng của ứng dụng. Mỗi kết luận mang đúng một nhãn. Tóm tắt đối chiếu ngày 31.12.2026 qua Consensus và PubMed.
export const GRADES = ['Supported by research', 'Supported, limited scope', 'Mixed evidence', 'Professional convention', 'App estimate'];
const paper = (id) => `https://consensus.app/papers/details/w:${id}/?utm_source=claude_code`;

export const EVIDENCE = {
  phone_colour: { claim: 'Measuring skin colour from consumer camera photos', grade: 'Supported by research', sources: [
    { cite: 'Kang et al., 2025', url: paper('a2c536ac-8396-451d-a37d-61a7cad084ec'), sample: '965 Korean participants, preprint not yet peer reviewed' },
    { cite: 'Ouyang et al., 2026', url: paper('6383b612-7aa4-440c-b97b-27aaca67e2f0'), sample: '105 Chinese participants' }],
    limit: 'Colour calibration is needed. Hue angle h° agrees only moderately with a skin colorimeter (r = 0.57), less well than lightness and ITA°.' },
  ita_hue: { claim: 'Reading skin with both ITA° and hue angle h°', grade: 'Supported by research', sources: [
    { cite: 'Hou et al., 2024', url: paper('1775244e-d8e5-4404-923d-e6ad9db0759e'), sample: '4,500 Chinese women aged 18 to 45' },
    { cite: 'Del Bino and Bernerd, 2013', url: 'https://doi.org/10.1111/bjd.12529', sample: '3,500 women from several regions, used for the ITA° groups' }],
    limit: 'The two indices do not always move together in one person. ITA° was developed on European skin.' },
  clothing_skin: { claim: 'Clothing colour changes how skin is perceived', grade: 'Supported, limited scope', sources: [
    { cite: 'Zhang et al., 2025', url: paper('615b4cd2-a98f-40c4-9f76-1ba26c1a8606'), sample: '22 plain tops, young Chinese observers' }],
    limit: 'The study measured only how fair the skin looked. Low-lightness tops made skin look fairer. This is not a measure of what suits a person.' },
  skin_match: { claim: 'Choosing clothing colour by skin tone', grade: 'Mixed evidence', sources: [
    { cite: 'Perrett and Sprengelmeyer, 2021', url: paper('a95969fd-acf3-43f3-b12c-aeb13c121430'), sample: '12 White female faces, 96 and 75 raters' },
    { cite: 'Perrett, 2025', url: paper('4b3be702-e5a1-404c-9405-ffc28eb0cc8b'), sample: 'White female faces, two experiments' }],
    limit: 'The 2021 study paired fair skin with cool blues and tanned skin with orange-reds. The 2025 study found that eye colour mattered more and skin tone had little effect. No equivalent trial exists for Vietnamese people.' },
  contrast: { claim: 'Contrast between skin and the eyes, brows and lips changes how a face is seen', grade: 'Supported by research', sources: [
    { cite: 'Porcheron et al., 2017', url: 'https://doi.org/10.3389/fpsyg.2017.01208', sample: 'Photos of women aged 20 to 80 from four groups, with French and Chinese raters' }],
    limit: 'This research concerns perceived age, not clothing colour. Matching light and dark clothing to facial contrast is a professional convention.' },
  context: { claim: 'Colours beside the face change how even the skin looks', grade: 'Supported by research', sources: [
    { cite: 'Russell et al., 2019', url: 'https://doi.org/10.1167/19.13.11', sample: 'Four experiments' },
    { cite: 'Batres et al., 2026', url: paper('159b3495-aa79-4b22-be1b-c2190725f408'), sample: 'Two experiments that changed background and hair colour' }],
    limit: 'The effect comes from the lightness difference with the adjacent area. It has not been tested directly with a twelve sub-season drape set.' },
  auto_season: { claim: 'Automatic season classification from photos', grade: 'Supported, limited scope', sources: [
    { cite: 'Ou et al., 2026', url: paper('f5a960be-224c-4811-8262-d08cdc0a125a'), sample: 'Deep Armocromia image set' }],
    limit: 'About 55% accurate, with Spring missed most often. This is why the app’s result needs drapes to confirm it.' },
  twelve_types: { claim: 'The twelve sub-season system and its palettes', grade: 'Professional convention', sources: [
    { cite: 'Cassidy, 2012', url: paper('47263622-9df8-425e-8a4a-365b748d3c32'), sample: 'Analysis of three systems in professional use' }],
    limit: 'Every system claims to rest on three colour dimensions, but the author found these dimensions rarely applied to individual palettes.' },
  personality: { claim: 'Favourite colours reveal personality', grade: 'Mixed evidence', sources: [
    { cite: 'Jonauskaitė et al., 2021', url: paper('3eda79a6-fc22-48f6-9db0-1c8b53219315'), sample: '323 French-speaking participants, no link found' },
    { cite: 'Jue and Ha, 2022', url: paper('016330c7-37c1-408e-b41c-c4d113a9967c'), sample: '854 Korean participants, a link was found' }],
    limit: 'The app does not infer personality from a face, a sub-season or a favourite colour. The client chooses the trait.' },
  colour_emotion: { claim: 'Colour and emotion associations are fairly similar across countries', grade: 'Supported by research', sources: [
    { cite: 'Jonauskaitė et al., 2020', url: paper('1884feba-f470-4cda-ab17-b080a1651bbb'), sample: '4,598 participants, 30 countries' },
    { cite: 'Jonauskaitė et al., 2025', url: paper('a2ecc7be-364f-4699-b2fd-9a821c36c7a4'), sample: 'Review of 132 papers, 42,266 participants' }],
    limit: 'These are associations with colour in general. Wearing a colour has not been shown to change the emotions of the wearer or the viewer.' },
  neutral_58: { claim: 'Neutral point of the skin hue angle at 58°', grade: 'App estimate', sources: [], limit: 'A starting value, not yet calibrated by draping real clients.' },
  margin_012: { claim: 'Two sub-seasons count as separate only from 0.12 apart', grade: 'App estimate', sources: [], limit: 'A starting value, not yet calibrated by draping real clients.' },
};
