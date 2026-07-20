import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHorses } from '@/hooks/useHorses';
import { useAllSessionLogs } from '@/hooks/useSessionLogs';
import { Modal } from '@/components/ui/Modal';
import { SessionLogForm } from '@/components/session/SessionLogForm';
import {
  getSessionType,
  getSuggestionForDate,
  isTaperMode,
  addDays,
  getDateRange,
  todayIso,
} from '@/lib/trainingPlan';
import type { SessionType } from '@/types';

const SESSION_TYPE_ABBR: Record<SessionType, string> = {
  lunge_conditioning: 'L',
  saddle_conditioning: 'S',
  games_skills: 'G',
  active_rest_hack: 'H',
  full_rest: 'R',
};

const HORSE_COLORS = [
  { text: 'text-paddock-amber', bg: 'bg-paddock-amber/25', ring: 'ring-paddock-amber' },
  { text: 'text-sky-400', bg: 'bg-sky-400/25', ring: 'ring-sky-400' },
  { text: 'text-violet-400', bg: 'bg-violet-400/25', ring: 'ring-violet-400' },
];

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** 6-week (42 day) grid covering the given month, Monday-start, padded with adjacent months. */
function getMonthGrid(year: number, month: number): string[] {
  const monthStart = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const startWeekday = new Date(`${monthStart}T00:00:00`).getDay(); // 0=Sun..6=Sat
  const mondayOffset = (startWeekday + 6) % 7;
  const gridStart = addDays(monthStart, -mondayOffset);
  return getDateRange(gridStart, addDays(gridStart, 41));
}

export const Calendar: React.FC = () => {
  const { data: horses = [] } = useHorses();
  const today = todayIso();
  const [viewYear, setViewYear] = useState(Number(today.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(Number(today.slice(5, 7)) - 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const gridDates = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthStartIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthEndIso = addDays(monthStartIso, daysInMonth - 1);

  const range = { from: gridDates[0], to: gridDates[gridDates.length - 1] };
  const { data: logs = [] } = useAllSessionLogs(range);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const monthLabel = new Date(`${monthStartIso}T00:00:00`).toLocaleDateString('en-ZA', {
    month: 'long',
    year: 'numeric',
  });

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

  return (
    <div>
      <h1 className="text-2xl font-bold text-paddock-cream mb-4">Calendar</h1>

      <div className="flex items-center justify-between mb-3">
        <button
          onClick={goPrevMonth}
          className="p-2 rounded-lg hover:bg-paddock-green/20 text-paddock-cream"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <p className="text-paddock-cream font-medium">{monthLabel}</p>
        <button
          onClick={goNextMonth}
          className="p-2 rounded-lg hover:bg-paddock-green/20 text-paddock-cream"
          aria-label="Next month"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-3">
        {horses.map((horse, i) => {
          const color = HORSE_COLORS[i % HORSE_COLORS.length];
          return (
            <span key={horse.id} className={`flex items-center gap-1.5 text-xs ${color.text}`}>
              <span className={`w-2.5 h-2.5 rounded-full ${color.bg}`} />
              {horse.name}
            </span>
          );
        })}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="text-[10px] text-paddock-green-light font-medium">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {gridDates.map((date) => {
          const inMonth = date >= monthStartIso && date <= monthEndIso;
          const isToday = date === today;
          const dayNum = Number(date.slice(8, 10));

          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`aspect-square rounded-lg border p-1 flex flex-col items-center justify-start gap-0.5 transition-colors ${
                isToday ? 'border-paddock-amber' : 'border-paddock-green/30'
              } ${inMonth ? 'bg-paddock-green/10' : 'bg-transparent opacity-40'}`}
            >
              <span className={`text-[10px] ${isToday ? 'text-paddock-amber font-bold' : 'text-paddock-cream/70'}`}>
                {dayNum}
              </span>
              <div className="flex flex-wrap gap-0.5 justify-center">
                {horses.map((horse, i) => {
                  if (date < horse.program_start_date) return null;
                  const sessionType = getSessionType(horse.program_start_date, date);
                  const taper = isTaperMode(date);
                  const log = logs.find((l) => l.horse_id === horse.id && l.log_date === date);
                  const color = HORSE_COLORS[i % HORSE_COLORS.length];
                  return (
                    <span
                      key={horse.id}
                      className={`text-[9px] leading-none px-1 py-0.5 rounded ${color.bg} ${color.text} ${
                        log?.completed ? `ring-1 ${color.ring}` : ''
                      } ${taper ? 'opacity-70' : ''}`}
                    >
                      {SESSION_TYPE_ABBR[sessionType]}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      <Modal
        isOpen={selectedDate !== null}
        onClose={() => setSelectedDate(null)}
        title={
          selectedDate
            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-ZA', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })
            : ''
        }
      >
        {selectedDate && (
          <div className="space-y-6">
            {horses.map((horse) => {
              if (selectedDate < horse.program_start_date) {
                return (
                  <div key={horse.id}>
                    <p className="text-paddock-cream font-medium mb-1">{horse.name}</p>
                    <p className="text-xs text-paddock-cream/50">Program hasn't started yet.</p>
                  </div>
                );
              }
              const suggestion = getSuggestionForDate(horse.program_start_date, selectedDate);
              const log = logs.find((l) => l.horse_id === horse.id && l.log_date === selectedDate) ?? null;
              return (
                <div key={horse.id}>
                  <p className="text-paddock-cream font-medium mb-2">{horse.name}</p>
                  <SessionLogForm
                    horseId={horse.id}
                    date={selectedDate}
                    sessionType={suggestion.sessionType}
                    suggestedDetails={suggestion.details}
                    existingLog={log}
                    taper={suggestion.taper}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
};
