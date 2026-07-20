import React, { useState } from 'react';
import type {
  SessionType,
  SessionDetails,
  LungeDetails,
  SaddleDetails,
  GamesDetails,
  HackDetails,
  SessionLog,
} from '@/types';
import { SESSION_TYPE_LABELS } from '@/lib/trainingPlan';
import { useUpsertSessionLog } from '@/hooks/useSessionLogs';
import { Stopwatch } from '@/components/ui/Stopwatch';
import { LungeForm } from './LungeForm';
import { SaddleForm } from './SaddleForm';
import { GamesForm } from './GamesForm';
import { HackForm } from './HackForm';
import { RestForm } from './RestForm';

interface SessionLogFormProps {
  horseId: string;
  date: string;
  sessionType: SessionType;
  suggestedDetails: SessionDetails;
  existingLog: SessionLog | null;
  taper?: boolean;
}

export const SessionLogForm: React.FC<SessionLogFormProps> = ({
  horseId,
  date,
  sessionType,
  suggestedDetails,
  existingLog,
  taper,
}) => {
  const [completed, setCompleted] = useState(existingLog?.completed ?? false);
  const [notes, setNotes] = useState(existingLog?.notes ?? '');
  const [recoveryTime, setRecoveryTime] = useState<string>(
    existingLog?.recovery_time_minutes != null ? String(existingLog.recovery_time_minutes) : ''
  );
  const [details, setDetails] = useState<SessionDetails>(existingLog?.details ?? suggestedDetails);
  const [saved, setSaved] = useState(false);

  const upsert = useUpsertSessionLog();

  const handleSave = async () => {
    setSaved(false);
    await upsert.mutateAsync({
      horse_id: horseId,
      log_date: date,
      session_type: sessionType,
      completed,
      notes: notes || null,
      recovery_time_minutes: recoveryTime === '' ? null : Number(recoveryTime),
      details,
    });
    setSaved(true);
  };

  const inputClass =
    'w-full px-3 py-2 bg-paddock-dark border border-paddock-green rounded-lg text-paddock-cream focus:outline-none focus:border-paddock-amber';

  return (
    <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-paddock-cream">{SESSION_TYPE_LABELS[sessionType]}</h3>
        {taper && (
          <span className="text-xs font-medium px-2 py-1 rounded-full border bg-paddock-amber/20 text-paddock-amber border-paddock-amber">
            Taper Mode
          </span>
        )}
      </div>

      {sessionType === 'lunge_conditioning' && (
        <LungeForm value={details as LungeDetails} onChange={setDetails} />
      )}
      {sessionType === 'saddle_conditioning' && (
        <SaddleForm value={details as SaddleDetails} onChange={setDetails} />
      )}
      {sessionType === 'games_skills' && (
        <GamesForm value={details as GamesDetails} onChange={setDetails} />
      )}
      {sessionType === 'active_rest_hack' && (
        <HackForm value={details as HackDetails} onChange={setDetails} />
      )}
      {sessionType === 'full_rest' && <RestForm />}

      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-paddock-green/40">
        <div>
          <label className="block text-sm text-paddock-green-light mb-1">Recovery time (min)</label>
          <input
            type="number"
            min={0}
            className={inputClass}
            value={recoveryTime}
            onChange={(e) => setRecoveryTime(e.target.value)}
            placeholder="Time till breathing normal"
          />
          <Stopwatch onStop={(minutes) => setRecoveryTime(String(minutes))} />
        </div>
        <label className="flex items-center gap-2 text-paddock-cream self-end pb-2">
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) => setCompleted(e.target.checked)}
            className="w-4 h-4 accent-paddock-amber"
          />
          Completed
        </label>
      </div>

      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Notes</label>
        <textarea
          className={inputClass}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. felt stiff on right lead"
        />
      </div>

      {upsert.isError && (
        <p className="text-sm text-red-300">{(upsert.error as Error).message}</p>
      )}
      {saved && !upsert.isPending && <p className="text-sm text-paddock-green-light">Saved.</p>}

      <button
        onClick={handleSave}
        disabled={upsert.isPending}
        className="w-full bg-paddock-amber text-paddock-dark font-bold py-2.5 rounded-lg hover:bg-paddock-amber/90 transition-colors disabled:opacity-50"
      >
        {upsert.isPending ? 'Saving...' : existingLog ? 'Update Log' : 'Save Log'}
      </button>
    </div>
  );
};
