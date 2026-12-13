"""Sign only on the owner's computer. Compare the two APKs before delivering an update."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
PACKAGE = 'com.onethreadonemillion.game'


def sdk_tools():
    if os.getenv('ANDROID_BUILD_TOOLS'):
        return Path(os.environ['ANDROID_BUILD_TOOLS'])
    base = os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT')
    if not base:
        base = Path.home() / 'AppData/Local/Android/Sdk'
    for directory in sorted((Path(base) / 'build-tools').glob('*'), reverse=True):
        if (directory / 'lib/apksigner.jar').is_file():
            return directory
    raise SystemExit('Configure ANDROID_HOME ou ANDROID_BUILD_TOOLS com o SDK Android.')


def read(*cmd):
    return subprocess.check_output(cmd, encoding='utf-8', errors='replace')


def version(aapt, apk):
    info = read(aapt, 'dump', 'badging', apk)
    match = re.search(r"package: name='([^']+)' versionCode='(\d+)'", info)
    if not match or match[1] != PACKAGE:
        raise SystemExit('Identificador do aplicativo diferente. Operação cancelada.')
    return int(match[2])


def certificate(signer, apk):
    report = read(*signer, 'verify', '--print-certs', apk)
    fingerprints = re.findall(r'certificate SHA-256 digest: ([a-fA-F0-9]{64})', report)
    if len(fingerprints) != 1:
        raise SystemExit('Certificado desconhecido ou múltiplos signatários.')
    return fingerprints[0].lower()


def ask_file(prompt):
    file = Path(input(prompt).strip().strip('"')).expanduser().resolve()
    if not file.is_file():
        raise SystemExit('Arquivo não encontrado.')
    return file


def main():
    tools = sdk_tools()
    java = shutil.which('java')
    if not java:
        raise SystemExit('Instale o Java 17 ou mais recente e adicione ao PATH.')
    signer = [java, '-jar', tools / 'lib/apksigner.jar']
    aapt = tools / ('aapt.exe' if os.name == 'nt' else 'aapt')
    source = HERE / 'update.apk'
    dest = HERE / 'Fashion_Factory_Atualizacao.apk'
    if dest.exists():
        raise SystemExit('Mova o APK assinado anterior antes de continuar.')
    original = ask_file('Caminho do APK original instalado no celular: ')
    if version(aapt, source) <= version(aapt, original):
        raise SystemExit('O código da atualização precisa ser maior.')
    expected = certificate(signer, original)
    print('SHA-256 do certificado instalado:', expected)
    key = ask_file('Arquivo de assinatura original (.jks, .keystore ou .p12): ')
    alias = input('Alias da chave (Enter se houver apenas uma): ').strip()
    with tempfile.TemporaryDirectory(dir=HERE) as temp:
        result = Path(temp) / 'signed.apk'
        subprocess.run([*signer, 'sign', '--ks', key, *(['--ks-key-alias', alias] if alias else []),
                        '--out', result, source], check=True)
        if certificate(signer, result) != expected:
            raise SystemExit('Assinatura diferente. Nenhum APK de atualização foi liberado.')
        result.rename(dest)
    print('APK atualizado e verificado:', dest)


if __name__ == '__main__':
    try:
        main()
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit('Falha na verificação ou assinatura. ' + str(error))
