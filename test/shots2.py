# Zrzuty ekranu trenera i pokazu. python3 test/shots2.py P3 P5 Z2
import subprocess, sys, os
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'test/local-server.mjs'], stdout=subprocess.PIPE, text=True); srv.stdout.readline(); U = 'http://localhost:8090'; O = '/tmp/co'; os.makedirs(O, exist_ok=True)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); err = []
        d = b.new_page(viewport={'width': 1440, 'height': 860}); d.on('pageerror', lambda e: err.append(str(e))); d.goto(U); d.click('[data-m=demo]'); d.wait_for_selector('.dh .scenes'); d.wait_for_timeout(500); d.screenshot(path=O + '/demo.png')
        for s in sys.argv[1:]:
            if d.query_selector('.dh [data-h=list]'): d.click('.dh [data-h=list]')
            d.click(f'.dh [data-s={s}]'); d.wait_for_selector('dialog[open]'); d.wait_for_timeout(200); d.screenshot(path=f'{O}/ask_{s}.png'); d.click('[data-go]'); d.wait_for_timeout(1200); d.screenshot(path=f'{O}/play_{s}.png')
            d.click('.ph [data-p=begin]')
            for _ in range(120):
                if d.query_selector('.ph [data-p=end]'): break
                if d.query_selector('.ph .op:not(:disabled)'):
                    d.wait_for_timeout(400); l = d.query_selector_all('.ph .op:not(:disabled)')
                    if l: l[0].click(); d.click('.ph [data-p=ok]')
                d.wait_for_timeout(250)
            d.wait_for_timeout(600); d.screenshot(path=f'{O}/end_{s}.png'); d.click('.dh [data-h=debrief]'); d.wait_for_selector('.dh .hdeb'); d.wait_for_timeout(400)
            if d.query_selector('.ph [data-p=end]'): d.click('.ph [data-p=end]'); d.click('.ph .gs'); d.wait_for_timeout(700)
            d.screenshot(path=f'{O}/deb_{s}.png'); d.evaluate("document.querySelector('.dh').scrollTop=99999"); d.wait_for_timeout(200); d.screenshot(path=f'{O}/deb2_{s}.png'); d.evaluate("document.querySelector('.dh').scrollTop=0")
        print('błędy', err)
finally: srv.terminate()
