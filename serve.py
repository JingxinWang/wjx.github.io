"""Local preview server for the website, with saving for the homepage editor.

Run in this folder:   python serve.py
Then open:            http://localhost:8765/            (the site)
                      http://localhost:8765/index.html?edit   (editor: sizes / delete / restore)

Pressing 「保存」 in the editor writes js/cloud-settings.js. Upload that file with the rest of
the site and everyone sees the same cloud. (GitHub Pages can't save; edit locally, then upload.)
Only listens on this computer (127.0.0.1)."""
import http.server, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "js", "cloud-settings.js")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
PATH_RE = re.compile(r"^assets/[\w\-./]+\.(webp|jpg|jpeg|png|gif|mp4)$", re.I)


def render(sizes, hidden):
    lines = [
        "/* 主页图片云的设置（由编辑模式 index.html?edit 的「保存」按钮自动生成，也可以手动修改）",
        "   sizes:  每张图的大小，2 = 大、3 = 最大、0.5 = 小",
        "   hidden: 不在云里显示的图片（项目页里还在） */",
        "window.CLOUD_SETTINGS = {",
        "  sizes: {",
        *[f"    {json.dumps(k)}: {v}," for k, v in sorted(sizes.items())],
        "  },",
        "  hidden: [",
        *[f"    {json.dumps(k)}," for k in sorted(hidden)],
        "  ]",
        "};",
        "",
    ]
    return "\n".join(lines)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always show the latest files while editing
        super().end_headers()

    def do_POST(self):
        if self.path != "/__save-cloud-settings":
            return self.send_error(404)
        try:
            data = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length", 0)), 2_000_000)))
            sizes = {k: float(v) for k, v in data.get("sizes", {}).items()
                     if isinstance(k, str) and PATH_RE.match(k) and 0.2 <= float(v) <= 5 and float(v) != 1}
            sizes = {k: (int(v) if v.is_integer() else v) for k, v in sizes.items()}
            hidden = sorted({k for k in data.get("hidden", []) if isinstance(k, str) and PATH_RE.match(k)})
            sizes = {k: v for k, v in sizes.items() if k not in hidden}
            with open(OUT, "w", encoding="utf-8") as f:
                f.write(render(sizes, hidden))
            body = json.dumps({"ok": True, "sizes": len(sizes), "hidden": len(hidden)}).encode()
            self.send_response(200)
        except Exception as e:  # bad input -> tell the editor, keep the old file
            body = json.dumps({"ok": False, "error": str(e)}).encode()
            self.send_response(400)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print(f"Website:  http://localhost:{PORT}/\nEditor:   http://localhost:{PORT}/index.html?edit\n(Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
