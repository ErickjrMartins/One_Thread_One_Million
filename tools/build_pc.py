"""Package the HTML5 game as a self-contained offline Windows/browser ZIP."""
import argparse
import base64
import json
import mimetypes
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
VERSION = "0.18.5"
MIME_TYPES = {".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".webp": "image/webp"}


def build_html():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assets = {}
    for path in sorted((ROOT / "assets").rglob("*")):
        mime = MIME_TYPES.get(path.suffix) or mimetypes.guess_type(path.name)[0]
        if not path.is_file() or not mime or mime.split("/")[0] not in {"image", "audio"}:
            continue
        data = base64.b64encode(path.read_bytes()).decode("ascii")
        assets[path.relative_to(ROOT).as_posix()] = f"data:{mime};base64,{data}"

    # The old background remains available in the source archives.
    for background in ("assets/v04/background.webp", "assets/v013/background-open.webp"):
        assets.pop(background, None)

    def hydrate_images(match):
        return f'{match[1]}data-game-asset="{match[2]}"'

    html = re.sub(r'(<img\b[^>]*?)src="(assets/[^"]+)"', hydrate_images, html)
    html = re.sub(
        r'<link rel="stylesheet" href="([^"]+)">',
        lambda m: "<style>\n" + (ROOT / m[1]).read_text(encoding="utf-8") + "\n</style>",
        html,
    )

    asset_script = (
        "<script>\nwindow.GAME_ASSETS=" + json.dumps(assets, separators=(",", ":")) + ";\n"
        "document.querySelectorAll('[data-game-asset]').forEach(image => {\n"
        "  image.src = window.GAME_ASSETS[image.dataset.gameAsset];\n"
        "});\n</script>\n"
    )
    html = html.replace('<script src="language-data.js">', asset_script + '<script src="language-data.js">', 1)

    def inline_script(match):
        script = (ROOT / match[1]).read_text(encoding="utf-8")
        return "<script>\n" + re.sub(r"</script", r"<\\/script", script, flags=re.IGNORECASE) + "\n</script>"

    return re.sub(r'<script src="([^"]+)"></script>', inline_script, html)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="Path to the output ZIP")
    args = parser.parse_args()
    args.destination.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.destination, "w", compression=ZIP_DEFLATED, compresslevel=4) as archive:
        archive.writestr("JOGAR.html", build_html())
        archive.write(ROOT / "INICIAR_JOGO.bat", "INICIAR_JOGO.bat")
        archive.writestr(
            "LEIA-ME_PC.txt",
            f"FASHION FACTORY v{VERSION} — PC OFFLINE\r\n\r\n"
            "Extraia todos os arquivos. Abra JOGAR.html em um navegador recente ou use INICIAR_JOGO.bat no Windows.\r\n"
            "Para continuar um save local, faça uma cópia do HTML anterior e mantenha o mesmo caminho e navegador.\r\n"
            "WASD ou setas para andar, roda do mouse para ajustar o zoom e R para devolver tecidos.\r\n",
        )


if __name__ == "__main__":
    main()
