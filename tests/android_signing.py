"""Exercise the local signing guard with dummy APKs. No SDK or key required."""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from android import assinar


class Signing(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.result = self.folder / 'Fashion_Factory_Atualizacao.apk'
        for name in ['original.apk', 'update.apk', 'local.jks']:
            (self.folder / name).touch()

    def run_kit(self, other='a', package=assinar.PACKAGE, version=18):
        def output(*cmd):
            if 'badging' in cmd:
                original = cmd[-1].name == 'original.apk'
                return f"package: name='{package if original else assinar.PACKAGE}' versionCode='{version if original else 20}'"
            digest = 'a' if cmd[-1].name == 'original.apk' else other
            return 'Signer #1 certificate SHA-256 digest: ' + digest * 64

        def sign(cmd, check):
            self.assertTrue(check)
            Path(cmd[cmd.index('--out') + 1]).write_bytes(b'signed')

        with (patch.object(assinar, 'HERE', self.folder),
              patch.object(assinar, 'sdk_tools', return_value=self.folder),
              patch.object(assinar.shutil, 'which', return_value='java'),
              patch.object(assinar, 'read', side_effect=output),
              patch.object(assinar.subprocess, 'run', side_effect=sign),
              patch('builtins.input', side_effect=[str(self.folder / 'original.apk'),
                                                    str(self.folder / 'local.jks'), ''])):
            assinar.main()

    def test_matching(self):
        self.run_kit()
        self.assertEqual(self.result.read_bytes(), b'signed')

    def test_incompatible(self):
        for options in [dict(other='b'), dict(package='other.app'), dict(version=20), dict(version=21)]:
            with self.subTest(**options):
                with self.assertRaises(SystemExit):
                    self.run_kit(**options)
                self.assertFalse(self.result.exists())
                self.assertFalse(list(self.folder.rglob('signed.apk')))


if __name__ == '__main__':
    unittest.main()
