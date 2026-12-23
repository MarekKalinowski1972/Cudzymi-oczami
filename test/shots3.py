# Zrzuty wybranych scenek na telefonie: python3 test/shots3.py P7 Z8 ...
import subprocess, sys, os
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'test/local-server.mjs'], stdout=subprocess.PIPE, text=True); srv.stdout.readline(); O = '/tmp/co3'; os.makedirs(O, exist_ok=True)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5); p.goto('http://localhost:8090'); p.click('[data-m=solo]'); p.wait_for_timeout(300); p.screenshot(path=O + '/list.png')
        for i in sys.argv[1:]:
            p.click(f'[data-s={i}]'); p.wait_for_selector('.intro'); p.wait_for_timeout(300); p.screenshot(path=f'{O}/{i}_0.png'); p.click('[data-p=begin]'); n = 0
            for _ in range(300):
                if p.query_selector('[data-p=end]'): break
                l = p.query_selector_all('.op:not(:disabled)')
                if l and p.query_selector('[data-p=ok]'): p.wait_for_timeout(300); n += 1; p.screenshot(path=f'{O}/{i}_{n}.png'); l[-1 if n % 2 else 0].click(); p.click('[data-p=ok]'); p.wait_for_timeout(200)
                else: p.wait_for_timeout(150)
            p.wait_for_timeout(300); p.screenshot(path=f'{O}/{i}_end.png'); p.click('[data-p=end]'); p.wait_for_selector('.guess'); p.wait_for_timeout(200); p.screenshot(path=f'{O}/{i}_guess.png'); p.click('.gs'); p.wait_for_selector('.deb'); p.wait_for_timeout(300); p.screenshot(path=f'{O}/{i}_deb.png', full_page=True); p.click('[data-p=quit]'); p.wait_for_selector('.pick')
finally: srv.terminate()
