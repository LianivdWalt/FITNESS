import React from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useHorses } from '@/hooks/useHorses';
import { useSessionLogs } from '@/hooks/useSessionLogs';
import { useAppStore } from '@/store/useAppStore';
import { HorseSwitcher } from '@/components/ui/HorseSwitcher';
import {
  calcAdherence,
  NATIONALS_END,
  todayIso,
  LUNGE_BASE_MIN,
  SADDLE_BASE_DISTANCE_M,
  ROLLBACK_BASE,
  TRANSITIONS_BASE,
  HACK_BASE_MIN,
} from '@/lib/trainingPlan';
import { formatDateShort } from '@/lib/utils';
import type { SessionLog, LungeDetails, SaddleDetails, GamesDetails, HackDetails } from '@/types';

function latestOfType(logs: SessionLog[], type: SessionLog['session_type']): SessionLog | null {
  return (
    logs
      .filter((l) => l.session_type === type && l.details)
      .sort((a, b) => (a.log_date < b.log_date ? 1 : -1))[0] ?? null
  );
}

export const Progress: React.FC = () => {
  const { data: horses = [] } = useHorses();
  const { selectedHorseId, setSelectedHorseId } = useAppStore();
  const horse = horses.find((h) => h.id === selectedHorseId) ?? horses[0] ?? null;
  const today = todayIso();

  const range = horse ? { from: horse.program_start_date, to: NATIONALS_END } : undefined;
  const { data: logs = [] } = useSessionLogs(horse?.id ?? null, range);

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

  if (!horse) return null;

  const adherence = calcAdherence(logs, horse.program_start_date, today);
  const recoveryData = logs
    .filter((l) => l.recovery_time_minutes != null)
    .sort((a, b) => (a.log_date > b.log_date ? 1 : -1))
    .map((l) => ({ date: formatDateShort(l.log_date), minutes: l.recovery_time_minutes }));

  const latestLunge = latestOfType(logs, 'lunge_conditioning')?.details as LungeDetails | undefined;
  const latestSaddle = latestOfType(logs, 'saddle_conditioning')?.details as SaddleDetails | undefined;
  const latestGames = latestOfType(logs, 'games_skills')?.details as GamesDetails | undefined;
  const latestHack = latestOfType(logs, 'active_rest_hack')?.details as HackDetails | undefined;

  const progressionRows = [
    {
      label: 'Lunge (trot/canter min)',
      baseline: LUNGE_BASE_MIN,
      current: latestLunge
        ? Math.round(
            (latestLunge.trot_left_minutes +
              latestLunge.trot_right_minutes +
              latestLunge.canter_left_minutes +
              latestLunge.canter_right_minutes) /
              4
          )
        : null,
    },
    {
      label: 'Saddle trot/canter distance (m)',
      baseline: SADDLE_BASE_DISTANCE_M,
      current: latestSaddle ? Math.round((latestSaddle.trot_distance_m + latestSaddle.canter_distance_m) / 2) : null,
    },
    {
      label: 'Rollback reps',
      baseline: ROLLBACK_BASE,
      current: latestGames?.rollback_reps ?? null,
    },
    {
      label: 'Transitions reps',
      baseline: TRANSITIONS_BASE,
      current: latestGames?.transitions_reps ?? null,
    },
    {
      label: 'Hack duration (min)',
      baseline: HACK_BASE_MIN,
      current: latestHack?.duration_minutes ?? null,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-paddock-cream mb-4">Progress</h1>
      <HorseSwitcher horses={horses} selectedId={horse.id} onSelect={setSelectedHorseId} />

      <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4 mb-4">
        <p className="text-sm text-paddock-green-light">Adherence (planned vs completed)</p>
        <p className="text-3xl font-bold text-paddock-amber">{adherence}%</p>
      </div>

      <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4 mb-4">
        <p className="text-sm text-paddock-green-light mb-2">
          Recovery time trend (should trend down as fitness improves)
        </p>
        {recoveryData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={recoveryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2f5d4340" />
              <XAxis dataKey="date" stroke="#f6f1e4" tick={{ fontSize: 11 }} />
              <YAxis stroke="#f6f1e4" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#14231c', border: '1px solid #2f5d43', color: '#f6f1e4' }} />
              <Line type="monotone" dataKey="minutes" stroke="#e0a72e" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-paddock-cream/50 text-sm">No recovery time logged yet.</p>
        )}
      </div>

      <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4">
        <p className="text-sm text-paddock-green-light mb-3">Progression vs baseline (most recent logged session)</p>
        <div className="space-y-2">
          {progressionRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between text-sm">
              <span className="text-paddock-cream">{row.label}</span>
              <span className="text-paddock-cream/70">
                {row.current ?? '—'}{' '}
                <span className="text-paddock-cream/40">(baseline {row.baseline})</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
