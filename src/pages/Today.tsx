import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useHorses } from '@/hooks/useHorses';
import { useSessionLog } from '@/hooks/useSessionLogs';
import { useAppStore } from '@/store/useAppStore';
import { HorseSwitcher } from '@/components/ui/HorseSwitcher';
import { SessionLogForm } from '@/components/session/SessionLogForm';
import { getSuggestionForDate, daysBetween, todayIso, NATIONALS_START, NATIONALS_END } from '@/lib/trainingPlan';
import { formatDate } from '@/lib/utils';

export const Today: React.FC = () => {
  const { data: horses = [], isLoading, isError, error } = useHorses();
  const { selectedHorseId, setSelectedHorseId } = useAppStore();
  const today = todayIso();

  useEffect(() => {
    if (!selectedHorseId && horses.length > 0) {
      setSelectedHorseId(horses[0].id);
    }
  }, [horses, selectedHorseId, setSelectedHorseId]);

  const horse = horses.find((h) => h.id === selectedHorseId) ?? horses[0] ?? null;
  const { data: existingLog } = useSessionLog(horse?.id ?? null, horse ? today : null);

  if (isLoading) {
    return <p className="text-paddock-cream/70">Loading...</p>;
  }

  if (isError) {
    return (
      <div className="bg-red-900/60 border border-red-600 text-red-100 px-4 py-3 rounded-lg">
        Couldn't load horses: {error instanceof Error ? error.message : 'Unknown error'}
      </div>
    );
  }

  if (horses.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-paddock-cream mb-4">No horses set up yet.</p>
        <Link to="/horses" className="text-paddock-amber hover:underline">
          Add your first horse
        </Link>
      </div>
    );
  }

  const suggestion = horse ? getSuggestionForDate(horse.program_start_date, today) : null;
  const isNationalsWeek = today >= NATIONALS_START && today <= NATIONALS_END;
  const daysUntilStart = horse ? daysBetween(today, horse.program_start_date) : 0;

  return (
    <div>
      <div className="mb-4">
        <p className="text-paddock-green-light text-sm">{formatDate(today)}</p>
        <h1 className="text-2xl font-bold text-paddock-cream">Today</h1>
      </div>

      <HorseSwitcher
        horses={horses}
        selectedId={horse?.id ?? null}
        onSelect={setSelectedHorseId}
      />

      {isNationalsWeek && (
        <div className="mb-4 bg-paddock-amber/20 border border-paddock-amber text-paddock-amber rounded-lg px-4 py-2 text-sm font-medium">
          Nationals week — good luck!
        </div>
      )}

      {horse && daysUntilStart > 0 && (
        <p className="text-paddock-cream/70 text-sm">
          {horse.name}'s program starts in {daysUntilStart} day{daysUntilStart === 1 ? '' : 's'}{' '}
          ({horse.program_start_date}) — nothing to log yet.
        </p>
      )}

      {horse && suggestion && daysUntilStart <= 0 && (
        <>
          <p className="text-sm text-paddock-green-light mb-3">
            Week {suggestion.weekNumber} of the program
          </p>
          <SessionLogForm
            horseId={horse.id}
            date={today}
            sessionType={suggestion.sessionType}
            suggestedDetails={suggestion.details}
            existingLog={existingLog ?? null}
            taper={suggestion.taper}
          />
        </>
      )}
    </div>
  );
};
