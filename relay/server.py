"""물어보기 중계 서버 (표준 라이브러리만).

브라우저 → (이 서버) → OpenCode Go (DeepSeek V4.1 Flash).
- 키와 호출자 토큰은 이 파일 옆 config.json / ai-key.txt 에서 읽어요. 저장소에는 넣지 않아요.
- 허용 출처, 경로 하나(/v1/chat), POST·OPTIONS만, 토큰 확인, 본문 크기·max_tokens·분당 호출 상한.
- 스트리밍(SSE)은 받은 그대로 흘려보내요.
- 로그는 시각·상태·크기·걸린 시간만. 대화 내용과 사진은 남기지 않아요.
- GET /tts?text=…&k=<토큰>: 베트남어 문장을 mp3로(오디오 태그는 헤더를 못 보내서 토큰은 쿼리로).
  edge-tts(vi-VN-HoaiMyNeural, 이 폴더 venv) → 안 되면 구글 번역 TTS. 같은 문장은 tts-cache/에 저장.
  300자 제한, 분당·하루 상한, Range 요청(아이폰 사파리) 지원. 로그에는 문장을 남기지 않아요.

실행: python server.py  (127.0.0.1:8790)
"""
import hashlib
import hmac
import subprocess
import urllib.parse
import json
import os
import re
import secrets
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, 'config.json'), encoding='utf-8'))
KEY = open(os.path.join(HERE, CFG.get('key_file', 'ai-key.txt')), encoding='utf-8').read().strip()
TOKEN = CFG['token']
PORT = int(CFG.get('port', 8790))
ORIGINS = set(CFG.get('origins', ['https://atom1224.github.io']))
UPSTREAM = 'https://opencode.ai/inference/go/openai/v1/chat/completions'
MODEL = 'deepseek-v4.1-flash'
MAX_BODY = int(CFG.get('max_body', 1_600_000))     # 사진 포함 약 1.5MB
MAX_TOKENS = int(CFG.get('max_tokens', 1600))
PER_MIN = int(CFG.get('per_min', 20))              # 분당 호출 상한(전체)
PER_DAY = int(CFG.get('per_day', 400))             # 하루 상한(폭주 방지)
LOG = os.path.join(HERE, 'relay.log')
TTS_DIR = os.path.join(HERE, 'tts-cache')
TTS_MAX = 300
TTS_PER_MIN = int(CFG.get('tts_per_min', 40))
TTS_PER_DAY = int(CFG.get('tts_per_day', 1500))
EDGE = os.path.join(HERE, 'venv', 'Scripts', 'edge-tts.exe')
VOICES = ['vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural']
LOG_MAX = 512 * 1024

_lock = threading.Lock()
_hits = []
_day = [time.strftime('%Y-%m-%d'), 0]


def log(status, size, ms, note=''):
    line = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {status} {size}B {ms}ms {note}\n"
    with _lock:
        try:
            if os.path.exists(LOG) and os.path.getsize(LOG) > LOG_MAX:
                with open(LOG, encoding='utf-8') as f:
                    keep = f.readlines()[-500:]
                with open(LOG, 'w', encoding='utf-8') as f:
                    f.writelines(keep)
            with open(LOG, 'a', encoding='utf-8') as f:
                f.write(line)
        except OSError:
            pass


def allow_rate():
    now = time.time()
    with _lock:
        today = time.strftime('%Y-%m-%d')
        if _day[0] != today:
            _day[0], _day[1] = today, 0
        while _hits and now - _hits[0] > 60:
            _hits.pop(0)
        if len(_hits) >= PER_MIN or _day[1] >= PER_DAY:
            return False
        _hits.append(now)
        _day[1] += 1
        return True


_tts_hits = []
_tts_day = [time.strftime('%Y-%m-%d'), 0]
_tts_locks = {}


def allow_tts():
    now = time.time()
    with _lock:
        today = time.strftime('%Y-%m-%d')
        if _tts_day[0] != today:
            _tts_day[0], _tts_day[1] = today, 0
        while _tts_hits and now - _tts_hits[0] > 60:
            _tts_hits.pop(0)
        if len(_tts_hits) >= TTS_PER_MIN or _tts_day[1] >= TTS_PER_DAY:
            return False
        _tts_hits.append(now)
        _tts_day[1] += 1
        return True


def tts_edge(text, out, voice, timeout):
    if not os.path.exists(EDGE):
        return False
    try:
        if os.path.exists(out):
            os.remove(out)
        subprocess.run([EDGE, '--voice', voice, '--text', text, '--write-media', out],
                       timeout=timeout, capture_output=True, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
        return os.path.exists(out) and os.path.getsize(out) > 1500
    except (OSError, subprocess.SubprocessError):
        return False


def chunks(text, n=200):
    out, cur = [], ''
    for w in text.split():
        if len(cur) + len(w) + 1 > n and cur:
            out.append(cur)
            cur = w
        else:
            cur = (cur + ' ' + w).strip()
    if cur:
        out.append(cur)
    return out


def tts_google(text, out):
    data = b''
    for part in chunks(text):
        u = 'https://translate.google.com/translate_tts?' + urllib.parse.urlencode({'ie': 'UTF-8', 'client': 'tw-ob', 'tl': 'vi', 'q': part})
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=20) as r:
            if 'audio' not in r.headers.get('Content-Type', ''):
                return False
            data += r.read()
    if len(data) < 1500:
        return False
    with open(out, 'wb') as f:
        f.write(data)
    return True


def tts_file(text):
    """캐시에 있으면 그 파일, 없으면 만들어서. (파일 경로, 엔진) / 실패하면 (None, '')"""
    os.makedirs(TTS_DIR, exist_ok=True)
    key = hashlib.sha256(text.encode('utf-8')).hexdigest()[:32]
    path = os.path.join(TTS_DIR, key + '.mp3')
    with _lock:
        lk = _tts_locks.setdefault(key, threading.Lock())
    with lk:
        if os.path.exists(path) and os.path.getsize(path) > 1500:
            return path, 'cache'
        if not allow_tts():
            return None, 'rate'
        tmp = path + '.tmp'
        # 순서: edge 여성(HoaiMy) → 구글 번역 TTS → edge 남성(NamMinh)
        for how, fn in (('edge', lambda: tts_edge(text, tmp, VOICES[0], 8)), ('google', lambda: tts_google(text, tmp)),
                        ('edge2', lambda: tts_edge(text, tmp, VOICES[1], 12))):
            try:
                if fn():
                    os.replace(tmp, path)
                    return path, how
            except (OSError, urllib.error.URLError, ValueError):
                pass
        return None, 'fail'


def clean_body(raw):
    """받은 요청에서 허용한 것만 골라 새로 만들어요(모델 고정, 상한 적용)."""
    b = json.loads(raw)
    msgs = b.get('messages')
    if not isinstance(msgs, list) or not 1 <= len(msgs) <= 24:
        raise ValueError('messages')
    for m in msgs:
        if m.get('role') not in ('system', 'user', 'assistant'):
            raise ValueError('role')
    out = {
        'model': MODEL,
        'messages': msgs,
        'max_tokens': max(16, min(int(b.get('max_tokens') or 600), MAX_TOKENS)),
        'stream': bool(b.get('stream')),
        'thinking': {'type': 'disabled'},
    }
    if isinstance(b.get('temperature'), (int, float)):
        out['temperature'] = max(0.0, min(float(b['temperature']), 1.2))
    rf = b.get('response_format')
    if isinstance(rf, dict) and rf.get('type') in ('json_object', 'json_schema'):
        out['response_format'] = rf
    return out


class H(BaseHTTPRequestHandler):
    server_version = 'trip-ai-relay/1.0'
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):  # 기본 접근 로그(주소 등)는 쓰지 않아요
        pass

    def cors(self):
        o = self.headers.get('Origin', '')
        if o in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'content-type, x-trip-token, x-trip-session')
            self.send_header('Access-Control-Max-Age', '600')

    def reply(self, code, obj, t0=None, note=''):
        data = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)
        if t0 is not None:
            log(code, len(data), int((time.time() - t0) * 1000), note)

    def do_GET(self):
        if self.path == '/health':
            return self.reply(200, {'ok': True})
        if self.path.startswith('/tts?'):
            return self.tts()
        self.reply(404, {'error': 'not_found'})

    def tts(self):
        t0 = time.time()
        q = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
        if not hmac.compare_digest((q.get('k') or [''])[0], TOKEN):
            return self.reply(401, {'error': 'token'}, t0, 'tts')
        text = re.sub(r'\s+', ' ', (q.get('text') or [''])[0]).strip()
        if not text or len(text) > TTS_MAX:
            return self.reply(400, {'error': 'length'}, t0, 'tts')
        path, how = tts_file(text)
        if not path:
            return self.reply(429 if how == 'rate' else 502, {'error': how}, t0, 'tts')
        data = open(path, 'rb').read()
        total, start, end, code = len(data), 0, len(data) - 1, 200
        m = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', '').strip())
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = min(int(m.group(2)) if m.group(2) else total - 1, total - 1)
            else:
                start = max(0, total - int(m.group(2)))
            code = 206
        part = data[start:end + 1]
        self.send_response(code)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Accept-Ranges', 'bytes')
        if code == 206:
            self.send_header('Content-Range', f'bytes {start}-{end}/{total}')
        self.send_header('Content-Length', str(len(part)))
        self.send_header('Cache-Control', 'private, max-age=604800')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(part)
        log(code, len(part), int((time.time() - t0) * 1000), 'tts ' + how)

    def do_HEAD(self):
        if self.path.startswith('/tts?'):
            return self.tts()
        self.reply(404, {'error': 'not_found'})

    def do_OPTIONS(self):
        if self.path != '/v1/chat' or self.headers.get('Origin', '') not in ORIGINS:
            return self.reply(403, {'error': 'origin'})
        self.send_response(204)
        self.cors()
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_POST(self):
        t0 = time.time()
        # 본문을 먼저 다 읽어요(안 읽고 거절하면 남은 바이트가 다음 요청으로 읽혀 연결이 꼬여요).
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            n = -1
        if n <= 0 or n > MAX_BODY:
            self.close_connection = True
            return self.reply(413, {'error': 'too_big'}, t0, 'size')
        raw = self.rfile.read(n)
        if self.path != '/v1/chat':
            return self.reply(404, {'error': 'not_found'}, t0, 'path')
        if self.headers.get('Origin', '') not in ORIGINS:
            return self.reply(403, {'error': 'origin'}, t0, 'origin')
        if not hmac.compare_digest(self.headers.get('x-trip-token', ''), TOKEN):
            return self.reply(401, {'error': 'token'}, t0, 'token')
        try:
            body = clean_body(raw)
        except (ValueError, TypeError, json.JSONDecodeError):
            return self.reply(400, {'error': 'bad_request'}, t0, 'body')
        if not allow_rate():
            return self.reply(429, {'error': 'busy'}, t0, 'rate')
        sid = self.headers.get('x-trip-session', '')
        if not re.fullmatch(r'[A-Za-z0-9-]{8,64}', sid):
            sid = secrets.token_hex(12)
        req = urllib.request.Request(UPSTREAM, data=json.dumps(body).encode('utf-8'), method='POST', headers={
            'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json',
            'x-opencode-session': sid, 'User-Agent': 'family-trip-guide/1.0'})
        try:
            up = urllib.request.urlopen(req, timeout=90)
        except urllib.error.HTTPError as e:
            code = 429 if e.code == 429 else 502
            return self.reply(code, {'error': 'upstream', 'status': e.code}, t0, f'up{e.code}')
        except Exception:
            return self.reply(502, {'error': 'upstream'}, t0, 'upfail')
        size = 0
        try:
            self.send_response(200)
            self.cors()
            self.send_header('Content-Type', up.headers.get('Content-Type', 'application/json'))
            self.send_header('Cache-Control', 'no-store')
            if body['stream']:
                # 받은 조각을 그대로 흘려보내요(chunked)
                self.send_header('Transfer-Encoding', 'chunked')
                self.send_header('X-Accel-Buffering', 'no')
                self.end_headers()
                while True:
                    chunk = up.read1(4096) if hasattr(up, 'read1') else up.read(4096)
                    if not chunk:
                        break
                    size += len(chunk)
                    self.wfile.write(b'%x\r\n%s\r\n' % (len(chunk), chunk))
                    self.wfile.flush()
                self.wfile.write(b'0\r\n\r\n')
            else:
                data = up.read()
                size = len(data)
                self.send_header('Content-Length', str(size))
                self.end_headers()
                self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            up.close()
            log(200, size, int((time.time() - t0) * 1000), 'stream' if body['stream'] else 'json')


if __name__ == '__main__':
    class Srv(ThreadingHTTPServer):
        daemon_threads = True
        def handle_error(self, request, client_address):  # 폰이 연결을 끊은 것은 남기지 않아요(내용도 없음)
            import sys as _s
            if isinstance(_s.exc_info()[1], (ConnectionError, TimeoutError)): return
            super().handle_error(request, client_address)
    srv = Srv(('127.0.0.1', PORT), H)
    srv.daemon_threads = True
    print(f'trip-ai-relay on 127.0.0.1:{PORT}', flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)
