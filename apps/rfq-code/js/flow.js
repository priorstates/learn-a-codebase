// The Guide view: lanes of steps, every step with the functions that do it. Lanes are in js/guide.js, words in
// js/guide-<lang>.js; the chosen view is kept in kv "view" ('guide' or 'code').
import { lang } from './i18n.js';
import { esc } from './hl.js';
import { GUIDE } from './guide.js';

let cur = 'code', hooks = {}, T = null;
const $ = id => document.getElementById(id);
const BTN = { guide: 'viewGuide', code: 'viewCode' };

// A name that appears twice in one step (the contract and the TypeScript class) shows its file too.
const chips = fns => (fns && fns.length ? `<div class="fns">${fns.map(([p, n]) => {
  const twice = fns.filter(x => x[1] === n).length > 1, file = p.split('/').pop();
  return `<button class="fnc" data-p="${p}" data-f="${esc(n)}" title="${p}">${twice ? `<i>${file} </i>` : ''}${esc(n)}</button>`;
}).join('')}</div>` : '');

function draw() {
  const step = s => `<div class="fs"><h3>${esc(T.steps[s.id][0])}</h3><p>${esc(T.steps[s.id][1])}</p>${chips(s.fns)}</div>`;
  const ex = T.ui.example;
  $('flow').innerHTML = `<div class="idea"><div class="say"><h2>${esc(T.ui.heading)}</h2><ol>${T.ui.ideas.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` +
    `<p class="dim">${esc(T.ui.hint)}</p></div>` +
    `<div class="ex"><h3>${esc(ex.title)}</h3><p>${esc(ex.intro)}</p><table><tr>${ex.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` +
    ex.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') + '</table></div>' +
    '</div><div class="lanes">' +
    GUIDE.map((p, i) => `<div class="lane${p.list ? ' list' : ''}"><h2><b>${i + 1}</b>${esc(T.phases[p.id][0])}</h2><p class="when">${esc(T.phases[p.id][1])}</p>` +
      p.steps.map(step).join('') + `<p class="next">→ ${esc(T.phases[p.id][2])}</p></div>`).join('') + '</div>';
  $('flow').scrollTop = 0;
  $('flow').querySelectorAll('.fnc').forEach(b => b.onclick = () => { setView('code'); hooks.open(b.dataset.p, b.dataset.f); });
}

export const view = () => cur;
export function setView(v) {
  const was = cur;
  cur = v === 'guide' ? 'guide' : 'code';
  document.body.classList.toggle('flow', cur === 'guide');
  for (const k in BTN) $(BTN[k]).classList.toggle('on', cur === k);
  forge.kv.set('view', cur);
  if (cur === 'guide' && T && was !== 'guide') draw();
  if (was === 'guide' && cur === 'code' && hooks.shown) hooks.shown();   // the code was hidden: scroll it to its line again
  return { view: cur };
}

// The guide as text, for the person's AI.
export function describe() {
  const one = s => ({ step: T.steps[s.id][0], what: T.steps[s.id][1], functions: (s.fns || []).map(([p, n]) => ({ path: p, function: n })) });
  return { ideas: T.ui.ideas, example: T.ui.example, stages: GUIDE.map((p, i) => ({ n: i + 1, stage: T.phases[p.id][0], when: T.phases[p.id][1],
    steps_are: p.list ? 'alternatives' : 'in order', steps: p.steps.map(one), then: T.phases[p.id][2] })) };
}

// open(path, fn): show that function's code; shown(): the code view is visible again.
export async function initFlow({ open, shown, first }) {
  hooks = { open, shown };
  for (const k in BTN) $(BTN[k]).onclick = () => setView(k);
  setView(first);
  T = (await import(`./guide-${lang}.js`).catch(() => import('./guide-en.js'))).default;
  $('viewGuide').textContent = T.ui.tab;
  $('viewCode').textContent = T.ui.code;
  if (cur === 'guide') draw();
}
