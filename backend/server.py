"""Optional local web server for the Teleportation Lab (standard library only).

The lab no longer needs a server: every calculation runs in the browser
(frontend/engine.js), so you can simply open frontend/index.html or use the
online version. This script is kept for people who prefer `python run.py`.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import webbrowser

ASSETS = Path(__file__).resolve().parents[1] / 'frontend'
FILES = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/index.html': ('index.html', 'text/html; charset=utf-8'),
    '/app.js': ('app.js', 'text/javascript; charset=utf-8'),
    '/views.js': ('views.js', 'text/javascript; charset=utf-8'),
    '/engine.js': ('engine.js', 'text/javascript; charset=utf-8'),
    '/styles.css': ('styles.css', 'text/css; charset=utf-8'),
}


class Handler(BaseHTTPRequestHandler):
    def local(self):
        port = self.server.server_port
        return self.headers.get('Host') in (f'127.0.0.1:{port}', f'localhost:{port}')

    def do_GET(self):
        if not self.local():
            return self.send_error(403)
        path = urlsplit(self.path).path
        if path not in FILES:
            return self.send_error(404)
        name, mime = FILES[path]
        body = (ASSETS / name).read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def start(browser=True, port=0):
    with ThreadingHTTPServer(('127.0.0.1', port), Handler) as server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(f'Teleportation Lab is running at {url}\n'
              'Tip: you can also just open frontend/index.html directly.\n'
              'Press Ctrl+C to stop.', flush=True)
        if browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
