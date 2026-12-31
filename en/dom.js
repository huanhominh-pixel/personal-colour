export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); return n; };
// Tiêu đề hai nhịp: cụm trước dấu | đậm, cụm sau mảnh, cả hai đều đứng thẳng. Mỗi cụm là một khối liền: đủ chỗ thì chung một hàng, thiếu chỗ thì chỉ ngắt giữa hai cụm.
export const duo = (tag, text, props = {}) => { const [a, b] = text.split('|'); return el(tag, props, b ? [el('span', { className: 'run', textContent: a.trimEnd() }), ' ', el('em', { textContent: b })] : a); };
export const tint = (hex) => { const i = el('i'); i.style.background = hex; return i; };
export const mini = (colors) => el('span', { className: 'mini' }, ...colors.map((x) => tint(x.hex)));
// Bản web để chia sẻ: không có máy chủ đi kèm
export const WEB = !!globalThis.document?.querySelector?.('meta[name=ban][content=web]');
