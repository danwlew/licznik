export type Lang = 'pl' | 'en';

export const isLang = (v: unknown): v is Lang => v === 'pl' || v === 'en';

export const detectLang = (): Lang => (navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en');

const pl = {
  locale: 'pl-PL',
  defaultAppName: 'Synthwave Timer',
  appNameLabel: 'Nazwa licznika',
  appNamePlaceholder: 'Wpisz nazwę licznika',
  endTimeLabel: 'Ustaw godzinę zakończenia',
  durationLabel: 'Lub ustaw czas trwania (minuty)',
  durationPlaceholder: 'np. 25',
  useDefaultSoundLabel: 'Użyj domyślnego dźwięku (odznacz, aby użyć YouTube)',
  youtubeUrlLabel: 'Adres filmu YouTube',
  youtubeUrlPlaceholder: 'https://youtu.be/…',
  startTimer: 'Rozpocznij odliczanie',
  reset: 'Resetuj',
  stopAlarm: 'Wyłącz alarm',
  alarmSetTo: 'Alarm ustawiony na',
  timeUp: 'Czas minął!',
  openOnYoutube: 'Otwórz w YouTube',
  storageNotice:
    'Ustawienia i historia są zapisywane tylko lokalnie w Twojej przeglądarce. Alarm z YouTube łączy się z serwerami Google.',
  advanced: 'Zaawansowane',
  youtubeHistory: 'Historia YouTube',
  timerHistory: 'Historia liczników',
  nameHistory: 'Historia nazw',
  pickFromHistory: 'Wybierz z historii…',
  clearHistory: 'Wyczyść historię',
  endTimeEntry: (v: string) => `Do godziny ${v}`,
  durationEntry: (v: string) => `${v} min`,
  switchLanguage: 'English',
  switchLanguageLabel: 'Switch to English',
  errorNoTime: 'Podaj godzinę zakończenia albo liczbę minut większą od zera.',
  errorYoutube: 'Nie rozpoznano adresu YouTube – wklej link do filmu.',
};

export type Texts = typeof pl;

const en: Texts = {
  locale: 'en-GB',
  defaultAppName: 'Synthwave Timer',
  appNameLabel: 'Timer name',
  appNamePlaceholder: 'Enter timer name',
  endTimeLabel: 'Set end time',
  durationLabel: 'Or set duration (minutes)',
  durationPlaceholder: 'e.g. 25',
  useDefaultSoundLabel: 'Use default sound (uncheck to use YouTube)',
  youtubeUrlLabel: 'YouTube video URL',
  youtubeUrlPlaceholder: 'https://youtu.be/…',
  startTimer: 'Start timer',
  reset: 'Reset',
  stopAlarm: 'Stop alarm',
  alarmSetTo: 'Alarm set to',
  timeUp: "Time's up!",
  openOnYoutube: 'Open on YouTube',
  storageNotice:
    'Settings and history are stored only locally in your browser. The YouTube alarm connects to Google servers.',
  advanced: 'Advanced',
  youtubeHistory: 'YouTube history',
  timerHistory: 'Timer history',
  nameHistory: 'Name history',
  pickFromHistory: 'Pick from history…',
  clearHistory: 'Clear history',
  endTimeEntry: (v: string) => `Until ${v}`,
  durationEntry: (v: string) => `${v} min`,
  switchLanguage: 'Polski',
  switchLanguageLabel: 'Przełącz na polski',
  errorNoTime: 'Enter an end time or a number of minutes greater than zero.',
  errorYoutube: 'Could not recognise the YouTube URL – paste a link to a video.',
};

export const TEXTS: Record<Lang, Texts> = { pl, en };
