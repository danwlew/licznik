import { useEffect, useId, useState, type FormEvent } from 'react';
import { NeonButton } from './components/NeonButton.tsx';
import { useWakeLock } from './hooks/useWakeLock.ts';
import { detectLang, isLang, TEXTS } from './i18n.ts';
import { BeepAlarm } from './lib/alarm.ts';
import {
  isBoolean,
  isNullableNumber,
  isString,
  isStringArray,
  usePersistentState,
} from './lib/storage.ts';
import { durationToTarget, formatClock, formatRemaining, nextOccurrence, parseMinutes } from './lib/time.ts';
import { embedUrl, parseYoutubeId, watchUrl } from './lib/youtube.ts';

type TimerPreset = { type: 'endTime' | 'duration'; value: string };

const isTimerPresetArray = (v: unknown): v is TimerPreset[] =>
  Array.isArray(v) &&
  v.every(
    (item: unknown) =>
      typeof item === 'object' &&
      item !== null &&
      'type' in item &&
      'value' in item &&
      (item.type === 'endTime' || item.type === 'duration') &&
      typeof item.value === 'string',
  );

const HISTORY_LIMIT = 5;

/** Dodaje element na początek listy bez duplikatów i przycina do limitu. */
function pushUnique<T>(list: T[], item: T, same: (a: T, b: T) => boolean = Object.is): T[] {
  return [item, ...list.filter((x) => !same(x, item))].slice(0, HISTORY_LIMIT);
}

const inputClass =
  'w-full rounded-lg border-2 border-cyan-400 bg-black p-2 text-cyan-400 placeholder-cyan-700 focus:border-purple-500 focus:outline-none';

export default function App() {
  const ids = useId();

  // Ustawienia zapamiętywane w przeglądarce
  const [lang, setLang] = usePersistentState('lang', detectLang(), isLang);
  const t = TEXTS[lang];
  const [appName, setAppName] = usePersistentState('appName', t.defaultAppName, isString);
  const [useDefaultSound, setUseDefaultSound] = usePersistentState('useDefaultSound', true, isBoolean);
  const [youtubeUrl, setYoutubeUrl] = usePersistentState('youtubeUrl', '', isString);
  const [youtubeHistory, setYoutubeHistory] = usePersistentState<string[]>('youtubeHistory', [], isStringArray);
  const [timerHistory, setTimerHistory] = usePersistentState<TimerPreset[]>('timerHistory', [], isTimerPresetArray);
  const [nameHistory, setNameHistory] = usePersistentState<string[]>('nameHistory', [], isStringArray);
  // Moment alarmu (ms) – zapisany, więc odświeżenie strony nie gubi odliczania
  const [targetAt, setTargetAt] = usePersistentState<number | null>('targetAt', null, isNullableNumber);

  // Stan formularza i interfejsu
  const [endTime, setEndTime] = useState('');
  const [minutes, setMinutes] = useState('');
  const [error, setError] = useState('');
  const [ringing, setRinging] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [alarm] = useState(() => new BeepAlarm());

  const isRunning = targetAt !== null;
  const remaining = isRunning ? targetAt - now : 0;
  const videoId = useDefaultSound ? null : parseYoutubeId(youtubeUrl);

  useWakeLock(isRunning || ringing);

  // Odświeżanie wyświetlanego czasu
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [isRunning]);

  // Jeden timer ustawiony na dokładny moment alarmu – odporny na dryf i dławienie kart w tle
  useEffect(() => {
    if (targetAt === null) return;
    const id = window.setTimeout(
      () => {
        setTargetAt(null);
        setRinging(true);
      },
      Math.max(0, targetAt - Date.now()),
    );
    return () => window.clearTimeout(id);
  }, [targetAt, setTargetAt]);

  // Dźwięk alarmu (YouTube odtwarza się w osadzonym odtwarzaczu)
  useEffect(() => {
    if (!ringing || videoId) return;
    alarm.start();
    navigator.vibrate?.([300, 200, 300, 200, 300]);
    return () => alarm.stop();
  }, [ringing, videoId, alarm]);

  // Tytuł karty pokazuje pozostały czas
  useEffect(() => {
    document.title = ringing
      ? `⏰ ${t.timeUp} · ${appName}`
      : isRunning
        ? `${formatRemaining(remaining)} · ${appName}`
        : appName || 'Liczniczek';
  }, [ringing, isRunning, remaining, appName, t.timeUp]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const startTimer = (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const parsedMinutes = parseMinutes(minutes);
    const target = endTime ? nextOccurrence(endTime) : parsedMinutes ? durationToTarget(parsedMinutes) : null;
    if (target === null) {
      setError(t.errorNoTime);
      return;
    }
    if (!useDefaultSound && !videoId) {
      setError(t.errorYoutube);
      return;
    }

    // Kliknięcie to gest użytkownika – odblokowujemy dźwięk, by alarm mógł zagrać później
    alarm.unlock();

    setNow(Date.now());
    setTargetAt(target);
    setTimerHistory((h) =>
      pushUnique(
        h,
        endTime ? { type: 'endTime', value: endTime } : { type: 'duration', value: minutes.trim() },
        (a, b) => a.type === b.type && a.value === b.value,
      ),
    );
    if (appName.trim()) setNameHistory((h) => pushUnique(h, appName.trim()));
    if (!useDefaultSound) setYoutubeHistory((h) => pushUnique(h, youtubeUrl.trim()));
  };

  const resetTimer = () => {
    setTargetAt(null);
    setRinging(false);
    setEndTime('');
    setMinutes('');
    setError('');
  };

  const clearHistory = () => {
    setYoutubeHistory([]);
    setTimerHistory([]);
    setNameHistory([]);
  };

  const applyPreset = (preset: TimerPreset) => {
    if (preset.type === 'endTime') {
      setEndTime(preset.value);
      setMinutes('');
    } else {
      setMinutes(preset.value);
      setEndTime('');
    }
  };

  // Escape wyłącza dzwoniący alarm
  useEffect(() => {
    if (!ringing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRinging(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ringing]);

  const idle = !isRunning && !ringing;

  return (
    <div className="flex min-h-dvh flex-col items-center px-4 pt-8 pb-28">
      <main className="flex w-full max-w-md flex-1 flex-col items-center justify-center text-center">
        {idle && (
          <>
            <label htmlFor={`${ids}-name`} className="sr-only">
              {t.appNameLabel}
            </label>
            <textarea
              id={`${ids}-name`}
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder={t.appNamePlaceholder}
              rows={2}
              maxLength={80}
              className={`${inputClass} mb-4 resize-none text-center text-xl`}
            />
          </>
        )}

        <h1 className="mb-8 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text p-4 text-4xl font-bold break-words whitespace-pre-wrap text-transparent motion-safe:animate-pulse-neon">
          {appName || t.defaultAppName}
        </h1>

        {idle && (
          <form onSubmit={startTimer} noValidate className="w-full space-y-4">
            <div>
              <label htmlFor={`${ids}-end`} className="mb-1 block text-sm">
                {t.endTimeLabel}
              </label>
              <input
                id={`${ids}-end`}
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setMinutes('');
                }}
                className={`${inputClass} h-12 [color-scheme:dark]`}
              />
            </div>

            <div>
              <label htmlFor={`${ids}-min`} className="mb-1 block text-sm">
                {t.durationLabel}
              </label>
              <input
                id={`${ids}-min`}
                type="text"
                inputMode="decimal"
                value={minutes}
                onChange={(e) => {
                  setMinutes(e.target.value);
                  setEndTime('');
                }}
                placeholder={t.durationPlaceholder}
                className={`${inputClass} h-12`}
              />
            </div>

            <div className="flex items-center justify-center gap-2">
              <input
                id={`${ids}-sound`}
                type="checkbox"
                checked={useDefaultSound}
                onChange={(e) => setUseDefaultSound(e.target.checked)}
                className="size-4 accent-cyan-400"
              />
              <label htmlFor={`${ids}-sound`} className="text-sm">
                {t.useDefaultSoundLabel}
              </label>
            </div>

            {!useDefaultSound && (
              <div>
                <label htmlFor={`${ids}-yt`} className="mb-1 block text-sm">
                  {t.youtubeUrlLabel}
                </label>
                <input
                  id={`${ids}-yt`}
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder={t.youtubeUrlPlaceholder}
                  className={`${inputClass} h-12`}
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-pink-400">
                {error}
              </p>
            )}

            <NeonButton type="submit" color="#22d3ee">
              {t.startTimer}
            </NeonButton>
          </form>
        )}

        {isRunning && (
          <>
            <div role="timer" className="mt-4 font-mono text-6xl tabular-nums sm:text-7xl">
              {formatRemaining(remaining)}
            </div>
            <p className="mt-4 text-lg">
              {t.alarmSetTo}: <span className="font-bold">{formatClock(targetAt, t.locale)}</span>
            </p>
          </>
        )}

        {ringing && (
          <div role="alert" className="flex flex-col items-center gap-6">
            <p className="text-5xl font-bold text-pink-400 motion-safe:animate-pulse">{t.timeUp}</p>
            {!videoId && (
              <NeonButton color="#ec4899" onClick={() => setRinging(false)} autoFocus>
                {t.stopAlarm}
              </NeonButton>
            )}
          </div>
        )}
      </main>

      {ringing && videoId && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/90 p-4">
          <iframe
            className="aspect-video w-full max-w-3xl rounded-lg"
            src={embedUrl(videoId)}
            title="YouTube"
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <div className="flex flex-wrap justify-center gap-4">
            <NeonButton color="#ec4899" onClick={() => setRinging(false)} autoFocus>
              {t.stopAlarm}
            </NeonButton>
            <a
              href={watchUrl(videoId)}
              target="_blank"
              rel="noopener noreferrer"
              className="self-center text-cyan-400 underline underline-offset-4"
            >
              {t.openOnYoutube}
            </a>
          </div>
        </div>
      )}

      {showAdvanced && (
        <section
          id={`${ids}-advanced`}
          aria-labelledby={`${ids}-advanced-title`}
          className="fixed right-4 bottom-20 left-4 z-10 mx-auto max-w-xl space-y-4 rounded-lg border-2 border-cyan-400 bg-black p-4"
        >
          <h2 id={`${ids}-advanced-title`} className="text-lg font-bold">
            {t.advanced}
          </h2>
          <HistorySelect
            id={`${ids}-h-yt`}
            label={t.youtubeHistory}
            placeholder={t.pickFromHistory}
            items={youtubeHistory.map((url) => ({ label: url, value: url }))}
            onPick={(url) => {
              setYoutubeUrl(url);
              setUseDefaultSound(false);
              setShowAdvanced(false);
            }}
          />
          <HistorySelect
            id={`${ids}-h-timer`}
            label={t.timerHistory}
            placeholder={t.pickFromHistory}
            items={timerHistory.map((p) => ({
              label: p.type === 'endTime' ? t.endTimeEntry(p.value) : t.durationEntry(p.value),
              value: p,
            }))}
            onPick={(preset) => {
              applyPreset(preset);
              setShowAdvanced(false);
            }}
          />
          <HistorySelect
            id={`${ids}-h-name`}
            label={t.nameHistory}
            placeholder={t.pickFromHistory}
            items={nameHistory.map((name) => ({ label: name, value: name }))}
            onPick={(name) => {
              setAppName(name);
              setShowAdvanced(false);
            }}
          />
          <NeonButton color="#f59e0b" onClick={clearHistory}>
            {t.clearHistory}
          </NeonButton>
        </section>
      )}

      <nav className="fixed right-4 bottom-4 left-4 flex justify-between gap-2">
        <NeonButton color="#ec4899" onClick={resetTimer}>
          {t.reset}
        </NeonButton>
        <NeonButton
          color="#4ade80"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          aria-controls={`${ids}-advanced`}
        >
          {t.advanced}
        </NeonButton>
        <NeonButton
          color="#8b5cf6"
          onClick={() => setLang(lang === 'pl' ? 'en' : 'pl')}
          aria-label={t.switchLanguageLabel}
          lang={lang === 'pl' ? 'en' : 'pl'}
        >
          {t.switchLanguage}
        </NeonButton>
      </nav>

      <footer className="mt-8 max-w-md text-center text-sm text-cyan-600">
        <p>{t.storageNotice}</p>
      </footer>
    </div>
  );
}

type HistorySelectProps<T> = {
  id: string;
  label: string;
  placeholder: string;
  items: { label: string; value: T }[];
  onPick: (value: T) => void;
};

function HistorySelect<T>({ id, label, placeholder, items, onPick }: HistorySelectProps<T>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">
        {label}
      </label>
      <select
        id={id}
        value=""
        disabled={items.length === 0}
        onChange={(e) => {
          const item = items[Number(e.target.value)];
          if (item) onPick(item.value);
        }}
        className={`${inputClass} disabled:opacity-50`}
      >
        <option value="">{placeholder}</option>
        {items.map((item, index) => (
          <option key={`${index}-${item.label}`} value={index}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
