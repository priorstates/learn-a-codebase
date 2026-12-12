// A small Go highlighter: returns one HTML string per line.
const KW = new Set(('break case chan const continue default defer else fallthrough for func go goto if import ' +
  'interface map package range return select struct switch type var nil true false').split(' '));
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|`[^`]*`|'(?:\\.|[^'\\\n])+')|\b(\d[\w.]*)\b|\b([A-Za-z_]\w*)(?=(\s*\())?/g;

export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(cls, text) {
  return text.split('\n').map(p => p ? `<span class="${cls}">${esc(p)}</span>` : '').join('\n');
}

export function highlight(text) {
  let out = '', last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    out += esc(text.slice(last, m.index));
    last = TOKEN.lastIndex;
    if (m[1]) out += wrap('c', m[1]);
    else if (m[2]) out += wrap('s', m[2]);
    else if (m[3]) out += wrap('n', m[3]);
    else if (KW.has(m[4])) out += wrap('k', m[4]);
    else if (m[5] !== undefined) out += wrap('f', m[4]);
    else out += esc(m[4]);
  }
  out += esc(text.slice(last));
  return out.split('\n');
}
