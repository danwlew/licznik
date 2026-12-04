const MINUTE = 60_000;

/**
 * Zwraca znacznik czasu (ms) najbliższego wystąpienia godziny „HH:mm”.
 * Jeśli ta godzina dziś już minęła (lub jest dokładnie teraz), alarm ustawiany jest na jutro.
 */
export function nextOccurrence(hhmm: string, now: Date = new Date()): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  const target = new Date(now);
  target.setHours(hours, minutes, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

/** Parsuje liczbę minut wpisaną przez użytkownika (dopuszcza ułamki, np. „0.5” lub „1,5”). */
export function parseMinutes(input: string): number | null {
  const value = Number(input.trim().replace(',', '.'));
  if (!Number.isFinite(value) || value <= 0 || value > 7 * 24 * 60) return null;
  return value;
}

export function durationToTarget(minutes: number, now: number = Date.now()): number {
  return now + Math.round(minutes * MINUTE);
}

/** Formatuje pozostały czas jako MM:SS albo H:MM:SS (gdy ≥ 1 h). Zaokrągla w górę do pełnej sekundy. */
export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatClock(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(timestamp);
}
