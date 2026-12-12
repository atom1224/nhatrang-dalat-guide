# 준비된 베트남어 문구를 mp3로 만들어 audio/say/<id>.mp3 에 둡니다(서비스워커가 미리 받아 둬요).
# 사용: python tools/build-audio.py [--edge 경로\edge-tts.exe] [--force]
# - 문구는 data/trip.js 의 회화 카드({ id, vi })와 data/food.js 의 "이렇게 말해요" 문구에서 읽어요.
# - 음성: edge-tts 여성(vi-VN-HoaiMyNeural) → 안 되면 남성(NamMinh) → 그래도 안 되면 구글 번역 TTS.
# - audio/say/index.json 에 문구별 지문을 적어 두고, 바뀐 문구만 다시 만들어요.
import argparse, hashlib, json, os, pathlib, re, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'audio' / 'say'
ap = argparse.ArgumentParser()
ap.add_argument('--edge', default=r'C:\Users\USER\tools\trip-ai-relay\venv\Scripts\edge-tts.exe')
ap.add_argument('--force', action='store_true')
a = ap.parse_args()

RX = re.compile(r"\{ id: '([a-z0-9-]+)', vi: '((?:[^'\\]|\\.)*)'")
items = {}
for f in ['data/trip.js', 'data/food.js']:
    p = root / f
    if p.exists():
        for i, v in RX.findall(p.read_text(encoding='utf-8')):
            items.setdefault(i, v.replace("\\'", "'"))


def speak_text(v):
    # 괄호는 쉼표로(예: "Không cho ngò (rau mùi)" → "Không cho ngò, rau mùi"), 줄바꿈은 마침표로
    v = re.sub(r'\s*\(([^)]*)\)', r', \1', v).replace('\n', '. ')
    return re.sub(r'\s+', ' ', v).strip()


def edge(text, path, voice):
    if not os.path.exists(a.edge):
        return False
    for _ in range(2):
        try:
            subprocess.run([a.edge, '--voice', voice, '--text', text, '--write-media', str(path)], timeout=40, capture_output=True)
            if path.exists() and path.stat().st_size > 1500:
                return True
        except subprocess.SubprocessError:
            pass
    return False


def google(text, path):
    u = 'https://translate.google.com/translate_tts?' + urllib.parse.urlencode({'ie': 'UTF-8', 'client': 'tw-ob', 'tl': 'vi', 'q': text[:200]})
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=20) as r:
        data = r.read()
    if len(data) < 1500:
        return False
    path.write_bytes(data)
    return True


out.mkdir(parents=True, exist_ok=True)
idx_p = out / 'index.json'
old = json.loads(idx_p.read_text(encoding='utf-8')) if idx_p.exists() else {}
new = {}


def job(item):
    i, v = item
    t = speak_text(v)
    fp = hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
    path = out / f'{i}.mp3'
    if not a.force and old.get(i, {}).get('h') == fp and path.exists():
        return i, old[i], 'keep'
    for how, fn in (('edge', lambda: edge(t, path, 'vi-VN-HoaiMyNeural')), ('edge2', lambda: edge(t, path, 'vi-VN-NamMinhNeural')), ('google', lambda: google(t, path))):
        try:
            if fn():
                return i, {'h': fp, 'v': how}, how
        except Exception:
            pass
    return i, None, 'FAIL'


with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(job, sorted(items.items())))
fails = [i for i, r, how in res if r is None]
for i, r, how in res:
    if r:
        new[i] = r
for p in out.glob('*.mp3'):  # 없어진 문구의 파일은 지워요
    if p.stem not in new:
        p.unlink()
idx_p.write_text(json.dumps(new, ensure_ascii=False, indent=0, sort_keys=True), encoding='utf-8', newline='\n')
from collections import Counter
print('문구', len(items), Counter(how for _, _, how in res), '실패', fails)
sys.exit(1 if fails else 0)
