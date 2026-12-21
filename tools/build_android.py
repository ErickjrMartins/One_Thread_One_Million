"""Build with the Android Studio project and verify packaged game assets."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile
import sys

ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT / 'android'
OUTPUT = PROJECT / 'app/build/outputs'


def verify(path, debug=False):
    prefix = ('base/' if path.suffix == '.aab' else '') + 'assets/web/'
    with tempfile.TemporaryDirectory() as temp, zipfile.ZipFile(path) as package:
        subprocess.run([sys.executable, str(ROOT / 'tools/build_web.py'), temp], check=True)
        expected = {prefix + f.relative_to(temp).as_posix(): f for f in Path(temp).rglob('*') if f.is_file()}
        if debug:
            expected[prefix + 'shop-lab.js'] = PROJECT / 'app/src/debug/assets/web/shop-lab.js'
        packaged = {f for f in package.namelist() if f.startswith(prefix) and not f.endswith('/')}
        if packaged != set(expected):
            raise ValueError('Unexpected or missing game files: ' + str(packaged ^ set(expected)))
        for name, source in expected.items():
            if package.read(name) != source.read_bytes():
                raise ValueError('Game file differs: ' + name)
        if any(name.endswith('.so') for name in package.namelist()):
            raise ValueError('Native libraries added. Review ABI and 16 KB alignment before release.')
        print(f'{path.name}: {len(expected)} web files checked, no native libraries')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('dest', type=Path)
    parser.add_argument('--verify', action='store_true', help='Inspect an existing build only')
    parser.add_argument('--test', action='store_true', help='Installable, isolated .preview APK')
    args = parser.parse_args()
    path = args.dest.resolve()
    bundle = path.suffix == '.aab'
    if path.suffix not in ('.apk', '.aab') or (bundle and args.test):
        parser.error('Use .apk for test and .apk or .aab for release')
    if args.verify:
        verify(path, args.test)
        return
    if path.exists():
        parser.error('Destination already exists')
    wrapper = PROJECT / ('gradlew.bat' if os.name == 'nt' else 'gradlew')
    task, source = ('bundleRelease', 'bundle/release/app-release.aab') if bundle else (
        ('assembleDebug', 'apk/debug/app-debug.apk') if args.test else
        ('assembleRelease', 'apk/release/app-release-unsigned.apk'))
    subprocess.run([str(wrapper), '-PgoogleSandbox=false', ':app:' + task], cwd=PROJECT, check=True)
    verify(OUTPUT / source, args.test)
    path.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(OUTPUT / source, path)


if __name__ == '__main__':
    main()
