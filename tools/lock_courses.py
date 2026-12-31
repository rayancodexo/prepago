"""Keeps the paid courses out of the public site.
Run by .github/workflows/publish.yml on the copy that is about to be published:
  python3 tools/lock_courses.py publish <folder>
While COURSE_PASS_OPEN is false in dist/plans-config.js it does nothing. Once it is true, it sends every paid course and
fiche to the private Supabase bucket "courses", then removes them from <folder>. The free chapters stay in <folder>.
It needs SUPABASE_SERVICE_KEY and stops, publishing nothing, without it.
  python3 tools/lock_courses.py list     shows what is paid"""
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DIST = Path(__file__).resolve().parent.parent / 'dist'
URL = 'https://szrrrqqpmjourdbckojw.supabase.co/storage/v1/object/courses/'
TYPES = {'.html': 'text/html', '.pdf': 'application/pdf'}


def is_open(dist=DIST):
    return re.search(r'const COURSE_PASS_OPEN = (true|false);', (dist / 'plans-config.js').read_text(encoding='utf-8'))[1] == 'true'


def paid(dist=DIST):
    """Everything in the maths, physics and fiche folders is paid, except the files of FREE_COURSES."""
    keys = re.findall(r"'(\w+:[\w:]+)'", re.search(r'FREE_COURSES = \[(.*?)\]', (dist / 'plans-config.js').read_text(encoding='utf-8'), re.S)[1])
    source, free = (dist / 'course.js').read_text(encoding='utf-8'), set()
    for key in keys:
        for path in re.findall(r"'/(cours/[^'?]+)", re.search(rf"'{key}': (\{{.*)", source)[1]):
            free |= {path, f'cours/fiches/Prepago-fiche-{Path(path).stem}.pdf'}
    files = sorted(f.relative_to(dist).as_posix() for folder in ('maths', 'physique', 'fiches') for f in (dist / 'cours' / folder).iterdir())
    missing = free - set(files)
    if not free or missing:
        raise SystemExit(f'Free chapters not found: {sorted(missing) or keys}')
    return [f for f in files if f not in free]


def upload(dist, name, key):
    request = urllib.request.Request(URL + name.removeprefix('cours/'), (dist / name).read_bytes(), method='POST', headers={
        'Authorization': f'Bearer {key}', 'apikey': key, 'x-upsert': 'true', 'Content-Type': TYPES[Path(name).suffix], 'Cache-Control': 'max-age=300'})
    urllib.request.urlopen(request, timeout=60).close()


def publish(dist, send=upload):
    if not is_open(dist):
        print('The course lock is off: every course is published.')
        return
    key = os.environ.get('SUPABASE_SERVICE_KEY')
    if not key:
        raise SystemExit('SUPABASE_SERVICE_KEY is missing: nothing is published.')
    files = paid(dist)
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda name: send(dist, name, key), files))  # an error here stops everything
    for name in files:
        (dist / name).unlink()
    print(f'{len(files)} paid files are in private storage and out of the site.')


if __name__ == '__main__':
    if sys.argv[1:2] == ['publish'] and len(sys.argv) == 3:
        publish(Path(sys.argv[2]))
    elif sys.argv[1:] == ['list']:
        print(*paid(), sep='\n')
    else:
        raise SystemExit(__doc__)
