import { useEffect } from 'react';

/** Utrzymuje włączony ekran, dopóki `active` jest true (Screen Wake Lock API). */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const acquire = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (disposed) void lock.release();
        else sentinel = lock;
      } catch {
        // np. tryb oszczędzania baterii – nie jest to błąd krytyczny
      }
    };

    // Blokada jest zwalniana automatycznie po ukryciu karty – odnawiamy ją po powrocie.
    const onVisibilityChange = () => {
      if (!sentinel || sentinel.released) void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void sentinel?.release();
    };
  }, [active]);
}
