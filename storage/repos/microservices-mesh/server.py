from http.server import HTTPServer, BaseHTTPRequestHandler
import json

class MeshHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({
            "service": "microservices-api-mesh",
            "status": "healthy",
            "cluster": "blue",
            "version": "1.4.0"
        }).encode())

if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 8082), MeshHandler)
    print("Microservices API Mesh listening on :8082")
    server.serve_forever()
