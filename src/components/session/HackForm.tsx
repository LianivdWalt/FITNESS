import React from 'react';
import type { HackDetails } from '@/types';
import { GAITS_LIST } from '@/lib/trainingPlan';
import { Timer } from '@/components/ui/Timer';

interface HackFormProps {
  value: HackDetails;
  onChange: (value: HackDetails) => void;
}

const inputClass =
  'w-full px-3 py-2 bg-paddock-dark border border-paddock-green rounded-lg text-paddock-cream focus:outline-none focus:border-paddock-amber';

export const HackForm: React.FC<HackFormProps> = ({ value, onChange }) => {
  const toggleGait = (gait: string) => {
    const gaits = value.gaits_used.includes(gait)
      ? value.gaits_used.filter((g) => g !== gait)
      : [...value.gaits_used, gait];
    onChange({ ...value, gaits_used: gaits });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Duration (min, target 20-30)</label>
        <input
          type="number"
          min={0}
          className={inputClass}
          value={value.duration_minutes}
          onChange={(e) => onChange({ ...value, duration_minutes: Number(e.target.value) })}
        />
        <Timer label="hack" minutes={value.duration_minutes} />
      </div>
      <div>
        <label className="block text-sm text-paddock-green-light mb-2">Gaits used</label>
        <div className="flex gap-2">
          {GAITS_LIST.map((gait) => {
            const isSelected = value.gaits_used.includes(gait);
            return (
              <button
                key={gait}
                type="button"
                onClick={() => toggleGait(gait)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-colors ${
                  isSelected
                    ? 'bg-paddock-amber text-paddock-dark border-paddock-amber'
                    : 'bg-transparent text-paddock-cream border-paddock-green'
                }`}
              >
                {gait}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
