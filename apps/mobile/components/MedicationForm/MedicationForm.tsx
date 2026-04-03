import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Switch, ActivityIndicator,
} from 'react-native';
import { deriveIconSpec } from '@primecarehuib/shared';
import { PillIcon } from '../PillIcon';
import type { CreateMedicationDto, MedicationConstraint, IconSpec } from '@primecarehuib/shared';

type FormValues = {
  name: string;
  type: 'pill' | 'injection' | 'liquid' | 'other';
  shape: 'round' | 'oval' | 'capsule' | 'tablet' | 'other' | null;
  color: string;
  sizeLabel: string;
  unitsPerDose: number;
  constraints: MedicationConstraint[];
  noEatHoursAfter: number | null;
  notes: string;
};

interface Props {
  initial?: Partial<FormValues>;
  onSubmit: (dto: CreateMedicationDto) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

function OptionRow<T extends string>({
  label, value, options, onChange,
}: { label: string; value: T; options: { label: string; value: T }[]; onChange: (v: T) => void }) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((o) => (
          <TouchableOpacity
            key={o.value}
            onPress={() => onChange(o.value)}
            className={`px-3 py-2 rounded-xl border ${value === o.value ? 'bg-blue-600 border-blue-600' : 'border-gray-200 bg-white'}`}
          >
            <Text className={`text-sm font-medium ${value === o.value ? 'text-white' : 'text-gray-700'}`}>
              {o.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const CONSTRAINTS: { label: string; value: MedicationConstraint }[] = [
  { label: 'With food', value: 'with_food' },
  { label: 'After food', value: 'after_food' },
  { label: 'Empty stomach', value: 'empty_stomach' },
  { label: 'Before sleep', value: 'before_sleep' },
  { label: 'No eating after', value: 'no_eat_after' },
];

const COLOR_PRESETS = [
  '#ffffff', '#ef4444', '#f97316', '#eab308',
  '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899',
  '#64748b', '#0ea5e9',
];

export function MedicationForm({ initial, onSubmit, submitLabel = 'Save', loading }: Props) {
  const [values, setValues] = useState<FormValues>({
    name: initial?.name ?? '',
    type: initial?.type ?? 'pill',
    shape: initial?.shape ?? 'round',
    color: initial?.color ?? '#3b82f6',
    sizeLabel: initial?.sizeLabel ?? 'medium',
    unitsPerDose: initial?.unitsPerDose ?? 1,
    constraints: initial?.constraints ?? [],
    noEatHoursAfter: initial?.noEatHoursAfter ?? null,
    notes: initial?.notes ?? '',
  });
  const [error, setError] = useState('');

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function toggleConstraint(c: MedicationConstraint) {
    set('constraints', values.constraints.includes(c)
      ? values.constraints.filter((x) => x !== c)
      : [...values.constraints, c]);
  }

  const iconSpec: IconSpec = deriveIconSpec({
    type: values.type,
    shape: values.shape,
    color: values.color,
    sizeLabel: values.sizeLabel,
    unitsPerDose: values.unitsPerDose,
  });

  async function handleSubmit() {
    setError('');
    if (!values.name.trim()) { setError('Name is required'); return; }
    try {
      await onSubmit({
        name: values.name.trim(),
        type: values.type,
        shape: values.shape ?? undefined,
        color: values.color,
        sizeLabel: values.sizeLabel,
        unitsPerDose: values.unitsPerDose,
        constraints: values.constraints,
        noEatHoursAfter: values.noEatHoursAfter ?? undefined,
        notes: values.notes || undefined,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  }

  return (
    <ScrollView className="flex-1 bg-white" contentContainerClassName="px-4 py-6">
      {/* Live preview */}
      <View className="bg-gray-50 border border-gray-100 rounded-2xl items-center py-8 mb-6">
        <PillIcon spec={iconSpec} size="lg" />
        <Text className="text-gray-400 text-xs mt-3">Live preview</Text>
      </View>

      {error ? (
        <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
          <Text className="text-red-600 text-sm">{error}</Text>
        </View>
      ) : null}

      {/* Name */}
      <Text className="text-sm font-medium text-gray-700 mb-1">Name</Text>
      <TextInput
        className="border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900"
        placeholder="e.g. Aspirin"
        value={values.name}
        onChangeText={(v) => set('name', v)}
      />

      <OptionRow
        label="Type"
        value={values.type}
        options={[
          { label: 'Pill', value: 'pill' },
          { label: 'Injection', value: 'injection' },
          { label: 'Liquid', value: 'liquid' },
          { label: 'Other', value: 'other' },
        ]}
        onChange={(v) => set('type', v)}
      />

      {values.type === 'pill' && (
        <OptionRow
          label="Shape"
          value={values.shape ?? 'round'}
          options={[
            { label: 'Round', value: 'round' },
            { label: 'Oval', value: 'oval' },
            { label: 'Capsule', value: 'capsule' },
            { label: 'Tablet', value: 'tablet' },
          ]}
          onChange={(v) => set('shape', v as FormValues['shape'])}
        />
      )}

      {/* Color */}
      <Text className="text-sm font-medium text-gray-700 mb-2">Color</Text>
      <View className="flex-row flex-wrap gap-3 mb-4">
        {COLOR_PRESETS.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => set('color', c)}
            style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c,
              borderWidth: values.color === c ? 3 : 1,
              borderColor: values.color === c ? '#2563eb' : '#e5e7eb' }}
          />
        ))}
        <TextInput
          className="border border-gray-200 rounded-xl px-3 py-1 text-xs w-28"
          placeholder="#hex"
          value={values.color}
          onChangeText={(v) => set('color', v)}
        />
      </View>

      <OptionRow
        label="Size"
        value={values.sizeLabel}
        options={[
          { label: 'Small', value: 'small' },
          { label: 'Medium', value: 'medium' },
          { label: 'Large', value: 'large' },
        ]}
        onChange={(v) => set('sizeLabel', v)}
      />

      {/* Units */}
      <Text className="text-sm font-medium text-gray-700 mb-2">Units per dose</Text>
      <View className="flex-row items-center gap-4 mb-4">
        <TouchableOpacity
          onPress={() => set('unitsPerDose', Math.max(1, values.unitsPerDose - 1))}
          className="w-10 h-10 rounded-full border border-gray-200 items-center justify-center"
        >
          <Text className="text-xl text-gray-600">−</Text>
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-gray-900 w-8 text-center">{values.unitsPerDose}</Text>
        <TouchableOpacity
          onPress={() => set('unitsPerDose', Math.min(99, values.unitsPerDose + 1))}
          className="w-10 h-10 rounded-full border border-gray-200 items-center justify-center"
        >
          <Text className="text-xl text-gray-600">+</Text>
        </TouchableOpacity>
      </View>

      {/* Constraints */}
      <Text className="text-sm font-medium text-gray-700 mb-2">Constraints</Text>
      <View className="flex-row flex-wrap gap-2 mb-4">
        {CONSTRAINTS.map(({ label, value }) => {
          const active = values.constraints.includes(value);
          return (
            <TouchableOpacity
              key={value}
              onPress={() => toggleConstraint(value)}
              className={`px-3 py-2 rounded-xl border ${active ? 'bg-blue-600 border-blue-600' : 'border-gray-200 bg-white'}`}
            >
              <Text className={`text-sm ${active ? 'text-white' : 'text-gray-600'}`}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {values.constraints.includes('no_eat_after') && (
        <>
          <Text className="text-sm font-medium text-gray-700 mb-1">No eating for (hours after)</Text>
          <TextInput
            className="border border-gray-200 rounded-xl px-4 py-3 mb-4 text-gray-900 w-24"
            keyboardType="numeric"
            placeholder="e.g. 2"
            value={values.noEatHoursAfter?.toString() ?? ''}
            onChangeText={(v) => set('noEatHoursAfter', v ? parseInt(v, 10) : null)}
          />
        </>
      )}

      {/* Notes */}
      <Text className="text-sm font-medium text-gray-700 mb-1">Notes (optional)</Text>
      <TextInput
        className="border border-gray-200 rounded-xl px-4 py-3 mb-6 text-gray-900"
        placeholder="Any additional notes…"
        multiline
        numberOfLines={3}
        value={values.notes}
        onChangeText={(v) => set('notes', v)}
        style={{ height: 80, textAlignVertical: 'top' }}
      />

      <TouchableOpacity
        className="bg-blue-600 rounded-2xl py-4 items-center"
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : (
          <Text className="text-white font-semibold text-base">{submitLabel}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
