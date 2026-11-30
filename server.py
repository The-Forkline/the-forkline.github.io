import os
import sys
import time
import threading
import http.server
import socketserver
import urllib.request
import urllib.error

# -----------------------------------------------------------------------------
# 1. Gitea Transparent Framing Proxy (Port 3002 -> Port 3001)
# Strips X-Frame-Options & CSP so Gitea renders seamlessly inside iframe
# -----------------------------------------------------------------------------
class GiteaProxyHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass  # Suppress proxy request logging

    def do_GET(self):
        self.proxy_request('GET')
    def do_POST(self):
        self.proxy_request('POST')
    def do_PUT(self):
        self.proxy_request('PUT')
    def do_DELETE(self):
        self.proxy_request('DELETE')
    def do_HEAD(self):
        self.proxy_request('HEAD')

    def proxy_request(self, method):
        target_url = f"http://127.0.0.1:3001{self.path}"
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length) if content_length > 0 else None

        req_headers = {}
        for k, v in self.headers.items():
            if k.lower() not in ['host']:
                req_headers[k] = v
        req_headers['Host'] = 'localhost:3001'

        try:
            req = urllib.request.Request(target_url, data=body, headers=req_headers, method=method)
            with urllib.request.urlopen(req, timeout=5) as resp:
                self.send_response(resp.status)
                for k, v in resp.headers.items():
                    if k.lower() not in ['x-frame-options', 'content-security-policy', 'transfer-encoding', 'content-length']:
                        self.send_header(k, v)
                data = resp.read()
                self.send_header('Content-Length', str(len(data)))
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            self.send_response(e.code)
            for k, v in e.headers.items():
                if k.lower() not in ['x-frame-options', 'content-security-policy', 'transfer-encoding', 'content-length']:
                    self.send_header(k, v)
            err_data = e.read()
            self.send_header('Content-Length', str(len(err_data)))
            self.end_headers()
            self.wfile.write(err_data)
        except Exception:
            self.send_response(502)
            self.end_headers()

def run_gitea_proxy():
    try:
        with socketserver.ThreadingTCPServer(('0.0.0.0', 3002), GiteaProxyHandler) as httpd:
            print("[PROXY] Gitea Framing Proxy active on http://localhost:3002")
            httpd.serve_forever()
    except Exception as e:
        print("[PROXY] Gitea proxy error:", e)

# -----------------------------------------------------------------------------
# 2. Continuous Telemetry Heartbeat Generator
# Keeps Prometheus metrics alive so Grafana telemetry never goes idle / "No Data"
# -----------------------------------------------------------------------------
def run_telemetry_heartbeat():
    time.sleep(2)
    endpoints = [
        "http://127.0.0.1:80/health",
        "http://127.0.0.1:80/version",
        "http://127.0.0.1:8001/health",
        "http://127.0.0.1:8002/health",
    ]
    while True:
        for ep in endpoints:
            try:
                urllib.request.urlopen(ep, timeout=1.5)
            except Exception:
                pass
        time.sleep(2.5)

# -----------------------------------------------------------------------------
# 3. Main Master Gateway Runner
# -----------------------------------------------------------------------------
def run_gateway():
    from gateway import app
    from werkzeug.serving import run_simple
    print("[GATEWAY] Unified Master Application starting on http://localhost:8000")
    run_simple('0.0.0.0', 8000, app, threaded=True, use_reloader=False)

if __name__ == '__main__':
    # Start proxy in background thread
    t_proxy = threading.Thread(target=run_gitea_proxy, daemon=True)
    t_proxy.start()

    # Start telemetry heartbeat in background thread
    t_heartbeat = threading.Thread(target=run_telemetry_heartbeat, daemon=True)
    t_heartbeat.start()

    # Run Gateway (threaded=True avoids request self-deadlocks)
    run_gateway()
