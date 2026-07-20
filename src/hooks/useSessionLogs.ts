import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { SessionLog } from '@/types';

/** Logs across all horses in a date range — used by the Compare view (avoids per-horse hook calls). */
export const useAllSessionLogs = (range?: { from: string; to: string }) => {
  return useQuery({
    queryKey: ['session_logs', 'all', range?.from, range?.to],
    queryFn: async () => {
      let query = supabase.from('session_logs').select('*').order('log_date', { ascending: false });

      if (range) {
        query = query.gte('log_date', range.from).lte('log_date', range.to);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as SessionLog[];
    },
  });
};

/** All logs for a horse, optionally restricted to a date range (inclusive), newest first. */
export const useSessionLogs = (horseId: string | null, range?: { from: string; to: string }) => {
  return useQuery({
    queryKey: ['session_logs', horseId, range?.from, range?.to],
    queryFn: async () => {
      if (!horseId) return [];

      let query = supabase
        .from('session_logs')
        .select('*')
        .eq('horse_id', horseId)
        .order('log_date', { ascending: false });

      if (range) {
        query = query.gte('log_date', range.from).lte('log_date', range.to);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as SessionLog[];
    },
    enabled: !!horseId,
  });
};

export const useSessionLog = (horseId: string | null, logDate: string | null) => {
  return useQuery({
    queryKey: ['session_logs', horseId, 'single', logDate],
    queryFn: async () => {
      if (!horseId || !logDate) return null;

      const { data, error } = await supabase
        .from('session_logs')
        .select('*')
        .eq('horse_id', horseId)
        .eq('log_date', logDate)
        .maybeSingle();

      if (error) throw error;
      return data as SessionLog | null;
    },
    enabled: !!horseId && !!logDate,
  });
};

/** Create or update the single log for a horse+date (unique constraint on horse_id, log_date). */
export const useUpsertSessionLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (log: Omit<SessionLog, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('session_logs')
        .upsert(log, { onConflict: 'horse_id,log_date' })
        .select()
        .single();

      if (error) throw error;
      return data as SessionLog;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['session_logs', data.horse_id] });
    },
  });
};

export const useDeleteSessionLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, horseId }: { id: string; horseId: string }) => {
      const { error } = await supabase.from('session_logs').delete().eq('id', id);
      if (error) throw error;
      return horseId;
    },
    onSuccess: (horseId) => {
      queryClient.invalidateQueries({ queryKey: ['session_logs', horseId] });
    },
  });
};
