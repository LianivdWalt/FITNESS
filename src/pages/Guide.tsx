import React from 'react';
import {
  WEEK_TEMPLATES,
  SESSION_TYPE_LABELS,
  GAMES_LIST,
  NATIONALS_START,
  NATIONALS_END,
  TAPER_WINDOW_DAYS,
  LUNGE_BASE_MIN,
  SADDLE_BASE_DISTANCE_M,
  SADDLE_BASE_REPS,
  ROLLBACK_BASE,
  TRANSITIONS_BASE,
  HACK_BASE_MIN,
} from '@/lib/trainingPlan';
import { formatDate } from '@/lib/utils';

const TEMPLATE_LABELS = ['A', 'B', 'C'];

const SESSION_TYPE_INFO: { type: keyof typeof SESSION_TYPE_LABELS; fields: string[] }[] = [
  {
    type: 'lunge_conditioning',
    fields: [
      'Trot left / right (min) — starts at 5, +1 min/week',
      'Canter left / right (min) — starts at 5, +1 min/week',
      'Used roller (yes/no)',
    ],
  },
  {
    type: 'saddle_conditioning',
    fields: [
      'Trot distance (m) x reps — starts at 300m x2',
      'Canter distance (m) x reps — starts at 300m x2',
      'Pole work done (4-6 raised poles, both directions)',
      'Hill work done — unlocks week 3',
      'Interval sets (e.g. 200m canter / 1min walk) — unlocks week 3',
    ],
  },
  {
    type: 'games_skills',
    fields: [
      'Games practiced — pick which games this session',
      'Rollback reps — starts at 6, +1-2/week',
      'Suppling done (serpentines/figure-8s before games)',
      'Transitions reps — target 10-15',
    ],
  },
  {
    type: 'active_rest_hack',
    fields: ['Duration (min) — target 20-30', 'Gaits used (walk/trot/canter)'],
  },
  {
    type: 'full_rest',
    fields: ['No fields — just mark it complete (e.g. "turned out")'],
  },
];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4 mb-4">
    <p className="text-sm font-semibold text-paddock-amber mb-3">{title}</p>
    {children}
  </div>
);

export const Guide: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-paddock-cream mb-4">Training Guide</h1>

      <Section title="Nationals">
        <p className="text-paddock-cream text-sm">
          {formatDate(NATIONALS_START)} – {formatDate(NATIONALS_END)}
        </p>
        <p className="text-paddock-cream/60 text-xs mt-1">
          Taper mode kicks in for the last {TAPER_WINDOW_DAYS} days before Nationals — suggested
          volumes stop climbing and get trimmed back instead of pushing harder.
        </p>
      </Section>

      <Section title="Weekly cycle">
        <p className="text-paddock-cream/70 text-xs mb-3">
          The 7-day pattern rotates through 3 templates so consecutive weeks don't feel identical.
          Every week still totals 2x lunge, 2x saddle, 1x games, 1x active rest/hack, 1x full rest —
          full rest is always day 7.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr>
                <th className="pr-3 py-1 text-paddock-green-light">Week</th>
                {Array.from({ length: 7 }, (_, i) => (
                  <th key={i} className="px-2 py-1 text-paddock-green-light whitespace-nowrap">
                    Day {i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WEEK_TEMPLATES.map((template, i) => (
                <tr key={i} className="border-t border-paddock-green/30">
                  <td className="pr-3 py-2 text-paddock-cream font-medium whitespace-nowrap">
                    {TEMPLATE_LABELS[i]}
                  </td>
                  {template.map((sessionType, j) => (
                    <td key={j} className="px-2 py-2 text-paddock-cream/80 whitespace-nowrap">
                      {SESSION_TYPE_LABELS[sessionType].replace(' Conditioning', '').replace(' & Skills', '').replace('Active Rest / Hack', 'Hack').replace('Full Rest', 'Rest')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-paddock-cream/50 text-xs mt-3">
          Week 1 uses Template A, week 2 Template B, week 3 Template C, week 4 back to A, and so on.
        </p>
      </Section>

      <Section title="Session types">
        <div className="space-y-4">
          {SESSION_TYPE_INFO.map(({ type, fields }) => (
            <div key={type}>
              <p className="text-paddock-cream font-medium text-sm mb-1">{SESSION_TYPE_LABELS[type]}</p>
              <ul className="list-disc list-inside text-xs text-paddock-cream/70 space-y-0.5">
                {fields.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Progression baselines (week 1)">
        <ul className="text-xs text-paddock-cream/80 space-y-1">
          <li>Lunge: {LUNGE_BASE_MIN} min per gait/direction</li>
          <li>
            Saddle: {SADDLE_BASE_DISTANCE_M}m x{SADDLE_BASE_REPS} reps (trot &amp; canter)
          </li>
          <li>Rollback: {ROLLBACK_BASE} reps</li>
          <li>Transitions: {TRANSITIONS_BASE} reps</li>
          <li>Hack: {HACK_BASE_MIN} min</li>
        </ul>
        <p className="text-paddock-cream/50 text-xs mt-3">
          These numbers pre-fill each day's log form as a starting target — always log what actually
          happened, not just the suggestion.
        </p>
      </Section>

      <Section title="Games">
        <div className="flex flex-wrap gap-2">
          {GAMES_LIST.map((game) => (
            <span
              key={game}
              className="px-2.5 py-1 rounded-full text-xs bg-paddock-green/20 text-paddock-cream border border-paddock-green"
            >
              {game}
            </span>
          ))}
        </div>
      </Section>
    </div>
  );
};
