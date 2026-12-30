"""Disposable Playwright context. Run against the static CrazyGames build."""
import argparse
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:8292/')
parser.add_argument('--browser', choices=['chromium', 'webkit', 'firefox'], default='chromium')
parser.add_argument('--executable')
parser.add_argument('--mobile', action='store_true')
parser.add_argument('--blocked-storage', action='store_true')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = getattr(pw, args.browser).launch(executable_path=args.executable)
    print(args.browser, browser.version)
    page = browser.new_page(viewport={'width': 1920, 'height': 1080}, locale='en-US',
                            is_mobile=args.mobile, has_touch=args.mobile)
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    if args.blocked_storage:
        page.add_init_script("""Object.defineProperty(window,'localStorage',
            {get(){throw new DOMException('Blocked','SecurityError')}})""")
    html = f"""
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <body style="margin:0"><iframe style="border:0" width="800" height="450"
        sandbox="allow-scripts allow-same-origin allow-downloads" src="{args.url}"></iframe>
        <button>Outside</button></body>""".encode()
    class Host(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(html)
    server = HTTPServer(('127.0.0.1', 0), Host)
    Thread(target=server.serve_forever, daemon=True).start()
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    frame = page.frames[1]
    ev = frame.evaluate
    def press(selector):
        target = frame.locator(selector)
        target.tap() if args.mobile else target.click()
    print('Loaded', errors[:4])
    assert ev('GamePlatform.name==="crazygames" && Ads.disabled && !document.querySelector("#coinScreen,#adScreen,#buyMoney")')
    assert ev('I18n.lang') == 'en'
    ev('Intro.finish()')
    press('[data-sex=female]')
    if not args.mobile:
        x = ev('S.player.x')
        page.keyboard.down('d')
        page.wait_for_timeout(400)
        page.keyboard.up('d')
        assert ev('S.player.x') > x
        page.locator('button').click()
        frame.wait_for_function('suspended')
        elapsed = ev('S.playTime')
        page.wait_for_timeout(250)
        assert ev('S.playTime') == elapsed
        frame.locator('body').click(position={'x': 310, 'y': 275})
        frame.wait_for_function('!suspended')
    ev('S.money=2000;save();I18n.missing.clear()')
    press('#skins')
    frame.wait_for_function('document.querySelector("#accessory-pirata")')
    assert 'In-game cash' in frame.locator('.freeNotice').inner_text()
    assert 'R$' not in frame.locator('#skinContent').inner_text()
    for w, h in [(844,390),(907,510),(1216,684),(1077,606),(821,462),(1366,768),
                 (1920,1080),(1536,864),(1280,720),(1080,607),(800,450)]:
        page.locator('iframe').evaluate('(el,[w,h])=>{el.width=w;el.height=h}', [w,h])
        frame.wait_for_function('w=>innerWidth===w', arg=w)
        assert ev("""()=>{let r=document.querySelector('.wardrobeModal').getBoundingClientRect();
             return r.left>=-1&&r.top>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1}"""), (w,h)
    if args.screenshot:
        page.screenshot(path=args.screenshot, clip={'x':0,'y':0,'width':800,'height':450})
    press('#accessory-pirata')
    assert 'Buy ' in frame.locator('dialog').inner_text()
    press('dialog button:first-of-type')
    frame.locator('dialog').wait_for(state='detached')
    assert ev('S.money===2000&&!S.skinState.owned.includes("pirata")')
    press('#accessory-pirata')
    press('dialog button:last-of-type')
    frame.wait_for_function('S.money===500 && S.skinState.equipped.female.head==="pirata"')
    press('#accessory-pirata')
    assert ev('S.money===500 && !S.skinState.equipped.female.head')
    ev('I18n.setLanguage("pt");Skins.render()')
    press('#accessory-pirata')
    press('#accessory-tiara_real')
    assert ev('S.money===500 && S.skinState.owned.includes("pirata") && !S.skinState.owned.includes("tiara_real")')
    assert ev('[...I18n.missing]') == [], ev('[...I18n.missing]')
    press('#closeSkins')
    if args.blocked_storage:
        assert ev('!!document.querySelector(".cgStorage")')
        payload = ev('SaveBackup.encode(S)').encode()
        ev('S.money=123;save()')
        press('#preferences')
        frame.locator('#settings input').set_input_files(
            {'name':'game.json','mimeType':'application/json','buffer':payload})
        press('dialog button:last-of-type')
        frame.wait_for_function('S.money===500 && !paused')
        assert ev('JSON.parse(GamePlatform.storage().getItem(SAVE_KEY+".beforeImport.1")).money===123')
    else:
        page.reload()
        ev = page.frames[1].evaluate
        assert ev('S.money===500 && S.skinState.equipped.female.head==="pirata"')
    assert not errors, errors[:6]
    print('OK')
    browser.close()
