import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface RepCounterProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
}

/** Tap +/- counter for rep/count fields — faster and more accurate than typing a number
 * on a phone one-handed while holding a horse. */
export const RepCounter: React.FC<RepCounterProps> = ({ label, value, onChange, min = 0, step = 1 }) => {
  return (
    <div>
      <label className="block text-sm text-paddock-green-light mb-1">{label}</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
          aria-label={`Decrease ${label}`}
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-10 text-center text-xl font-bold text-paddock-cream tabular-nums">{value}</span>
        <button
          type="button"
          onClick={() => onChange(value + step)}
          className="w-11 h-11 flex items-center justify-center rounded-lg bg-paddock-green/30 text-paddock-cream hover:bg-paddock-green/50 active:scale-95 transition"
          aria-label={`Increase ${label}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
