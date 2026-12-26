"""Check discovery, local destinations, structured metadata and guide layouts."""
import json, re, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit
from qa import Site, DIST
root=Path(DIST)
urls=[n.text for n in ET.parse(root/'sitemap.xml').iterfind('.//{*}loc')]
titles=set()
descriptions=set()
with Site() as site:
    for url in urls:
        assert url.startswith('https://www.prepago.site/')
        path=urlsplit(url).path
        src=(root/path.strip('/')/'index.html').read_text()
        assert 'content="noindex' not in src and f'rel="canonical" href="{url}"' in src
        assert 'Content-Security-Policy' in src and 'property="og:image"' in src
        assert json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',src)[1])['@graph']
        titles.add(re.search('<title>(.*?)</title>',src)[1])
        descriptions.add(re.search('name="description" content="([^"]+)',src)[1])
        for link in re.findall('(?:href|src)="(/[^"]*)"',src):
            target=root/urlsplit(link).path.lstrip('/')
            assert target.exists(),(path,link)
        if 'class="guide"' in src or path=='/':
            p,issues=site.open(path,'phone',{'mode':'signed-out'},wait=120)
            for w in [320,360,375,390,412,430,768,1024,1280,1440,1920]:
                p.set_viewport_size({'width':w,'height':810})
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,w)
            assert not issues,issues
            p.context.close()
        print(path)
assert len(titles)==len(descriptions)==len(urls)
