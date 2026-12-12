"""Local export verification. Redirects simulate vercel.json, not a deployment."""
import http.server
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

project = Path(__file__).resolve().parents[3]
redirects = {row["source"]: row["destination"] for row in json.loads((project / "vercel.json").read_text())["redirects"]}


class ExportHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path in redirects:
            self.send_response(308)
            self.send_header("Location", redirects[path])
            self.end_headers()
            return
        super().do_GET()

    def translate_path(self, path):
        target = super().translate_path(path)
        return target + ".html" if Path(target + ".html").is_file() else target


handler = lambda *args, **kwargs: ExportHandler(*args, directory=str(project / "out"), **kwargs)
http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ["PORT"])), handler).serve_forever()
