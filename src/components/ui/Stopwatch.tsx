import React, { useEffect, useState } from 'react';
import { Play, Square, RotateCcw } from 'lucide-react';
import { useWakeLock } from '@/hooks/useWakeLock';

interface StopwatchProps {
  onStop: (minutes: number) => void;
}

/** Counts up from zero — for recovery_time_minutes: start it the moment the session
 * ends, stop it when the horse's breathing is back to normal, and it fills the field
 * for you (still freely editable afterward). */
export const Stopwatch: React.FC<StopwatchProps> = ({ onStop }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  useWakeLock(isRunning);

  useEffect(() => {
    if (!isRunning) return;
    const id = setTimeout(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearTimeout(id);
  }, [isRunning, elapsedSeconds]);

  const stop = () => {
    setIsRunning(false);
    onStop(Math.round(elapsedSeconds / 60));
  };

  const reset = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
  };

  const mm = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
  const ss = (elapsedSeconds % 60).toString().padStart(2, '0');

  return (
    <div className="flex items-center gap-2 mt-1.5">
      <span className="font-mono text-lg font-semibold px-2.5 py-1 rounded-lg border border-paddock-green text-paddock-cream tabular-nums">
        {mm}:{ss}
      </span>
      {!isRunning ? (
        <button
          type="button"
          onClick={() => setIsRunning(true)}
          className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
          aria-label="Start recovery stopwatch"
        >
          <Play className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={stop}
          className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-amber text-paddock-dark hover:bg-paddock-amber/80 active:scale-95 transition"
          aria-label="Stop recovery stopwatch and fill the field"
        >
          <Square className="w-5 h-5" />
        </button>
      )}
      <button
        type="button"
        onClick={reset}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
        aria-label="Reset recovery stopwatch"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </div>
  );
};
