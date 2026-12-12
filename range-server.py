import http.server
import socketserver
import os
import urllib.parse
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765

os.chdir(ROOT)


class RangeRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.endswith((".mp4", ".webm", ".mp3")):
            self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(parsed.path)
        local_path = os.path.join(ROOT, path.lstrip("/"))
        if not os.path.isfile(local_path):
            return super().do_GET()

        range_header = self.headers.get("Range", "")
        if not range_header.startswith("bytes="):
            return super().do_GET()

        try:
            start_text, end_text = range_header[6:].split("-", 1)
            file_size = os.path.getsize(local_path)
            start = int(start_text) if start_text else 0
            end = int(end_text) if end_text else file_size - 1
            end = min(end, file_size - 1)
            if start > end:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{file_size}")
                self.end_headers()
                return
        except ValueError:
            return super().do_GET()

        length = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(local_path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
        self.end_headers()

        with open(local_path, "rb") as file:
            file.seek(start)
            remaining = length
            while remaining:
                chunk = file.read(min(65536, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), RangeRequestHandler) as server:
        print(f"Serving {ROOT} on http://127.0.0.1:{PORT}")
        server.serve_forever()
