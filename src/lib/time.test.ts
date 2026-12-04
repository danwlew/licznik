import { describe, expect, it } from 'vitest';
import { durationToTarget, formatRemaining, nextOccurrence, parseMinutes } from './time.ts';

describe('nextOccurrence', () => {
  const now = new Date(2026, 11, 4, 14, 30, 15);

  it('zwraca dzisiejszą godzinę, jeśli jeszcze nie minęła', () => {
    expect(nextOccurrence('15:00', now)).toBe(new Date(2026, 11, 4, 15, 0).getTime());
  });

  it('przesuwa na jutro, jeśli godzina już minęła', () => {
    expect(nextOccurrence('09:15', now)).toBe(new Date(2026, 11, 5, 9, 15).getTime());
  });

  it('przesuwa na jutro bieżącą minutę', () => {
    expect(nextOccurrence('14:30', now)).toBe(new Date(2026, 11, 5, 14, 30).getTime());
  });

  it('odrzuca niepoprawne wartości', () => {
    expect(nextOccurrence('', now)).toBeNull();
    expect(nextOccurrence('24:00', now)).toBeNull();
    expect(nextOccurrence('12:60', now)).toBeNull();
    expect(nextOccurrence('abc', now)).toBeNull();
  });
});

describe('parseMinutes', () => {
  it('akceptuje liczby całkowite i ułamki z kropką lub przecinkiem', () => {
    expect(parseMinutes('5')).toBe(5);
    expect(parseMinutes('0.5')).toBe(0.5);
    expect(parseMinutes('1,5')).toBe(1.5);
  });

  it('odrzuca zero, wartości ujemne i śmieci', () => {
    expect(parseMinutes('0')).toBeNull();
    expect(parseMinutes('-3')).toBeNull();
    expect(parseMinutes('')).toBeNull();
    expect(parseMinutes('abc')).toBeNull();
  });
});

describe('durationToTarget', () => {
  it('dodaje minuty do znacznika czasu', () => {
    expect(durationToTarget(2, 1_000)).toBe(121_000);
  });
});

describe('formatRemaining', () => {
  it('formatuje minuty i sekundy', () => {
    expect(formatRemaining(65_000)).toBe('01:05');
  });

  it('pokazuje godziny dla długich odliczań', () => {
    expect(formatRemaining(2 * 3600_000 + 5 * 60_000 + 9_000)).toBe('2:05:09');
  });

  it('zaokrągla w górę i nie schodzi poniżej zera', () => {
    expect(formatRemaining(400)).toBe('00:01');
    expect(formatRemaining(-5_000)).toBe('00:00');
  });
});
