import type {
  SessionType,
  SessionDetails,
  LungeDetails,
  SaddleDetails,
  GamesDetails,
  HackDetails,
  SessionLog,
} from '@/types';

export const NATIONALS_START = '2026-09-28';
export const NATIONALS_END = '2026-10-02';
export const TAPER_WINDOW_DAYS = 14;

// Three week templates rotate so consecutive weeks don't look identical, while every
// week still totals 2x lunge, 2x saddle, 1x games, 1x active rest/hack, 1x full rest
// (full rest always the 7th day; no two same-type hard sessions land back-to-back).
export const WEEK_TEMPLATES: SessionType[][] = [
  ['lunge_conditioning', 'saddle_conditioning', 'games_skills', 'active_rest_hack', 'lunge_conditioning', 'saddle_conditioning', 'full_rest'],
  ['saddle_conditioning', 'active_rest_hack', 'lunge_conditioning', 'games_skills', 'saddle_conditioning', 'lunge_conditioning', 'full_rest'],
  ['lunge_conditioning', 'games_skills', 'active_rest_hack', 'saddle_conditioning', 'lunge_conditioning', 'saddle_conditioning', 'full_rest'],
];

export const GAMES_LIST = [
  'Barrel Race', 'Big T', 'Birangle', 'Figure 8 Flag', 'Figure 8 Stake', 'Hurry Scurry',
  'Keyhole', 'Pole Bending I', 'Pole Bending II', 'Quadrangle Stake', 'Speed Ball',
  'Speed Barrels', 'Single Stake',
];

export const GAITS_LIST = ['walk', 'trot', 'canter'];

export const SESSION_TYPE_LABELS: Record<SessionType, string> = {
  lunge_conditioning: 'Lunge Conditioning',
  saddle_conditioning: 'Saddle Conditioning',
  games_skills: 'Games & Skills',
  active_rest_hack: 'Active Rest / Hack',
  full_rest: 'Full Rest',
};

// Baselines (week 1) and progression limits
export const LUNGE_BASE_MIN = 5;
const LUNGE_WEEKLY_INCREMENT = 1;
const LUNGE_MAX_MIN = 15;

export const SADDLE_BASE_DISTANCE_M = 300;
export const SADDLE_BASE_REPS = 2;
const SADDLE_DISTANCE_INCREMENT = 50;
const SADDLE_MAX_DISTANCE_M = 600;
const INTERVAL_UNLOCK_WEEK = 3;
const INTERVAL_BASE_SETS = 2;
const INTERVAL_MAX_SETS = 6;

export const ROLLBACK_BASE = 6;
const ROLLBACK_WEEKLY_INCREMENT = 1;
const ROLLBACK_MAX = 14;

export const TRANSITIONS_BASE = 10;
const TRANSITIONS_MAX = 15;

export const HACK_BASE_MIN = 20;
const HACK_MAX_MIN = 30;

const TAPER_REDUCTION_FACTOR = 0.7;

function toDate(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

/** Converts a local Date to a YYYY-MM-DD string without going through UTC (toISOString()
 * would shift the date backward a day in positive-UTC-offset zones like SAST). */
function toLocalIso(d: Date): string {
  const tzOffsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tzOffsetMs).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = toDate(iso);
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const ms = toDate(toIso).getTime() - toDate(fromIso).getTime();
  return Math.round(ms / 86_400_000);
}

/** Today's date as a local YYYY-MM-DD string (avoids UTC day-shift near midnight). */
export function todayIso(): string {
  return toLocalIso(new Date());
}

export function getDateRange(startIso: string, endIso: string): string[] {
  const total = daysBetween(startIso, endIso);
  if (total < 0) return [];
  return Array.from({ length: total + 1 }, (_, i) => addDays(startIso, i));
}

export interface CycleInfo {
  dayIndex: number;
  cycleDay: number; // 1-7
  weekNumber: number; // 1-based
}

export function getCycleInfo(programStartDate: string, date: string): CycleInfo {
  const dayIndex = daysBetween(programStartDate, date);
  const cycleDay = ((dayIndex % 7) + 7) % 7 + 1;
  const weekNumber = Math.floor(dayIndex / 7) + 1;
  return { dayIndex, cycleDay, weekNumber };
}

export function getSessionType(programStartDate: string, date: string): SessionType {
  const { cycleDay, weekNumber } = getCycleInfo(programStartDate, date);
  const template = WEEK_TEMPLATES[((weekNumber - 1) % 3 + 3) % 3];
  return template[cycleDay - 1];
}

const TAPER_START_DATE = addDays(NATIONALS_START, -TAPER_WINDOW_DAYS);

export function isTaperMode(date: string): boolean {
  const daysToNationals = daysBetween(date, NATIONALS_START);
  return daysToNationals >= 0 && daysToNationals <= TAPER_WINDOW_DAYS;
}

/** Progression freezes at the week taper begins, instead of continuing to climb. Never
 * drops below week 1's baseline, even for a date before program_start_date. */
export function getProgressionWeek(programStartDate: string, date: string): number {
  const { weekNumber } = getCycleInfo(programStartDate, date);
  if (!isTaperMode(date)) return Math.max(1, weekNumber);
  const taperStartWeek = getCycleInfo(programStartDate, TAPER_START_DATE).weekNumber;
  return Math.min(Math.max(1, weekNumber), Math.max(taperStartWeek, 1));
}

function getSuggestedLunge(progressionWeek: number, taper: boolean): LungeDetails {
  let minutes = Math.min(LUNGE_BASE_MIN + (progressionWeek - 1) * LUNGE_WEEKLY_INCREMENT, LUNGE_MAX_MIN);
  if (taper) minutes = Math.max(LUNGE_BASE_MIN, Math.round(minutes * TAPER_REDUCTION_FACTOR));
  return {
    trot_left_minutes: minutes,
    trot_right_minutes: minutes,
    canter_left_minutes: minutes,
    canter_right_minutes: minutes,
    used_roller: false,
  };
}

function getSuggestedSaddle(progressionWeek: number, taper: boolean): SaddleDetails {
  const unlocked = progressionWeek >= INTERVAL_UNLOCK_WEEK;
  const extraWeeks = Math.max(0, progressionWeek - INTERVAL_UNLOCK_WEEK + 1);
  let distance = Math.min(
    SADDLE_BASE_DISTANCE_M + (unlocked ? extraWeeks * SADDLE_DISTANCE_INCREMENT : 0),
    SADDLE_MAX_DISTANCE_M
  );
  let reps = SADDLE_BASE_REPS;
  let intervalSets = unlocked
    ? Math.min(INTERVAL_BASE_SETS + (progressionWeek - INTERVAL_UNLOCK_WEEK), INTERVAL_MAX_SETS)
    : null;

  if (taper) {
    distance = SADDLE_BASE_DISTANCE_M;
    reps = 1;
    intervalSets = intervalSets ? Math.max(1, intervalSets - 1) : null;
  }

  return {
    trot_distance_m: distance,
    trot_reps: reps,
    canter_distance_m: distance,
    canter_reps: reps,
    pole_work_done: false,
    hill_work_done: unlocked ? false : null,
    interval_sets: intervalSets,
  };
}

function getSuggestedGames(progressionWeek: number, taper: boolean): GamesDetails {
  let rollback = Math.min(ROLLBACK_BASE + (progressionWeek - 1) * ROLLBACK_WEEKLY_INCREMENT, ROLLBACK_MAX);
  let transitions = Math.min(TRANSITIONS_BASE + (progressionWeek - 1), TRANSITIONS_MAX);
  if (taper) {
    rollback = ROLLBACK_BASE;
    transitions = TRANSITIONS_BASE;
  }
  return { games_practiced: [], rollback_reps: rollback, suppling_done: false, transitions_reps: transitions };
}

function getSuggestedHack(progressionWeek: number, taper: boolean): HackDetails {
  let duration = Math.min(HACK_BASE_MIN + (progressionWeek - 1), HACK_MAX_MIN);
  if (taper) duration = HACK_BASE_MIN;
  return { duration_minutes: duration, gaits_used: ['walk', 'trot'] };
}

export interface DaySuggestion {
  date: string;
  sessionType: SessionType;
  weekNumber: number;
  progressionWeek: number;
  taper: boolean;
  details: SessionDetails;
}

/** Suggested session + pre-fill targets for a horse on a given date. Deterministic — no history read. */
export function getSuggestionForDate(programStartDate: string, date: string): DaySuggestion {
  const { weekNumber } = getCycleInfo(programStartDate, date);
  const sessionType = getSessionType(programStartDate, date);
  const taper = isTaperMode(date);
  const progressionWeek = getProgressionWeek(programStartDate, date);

  let details: SessionDetails = null;
  switch (sessionType) {
    case 'lunge_conditioning':
      details = getSuggestedLunge(progressionWeek, taper);
      break;
    case 'saddle_conditioning':
      details = getSuggestedSaddle(progressionWeek, taper);
      break;
    case 'games_skills':
      details = getSuggestedGames(progressionWeek, taper);
      break;
    case 'active_rest_hack':
      details = getSuggestedHack(progressionWeek, taper);
      break;
    case 'full_rest':
      details = null;
      break;
  }

  return { date, sessionType, weekNumber, progressionWeek, taper, details };
}

/** Adherence % = completed logs / total planned days from program start through a given date. */
export function calcAdherence(logs: Pick<SessionLog, 'completed'>[], programStartDate: string, throughDate: string): number {
  const totalDays = daysBetween(programStartDate, throughDate) + 1;
  if (totalDays <= 0) return 0;
  const completed = logs.filter((l) => l.completed).length;
  return Math.round((completed / totalDays) * 100);
}
