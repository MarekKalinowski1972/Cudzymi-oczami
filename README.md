# Cudzymi oczami

Minigry decyzyjne. Każda postać patrzy przez soczewkę (schemat, zaburzenie, styl przywiązania, mechanizm obronny, cecha), która zmienia ceny wyborów, słowa partnera i wskaźniki na ekranie. Gracz odgaduje soczewkę dopiero po scence. 15 scenek: praca, związek, młodzi dorośli (po dwie solo, dwie dla par i jedna dla czwórki). 28 soczewek.

## Tryby

- **Prowadzę zajęcia:** trener uruchamia scenkę, gra losowo łączy obecnych w pary lub czwórki. Brakujące miejsca zajmuje komputer.
- **Gramy bez trenera:** pokój z kodem, każdy uruchamia scenki sam, gra szuka mu partnera (po 15 s zastępuje go komputer).
- **Gra z komputerem** i **Pokaz:** jedno urządzenie, bez sieci.

## Zasady

- Żetony akcji płacą za wybory. Cena przez soczewkę (`c`) różni się od zwykłej (`c0`). Najtańsza opcja jest zawsze dostępna.
- Napięcie 0–10. Przy 9 i więcej trudny wybór (cena od 4) zamienia się w najtańszy odruch. W scence „Ręka szybsza od głowy” automatyzm ma własny próg i skutek.
- Punkty do 100: własne wybory 60 (względem najlepszego możliwego wyniku roli), zakończenie 20, odgadnięcie soczewki 20.
- Przemoc zawsze zamyka drogę do dobrego zakończenia. Omówienie mówi wprost o odpowiedzialności i podaje numery pomocy.

## Pliki

| Plik | Zawartość |
|---|---|
| `data/scenes-*.js` | scenki (opis pól na początku każdego pliku) |
| `data/factors.js`, `data/texts.js` | soczewki, pomoc, dopiski „to jeszcze nie diagnoza” |
| `engine.js` | przebieg, automatyzm, punkty, komputer jako partner |
| `net.js` | Supabase, tryb bez sieci, konto autora |
| `app.js`, `styles.css` | ekrany |
| `supabase/cudzymi_oczami.sql` | tabele `co_*`, funkcje pokoi, wpis gry na platformie |
| `config.js` | adres i publiczny klucz projektu Supabase; puste = tylko tryby bez sieci |

Ilustracja scenki: pole „Adres ilustracji” w trybie autora (`img`).

## Testy

`npm install`, `npm test` (zasady, treść i skrypt SQL na prawdziwym PostgreSQL), `npm run balance` (czy każde zakończenie jest osiągalne), `npm run test:e2e` (trener i telefony w Chrome). `npm start` uruchamia całą grę lokalnie.

Emoji: Fluent Emoji (Microsoft, MIT) i Noto Emoji (Google, Apache 2.0) z własnymi ramkami i tłami. Kod QR: qrcode-generator (MIT). Krój: Figtree (OFL).
