// Język: polski / angielski. Strony są napisane po angielsku, a ten plik tłumaczy je na polski.
// Domyślnie język urządzenia; przełącznik PL/EN zapamiętuje wybór w tej przeglądarce.

const KEY = 'bingo_lang';
function pick() {
  try { const s = localStorage.getItem(KEY); if (s === 'pl' || s === 'en') return s; } catch (_) {}
  return (navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en';
}
export const lang = pick();

// Całe teksty (dokładne dopasowanie)
const EXACT = {
  'Christmas': 'Świąteczne', '🎄 Christmas': '🎄 Świąteczne', 'Christmas BINGO': 'Świąteczne BINGO', 'Merry Christmas! 🎅': 'Wesołych Świąt! 🎅',
  'My card · Christmas BINGO': 'Moja plansza · Świąteczne BINGO', 'Christmas BINGO · TV screen': 'Świąteczne BINGO · ekran TV', 'Christmas BINGO · organizer panel': 'Świąteczne BINGO · panel',
  '🎄 Bingo panel': '🎄 Panel Bingo',
  'Picture': 'Obrazkowe', '🎱 Picture': '🎱 Obrazkowe', 'Image': 'Obrazek', 'Picture BINGO': 'Obrazkowe BINGO',
  'Choose a screen': 'Wybierz ekran', 'Play (phone)': 'Graj (telefon)', 'TV screen': 'Ekran TV', 'Organizer panel': 'Panel organizatora',
  'My card · Bingo': 'Moja plansza · Bingo', 'Bingo · TV screen': 'Bingo · ekran TV', 'Bingo · organizer panel': 'Bingo · panel',
  // telefon
  'correct': 'trafione', 'mistake (stays)': 'pomyłka (zostaje)',
  'Mark this picture?': 'Zaznaczyć ten obrazek?', 'A mark cannot be undone.': 'Zaznaczenia nie da się cofnąć.',
  'Cancel': 'Anuluj', 'Mark': 'Zaznacz', 'What is your name?': 'Jak się nazywasz?',
  'Your full name will appear on the screen if you get bingo.': 'Imię i nazwisko pokaże się na ekranie, jeśli trafisz bingo.',
  'First and last name': 'Imię i nazwisko', 'Continue': 'Dalej',
  '5 in a row! Your bingo is on the TV screen.': 'Masz 5 w linii! Twoje bingo widać na ekranie TV.', 'Show my card': 'Pokaż planszę',
  'The game is not set up yet': 'Gra nie jest jeszcze skonfigurowana', 'The organizer needs to fill in js/config.js.': 'Organizator musi uzupełnić plik js/config.js.',
  'Something went wrong': 'Coś poszło nie tak', 'Refresh the page. If that does not help, check your internet connection.': 'Odśwież stronę. Jeśli to nie pomoże, sprawdź internet.',
  'Connecting…': 'Łączenie…', 'No connection, retrying…': 'Brak połączenia, próbuję ponownie…',
  'Just a moment': 'Jeszcze chwila', 'The organizer is preparing the game. This page will update by itself.': 'Organizator przygotowuje grę. Strona sama się odświeży.',
  'No free spots': 'Brak wolnych miejsc', 'All cards are taken. Ask the organizer to add more spots.': 'Wszystkie plansze są zajęte. Poproś organizatora o więcej miejsc.',
  'The game has not started yet.': 'Gra jeszcze się nie zaczęła.', 'Watch the TV screen.': 'Patrz na ekran TV.',
  'See the picture on TV?': 'Na TV jest obrazek?', 'Find it and tap it.': 'Znajdź go i dotknij.',
  'Game paused. You can still mark pictures already shown.': 'Gra wstrzymana. Możesz zaznaczać, co już było.',
  'Game over. Thanks for playing!': 'Koniec gry. Dzięki za zabawę!',
  'You have BINGO! 🎉': 'Masz BINGO! 🎉', 'You are on the TV.': 'Widać cię na TV.', 'Checking on the TV…': 'Sprawdzamy na TV…', 'A new card is on its way.': 'Zaraz dostaniesz nową planszę.',
  'The game has not started yet': 'Gra jeszcze się nie zaczęła',
  'That picture has not been shown yet. The mark stays.': 'Tego obrazka jeszcze nie było, zaznaczenie zostaje.',
  'No connection, will resend your bingo': 'Brak połączenia, bingo wyślę ponownie',
  // TV
  'Look for this picture on your card': 'Szukaj tego obrazka na swojej planszy', 'Scan to play': 'Zeskanuj i graj',
  'players': 'graczy', 'players ready': 'graczy gotowych', 'Previous': 'Poprzednie', 'Already shown': 'Już były', 'Draw history': 'Historia losowania',
  'Scan the code with your phone to get your card': 'Zeskanuj kod telefonem, żeby dostać swoją planszę',
  'The': 'Koniec', 'end': 'gry', 'Thanks for playing!': 'Dziękujemy za wspólną zabawę!', 'Winners:': 'Zwycięzcy:',
  'Full screen': 'Pełny ekran', 'We have a winner!': 'Mamy trafienie!', '🎱 TV screen': '🎱 Ekran TV',
  'Sign in with the organizer account. The TV runs the draw and checks bingo claims.': 'Zaloguj się kontem organizatora. TV pilnuje losowania i sprawdza zgłoszenia bingo.',
  'Organizer e-mail': 'E-mail organizatora', 'Password': 'Hasło', 'Sign in': 'Zaloguj',
  'Not configured': 'Brak konfiguracji', 'Fill in js/config.js with your Firebase details (see README).': 'Uzupełnij plik js/config.js danymi z Firebase (instrukcja w README).',
  'Wrong e-mail or password.': 'Złe dane logowania.', 'No connection…': 'Brak połączenia…',
  'Nobody yet': 'Jeszcze nikt', 'Nobody yet.': 'Jeszcze nikt.', 'Nothing yet': 'Jeszcze nic', 'PAUSED': 'PAUZA',
  'Waiting to start': 'Czekamy na start', 'Live': 'Na żywo', 'Paused': 'Pauza', 'Finished': 'Koniec', 'Running': 'Trwa',
  // panel
  '🎱 Bingo panel': '🎱 Panel Bingo', 'Open TV screen ↗': 'Otwórz ekran TV ↗', 'Phone preview ↗': 'Podgląd telefonu ↗', 'Sign out': 'Wyloguj',
  'Game': 'Gra', 'players /': 'graczy /', 'pictures drawn': 'wylosowane obrazki', 'pictures in pool': 'obrazków w puli',
  '⏸ Pause': '⏸ Pauza', '▶ Resume': '▶ Wznów', '⏭ Next picture': '⏭ Następny obrazek', '■ End': '■ Zakończ',
  '↻ New game (new cards)': '↻ Nowa gra (nowe plansze)', 'Free all spots': 'Zwolnij wszystkie miejsca',
  'Pictures': 'Obrazki', 'Drag pictures here': 'Przeciągnij tu obrazki', 'or click to choose files': 'albo kliknij, żeby wybrać pliki',
  'JPG, PNG, WEBP. They are resized in the browser so they load fast on phones.': 'JPG, PNG, WEBP. Zostaną zmniejszone w przeglądarce, żeby szybko ładowały się na telefonach.',
  'Joining': 'Dołączanie', 'The QR code links to:': 'Kod QR prowadzi do:',
  'The same code is on the TV screen. You can also print it.': 'Ten sam kod jest na ekranie TV. Możesz go też wydrukować.',
  'Settings': 'Ustawienia', 'Time per picture (seconds)': 'Czas wyświetlania obrazka (sekundy)', 'Number of spots (players)': 'Liczba miejsc (graczy)',
  'Require first and last name': 'Wymagaj imienia i nazwiska',
  'Players enter it on their phone and it is shown on the TV when they get bingo.': 'Gracz podaje je na telefonie, a przy bingo pokazują się na TV.',
  'Pause after each bingo': 'Pauza po każdym bingo', 'The draw stops when someone wins. Resume with the button.': 'Losowanie staje, gdy ktoś trafi. Wznawiasz przyciskiem.',
  'Card size': 'Rozmiar planszy', 'Number of pictures on each player\'s card. Can be changed only before the game starts.': 'Ile obrazków ma plansza każdego gracza. Można zmienić tylko przed startem gry.',
  'You can change the card size only before the game starts or after it ends.': 'Rozmiar planszy można zmienić tylko przed startem albo po zakończeniu gry.',
  'Stress test': 'Test obciążenia', 'Run test': 'Uruchom test',
  'Simulates players on your real Firebase. They connect in many parallel connections, like real phones. Run it before the event, not with real guests.': 'Symuluje graczy na Twoim prawdziwym Firebase. Łączą się wieloma równoległymi połączeniami, jak prawdziwe telefony. Uruchom przed imprezą, nie przy prawdziwych gościach.',
  'Virtual players play the game': 'Wirtualni gracze grają',
  'They stay in, mark pictures with a human-like delay (and sometimes miss one) and call bingo. Click Start to play.': 'Zostają w grze, zaznaczają obrazki z opóźnieniem jak ludzie (czasem coś przegapią) i zgłaszają bingo. Kliknij Start, żeby grali.',
  'Stop simulation and free spots': 'Zatrzymaj symulację i zwolnij miejsca',
  'Next game in': 'Następna gra za',
  'Play continuously': 'Gra ciągła',
  'Non-stop play (no rounds)': 'Gra non-stop (bez rund)',
  'Pictures keep coming without end. Anyone can join at any time and plays a fresh card from that moment. After a bingo the winner appears on the TV, gets a new card, and the game goes on. Can be switched only before the game starts.': 'Obrazki lecą bez końca. Każdy może dołączyć w dowolnej chwili i gra świeżą planszą od tego momentu. Po bingo zwycięzca pojawia się na TV, dostaje nową planszę, a gra leci dalej. Można przełączyć tylko przed startem gry.',
  '🎟 New card – play on': '🎟 Nowa plansza – gram dalej', 'New card! Look for the next pictures on the TV.': 'Nowa plansza! Szukaj kolejnych obrazków na TV.',
  'You can switch non-stop play only before the game starts or after it ends.': 'Tryb non-stop można przełączyć tylko przed startem gry albo po jej zakończeniu.',
  'After a bingo the round goes on. When all pictures have been shown, a new round with new cards starts by itself after a short countdown.': 'Po bingo runda leci dalej. Gdy pokażą się wszystkie obrazki, po krótkim odliczaniu sama rusza nowa runda z nowymi planszami.',
  'Break between rounds in continuous play (seconds)': 'Przerwa między rundami w grze ciągłej (sekundy)',
  'Auto-start when this many players have joined': 'Start automatyczny, gdy dołączy tylu graczy',
  '0 = off (you start the game with the button). Works once per game; after “New game” it waits for players again.': '0 = wyłączone (grę startujesz przyciskiem). Działa raz na grę; po „Nowa gra” znowu czeka na graczy.',
  'Countdown before the auto-start (seconds)': 'Odliczanie przed startem automatycznym (sekundy)',
  'The TV shows the countdown so more people can still join. 0 = start immediately.': 'TV pokazuje odliczanie, żeby kolejne osoby zdążyły dołączyć. 0 = start od razu.', '🏆 Last round:': '🏆 Ostatnia runda:',
  'Break before the next game': 'Przerwa przed następną grą', '⏱ Start timer': '⏱ Włącz minutnik', 'Cancel timer': 'Anuluj minutnik',
  'Start the game automatically when the timer ends': 'Uruchom grę automatycznie po zakończeniu odliczania', 'min': 'min',
  'End the game first.': 'Najpierw zakończ grę.',
  'Report': 'Raport', 'Excel file with every round: summary, winners, draw order and players.': 'Plik Excel ze wszystkimi rundami: podsumowanie, zwycięzcy, kolejność losowania i gracze.',
  '⬇ Download report (Excel)': '⬇ Pobierz raport (Excel)', 'Clear report history': 'Wyczyść historię raportu',
  'You have your card!': 'Masz swoją planszę!', 'Every player gets a different card. Keep this page open during the game.': 'Każdy gracz ma inną planszę. Nie zamykaj tej strony w trakcie gry.',
  'Watch the TV': 'Patrz na TV', 'A new picture appears every': 'Nowy obrazek pojawia się co', 'seconds. The last three are shown under “Previous”.': 'sekund. Trzy ostatnie widać w sekcji „Poprzednie”.',
  'Find it and tap it': 'Znajdź i dotknij', 'Got the picture? Tap it and confirm. A mark cannot be undone, and a picture that has not been shown yet is a mistake that does not count.': 'Masz ten obrazek? Dotknij go i potwierdź. Zaznaczenia nie da się cofnąć, a obrazek, którego jeszcze nie było, to pomyłka, która się nie liczy.',
  'Full line = BINGO!': 'Pełna linia = BINGO!', 'Fill a whole row, column or diagonal (': 'Zaznacz cały rząd, kolumnę albo przekątną (', 'pictures). Your phone shows BINGO and you appear on the TV.': 'obrazków). Telefon pokaże BINGO, a Ty pojawisz się na TV.',
  'Skip': 'Pomiń', 'Next': 'Dalej', "Let's play!": 'Gram!', '▶ Watch the video (45 s)': '▶ Obejrzyj film (45 s)', 'How to play': 'Jak grać',
  'How to play (optional)': 'Instrukcja „Jak grać” (opcjonalnie)', 'Nothing is shown unless you turn it on here.': 'Nic się nie pokaże, dopóki tego tutaj nie włączysz.',
  '📺 TV': '📺 TV', '📱 Phones': '📱 Telefony', '▶ Show video on TV now': '▶ Pokaż film na TV teraz', '■ Stop video': '■ Zatrzymaj film',
  'Play the video on the TV during the break': 'Puszczaj film na TV w czasie przerwy', 'In a loop, with the QR code and the countdown in the corner.': 'W pętli, z kodem QR i odliczaniem w rogu.',
  'Show on all phones now': 'Pokaż teraz na wszystkich telefonach', 'Show to players when they join': 'Pokazuj graczom przy wejściu', 'Once per phone, plus a “?” button to open it again.': 'Raz na telefon, plus przycisk „?”, żeby otworzyć ją ponownie.',
  'Pause or end the game first.': 'Najpierw wstrzymaj albo zakończ grę.',
  'Save settings': 'Zapisz ustawienia', 'Saved ✓': 'Zapisano ✓', 'caption (optional)': 'podpis (opcjonalnie)',
  'The caption is shown on the TV under the picture': 'Podpis pokazuje się na TV pod obrazkiem', 'Delete': 'Usuń',
  'First fill in js/config.js with your Firebase details (see README).': 'Najpierw uzupełnij plik js/config.js danymi z Firebase (instrukcja w README).',
  'End the game?': 'Zakończyć grę?',
  'New game: every player gets a new card, and marks and the bingo list are cleared. Continue?': 'Nowa gra: każdy gracz dostanie nową planszę, zaznaczenia i lista bingo zostaną wyczyszczone. Kontynuować?',
  'Free all spots? Everyone gets a new number when they open the game again.': 'Zwolnić wszystkie miejsca? Każdy dostanie nowy numer przy następnym wejściu.',
  // błędy
  'This is not the organizer account (check adminEmail in js/config.js).': 'To konto nie jest kontem organizatora (sprawdź adminEmail w js/config.js).',
  'The game is already running.': 'Gra już trwa.', 'The game is not running.': 'Gra nie trwa.', 'The game is not paused.': 'Gra nie jest wstrzymana.',
  'Pause or end the game first.': 'Najpierw wstrzymaj albo zakończ grę.',
  'You cannot delete pictures during a game. End the game or click “New game”.': 'Nie można usuwać obrazków w trakcie gry. Zakończ grę albo kliknij „Nowa gra”.',
};

// Zdania z liczbami albo sklejane z innymi (zamiana wewnątrz tekstu)
const PATTERNS = [
  [/Player #(\d+)/g, 'Gracz nr $1'],
  [/^The game starts automatically when (\d+) players join$/, 'Gra wystartuje sama, gdy dołączy $1 graczy'],
  [/^Test (\d+)$/, 'Test $1'],
  [/At least (\d+) pictures are needed for a (\d)×(\d) card \(you have (\d+)\)\./g, 'Potrzeba co najmniej $1 obrazków do planszy $2×$3 (jest $4).'],
  [/The game needs at least (\d+) pictures \((\d)×(\d) card\)\. (\d+) more needed\./g, 'Do gry potrzeba co najmniej $1 obrazków (plansza $2×$3). Brakuje $4.'],
  [/You have (\d+) pictures\. With such a small pool, cards will be very similar and many players will get bingo at once\. (\d+)–(\d+) is better\./g, 'Masz $1 obrazków. Przy tak małej puli plansze graczy będą bardzo podobne i bingo padnie szybko u wielu osób naraz. Lepiej $2–$3.'],
  [/^(\d) in a row! Your bingo is on the TV screen\.$/, 'Masz $1 w linii! Twoje bingo widać na ekranie TV.'],
  [/New pictures join the draw only after you click “New game”\./g, 'Nowe obrazki wejdą do losowania dopiero po kliknięciu „Nowa gra”.'],
  [/^(\d+) in pool$/, '$1 w puli'],
  [/Added (\d+) pictures\./g, 'Dodano $1 obrazków.'],
  [/ Failed: /g, ' Nie udało się: '],
  [/Uploading… /g, 'Wgrywanie… '],
  [/The picture is too large/g, 'Obrazek jest za duży'],
  [/Cannot read the file/g, 'Nie da się odczytać pliku'],
];

export function t(s) {
  if (lang !== 'pl' || !s) return s;
  const core = s.trim();
  if (!core) return s;
  if (EXACT[core] != null) return s.replace(core, EXACT[core]);
  let out = s;
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep);
  return out;
}

function fixNode(n) {
  if (n.nodeType === 3) {
    const v = n.nodeValue, nv = t(v);
    if (nv !== v) n.nodeValue = nv;
  } else if (n.nodeType === 1) {
    if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'svg') return;
    for (const a of ['placeholder', 'title']) {
      const v = n.getAttribute && n.getAttribute(a);
      if (v) { const nv = t(v); if (nv !== v) n.setAttribute(a, nv); }
    }
    if (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA') return; // wartości wpisane przez ludzi zostają
    n.childNodes.forEach(fixNode);
  }
}

if (lang === 'pl') {
  document.documentElement.lang = 'pl';
  document.title = t(document.title);
  fixNode(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') fixNode(m.target);
      else if (m.type === 'attributes') fixNode(m.target);
      else m.addedNodes.forEach(fixNode);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title'] });
  const c = window.confirm.bind(window), al = window.alert.bind(window);
  window.confirm = (m) => c(t(m));
  window.alert = (m) => al(t(m));
}

/** Przełącznik PL | EN w podanym elemencie */
export function mountSwitch(el) {
  if (!el) return;
  el.classList.add('langsw');
  for (const code of ['pl', 'en']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = code.toUpperCase();
    if (code === lang) b.className = 'on';
    b.onclick = () => { try { localStorage.setItem(KEY, code); } catch (_) {} location.reload(); };
    el.appendChild(b);
  }
}
document.querySelectorAll('[data-langswitch]').forEach(mountSwitch);
