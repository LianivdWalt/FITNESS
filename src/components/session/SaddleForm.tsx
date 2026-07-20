import React from 'react';
import type { SaddleDetails } from '@/types';
import { RepCounter } from '@/components/ui/RepCounter';
import { Timer } from '@/components/ui/Timer';

interface SaddleFormProps {
  value: SaddleDetails;
  onChange: (value: SaddleDetails) => void;
}

const inputClass =
  'w-full px-3 py-2 bg-paddock-dark border border-paddock-green rounded-lg text-paddock-cream focus:outline-none focus:border-paddock-amber';

export const SaddleForm: React.FC<SaddleFormProps> = ({ value, onChange }) => {
  const set = <K extends keyof SaddleDetails>(field: K, v: SaddleDetails[K]) => onChange({ ...value, [field]: v });
  const intervalsUnlocked = value.hill_work_done !== null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-paddock-green-light mb-1">Trot distance (m)</label>
          <input
            type="number"
            min={0}
            className={inputClass}
            value={value.trot_distance_m}
            onChange={(e) => set('trot_distance_m', Number(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-sm text-paddock-green-light mb-1">Canter distance (m)</label>
          <input
            type="number"
            min={0}
            className={inputClass}
            value={value.canter_distance_m}
            onChange={(e) => set('canter_distance_m', Number(e.target.value))}
          />
        </div>
        <RepCounter label="Trot reps" value={value.trot_reps} onChange={(v) => set('trot_reps', v)} />
        <RepCounter label="Canter reps" value={value.canter_reps} onChange={(v) => set('canter_reps', v)} />
      </div>

      <label className="flex items-center gap-2 text-paddock-cream">
        <input
          type="checkbox"
          checked={value.pole_work_done}
          onChange={(e) => set('pole_work_done', e.target.checked)}
          className="w-4 h-4 accent-paddock-amber"
        />
        Pole work done (4-6 raised poles, both directions)
      </label>

      {intervalsUnlocked ? (
        <>
          <label className="flex items-center gap-2 text-paddock-cream">
            <input
              type="checkbox"
              checked={value.hill_work_done ?? false}
              onChange={(e) => set('hill_work_done', e.target.checked)}
              className="w-4 h-4 accent-paddock-amber"
            />
            Hill work done
          </label>
          <div>
            <RepCounter
              label="Interval sets (e.g. 200m canter / 1min walk)"
              value={value.interval_sets ?? 0}
              onChange={(v) => set('interval_sets', v)}
            />
            <p className="text-xs text-paddock-cream/50 mt-2 mb-1">Walk-rest timer between sets</p>
            <Timer label="interval walk-rest" minutes={1} />
          </div>
        </>
      ) : (
        <p className="text-xs text-paddock-cream/50">
          Hill work and interval sets unlock from week 3.
        </p>
      )}
    </div>
  );
};
