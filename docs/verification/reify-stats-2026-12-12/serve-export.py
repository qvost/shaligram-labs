import http.server
import os
from pathlib import Path


class ExportHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        target = super().translate_path(path)
        return target + ".html" if Path(target + ".html").is_file() else target


root = Path(__file__).resolve().parents[3] / "out"
handler = lambda *args, **kwargs: ExportHandler(*args, directory=str(root), **kwargs)
http.server.ThreadingHTTPServer(
    ("127.0.0.1", int(os.environ["PORT"])), handler
).serve_forever()
