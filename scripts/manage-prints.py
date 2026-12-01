"""Keep desktop print copies consistent without changing the printable originals.

python scripts/manage-prints.py snapshot
python scripts/manage-prints.py sync          # preview only
python scripts/manage-prints.py sync --apply  # copy verified originals
python scripts/manage-prints.py check

Desktop/<room>/01_인쇄할 최신본 is preferred. The three standalone
wardrobe activity sheets may instead use their single copy in the collection. Never
resize, rename, delete, or overwrite their JPG files. A deliberate snapshot is
required before synchronizing a changed original. No third-party dependencies.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import shutil
import stat
import struct
import sys
import tempfile
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ROOMS = ('주방', '거실', '침실', '화장실', '냉장고', '식판', '옷장', '이불장', '옷입히기')
COLLECTION_ONLY_ROOMS = {'옷장', '이불장', '옷입히기'}
LATEST = '01_인쇄할 최신본'
COLLECTION = '스티커북 이미지 모음'
GALLERY = '00_인쇄파일_한눈에보기.html'
GUIDE = '00_인쇄 파일 안내.txt'
KST = timezone(timedelta(hours=9))


class PrintError(Exception):
    pass


def stamp():
    return datetime.now(KST).isoformat(timespec='microseconds')


def safe_path(path: Path, boundary: Path) -> Path:
    """Reject escaping paths and all existing symlinks/Windows reparse points."""
    path = Path(os.path.abspath(path))
    boundary = Path(os.path.abspath(boundary))
    try:
        path.relative_to(boundary)
    except ValueError:
        raise PrintError(f'허용 폴더 밖의 경로입니다: {path}')
    for component in (path, *path.parents):
        try:
            info = component.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(info.st_mode) or getattr(info, 'st_file_attributes', 0) & 0x400:
            raise PrintError(f'링크/정션 경로는 사용하지 않습니다: {component}')
    try:
        path.resolve().relative_to(boundary.resolve())
    except ValueError:
        raise PrintError(f'실제 경로가 허용 폴더 밖입니다: {path}')
    return path


def digest(path):
    result = hashlib.sha256()
    with path.open('rb') as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b''):
            result.update(chunk)
    return result.hexdigest()


def jpg_metadata(path):
    """Read JPEG dimensions and JFIF density; never alter the source image."""
    result = {}
    with path.open('rb') as stream:
        if stream.read(2) != b'\xff\xd8':
            raise PrintError(f'JPG 내용이 아닙니다: {path}')
        while True:
            lead = stream.read(1)
            if not lead:
                break
            if lead != b'\xff':
                continue
            marker = stream.read(1)
            while marker == b'\xff':
                marker = stream.read(1)
            if not marker or marker in (b'\xda', b'\xd9'):
                break
            if marker == b'\x01' or 0xD0 <= marker[0] <= 0xD7:
                continue
            length = stream.read(2)
            if len(length) != 2:
                break
            size = struct.unpack('>H', length)[0] - 2
            if size < 0:
                raise PrintError(f'손상된 JPG 구간입니다: {path}')
            block = stream.read(size)
            if marker == b'\xe0' and block.startswith(b'JFIF\x00') and len(block) >= 12:
                units, dx, dy = struct.unpack('>BHH', block[7:12])
                if units in (1, 2):
                    factor = 1 if units == 1 else 2.54
                    result['dpi'] = [round(dx * factor, 3), round(dy * factor, 3)]
            if marker[0] in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                             0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF) and len(block) >= 5:
                height, width = struct.unpack('>HH', block[1:5])
                result['pixels'] = [width, height]
    if 'pixels' not in result:
        raise PrintError(f'JPG 크기를 읽을 수 없습니다: {path}')
    return result


def atomic_bytes(path, content, boundary):
    path = safe_path(path, boundary)
    path.parent.mkdir(parents=True, exist_ok=True)
    safe_path(path.parent, boundary)
    temp = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.print-manager-', delete=False) as out:
            temp = Path(out.name)
            out.write(content)
            out.flush()
            os.fsync(out.fileno())
        safe_path(path, boundary)
        os.replace(temp, path)
    finally:
        if temp is not None and temp.exists():
            temp.unlink()  # Only this run's private temporary file.


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + '\n').encode('utf-8')


class Manager:
    def __init__(self, args):
        self.desktop = safe_path(args.desktop, args.desktop)
        if not self.desktop.is_dir():
            raise PrintError(f'바탕화면 폴더가 없습니다: {self.desktop}')
        self.state = safe_path(args.state_dir, ROOT / '_local')
        self.registry = self.state / 'print-registry.json'
        self.collection = self.desktop / COLLECTION
        self.audit = {'at': stamp(), 'action': args.action, 'apply': bool(args.apply),
                      'desktop': str(self.desktop), 'files': []}

    def canonical_folder(self, room):
        folder = safe_path(self.desktop / room / LATEST, self.desktop)
        if room in COLLECTION_ONLY_ROOMS and not folder.exists():
            return safe_path(self.collection / room / LATEST, self.desktop)
        return folder

    def canonical(self):
        records = []
        for room in ROOMS:
            folder = self.canonical_folder(room)
            if not folder.is_dir():
                raise PrintError(f'원본 최신본 폴더가 없습니다: {folder}')
            found = []
            for path in sorted(folder.iterdir()):
                safe_path(path, self.desktop)
                if path.is_file() and path.suffix.lower() in ('.jpg', '.jpeg'):
                    found.append(path)
            if not found:
                raise PrintError(f'원본 JPG가 없는 폴더입니다: {folder}')
            for path in found:
                before = path.stat()
                record = {'room': room, 'name': path.name, 'bytes': before.st_size,
                          'sha256': digest(path), **jpg_metadata(path)}
                after = path.stat()
                if (before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns):
                    raise PrintError(f'읽는 중 원본이 바뀌었습니다: {path}')
                records.append(record)
        return records

    def source(self, record):
        return safe_path(self.canonical_folder(record['room']) / record['name'], self.desktop)

    def destination(self, record):
        return safe_path(self.collection / record['room'] / LATEST / record['name'], self.desktop)

    def validate_registry(self, records):
        safe_path(self.registry, ROOT / '_local')
        if not self.registry.is_file():
            raise PrintError('기준 목록이 없습니다. 먼저 snapshot을 실행하세요.')
        expected = json.loads(self.registry.read_text(encoding='utf-8'))
        if expected.get('schema') != 1 or expected.get('desktop') != str(self.desktop):
            raise PrintError('기준 목록의 버전 또는 바탕화면 경로가 다릅니다. snapshot이 필요합니다.')
        wanted = {(r['room'], r['name']): r for r in expected['files']}
        actual = {(r['room'], r['name']): r for r in records}
        differences = [f'{room}/{name}' for room, name in sorted(wanted.keys() | actual.keys())
                       if wanted.get((room, name)) != actual.get((room, name))]
        if differences:
            raise PrintError('원본이 기준 목록과 다릅니다. 의도한 변경인지 확인 후 snapshot을 실행하세요:\n' +
                             '\n'.join(differences))

    def inventory(self, records):
        loose = []
        for room in ROOMS:
            for folder in (self.desktop / room, self.collection / room):
                safe_path(folder, self.desktop)
                if folder.is_dir():
                    for path in sorted(folder.iterdir()):
                        safe_path(path, self.desktop)
                        if path.is_file():
                            loose.append({'path': path.relative_to(self.desktop).as_posix(),
                                          'bytes': path.stat().st_size})
        return {'at': stamp(), 'canonical_count': len(records), 'loose_files': loose}

    def snapshot(self):
        records = self.canonical()
        data = {'schema': 1, 'created_at': stamp(), 'desktop': str(self.desktop),
                'canonical_pattern': '<room>/' + LATEST + ' (standalone wardrobe activities may be in the collection)',
                'files': records}
        self.state.mkdir(parents=True, exist_ok=True)
        suffix = datetime.now(KST).strftime('%Y%m%dT%H%M%S_%f+0900')
        historical = safe_path(self.state / 'snapshots' / f'prints-{suffix}.json', ROOT / '_local')
        historical.parent.mkdir(parents=True, exist_ok=True)
        with historical.open('xb') as out:
            out.write(json_bytes(data))  # Dated snapshots are never overwritten.
        atomic_bytes(self.registry, json_bytes(data), ROOT / '_local')
        atomic_bytes(self.state / 'print-inventory.json', json_bytes(self.inventory(records)), ROOT / '_local')
        self.audit['files'] = [dict(r, source=str(self.source(r))) for r in records]
        print(f'SNAPSHOT: {len(records)} JPG; {self.registry}')

    def plan(self, records):
        plans, stale = [], []
        for record in records:
            src, dst = self.source(record), self.destination(record)
            if dst.exists() and not dst.is_file():
                raise PrintError(f'파일 위치에 폴더가 있습니다: {dst}')
            old = digest(dst) if dst.is_file() else None
            plans.append(dict(record, source=str(src), destination=str(dst),
                              previous_sha256=old,
                              operation='unchanged' if old == record['sha256'] else 'copy'))
        for room in ROOMS:
            folder = safe_path(self.collection / room / LATEST, self.desktop)
            expected = {r['name'] for r in records if r['room'] == room}
            if folder.exists() and not folder.is_dir():
                raise PrintError(f'최신본 폴더 위치에 파일이 있습니다: {folder}')
            if folder.is_dir():
                for path in sorted(folder.iterdir()):
                    safe_path(path, self.desktop)
                    if path.is_file() and path.suffix.lower() in ('.jpg', '.jpeg') and path.name not in expected:
                        stale.append(path)
        return plans, stale

    def copy_verified(self, source, destination, expected):
        safe_path(source, self.desktop)
        safe_path(destination, self.desktop)
        if digest(source) != expected:
            raise PrintError(f'복사 직전 파일이 변경되었습니다: {source}')
        destination.parent.mkdir(parents=True, exist_ok=True)
        safe_path(destination.parent, self.desktop)
        temp = None
        try:
            with tempfile.NamedTemporaryFile(dir=destination.parent, prefix='.print-manager-', delete=False) as out:
                temp = Path(out.name)
            shutil.copy2(source, temp)
            if digest(temp) != expected or digest(source) != expected:
                raise PrintError(f'복사 검증 실패: {source}')
            safe_path(destination, self.desktop)
            os.replace(temp, destination)
            if digest(destination) != expected:
                raise PrintError(f'저장 검증 실패: {destination}')
        finally:
            if temp is not None and temp.exists():
                temp.unlink()

    def archive(self, source):
        old_hash = digest(source)
        room = source.relative_to(self.collection).parts[0]
        folder = self.collection / room / '90_이전버전 보관' / datetime.now(KST).strftime('%Y-%m-%d')
        dst = safe_path(folder / f'{source.stem}__{old_hash[:16]}{source.suffix}', self.desktop)
        if dst.exists():
            if not dst.is_file() or digest(dst) != old_hash:
                raise PrintError(f'보관 파일 충돌입니다: {dst}')
        else:
            self.copy_verified(source, dst, old_hash)
        self.audit['files'].append({'operation': 'archive_copy', 'source': str(source),
                                    'destination': str(dst), 'sha256': old_hash})

    def gallery(self, records):
        sections = []
        for room in ROOMS:
            cards = []
            for record in records:
                if record['room'] != room:
                    continue
                relative = '/'.join(quote(part, safe='') for part in (room, LATEST, record['name']))
                label = html.escape(record['name'])
                cards.append(f'<a class="card" href="{relative}"><img loading="lazy" src="{relative}" alt="{label}"><span>{label}</span></a>')
            sections.append(f'<section><h2>{html.escape(room)}</h2><div class="grid">{"".join(cards)}</div></section>')
        return ('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<title>스티커북 인쇄파일 모음</title><style>body{font-family:system-ui,sans-serif;margin:32px auto;padding:0 20px;max-width:1200px;background:#f7f6f2;color:#233b41}'
                '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:18px}.card{background:white;padding:14px;border:1px solid #d6dcd8;border-radius:12px;text-decoration:none;color:inherit;overflow-wrap:anywhere}'
                'img{display:block;width:100%;height:230px;object-fit:contain;margin-bottom:12px}section{margin:30px 0}p{line-height:1.7}</style>'
                '<h1>스티커북 인쇄파일 모음</h1><p>그림을 누르면 인쇄용 JPG가 열립니다. 각 주제의 <strong>01_인쇄할 최신본</strong> 폴더에도 같은 파일이 있습니다.<br>'
                '이미 출력한 배경에 붙일 스티커는 그때 사용한 인쇄 배율을 유지하세요. 용지 방향은 파일 이름의 가로·세로를 확인하고, 인쇄 미리보기에서 잘리는 곳이 없는지 확인하세요.</p>'
                f'<p>인쇄용 JPG {len(records)}개 · 원본 크기와 해상도를 그대로 복사했습니다.</p>' + ''.join(sections) + '</html>')

    def sync(self, apply):
        records = self.canonical()
        self.validate_registry(records)
        plans, stale = self.plan(records)
        for plan in plans:
            print(f"{plan['operation'].upper()}: {plan['room']}/{plan['name']}")
        if not apply:
            self.audit['files'] = plans
            print(f'DRY RUN: {len(records)} JPG; --apply를 지정해야 복사합니다.')
            if stale:
                raise PrintError('최신본에 원본 목록 밖 JPG가 있습니다:\n' + '\n'.join(map(str, stale)))
            return
        for path in stale:
            self.archive(path)
        if stale:
            raise PrintError('추가 JPG를 보관 폴더에 복사했습니다. 최신본에는 그대로 남겨 두었으므로 정리 후 재실행하세요:\n' + '\n'.join(map(str, stale)))
        for plan in plans:
            if plan['operation'] == 'copy':
                dst = Path(plan['destination'])
                if dst.exists():
                    if digest(dst) != plan['previous_sha256']:
                        raise PrintError(f'실행 중 대상 파일이 변경되었습니다: {dst}')
                    self.archive(dst)
                self.copy_verified(Path(plan['source']), dst, plan['sha256'])
            self.audit['files'].append(plan)
        content = self.gallery(records).encode('utf-8')
        gallery = safe_path(self.collection / GALLERY, self.desktop)
        if not gallery.exists() or gallery.read_bytes() != content:
            atomic_bytes(gallery, content, self.desktop)
        guide = ('인쇄파일은 주제별 01_인쇄할 최신본 폴더에서 여세요.\n'
                 f'{GALLERY}를 열면 모든 인쇄파일을 그림으로 볼 수 있습니다.\n\n'
                 + '\n'.join(f'{room}/{LATEST}/' for room in ROOMS)
                 + '\n\n기준 원본: 바탕화면/<주제>/01_인쇄할 최신본\n'
                 '옷장·이불장·옷입히기의 별도 폴더가 없으면 모음집에 있는 최신본을 기준으로 사용합니다.\n'
                 '90_이전버전 보관은 과거 파일을 보관하는 곳입니다.\n'
                 '기존 배경과 맞출 때는 이전 인쇄 배율을 유지하세요. 방향은 파일 이름의 가로·세로를 확인하세요.\n'
                 '인쇄 미리보기에서 가장자리 잘림을 확인하세요. 앱 파일과 원본 이미지는 이 정리로 바뀌지 않습니다.\n').encode('utf-8-sig')
        target = safe_path(self.collection / GUIDE, self.desktop)
        if not target.exists() or target.read_bytes() != guide:
            atomic_bytes(target, guide, self.desktop)
        self.check()

    def check(self):
        records = self.canonical()
        self.validate_registry(records)
        plans, stale = self.plan(records)
        failures = [f"복사본 누락/불일치: {p['room']}/{p['name']}" for p in plans if p['operation'] != 'unchanged']
        failures += [f'목록 밖 JPG: {p}' for p in stale]
        gallery = safe_path(self.collection / GALLERY, self.desktop)
        if not gallery.is_file():
            failures.append(f'안내 화면 없음: {gallery}')
        else:
            class References(HTMLParser):
                def __init__(self):
                    super().__init__()
                    self.links = set()
                def handle_starttag(self, tag, attrs):
                    for key, value in attrs:
                        if (tag, key) in (('a', 'href'), ('img', 'src')) and value:
                            self.links.add(value)
            refs = References()
            refs.feed(gallery.read_text(encoding='utf-8'))
            expected = {self.destination(r).relative_to(self.collection).as_posix() for r in records}
            actual = set()
            for link in refs.links:
                parsed = urlsplit(link)
                if parsed.scheme or parsed.netloc or parsed.query or parsed.fragment:
                    failures.append(f'잘못된 안내 링크: {link}')
                    continue
                relative = unquote(parsed.path)
                target = safe_path(self.collection / relative, self.desktop)
                if not target.is_file():
                    failures.append(f'안내 링크 파일 없음: {relative}')
                actual.add(relative)
            if actual != expected:
                failures.append('안내 화면의 파일 목록이 기준 목록과 다릅니다.')
        if failures:
            raise PrintError('\n'.join(failures))
        self.audit['verified_count'] = len(records)
        if not self.audit['files']:
            self.audit['files'] = plans
        print(f'PASS: {len(records)} JPG 원본·기준목록·모음집 내용과 안내 링크가 모두 일치합니다.')

    def save_audit(self):
        self.state.mkdir(parents=True, exist_ok=True)
        target = safe_path(self.state / 'print-runs.jsonl', ROOT / '_local')
        with target.open('a', encoding='utf-8') as out:
            out.write(json.dumps(self.audit, ensure_ascii=False) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('action', choices=('snapshot', 'sync', 'check'))
    parser.add_argument('--apply', action='store_true', help='sync의 검증된 복사 작업을 실제 실행')
    parser.add_argument('--desktop', type=Path, default=Path.home() / 'Desktop')
    parser.add_argument('--state-dir', type=Path, default=ROOT / '_local' / 'management',
                        help='기준 목록/기록 폴더. 프로젝트 _local 아래만 허용')
    args = parser.parse_args()
    if args.apply and args.action != 'sync':
        parser.error('--apply는 sync에서만 사용할 수 있습니다.')
    manager = None
    try:
        manager = Manager(args)
        if args.action == 'snapshot':
            manager.snapshot()
        elif args.action == 'sync':
            manager.sync(args.apply)
        else:
            manager.check()
        manager.audit['status'] = 'ok'
        return 0
    except (PrintError, OSError, ValueError, KeyError, TypeError) as error:
        if manager:
            manager.audit.update(status='error', error=str(error))
        print(f'ERROR: {error}', file=sys.stderr)
        return 1
    finally:
        if manager:
            manager.save_audit()


if __name__ == '__main__':
    raise SystemExit(main())
