#!/usr/bin/env python3
"""Build Minigolf World from source.

    python3 build.py

Reads shell.html, every image in assets/ and every module in src/ (in file-name
order), and writes three pages into dist/:

  minigolf-world.html  the page exactly as published as a Claude artifact
                       (no <html>/<head>/<body>: Claude adds those, plus the
                       cloud save that the artifact runtime provides)
  standalone.html      the same game as an ordinary web page; open it in any
                       browser, no install or server needed
  web/                 a folder ready to upload to any static host (GitHub
                       Pages, Netlify, Cloudflare Pages...). It adds an app
                       manifest, home-screen icons and an offline service
                       worker, so on iPhone you can "Add to Home Screen" and
                       play it full screen like an app.

Only the Python standard library is needed.
"""
import base64, hashlib, json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, ASSETS, DIST = (os.path.join(HERE, d) for d in ('src', 'assets', 'dist'))

# The page wrapper Claude puts around an artifact. The standalone pages use the
# same small reset so the game lays out exactly as it does inside Claude.
RESET = (':root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);'
         'padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}'
         'body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}'
         'img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}')

HEAD_STANDALONE = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
                   '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
                   '<meta name="theme-color" content="#113f47">'
                   '<meta name="description" content="Build mini golf courses across eight themed worlds, then putt them yourself.">'
                   '<!--extra--><style>' + RESET + '</style>\n')

HEAD_WEB_EXTRA = ('<meta name="apple-mobile-web-app-capable" content="yes">'
                  '<meta name="mobile-web-app-capable" content="yes">'
                  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
                  '<meta name="apple-mobile-web-app-title" content="Minigolf">'
                  '<link rel="manifest" href="manifest.webmanifest">'
                  '<link rel="apple-touch-icon" href="icons/icon-180.png">'
                  '<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">'
                  '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">')

SW_REGISTER = ("<script>if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))"
               "addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));</script>\n")


def as_document(page, extra=''):
    """Wrap the artifact page in a full HTML document. The page opens with its
    <title>, font links and stylesheet; those move into <head>."""
    cut = page.index('</style>') + len('</style>')
    return (HEAD_STANDALONE.replace('<!--extra-->', extra) + page[:cut] + '\n</head><body>'
            + page[cut:] + '</body></html>\n')


def read(path, mode='r'):
    with open(path, mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f:
        return f.read()


def write(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb' if isinstance(data, bytes) else 'w', **({} if isinstance(data, bytes) else {'encoding': 'utf-8'})) as f:
        f.write(data)


def artifact_page():
    """The single-file page: shell + inlined images + every module."""
    assets = {}
    for name in sorted(os.listdir(ASSETS)):
        if name.endswith('.webp'):
            b64 = base64.b64encode(read(os.path.join(ASSETS, name), 'rb')).decode('ascii')
            assets[name[:-5]] = 'data:image/webp;base64,' + b64
    modules = [read(os.path.join(SRC, n)) for n in sorted(os.listdir(SRC)) if n.endswith('.js')]
    js = '\n'.join(modules)
    page = read(os.path.join(HERE, 'shell.html'))
    assert '/*__ASSETS__*/' in page and '/*__GAME__*/' in page, 'shell.html is missing a placeholder'
    page = page.replace('/*__ASSETS__*/', 'const ASSETS=' + json.dumps(assets, separators=(',', ':')) + ';')
    page = page.replace('/*__GAME__*/', js)
    return page, len(assets), len(modules), len(js.encode())


def main():
    page, n_assets, n_modules, js_bytes = artifact_page()
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    write(os.path.join(DIST, 'minigolf-world.html'), page)
    write(os.path.join(DIST, 'standalone.html'), as_document(page))
    web = os.path.join(DIST, 'web')
    document = as_document(page, HEAD_WEB_EXTRA + SW_REGISTER)
    write(os.path.join(web, 'index.html'), document)
    pwa = os.path.join(HERE, 'pwa')
    if os.path.isdir(pwa):
        digest = hashlib.sha256(document.encode('utf-8'))
        worker = None
        for root, directories, files in os.walk(pwa):
            directories.sort()
            for filename in sorted(files):
                source = os.path.join(root, filename)
                rel = os.path.relpath(source, pwa)
                data = read(source, 'rb')
                digest.update(rel.replace(os.sep, '/').encode('utf-8') + b'\0' + data)
                if rel == 'sw.js':
                    worker = data.decode('utf-8')
                else:
                    write(os.path.join(web, rel), data)
        if worker is not None:
            write(os.path.join(web, 'sw.js'),
                  worker.replace('__MINIGOLF_BUILD__', digest.hexdigest()[:16]))
    print(f'modules {n_modules}  assets {n_assets}  js {js_bytes:,} bytes')
    for rel in ('minigolf-world.html', 'standalone.html', 'web/index.html'):
        print(f'  dist/{rel:22s} {os.path.getsize(os.path.join(DIST, rel)):,} bytes')


if __name__ == '__main__':
    sys.exit(main())
