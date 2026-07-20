import React from 'react';
import type { GamesDetails } from '@/types';
import { GAMES_LIST } from '@/lib/trainingPlan';
import { RepCounter } from '@/components/ui/RepCounter';

interface GamesFormProps {
  value: GamesDetails;
  onChange: (value: GamesDetails) => void;
}

export const GamesForm: React.FC<GamesFormProps> = ({ value, onChange }) => {
  const set = <K extends keyof GamesDetails>(field: K, v: GamesDetails[K]) => onChange({ ...value, [field]: v });

  const toggleGame = (game: string) => {
    const selected = value.games_practiced.includes(game)
      ? value.games_practiced.filter((g) => g !== game)
      : [...value.games_practiced, game];
    set('games_practiced', selected);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-paddock-green-light mb-2">
          Games practiced ({value.games_practiced.length} selected)
        </label>
        <div className="flex flex-wrap gap-2">
          {GAMES_LIST.map((game) => {
            const isSelected = value.games_practiced.includes(game);
            return (
              <button
                key={game}
                type="button"
                onClick={() => toggleGame(game)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  isSelected
                    ? 'bg-paddock-amber text-paddock-dark border-paddock-amber'
                    : 'bg-transparent text-paddock-cream border-paddock-green'
                }`}
              >
                {game}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <RepCounter label="Rollback reps" value={value.rollback_reps} onChange={(v) => set('rollback_reps', v)} />
        <RepCounter
          label="Transitions (target 10-15)"
          value={value.transitions_reps}
          onChange={(v) => set('transitions_reps', v)}
        />
      </div>

      <label className="flex items-center gap-2 text-paddock-cream">
        <input
          type="checkbox"
          checked={value.suppling_done}
          onChange={(e) => set('suppling_done', e.target.checked)}
          className="w-4 h-4 accent-paddock-amber"
        />
        Suppling done (serpentines/figure-8s before games)
      </label>
    </div>
  );
};
