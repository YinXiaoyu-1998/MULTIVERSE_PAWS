"""Index a reviewed batch. Only local staged files are read, never remote URLs."""
import argparse
import hashlib
import json
import math
import sys
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from PIL import Image, ImageDraw, ImageOps

FORMATS = {'JPEG': 'jpg', 'PNG': 'png', 'WEBP': 'webp'}
ROOT = Path(__file__).resolve().parents[4] / 'art-library'


def required(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError('缺少必填文字')
    return value.strip()


def component(value):
    name = required(value)
    if name.startswith('.') or any(c in '/\\:\0' or not c.isprintable() for c in name):
        raise ValueError(f'目录名无效 {name!r}')
    return name


def local(folder, name):
    path = (folder / name).resolve()
    if not path.is_relative_to(folder) or not path.is_file():
        raise ValueError(f'文件必须在清单目录内 {name!r}')
    return path


def preview(path):
    if path.stat().st_size > 32 * 1024 * 1024:
        raise ValueError('单图超过 32 MiB，请另选适当尺寸')
    with Image.open(path, formats=list(FORMATS)) as source:
        if source.width * source.height > 40_000_000 or getattr(source, 'is_animated', False):
            raise ValueError('需要不超过 4000 万像素的静态图')
        thumb = ImageOps.exif_transpose(source)
        thumb.thumbnail((210, 210))
        return source.format, source.size, thumb.convert('RGBA')


def index_item(item, staging, refs):
    row = {k: required(item.get(k)) for k in ('page', 'category', 'reason')}
    url = urlsplit(row['page'])
    if url.scheme not in ('https', 'http') or not url.hostname or url.username is not None:
        raise ValueError('需要可追溯的公开来源页')
    row.update(artist=required(item.get('artist', '未知')), rights=required(item.get('rights', '未核实')),
               date=date.today().isoformat())
    if 'file' not in item:
        return row
    path = local(staging, required(item['file']))
    fmt, size, _ = preview(path)
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    dest = refs / f'{digest}.{FORMATS[fmt]}'
    if dest.is_symlink() or (dest.exists() and dest.read_bytes() != data):
        raise ValueError(f'已有文件异常 {dest}')
    if not dest.exists():
        dest.write_bytes(data)
    return dict(row, file='references/' + dest.name, sha256=digest, size=size)


def publish(folder, catalog):
    thumbs = {}
    for row in catalog['items']:
        if 'file' not in row or row['file'] in thumbs:
            continue
        path = local(folder, row['file'])
        if hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError(f'归档图像已改变 {path}')
        thumbs[row['file']] = preview(path)[2]

    with TemporaryDirectory(dir=folder) as tmp:
        draft = Path(tmp)
        if thumbs:
            cols = min(len(thumbs), 4)
            sheet = Image.new('RGB', (cols * 224, math.ceil(len(thumbs) / cols) * 240), '#191c2b')
            draw = ImageDraw.Draw(sheet)
            for i, (file, thumb) in enumerate(thumbs.items()):
                x, y = i % cols * 224, i // cols * 240
                sheet.paste(thumb, (x + (224 - thumb.width) // 2, y + (220 - thumb.height) // 2), thumb)
                draw.text((x + 8, y + 219), f'{i+1:02}   {Path(file).stem[:12]}', fill='white')
            sheet.save(draft / 'contact-sheet.webp', lossless=True)
        (draft / 'sources.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n',
                                             encoding='utf-8')
        for file in draft.iterdir():
            file.replace(folder / file.name)
    brief = folder / 'character.md'
    if not brief.exists() and not brief.is_symlink():
        brief.write_text(note(catalog), encoding='utf-8')
    return len(thumbs)


def note(catalog):
    images, links, pages = [], [], {}
    for row in catalog['items']:
        if 'file' in row:
            if row['file'] not in pages:
                pages[row['file']] = []
                images.append(row)
            if row['page'] not in pages[row['file']]:
                pages[row['file']].append(row['page'])
        else:
            links.append(row)
    lines = [f"# {catalog['work']} · {catalog['name']}", '', required(catalog['summary']), '', '## 主参考', '']
    if images:
        main = images[0]
        lines.append(f"`{Path(main['file']).stem[:12]}` · {main['category']} · {main['reason']}")
    else:
        lines.append('暂无实图')
    lines += ['', '## 实图', '']
    if images:
        for row in images:
            short = Path(row['file']).stem[:12]
            source_links = '、'.join(pages[row['file']])
            lines.append(f"- `{short}` · {row['category']} · {row['reason']} · {source_links}")
    else:
        lines.append('暂无实图')
    lines += ['', '## 仅链接', '']
    if links:
        for row in links:
            lines.append(f"- {row['category']} · {row['reason']} · {row['page']}")
    else:
        lines.append('暂无仅链接项')
    lines += ['', '以上索引取自同目录 `sources.json`，字段与出处以该文件为准。数量随增量变化，以终端输出为准。', '']
    return '\n'.join(lines)


def archive(batch, staging, root):
    work, name = component(batch['work']), component(batch['name'])
    folder = root / work / name
    refs = folder / 'references'
    if any(p.is_symlink() for p in (root / work, folder, refs, folder / 'sources.json')):
        raise ValueError('归档目录与索引不能是符号链接')
    catalog = dict(work=work, name=name, summary=required(batch['summary']), items=[])
    index = folder / 'sources.json'
    if index.exists():
        catalog = json.loads(index.read_text(encoding='utf-8'))
        if (catalog['work'], catalog['name']) != (work, name):
            raise ValueError('已有索引与角色不一致')
    if not isinstance(batch['items'], list) or not batch['items']:
        raise ValueError('请提供候选图或来源链接')
    refs.mkdir(parents=True, exist_ok=True)
    errors = []
    rows = catalog['items']
    for i, item in enumerate(batch['items'], 1):
        try:
            row = index_item(item, staging, refs)
            # A page can contain several different images. Keep alternate sources for the same file.
            if 'file' in row:
                rows[:] = [r for r in rows if r['page'] != row['page'] or 'file' in r]
            if not any(r['page'] == row['page'] and ('file' not in row or r.get('file') == row['file'])
                       for r in rows):
                rows.append(row)
        except (OSError, ValueError, TypeError, AttributeError, Image.DecompressionBombError) as exc:
            errors.append(f'{name} #{i} {exc}')
    if rows:
        total = publish(folder, catalog)
        print(f'{folder}  共 {total} 张，{sum("file" not in r for r in rows)} 条仅链接，总出处记录数 {len(rows)}')
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--root', type=Path, default=ROOT)
    args = parser.parse_args()
    manifest = args.manifest.resolve()
    batches = json.loads(manifest.read_text(encoding='utf-8'))
    if not isinstance(batches, list) or not batches:
        parser.error('清单应为非空角色数组')
    errors = []
    for i, batch in enumerate(batches, 1):
        try:
            errors.extend(archive(batch, manifest.parent, args.root.resolve()))
        except (OSError, KeyError, ValueError, TypeError, Image.DecompressionBombError) as exc:
            errors.append(f'角色 #{i} {exc}')
    for message in errors:
        print(message, file=sys.stderr)
    return int(bool(errors))


if __name__ == '__main__':
    sys.exit(main())
