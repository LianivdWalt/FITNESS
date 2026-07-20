import { useEffect, useRef } from 'react';

/** Keeps the screen from sleeping while `active` (e.g. a timer is running) — no-ops
 * silently on browsers without the Screen Wake Lock API. */
export function useWakeLock(active: boolean) {
  const lockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let cancelled = false;

    navigator.wakeLock
      .request('screen')
      .then((lock) => {
        if (cancelled) {
          lock.release();
          return;
        }
        lockRef.current = lock;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      lockRef.current?.release();
      lockRef.current = null;
    };
  }, [active]);
}
