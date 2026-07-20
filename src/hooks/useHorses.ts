import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Horse } from '@/types';

export const useHorses = () => {
  return useQuery({
    queryKey: ['horses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('horses')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as Horse[];
    },
  });
};

export const useHorse = (horseId: string | null) => {
  return useQuery({
    queryKey: ['horses', horseId],
    queryFn: async () => {
      if (!horseId) return null;

      const { data, error } = await supabase
        .from('horses')
        .select('*')
        .eq('id', horseId)
        .single();

      if (error) throw error;
      return data as Horse;
    },
    enabled: !!horseId,
  });
};

export const useCreateHorse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (horse: Omit<Horse, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('horses')
        .insert(horse)
        .select()
        .single();

      if (error) throw error;
      return data as Horse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horses'] });
    },
  });
};

export const useUpdateHorse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Horse> }) => {
      const { data, error } = await supabase
        .from('horses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Horse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horses'] });
    },
  });
};

export const useDeleteHorse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('horses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horses'] });
    },
  });
};
