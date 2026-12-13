"""Stage only public runtime files for browser tests or a future WebView."""
from pathlib import Path
from shutil import copy2, copytree
import argparse
import re

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("destination", type=Path)
dest = parser.parse_args().destination.resolve()
dest.mkdir(parents=True, exist_ok=True)
if any(dest.iterdir()):
    parser.error("Choose an empty staging directory")
html = (root / "index.html").read_text(encoding="utf8")
for name in ["index.html", *re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css))"', html)]:
    copy2(root / name, dest / name)
copytree(root / "assets", dest / "assets")
