# sw.js 의 사전 캐시 목록과 버전을 갱신합니다. 사용: python tools/stamp-sw.py
import os, re, hashlib, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
files = ['./', 'index.html', 'manifest.webmanifest']
for d in ['css', 'js', 'data', 'assets', 'vendor', 'audio']:
    for p in sorted((root / d).rglob('*')):
        if p.is_file() and p.name != 'og.png':
            files.append(p.relative_to(root).as_posix())
h = hashlib.sha1()
for f in files[1:]:
    h.update((root / f).read_bytes())
ver = h.hexdigest()[:10]
sw = (root / 'sw.js').read_text(encoding='utf-8')
sw = re.sub(r"const VERSION = '[^']*';", f"const VERSION = '{ver}';", sw)
sw = re.sub(r"const FILES = \[[^\]]*\];", 'const FILES = [\n' + ',\n'.join(f"  '{f}'" for f in files) + '\n];', sw, flags=re.S)
(root / 'sw.js').write_text(sw, encoding='utf-8')
print('sw version', ver, len(files), 'files')
