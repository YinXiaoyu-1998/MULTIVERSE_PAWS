"""Run with python3 tests/adopt_card_art_test.py. All fixtures are disposable."""
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

CHECK = Path(__file__).resolve().parents[1] / '.agents/skills/adopt-card-art/scripts/check_archive.py'
ROOT = '角色卡（已采纳）'


class ArchiveCheckTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.live = self.base / 'art-library' / ROOT
        self.stage = self.base / 'stage' / ROOT
        self.card = self.live / '海贼王' / '蒙奇·D·路飞（五档）' / 'scene-idle.png'
        self.card.parent.mkdir(parents=True)
        self.card.write_bytes(b'accepted')
        (self.live / '组件库.html').write_text('current')
        shutil.copytree(self.live, self.stage)
        self.pending = self.live.parent / '海贼王' / '蒙奇·D·路飞（常态）' / 'references' / '1.png'
        self.pending.parent.mkdir(parents=True)
        self.pending.write_bytes(b'pending')

    def check(self, *args, valid=True):
        def snapshot():
            return {p: p.read_bytes() for p in self.base.rglob('*') if p.is_file()}
        before = snapshot()
        result = subprocess.run([sys.executable, CHECK, self.live, *args], capture_output=True, text=True)
        self.assertEqual(snapshot(), before)
        self.assertEqual(result.returncode, 0 if valid else 1, result.stderr)
        if not valid:
            self.assertNotIn('Traceback', result.stderr)

    def test_staged_equals_live_then_detects_changed_and_missing_files(self):
        self.check('--against', self.stage)
        self.card.write_bytes(b'different')
        self.check('--against', self.stage, valid=False)
        self.card.unlink()
        self.check('--against', self.stage, valid=False)

    def test_suspect_material_only_inside_accepted_directory(self):
        self.check()
        for name in ('角色试样.png', '卡面第六版.mp4', '新旧动作对照.html', 'references/a.png',
                     'contact-sheet.webp', 'sources.json', '旧图.zip'):
            path = self.live / name
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(b'old')
            self.check(valid=False)
            path.unlink()
            if path.parent != self.live:
                path.parent.rmdir()
        self.card.write_bytes(b'')
        self.check(valid=False)
        self.card.unlink()
        self.card.symlink_to(self.pending)
        self.check(valid=False)

    def test_complete_zip_then_stale_reference_in_zip(self):
        package = self.live.with_suffix('.zip')
        with zipfile.ZipFile(package, 'w') as archive:
            for f in self.live.rglob('*'):
                archive.write(f, f.relative_to(self.live.parent))
        self.check('--zip', package, '--against', self.stage)
        with zipfile.ZipFile(package, 'a') as archive:
            archive.write(self.pending, ROOT + '/旧参考图.png')
        self.check('--zip', package, valid=False)

    def test_work_zip_requires_exact_content(self):
        package = self.live.parent / ('海贼王' + ROOT + '.zip')
        for data in (None, b'wrong', b'accepted'):
            with zipfile.ZipFile(package, 'w') as archive:
                if data:
                    archive.writestr(str(self.card.relative_to(self.live)), data)
            self.check('--zip', package, '--work', '海贼王', valid=data == b'accepted')
        package.write_bytes(b'broken zip')
        self.check('--zip', package, '--work', '海贼王', valid=False)


if __name__ == '__main__':
    unittest.main()
