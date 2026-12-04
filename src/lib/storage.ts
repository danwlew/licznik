import { useEffect, useState } from 'react';

const PREFIX = 'licznik:';

function read<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    // Brak dostępu do localStorage (tryb prywatny, polityka przeglądarki) albo uszkodzone dane.
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Brak miejsca lub dostępu – aplikacja działa dalej bez zapisu.
  }
}

/** useState synchronizowany z localStorage, z walidacją wczytanych danych. */
export function usePersistentState<T>(key: string, initial: T, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => read(key, initial, isValid));
  useEffect(() => write(key, value), [key, value]);
  return [value, setValue] as const;
}

export const isString = (v: unknown): v is string => typeof v === 'string';
export const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
export const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(isString);
export const isNullableNumber = (v: unknown): v is number | null => v === null || typeof v === 'number';

/**
 * Jednorazowa migracja ustawień zapisanych przez wersję 0.x (klucze bez prefiksu),
 * żeby użytkownicy nie stracili historii po aktualizacji.
 */
export function migrateLegacyStorage() {
  try {
    if (localStorage.getItem(`${PREFIX}migrated`) !== null) return;
    const legacy = (key: string) => localStorage.getItem(key);
    const parseJson = (raw: string | null): unknown => {
      try {
        return raw === null ? undefined : JSON.parse(raw);
      } catch {
        return undefined;
      }
    };

    const appName = legacy('appName');
    if (appName) write('appName', appName);
    const youtubeUrl = legacy('youtubeUrl');
    if (youtubeUrl) write('youtubeUrl', youtubeUrl);
    const useDefaultSound = legacy('useDefaultSound');
    if (useDefaultSound !== null) write('useDefaultSound', useDefaultSound === 'true');
    const isEnglish = legacy('isEnglish');
    if (isEnglish !== null) write('lang', isEnglish === 'true' ? 'en' : 'pl');

    for (const key of ['youtubeHistory', 'nameHistory', 'timerHistory']) {
      const value = parseJson(legacy(key));
      if (Array.isArray(value)) write(key, value);
    }

    for (const key of [
      'appName',
      'youtubeUrl',
      'useDefaultSound',
      'isEnglish',
      'youtubeHistory',
      'timerHistory',
      'nameHistory',
    ]) {
      localStorage.removeItem(key);
    }
    localStorage.setItem(`${PREFIX}migrated`, '1');
  } catch {
    // ignorujemy – migracja jest „best effort”
  }
}
