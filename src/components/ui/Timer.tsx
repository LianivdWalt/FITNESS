import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useWakeLock } from '@/hooks/useWakeLock';

interface TimerProps {
  label: string;
  minutes: number;
  onComplete?: () => void;
}

function playDoneSound() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const beepAt = (startTime: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.4);
  };
  const now = ctx.currentTime;
  beepAt(now);
  beepAt(now + 0.5);
  beepAt(now + 1.0);
}

/** Countdown timer for a timed field (e.g. lunge minutes). Beeps + vibrates at zero.
 * Resets to match `minutes` whenever it changes and isn't currently running, so editing
 * the target field (or the weekly-progression pre-fill) keeps the timer in sync. */
export const Timer: React.FC<TimerProps> = ({ label, minutes, onComplete }) => {
  const target = Math.max(0, Math.round(minutes * 60));
  const [remainingSeconds, setRemainingSeconds] = useState(target);
  const [isRunning, setIsRunning] = useState(false);
  const isRunningRef = useRef(isRunning);
  isRunningRef.current = isRunning;
  useWakeLock(isRunning);

  useEffect(() => {
    if (!isRunningRef.current) setRemainingSeconds(target);
  }, [target]);

  useEffect(() => {
    if (!isRunning) return;
    if (remainingSeconds <= 0) {
      setIsRunning(false);
      playDoneSound();
      navigator.vibrate?.([200, 100, 200, 100, 200]);
      onComplete?.();
      return;
    }
    const id = setTimeout(() => setRemainingSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [isRunning, remainingSeconds]);

  const toggle = () => {
    if (remainingSeconds <= 0) setRemainingSeconds(target);
    setIsRunning((r) => !r);
  };

  const reset = () => {
    setIsRunning(false);
    setRemainingSeconds(target);
  };

  const mm = Math.floor(remainingSeconds / 60).toString().padStart(2, '0');
  const ss = (remainingSeconds % 60).toString().padStart(2, '0');
  const isDone = remainingSeconds <= 0 && !isRunning;

  if (target <= 0) return null;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`font-mono text-lg font-semibold px-2.5 py-1 rounded-lg border tabular-nums ${
          isDone ? 'border-paddock-amber text-paddock-amber' : 'border-paddock-green text-paddock-cream'
        }`}
      >
        {mm}:{ss}
      </span>
      <button
        type="button"
        onClick={toggle}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
        aria-label={isRunning ? `Pause ${label} timer` : `Start ${label} timer`}
      >
        {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
      </button>
      <button
        type="button"
        onClick={reset}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
        aria-label={`Reset ${label} timer`}
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </div>
  );
};
