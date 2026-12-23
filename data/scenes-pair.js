/* Scenki dla par. steps: {a: kto mówi (0/1), opts}. 
   o(tekst, koszt, koszt dla innych, zmiana własnego napięcia, wartość 0–3, co podpowiada głowa, co zobaczy partner, mina widziana, wzrost napięcia partnera, mina prawdziwa) */
(() => {
  const o = (t, c, c0, n, v, r, as, af, an, f) => ({ t, c, c0, n, v, r, as: { t: as, f: af, n: an }, f: f || 'n' });
  window.SCENES.push(
    { id: 'P3', k: 'P', type: 'pair', title: '„Możesz dziś zostać dłużej?”', problem: 'Prośba, która brzmi jak groźba: podporządkowanie i projekcja', q: ['Czy Olek w ogóle wiedział, że może odmówić?', 'Skąd Renata wzięła złość, którą widziała u Olka?', 'Jak prosić, żeby „nie” było możliwe?'],
      roles: [
        { name: 'Renata', who: 'kierowniczka zespołu', f: 'proj', tok: 11, nap: 6, intro: 'Od rana jesteś wściekła: klient przesunął termin na jutro, a dyrektor powiedział „jakoś to ogarnijcie”. Ktoś musi zostać do siódmej. Idziesz do Olka.', goal: 'Dopilnuj, żeby praca była zrobiona, i zachowaj dobry zespół.', sees: [{ l: 'Złość Olka', v: 80, real: 10 }] },
        { name: 'Olek', who: 'specjalista, pracuje tu od roku', f: 'podp', tok: 14, nap: 3, intro: 'Po pracy masz odebrać siostrę z dworca. Przyjeżdża pierwszy raz od pół roku. Szefowa idzie w Twoją stronę.', goal: 'Odbierz siostrę i nie zepsuj relacji z szefową.', sees: [{ l: 'Ryzyko zwolnienia za odmowę', v: 75, real: 1 }] }],
      steps: [
        { a: 0, opts: [
          o('„Klient przesunął termin na jutro. Możesz zostać do siódmej? Jeśli nie, szukam dalej”.', 4, 1, 0, 3, 'Będzie się wykręcać, widać po minie.', '„Klient czeka do jutra. Zostajesz do siódmej. Chyba że mam poszukać kogoś na twoje miejsce”.', 'a', 2),
          o('„Potrzebuję cię dziś do siódmej”.', 1, 1, 0, 1, 'Krótko, bo i tak zacznie marudzić.', '„Do siódmej. I nie chcę słyszeć, że masz plany”.', 'a', 3),
          o('„Mam nadzieję, że dziś nikt nie będzie patrzył na zegarek”.', 0, 3, 1, 0, 'Niech wie, że to widzisz.', '„Zobaczymy, komu tu naprawdę zależy na pracy. Ja sobie zapisuję”.', 'c', 4, 'a')] },
        { a: 1, opts: [
          o('„Mogę do szóstej, potem odbieram siostrę z dworca”.', 6, 2, 1, 3, 'Powie, że nie można na Tobie polegać.', '„Do szóstej. Później mam ważniejsze rzeczy niż ta firma”.', 'c', 2),
          o('„Co dokładnie jest do zrobienia?”', 3, 1, 0, 2, 'Pomyśli, że kombinujesz.', '„A co niby jest takie pilne?”', 'a', 2),
          o('„Jasne, nie ma sprawy”.', 0, 3, 2, 0, 'Zgódź się, będzie spokój.', '„Jasne. Nie ma sprawy” – mówi przez zęby.', 'a', 1, 's'),
          o('„Muszę tylko coś sprawdzić…”', 1, 1, 1, 1, 'Zyskaj minutę.', '„Zaraz wymyślę jakąś wymówkę”.', 'c', 2, 'w')] },
        { a: 0, opts: [
          o('„Widzę, że się wahasz. Powiedz wprost, co jest możliwe”.', 5, 2, -1, 3, 'Prosisz się o awanturę.', '„Widzę, że kręcisz. Mów wprost: chcesz tu pracować?”', 'a', 2, 's'),
          o('„Zróbmy tyle, ile się da, resztę wezmę na siebie”.', 3, 2, 0, 2, 'I znowu wszystko na Twojej głowie.', '„Tyle, ile się da? Czyli resztę mam robić za ciebie”.', 'c', 1),
          o('„Skąd ten ton?”', 0, 3, 2, 0, 'Nie będzie na Ciebie warczeć.', '„Uważaj na ton”.', 'a', 3, 'a')] },
        { a: 1, opts: [
          o('„Zostanę godzinę, resztę zrobię jutro od siódmej. Czy to wystarczy?”', 5, 2, 0, 3, 'Stawiasz warunki szefowej. Odważnie.', '„Godzina. Potem radź sobie sama”.', 'c', 1),
          { ...o('„Dobrze, zostanę, ile trzeba”.', 0, 3, 2, 0, 'Siostra zrozumie. Musi.', '„Dobrze, zostanę, skoro muszę”.', 'a', 1), e: 1 },
          { ...o('Kiwasz głową i pod biurkiem odwołujesz spotkanie z siostrą.', 1, 4, 2, 0, 'Nikt nie musi wiedzieć.', 'Milczy i pisze coś w telefonie. Pewnie na Ciebie narzeka.', 'c', 3, 'd'), e: 1 }] },
        { a: 0, opts: [
          o('„Dziękuję. Wiem, że to kłopot”.', 3, 1, -2, 3, 'Za pracę się nie dziękuje.', '„Dziękuję. Zapamiętam, ile to było kłopotu”.', 'c', 1, 's'),
          o('„Okej”.', 1, 1, 0, 1, 'I tyle wystarczy.', '„Okej” – chłodno, bez patrzenia.', 'c', 2),
          o('„Następnym razem poproszę o trochę entuzjazmu”.', 0, 3, 1, 0, 'Niech poprawi tę minę.', '„To było ostatnie ostrzeżenie”.', 'a', 3, 'a')] },
        { a: 1, opts: [
          o('„Następnym razem daj znać rano, łatwiej mi będzie to zaplanować”.', 5, 2, -1, 3, 'Teraz to już przesadzasz.', '„Następnym razem lepiej planuj”.', 'c', 1),
          o('„Nie ma za co”.', 1, 1, 0, 1, 'Bezpiecznie.', '„Nie ma za co. Naprawdę nie ma”.', 'c', 1, 's'),
          o('„Przepraszam, że robię problem”.', 0, 3, 1, 0, 'Przeproś, nie zaszkodzi.', '„Przepraszam, że w ogóle żyję” – z sarkazmem.', 'c', 2, 'd')] }],
      ends: [{ min: 10, t: 'Praca jest zrobiona. Siostra czekała na peronie dziesięć minut i zdążyła zjeść drożdżówkę. Renata pisze w piątek: „W przyszłym tygodniu mogę potrzebować kogoś w środę, daj znać, czy pasuje”.' }, { min: 5, t: 'Praca jest zrobiona. Olek przyjeżdża na dworzec czterdzieści minut po pociągu. Renata myśli, że on jej nie lubi. On myśli to samo o niej.' }, { min: 0, t: 'Siostra wraca taksówką sama. Olek zaczyna przeglądać ogłoszenia o pracę. Renata dowie się o tym za miesiąc i powie, że nic na to nie wskazywało.' }] },

    { id: 'P4', k: 'P', type: 'pair', title: 'Parę uwag do projektu', problem: 'Informacja zwrotna: wstyd z jednej strony, dziurawa uwaga z drugiej', q: ['Które zdanie Marcela zabolało, choć nie miało?', 'Jak Ida mogła sprawdzić, co Marcel usłyszał?', 'Jak dawać uwagi, żeby dało się z nich skorzystać?'],
      roles: [
        { name: 'Ida', who: 'autorka projektu', f: 'wstyd', tok: 13, nap: 5, intro: 'Robiłaś ten projekt trzy tygodnie. Marcel miał go przejrzeć przed pokazaniem dyrekcji. Siada obok z laptopem.', goal: 'Wyjdź z listą konkretnych poprawek.', sees: [{ l: 'Ocena projektu przez Marcela', v: 20, real: 80 }] },
        { name: 'Marcel', who: 'kolega, który sprawdza projekt', f: 'adhd', tok: 11, nap: 4, intro: 'Projekt Idy jest dobry. Masz trzy uwagi, ale zostawiłeś kartkę przy ekspresie. Za kwadrans następne spotkanie.', goal: 'Przekaż trzy uwagi tak, żeby Ida mogła z nich skorzystać.', sees: [{ l: 'Ile z rozmowy do Ciebie dociera', v: 95, real: 45 }] }],
      steps: [
        { a: 1, opts: [
          o('„Projekt jest dobry. Mam trzy uwagi, pierwsza dotyczy wykresu”.', 4, 1, 0, 3, 'Jaka była druga?', '„Projekt jest… no. Mam uwagi. Dużo”.', 'c', 2, 's'),
          o('„Super. Tylko ten wykres… a, widziałaś, że zmienili nam stołówkę?”', 0, 2, 0, 0, 'O, stołówka!', '„Ten wykres…” – i zmienia temat, żeby Cię nie dobić.', 'w', 3, 's'),
          o('„Chwila, zapisałem gdzieś uwagi, pójdę po kartkę”.', 2, 1, 0, 2, 'Po drodze będzie jeszcze sześć innych rzeczy.', '„Aż tyle tego jest, że mam na kartce”.', 'c', 2)] },
        { a: 0, opts: [
          o('„Co konkretnie jest nieczytelne w tym wykresie?”', 5, 1, 0, 3, 'Prosisz, żeby uderzył jeszcze raz.', '„Co konkretnie… w tym…?” (czy żelazko jest wyłączone?)', 'n', 1),
          o('„Wiedziałam, że to jest beznadziejne”.', 0, 3, 2, 0, 'Powiedz to, zanim powie on.', '„Wiedziałam, że to jest…” (o, dzwoni telefon) „…nadziejne”.', 'n', 0, 'd'),
          o('„Robiłam to po nocach, więc trudno, żeby było idealnie”.', 1, 3, 1, 1, 'Wytłumacz się, może odpuści.', '„Robiłam to po nocach…” Dalej nie słychać, za oknem ktoś parkuje na trzy razy.', 'n', 1, 'a')] },
        { a: 1, opts: [
          o('„Powtórz, proszę, bo mi uciekło. O co pytasz?”', 5, 2, -1, 3, 'Znowu wyjdzie, że nie słuchasz.', '„Możesz mówić z sensem?”', 'c', 2),
          o('„Oś pionowa nie ma podpisu. Dopisz jednostki i będzie jasne”.', 3, 1, 0, 3, 'Trzymaj się jednej rzeczy. Jednej.', '„Podpisu nie ma. Podstawowa sprawa”.', 'c', 1),
          o('„Nie no, spoko jest” – i odpisujesz komuś na telefonie.', 0, 3, 0, 0, 'Tylko jedno słowo i wracasz.', 'Woli telefon niż Twój projekt.', 'c', 3)] },
        { a: 0, opts: [
          o('„Zapiszę: jednostki na osi. Co jeszcze?”', 4, 1, -1, 3, 'Lista Twoich wad, punkt drugi.', '„Zapiszę: jednostki. Co…” (jaka była druga uwaga? było o kolorze)', 's', 0, 's'),
          o('„Może niech lepiej ktoś inny to przedstawi”.', 0, 3, 2, 0, 'Dyrekcja nie musi oglądać Twojej porażki.', '„Może niech ktoś inny…” Brzmi rozsądnie, chyba chodzi o spotkanie.', 'n', 0, 'd'),
          o('„Twój ostatni projekt też miał błędy”.', 1, 3, 1, 0, 'Niech poczuje, jak to jest.', '„Twój ostatni projekt…” Miło, że pamięta!', 's', 0, 'a')] },
        { a: 1, opts: [
          o('„Wyślę Ci trzy punkty mailem, teraz, przy Tobie”.', 4, 1, -1, 3, 'Zrobisz to później. Na pewno.', '„Będzie na piśmie”.', 'w', 1, 's'),
          o('„To chyba wszystko, muszę lecieć!”', 0, 2, 0, 0, 'Spotkanie! Już trwa!', '„Mam dość, wychodzę”.', 'c', 3),
          o('„Najbardziej podoba mi się wstęp. Od razu wiadomo, po co to jest”.', 3, 1, 0, 3, 'To chyba oczywiste, po co mówić?', '„Podoba mi się wstęp”. Czyli reszta nie.', 'c', 0, 's')] },
        { a: 0, opts: [
          o('„Dzięki. Poprawię to i jutro pokażę dyrekcji”.', 5, 1, -2, 3, 'Zobaczą i będą wiedzieć.', '„Dzięki. Jutro…” (jutro! urodziny mamy!)', 's', 1, 's'),
          { ...o('„Dzięki” – i kasujesz pół prezentacji.', 0, 4, 2, 0, 'Lepiej mniej, niż źle.', '„Dzięki”. Poszło świetnie!', 's', 0, 'd'), e: 1 },
          o('„Powiesz mi jeszcze, czy to się w ogóle nadaje?”', 2, 1, 0, 2, 'I tak skłamie.', '„Powiesz jeszcze… nadaje?” Nada się, jasne.', 'n', 1, 'w')] }],
      ends: [{ min: 10, t: 'Trzy poprawki, pół godziny pracy. Dyrekcja pyta tylko o budżet. Ida zapisuje sobie, co było dobre, słowo w słowo.' }, { min: 5, t: 'Projekt idzie do dyrekcji z jedną poprawką z trzech. Ida myśli, że Marcel był zawiedziony. Marcel jest pewien, że powiedział wszystko.' }, { min: 0, t: 'Ida prosi o zmianę projektu. Marcel znajduje przy ekspresie kartkę: „1. podpisać oś, 2. kolor, 3. POWIEDZIEĆ, ŻE ŚWIETNE”.' }] },

    { id: 'Z3', k: 'Z', type: 'pair', title: 'Wieczór osobno', problem: 'Jedno goni, drugie ucieka: przywiązanie lękowe i unikające', q: ['Kto zaczął? Czy da się to ustalić?', 'Jakie jedno zdanie uspokoiłoby Hanię?', 'Jakie jedno zdanie dałoby Igorowi oddech?'],
      roles: [
        { name: 'Igor', who: 'z Hanią od dwóch lat', f: 'unik', tok: 16, nap: 4, intro: 'Trzeci wieczór z rzędu razem, w tym jeden u jej rodziców. Marzysz o wieczorze z książką i ciszą. Kochasz Hanię. Po prostu brakuje Ci powietrza.', goal: 'Zyskaj wieczór dla siebie i nie zrań Hani.', sees: [{ l: 'Ile wolności Ci zostało', v: 8, real: 85 }] },
        { name: 'Hania', who: 'z Igorem od dwóch lat', f: 'lek', tok: 14, nap: 4, intro: 'Igor od wczoraj mało mówi. Przygotowałaś kolację. Z poprzedniego związku pamiętasz, że cisza była początkiem końca.', goal: 'Dowiedz się, co się dzieje, i utrzymaj bliskość.', sees: [{ l: 'Szansa, że Igor odchodzi', v: 80, real: 3 }] }],
      steps: [
        { a: 1, opts: [
          o('„Jesteś dziś cichy. Wszystko w porządku?”', 3, 1, 0, 3, 'Powie „tak” i będziesz wiedzieć, że kłamie.', '„Znowu jesteś cichy. Tłumacz się”.', 'a', 2, 'w'),
          o('„Zrobiłam kolację, świece i film. Cieszysz się?”', 1, 1, 0, 1, 'Jak się nie ucieszy, to wszystko jasne.', '„Wszystko już ustalone. Masz się cieszyć”.', 'a', 2, 's'),
          o('„Ty mnie już nie kochasz, prawda?”', 0, 3, 2, 0, 'Lepiej wiedzieć od razu.', '„Udowodnij. Teraz. I jutro też”.', 'a', 4, 'd')] },
        { a: 0, opts: [
          o('„Kocham Cię i potrzebuję dziś wieczoru dla siebie. Jutro jestem cały Twój”.', 7, 2, -1, 3, 'Będzie płacz i trzy godziny rozmowy.', '„Potrzebuję… bez Ciebie”. O jutrze coś mówi, ale już nie słychać.', 'c', 2, 's'),
          o('„Nic, zmęczony jestem”.', 0, 2, 1, 1, 'Może da spokój.', '„Nic” – powiedział tak, jak mówi się o czymś skończonym.', 'c', 3),
          o('„Muszę jeszcze popracować” – i zabierasz laptop do drugiego pokoju.', 1, 3, -1, 0, 'Drzwi. Zamknięte drzwi. Powietrze.', 'Zamyka za sobą drzwi. Od Ciebie.', 'c', 4)] },
        { a: 1, opts: [
          o('„Boję się, gdy milkniesz. Powiedz tylko, czy chodzi o nas”.', 5, 1, -1, 3, 'Usłyszysz to, czego się boisz.', '„Boję się, więc masz się mną zająć”.', 'd', 1, 'w'),
          o('„Jasne, rozumiem” – i czekasz pod drzwiami.', 2, 2, 2, 1, 'Zostań blisko, na wszelki wypadek.', 'Słyszysz ją pod drzwiami. Oddycha.', 'a', 3, 'w'),
          o('„To idź! I nie wracaj!”', 0, 3, 2, 0, 'Odepchnij, zanim odejdzie. Może wtedy zostanie.', '„Idź i nie wracaj!” Wreszcie jasna zasada.', 'a', 3, 'd')] },
        { a: 0, opts: [
          o('„Nie chodzi o nas. Chodzi o ciszę. Wrócę o dziesiątej”.', 5, 1, -1, 3, 'Teraz masz godzinę powrotu do domu, jak w szkole.', '„Nie chodzi o nas”. Skoro mówi „nas”, to chodzi o nas.', 'n', 0),
          o('„Znowu robisz scenę”.', 0, 3, 1, 0, 'Uciekaj, póki możesz.', '„Mam cię dość”.', 'c', 4, 'a'),
          o('Kładziesz jej rękę na plecach i nic nie mówisz.', 4, 1, 0, 2, 'Jeden dotyk i zostaniesz tu na zawsze.', 'Dotyka Cię, jakby się żegnał.', 'd', 0, 's')] },
        { a: 1, opts: [
          o('„Dobrze. O dziesiątej herbata. Zadzwonię teraz do Kaśki”.', 6, 1, -2, 3, 'Dwie godziny niepewności. Nie przeżyjesz.', '„Dobrze. O dziesiątej”. Czyli jest umowa i kontrola.', 'n', 0, 's'),
          o('„A obiecujesz? Na pewno? Na sto procent?”', 0, 2, 1, 1, 'Niech powie jeszcze raz.', '„Podpisz. Tu, tu i tu”.', 'a', 2, 'w'),
          { ...o('Wylewasz zupę do zlewu.', 1, 3, 1, 0, 'Niech zobaczy, co zniszczył.', 'Hałas w kuchni. Kara za Twój wieczór.', 'a', 3, 'd'), e: 1 }] },
        { a: 0, opts: [
          o('Przed snem piszesz lub mówisz: „Dobrze mi z Tobą”.', 5, 1, -1, 3, 'I jutro znów będzie chciała wszystkiego.', '„Dobrze mi z Tobą”. Dobrze, a nie wspaniale.', 'n', -1, 's'),
          { ...o('Wracasz pół godziny później i nic nie mówisz.', 1, 3, 0, 0, 'Nie będziesz się meldować.', 'Spóźnił się. Specjalnie.', 'c', 3), e: 1 },
          o('„Następnym razem powiem Ci wcześniej, że potrzebuję przerwy”.', 4, 1, -1, 3, 'Teraz to będzie zasada w regulaminie.', '„Następnym razem”. Planuje następne odejścia.', 'n', 0)] }],
      ends: [{ min: 10, t: 'O dziesiątej stoi herbata. Hania rozmawiała z Kaśką i śmiała się dwa razy. Igor przeczytał czterdzieści stron i sam przysunął się bliżej.' }, { min: 5, t: 'Śpicie w jednym łóżku, każde na swoim brzegu. Ona myśli: nie zależy mu. On myśli: nigdy jej nie wystarczy.' }, { min: 0, t: 'Igor nocuje u kolegi. Hania wysyła dwadzieścia trzy wiadomości. Każda kolejna przekonuje go, żeby nie wracać, i każda godzina ciszy przekonuje ją, że miała rację.' }] },

    { id: 'Z4', k: 'Z', type: 'pair', title: 'Paczka za dziewięćset złotych', problem: 'Pieniądze w parze: zaprzeczanie i surowy sędzia', q: ['Czy Iza usłyszała, ile wynosi dług?', 'Po czym Tomek mógł poznać, że przeprosiny są szczere?', 'Jaki byłby jeden wspólny krok na ten tydzień?'],
      roles: [
        { name: 'Iza', who: 'zamówiła buty, trzecią parę w tym miesiącu', f: 'zaprz', tok: 16, nap: 3, intro: 'Buty kosztowały dziewięćset złotych. Były przecenione, więc właściwie to oszczędność. Tomek siedzi nad wyciągiem z karty.', goal: 'Dogadaj się z Tomkiem w sprawie pieniędzy.', sees: [{ l: 'Powaga sytuacji', v: 10, real: 75 }] },
        { name: 'Tomek', who: 'prowadzi domowe rachunki', f: 'kar', tok: 14, nap: 6, intro: 'Na karcie jest cztery tysiące długu. Umawialiście się na zakupy do dwustu złotych bez pytania. Kurier właśnie przyniósł paczkę.', goal: 'Ustalcie, jak spłacić dług, i nie zniszczcie przy tym zaufania.', sees: [{ l: 'Wina Izy', v: 100, real: 50 }] }],
      steps: [
        { a: 1, opts: [
          o('„Mamy cztery tysiące długu na karcie. Boję się. Usiądziemy do tego?”', 5, 1, 0, 3, 'Prosić? To ona zawiniła.', '„Mamy mały minus na karcie. Usiądziemy kiedyś?”', 's', 0, 'w'),
          o('„Dziewięćset złotych. Umawialiśmy się na dwieście”.', 1, 1, 0, 2, 'Fakty. Niech się tłumaczy.', '„Ładne buty. Trochę drogie”.', 'n', 0, 'a'),
          o('„Oddajesz kartę. Do odwołania”.', 0, 3, 1, 0, 'Jest wina, musi być kara.', '„Coś jest nie tak z kartą”.', 'n', 1, 'a')] },
        { a: 0, opts: [
          o('„Ile dokładnie? Pokaż mi wyciąg”.', 6, 1, 1, 3, 'Po co się denerwować liczbami.', '„Ile? Pokaż” – udaje, że nie wie.', 'c', 1, 'w'),
          o('„Zwrócę je. Umawialiśmy się inaczej”.', 5, 2, 1, 3, 'Przecież to była okazja.', '„Zwrócę je” – jak zwykle, gdy wpadnie.', 'c', 0, 'd'),
          o('„Jakoś to będzie, w lipcu masz premię”.', 0, 3, -1, 0, 'Zawsze jakoś było.', '„Ty zapłacisz, bo ja nie zamierzam”.', 'c', 4, 's'),
          o('„Wszyscy tak żyją”.', 0, 2, 0, 0, 'Kaśka ma dwie karty.', '„Zasady są dla głupich”.', 'c', 3)] },
        { a: 1, opts: [
          o('„Zapytam bez złości: co się dzieje, kiedy kupujesz?”', 6, 2, -1, 3, 'Szukasz dla niej wymówek.', '„Opowiedz o zakupach!”', 's', 0, 'n'),
          o('„Tu jest suma. Przeczytaj na głos, proszę”.', 2, 1, 0, 2, 'Niech to z siebie wydusi.', '„Tu jest jakaś kartka”. Same cyferki.', 'n', 1),
          o('„W zeszłym roku było to samo. I dwa lata temu też”.', 0, 3, 1, 0, 'Masz to wszystko zapisane.', '„Kiedyś też kupowałaś ładne rzeczy”.', 's', 1, 'a')] },
        { a: 0, opts: [
          o('„Kupuję, jak mi smutno. Potem nie otwieram wyciągów”.', 7, 2, 1, 3, 'Nie jest Ci smutno. Wszystko jest w porządku.', '„Biedna ja. Smutno mi, więc płać”.', 'c', 1, 'd'),
          o('„Cztery tysiące”. (Mówisz to na głos i robi Ci się gorąco)', 5, 1, 2, 3, 'To na pewno pomyłka banku.', '„Cztery tysiące” – powiedziała bez cienia wstydu.', 'c', 0, 'w'),
          o('„Przesadzasz, to tylko karta”.', 0, 3, -1, 0, 'On zawsze dramatyzuje.', '„Nic sobie z ciebie nie robię”.', 'c', 4)] },
        { a: 1, opts: [
          o('„Buty wracają do sklepu, a wyciąg czytamy razem w każdą niedzielę. Zgoda?”', 4, 1, -1, 3, 'A gdzie kara?', '„W niedzielę zrobimy coś razem?”', 's', 0),
          o('„Wybaczę, jak spłacisz co do złotówki”.', 1, 3, 1, 1, 'Sprawiedliwość musi być.', '„Kiedyś się spłaci”.', 'n', 1, 'c'),
          o('„Nie wiem, czy umiem Ci jeszcze ufać”. (I wychodzisz z pokoju)', 0, 2, 1, 1, 'Niech poczuje, co to znaczy.', '„Idę do drugiego pokoju”.', 'n', 1, 'd')] },
        { a: 0, opts: [
          o('„Zgoda. I skasuję kartę z telefonu, teraz, przy Tobie”.', 4, 2, 0, 3, 'A jeśli trafi się okazja?', '„Skasuję” – do następnego razu.', 'c', -1, 's'),
          { ...o('„Dobrze, porozmawiamy po świętach”.', 1, 2, 0, 1, 'Po świętach wszystko wygląda lepiej.', '„Nigdy o tym nie porozmawiamy”.', 'c', 2), e: 1 },
          { ...o('„A zobacz, jak na mnie leżą”.', 0, 3, -2, 0, 'Jak zobaczy, to zrozumie.', 'Kpi z Ciebie. W nowych butach.', 'c', 4, 's'), e: 1 }] }],
      ends: [{ min: 10, t: 'Buty wracają do sklepu, a karta dostaje pierwszą ratę. Nikt nie jest dumny, ale pierwszy raz oboje patrzycie na tę samą liczbę.' }, { min: 5, t: 'Buty stoją w pudełku pod łóżkiem. Tomek sprawdza kartę co wieczór i nic nie mówi. Iza widzi, że sprawdza, i też nic nie mówi.' }, { min: 0, t: 'Dług rośnie do pięciu tysięcy. Tomek ma tabelę win, Iza ma nowe hasło do konta w sklepie. O smutku nikt nie wspomniał.' }] },

    { id: 'M3', k: 'M', type: 'pair', title: 'Oddasz mi te dwieście?', problem: 'Dług między przyjaciółmi: chcę być lubiany i przecież mi się należy', q: ['Dlaczego Nadia czekała trzy miesiące?', 'Czy Fabian wiedział, że to dla niej problem?', 'Jak poprosić o zwrot jednym zdaniem?'],
      roles: [
        { name: 'Nadia', who: 'pożyczyła Fabianowi dwieście złotych', f: 'apro', tok: 18, nap: 4, intro: 'Trzy miesiące temu pożyczyłaś Fabianowi dwieście złotych „do piątku”. Jutro płacisz za pokój i brakuje Ci dokładnie dwustu.', goal: 'Odzyskaj pieniądze i nie strać przyjaciela.', sees: [{ l: 'Jak bardzo Fabian Cię teraz lubi', v: 30, real: 85 }] },
        { name: 'Fabian', who: 'dusza towarzystwa', f: 'rosz', tok: 16, nap: 3, intro: 'Pijesz kawę na mieście. Nadia jest super, zawsze można na nią liczyć. O dwustu złotych pamiętasz mniej więcej tak, jak o przeglądzie roweru.', goal: 'Utrzymaj przyjaźń i dobre mniemanie o sobie.', sees: [{ l: 'Ile Ty dajesz tej przyjaźni', v: 95, real: 35 }] }],
      steps: [
        { a: 0, opts: [
          o('„Fabian, potrzebuję tych dwustu złotych do jutra. Brakuje mi na pokój”.', 7, 1, 1, 3, 'Pomyśli, że jesteś skąpa.', '„Oddawaj, dłużniku. Wszyscy słyszą”.', 'a', 3, 'w'),
          o('„Pamiętasz może, że coś tam kiedyś… nieważne, jak kawa?”', 0, 2, 1, 0, 'Uff, prawie to powiedziałaś.', '„Nieważne, jak kawa?”', 's', 0),
          o('„Dużo ostatnio wydaję…” – i czekasz, aż się domyśli.', 1, 1, 1, 1, 'Przyjaciel by się domyślił.', '„Mam kłopoty z pieniędzmi”. Kto ich nie ma?', 'n', 0, 'w')] },
        { a: 1, opts: [
          o('„O rany, zapomniałem. Przeleję Ci teraz”.', 6, 1, 0, 3, 'Teraz? Ty? Jak jakiś kasjer?', '„Zapomniałem. Masz” – rzuca, wyraźnie urażony.', 'c', 1, 's'),
          o('„Mam teraz sto. Sto dam w piątek, zapisz to”.', 4, 1, 0, 3, 'Tłumaczyć się z własnych pieniędzy.', '„Sto. Zadowolona?”', 'c', 2),
          o('„No weź, między przyjaciółmi będziemy się liczyć?”', 0, 3, 1, 0, 'Ona dostaje Twoje towarzystwo.', '„Myślałem, że jesteśmy przyjaciółmi”.', 'd', 4, 's'),
          o('„A co tam u Ciebie?”', 0, 1, 0, 0, 'Zmień temat na ciekawszy.', 'Zmienia temat. Już żałuje, że przyszedł.', 'c', 2)] },
        { a: 0, opts: [
          o('„Lubię Cię i chcę, żebyś mi je oddał. Jedno nie przeczy drugiemu”.', 6, 2, -1, 3, 'To koniec. Napisze o Tobie na grupie.', '„Lubię Cię” i jakieś szczegóły.', 's', 1, 's'),
          o('„Jasne, spoko, jak Ci wygodnie!”', 0, 3, 2, 0, 'Uśmiechnij się szerzej.', '„Jasne, spoko!” Wiedziałeś.', 's', 0),
          o('„Na jutro potrzebuję przynajmniej połowy”.', 4, 1, 0, 2, 'Targujesz się jak na bazarze.', '„Warunki są takie i takie”.', 'a', 2, 'w')] },
        { a: 1, opts: [
          o('„Nie wiedziałem, że chodzi o pokój. Co mogę zrobić dzisiaj?”', 6, 1, 0, 3, 'Robisz się miękki.', '„Nie wiedziałem, że jest z Tobą aż tak źle”.', 'c', 1, 'w'),
          o('„Przecież stawiałem Ci pizzę”.', 0, 2, 1, 0, 'I to dużą.', '„Wypominasz mi, a ja Ci dałem wszystko”.', 'a', 3),
          o('„Pożyczę od Maćka i Ci oddam”.', 2, 3, 0, 1, 'Maciek się ucieszy.', '„Przez Ciebie muszę żebrać”.', 'a', 2, 's')] },
        { a: 0, opts: [
          o('„Umówmy się: dziś do ósmej. Przypomnę Ci o siódmej”.', 5, 1, -1, 3, 'Brzmisz jak bank.', '„Do ósmej”. Termin. Dla Ciebie.', 'c', 1),
          { ...o('„Dobra, poproszę mamę”.', 0, 3, 1, 0, 'Mama się nie obrazi.', '„Dobra”. Sprawa załatwiona.', 's', 0, 'd'), e: 1 },
          o('„Przepraszam, że w ogóle o tym mówię”.', 0, 3, 1, 0, 'Uratuj, co się da.', '„Przepraszam”. No, wreszcie.', 's', 0, 'd')] },
        { a: 1, opts: [
          o('Robisz przelew przy niej i mówisz: „Sorry, powinienem był sam o tym pamiętać”.', 6, 1, -1, 3, 'Najdroższe słowo świata.', 'Robi przelew. „Sorry”. Już nigdy nie zadzwoni?', 'n', 1, 's'),
          { ...o('„Spokojnie, ogarnę” – i zamawiasz jeszcze jedną kawę.', 0, 2, 0, 0, 'Wszystko w swoim czasie. Twoim.', '„Ogarnę” – patrzy na Ciebie jak na natręta.', 'c', 2, 's'), e: 1 },
          o('„Dobrze, że mówisz wprost”.', 4, 1, 0, 2, 'Pochwała należy się raczej Tobie.', '„Dobrze, że mówisz wprost”. To chyba ironia.', 'c', 1, 's')] }],
      ends: [{ min: 10, t: 'Dwieście złotych wraca jeszcze tego samego dnia, z tytułem „pokój, sorry”. W sobotę idziecie na rower. Nikt nikogo nie skreślił.' }, { min: 5, t: 'Przychodzi sto złotych i serduszko. Nadia pożycza resztę od współlokatorki. O drugiej setce znowu trzeba będzie wspomnieć.' }, { min: 0, t: 'Mama robi przelew. Fabian mówi wszystkim, że Nadia jest najlepsza. Ona coraz częściej nie ma czasu na kawę i nie mówi dlaczego.' }] },

    { id: 'M4', k: 'M', type: 'pair', title: 'Zdjęcie z urodzin', problem: 'Pominięta na zdjęciu: nieufność i dosłowne czytanie słów', q: ['Gdzie dokładnie rozmowa się rozjechała?', 'Co Wiktor powinien był usłyszeć w zdaniu „no super, dzięki”?', 'Kto miał rację? Czy to dobre pytanie?'],
      roles: [
        { name: 'Klara', who: 'przyjaciółka Wiktora od liceum', f: 'nieuf', tok: 16, nap: 6, intro: 'Rano widzisz w sieci zdjęcie: Wiktor, tort, osiem osób. Nikt Ci nie powiedział, że świętuje. W liceum też kiedyś zrobili grupę bez Ciebie.', goal: 'Dowiedz się, co się stało, i zdecyduj, co z tą przyjaźnią.', sees: [{ l: 'Szansa, że zrobił to celowo', v: 95, real: 2 }] },
        { name: 'Wiktor', who: 'wczoraj miał urodziny', f: 'asd', tok: 12, nap: 3, intro: 'Współlokatorzy zrobili Ci niespodziankę. Było głośno, ale miło. Klara pisze, że chce pogadać. Lubisz ją, bo mówi rzeczy wprost. Zwykle.', goal: 'Zachowaj przyjaźń z Klarą.', sees: [{ l: 'Jak bardzo Klara jest zraniona', v: 0, real: 85, note: 'na ekranie: brak danych' }] }],
      steps: [
        { a: 0, opts: [
          o('„Widziałam zdjęcie z urodzin. Jest mi przykro, że nie wiedziałam”.', 6, 1, 0, 3, 'Pokażesz mu, gdzie uderzyć.', '„Widziałam zdjęcie z urodzin. Jest mi przykro, że nie wiedziałam”.', 'd', 1, 'd'),
          o('„No super impreza. Dzięki za zaproszenie”.', 0, 2, 1, 0, 'Niech się spoci.', '„Super impreza. Dzięki za zaproszenie”. (Zaproszenia nie było. Pomyłka?)', 's', 0, 'c'),
          o('„Wszystko u Ciebie w porządku?”', 2, 1, 0, 1, 'Zobacz, czy się przyzna.', '„Wszystko u Ciebie w porządku?”', 'n', 0, 'c')] },
        { a: 1, opts: [
          o('„Nie wiedziałem o imprezie, to była niespodzianka. Czy jesteś zła?”', 5, 2, 0, 3, 'Trudno zgadnąć, więc trzeba zapytać.', '„Nie wiedziałem” – kłamie i patrzy, czy to kupisz.', 'c', 2),
          o('„Tak, było osiem osób i tort z marchewki”.', 0, 2, 0, 0, 'To są fakty. Fakty są dobre.', '„Było osiem osób. Ciebie nikt nie liczył”.', 'c', 4, 's'),
          o('„Zaproszenia robił Bartek”.', 1, 1, 0, 1, 'To też fakt.', '„To Bartek” – zwala na innych.', 'c', 3)] },
        { a: 0, opts: [
          o('„Nie wiem, czy Ci wierzę. Opowiedz mi, jak to było”.', 5, 2, 0, 3, 'Da Ci gotową historyjkę.', '„Opowiedz, jak to było”. (Od początku? Od czternastej?)', 'n', 1, 'w'),
          o('„Jasne. Nic się nie stało”.', 0, 3, 2, 0, 'Zapamiętasz to sobie.', '„Nic się nie stało”. To dobrze.', 's', 0, 'a'),
          o('„Wiem swoje. W liceum było tak samo”.', 0, 3, 2, 0, 'Raz Cię oszukali. Wystarczy.', '„W liceum było tak samo”. W liceum był tort czekoladowy.', 'n', 1, 'a')] },
        { a: 1, opts: [
          o('„Powiedz mi wprost: co czujesz i czego ode mnie chcesz?”', 4, 2, -1, 3, 'Ludzie dziwnie reagują na to pytanie.', '„Czego ty właściwie ode mnie chcesz?”', 'a', 1),
          o('„Mogę pokazać wiadomości od Bartka, jest tam godzina”.', 2, 1, 0, 2, 'Dowód rozwiązuje spór.', '„Mam przygotowane dowody”. Kto normalny ma dowody?', 'c', 1),
          o('„Okej, to idę na zajęcia”.', 0, 3, 0, 0, 'Powiedziała, że nic się nie stało.', '„Mam cię gdzieś”.', 'c', 4)] },
        { a: 0, opts: [
          o('„Poczułam się pominięta. Chciałabym, żebyś sam mi o takich rzeczach mówił”.', 7, 1, -1, 3, 'Teraz ma na Ciebie wszystko.', '„Czuję się pominięta. Chcę, żebyś mi mówił”. Jasne i konkretne.', 'd', 0, 'd'),
          o('„Pokaż te wiadomości”.', 1, 1, 0, 2, 'Pewnie są przerobione.', '„Pokaż wiadomości”.', 'n', 0, 'w'),
          { ...o('„Zastanowię się, czy chcę to dalej ciągnąć”.', 0, 3, 1, 0, 'Odejdź pierwsza.', '„Zastanowię się”. Dobrze, zastanawianie się jest rozsądne.', 'n', 1, 'c'), e: 1 }] },
        { a: 1, opts: [
          o('„Nie chciałem Cię pominąć. W sobotę zróbmy urodziny we dwoje, przyjdziesz?”', 5, 1, -1, 3, 'To zmienia plan soboty.', '„Możesz wpaść w sobotę” – z litości?', 'n', 0, 's'),
          { ...o('„Rozumiem” – choć nie do końca rozumiesz.', 0, 2, 1, 1, 'Zwykle to kończy rozmowę.', '„Rozumiem” – czyli tyle Cię to obchodzi.', 'c', 2), e: 1 },
          o('„Napiszę to sobie: mówić Klarze o ważnych rzeczach”.', 2, 1, 0, 3, 'Zapisane znaczy załatwione.', 'Zapisuje to. Żartuje sobie?', 'n', 0, 's')] }],
      ends: [{ min: 10, t: 'W sobotę jest marchewkowe ciasto i dwa widelce. Klara ustala z Wiktorem hasło „mówię serio”, a on w telefonie ma notatkę z jej imieniem.' }, { min: 5, t: 'Rozmawiacie dalej, ale trochę ostrożniej. Klara sprawdza jego zdjęcia. Wiktor myśli, że sprawa zamknięta, bo nikt nie powiedział, że nie jest.' }, { min: 0, t: 'Klara usuwa go ze znajomych. Wiktor zauważa to po tygodniu i pyta wspólnych znajomych, czy to błąd aplikacji.' }] }
  );
})();
