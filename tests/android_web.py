"""Smoke-test the actual APK payload in isolated Chromium using python-playwright."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(browser, url):
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True,
                            is_mobile=True, device_scale_factor=2, locale='pt-BR')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('dialog', lambda dialog: dialog.accept())
    page.add_init_script("""window.FashionAndroid={version:()=>'1.0.0',exportSave:data=>window.backup=data};
                            localStorage.setItem('fashionFactoryAudio01','muted');""")
    page.goto(url)
    run = page.evaluate
    page.add_script_tag(url=url+'shop-lab.js')
    run('Intro.finish()')
    page.locator('[data-sex="female"]').tap()
    pad = page.locator('#joystick').bounding_box()
    cdp = page.context.new_cdp_session(page)
    pos = run('S.player.x')
    touch = {'x':pad['x']+pad['width']*.84, 'y':pad['y']+pad['height']/2, 'id':1}
    cdp.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':[touch]})
    page.wait_for_function('x=>S.player.x>x', arg=pos)
    cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd', 'touchPoints':[]})
    assert run('joy.x===0 && joy.y===0')
    run('suspendGame()')
    elapsed = run('S.playTime')
    page.wait_for_timeout(180)
    assert elapsed == run('S.playTime')
    run('resumeGame()')
    page.wait_for_function('t=>S.playTime>t', arg=elapsed)
    money = run('S.money')
    page.locator('#buyMoney').tap()
    page.locator('#coinScreen .backups button').first.tap()
    assert run('S.money') == money + 100
    assert run("""()=>{const order={product:'cash_500',token:'lab-abc',state:'PENDING'};
        if(ShopLab.deliver(order))return false;
        order.state='PURCHASED';
        SaveSystem.writable=false; const failed=ShopLab.deliver(order); SaveSystem.writable=true;
        return !failed && ShopLab.deliver(order) && !ShopLab.deliver(order);}""")
    assert run('S.money') == money+600
    page.locator('#coinScreen .backups button').nth(2).tap()
    assert run('document.querySelectorAll("#coinScreen .backups button").length') == 2
    page.locator('#closeCoins').tap()
    run('Settings.open()')
    page.locator('#settingsBody .backups button').first.tap()
    backup = run('window.backup')
    run('S.money=811;save()')
    with page.expect_navigation(wait_until='domcontentloaded'):
        page.locator('#settings input').set_input_files(dict(name='save.json',mimeType='application/json',buffer=backup.encode()))
    run('Intro.finish()')
    page.add_script_tag(url=url+'shop-lab.js')
    assert run('S.money') == money+600
    assert run('JSON.parse(localStorage[SAVE_KEY+".beforeImport.1"]).money') == 811
    assert not run("ShopLab.deliver({product:'cash_500',token:'lab-abc',state:'PURCHASED'})")
    run('Ads.ready=true;Ads.rewardedProvider=async()=>false;Ads.open("cash");Ads.watch()')
    page.wait_for_function('!Ads.busy')
    assert run('S.money') == money+600
    run('Ads.rewardedProvider=async()=>true;Ads.open("cash");Ads.watch();Ads.watch()')
    page.wait_for_function('!Ads.busy')
    assert run('S.money-CONFIG.adReward') == money+600
    for width,height in [(640,360),(844,390),(1280,800),(1600,1000)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function('w=>CW===w',arg=width)
        assert run('canvas.width*canvas.height') < 2564000
        assert run('document.documentElement.scrollWidth<=innerWidth')
        print(width,height,run('[canvas.width,canvas.height]'))
    print('Average render callbacks/s on host', run("""async()=>{const start=await new Promise(requestAnimationFrame);
        for(let i=0;i<59;i++)await new Promise(requestAnimationFrame);
        return Math.round(60000/((await new Promise(requestAnimationFrame))-start));}"""))
    assert not errors, errors[:4]
    page.close()


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('apk',type=Path)
    parser.add_argument('--chromium')
    args=parser.parse_args()
    with TemporaryDirectory() as folder, ZipFile(args.apk) as apk, sync_playwright() as pw:
        apk.extractall(folder,[name for name in apk.namelist() if name.startswith('assets/web/')])
        handler=functools.partial(QuietHandler,directory=str(Path(folder)/'assets/web'))
        with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(executable_path=args.chromium)
            exercise(browser,'http://127.0.0.1:%s/'%server.server_port)
            browser.close()
            server.shutdown()
            print('APK web smoke test OK')
