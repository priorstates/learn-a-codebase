const T = {
  en: {
    title: 'RFQ Code', search: 'Search the contracts…', tests: 'Include tests', clear: 'Clear',
    results: '{n} lines found', more: 'first {n} shown', none: 'Nothing found', outline: 'In this file',
    key: 'Key parts', all: 'Everything', lines: '{n} lines', copy: 'Copy path', copied: 'Path copied',
    missing: 'not in this version of the code', loading: 'Reading the code…', filter: 'Filter names…',
    summary: '{s} steps · {f} files · {l} lines', readonly: 'Read only, straight from the repository',
    steps: {
      order: ['The order and its signature', 'What a maker signs, how it is hashed, and the tools to build it off-chain'],
      fill: ['Filling an order', 'The Exchange Proxy, the fill functions, the checks and the settlement'],
      state: ['What the chain knows', 'An order\'s status, what is stored, the events and the errors'],
      cancel: ['Cancelling', 'One order, several, or a whole pair by salt'],
      ways: ['Other ways in', 'Batch fills, split swaps, routed swaps and gasless fills'],
      otc: ['OTC orders', 'The later, leaner RFQ order with a nonce'],
      tests: ['Tests', 'RFQ and OTC orders filled, cancelled and refused'],
    },
  },
  'zh-CN': {
    title: 'RFQ 代码', search: '搜索合约…', tests: '包含测试', clear: '清除',
    results: '找到 {n} 行', more: '只显示前 {n} 行', none: '没有找到', outline: '本文件内容',
    key: '关键部分', all: '全部', lines: '{n} 行', copy: '复制路径', copied: '路径已复制',
    missing: '此版本代码中没有', loading: '正在读取代码…', filter: '筛选名称…',
    summary: '{s} 个步骤 · {f} 个文件 · {l} 行', readonly: '只读，直接来自代码库',
    steps: {
      order: ['订单及其签名', '做市商签署的内容、如何哈希，以及链下构建订单的工具'],
      fill: ['成交订单', 'Exchange Proxy、成交函数、检查与结算'],
      state: ['链上记录了什么', '订单状态、存储内容、事件与错误'],
      cancel: ['取消', '单个订单、多个订单，或按 salt 取消整个交易对'],
      ways: ['其他入口', '批量成交、拆分兑换、路由兑换和免 gas 成交'],
      otc: ['OTC 订单', '后来更精简的 RFQ 订单，使用 nonce'],
      tests: ['测试', 'RFQ 与 OTC 订单的成交、取消和拒绝'],
    },
  },
  'zh-TW': {
    title: 'RFQ 程式碼', search: '搜尋合約…', tests: '包含測試', clear: '清除',
    results: '找到 {n} 行', more: '只顯示前 {n} 行', none: '沒有找到', outline: '本檔案內容',
    key: '關鍵部分', all: '全部', lines: '{n} 行', copy: '複製路徑', copied: '路徑已複製',
    missing: '此版本程式碼中沒有', loading: '正在讀取程式碼…', filter: '篩選名稱…',
    summary: '{s} 個步驟 · {f} 個檔案 · {l} 行', readonly: '唯讀，直接來自程式碼庫',
    steps: {
      order: ['訂單及其簽名', '造市商簽署的內容、如何雜湊，以及鏈下建立訂單的工具'],
      fill: ['成交訂單', 'Exchange Proxy、成交函式、檢查與結算'],
      state: ['鏈上記錄了什麼', '訂單狀態、儲存內容、事件與錯誤'],
      cancel: ['取消', '單一訂單、多個訂單，或依 salt 取消整個交易對'],
      ways: ['其他入口', '批次成交、拆分兌換、路由兌換與免 gas 成交'],
      otc: ['OTC 訂單', '後來更精簡的 RFQ 訂單，使用 nonce'],
      tests: ['測試', 'RFQ 與 OTC 訂單的成交、取消與拒絕'],
    },
  },
  es: {
    title: 'Código RFQ', search: 'Buscar en los contratos…', tests: 'Incluir pruebas', clear: 'Borrar',
    results: '{n} líneas encontradas', more: 'se muestran las primeras {n}', none: 'Nada encontrado', outline: 'En este archivo',
    key: 'Partes clave', all: 'Todo', lines: '{n} líneas', copy: 'Copiar ruta', copied: 'Ruta copiada',
    missing: 'no está en esta versión del código', loading: 'Leyendo el código…', filter: 'Filtrar nombres…',
    summary: '{s} pasos · {f} archivos · {l} líneas', readonly: 'Solo lectura, directo del repositorio',
    steps: {
      order: ['La orden y su firma', 'Lo que firma un creador de mercado, cómo se calcula su hash y las herramientas para crearla fuera de la cadena'],
      fill: ['Ejecutar una orden', 'El Exchange Proxy, las funciones de ejecución, las comprobaciones y la liquidación'],
      state: ['Lo que sabe la cadena', 'El estado de una orden, lo que se guarda, los eventos y los errores'],
      cancel: ['Cancelar', 'Una orden, varias, o un par entero por salt'],
      ways: ['Otras entradas', 'Ejecuciones por lotes, swaps divididos, swaps enrutados y ejecuciones sin gas'],
      otc: ['Órdenes OTC', 'La orden RFQ posterior, más ligera, con nonce'],
      tests: ['Pruebas', 'Órdenes RFQ y OTC ejecutadas, canceladas y rechazadas'],
    },
  },
  pt: {
    title: 'Código RFQ', search: 'Buscar nos contratos…', tests: 'Incluir testes', clear: 'Limpar',
    results: '{n} linhas encontradas', more: 'mostrando as primeiras {n}', none: 'Nada encontrado', outline: 'Neste arquivo',
    key: 'Partes principais', all: 'Tudo', lines: '{n} linhas', copy: 'Copiar caminho', copied: 'Caminho copiado',
    missing: 'não está nesta versão do código', loading: 'Lendo o código…', filter: 'Filtrar nomes…',
    summary: '{s} passos · {f} arquivos · {l} linhas', readonly: 'Somente leitura, direto do repositório',
    steps: {
      order: ['A ordem e sua assinatura', 'O que um formador de mercado assina, como o hash é calculado e as ferramentas para criá-la fora da cadeia'],
      fill: ['Executar uma ordem', 'O Exchange Proxy, as funções de execução, as verificações e a liquidação'],
      state: ['O que a cadeia sabe', 'O estado de uma ordem, o que é guardado, os eventos e os erros'],
      cancel: ['Cancelar', 'Uma ordem, várias, ou um par inteiro por salt'],
      ways: ['Outras entradas', 'Execuções em lote, swaps divididos, swaps roteados e execuções sem gas'],
      otc: ['Ordens OTC', 'A ordem RFQ posterior, mais leve, com nonce'],
      tests: ['Testes', 'Ordens RFQ e OTC executadas, canceladas e recusadas'],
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
