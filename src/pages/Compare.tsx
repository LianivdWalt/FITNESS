import React from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useHorses } from '@/hooks/useHorses';
import { useAllSessionLogs } from '@/hooks/useSessionLogs';
import { calcAdherence, NATIONALS_END, todayIso } from '@/lib/trainingPlan';
import { formatDateShort } from '@/lib/utils';

const LINE_COLORS = ['#e0a72e', '#4f8a68'];

export const Compare: React.FC = () => {
  const { data: horses = [] } = useHorses();
  const today = todayIso();

  const earliestStart = horses.reduce<string | null>(
    (min, h) => (min === null || h.program_start_date < min ? h.program_start_date : min),
    null
  );
  const range = earliestStart ? { from: earliestStart, to: NATIONALS_END } : undefined;
  const { data: logs = [] } = useAllSessionLogs(range);

  if (horses.length < 2) {
    return (
      <div className="text-center py-12">
        <p className="text-paddock-cream mb-4">Add at least two horses to compare them side by side.</p>
        <Link to="/horses" className="text-paddock-amber hover:underline">
          Manage horses
        </Link>
      </div>
    );
  }

  const dateSet = new Set<string>();
  const byHorse = horses.map((horse) => {
    const horseLogs = logs.filter((l) => l.horse_id === horse.id);
    const recovery = horseLogs.filter((l) => l.recovery_time_minutes != null);
    recovery.forEach((l) => dateSet.add(l.log_date));
    return { horse, horseLogs, recovery };
  });

  const sortedDates = Array.from(dateSet).sort();
  const chartData = sortedDates.map((date) => {
    const row: Record<string, string | number> = { date: formatDateShort(date) };
    byHorse.forEach(({ horse, recovery }) => {
      const match = recovery.find((l) => l.log_date === date);
      if (match?.recovery_time_minutes != null) row[horse.name] = match.recovery_time_minutes;
    });
    return row;
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-paddock-cream mb-4">Compare</h1>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {byHorse.map(({ horse, horseLogs }) => (
          <div key={horse.id} className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4">
            <p className="text-paddock-cream font-medium">{horse.name}</p>
            <p className="text-2xl font-bold text-paddock-amber">
              {calcAdherence(horseLogs, horse.program_start_date, today)}%
            </p>
            <p className="text-xs text-paddock-green-light">adherence</p>
          </div>
        ))}
      </div>

      <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4">
        <p className="text-sm text-paddock-green-light mb-2">Recovery time — both horses</p>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2f5d4340" />
              <XAxis dataKey="date" stroke="#f6f1e4" tick={{ fontSize: 11 }} />
              <YAxis stroke="#f6f1e4" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#14231c', border: '1px solid #2f5d43', color: '#f6f1e4' }} />
              <Legend />
              {byHorse.map(({ horse }, i) => (
                <Line
                  key={horse.id}
                  type="monotone"
                  dataKey={horse.name}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-paddock-cream/50 text-sm">No recovery time logged yet.</p>
        )}
      </div>
    </div>
  );
};
