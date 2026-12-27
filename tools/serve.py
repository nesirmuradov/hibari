#!/usr/bin/env python3
"""Serves the games folder on this computer, the way `python3 -m http.server` does, and takes the notes players leave with N (prompt 53).

  python3 games/delivery-artist/tools/serve.py 5310 games

It's what the preview server "games" runs (.claude/launch.json). Everything is served as before. Two more addresses, for a game that
has a tools/feedback.py:
  POST <game>/feedback/submit   a note from the game, as JSON: kept by tools/feedback.py, which gives it its number
  GET  <game>/feedback/list     the last few notes and how they stand, for the game to show
Only pages on this computer may send a note: a web page somewhere else can't post one here.
A game opened straight from its file (a file:// address) can't post beside itself, so it's given a pass: this writes feedback/desk.js in the
game's folder, with this server's address and a secret word. Only a page that can read the game's own folder can know the word.
"""
import functools, http.server, importlib.util, json, os, re, secrets, sys
from urllib.parse import parse_qs, urlparse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5310
ROOT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else '.')
BIGGEST = 4 * 1024 * 1024
LOCAL = re.compile(r'^(localhost|127\.0\.0\.1|\[::1\]|[a-z0-9-]+\.localhost)(:\d+)?$')


def store_of(game):
    """The game's own feedback.py, if it has one."""
    if not re.fullmatch(r'[a-z0-9-]+', game):
        return None
    path = os.path.join(ROOT, game, 'tools', 'feedback.py')
    if not os.path.isfile(path):
        return None
    spec = importlib.util.spec_from_file_location('feedback_' + game.replace('-', '_'), path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


PASS = {}   # each game's secret word


def desk_for(game):
    """Writes the game's pass, feedback/desk.js, keeping the word it had if there was one."""
    store = store_of(game)
    if not store:
        return
    path = os.path.join(store.BOX, 'desk.js')
    word = None
    try:
        word = re.search(r"word: '([\w-]{16,})'", open(path, encoding='utf-8').read()).group(1)
    except (OSError, AttributeError):
        pass
    word = word or secrets.token_urlsafe(18)
    os.makedirs(store.BOX, exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(f"// Written by tools/serve.py. It lets the game, opened straight from its file, send notes to this computer's desk.\nwindow.DA_DESK = {{ at: 'http://127.0.0.1:{PORT}/{game}/feedback/', word: '{word}' }};\n")
    PASS[game] = word


class Handler(http.server.SimpleHTTPRequestHandler):
    passed = False

    def reply(self, code, what):
        body = json.dumps(what).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        if self.passed:
            self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def ours(self):
        """Whether the page asking is on this computer: served from here, or the game opened as a file and holding its pass."""
        origin = self.headers.get('Origin')
        if not LOCAL.match(self.headers.get('Host', '')):
            return False
        if not origin or LOCAL.match(urlparse(origin).netloc):
            self.passed = bool(origin)   # a page on this computer may read the answer, whichever of its addresses it's on
            return True
        url = urlparse(self.path)
        m = re.match(r'/([a-z0-9-]+)/feedback/', url.path)
        word = (parse_qs(url.query).get('word') or [''])[0]
        self.passed = bool(m and word and secrets.compare_digest(word, PASS.get(m.group(1), '')))
        return self.passed

    def feedback(self, tail):
        m = re.fullmatch(r'/([a-z0-9-]+)/feedback/' + tail, urlparse(self.path).path)
        return store_of(m.group(1)) if m else None

    def do_POST(self):
        store = self.feedback('submit')
        size = int(self.headers.get('Content-Length') or 0)
        if not store:
            # a note sent from somewhere that has no desk, like a copy of the game in another folder: written down here, so it can be traced
            try:
                with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'feedback', 'log.txt'), 'a', encoding='utf-8') as f:
                    f.write(f"no desk at {self.path}  from {self.headers.get('Origin') or self.headers.get('Host')}  {size} bytes\n")
            except OSError:
                pass
            return self.send_error(404)

        # every note that arrives is written down, taken or not, so a note that goes missing can be traced
        def done(code, what, said):
            try:
                os.makedirs(store.BOX, exist_ok=True)
                with open(os.path.join(store.BOX, 'log.txt'), 'a', encoding='utf-8') as f:
                    f.write(f"{store.now()}  {said}  from {self.headers.get('Origin') or self.headers.get('Host')}  {size} bytes\n")
            except OSError:
                pass
            self.reply(code, what)
        if not self.ours():
            return done(403, {'error': 'only from this computer'}, 'refused: not from this computer')
        if size <= 0 or size > BIGGEST:
            return done(413, {'error': 'too big'}, 'refused: too big')
        try:
            body = json.loads(self.rfile.read(size).decode('utf-8'))
            note = store.add(body)
        except Exception as err:   # a bad note mustn't stop the server
            return done(400, {'error': str(err)[:200]}, f'failed: {str(err)[:120]}')
        done(200, {'id': note['id'], 'listening': store.listening()}, f"kept as {note['id']}" + (' (a test)' if note.get('test') else ''))

    # a part of a file, when the browser asks for one: the recorded music (prompt 61) jumps to the same spot in another version of a tune,
    # and a browser can only do that in a file it can ask for from the middle
    def part(self):
        want = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', ''))
        path = self.translate_path(self.path)
        if not want or not os.path.isfile(path):
            return False
        size = os.path.getsize(path)
        a, b = want.groups()
        start, end = (int(a), int(b) if b else size - 1) if a else (max(0, size - int(b or 0)), size - 1)
        end = min(end, size - 1)
        if start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.end_headers()
            return True
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Accept-Ranges', 'bytes')
        self.end_headers()
        with open(path, 'rb') as f:
            f.seek(start)
            self.wfile.write(f.read(end - start + 1))
        return True

    def do_GET(self):
        store = self.feedback('list')
        if not store:
            if self.headers.get('Range') and self.part():
                return
            return super().do_GET()
        if not self.ours():
            return self.reply(403, {'error': 'only from this computer'})
        notes = [n for n in store.every() if not n.get('test')][-6:]
        self.reply(200, {'notes': [{'id': n['id'], 'status': n['status'], 'summary': n.get('summary', ''), 'version': n.get('version', ''), 'choices': n['choices'], 'note': n['note'][:80], 'created': n['created']} for n in reversed(notes)]})

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    for name in sorted(os.listdir(ROOT)):
        desk_for(name)
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler) as httpd:
        print(f'Serving {ROOT} on http://127.0.0.1:{PORT}', flush=True)
        httpd.serve_forever()
