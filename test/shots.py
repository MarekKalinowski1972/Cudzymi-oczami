# Szybkie zrzuty: start, solo, scenka, omówienie, trener. python3 test/shots.py
import subprocess, time, sys
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'test/local-server.mjs'], stdout=subprocess.PIPE, text=True); srv.stdout.readline(); U = 'http://localhost:8090'; O = '/tmp/co'; import os; os.makedirs(O, exist_ok=True)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); err = []
        d = b.new_page(viewport={'width': 1280, 'height': 800}); d.on('pageerror', lambda e: err.append(str(e))); d.goto(U); d.wait_for_selector('.home h1'); d.wait_for_timeout(400); d.screenshot(path=O + '/home_d.png')
        p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); p.on('pageerror', lambda e: err.append(str(e))); p.goto(U); p.wait_for_selector('.home h1'); p.wait_for_timeout(400); p.screenshot(path=O + '/home_m.png', full_page=True)
        p.click('[data-m=solo]'); p.wait_for_selector('.scenes'); p.screenshot(path=O + '/pick.png')
        p.click('[data-s=' + (sys.argv[1] if len(sys.argv) > 1 else 'P3') + ']'); p.wait_for_selector('.intro'); p.wait_for_timeout(300); p.screenshot(path=O + '/intro.png', full_page=True); p.click('[data-p=begin]')
        n = 0
        for _ in range(200):
            if p.query_selector('[data-p=end]'): break
            if p.query_selector('.op:not(:disabled)') and p.query_selector('[data-p=ok]'):
                p.wait_for_timeout(500); n += 1; p.screenshot(path=f'{O}/play{n}.png'); p.query_selector_all('.op:not(:disabled)')[0].click(); p.click('[data-p=ok]'); p.wait_for_timeout(300)
            else: p.wait_for_timeout(200)
        p.wait_for_timeout(500); p.screenshot(path=O + '/end.png'); p.click('[data-p=end]'); p.wait_for_selector('.guess'); p.screenshot(path=O + '/guess.png'); p.click('.gs'); p.wait_for_selector('.deb'); p.wait_for_timeout(300); p.screenshot(path=O + '/deb.png', full_page=True)
        print('przepełnienie', p.evaluate('document.documentElement.scrollWidth'), 'błędy', err)
finally: srv.terminate()
