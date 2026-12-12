// The two draggable separators between the three panels. Widths are kept in kv "widths" ({left, right} in px).
import { lang } from './i18n.js';

const TIP = {
  en: 'Drag to resize · double-click to reset',
  'zh-CN': '拖动调整宽度 · 双击恢复',
  'zh-TW': '拖曳調整寬度 · 按兩下還原',
  es: 'Arrastra para cambiar el ancho · doble clic para restablecer',
  pt: 'Arraste para mudar a largura · clique duplo para repor',
};
export const DEFAULT_WIDTHS = { left: 300, right: 260 };
const MIN_SIDE = 140, MIN_CODE = 280;
const main = document.querySelector('main');
let W = { ...DEFAULT_WIDTHS, ...forge.kv.getJSON('widths', {}) };

function clamp(side, px) {
  const other = side === 'left' ? W.right : W.left;
  const room = main.clientWidth - other - 8 - MIN_CODE;
  return Math.round(Math.max(MIN_SIDE, Math.min(px, Math.max(MIN_SIDE, room))));
}
function apply() {
  main.style.setProperty('--left', W.left + 'px');
  main.style.setProperty('--right', W.right + 'px');
  for (const s of main.querySelectorAll('.split')) s.setAttribute('aria-valuenow', W[s.dataset.side]);
}
export function widths() { return { ...W }; }
export function setWidths({ left, right } = {}) {
  if (left != null && isFinite(+left)) W.left = clamp('left', +left);
  if (right != null && isFinite(+right)) W.right = clamp('right', +right);
  apply();
  forge.kv.setJSON('widths', W);
  return widths();
}
export function resetWidths() { W = { ...DEFAULT_WIDTHS }; return setWidths(W); }

function wire(el) {
  const side = el.dataset.side, sign = side === 'left' ? 1 : -1;
  el.title = TIP[lang] || TIP.en;
  el.setAttribute('aria-label', el.title);
  let from = null;
  el.addEventListener('pointerdown', e => {
    if (e.button) return;
    from = { x: e.clientX, w: W[side] };
    el.setPointerCapture(e.pointerId);
    el.classList.add('drag');
    document.body.classList.add('resizing');
    e.preventDefault();
  });
  el.addEventListener('pointermove', e => {
    if (!from) return;
    W[side] = clamp(side, from.w + sign * (e.clientX - from.x));
    apply();
  });
  const end = () => {
    if (!from) return;
    from = null;
    el.classList.remove('drag');
    document.body.classList.remove('resizing');
    forge.kv.setJSON('widths', W);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('dblclick', () => setWidths({ [side]: DEFAULT_WIDTHS[side] }));
  el.addEventListener('keydown', e => {
    const step = e.shiftKey ? 40 : 10;
    if (e.key === 'ArrowLeft') setWidths({ [side]: W[side] - sign * step });
    else if (e.key === 'ArrowRight') setWidths({ [side]: W[side] + sign * step });
    else if (e.key === 'Home') setWidths({ [side]: DEFAULT_WIDTHS[side] });
    else return;
    e.preventDefault();
  });
}

main.querySelectorAll('.split').forEach(wire);
apply();
// A narrower window: keep the code readable by pulling the side panels in.
// The chosen widths stay as they are, so a wider window gives them back.
function fit() {
  if (main.clientWidth <= 900) return;
  main.style.setProperty('--left', clamp('left', W.left) + 'px');
  main.style.setProperty('--right', clamp('right', W.right) + 'px');
}
window.addEventListener('resize', fit);
fit();
