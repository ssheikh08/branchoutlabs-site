"""Export an offline, private review copy without touching docs/."""
import argparse
import base64
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent


def relative_link(match, page, site):
    attr, raw = match.groups()
    url = urlsplit(raw)
    path = site / url.path.lstrip("/")
    if url.path.endswith("/"):
        path /= "index.html"
    return attr + os.path.relpath(path, page.parent) + raw[len(url.path):]


def export(site, output):
    for src in site.rglob("*"):
        if not src.is_file() or src.name in ("CNAME", ".nojekyll"):
            continue
        dest = output / src.relative_to(site)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix == ".html":
            text = re.sub(r'((?:href|src)=")(/[^"]*)',
                          lambda m: relative_link(m, src, site), src.read_text())
            text = re.sub(r'(<a\b[^>]*?)href="(?:https?://|mailto:)[^"]*"',
                          r'\1href="#main" data-preview-link', text)
            text = re.sub(r'<link rel="preload"[^>]*>', '', text)
            text = text.replace('<form class="form"', '<form data-preview class="form"')
            text = text.replace('</head>', '<meta name="robots" content="noindex">\n</head>')
            text = text.replace('<title>', '<title>Preview · ')
            text = text.replace('</body>', """<dialog id="preview-notice" aria-label="Private preview"
 style="border:0;border-radius:22px;padding:24px;width:min(440px,92vw);color:#193f3c">
<p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 20px"></p>
<button type="button" class="btn btn-primary">Close</button>
</dialog>
<script>
(function () {
const notice = document.getElementById("preview-notice");
function showNotice(text) {
  notice.querySelector("p").textContent = text;
  notice.showModal();
}
notice.querySelector("button").onclick = () => notice.close();
document.addEventListener("preview-draft", e => showNotice("Preview only. Your message stays here." + String.fromCharCode(10,10) + e.detail));
document.addEventListener("click", function (e) {
  if (!e.target.closest("[data-preview-link]")) return;
  e.preventDefault();
  showNotice("External links are disabled in this private preview.");
});
if (parent !== window) parent.postMessage({page: "PAGE_PATH" + location.hash}, "*");
})();
</script></body>""".replace("PAGE_PATH", src.relative_to(site).as_posix()))
            dest.write_text(text)
        elif src.suffix == ".css":
            def embed(match):
                font = (site / match[1]).read_bytes()
                return "url(data:font/woff2;base64," + base64.b64encode(font).decode() + ")"
            dest.write_text(re.sub(r'url\(/(static/fonts/[^)]+)\)', embed, src.read_text()))
        else:
            shutil.copyfile(src, dest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="A new folder outside the website checkout")
    parser.add_argument("--lesson-media", type=Path, required=True)
    parser.add_argument("--balloon-voice", type=Path, required=True)
    args = parser.parse_args()
    output = args.output.resolve()
    if output.is_relative_to(ROOT) or output.exists():
        parser.error("Choose a new folder outside the checkout.")
    with tempfile.TemporaryDirectory() as temp:
        work = Path(temp)
        shutil.copytree(ROOT / "src", work / "src")
        shutil.copyfile(ROOT / "build.py", work / "build.py")
        subprocess.run([sys.executable, work / "build.py", "--lesson-media", args.lesson_media,
                        "--balloon-voice", args.balloon_voice], check=True)
        output.mkdir(mode=0o700, parents=True)
        export(work / "docs", output)


if __name__ == "__main__":
    main()
