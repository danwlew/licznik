# Synthwave Timer (Liczniczek)

Minutnik z neonowym motywem synthwave. Odliczanie do konkretnej godziny albo przez zadaną liczbę minut, alarm dźwiękowy lub wideo z YouTube. Interfejs po polsku i angielsku.

## Funkcje

- **Godzina zakończenia** – alarm o wskazanej godzinie (jeśli już minęła, alarm ustawia się na jutro).
- **Czas trwania** – odliczanie w minutach, także ułamkowych (`0.5`, `1,5`).
- **Dokładne odliczanie** – czas liczony od znacznika zakończenia, więc nie „dryfuje” i działa poprawnie w karcie w tle. Odświeżenie strony nie przerywa odliczania.
- **Alarm** – wbudowany sygnał generowany przez Web Audio API (bez zewnętrznych plików) albo film z YouTube (tryb `youtube-nocookie.com`). Wyłączenie przyciskiem lub klawiszem `Esc`.
- **Ekran nie gaśnie** w trakcie odliczania (Screen Wake Lock API, jeśli przeglądarka wspiera).
- **Pozostały czas w tytule karty.**
- **Historia** ostatnich 5 liczników, nazw i adresów YouTube – tylko w `localStorage`.
- **Dostępność** – etykiety pól, obsługa klawiatury, widoczny fokus, `prefers-reduced-motion`.

> Na iOS Safari film z YouTube może wymagać dotknięcia „odtwórz” – system blokuje automatyczne odtwarzanie z dźwiękiem. Wbudowany sygnał działa bez tego ograniczenia.

## Wymagania

- Node.js 22.12+ (zalecany 24 LTS)

## Uruchomienie

```bash
git clone https://github.com/danwlew/licznik.git
cd licznik
npm ci
npm run dev
```

## Skrypty

| Polecenie           | Opis                                     |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | serwer deweloperski                      |
| `npm run build`     | sprawdzenie typów i build produkcyjny    |
| `npm run preview`   | podgląd buildu                           |
| `npm run lint`      | ESLint                                   |
| `npm run typecheck` | TypeScript                               |
| `npm test`          | testy jednostkowe (Vitest)               |

## Technologie

React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4 · Vitest · ESLint 10

## Struktura

```
src/
  App.tsx                 widok i logika licznika
  i18n.ts                 teksty PL/EN
  components/NeonButton   przycisk w stylu neon
  hooks/useWakeLock       blokada wygaszania ekranu
  lib/time.ts             obliczenia czasu (+ testy)
  lib/youtube.ts          rozpoznawanie linków YouTube (+ testy)
  lib/alarm.ts            sygnał alarmu (Web Audio)
  lib/storage.ts          trwały stan w localStorage + migracja ze starej wersji
```

## Licencja

Bierzcie i dzielcie się.

## Autor

Daniel L.
