"""Prepago photo and carousel publisher. Default mode only validates local files."""
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parent.parent
REPO = 'rayancodexo/prepago'
ACCOUNT = 'prepago.ma'
SITE = 'https://www.prepago.site/instagram/'
VERSION = 'v27.0'
MAX_BYTES = 8_000_000


def require(ok, message):
    if not ok:
        raise ValueError(message)


def jpeg_size(data):
    require(data.startswith(b'\xff\xd8') and data.endswith(b'\xff\xd9') and
            len(data) <= MAX_BYTES, 'Expected a complete JPEG under 8 MB')
    i = 2
    while i + 10 < len(data) and data[i] == 255:
        marker = data[i+1]
        size = int.from_bytes(data[i+2:i+4], 'big')
        if size < 2 or i + size + 2 > len(data):
            break
        if marker in (192, 194):
            h = int.from_bytes(data[i+5:i+7], 'big')
            w = int.from_bytes(data[i+7:i+9], 'big')
            require(data[i+9] == 3 and 320 <= w <= 1440 and h > 0 and
                    0.8 <= w/h <= 1.91, 'Check JPEG size, RGB channels and aspect ratio')
            return w, h
        i += 2 + size
    raise ValueError('Missing JPEG frame')


def queue(items, root=ROOT):
    require(isinstance(items, list), 'Queue must be an array')
    seen, active = set(), []
    for post in items:
        require(isinstance(post, dict) and set(post) == {'id','images','caption','publish_at'},
                'Each entry needs id, images, caption and publish_at')
        key, files, caption = post['id'], post['images'], post['caption']
        require(re.fullmatch('[a-z0-9][a-z0-9-]{0,62}', key) and key not in seen, 'Invalid or reused post ID')
        seen.add(key)
        require(isinstance(caption, str) and caption.strip() and len(caption) <= 2200,
                key + ': use a caption of 1–2200 characters')
        require(isinstance(files, list) and 1 <= len(files) <= 10 and len(set(files)) == len(files),
                key + ': supply 1–10 distinct images')
        dimensions = set()
        for name in files:
            require(re.fullmatch('[a-zA-Z0-9_-]+[.]jpg', name), 'Invalid JPEG filename')
            directory = root/'dist'/'instagram'/key
            path = directory/name
            require(path.resolve() == path, 'Symlinks are not allowed')
            dimensions.add(jpeg_size(path.read_bytes()))
        require(len(dimensions) == 1, key + ': use matching slide dimensions')
        date = post['publish_at']
        if date == 'draft':
            continue
        when = (datetime.min.replace(tzinfo=timezone.utc) if date == 'on_enable'
                else datetime.fromisoformat(date))
        require(when.tzinfo is not None, key + ': timestamp must include Z or an offset')
        active.append((when, post))
    return sorted(active, key=lambda item: item[0])


class NoRedirect(HTTPRedirectHandler):
    # Never forward either bearer token to another host.
    def redirect_request(self, *args):
        return None


def request(url, token=None, body=None, *, form=False, missing_ok=False):
    headers = {'User-Agent': 'prepago-instagram/1'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    payload = None
    if body is not None:
        headers['Content-Type'] = 'application/x-www-form-urlencoded' if form else 'application/json'
        payload = (urlencode(body) if form else json.dumps(body)).encode()
    try:
        with build_opener(NoRedirect).open(Request(url, payload, headers), timeout=25) as res:
            if not token:
                require(res.headers.get_content_type() == 'image/jpeg', 'Site did not serve JPEG')
                return res.read(MAX_BYTES + 1)
            return json.load(res)
    except HTTPError as exc:
        if missing_ok and exc.code == 404:
            return None
        # Log only status and numeric error codes. Never dump tokens or API responses.
        try:
            err = json.load(exc).get('error', {})
            code = int(err.get('code', 0))
            sub = int(err.get('error_subcode', 0))
        except (ValueError, AttributeError, TypeError):
            code = sub = 0
        hint = ' Replace the IG_ACCESS_TOKEN secret.' if code == 190 else ''
        raise RuntimeError(f'{url.split("?")[0]} HTTP {exc.code}, code {code}/{sub}.{hint}') from None
    except (TimeoutError, URLError):
        raise RuntimeError('Network failure contacting ' + url.split('/')[2]) from None


def numeric(value):
    require(re.fullmatch(r'[0-9]+', str(value)), 'Missing or invalid numeric Meta ID')
    return str(value)


class Instagram:
    def __init__(self):
        self.token = os.environ.get('IG_ACCESS_TOKEN')
        require(self.token, 'Set IG_ACCESS_TOKEN in Actions secrets')
        self.direct = os.getenv('IG_LOGIN') == 'instagram'
        require(os.getenv('IG_LOGIN') in (None, '', 'unified', 'facebook', 'instagram'), 'Invalid IG_LOGIN')
        host = 'graph.instagram.com' if self.direct else 'graph.facebook.com'
        self.base = f'https://{host}/{VERSION}/'

    def api(self, endpoint, params=None):
        return request(self.base + endpoint, self.token, params, form=True)

    def verify(self):
        if self.direct:
            profile = self.api('me?fields=user_id,username')
            self.uid = numeric(profile.get('user_id'))
        else:
            self.uid = numeric(os.getenv('IG_USER_ID'))
            profile = self.api(self.uid + '?fields=id,username')
            require(str(profile.get('id')) == self.uid, 'Unexpected Meta account ID')
        require(profile.get('username','').lower() == ACCOUNT, 'Wrong account. Expected @' + ACCOUNT)
        print('Verified @' + ACCOUNT)

    def container(self, **params):
        return numeric(self.api(self.uid + '/media', params).get('id'))

    def ready(self, ids):
        waiting = set(ids)
        for attempt in range(6):
            if attempt:
                time.sleep(30)
            for cid in list(waiting):
                status = self.api(cid + '?fields=status_code').get('status_code')
                if status == 'FINISHED':
                    waiting.remove(cid)
                else:
                    require(status == 'IN_PROGRESS', 'Meta rejected or expired a container. Check media.')
            if not waiting:
                return
        raise RuntimeError('Meta did not finish processing. Nothing published.')

    def prepare(self, urls, caption):
        if len(urls) == 1:
            parent = self.container(image_url=urls[0], caption=caption)
        else:
            children = [self.container(image_url=u, is_carousel_item='true') for u in urls]
            self.ready(children)
            parent = self.container(media_type='CAROUSEL', children=','.join(children), caption=caption)
        self.ready([parent])
        return parent

    def publish(self, parent):
        return numeric(self.api(self.uid + '/media_publish', {'creation_id':parent}).get('id'))


class Ledger:
    """Create-only Git refs survive runner restarts. Reserve before the irreversible call."""
    def __init__(self):
        self.sha = os.environ['GITHUB_SHA']
        self.token = os.environ['GH_TOKEN']
        require(os.environ.get('GITHUB_REPOSITORY') == REPO and
                os.environ.get('GITHUB_REF') == 'refs/heads/main', 'Publish only from main')

    def git(self, endpoint, data=None, missing=False):
        return request('https://api.github.com/repos/' + REPO + '/git/' + endpoint,
                       self.token, data, missing_ok=missing)

    def exists(self, key):
        return self.git('ref/tags/instagram/' + key, missing=True) is not None

    def mark(self, key):
        self.git('refs', {'ref':'refs/tags/instagram/' + key, 'sha':self.sha})

    def reserve(self, key):
        require(self.git('ref/heads/main')['object']['sha'] == self.sha, 'Main changed. Run again.')
        self.mark('reserved/' + key)


def media(post):
    urls = []
    for name in post['images']:
        relative = post['id'] + '/' + name
        url = SITE + relative
        require(request(url) == (ROOT/'dist'/'instagram'/relative).read_bytes(),
                'Live image differs from checkout. Wait for Pages or use a fresh ID.')
        urls.append(url)
    return urls


def process(posts, now, ledger, instagram, get_media=media):
    for when, post in posts:
        key = post['id']
        if when > now:
            break
        if ledger.exists('published/' + key):
            continue
        require(not ledger.exists('reserved/' + key), key + ': previous attempt uncertain. Inspect Instagram before retrying.')
        instagram.verify()
        parent = instagram.prepare(get_media(post), post['caption'])
        ledger.reserve(key)
        print(f'Reserved {key}, container {parent}. Do not retry an uncertain result.', flush=True)
        result = instagram.publish(parent)
        print(f'Published {key}, media ID {result}', flush=True)
        ledger.mark('published/' + key)
        return result
    print('No due posts.')


def main(mode):
    items = json.loads((ROOT/'instagram'/'queue.json').read_text(encoding='utf-8'))
    posts = queue(items)
    print(f'Validated {len(items)} posts, {len(posts)} non-drafts.')
    if mode == 'validate':
        return
    if mode == 'check':
        Instagram().verify()
        for _, post in posts:
            media(post)
        print('Live images verified. No publishing requests made.')
        return
    require(mode == 'publish', 'Unknown mode')
    process(posts, datetime.now(timezone.utc), Ledger(), Instagram())


if __name__ == '__main__':
    try:
        main(sys.argv[1] if len(sys.argv)>1 else 'validate')
    except (ValueError, RuntimeError, OSError, KeyError, TypeError) as exc:
        sys.exit(str(exc))
