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
3. **Authentication** → **Rozpocznij** → zakładka **Metoda logowania** → włącz **E-mail/hasło** (dla organizatora). Gracze się nie logują.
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

## Przed imprezą: lista kontrolna (400 osób)

1. **Plan Blaze w Firebase z alertem budżetu.** Darmowy plan to 50 000 odczytów i 20 000 zapisów dziennie. Jedna gra na 400 osób zużywa ok. 15–25 tys. odczytów, a próby i test obciążenia też się liczą. Po przekroczeniu limitu w darmowym planie baza przestaje odpowiadać i gra staje. W planie Blaze ten sam darmowy limit dalej obowiązuje, a nadwyżka kosztuje grosze. Ustaw alert budżetu, np. 5 zł.
2. **Limity liczą się od ok. 9:00 polskiego czasu** (północ czasu pacyficznego). Duże testy rób dzień wcześniej.
3. **Test obciążenia** w panelu (sekcja „Test obciążenia”): symuluje 400 wejść naraz na prawdziwym Firebase i pokazuje czasy. Po teście miejsca są zwalniane.
4. **Próba z ludźmi**: 10–20 telefonów, cała gra od skanu do bingo, najlepiej na sali i w tej samej sieci co na imprezie.
5. **Miejsca z zapasem**: ustaw 450 dla 400 osób (ktoś otworzy kod w innej przeglądarce i zajmie drugie miejsce).
6. **Sieć**: telefon przy wejściu pobiera ok. 1–1,5 MB. Najpewniej na internecie komórkowym albo na mocnym Wi-Fi dla gości.
7. **TV i panel na dwóch różnych urządzeniach**, oba zalogowane. Oba potrafią zatwierdzać bingo, więc jedno może zastąpić drugie. Wyłącz usypianie ekranu, podłącz zasilanie, a laptop przy TV najlepiej po kablu.
8. **Reguły**: po każdej zmianie pliku `firestore.rules` wklej go ponownie w Firebase → Firestore → Reguły → Opublikuj.

## Minutnik i raport

- **Minutnik przerwy** (panel → sekcja Gra): ustaw minuty i kliknij „Włącz minutnik”. Na TV pojawia się duże odliczanie i lista zwycięzców poprzedniej rundy, a na telefonach podpowiedź z czasem. Jeśli poprzednia gra była zakończona, gracze od razu dostają nowe plansze. Z zaznaczonym startem automatycznym gra rusza sama po zerze, ale TV albo panel muszą być wtedy otwarte.
- **Raport Excel** (panel → Raport): plik z arkuszami Podsumowanie, Zwycięzcy, Losowanie i Gracze. Rundy zapisują się same po zakończeniu albo po przerwaniu nową grą. Przed imprezą kliknij „Wyczyść historię raportu”, żeby usunąć próby.
- Nazwy obrazków w raporcie pochodzą z podpisów, a gdy ich nie ma, z nazw plików (np. „renifer”). Obrazki wgrane przed wersją v9 nie mają zapisanej nazwy pliku: w raporcie będą jako „Obrazek 12”, chyba że wgrasz je ponownie albo dodasz podpisy.

## Instrukcja „Jak grać” (opcjonalna)

Domyślnie nic się nie pokazuje. W panelu, w sekcji Gra, możesz:
- **TV**: puścić film z instrukcją przyciskiem „Pokaż film na TV teraz” (raz, ok. 45 s) albo zaznaczyć „Puszczaj film na TV w czasie przerwy”. Wtedy film leci w pętli podczas minutnika, a w rogu widać kod QR i odliczanie.
- **Telefony**: kliknąć „Pokaż teraz na wszystkich telefonach” albo zaznaczyć „Pokazuj graczom przy wejściu”. Wtedy każdy telefon raz zobaczy instrukcję w 4 krokach i będzie mieć przycisk „?”, żeby otworzyć ją ponownie.
- Filmy są w folderze `media` (po polsku i po angielsku, wybierane według języka ekranu).
