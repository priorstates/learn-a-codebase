// The diagram views: Workflow (the engine's four stages) and Margin (how an account's margin is checked).
// Each is lanes of steps, every step with the functions that do it. Words are in js/flow-<lang>.js and
// js/margin-<lang>.js; the chosen view is kept in kv "view" ('flow', 'margin' or 'code').
import { lang } from './i18n.js';
import { esc } from './hl.js';
import { MARGIN } from './margin.js';
import { LIQUIDATION } from './liquidation.js';
import { FUND } from './fund.js';
import { FUNDING } from './funding.js';

const C = 'protocol/x/clob/';
const f = (file, ...names) => names.map(n => [C + file, n]);
const MEM = 'memclob/memclob.go', BOOK = 'memclob/orderbook.go', OPS = 'keeper/process_operations.go';
const ONE = 'keeper/process_single_match.go', QUEUE = 'types/operations_to_propose.go';

export const PHASES = [
  { id: 'arrive', steps: [
    { id: 'ante', fns: f('ante/clob.go', 'AnteHandle') },
    { id: 'short', fns: f('keeper/orders.go', 'PlaceShortTermOrder', 'PerformStatefulOrderValidation') },
    { id: 'stateful', fns: f('keeper/orders.go', 'PlaceStatefulOrder') },
    { id: 'place', fns: f(MEM, 'PlaceOrder', 'validateNewOrder') },
    { id: 'cross', fns: [...f(MEM, 'matchOrder'), ...f(BOOK, 'takerCrossesBook')] },
    { id: 'loop', fns: f(MEM, 'mustPerformTakerOrderMatching'), sub: [
      { id: 'l_best', fns: f(BOOK, 'getBestOrderOnSide', 'findNextBestLevelOrder') },
      { id: 'l_cross' },
      { id: 'l_skip' },
      { id: 'l_size', fns: f(MEM, 'resizeReduceOnlyMatchIfNecessary') },
      { id: 'l_check', fns: f(ONE, 'ProcessSingleMatch') },
      { id: 'l_record' },
    ] },
    { id: 'apply', fns: [...f(MEM, 'mustUpdateMemclobStateWithMatches'), ...f(QUEUE, 'MustAddMatchToOperationsQueue')] },
    { id: 'rest', fns: f(MEM, 'mustAddOrderToOrderbook') },
  ] },
  { id: 'propose', steps: [
    { id: 'queue', fns: f(QUEUE, 'OperationsToPropose', 'GetOperationsToPropose') },
    { id: 'msg', fns: f('keeper/msg_server_proposed_operations.go', 'ProposedOperations') },
  ] },
  { id: 'execute', steps: [
    { id: 'decode', fns: [...f(OPS, 'ProcessProposerOperations'), ...f('types/message_proposed_operations.go', 'ValidateAndTransformRawOperations')] },
    { id: 'dispatch', fns: f(OPS, 'ProcessInternalOperations', 'PersistMatchOrdersToState', 'PersistMatchLiquidationToState', 'PersistMatchDeleveragingToState', 'PersistOrderRemovalToState') },
    { id: 'settle', fns: f(ONE, 'ProcessSingleMatch', 'persistMatchedOrders', 'setOrderFillAmountsAndPruning') },
    { id: 'stored', fns: f('keeper/msg_server_place_order.go', 'PlaceOrder') },
    { id: 'end', fns: f('abci.go', 'EndBlocker') },
  ] },
  { id: 'rebuild', steps: [
    { id: 'purge', fns: [...f('abci.go', 'PrepareCheckState'), ...f(MEM, 'PurgeInvalidMemclobState')] },
    { id: 'replay', fns: [...f('keeper/orders.go', 'PlaceStatefulOrdersFromLastBlock'), ...f(MEM, 'ReplayOperations')] },
    { id: 'liq', fns: [...f('keeper/liquidations.go', 'LiquidateSubaccountsAgainstOrderbook'), ...f(MEM, 'PlacePerpetualLiquidation')] },
    { id: 'delev', fns: f('keeper/deleveraging.go', 'MaybeDeleverageSubaccount', 'OffsetSubaccountPerpetualPosition') },
  ] },
];

const PAGES = { flow: { lanes: PHASES, file: 'flow' }, margin: { lanes: MARGIN, file: 'margin' }, liq: { lanes: LIQUIDATION, file: 'liquidation' }, fund: { lanes: FUND, file: 'fund' }, funding: { lanes: FUNDING, file: 'funding' } };
const NAMES = { flow: 'workflow', margin: 'margin', liq: 'liquidation', fund: 'insurance fund', funding: 'funding', code: 'code' };
let cur = 'code', hooks = {}, ready = false;
const $ = id => document.getElementById(id);
const BTN = { flow: 'viewFlow', margin: 'viewMargin', liq: 'viewLiq', fund: 'viewFund', funding: 'viewFunding', code: 'viewCode' };

// A name that appears twice in one step (keeper and memclob) shows its folder too.
const chips = fns => (fns && fns.length ? `<div class="fns">${fns.map(([p, n]) => {
  const twice = fns.filter(x => x[1] === n).length > 1, dir = p.split('/').slice(-2, -1)[0];
  return `<button class="fnc" data-p="${p}" data-f="${n}" title="${p.replace('protocol/', '')}">${twice ? `<i>${dir}/</i>` : ''}${n}</button>`;
}).join('')}</div>` : '');

function draw(id) {
  const { lanes, T } = PAGES[id];
  const step = s => `<div class="fs${s.sub ? ' loop' : ''}"><h3>${esc(T.steps[s.id][0])}</h3><p>${esc(T.steps[s.id][1])}</p>${chips(s.fns)}` +
    (s.sub ? `<div class="subs">${s.sub.map(step).join('')}<div class="rep">↻ ${esc(T.ui.repeat)}</div></div>` : '') + '</div>';
  const ex = T.ui.example;
  $('flow').innerHTML = `<div class="idea"><div class="say"><h2>${esc(T.ui.heading)}</h2><ol>${T.ui.ideas.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` +
    `<p class="dim">${esc(T.ui.hint)}</p></div>` +
    (ex ? `<div class="ex"><h3>${esc(ex.title)}</h3><p>${esc(ex.intro)}</p><table><tr>${ex.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` +
      ex.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') + '</table></div>' : '') +
    '</div><div class="lanes">' +
    lanes.map((p, i) => `<div class="lane${p.list ? ' list' : ''}"><h2><b>${i + 1}</b>${esc(T.phases[p.id][0])}</h2><p class="when">${esc(T.phases[p.id][1])}</p>` +
      p.steps.map(step).join('') + (T.phases[p.id][2] ? `<p class="next">${p.back ? '↺' : '→'} ${esc(T.phases[p.id][2])}</p>` : '') + '</div>').join('') + '</div>';
  $('flow').scrollTop = 0;
  $('flow').querySelectorAll('.fnc').forEach(b => b.onclick = () => { setView('code'); hooks.open(b.dataset.p, b.dataset.f); });
}
PHASES[PHASES.length - 1].back = true;

export const view = () => NAMES[cur];
export function setView(v) {
  const was = cur;
  cur = v === 'workflow' ? 'flow' : v === 'liquidation' ? 'liq' : BTN[v] ? v : 'code';
  document.body.classList.toggle('flow', cur !== 'code');
  for (const k in BTN) $(BTN[k]).classList.toggle('on', cur === k);
  forge.kv.set('view', cur);
  if (cur !== 'code' && ready && cur !== was) draw(cur);
  if (was !== 'code' && cur === 'code' && hooks.shown) hooks.shown();   // the code was hidden: scroll it to its line again
  return { view: view() };
}

// One diagram page as text, for the person's AI.
export function describe(id) {
  const { lanes, T } = PAGES[id];
  const one = s => ({ step: T.steps[s.id][0], what: T.steps[s.id][1], functions: (s.fns || []).map(([p, n]) => ({ path: p, function: n })),
    ...(s.sub ? { repeats: s.sub.map(one) } : {}) });
  return { ideas: T.ui.ideas, example: T.ui.example, stages: lanes.map((p, i) => ({ n: i + 1, stage: T.phases[p.id][0], when: T.phases[p.id][1],
    steps: p.steps.map(one), then: T.phases[p.id][2] })) };
}

// open(path, fn): show that function's code; shown(): the code view is visible again.
export async function initFlow({ open, shown, first }) {
  hooks = { open, shown };
  for (const k in BTN) $(BTN[k]).onclick = () => setView(k);
  setView(first);
  await Promise.all(Object.values(PAGES).map(async p => {
    p.T = (await import(`./${p.file}-${lang}.js`).catch(() => import(`./${p.file}-en.js`))).default;
  }));
  $('viewFlow').textContent = PAGES.flow.T.ui.flow;
  $('viewMargin').textContent = PAGES.margin.T.ui.tab;
  $('viewLiq').textContent = PAGES.liq.T.ui.tab;
  $('viewFund').textContent = PAGES.fund.T.ui.tab;
  $('viewFunding').textContent = PAGES.funding.T.ui.tab;
  $('viewCode').textContent = PAGES.flow.T.ui.code;
  ready = true;
  if (cur !== 'code') draw(cur);
}
