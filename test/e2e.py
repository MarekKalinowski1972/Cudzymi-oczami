# Trener i telefony na prawdziwym skrypcie SQL. python3 test/e2e.py
import subprocess, json, urllib.request
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'test/local-server.mjs'], stdout=subprocess.PIPE, text=True); srv.stdout.readline(); U = 'http://localhost:8090'
sql = lambda q: json.loads(urllib.request.urlopen(urllib.request.Request(U + '/_sql', q.encode())).read())
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); err = []
        def page(w, hh, url=U):
            p = b.new_context(viewport={'width': w, 'height': hh}).new_page(); p.on('pageerror', lambda e: err.append(str(e))); p.on('console', lambda m: err.append(m.text) if m.type == 'error' and '400' not in m.text and 'DISCONNECTED' not in m.text and '404' not in m.text else 0); p.goto(url); p.wait_for_selector('.home h1'); return p
        fits = lambda p, n: (p.evaluate('document.documentElement.scrollWidth<=innerWidth') or err.append('przepełnienie ' + n))
        def step(p):
            if p.query_selector('.play [data-p=end]'): p.click('.play [data-p=end]'); return
            if p.query_selector('.guess .gs'): p.click('.guess .gs'); p.wait_for_selector('.deb'); return
            l = p.query_selector_all('.op:not(:disabled)')
            if l: l[len(l) // 2].click(); p.click('.ops [data-p=ok]')
        def finish(ps, n=260):
            for _ in range(n):
                left = [p for p in ps if not p.query_selector('.deb')]
                if not left: return
                for p in left:
                    try: step(p)
                    except Exception as e:
                        if 'not attached' not in str(e) and 'detached' not in str(e) and 'Timeout' not in str(e): raise
                    fits(p, 'scenka')
                ps[0].wait_for_timeout(150)
            raise SystemExit('scenka się nie skończyła: ' + str([p.inner_text('body')[:300] for p in ps]))
        h = page(1280, 800); h.click('[data-m=host]'); h.wait_for_selector('.bigcode'); code = h.inner_text('.bigcode').strip()
        ph = []
        for n in ['Ala', 'Bo', 'Cyd']:
            p = page(390, 844, U + '/?k=' + code); assert p.input_value('[name=k]') == code; p.fill('[name=n]', n); p.click('.join .main'); p.wait_for_selector('.pick'); ph.append(p)
        assert 'podporządkowanie' not in ph[0].inner_text('.scenes').lower(), 'gracz nie widzi, czego dotyczy scenka'
        h.wait_for_function("document.querySelectorAll('ul.who li').length===3")
        # Ktoś dołącza dokładnie wtedy, gdy trener naciska scenkę: dotknięcie nie ginie.
        x = h.query_selector('[data-s=P3]').bounding_box(); h.mouse.move(x['x'] + 40, x['y'] + 40); h.mouse.down(); late = page(390, 844, U + '/?k=' + code); late.fill('[name=n]', 'Dan'); late.click('.join .main'); late.wait_for_selector('.pick'); h.wait_for_timeout(2200); h.mouse.up(); h.wait_for_selector('dialog[open] [data-go]'); h.click('dialog [data-x]'); h.wait_for_function("document.querySelectorAll('ul.who li').length===4"); h.click('ul.who li:last-child button'); h.wait_for_function("document.querySelectorAll('ul.who li').length===3"); late.wait_for_selector('.home h1'); late.close()
        # Scenka dla par przy trzech osobach: ktoś gra z komputerem.
        h.click('[data-s=P3]'); assert 'Jedno miejsce zajmie komputer' in h.inner_text('dialog'); h.click('[data-go]'); h.wait_for_selector('.hplay'); assert h.inner_text('.games').count('komputer') == 1
        for p in ph: p.wait_for_selector('.intro')
        # Ruch partnera nie odświeża ekranu startowego ani nie zmienia pokazanego napięcia.
        first = [p for p in ph if 'Grasz: Renata' in p.inner_text('.intro')]; other = [p for p in ph if 'Grasz: Olek' in p.inner_text('.intro')]
        if other and first:
            for p in other: p.evaluate("document.querySelector('.intro').dataset.t='1'"); p.nap = p.get_attribute('.intro .nap', 'aria-label')
            for p in first: p.click('[data-p=begin]'); p.click('.op'); p.click('[data-p=ok]')
            h.wait_for_timeout(3500)
            for p in other: assert p.get_attribute('.intro', 'data-t') == '1' and p.get_attribute('.intro .nap', 'aria-label') == p.nap, 'ekran startowy się odświeżył'
        for p in ph:
            if p.query_selector('[data-p=begin]'): p.click('[data-p=begin]')
        finish(ph); h.wait_for_function("document.querySelector('.count').textContent.includes('2 z 2')"); print('para i osoba z komputerem: OK')
        h.click('[data-h=debrief]'); h.wait_for_selector('.hdeb'); fits(h, 'omówienie'); h.click('[data-h=step][data-i="3"]'); assert 'Olek' in h.inner_text('.turn'); h.click('[data-h=lensinfo]'); h.wait_for_selector('dialog[open]'); h.click('[data-x]')
        s0 = sql('select sum(score) s, count(*) n from co_players')[0]; assert s0['s'] > 0
        for p in ph: p.click('[data-p=quit]'); p.wait_for_selector('.pick'); assert 'omówienie' in p.inner_text('.pick').lower()
        # Scenka czteroosobowa: jedna osoba odmawia, jej miejsce zajmuje komputer. Druga traci połączenie.
        h.click('[data-h=list]'); h.click('[data-fk=M]'); h.click('[data-s=M5]'); h.click('[data-go]'); h.wait_for_selector('.hplay')
        for p in ph: p.wait_for_selector('.intro')
        ph[0].click('.lnk[data-p=quit]'); ph[0].wait_for_selector('.pick'); assert 'Dołącz do scenki' in ph[0].inner_text('.pick'); ph[1].context.set_offline(True); sql("update co_players set seen_at=now()-interval '50 seconds' where name='Bo'")
        ph[2].click('[data-p=begin]'); finish([ph[2]]); ph[1].context.set_offline(False); print('odmowa i utrata połączenia: OK')
        ph[1].reload(); ph[1].click('[data-m=replay]'); ph[1].wait_for_selector('.play,.intro,.guess'); 
        # Trójka: dokładnie trzy osoby, bez komputera.
        h.click('[data-h=list]') if h.query_selector('[data-h=list]') else 0; h.wait_for_selector('[data-ft="3"]'); h.click('[data-fk=""]'); h.click('[data-ft="3"]'); assert h.locator('.scenes [data-s]').count() == 3; h.click('[data-ft=""]'); h.click('[data-s=Z14]'); h.click('[data-go]'); h.wait_for_selector('.hplay'); assert 'komputer' not in h.inner_text('.games')
        for p in ph:
            p.wait_for_function("document.querySelector('.intro')&&document.querySelector('.intro').innerText.includes('Klucz na wszelki')")
            if p.query_selector('[data-p=begin]'): p.click('[data-p=begin]')
        finish(ph); h.wait_for_function("document.querySelector('.count').textContent.includes('1 z 1')"); h.click('[data-h=debrief]'); h.wait_for_selector('.hdeb'); fits(h, 'omówienie trójki'); print('trójka: OK')
        # Gra swobodna: dwie osoby szukają partnera i trafiają do jednej scenki.
        [(p.click('[data-p=quit]'), p.wait_for_selector('.pick')) for p in ph]; ph[0].click('[data-s=Z3]'); ph[0].wait_for_selector('.eyes'); ph[2].click('[data-s=M3]'); ph[2].wait_for_selector('.intro'); ph[0].wait_for_selector('.intro'); assert 'Wieczór osobno' in ph[2].inner_text('.intro')
        for p in (ph[0], ph[2]): p.click('[data-p=begin]')
        finish([ph[0], ph[2]]); assert '(Cyd)' in ph[0].inner_text('.deb'); print('gra swobodna w parze: OK')
        # Pokój bez trenera: założyciel uruchamia scenkę wszystkim.
        f = page(390, 844); f.click('[data-m=free]'); f.fill('dialog [name=n]', 'Ewa'); f.click('dialog .main'); f.wait_for_selector('.pick'); k = f.inner_text('.pick h1').split()[-1]; g = page(390, 844, U + '/?k=' + k); g.fill('[name=n]', 'Fil'); g.click('.join .main'); g.wait_for_selector('.pick'); f.wait_for_function("document.querySelector('.pick p b').textContent==='2'"); f.click('[data-p=all]'); f.click('dialog [data-s=Z4]'); f.wait_for_selector('.intro'); g.wait_for_selector('.intro')
        for p in (f, g): p.click('[data-p=begin]')
        finish([f, g]); print('pokój bez trenera: OK')
        # Wszystkie scenki solo z komputerem, oba kierunki opcji.
        s = page(390, 844); s.click('[data-m=solo]')
        for i in [x['id'] for x in s.evaluate('SCENES.map(s=>({id:s.id}))')]: s.click(f'[data-s={i}]'); s.wait_for_selector('.intro'); fits(s, i); s.click('[data-p=begin]'); finish([s]); fits(s, i + ' omówienie'); s.click('[data-p=quit]'); s.wait_for_selector('.pick')
        s.click('[data-fk=""]') if s.query_selector('[data-fk=""]') else 0; n = s.inner_text('.pick'); assert n.count('już była') == 63, n.count('już była'); print('63 scenki z komputerem: OK')
        l = page(1280, 800); l.click('[data-m=lib]'); l.click('[data-s=P1]'); assert 'Nadmierne wymagania' in l.inner_text('dialog'); l.click('[data-x]'); l.click('[data-l=tab][data-k=f]'); l.click('[data-fx=podp]'); l.click('[data-x]'); l.click('[data-l=in]'); assert 'Konto autora' in l.inner_text('dialog')
        print('błędy:', err or 'brak')
finally: srv.terminate()
