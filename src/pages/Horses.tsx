import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useHorses, useCreateHorse, useUpdateHorse, useDeleteHorse } from '@/hooks/useHorses';
import { todayIso } from '@/lib/trainingPlan';
import type { Horse, FitnessLevel } from '@/types';

const inputClass =
  'w-full px-3 py-2 bg-paddock-dark border border-paddock-green rounded-lg text-paddock-cream focus:outline-none focus:border-paddock-amber';

interface HorseFormValues {
  name: string;
  current_fitness_level: FitnessLevel;
  feed_kg_per_day: string;
  balancer_kg_per_day: string;
  program_start_date: string;
}

const emptyForm = (): HorseFormValues => ({
  name: '',
  current_fitness_level: 'baseline',
  feed_kg_per_day: '',
  balancer_kg_per_day: '',
  program_start_date: todayIso(),
});

const toFormValues = (horse: Horse): HorseFormValues => ({
  name: horse.name,
  current_fitness_level: horse.current_fitness_level,
  feed_kg_per_day: horse.feed_kg_per_day != null ? String(horse.feed_kg_per_day) : '',
  balancer_kg_per_day: horse.balancer_kg_per_day != null ? String(horse.balancer_kg_per_day) : '',
  program_start_date: horse.program_start_date,
});

const HorseForm: React.FC<{
  values: HorseFormValues;
  onChange: (values: HorseFormValues) => void;
}> = ({ values, onChange }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-sm text-paddock-green-light mb-1">Name</label>
      <input
        className={inputClass}
        value={values.name}
        onChange={(e) => onChange({ ...values, name: e.target.value })}
        placeholder="e.g. Eagle"
      />
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Fitness level</label>
        <select
          className={inputClass}
          value={values.current_fitness_level}
          onChange={(e) => onChange({ ...values, current_fitness_level: e.target.value as FitnessLevel })}
        >
          <option value="baseline">Baseline</option>
          <option value="building">Building</option>
          <option value="peak">Peak</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Program start date</label>
        <input
          type="date"
          className={inputClass}
          value={values.program_start_date}
          onChange={(e) => onChange({ ...values, program_start_date: e.target.value })}
        />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Feed (kg/day)</label>
        <input
          type="number"
          min={0}
          step={0.1}
          className={inputClass}
          value={values.feed_kg_per_day}
          onChange={(e) => onChange({ ...values, feed_kg_per_day: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-sm text-paddock-green-light mb-1">Balancer (kg/day)</label>
        <input
          type="number"
          min={0}
          step={0.1}
          className={inputClass}
          value={values.balancer_kg_per_day}
          onChange={(e) => onChange({ ...values, balancer_kg_per_day: e.target.value })}
        />
      </div>
    </div>
  </div>
);

export const Horses: React.FC = () => {
  const { data: horses = [], isError: horsesError, error: horsesErrorDetail } = useHorses();
  const createHorse = useCreateHorse();
  const updateHorse = useUpdateHorse();
  const deleteHorse = useDeleteHorse();

  const [newHorse, setNewHorse] = useState(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<HorseFormValues>(emptyForm());

  const handleCreate = async () => {
    if (!newHorse.name.trim()) return;
    try {
      await createHorse.mutateAsync({
        name: newHorse.name.trim(),
        current_fitness_level: newHorse.current_fitness_level,
        feed_kg_per_day: newHorse.feed_kg_per_day === '' ? null : Number(newHorse.feed_kg_per_day),
        balancer_kg_per_day: newHorse.balancer_kg_per_day === '' ? null : Number(newHorse.balancer_kg_per_day),
        program_start_date: newHorse.program_start_date,
      });
      setNewHorse(emptyForm());
    } catch {
      // surfaced via createHorse.isError below
    }
  };

  const startEdit = (horse: Horse) => {
    setEditingId(horse.id);
    setEditValues(toFormValues(horse));
  };

  const handleUpdate = async (id: string) => {
    await updateHorse.mutateAsync({
      id,
      updates: {
        name: editValues.name.trim(),
        current_fitness_level: editValues.current_fitness_level,
        feed_kg_per_day: editValues.feed_kg_per_day === '' ? null : Number(editValues.feed_kg_per_day),
        balancer_kg_per_day: editValues.balancer_kg_per_day === '' ? null : Number(editValues.balancer_kg_per_day),
        program_start_date: editValues.program_start_date,
      },
    });
    setEditingId(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-paddock-cream mb-4">Horses</h1>

      {horsesError && (
        <div className="bg-red-900/60 border border-red-600 text-red-100 px-4 py-3 rounded-lg mb-4">
          Couldn't load horses: {horsesErrorDetail instanceof Error ? horsesErrorDetail.message : 'Unknown error'}
        </div>
      )}

      <div className="space-y-3 mb-6">
        {horses.map((horse) => (
          <div key={horse.id} className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4">
            {editingId === horse.id ? (
              <div className="space-y-3">
                <HorseForm values={editValues} onChange={setEditValues} />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdate(horse.id)}
                    disabled={updateHorse.isPending}
                    className="flex-1 bg-paddock-amber text-paddock-dark font-bold py-2 rounded-lg disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="flex-1 border border-paddock-green text-paddock-cream py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between">
                <button className="text-left flex-1" onClick={() => startEdit(horse)}>
                  <p className="text-lg font-semibold text-paddock-cream">{horse.name}</p>
                  <p className="text-sm text-paddock-green-light capitalize">{horse.current_fitness_level}</p>
                  <p className="text-xs text-paddock-cream/50 mt-1">
                    Program start: {horse.program_start_date}
                  </p>
                  {(horse.feed_kg_per_day != null || horse.balancer_kg_per_day != null) && (
                    <p className="text-xs text-paddock-cream/50">
                      Feed: {horse.feed_kg_per_day ?? '—'} kg/day · Balancer: {horse.balancer_kg_per_day ?? '—'} kg/day
                    </p>
                  )}
                </button>
                <button
                  onClick={() => deleteHorse.mutate(horse.id)}
                  className="text-red-400 hover:text-red-300 p-2"
                  aria-label={`Delete ${horse.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-paddock-green/10 border border-paddock-green rounded-lg p-4">
        <p className="text-sm text-paddock-green-light mb-3">Add a horse</p>
        <HorseForm values={newHorse} onChange={setNewHorse} />
        {createHorse.isError && (
          <p className="text-sm text-red-300 mt-2">
            {createHorse.error instanceof Error ? createHorse.error.message : 'Failed to add horse'}
          </p>
        )}
        <button
          onClick={handleCreate}
          disabled={createHorse.isPending || !newHorse.name.trim()}
          className="w-full mt-3 bg-paddock-amber text-paddock-dark font-bold py-2.5 rounded-lg disabled:opacity-50"
        >
          {createHorse.isPending ? 'Adding...' : 'Add Horse'}
        </button>
      </div>
    </div>
  );
};
