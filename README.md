# Obrazkowe BINGO (GitHub Pages + Firebase)

Gra na imprezę: na TV co 10 sekund pojawia się obrazek, a gracze szukają go na swoich planszach 5×5 w telefonach.

Strony działają na **GitHub Pages**. Synchronizację między TV i telefonami robi darmowa baza **Firebase** (Google). Konfiguracja zajmuje jednorazowo ok. 15 minut.

## Ekrany

| Strona | Dla kogo | Co robi |
|---|---|---|
| `play.html` | telefony graczy (tu prowadzi kod QR) | własna plansza 5×5, bez logowania |
| `tv.html` | telewizor / projektor | obrazek, pasek czasu, kod QR, lista bingo |
| `admin.html` | organizator | dodawanie obrazków, start/pauza, ustawienia |

TV i panel wymagają zalogowania kontem organizatora. Gracze się nie logują.

---

## Konfiguracja krok po kroku

### 1. Pliki na GitHubie

Wrzuć zawartość tej paczki do **głównego folderu** repozytorium (tak, żeby `index.html` leżał obok `README.md`).
Jeśli w repo są pliki ze starej wersji (`server.js`, `package.json`, `package-lock.json`, `Dockerfile`, folder `public`), usuń je, bo nie są już potrzebne.

### 2. Projekt Firebase

1. Wejdź na https://console.firebase.google.com i kliknij **Utwórz projekt** (Google Analytics możesz wyłączyć).
2. **Firestore Database** → **Utwórz bazę danych** → wersja **Standard** → lokalizacja np. `europe-central2 (Warszawa)` → tryb **produkcyjny**.
3. **Authentication** → **Rozpocznij** → zakładka **Metoda logowania** → włącz:
   - **Anonimowe** (dla graczy),
   - **E-mail/hasło** (dla organizatora).
4. **Authentication** → zakładka **Użytkownicy** → **Dodaj użytkownika**: Twój e-mail i hasło. Tym kontem będziesz logować się do panelu i na TV.
5. **Ustawienia projektu** (zębatka) → **Twoje aplikacje** → ikona **`</>`** (aplikacja internetowa) → nadaj nazwę → **Zarejestruj**. Skopiuj pokazany obiekt `firebaseConfig`.

### 3. Plik `js/config.js`

Otwórz `js/config.js` (na GitHubie: kliknij plik → ołówek „Edit”) i:
- w miejsce `WKLEJ_TUTAJ` wklej wartości z `firebaseConfig`,
- w `adminEmail` wpisz e-mail z kroku 2.4.

Zapisz (Commit changes). Klucz `apiKey` może być publiczny, tak działa Firebase. Dane chronią reguły z kroku 4.

### 4. Reguły bezpieczeństwa

1. Otwórz plik `firestore.rules` i skopiuj całą zawartość.
2. Firebase → **Firestore Database** → zakładka **Reguły** → zastąp wszystko skopiowanym tekstem.
3. W linijce `request.auth.token.email == 'twoj@email.pl'` wpisz swój e-mail organizatora.
4. Kliknij **Opublikuj**.

### 5. Autoryzowana domena

Firebase → **Authentication** → **Ustawienia** → **Autoryzowane domeny** → **Dodaj domenę** → `TWOJ-LOGIN.github.io`.

### 6. GitHub Pages

Repozytorium → **Settings** → **Pages** → Source: **Deploy from a branch** → gałąź `main`, folder `/ (root)` → **Save**.
Po minucie strona będzie pod adresem `https://TWOJ-LOGIN.github.io/PGBingo/`.

---

## Jak poprowadzić grę

1. Otwórz `https://TWOJ-LOGIN.github.io/PGBingo/admin.html`, zaloguj się i wgraj obrazki. Minimum to tyle, ile pól ma plansza (16, 25 albo 36). Najlepiej 2–3 razy więcej, np. 50–75 przy planszy 5×5.
2. Na telewizorze otwórz `.../tv.html` i zaloguj się tym samym kontem. Kliknij „Pełny ekran”.
3. Gracze skanują kod QR z TV. Licznik graczy aktualizuje się co kilka sekund.
4. W panelu kliknij **Start**.

**Ekran TV musi być otwarty przez całą grę.** To on zatwierdza zgłoszenia bingo i pokazuje komunikaty.

### Przyciski w panelu

- **Start**: zaczyna losowanie (losowa kolejność, bez powtórzeń).
- **Pauza / Wznów**: wstrzymuje i wznawia odliczanie.
- **Następny obrazek**: pomija resztę czasu bieżącego obrazka.
- **Zakończ**: kończy grę, TV pokazuje zwycięzców.
- **Nowa gra**: każdy dostaje nową planszę bez ponownego skanowania.
- **Zwolnij wszystkie miejsca**: przy następnym wejściu gracze dostaną nowe numery.

## Zasady w aplikacji

- Każdy gracz dostaje losową planszę z różnych obrazków z puli. Rozmiar planszy ustawiasz w panelu: 4×4 (16 obrazków), 5×5 (25) albo 6×6 (36). Zmienić go można tylko przed startem albo po zakończeniu gry.
- Plansza jest przypisana do telefonu. Po odświeżeniu strony gracz ma tę samą planszę i zaznaczenia.
- Gracz dotyka obrazka i potwierdza. **Zaznaczenia nie da się cofnąć.**
- Zaznaczenie obrazka, którego jeszcze nie było na TV, zostaje jako pomyłka (czerwony ✕) i nie liczy się do bingo.
- Pełna linia poprawnych zaznaczeń (poziomo, pionowo, po przekątnej) = BINGO. Telefon to pokazuje, a TV sprawdza zgłoszenie i wyświetla komunikat.
- Domyślnie losowanie staje po każdym bingo (można wyłączyć w ustawieniach).
- Limit miejsc domyślnie 400.
- Opcja „Wymagaj imienia i nazwiska”: gracz wpisuje je na telefonie, a przy bingo widać je na TV. Bez niej TV pokazuje „Gracz nr 12”.

## Dobrze wiedzieć

- **Darmowy limit Firebase** to 50 000 odczytów i 20 000 zapisów dziennie. Jedna gra na 400 osób zużywa szacunkowo 10–15 tys. odczytów i ok. 2 tys. zapisów. Zużycie widać w Firebase → Firestore → Użycie.
- Obrazki są zmniejszane w przeglądarce przy wgrywaniu i trzymane w Firebase, nie na GitHubie.
- Zaznaczenia są zapisane w telefonie gracza. Wyczyszczenie danych przeglądarki je usuwa.
- Gra jest zabezpieczona przed przypadkowym klikaniem i zgadywaniem, ale nie przed kimś, kto zna się na narzędziach programisty w przeglądarce. Na imprezę to wystarcza.
- Strony nie działają po otwarciu pliku z dysku (dwuklik na `tv.html`). Muszą być otwarte z adresu GitHub Pages.
