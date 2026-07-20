export type FitnessLevel = 'baseline' | 'building' | 'peak';

export type SessionType =
  | 'lunge_conditioning'
  | 'saddle_conditioning'
  | 'games_skills'
  | 'active_rest_hack'
  | 'full_rest';

export interface Horse {
  id: string;
  name: string;
  current_fitness_level: FitnessLevel;
  feed_kg_per_day: number | null;
  balancer_kg_per_day: number | null;
  program_start_date: string;
  created_at: string;
}

export interface LungeDetails {
  trot_left_minutes: number;
  trot_right_minutes: number;
  canter_left_minutes: number;
  canter_right_minutes: number;
  used_roller: boolean;
}

export interface SaddleDetails {
  trot_distance_m: number;
  trot_reps: number;
  canter_distance_m: number;
  canter_reps: number;
  pole_work_done: boolean;
  hill_work_done: boolean | null;
  interval_sets: number | null;
}

export interface GamesDetails {
  games_practiced: string[];
  rollback_reps: number;
  suppling_done: boolean;
  transitions_reps: number;
}

export interface HackDetails {
  duration_minutes: number;
  gaits_used: string[];
}

export type SessionDetails = LungeDetails | SaddleDetails | GamesDetails | HackDetails | null;

export interface SessionLog {
  id: string;
  horse_id: string;
  log_date: string;
  session_type: SessionType;
  completed: boolean;
  notes: string | null;
  recovery_time_minutes: number | null;
  details: SessionDetails;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      horses: {
        Row: Horse;
        Insert: Omit<Horse, 'id' | 'created_at'>;
        Update: Partial<Omit<Horse, 'id' | 'created_at'>>;
        Relationships: [];
      };
      session_logs: {
        Row: SessionLog;
        Insert: Omit<SessionLog, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<SessionLog, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
