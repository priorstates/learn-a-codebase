const T = {
  en: {
    title: 'Match Engine Code', search: 'Search the matching code…', tests: 'Include tests', clear: 'Clear',
    results: '{n} lines found', more: 'first {n} shown', none: 'Nothing found', outline: 'In this file',
    key: 'Key parts', all: 'Everything', lines: '{n} lines', copy: 'Copy path', copied: 'Path copied',
    missing: 'not in this version of the code', loading: 'Reading the code…', filter: 'Filter names…',
    summary: '{s} steps · {f} files · {l} lines', readonly: 'Read only, straight from the repository',
    steps: {
      in: ['An order comes in', 'Checks on arrival, then short-term orders go to memory and stateful ones to state'],
      match: ['Matching', 'The in-memory engine: price-time priority, taker against the book'],
      book: ['The order book', 'Price levels, best bid and ask, adding and removing orders'],
      ops: ['Matches for the next block', 'The queue of placements, matches and removals a proposer puts in a block'],
      block: ['Processing a block', 'Every validator replays the proposer\'s matches against state'],
      fill: ['Settling one fill', 'Fees, balances, positions and fill amounts for a single match'],
      liq: ['Liquidations and deleveraging', 'Forced orders that go through the same engine'],
    },
  },
  'zh-CN': {
    title: '撮合引擎代码', search: '搜索撮合代码…', tests: '包含测试', clear: '清除',
    results: '找到 {n} 行', more: '只显示前 {n} 行', none: '没有找到', outline: '本文件内容',
    key: '关键部分', all: '全部', lines: '{n} 行', copy: '复制路径', copied: '路径已复制',
    missing: '此版本代码中没有', loading: '正在读取代码…', filter: '筛选名称…',
    summary: '{s} 个步骤 · {f} 个文件 · {l} 行', readonly: '只读，直接来自代码库',
    steps: {
      in: ['订单进入', '先做检查，短期订单进入内存，有状态订单写入状态'],
      match: ['撮合', '内存引擎：价格时间优先，吃单对订单簿'],
      book: ['订单簿', '价格档位、最优买卖价、添加和移除订单'],
      ops: ['下一区块的成交', '出块人放入区块的下单、成交和移除队列'],
      block: ['处理区块', '每个验证人按状态重放出块人的成交'],
      fill: ['结算一笔成交', '单笔成交的手续费、余额、仓位和成交量'],
      liq: ['强平与减仓', '经过同一引擎的强制订单'],
    },
  },
  'zh-TW': {
    title: '撮合引擎程式碼', search: '搜尋撮合程式碼…', tests: '包含測試', clear: '清除',
    results: '找到 {n} 行', more: '只顯示前 {n} 行', none: '沒有找到', outline: '本檔案內容',
    key: '關鍵部分', all: '全部', lines: '{n} 行', copy: '複製路徑', copied: '路徑已複製',
    missing: '此版本程式碼中沒有', loading: '正在讀取程式碼…', filter: '篩選名稱…',
    summary: '{s} 個步驟 · {f} 個檔案 · {l} 行', readonly: '唯讀，直接來自程式碼庫',
    steps: {
      in: ['訂單進入', '先做檢查，短期訂單進入記憶體，有狀態訂單寫入狀態'],
      match: ['撮合', '記憶體引擎：價格時間優先，吃單對訂單簿'],
      book: ['訂單簿', '價格檔位、最佳買賣價、新增與移除訂單'],
      ops: ['下一區塊的成交', '出塊人放入區塊的下單、成交與移除佇列'],
      block: ['處理區塊', '每個驗證人依狀態重播出塊人的成交'],
      fill: ['結算一筆成交', '單筆成交的手續費、餘額、倉位與成交量'],
      liq: ['強平與減倉', '經過同一引擎的強制訂單'],
    },
  },
  es: {
    title: 'Código del motor de cruce', search: 'Buscar en el código de cruce…', tests: 'Incluir pruebas', clear: 'Borrar',
    results: '{n} líneas encontradas', more: 'se muestran las primeras {n}', none: 'Nada encontrado', outline: 'En este archivo',
    key: 'Partes clave', all: 'Todo', lines: '{n} líneas', copy: 'Copiar ruta', copied: 'Ruta copiada',
    missing: 'no está en esta versión del código', loading: 'Leyendo el código…', filter: 'Filtrar nombres…',
    summary: '{s} pasos · {f} archivos · {l} líneas', readonly: 'Solo lectura, directo del repositorio',
    steps: {
      in: ['Llega una orden', 'Comprobaciones al llegar; las de corto plazo van a memoria y las demás al estado'],
      match: ['Cruce', 'El motor en memoria: prioridad precio-tiempo, tomador contra el libro'],
      book: ['El libro de órdenes', 'Niveles de precio, mejor compra y venta, añadir y quitar órdenes'],
      ops: ['Cruces para el siguiente bloque', 'La cola de órdenes, cruces y retiradas que el proponente pone en un bloque'],
      block: ['Procesar un bloque', 'Cada validador repite los cruces del proponente contra el estado'],
      fill: ['Liquidar una ejecución', 'Comisiones, saldos, posiciones y cantidades de un solo cruce'],
      liq: ['Liquidaciones y desapalancamiento', 'Órdenes forzadas que pasan por el mismo motor'],
    },
  },
  pt: {
    title: 'Código do motor de casamento', search: 'Buscar no código de casamento…', tests: 'Incluir testes', clear: 'Limpar',
    results: '{n} linhas encontradas', more: 'mostrando as primeiras {n}', none: 'Nada encontrado', outline: 'Neste arquivo',
    key: 'Partes principais', all: 'Tudo', lines: '{n} linhas', copy: 'Copiar caminho', copied: 'Caminho copiado',
    missing: 'não está nesta versão do código', loading: 'Lendo o código…', filter: 'Filtrar nomes…',
    summary: '{s} passos · {f} arquivos · {l} linhas', readonly: 'Somente leitura, direto do repositório',
    steps: {
      in: ['Uma ordem chega', 'Verificações na chegada; as de curto prazo vão para a memória e as demais para o estado'],
      match: ['Casamento', 'O motor em memória: prioridade preço-tempo, tomador contra o livro'],
      book: ['O livro de ordens', 'Níveis de preço, melhor compra e venda, incluir e remover ordens'],
      ops: ['Negócios para o próximo bloco', 'A fila de ordens, negócios e remoções que o proponente põe em um bloco'],
      block: ['Processar um bloco', 'Cada validador repete os negócios do proponente contra o estado'],
      fill: ['Liquidar uma execução', 'Taxas, saldos, posições e quantidades de um único negócio'],
      liq: ['Liquidações e desalavancagem', 'Ordens forçadas que passam pelo mesmo motor'],
    },
  },
};

function pick() {
  const l = (localStorage.getItem('desk:lang') || document.documentElement.lang || navigator.language || 'en').toLowerCase();
  if (l.startsWith('zh')) return /tw|hk|hant/.test(l) ? 'zh-TW' : 'zh-CN';
  if (l.startsWith('es')) return 'es';
  if (l.startsWith('pt')) return 'pt';
  return 'en';
}
export const lang = pick();
const L = T[lang];
export function t(k, vars) {
  let s = L[k] ?? T.en[k] ?? k;
  for (const [a, b] of Object.entries(vars || {})) s = s.replace('{' + a + '}', b);
  return s;
}
export const stepName = id => (L.steps[id] || T.en.steps[id])[0];
export const stepNote = id => (L.steps[id] || T.en.steps[id])[1];
