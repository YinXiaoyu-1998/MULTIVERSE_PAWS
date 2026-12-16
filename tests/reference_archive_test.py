"""Run with python3 tests/reference_archive_test.py (Python 3.10+, Pillow)."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

SCRIPT = Path(__file__).resolve().parents[1] / '.agents/skills/character-reference-collector/scripts/archive.py'


class ArchiveTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.root = self.base / 'library'
        self.stage = self.base / 'stage'
        self.stage.mkdir()
        self.folder = self.root / '画集' / '小橘'
        self.row = dict(page='https://example.org/1', category='剪影', reason='耳形')
        self.batch = dict(work='画集', name='小橘', summary='初稿')
        for suffix in ('png', 'jpg', 'webp'):
            Image.new('RGB', (300, 150), '#de8960').save(self.stage / ('ref.' + suffix))

    def process(self, batches, status=0):
        manifest = self.stage / 'batch.json'
        manifest.write_text(json.dumps(batches), encoding='utf-8')
        p = subprocess.run([sys.executable, SCRIPT, manifest, '--root', self.root],
                           text=True, capture_output=True)
        self.assertEqual(p.returncode, status, p.stderr)
        return p

    def test_repeat_and_upgrade_link(self):
        link = dict(self.row, page='https://example.org/2')
        first = dict(self.row, file='ref.png')
        copy = dict(first, page='https://example.org/3')
        batch = dict(self.batch, items=[first, copy, link])
        self.process([batch, dict(batch, name='阿灰', items=[link])])
        self.assertFalse((self.root / '画集/阿灰/contact-sheet.webp').exists())
        self.assertEqual(len(list((self.folder / 'references').iterdir())), 1)
        note = self.folder / 'character.md'
        note.write_text('手写备注', encoding='utf-8')
        batch['items'].extend([dict(link, file='ref.jpg'), dict(link, file='ref.webp')])
        self.process([batch])
        self.process([batch])
        rows = json.loads((self.folder / 'sources.json').read_text(encoding='utf-8'))['items']
        self.assertEqual(len(rows), 4)
        self.assertEqual(len({r['sha256'] for r in rows}), 3)
        self.assertEqual(note.read_text(encoding='utf-8'), '手写备注')
        with Image.open(self.folder / 'contact-sheet.webp') as sheet:
            self.assertEqual(sheet.size, (3 * 224, 240))
            sheet.load()

    def test_errors_do_not_block_valid_entries(self):
        (self.stage / 'bad.png').write_text('<html>login</html>')
        (self.stage / 'outside').symlink_to(self.base / 'out.png')
        Image.new('RGB', (1, 1)).save(self.base / 'out.png')
        items = [dict(self.row, file=f) for f in ('bad.png', 'outside', '../out.png', 'ref.png')]
        batch = dict(self.batch, items=items)
        result = self.process([dict(batch, name='../escape'), batch], status=1)
        self.assertEqual(len(result.stderr.splitlines()), 4)
        self.assertEqual(len(list((self.folder / 'references').iterdir())), 1)
        self.assertFalse((self.root / 'escape').exists())


if __name__ == '__main__':
    unittest.main()
