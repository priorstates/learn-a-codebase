"""Reads the matching engine's Go code from the repository. Read only."""
import json
import os
import re

SUB = os.path.join('protocol', 'x', 'clob')
FUNC = re.compile(r'^func\s+(?:\(\s*\w*\s*\*?\s*([\w.]+)[^)]*\)\s*)?(\w+)')
TYPE = re.compile(r'^type\s+(\w+)\s+(struct|interface)?')
_cache = {}


# Where the repository is: the folder the person typed (kv "root"), else found once by looking where people usually
# put it: beside this space's folder (the app sits in <space folder>/apps/<id>/), where studio-code.json says, then
# ~/code, ~/src, ~/projects and the home folder.
NAMES = ('v4-chain',)
REMOTE = 'https://github.com/dydxprotocol/v4-chain'
HOWTO = ("Couldn't find the repository. Clone " + REMOTE + " next to this space's folder (or into ~/code), "
         "or type where it is below.")
_found = {}


def _ok(root):
    return bool(root) and os.path.isdir(os.path.join(root, SUB))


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
        raise Exception('No matching engine code found in ' + root + ' (expected ' + SUB + '). ' + HOWTO)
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
    if not full.startswith(root + os.sep) or not full.endswith('.go'):
        raise Exception('Not a Go file of this repository: ' + rel)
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


def _outline(lines):
    out = []
    for i, line in enumerate(lines):
        m = FUNC.match(line)
        if m:
            out.append({'name': m.group(2), 'recv': m.group(1) or '', 'kind': 'func', 'line': i + 1})
            continue
        m = TYPE.match(line)
        if m:
            out.append({'name': m.group(1), 'recv': '', 'kind': m.group(2) or 'type', 'line': i + 1})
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
            files[rel] = {'lines': len(lines), 'outline': _outline(lines)}
        except OSError:
            files[rel] = {'missing': True}
    return {'root': root, 'files': files}


def read_code(args):
    """One file: {path, text, lines, outline}."""
    root = _root(args)
    lines = _lines(_file(root, args['path']))
    return {'path': args['path'], 'text': '\n'.join(lines), 'lines': len(lines), 'outline': _outline(lines)}


def search(args):
    """Text search (case-insensitive) across protocol/x/clob: {hits: [{path, line, text}], more}."""
    root = _root(args)
    q = (args.get('q') or '').strip().lower()
    if len(q) < 2:
        return {'hits': [], 'more': False}
    tests = bool(args.get('tests'))
    limit = int(args.get('limit') or 200)
    hits = []
    for folder, dirs, names in os.walk(os.path.join(root, SUB)):
        dirs.sort()
        for name in sorted(names):
            if not name.endswith('.go') or name.endswith('.pb.go') or name.endswith('.pb.gw.go'):
                continue
            if name.endswith('_test.go') and not tests:
                continue
            full = os.path.join(folder, name)
            rel = os.path.relpath(full, root)
            for i, line in enumerate(_lines(full)):
                if q in line.lower():
                    hits.append({'path': rel, 'line': i + 1, 'text': line.strip()[:200]})
                    if len(hits) >= limit:
                        return {'hits': hits, 'more': True}
    return {'hits': hits, 'more': False}
