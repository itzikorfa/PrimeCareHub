import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, StyleSheet,
} from 'react-native';
import { deriveIconSpec } from '@primecarehuib/shared';
import { PillIcon } from '../PillIcon';
import type { CreateMedicationDto, MedicationConstraint, IconSpec } from '@primecarehuib/shared';

const C = {
  bg: '#080d1a', card: '#0f1829', border: '#1a2740',
  white: '#f0f4ff', muted: '#6b7fa8', mutedLight: '#8fa0c4',
  blue: '#3b7cff', blueDim: '#1e3a6e',
};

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

function Section({ label }: { label: string }) {
  return <Text style={s.sectionLabel}>{label}</Text>;
}

function Chips<T extends string>({
  value, options, onChange,
}: { value: T; options: { label: string; value: T }[]; onChange: (v: T) => void }) {
  return (
    <View style={s.chips}>
      {options.map((o) => {
        const active = value === o.value;
        return (
          <TouchableOpacity
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[s.chip, active && s.chipActive]}
          >
            <Text style={[s.chipText, active && s.chipTextActive]}>{o.label}</Text>
          </TouchableOpacity>
        );
      })}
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
    constraints: (initial?.constraints as MedicationConstraint[]) ?? [],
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
    <ScrollView style={s.root} contentContainerStyle={s.content}>
      {/* Live preview */}
      <View style={s.preview}>
        <PillIcon spec={iconSpec} size="lg" />
        <Text style={s.previewLabel}>Live preview</Text>
      </View>

      {!!error && (
        <View style={s.errorBox}>
          <Text style={s.errorText}>{error}</Text>
        </View>
      )}

      {/* Name */}
      <Section label="NAME" />
      <TextInput
        style={s.input}
        placeholder="e.g. Aspirin"
        placeholderTextColor={C.muted}
        value={values.name}
        onChangeText={(v) => set('name', v)}
        keyboardAppearance="dark"
      />

      {/* Type */}
      <Section label="TYPE" />
      <Chips
        value={values.type}
        options={[
          { label: 'Pill', value: 'pill' },
          { label: 'Injection', value: 'injection' },
          { label: 'Liquid', value: 'liquid' },
          { label: 'Other', value: 'other' },
        ]}
        onChange={(v) => set('type', v)}
      />

      {/* Shape */}
      {values.type === 'pill' && (
        <>
          <Section label="SHAPE" />
          <Chips
            value={values.shape ?? 'round'}
            options={[
              { label: 'Round', value: 'round' },
              { label: 'Oval', value: 'oval' },
              { label: 'Capsule', value: 'capsule' },
              { label: 'Tablet', value: 'tablet' },
            ]}
            onChange={(v) => set('shape', v as FormValues['shape'])}
          />
        </>
      )}

      {/* Color */}
      <Section label="COLOR" />
      <View style={s.colorRow}>
        {COLOR_PRESETS.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => set('color', c)}
            style={[
              s.colorSwatch,
              { backgroundColor: c },
              values.color === c && s.colorSwatchActive,
            ]}
          />
        ))}
        <TextInput
          style={s.colorInput}
          placeholder="#hex"
          placeholderTextColor={C.muted}
          value={values.color}
          onChangeText={(v) => set('color', v)}
          keyboardAppearance="dark"
        />
      </View>

      {/* Size */}
      <Section label="SIZE" />
      <Chips
        value={values.sizeLabel}
        options={[
          { label: 'Small', value: 'small' },
          { label: 'Medium', value: 'medium' },
          { label: 'Large', value: 'large' },
        ]}
        onChange={(v) => set('sizeLabel', v)}
      />

      {/* Units */}
      <Section label="UNITS PER DOSE" />
      <View style={s.stepper}>
        <TouchableOpacity
          onPress={() => set('unitsPerDose', Math.max(1, values.unitsPerDose - 1))}
          style={s.stepBtn}
        >
          <Text style={s.stepBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={s.stepVal}>{values.unitsPerDose}</Text>
        <TouchableOpacity
          onPress={() => set('unitsPerDose', Math.min(99, values.unitsPerDose + 1))}
          style={s.stepBtn}
        >
          <Text style={s.stepBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Constraints */}
      <Section label="CONSTRAINTS" />
      <View style={s.chips}>
        {CONSTRAINTS.map(({ label, value }) => {
          const active = values.constraints.includes(value);
          return (
            <TouchableOpacity
              key={value}
              onPress={() => toggleConstraint(value)}
              style={[s.chip, active && s.chipActive]}
            >
              <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {values.constraints.includes('no_eat_after') && (
        <>
          <Section label="NO EATING FOR (HOURS AFTER)" />
          <TextInput
            style={[s.input, { width: 100 }]}
            keyboardType="numeric"
            placeholder="2"
            placeholderTextColor={C.muted}
            value={values.noEatHoursAfter?.toString() ?? ''}
            onChangeText={(v) => set('noEatHoursAfter', v ? parseInt(v, 10) : null)}
            keyboardAppearance="dark"
          />
        </>
      )}

      {/* Notes */}
      <Section label="NOTES (OPTIONAL)" />
      <TextInput
        style={[s.input, s.textarea]}
        placeholder="Any additional notes…"
        placeholderTextColor={C.muted}
        multiline
        numberOfLines={3}
        value={values.notes}
        onChangeText={(v) => set('notes', v)}
        keyboardAppearance="dark"
      />

      {/* Submit */}
      <TouchableOpacity style={s.submitBtn} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={s.submitText}>{submitLabel}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },

  preview: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 24,
  },
  previewLabel: { fontSize: 11, color: C.muted, marginTop: 12, fontWeight: '500', letterSpacing: 0.5 },

  errorBox: {
    backgroundColor: '#ff6b6b22',
    borderWidth: 1,
    borderColor: '#ff6b6b44',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  errorText: { color: '#ff6b6b', fontSize: 13 },

  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 1.2,
    marginBottom: 10,
    marginTop: 20,
    textTransform: 'uppercase',
  },

  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: C.white,
    marginBottom: 4,
  },
  textarea: { minHeight: 80, textAlignVertical: 'top' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  chipActive: { backgroundColor: C.blue, borderColor: C.blue },
  chipText: { fontSize: 13, color: C.mutedLight, fontWeight: '500' },
  chipTextActive: { color: '#fff' },

  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 4 },
  colorSwatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: 'transparent' },
  colorSwatchActive: { borderColor: C.blue, transform: [{ scale: 1.15 }] },
  colorInput: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: C.white,
    width: 90,
  },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { color: C.white, fontSize: 22, fontWeight: '300' },
  stepVal: { fontSize: 28, fontWeight: '800', color: C.white, width: 48, textAlign: 'center', letterSpacing: -0.5 },

  submitBtn: {
    backgroundColor: C.blue,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
