import { DEFAULTS, STEPS, ALL_PATHS, START } from './map.js';
import { t, stepName, stepNote } from './i18n.js';
import { highlight, esc } from './hl.js';
import { widths, setWidths, resetWidths } from './split.js';
import { initFlow, setView, view, describe } from './flow.js';

const $ = id => document.getElementById(id);
const LINE = 18;
let root = forge.kv.get('root') || DEFAULTS.root;
const S = {
  info: {},            // path -> {lines, outline} | {missing}
  open: null,          // {path, lines, outline}
  line: 1, fn: null,
  hits: null, q: '', more: false,
  onlyKey: true, filter: '',
  tests: forge.kv.get('tests') === '1',
};
const keyOf = path => STEPS.flatMap(s => s.files).find(f => f.path === path)?.key || {};
const stepOf = path => STEPS.find(s => s.files.some(f => f.path === path));
const short = path => path.replace('protocol/x/clob/', '');

// ---- theme ----
function theme() {
  const own = localStorage.getItem('desk:theme');
  const studio = document.documentElement.dataset.palmtopTheme;
  const dark = own === 'dark' || own === 'light' ? own === 'dark'
    : studio ? studio === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
theme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
window.addEventListener('storage', theme);
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-palmtop-theme'] });

// ---- left: steps, or search results ----
function drawSteps() {
  const nav = $('steps');
  if (S.hits) {
    nav.innerHTML = `<div id="resHead"><span>${S.hits.length ? t('results', { n: S.hits.length }) : t('none')}` +
      `${S.more ? ' · ' + t('more', { n: S.hits.length }) : ''}</span><span class="grow"></span>` +
      `<button id="clear">${t('clear')}</button></div>` +
      S.hits.map((h, i) => `<button class="hit" data-i="${i}"><span class="at">${esc(short(h.path))}:${h.line}</span>` +
        `<span class="tx">${esc(h.text)}</span></button>`).join('');
    $('clear').onclick = clearSearch;
    nav.querySelectorAll('.hit').forEach(b => b.onclick = () => { const h = S.hits[+b.dataset.i]; openFile(h.path, h.line); });
    return;
  }
  nav.innerHTML = STEPS.map((s, i) => `<div class="step"><h2><b>${i + 1}</b>${esc(stepName(s.id))}</h2><p>${esc(stepNote(s.id))}</p>` +
    s.files.map(f => {
      const info = S.info[f.path] || {};
      const [dir, name] = [short(f.path).replace(/[^/]+$/, ''), f.path.split('/').pop()];
      return `<button class="file${info.missing ? ' gone' : ''}${S.open?.path === f.path ? ' on' : ''}" data-p="${f.path}"` +
        ` title="${info.missing ? t('missing') : f.path}"><span class="nm"><i>${dir}</i>${name}</span>` +
        `<span class="ct">${info.missing ? '—' : (info.lines ?? '').toLocaleString()}</span></button>`;
    }).join('') + '</div>').join('');
  nav.querySelectorAll('.file:not(.gone)').forEach(b => b.onclick = () => openFile(b.dataset.p));
}

// ---- middle: the code ----
async function openFile(path, line, fn) {
  if (S.open?.path !== path) {
    $('view').innerHTML = `<div class="msg">${t('loading')}</div>`;
    let file;
    try { file = await forge.py('read_code', { root, path }); }
    catch (e) { $('view').innerHTML = `<div class="msg">${esc(e.message || String(e))}</div>`; throw e; }
    S.open = file;
    S.filter = ''; $('filter').value = '';
    const key = keyOf(path), defs = new Map(file.outline.map(o => [o.line, o]));
    $('view').innerHTML = highlight(file.text).map((html, i) => {
      const d = defs.get(i + 1);
      return `<div class="ln${d ? ' def' + (key[d.name] ? ' star' : '') : ''}"><span class="no">${i + 1}</span><span>${html}</span></div>`;
    }).join('');
    $('path').textContent = path;
    $('count').textContent = t('lines', { n: file.lines.toLocaleString() });
    S.onlyKey = file.outline.some(o => key[o.name]);
    drawSteps();
  }
  if (fn) line = S.open.outline.find(o => o.name === fn)?.line;
  goTo(line || 1);
  drawOutline();
  return { path, line: S.line, lines: S.open.lines };
}

function goTo(line) {
  const view = $('view');
  line = Math.max(1, Math.min(line, S.open.lines));
  view.querySelector('.target')?.classList.remove('target');
  const el = view.children[line - 1];
  if (line > 1) el?.classList.add('target');
  view.scrollTop = Math.max(0, (line - 1) * LINE - (line > 1 ? 3 * LINE : 0));
  track(line);
}

function track(line) {
  S.line = line;
  const o = [...S.open.outline].reverse().find(x => x.line <= line && line <= x.end);
  const note = o && keyOf(S.open.path)[o.name];
  S.fn = o ? o.name : null;
  $('where').innerHTML = o
    ? `${note ? '<span class="st">★</span> ' : ''}<b>${esc((o.recv ? o.recv + '.' : '') + o.name)}</b>${note ? ' — ' + esc(note) : ''}`
    : esc(stepOf(S.open.path) ? stepName(stepOf(S.open.path).id) : '');
  document.querySelectorAll('#outList .item').forEach(b => b.classList.toggle('on', o && +b.dataset.l === o.line));
  forge.kv.setJSON('last', { path: S.open.path, line });
}
let raf = 0;
$('view').addEventListener('scroll', () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => S.open && track(Math.floor($('view').scrollTop / LINE) + 4));
});

// ---- right: what is in the file ----
function drawOutline() {
  const key = keyOf(S.open.path), f = S.filter.toLowerCase();
  const items = S.open.outline.filter(o => (f ? o.name.toLowerCase().includes(f) : !S.onlyKey || key[o.name]));
  $('showKey').classList.toggle('on', S.onlyKey);
  $('showAll').classList.toggle('on', !S.onlyKey);
  $('showKey').disabled = !S.open.outline.some(o => key[o.name]);
  $('outList').innerHTML = items.map(o => `<button class="item${o.name === S.fn ? ' on' : ''}" data-l="${o.line}">` +
    `<span class="nm">${key[o.name] ? '<span class="st">★</span> ' : ''}${esc(o.name)}</span> ` +
    `<span class="kd">${o.kind === 'func' ? (o.recv ? esc(o.recv) : 'func') : o.kind} · ${o.line}</span>` +
    `${key[o.name] ? `<span class="nt">${esc(key[o.name])}</span>` : ''}</button>`).join('');
  $('outList').querySelectorAll('.item').forEach(b => b.onclick = () => goTo(+b.dataset.l));
}
function setOutline(onlyKey) { S.onlyKey = onlyKey; drawOutline(); return { shown: $('outList').children.length }; }

// ---- search ----
async function search(q) {
  S.q = q.trim(); $('q').value = q;
  if (S.q.length < 2) return clearSearch();
  setView('code');
  const r = await forge.py('search', { root, q: S.q, tests: S.tests });
  S.hits = r.hits; S.more = r.more;
  drawSteps();
  return { found: r.hits.length, more: r.more, first: r.hits.slice(0, 20) };
}
function clearSearch() { S.hits = null; S.q = ''; $('q').value = ''; drawSteps(); return { cleared: true }; }
function setTests(on) { S.tests = !!on; $('tests').checked = S.tests; forge.kv.set('tests', S.tests ? '1' : ''); return S.q ? search(S.q) : { tests: S.tests }; }

// ---- wiring ----
$('title').textContent = document.title = t('title');
$('q').placeholder = t('search');
$('testsLabel').lastElementChild.textContent = t('tests');
$('tests').checked = S.tests;
$('copy').textContent = t('copy');
$('outTitle').textContent = t('outline');
$('showKey').textContent = t('key');
$('showAll').textContent = t('all');
$('filter').placeholder = t('filter');
let timer = 0;
$('q').addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => search(e.target.value), 250); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(timer); search(e.target.value); } });
$('tests').onchange = e => setTests(e.target.checked);
$('showKey').onclick = () => setOutline(true);
$('showAll').onclick = () => setOutline(false);
$('filter').oninput = e => { S.filter = e.target.value; drawOutline(); };
function copyPath() {
  const text = `${S.open.path}:${S.line}`;
  navigator.clipboard?.writeText(text).then(() => forge.toast(t('copied')), () => {});
  return { copied: text };
}
$('copy').onclick = copyPath;
// The Workflow view: on the first open it shows; after that, the view last chosen. A link to a file shows the code.
const flowReady = initFlow({
  open: (path, fn) => openFile(path, 0, fn),
  shown: () => S.open && goTo(S.line),
  first: new URLSearchParams(location.search).get('path') ? 'code' : forge.kv.get('view') || 'flow',
});

forge.operable.register({
  state: () => ({
    repository: root,
    view: view(),
    open: S.open && { path: S.open.path, lines: S.open.lines, line: S.line, function: S.fn, step: stepOf(S.open.path)?.id },
    outline: S.open && { showing: S.onlyKey ? 'key parts' : 'everything', names: S.open.outline.length },
    search: S.hits && { query: S.q, found: S.hits.length, includes_tests: S.tests },
    steps: STEPS.map((s, i) => ({ n: i + 1, id: s.id, name: stepName(s.id), files: s.files.length })),
    panel_widths: widths(),
  }),
  actions: {
    list_files: { does: 'List the files and key functions of one step, or of every step', args: { step: 'string (optional): in, match, book, ops, block, fill, liq' },
      run: ({ step } = {}) => STEPS.filter(s => !step || s.id === step).map(s => ({ step: s.id, name: stepName(s.id),
        files: s.files.map(f => ({ path: f.path, lines: S.info[f.path]?.lines, key: f.key })) })) },
    open_file: { does: 'Open a Go file of the matching code, optionally at a line or a function', args: { path: 'string', line: 'number (optional)', function: 'string (optional)' },
      run: a => { setView('code'); return openFile(a.path, a.line, a.function); } },
    show_workflow: { does: 'Show the Workflow view: the four stages a trade passes through, each step with its functions', args: {}, run: () => setView('flow') },
    show_code: { does: 'Show the Code view: steps, the open file and its outline', args: {}, run: () => setView('code') },
    read_workflow: { does: 'Read the workflow as text: stages, steps, what each does and the functions behind it', args: {}, run: async () => { await flowReady; return describe('flow'); } },
    show_margin: { does: 'Show the Margin view: when an account\'s margin is checked, the check step by step, how the numbers are made, what a failed check leads to', args: {}, run: () => setView('margin') },
    read_margin: { does: 'Read the Margin view as text: the ideas, the worked example, each step and the functions behind it', args: {}, run: async () => { await flowReady; return describe('margin'); } },
    show_liquidation: { does: 'Show the Liquidation view: how accounts are found, the liquidation order and its price, matching, insurance fund and deleveraging', args: {}, run: () => setView('liq') },
    read_liquidation: { does: 'Read the Liquidation view as text: the ideas, the worked example, each step and the functions behind it', args: {}, run: async () => { await flowReady; return describe('liq'); } },
    show_insurance_fund: { does: 'Show the Insurance fund view: what the fund is, what each liquidation fill pays in or takes out, how the money moves, what happens when it cannot pay', args: {}, run: () => setView('fund') },
    read_insurance_fund: { does: 'Read the Insurance fund view as text: the ideas, the worked example, each step and the functions behind it', args: {}, run: async () => { await flowReady; return describe('fund'); } },
    show_funding: { does: 'Show the Funding view: how the premium is measured each block, the minute\'s sample, the hourly rate and funding index, and how accounts pay or receive', args: {}, run: () => setView('funding') },
    read_funding: { does: 'Read the Funding view as text: the ideas, the worked example, each step and the functions behind it', args: {}, run: async () => { await flowReady; return describe('funding'); } },
    go_to_line: { does: 'Scroll the open file to a line', args: { line: 'number' }, run: ({ line }) => { goTo(+line); return { line: S.line, function: S.fn }; } },
    go_to_function: { does: 'Scroll the open file to a function or type by name', args: { name: 'string' },
      run: ({ name }) => { const o = S.open.outline.find(x => x.name === name); if (!o) throw new Error('No ' + name + ' in ' + S.open.path); goTo(o.line); return { line: o.line, end: o.end }; } },
    read_lines: { does: 'Read lines of the open file as text', args: { from: 'number', to: 'number (at most 300 lines)' },
      run: ({ from, to }) => { const a = Math.max(1, +from || 1), b = Math.min(S.open.lines, +to || a + 80, a + 299); return { path: S.open.path, from: a, to: b, text: S.open.text.split('\n').slice(a - 1, b).join('\n') }; } },
    show_outline: { does: 'Show only the key parts of the open file, or everything in it', args: { show: 'string: key or all' }, run: ({ show }) => setOutline(show !== 'all') },
    search_code: { does: 'Search the matching code (protocol/x/clob) for text', args: { query: 'string' }, run: ({ query }) => search(query || '') },
    clear_search: { does: 'Clear the search and show the steps again', args: {}, run: clearSearch },
    include_tests: { does: 'Include or leave out test files in search', args: { on: 'boolean' }, run: ({ on }) => setTests(on) },
    set_panel_widths: { does: 'Set the width of the steps panel (left) and the outline panel (right), as dragging a separator does', args: { left: 'number of px (optional)', right: 'number of px (optional)' }, run: a => setWidths(a) },
    reset_panel_widths: { does: 'Put both side panels back to their usual widths', args: {}, run: resetWidths },
    copy_path: { does: 'Copy the open file\'s path and line', args: {}, run: copyPath },
  },
});

async function start() {
  drawSteps();
  try {
    const o = await forge.py('overview', { root, paths: ALL_PATHS });
    document.body.classList.toggle('flow', view() !== 'code');   // back to the chosen page after a folder question
    S.info = o.files;
    const files = Object.values(o.files).filter(f => !f.missing);
    const text = t('summary', { s: STEPS.length, f: files.length, l: files.reduce((n, f) => n + f.lines, 0).toLocaleString() });
    $('summary').textContent = text + ' · ' + t('readonly');
    if (window.kit && kit.glance) kit.glance(text);
    drawSteps();
    const p = new URLSearchParams(location.search);
    const last = forge.kv.getJSON('last', null);
    if (p.get('path')) await openFile(p.get('path'), +p.get('line') || 0, p.get('fn'));
    else if (last && o.files[last.path] && !o.files[last.path].missing) await openFile(last.path, last.line);
    else await openFile(START.path, 0, START.fn);
  } catch (e) {
    forge.log('start failed', e.message || String(e));
    document.body.classList.remove('flow');   // the message is on the Code page: show it whichever page was last chosen
    $('view').innerHTML = `<div class="msg">${esc(e.message || String(e))}<form id="nocode-form" style="display:flex;gap:8px;margin-top:12px"><input id="nocode-path" placeholder="/path/to/v4-chain" value="${esc(forge.kv.get('root') || '')}" style="flex:1;min-width:0;padding:6px 8px;font:inherit"><button type="submit" style="font:inherit;padding:6px 12px">Use this folder</button></form></div>`;
    $('nocode-form').onsubmit = ev => { ev.preventDefault(); root = $('nocode-path').value.trim(); forge.kv.set('root', root); start(); };
  }
}
start();
