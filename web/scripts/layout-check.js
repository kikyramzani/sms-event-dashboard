// Layout QA: run in the page (chrome devtools evaluate_script).
// Reports horizontal page overflow, visible text/controls that overlap, and elements pushed off-screen.
() => {
  const cw = document.documentElement.clientWidth;
  const vis = (el) => {
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const isFixed = (el) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const p = getComputedStyle(n).position;
      if (p === "fixed" || p === "sticky") return n;
    }
    return null;
  };
  // Visible rect after clipping by scroll / overflow-hidden ancestors.
  const clipRect = (el) => {
    let r = el.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) {
        const p = n.getBoundingClientRect();
        box = { l: Math.max(box.l, p.left), t: Math.max(box.t, p.top), r: Math.min(box.r, p.right), b: Math.min(box.b, p.bottom) };
      }
    }
    return box.r - box.l > 1 && box.b - box.t > 1 ? box : null;
  };
  const leaves = [...document.querySelectorAll("body *")].filter((el) => {
    if (el.closest("svg")) return false; // icons & charts: labels drawn inside them are intentional
    if (el.closest("[aria-hidden='true']")) return false;
    if (!vis(el)) return false;
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    return ownText || ["INPUT", "SELECT", "TEXTAREA", "IMG"].includes(el.tagName);
  });
  // One box per rendered line of text (wrapped inline text spans several lines).
  const boxes = leaves.flatMap((el) => {
    const clip = clipRect(el);
    if (!clip) return [];
    let rects = [clip];
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (textNodes.length && !["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) {
      rects = textNodes.flatMap((tn) => {
        const range = document.createRange();
        range.selectNodeContents(tn);
        return [...range.getClientRects()].map((r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom }));
      });
    }
    const label = (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40);
    const fixed = isFixed(el);
    return rects
      .map((b) => ({ l: Math.max(b.l, clip.l), t: Math.max(b.t, clip.t), r: Math.min(b.r, clip.r), b: Math.min(b.b, clip.b) }))
      .filter((box) => box.r - box.l > 1 && box.b - box.t > 1)
      .map((box) => ({ el, box, fixed, label }));
  });

  const overlaps = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.fixed !== b.fixed) continue; // different layers (sticky header, bottom nav, modal) cover each other on purpose
      const w = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l);
      const h = Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t);
      if (w > 2 && h > 2) overlaps.push(`${a.label} ⟂ ${b.label} (${Math.round(w)}×${Math.round(h)})`);
    }
  }
  const offscreen = boxes.filter((x) => !x.fixed && (x.box.r > cw + 1 || x.box.l < -1)).map((x) => x.label);
  return {
    width: cw,
    pageOverflowX: document.documentElement.scrollWidth - cw,
    overlaps: [...new Set(overlaps)].slice(0, 15),
    offscreen: [...new Set(offscreen)].slice(0, 10),
    checked: boxes.length,
  };
}
