import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LungeDetails } from '@/types';
import { Timer } from '@/components/ui/Timer';

interface LungeFormProps {
  value: LungeDetails;
  onChange: (value: LungeDetails) => void;
}

const inputClass =
  'w-20 px-2 py-2 bg-paddock-dark border border-paddock-green rounded-lg text-paddock-cream text-center text-2xl font-bold focus:outline-none focus:border-paddock-amber';

type StepKey = 'trot_left_minutes' | 'trot_right_minutes' | 'canter_left_minutes' | 'canter_right_minutes';

interface StepConfig {
  key: StepKey;
  rein: string;
  gait: string;
}

// Trot both reins first, then canter both reins — one big window at a time.
const STEPS: StepConfig[] = [
  { key: 'trot_left_minutes', rein: 'Left Rein', gait: 'Trot' },
  { key: 'trot_right_minutes', rein: 'Right Rein', gait: 'Trot' },
  { key: 'canter_left_minutes', rein: 'Left Rein', gait: 'Canter' },
  { key: 'canter_right_minutes', rein: 'Right Rein', gait: 'Canter' },
];

export const LungeForm: React.FC<LungeFormProps> = ({ value, onChange }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [doneMap, setDoneMap] = useState<Partial<Record<StepKey, boolean>>>({});

  const step = STEPS[stepIndex];
  const minutes = value[step.key];

  const goTo = (i: number) => setStepIndex(Math.max(0, Math.min(STEPS.length - 1, i)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => goTo(i)}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
              i === stepIndex
                ? 'border-paddock-amber bg-paddock-amber text-paddock-dark'
                : doneMap[s.key]
                  ? 'border-paddock-green-light bg-paddock-green/40 text-paddock-green-light'
                  : 'border-paddock-green/50 text-paddock-cream/60'
            }`}
            aria-label={`Go to step ${i + 1}: ${s.rein} ${s.gait}`}
          >
            {doneMap[s.key] ? <Check className="w-4 h-4" /> : i + 1}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-paddock-green bg-paddock-green/15 p-5 text-center space-y-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-paddock-amber font-semibold">{step.rein}</p>
          <p className="text-2xl font-bold text-paddock-cream">{step.gait}</p>
        </div>

        <div className="flex items-center justify-center gap-2">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={minutes}
            onChange={(e) => {
              onChange({ ...value, [step.key]: Number(e.target.value) });
              setDoneMap((m) => ({ ...m, [step.key]: false }));
            }}
          />
          <span className="text-sm text-paddock-green-light">min target</span>
        </div>

        <div className="flex justify-center">
          <Timer
            label={`${step.rein.toLowerCase()} ${step.gait.toLowerCase()}`}
            minutes={minutes}
            onComplete={() => setDoneMap((m) => ({ ...m, [step.key]: true }))}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(stepIndex - 1)}
          disabled={stepIndex === 0}
          className="flex-1 flex items-center justify-center gap-1 py-3 rounded-lg border border-paddock-green text-paddock-cream disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={() => goTo(stepIndex + 1)}
          disabled={stepIndex === STEPS.length - 1}
          className="flex-1 flex items-center justify-center gap-1 py-3 rounded-lg bg-paddock-amber text-paddock-dark font-semibold disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <label className="flex items-center justify-center gap-2 text-paddock-cream pt-1">
        <input
          type="checkbox"
          checked={value.used_roller}
          onChange={(e) => onChange({ ...value, used_roller: e.target.checked })}
          className="w-4 h-4 accent-paddock-amber"
        />
        Used roller
      </label>
    </div>
  );
};
