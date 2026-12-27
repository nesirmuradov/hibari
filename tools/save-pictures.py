# Saves pictures from the game page: POST a PNG data URL to http://127.0.0.1:5331/<name>.png and it lands in the folder given. Run: python3 tools/save-pictures.py <folder>
# A second number picks another port, so two can run at once: python3 tools/save-pictures.py <folder> 5332
import base64, http.server, os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

class Handler(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        name = os.path.basename(self.path.strip('/')) or 'shot.png'
        body = self.rfile.read(int(self.headers['Content-Length'])).decode()
        data = base64.b64decode(body.split(',', 1)[1])
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(b'ok')

    def log_message(self, *args):
        pass

http.server.HTTPServer(('127.0.0.1', int(sys.argv[2]) if len(sys.argv) > 2 else 5331), Handler).serve_forever()
