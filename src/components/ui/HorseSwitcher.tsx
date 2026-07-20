import React from 'react';
import type { Horse } from '@/types';

interface HorseSwitcherProps {
  horses: Horse[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const HorseSwitcher: React.FC<HorseSwitcherProps> = ({ horses, selectedId, onSelect }) => {
  if (horses.length === 0) return null;

  return (
    <div className="flex gap-2 mb-6 overflow-x-auto">
      {horses.map((horse) => {
        const isActive = horse.id === selectedId;
        return (
          <button
            key={horse.id}
            onClick={() => onSelect(horse.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium border whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-paddock-amber text-paddock-dark border-paddock-amber'
                : 'bg-transparent text-paddock-cream border-paddock-green hover:border-paddock-amber'
            }`}
          >
            {horse.name}
          </button>
        );
      })}
    </div>
  );
};
