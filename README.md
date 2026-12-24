# Cudzymi oczami

Minigry decyzyjne. Każda postać patrzy przez soczewkę (schemat, zaburzenie, styl przywiązania, mechanizm obronny, cecha), która zmienia ceny wyborów, słowa partnera i wskaźniki na ekranie. Gracz odgaduje soczewkę dopiero po scence. 54 scenki: praca, związek, młodzi dorośli (w każdej kategorii 8 solo, 7 dla par, 1 dla trójki i 2 dla czwórki). 91 soczewek.

## Tryby

- **Prowadzę zajęcia:** trener uruchamia scenkę, gra losowo łączy obecnych w pary, trójki lub czwórki. Brakujące miejsca zajmuje komputer.
- **Gramy bez trenera:** pokój z kodem, każdy uruchamia scenki sam, gra szuka mu partnera (po 15 s zastępuje go komputer).
- **Gra z komputerem** i **Pokaz:** jedno urządzenie, bez sieci.

## Zasady

- Żetony akcji płacą za wybory. Cena przez soczewkę (`c`) różni się od zwykłej (`c0`). Najtańsza opcja jest zawsze dostępna, a na każdym kroku stać gracza na co najmniej dwie (`node tools/forced.js`).
- Napięcie 0–10. Przy 9 i więcej trudny wybór (cena od 4) zamienia się w najtańszy odruch. Niektóre opcje mają własny automatyzm (`auto`): próg napięcia i skutek. `soft: 1` oznacza odruch, który nie zamyka drogi do dobrego zakończenia, a `why` to jego wyjaśnienie w omówieniu.
- Punkty do 100: własne wybory 60 (względem najlepszego możliwego wyniku roli), zakończenie 20, odgadnięcie soczewki 20.
- Przemoc zawsze zamyka drogę do dobrego zakończenia. Omówienie mówi wprost o odpowiedzialności i podaje numery pomocy.

## Pliki

| Plik | Zawartość |
|---|---|
| `data/scenes-*.js` | scenki (opis pól na początku każdego pliku) |
| `data/third.js` | czyny w trzeciej osobie, tak jak widzi je partner i trener |
| `data/factors.js`, `data/factors2.js`, `data/factors3.js`, `data/texts.js` | soczewki, pomoc, dopiski „to jeszcze nie diagnoza” |
| `engine.js` | przebieg, automatyzm, punkty, komputer jako partner |
| `net.js` | Supabase, tryb bez sieci, konto autora |
| `app.js`, `styles.css` | ekrany |
| `supabase/cudzymi_oczami.sql` | tabele `co_*`, funkcje pokoi, wpis gry na platformie |
| `config.js` | adres i publiczny klucz projektu Supabase; puste = tylko tryby bez sieci |

Ilustracja scenki: pole „Adres ilustracji” w trybie autora (`img`).

`data/scenes-cialo.js` to scenki o stanie ciała, przewadze, pociągu i reakcji świadka. Soczewki takie jak senność czy głód to chwilowe stany, a nie cechy. Libido występuje tylko w scence dla dorosłych (Z18), z ostrzeżeniem i możliwością pominięcia, a nacisk po odmowie zawsze zamyka drogę do dobrego zakończenia. Kolory kategorii i ikony są takie same jak w Atlasie umysłu i na kartach.

`data/scenes-grupa.js` i `data/factors4.js` dodają substancje, wpływ grupy, nawyk i kompetencje. To stany, sytuacje albo rzeczy, których można się nauczyć, a nie cechy. Pole `plus` oddaje żetony, gdy postać znajduje sojusznika. Prowadzenie po alkoholu, cios i zostawienie pijanej osoby bez opieki zawsze zamykają drogę do dobrego zakończenia. W omówieniu są numery pomocy.

## Testy

`npm install`, `npm test` (zasady, treść i skrypt SQL na prawdziwym PostgreSQL), `npm run balance` (czy każde zakończenie jest osiągalne), `node tools/tune.js P6 …` (propozycja liczby żetonów), `npm run test:e2e` (trener i telefony w Chrome). `npm start` uruchamia całą grę lokalnie.

Emoji: Fluent Emoji (Microsoft, MIT) i Noto Emoji (Google, Apache 2.0) z własnymi ramkami i tłami. Kod QR: qrcode-generator (MIT). Krój: Figtree (OFL).
