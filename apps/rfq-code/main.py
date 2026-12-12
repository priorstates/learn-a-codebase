"""Reads the RFQ code (Solidity and TypeScript) from the 0x-protocol repository. Read only."""
import json
import os
import re

SRC = os.path.join('contracts', 'zero-ex', 'contracts', 'src')
SEARCH = [SRC, os.path.join('packages', 'protocol-utils', 'src')]
SEARCH_TESTS = [os.path.join('contracts', 'zero-ex', 'contracts', 'test'), os.path.join('contracts', 'zero-ex', 'test'),
                os.path.join('contracts', 'zero-ex', 'tests'), os.path.join('packages', 'protocol-utils', 'test')]
EXT = ('.sol', '.ts')
SKIP = {'node_modules', 'generated-artifacts', 'generated-wrappers', 'lib', 'out', 'cache'}

SOL = [
    (re.compile(r'^\s*(?:abstract\s+)?(contract|library|interface)\s+(\w+)'), None),
    (re.compile(r'^\s*function\s+(\w+)'), 'func'),
    (re.compile(r'^\s*(fallback|receive|constructor)\s*\('), 'func'),
    (re.compile(r'^\s*(struct|enum|event|modifier)\s+(\w+)'), None),
]
TS = [
    (re.compile(r'^export\s+(?:abstract\s+)?(class|enum|interface|type)\s+(\w+)'), None),
    (re.compile(r'^(?:export\s+)?(?:async\s+)?function\s+(\w+)'), 'func'),
    (re.compile(r'^export\s+const\s+(\w+)'), 'const'),
    (re.compile(r'^    (?:public|private|protected)\s+(?:static\s+)?(?:abstract\s+)?(?:async\s+)?(\w+)\s*\('), 'method'),
    (re.compile(r'''^\s*describe\(\s*['"`]([^'"`]+)'''), 'test'),
]
OWNERS = {'contract', 'library', 'interface', 'class'}
_cache = {}


# Where the repository is: the folder the person typed (kv "root"), else found once by looking where people usually
# put it: beside this space's folder (the app sits in <space folder>/apps/<id>/), where studio-code.json says, then
# ~/code, ~/src, ~/projects and the home folder.
NAMES = ('protocol', '0x-protocol')
REMOTE = 'https://github.com/0xProject/protocol'
HOWTO = ("Couldn't find the repository. Clone " + REMOTE + " next to this space's folder (or into ~/code), "
         "or type where it is below.")
_found = {}


def _ok(root):
    return bool(root) and os.path.isdir(os.path.join(root, SRC))


def _candidates():
    space = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = []
    try:
        with open(os.path.join(space, 'studio-code.json'), encoding='utf-8') as f:
            out += [os.path.join(space, r['at']) for r in json.load(f).get('repos') or [] if r.get('at')]
    except (OSError, ValueError):
        pass
    home = os.path.expanduser('~')
    bases = [os.path.dirname(space), space] + [os.path.join(home, d) for d in ('code', 'src', 'projects')] + [home]
    return out + [os.path.join(b, n) for b in bases for n in NAMES]


def _root(args):
    given = (args.get('root') or '').strip()
    if given:
        root = os.path.realpath(os.path.expanduser(given))
        if _ok(root):
            return root
        raise Exception('No 0x-protocol contracts found in ' + root + ' (expected ' + SRC + '). ' + HOWTO)
    if _ok(_found.get('root')):
        return _found['root']
    for c in _candidates():
        c = os.path.realpath(c)
        if _ok(c):
            _found['root'] = c
            return c
    raise Exception(HOWTO)


def _file(root, rel):
    full = os.path.realpath(os.path.join(root, rel))
    if not full.startswith(root + os.sep) or not full.endswith(EXT):
        raise Exception('Not a Solidity or TypeScript file of this repository: ' + rel)
    return full


def _lines(full):
    st = os.stat(full)
    hit = _cache.get(full)
    if hit and hit[0] == st.st_mtime:
        return hit[1]
    with open(full, encoding='utf-8', errors='replace') as f:
        lines = f.read().split('\n')
    if lines and lines[-1] == '':
        lines.pop()
    _cache[full] = (st.st_mtime, lines)
    return lines


def _outline(lines, path):
    """Contracts, functions, structs, events (Solidity); classes, functions, methods, describe blocks (TypeScript)."""
    rules = SOL if path.endswith('.sol') else TS
    out, owner = [], ''
    for i, line in enumerate(lines):
        for rx, kind in rules:
            m = rx.match(line)
            if not m:
                continue
            k = kind or m.group(1)
            name = m.group(m.lastindex)
            if k in OWNERS:
                owner = name
                out.append({'name': name, 'recv': '', 'kind': k, 'line': i + 1})
            else:
                top = k in ('const', 'type', 'enum', 'interface') or (k == 'func' and not line.startswith(' '))
                out.append({'name': name, 'recv': '' if top or k == 'test' else owner, 'kind': k, 'line': i + 1})
            break
    for a, b in zip(out, out[1:] + [None]):
        a['end'] = (b['line'] - 1) if b else len(lines)
    return out


def overview(args):
    """Line count and outline of each file of the map: {files: {path: {lines, outline} | {missing}}}."""
    root = _root(args)
    files = {}
    for rel in args.get('paths') or []:
        try:
            lines = _lines(_file(root, rel))
            files[rel] = {'lines': len(lines), 'outline': _outline(lines, rel)}
        except OSError:
            files[rel] = {'missing': True}
    return {'root': root, 'files': files}


def read_code(args):
    """One file: {path, text, lines, outline}."""
    root = _root(args)
    lines = _lines(_file(root, args['path']))
    return {'path': args['path'], 'text': '\n'.join(lines), 'lines': len(lines), 'outline': _outline(lines, args['path'])}


def search(args):
    """Text search (case-insensitive) across the zero-ex contracts and protocol-utils: {hits: [{path, line, text}], more}."""
    root = _root(args)
    q = (args.get('q') or '').strip().lower()
    if len(q) < 2:
        return {'hits': [], 'more': False}
    limit = int(args.get('limit') or 200)
    hits = []
    for sub in SEARCH + (SEARCH_TESTS if args.get('tests') else []):
        for folder, dirs, names in os.walk(os.path.join(root, sub)):
            dirs[:] = sorted(d for d in dirs if d not in SKIP)
            for name in sorted(names):
                if not name.endswith(EXT) or name.endswith('.d.ts'):
                    continue
                full = os.path.join(folder, name)
                rel = os.path.relpath(full, root)
                for i, line in enumerate(_lines(full)):
                    if q in line.lower():
                        hits.append({'path': rel, 'line': i + 1, 'text': line.strip()[:200]})
                        if len(hits) >= limit:
                            return {'hits': hits, 'more': True}
    return {'hits': hits, 'more': False}
