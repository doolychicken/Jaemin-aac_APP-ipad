"""Read-only project inventory and existing validation entry point.

python scripts/manage-project.py inventory
python scripts/manage-project.py check [--browser]
"""
from pathlib import Path
from collections import defaultdict
import argparse, hashlib, json, shutil, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / '_local/management'


def node_path():
    return Path(shutil.which('node') or ROOT / '_local/test-tools/playwright/driver/node.exe')


def git_paths(*args):
    result = subprocess.run(['git', 'ls-files', '-z', *args], cwd=ROOT, check=True, capture_output=True)
    return set(result.stdout.decode('utf-8').split('\0')) - {''}


def cache_paths():
    node = node_path()
    if not node.is_file():
        return None
    output = subprocess.check_output([str(node), 'scripts/audit-offline.cjs', '--list-assets'], cwd=ROOT)
    return {path.removeprefix('./') for path in json.loads(output)}


def inventory():
    groups = defaultdict(lambda: {'files': 0, 'bytes': 0})
    features = defaultdict(lambda: {'files': 0, 'bytes': 0, 'offline': 0})
    assets = []
    identical = defaultdict(list)
    tracked = git_paths('--cached')
    untracked = git_paths('--others', '--exclude-standard')
    missing = git_paths('--deleted')
    cache = cache_paths()
    shared_print_game = {
        'images/home_books/kitchen-utensils-extra.png',
        'images/home_books/living-cushion-scale.png',
        'images/home_books/living-flowering-pot.png',
        'images/home_books/living-watering-can.png',
        'images/home_books/living-plant-sprayer.png',
    }
    for directory in ROOT.iterdir():
        if directory.name == '.git':
            continue
        files = directory.rglob('*') if directory.is_dir() else [directory]
        for path in files:
            if not path.is_file():
                continue
            size = path.stat().st_size
            key = directory.name if directory.is_dir() else '(root files)'
            groups[key]['files'] += 1
            groups[key]['bytes'] += size
            if directory.name in ('images', 'audio', 'video'):
                relative = path.relative_to(ROOT).as_posix()
                offline = relative in cache if cache is not None else None
                role = 'sticker game and print' if relative in shared_print_game else 'app media'
                assets.append({'path': relative, 'bytes': size, 'role': role, 'tracked': relative in tracked,
                               'offline': offline})
                parts = path.relative_to(ROOT).parts
                feature = '/'.join(parts[:2]) if len(parts) > 2 else f'{parts[0]}/(root)'
                features[feature]['files'] += 1
                features[feature]['bytes'] += size
                features[feature]['offline'] += offline is True
                with path.open('rb') as stream:
                    identical[hashlib.file_digest(stream, 'sha256').hexdigest()].append(relative)
    duplicates = [{'sha256': digest, 'paths': paths} for digest, paths in identical.items() if len(paths) > 1]
    report = dict(
        folders=dict(groups), media_features=dict(sorted(features.items())), assets=assets,
        offline_inventory_available=cache is not None,
        missing_offline_files=sorted(path for path in cache or () if path and not (ROOT / path).is_file()),
        shared_print_game_assets=sorted(shared_print_game), duplicate_content_groups=duplicates,
        largest_assets=sorted(assets, key=lambda item: item['bytes'], reverse=True)[:50],
        untracked_files=sorted(untracked), missing_tracked_files=sorted(missing),
    )
    REPORTS.mkdir(parents=True, exist_ok=True)
    (REPORTS/'inventory.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    lines = ['프로젝트 파일 관리 현황', '', '폴더 / 파일 수 / 용량(MB)']
    lines += [f"{name}: {data['files']}개 / {data['bytes']/1024**2:.1f} MB" for name, data in sorted(groups.items())]
    lines += ['', '기능별 앱 미디어 / 용량 / 오프라인 등록']
    for name, data in sorted(features.items()):
        offline_count = str(data['offline']) if cache is not None else '미확인'
        lines.append(f"{name}: {data['files']}개 / {data['bytes']/1024**2:.1f} MB / {offline_count}")
    lines += ['', '오프라인 목록에 등록됐지만 폴더에서 없는 파일'] + (
        report['missing_offline_files'] or ['없음' if cache is not None else '미확인'])
    lines += ['', '용량이 큰 앱 자료 (상위 50개)']
    lines += [f"{a['bytes']/1024**2:.2f} MB  {a['path']}" for a in report['largest_assets']]
    lines += ['', 'Git에 아직 등록되지 않은 파일 (미사용이라는 뜻은 아님)'] + report['untracked_files']
    lines += ['', 'Git에는 있지만 현재 없는 파일 (자동 복원/삭제하지 않음)'] + report['missing_tracked_files']
    lines += ['', '게임과 인쇄본이 함께 사용하는 추가 스티커 이미지'] + sorted(shared_print_game)
    lines += ['', f'내용이 같은 미디어 {len(duplicates)}개 묶음 (서로 다른 화면에서 사용하는 이름일 수 있으므로 삭제하지 않음)']
    lines += [' / '.join(group['paths']) for group in duplicates]
    (REPORTS/'파일현황.txt').write_text('\n'.join(lines)+'\n', encoding='utf-8-sig')
    print('Inventory saved: _local/management/inventory.json')
    print(f"Folders: {len(groups)}; untracked files: {len(report['untracked_files'])}; missing tracked files: {len(report['missing_tracked_files'])}")

def check(browser):
    node = node_path()
    if not node.is_file():
        raise SystemExit('Node.js is required for the existing audits.')
    commands = [[str(node), 'scripts/audit-sticker-books.cjs'], [str(node), 'scripts/audit-offline.cjs'],
                ['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/audit-assets.ps1'],
                ['git', 'diff', '--check']]
    if browser:
        commands += [[sys.executable, 'scripts/'+name] for name in [
            'test-app.py', 'test-quick-talk.py', 'test-speech-volume.py', 'test-study-play.py',
            'test-sticker-book.py', 'test-home-sticker-books.py',
            'test-storage-dress.py', 'test-food-stickers.py', 'test-offline.py',
        ]]
    for command in commands:
        print('CHECK:', ' '.join(command), flush=True)
        subprocess.run(command, cwd=ROOT, check=True)
    print('PASS: all requested checks completed. Physical iPad testing is separate.')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['inventory', 'check'])
    parser.add_argument('--browser', action='store_true')
    args = parser.parse_args()
    if args.action == 'inventory':
        inventory()
    else:
        check(args.browser)
