# 정차 사이 도로 구간(거리·시간·경로 선)을 OSRM 공개 서버로 미리 계산해 data/geo.json 에 넣습니다.
# 호텔이 끼는 구간과 호텔 좌표는 private/private.json 의 geo 에 넣습니다(봉인 대상).
# 사용: python tools/build-geo.py   (좌표: tools/geo-points.json 공개 정차, private/private.json geo.pts 호텔)
import json, re, time, urllib.request, pathlib, math, datetime
root = pathlib.Path(__file__).resolve().parent.parent
trip = (root / 'data/trip.js').read_text(encoding='utf-8')
pts = json.loads((root / 'tools/geo-points.json').read_text(encoding='utf-8'))
priv = json.loads((root / 'private/private.json').read_text(encoding='utf-8'))
hp = priv.get('geo', {}).get('pts', {})
allp = {**pts, **hp}
cache_f = root / 'private/osrm-cache.json'
cache = json.loads(cache_f.read_text(encoding='utf-8')) if cache_f.exists() else {}

days = {}
for m in re.finditer(r"\{ n: (\d),.*?stay: '(\w+)', stops: \[([^\]]*)\]", trip, re.S):
    days[int(m.group(1))] = (m.group(2), re.findall(r"'([^']+)'", m.group(3)))
kinds = dict(re.findall(r"\n    '?([\w-]+)'?: \{\s*kind: '([^']+)'", trip))
STAY = {'nt': 'hotel-nt', 'dl': 'hotel-dl'}

def seq(n):
    stay, stops = days[n]
    ids = []
    if 2 <= n <= 4 and STAY.get(days[n - 1][0]): ids.append(STAY[days[n - 1][0]])
    ids += stops
    if STAY.get(stay): ids.append(STAY[stay])
    return [i for i in ids if i in allp and kinds.get(i) != '차창' and i not in ('bus-up', 'bus-down')]

# 좌표를 못 찍은 정차를 지나야 하는 구간: 경유점(핀은 없음). 4일차 달랏 → 나트랑 시내(MOC 저녁) → 공항
VIA = {('crazy', 'cxr-back'): [(109.1894, 12.2408)]}

def osrm(a, b, via=()):
    k = ';'.join([f"{a['lon']:.5f},{a['lat']:.5f}"] + [f'{x:.5f},{y:.5f}' for x, y in via] + [f"{b['lon']:.5f},{b['lat']:.5f}"])
    if k in cache: return cache[k]
    u = f'https://router.project-osrm.org/route/v1/driving/{k}?overview=full&geometries=geojson'
    r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'trip-guide-build/1.0'}), timeout=40).read())
    x = r['routes'][0]
    cache[k] = {'d': round(x['distance']), 's': round(x['duration']), 'g': x['geometry']['coordinates']}
    time.sleep(1.1)
    return cache[k]

def dp(pts, tol):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1e-12
    i, dm = 0, -1
    for j in range(1, len(pts) - 1):
        p = pts[j]
        d = abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L
        if d > dm: i, dm = j, d
    if dm > tol: return dp(pts[:i + 1], tol)[:-1] + dp(pts[i:], tol)
    return [a, b]

# 구글 지도 자동차 기준 구간 시간(분). 대장이 조회해 준 표: {"a>b": 분}
# 호텔이 끼는 구간 값은 private/leg-minutes.json(봉인 쪽)에 따로 있어요.
GM = {}
for f in (root / 'tools/leg-minutes.json', root / 'private/leg-minutes.json'):
    if f.exists(): GM.update({k: v for k, v in json.loads(f.read_text(encoding='utf-8')).items() if not k.startswith('_')})
pub, prv = {}, {}
for n in (2, 3, 4):
    s = seq(n)
    for a, b in zip(s, s[1:]):
        r = osrm(allp[a], allp[b], VIA.get((a, b), ()))
        tol = 0.0012 if r['d'] > 30000 else 0.00018
        g = [[round(x, 5), round(y, 5)] for x, y in dp(r['g'], tol)]
        leg = {'d': r['d'], 's': r['s'], 'g': g}
        G = GM.get(f'{a}>{b}')
        if G:
            if 'm' in G: leg['gm'] = G['m']
            leg['gr'] = G['r']; leg['gd'] = round(G['km'] * 1000)
            if 'tail' in G: leg['tail'] = {'gm': G['tail']['m'], 'gr': G['tail']['r'], 'gd': round(G['tail']['km'] * 1000)}
        if r['d'] > 60000: leg['agency'] = '나트랑까지 약 3시간 30분' if b == 'cxr-back' else '약 3시간 30분'
        (prv if a.startswith('hotel') or b.startswith('hotel') else pub)[f'{a}>{b}'] = leg
        print(n, a, '>', b, r['d'], 'm', round(r['s'] / 60), 'min', len(g), 'pts')
cache_f.write_text(json.dumps(cache), encoding='utf-8')
out = {'computed': datetime.date.today().isoformat(), 'src': '도로 선: OSRM (router.project-osrm.org) · © OpenStreetMap contributors. 구간 시간: Google 지도 길찾기(자동차), 2026-12-12 조회', 'pts': pts, 'legs': pub}
(root / 'data/geo.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
priv.setdefault('geo', {})['legs'] = prv
(root / 'private/private.json').write_text(json.dumps(priv, ensure_ascii=False, indent=1), encoding='utf-8')
print('public legs', len(pub), 'private legs', len(prv))
