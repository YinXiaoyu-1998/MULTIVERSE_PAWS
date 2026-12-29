"""Read-only checks for the accepted artwork directory and its optional delivery ZIP."""
import argparse
import hashlib
import re
import sys
import zipfile
from pathlib import Path
from unicodedata import normalize

ROOT = '角色卡（已采纳）'
STALE = re.compile(r'试样|待确认|待审稿|新旧对照|新旧动作对照|前后对照|第[一二三四五六七八九十百零〇两0-9]+版|参考图')
REFERENCE = {'references', 'sources.json', 'contact-sheet.webp', 'character.md'}


def digest(stream):
    value = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b''):
        value.update(chunk)
    return value.hexdigest()


def inventory(root):
    if root.name != ROOT or root.is_symlink() or not root.is_dir():
        raise ValueError(f'需要真实目录 {ROOT}，收到 {root}')
    files = {}
    for path in root.rglob('*'):
        if path.is_symlink():
            raise ValueError(f'请核实符号链接 {path}')
        if path.name == '.DS_Store':
            continue
        if STALE.search(path.name) or path.name.lower() in REFERENCE or path.suffix.lower() == '.zip':
            raise ValueError(f'请核实归档中的旧版、参考资料或嵌套包 {path}')
        if path.is_dir():
            continue
        if not path.is_file() or not path.stat().st_size:
            raise ValueError(f'异常文件或空文件 {path}')
        key = normalize('NFC', path.relative_to(root).as_posix())
        if key in files:
            raise ValueError(f'路径重复 {key}')
        with path.open('rb') as stream:
            files[key] = digest(stream)
    if not files:
        raise ValueError(f'归档为空 {root}')
    return files


def compare(expected, actual, label):
    for key in sorted(expected.keys() | actual.keys()):
        if key not in actual:
            raise ValueError(f'{label} 缺少 {key}')
        if key not in expected:
            raise ValueError(f'{label} 多出 {key}')
        if actual[key] != expected[key]:
            raise ValueError(f'{label} 内容不同 {key}')


def check_zip(path, files, work):
    prefix = normalize('NFC', work) + '/' if work else ''
    expected = {(key if work else ROOT + '/' + key): value for key, value in files.items()
                if key.startswith(prefix)}
    if not expected:
        raise ValueError(f'正式目录中未找到作品 {work}')
    name = f'{work}角色卡（已采纳）.zip' if work else ROOT + '.zip'
    if path.is_symlink() or normalize('NFC', path.name) != normalize('NFC', name):
        raise ValueError(f'请核对成品包名称和路径，应为 {name}')
    packed = {}
    with zipfile.ZipFile(path) as archive:
        for info in archive.infolist():
            key = normalize('NFC', info.filename)
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f'包内含符号链接 {key}')
            if info.is_dir() and any(k.startswith(key) for k in expected):
                continue
            if key not in expected or key in packed:
                raise ValueError(f'包内多余或重复条目 {key}')
            with archive.open(info) as stream:
                packed[key] = digest(stream)
    compare(expected, packed, '成品包')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--against', type=Path, help='已核对的暂存目录')
    parser.add_argument('--zip', type=Path, help='已采纳成品包')
    parser.add_argument('--work', help='仅核对该作品的 ZIP')
    args = parser.parse_args()
    if args.work is not None and (not args.zip or not args.work or Path(args.work).name != args.work):
        parser.error('--work 需与 --zip 一起使用，且只能填写单个作品名')
    files = inventory(args.folder)
    if args.against:
        compare(inventory(args.against), files, '正式目录')
    if args.zip:
        check_zip(args.zip, files, args.work)
    print(f'已检查 {len(files)} 个正式文件' + ('，成品包一致' if args.zip else ''))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as error:
        sys.exit(str(error))
