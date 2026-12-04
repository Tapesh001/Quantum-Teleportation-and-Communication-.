"""Optional local web server for the Teleportation Lab (standard library only).

The lab no longer needs a server: every calculation runs in the browser
(frontend/engine.js), so you can simply open frontend/index.html or use the
online version. This script is kept for people who prefer `python run.py`.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import re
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
MEDIA = {'.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.jpg': 'image/jpeg'}


class Handler(BaseHTTPRequestHandler):
    def local(self):
        port = self.server.server_port
        return self.headers.get('Host') in (f'127.0.0.1:{port}', f'localhost:{port}')

    def do_GET(self):
        if not self.local():
            return self.send_error(403)
        path = urlsplit(self.path).path
        if path.startswith('/media/') and '/' not in path[7:] and Path(path).suffix in MEDIA:
            target, mime = ASSETS / 'media' / path[7:], MEDIA[Path(path).suffix]
            if not target.is_file():
                return self.send_error(404)
            return self.send_file(target.read_bytes(), mime)
        if path not in FILES:
            return self.send_error(404)
        name, mime = FILES[path]
        self.send_file((ASSETS / name).read_bytes(), mime)

    def send_file(self, body, mime):
        # Byte ranges let the browser seek within the video tour.
        start, end = 0, len(body) - 1
        m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = int(m.group(2)) if m.group(2) else end
            else:
                start = max(0, len(body) - int(m.group(2)))
            end = min(end, len(body) - 1)
            if start > end:
                self.send_response(416); self.send_header('Content-Range', f'bytes */{len(body)}'); self.end_headers(); return
            self.send_response(206); self.send_header('Content-Range', f'bytes {start}-{end}/{len(body)}')
        else:
            self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try:
            self.wfile.write(body[start:end + 1])
        except (ConnectionResetError, BrokenPipeError):
            pass  # the browser cancelled the download, e.g. when skipping ahead in the video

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
