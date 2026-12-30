"""Package the existing classic scripts for Basic Launch. No SDK, cash store or ads."""
import base64
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PORTAL = ROOT / 'platforms/crazygames'
OUT = ROOT / 'dist/crazygames'
ARCHIVE = OUT.parent / 'One_Thread_One_Million_CrazyGames_Basic.zip'
SKIP = {'v04/background.webp', 'v013/background-open.webp', 'v013/ad-video-3d.webp',
        'ui/ad-video.svg', 'ui/speed-boot.svg', 'audio/puff.mp3'}
# Sprite sampling calls getImageData. Embed these textures so file:// is origin-clean too.
EMBED = {'v04/woman-atlas.webp', 'carry/carrying.webp', 'carry/side-walk.webp'}
CONVERT = shutil.which('magick') or shutil.which('convert')


def transcode(source):
    target = source.with_suffix('.webp')
    temp = target.with_suffix('.encoded.webp')
    subprocess.run([CONVERT, source, '-strip', '-quality', '88', temp], check=True)
    if source == target and temp.stat().st_size >= source.stat().st_size:
        temp.unlink()
    else:
        temp.replace(target)
        if source != target:
            source.unlink()


def stage(folder):
    subprocess.run([sys.executable, ROOT/'tools/build_web.py', folder], check=True)
    page = folder/'index.html'
    html = page.read_text(encoding='utf8')
    # Remove controls and content from the document, not just from the visual layout.
    for pattern in (r'<button id="buyMoney"[^>]*>.*?</button>', r'^<div id="coinScreen".*$',
                    r'^<div id="adScreen".*$'):
        html, removed = re.subn(pattern, '', html, flags=re.M)
        if removed != 1:
            raise ValueError('Review page structure: ' + pattern)
    html = re.sub(r'<title>.*?</title>', '<title>One Thread, One Million</title>', html)
    html = html.replace('</head>', '<link rel="stylesheet" href="portal.css"></head>')
    html = html.replace('src="ads.js"', 'src="portal-bonuses.js"')
    (folder/'ads.js').unlink()
    for src, dst in [('adapter.js','platform.js'), ('portal.css','portal.css'),
                     ('no-ads.js','portal-bonuses.js')]:
        shutil.copyfile(PORTAL/src,folder/dst)
    images = []
    assets = folder/'assets'
    for asset in list(assets.rglob('*')):
        if not asset.is_file():
            continue
        if asset.suffix in {'.txt','.json'} or asset.relative_to(assets).as_posix() in SKIP:
            asset.unlink()
        elif asset.suffix in {'.webp','.png'}:
            images.append(asset)
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(transcode, images))
    # Keep every gameplay ID, but share identical textures for empty stock racks.
    manifest = folder/'assets-manifest.js'
    text = manifest.read_text(encoding='utf8')
    shared = {}
    for file in sorted((assets/'v04').glob('roll_*_0.webp')):
        name = file.relative_to(folder).as_posix()
        if name not in text:
            continue
        original = shared.setdefault(file.read_bytes(), name)
        if original != name:
            text = text.replace(name, original)
            file.unlink()
    manifest.write_text(text, encoding='utf8')
    embedded = {}
    for file in sorted(assets.rglob('*.webp')):
        path = file.relative_to(assets).as_posix()
        if path in EMBED or (path.startswith('characters/') and file.name not in ('F1.webp','BF5.webp')):
            embedded['assets/'+path] = 'data:image/webp;base64,' + base64.b64encode(file.read_bytes()).decode()
            file.unlink()
    # F1 is used both by the selection menu and by the renderer.
    front = assets/'characters/F1.webp'
    embedded['assets/characters/F1.webp'] = 'data:image/webp;base64,' + base64.b64encode(front.read_bytes()).decode()
    html = html.replace('src="assets/characters/F1.webp"', 'id="firstAvatar"')
    front.unlink()
    (folder/'sprite-data.js').write_text('window.GAME_ASSETS='+json.dumps(embedded,separators=(',',':'))+
        ';document.getElementById("firstAvatar").src=GAME_ASSETS["assets/characters/F1.webp"];', encoding='utf8')
    html=html.replace('<script src="platform.js">','<script src="sprite-data.js"></script>\n<script src="platform.js">')
    page.write_text(html, encoding='utf8')
    for name in ['assets-manifest.js','goals-ui.js','team-ui.js']:
        file = folder/name
        file.write_text(file.read_text(encoding='utf8').replace("'.png'", "'.webp'"),encoding='utf8')
    for name in re.findall(r'(?:src|href)="([^"]+)"', html):
        if name != 'data:,' and (name.startswith(('/', 'http:', 'https:')) or not (folder/name).is_file()):
            raise ValueError('Missing or external reference: '+name)
    files=sorted(f for f in folder.rglob('*') if f.is_file())
    size=sum(f.stat().st_size for f in files)
    if len(files)>1500 or size>20_000_000:
        raise ValueError(f'Exceeded mobile budget: {size} bytes, {len(files)} files')
    print(f'{len(files)} files, {size} bytes uncompressed')
    with ZipFile(folder.parent/ARCHIVE.name, 'w', ZIP_DEFLATED, compresslevel=9) as z:
        for file in files:
            z.write(file,file.relative_to(folder).as_posix())
    print('ZIP:', (folder.parent/ARCHIVE.name).stat().st_size, 'bytes')


if __name__ == '__main__':
    if not CONVERT:
        sys.exit('Install ImageMagick with WebP support.')
    OUT.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT.parent) as temp:
        tmp=Path(temp)
        stage(tmp/'game')
        if OUT.is_symlink():
            sys.exit('Refusing symlink output')
        if OUT.exists():
            OUT.rename(tmp/'previous')
        (tmp/'game').rename(OUT)
        (tmp/ARCHIVE.name).replace(ARCHIVE)
