"""Build an aligned unsigned Android APK. Signing keys stay outside the project."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "android"


def run(*args):
    subprocess.run([str(x) for x in args], check=True)


def build(dest, test):
    sdk = Path(os.environ.get("ANDROID_HOME", "."))
    jar = Path(os.environ.get("ANDROID_JAR", sdk / "platforms/android-36/android.jar")).resolve()
    tools = Path(os.environ.get("ANDROID_BUILD_TOOLS", sdk / "build-tools/35.0.0")).resolve()
    if not jar.is_file() or not (tools / "aapt").is_file():
        sys.exit("Install Android SDK platform 36 and Build Tools 35.0.0 or set ANDROID_JAR and ANDROID_BUILD_TOOLS")
    if dest.exists():
        sys.exit("Destination already exists")
    dest.parent.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        web = work / "assets/web"
        run(sys.executable, ROOT / "tools/build_web.py", web)
        manifest = (SOURCE / "AndroidManifest.xml").read_text()
        if test:
            manifest = manifest.replace('package="com.onethreadonemillion.game"',
                                        'package="com.onethreadonemillion.game.preview"')
            manifest = manifest.replace('label="Fashion Factory"', 'label="Fashion Factory Teste"')
        (work / "AndroidManifest.xml").write_text(manifest)
        classes = work / "classes"
        compiler = ["java", "-jar", os.environ["ECJ_JAR"]] if os.getenv("ECJ_JAR") else ["javac"]
        run(*compiler, "-source", "8", "-target", "8", "-proc:none", "-encoding", "UTF-8",
            "-classpath", jar, "-d", classes, SOURCE / "MainActivity.java")
        run(tools / "d8", "--release", "--min-api", "26", "--lib", jar, "--output", work,
            *sorted(classes.rglob("*.class")))
        apk = work / "base.apk"
        run(tools / "aapt", "package", "-f", "-M", work / "AndroidManifest.xml",
            "-S", SOURCE / "res", "-A", web.parent, "-I", jar, "-F", apk)
        with zipfile.ZipFile(apk, "a") as package:
            package.write(work / "classes.dex", "classes.dex")
            for file in web.rglob("*"):
                if file.is_file() and package.read(file.relative_to(work).as_posix()) != file.read_bytes():
                    raise ValueError(file)
        run(tools / "zipalign", "4", apk, dest)
        run(tools / "zipalign", "-c", "4", dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("dest", type=Path)
    parser.add_argument("--test", action="store_true", help="Separate install with its own storage")
    args = parser.parse_args()
    build(args.dest.resolve(), args.test)
