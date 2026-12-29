# Static server with clean URLs (/pricing serves pricing.html), as GitHub Pages does.
# usage: python3 -I _tools/tips/serve.py <port> <built site dir>
import http.server, os, sys, functools
port, root = int(sys.argv[1]), sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_head(self):
        p = self.path.split('?')[0].split('#')[0]
        f = os.path.join(root, p.lstrip('/'))
        if p != '/' and (not os.path.exists(f) or (os.path.isdir(f) and not os.path.exists(os.path.join(f, 'index.html')))) and os.path.exists(f.rstrip('/') + '.html'): self.path = p.rstrip('/') + '.html'
        return super().send_head()
http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=root)).serve_forever()
