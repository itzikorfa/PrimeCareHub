import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { humanReadableSchedule } from '@primecarehuib/shared';
import type { CreateScheduleDto, IconSpec, TimeSlot } from '@primecarehuib/shared';
import { PillIcon } from '../PillIcon';

const C = {
  bg: '#080d1a', card: '#0f1829', border: '#1a2740',
  white: '#f0f4ff', muted: '#6b7fa8', mutedLight: '#8fa0c4',
  blue: '#3b7cff', teal: '#34d399', green: '#22c55e',
  red: '#ff6b6b',
};

type PatternType = 'specific_times' | 'interval' | 'days_of_week';
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface Props {
  medicationIconSpec: IconSpec;
  medicationName: string;
  initial?: Partial<CreateScheduleDto & { isActive?: boolean }>;
  onSubmit: (dto: CreateScheduleDto) => void;
  loading?: boolean;
  submitLabel?: string;
}

function defaultSlots(initial?: Props['initial']): TimeSlot[] {
  if (
    initial?.patternType === 'specific_times' ||
    initial?.patternType === 'days_of_week'
  ) {
    return (initial as any).timeSlots ?? [{ time: '08:00', dosage: 1 }];
  }
  return [{ time: '08:00', dosage: 1 }];
}

export function ScheduleForm({
  medicationIconSpec,
  medicationName,
  initial,
  onSubmit,
  loading,
  submitLabel = 'Save',
}: Props) {
  const [patternType, setPatternType] = useState<PatternType>(
    (initial?.patternType as PatternType) ?? 'specific_times',
  );
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>(defaultSlots(initial));
  const [intervalHours, setIntervalHours] = useState<number>(
    initial?.patternType === 'interval' ? (initial?.intervalHours ?? 8) : 8,
  );
  const [intervalDosage, setIntervalDosageStr] = useState<string>(
    initial?.patternType === 'interval' ? String((initial as any).intervalDosage ?? 1) : '1',
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    initial?.patternType === 'days_of_week'
      ? ((initial as any).daysOfWeek ?? [1, 2, 3, 4, 5])
      : [1, 2, 3, 4, 5],
  );

  function getDto(): CreateScheduleDto {
    if (patternType === 'specific_times') return { patternType: 'specific_times', timeSlots, timezone: 'UTC' };
    if (patternType === 'interval') return { patternType: 'interval', intervalHours, intervalDosage: parseFloat(intervalDosage) || 1, timezone: 'UTC' };
    return { patternType: 'days_of_week', daysOfWeek, timeSlots, timezone: 'UTC' };
  }

  const humanReadable = humanReadableSchedule({
    patternType,
    timeSlots: patternType !== 'interval' ? timeSlots : null,
    intervalHours: patternType === 'interval' ? intervalHours : null,
    intervalDosage: patternType === 'interval' ? (parseFloat(intervalDosage) || 1) : null,
    daysOfWeek: patternType === 'days_of_week' ? daysOfWeek : null,
  });

  const PATTERNS: { key: PatternType; label: string }[] = [
    { key: 'specific_times', label: 'Specific Times' },
    { key: 'interval', label: 'Every X Hours' },
    { key: 'days_of_week', label: 'Days of Week' },
  ];

  function updateSlotTime(index: number, time: string) {
    setTimeSlots((prev) => prev.map((s, i) => i === index ? { ...s, time } : s));
  }

  function updateSlotDosage(index: number, val: string) {
    const dosage = parseFloat(val) || 0;
    setTimeSlots((prev) => prev.map((s, i) => i === index ? { ...s, dosage } : s));
  }

  function removeSlot(index: number) {
    setTimeSlots((prev) => prev.filter((_, i) => i !== index));
  }

  function addSlot() {
    setTimeSlots((prev) => [...prev, { time: '12:00', dosage: 1 }]);
  }

  return (
    <ScrollView style={s.root} contentContainerStyle={s.content}>

      {/* Medication preview */}
      <View style={s.medRow}>
        <View style={s.medIcon}>
          <PillIcon spec={medicationIconSpec} size="md" />
        </View>
        <View>
          <Text style={s.medLabel}>MEDICATION</Text>
          <Text style={s.medName}>{medicationName}</Text>
        </View>
      </View>

      {/* Pattern type */}
      <Text style={s.sectionLabel}>SCHEDULE TYPE</Text>
      <View style={s.patternRow}>
        {PATTERNS.map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            onPress={() => setPatternType(key)}
            style={[s.patternBtn, patternType === key && s.patternBtnActive]}
          >
            <Text style={[s.patternText, patternType === key && s.patternTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Time slots (specific_times and days_of_week) */}
      {(patternType === 'specific_times' || patternType === 'days_of_week') && (
        <View>
          <View style={s.slotHeader}>
            <Text style={[s.sectionLabel, { flex: 1, marginBottom: 0 }]}>TIME</Text>
            <Text style={[s.sectionLabel, { width: 96, marginBottom: 0 }]}>DOSE</Text>
            {timeSlots.length > 1 && <View style={{ width: 40 }} />}
          </View>
          {timeSlots.map((slot, i) => (
            <View key={i} style={s.timeRow}>
              <TextInput
                value={slot.time}
                onChangeText={(v) => updateSlotTime(i, v)}
                placeholder="HH:MM"
                placeholderTextColor={C.muted}
                style={s.timeInput}
                keyboardType="numbers-and-punctuation"
                keyboardAppearance="dark"
              />
              <TextInput
                value={slot.dosage === 0 ? '' : String(slot.dosage)}
                onChangeText={(v) => updateSlotDosage(i, v)}
                placeholder="1"
                placeholderTextColor={C.muted}
                style={s.dosageInput}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
              />
              {timeSlots.length > 1 && (
                <TouchableOpacity onPress={() => removeSlot(i)} style={s.removeBtn}>
                  <Text style={s.removeBtnText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity onPress={addSlot} style={s.addTimeBtn}>
            <Text style={s.addTimeBtnText}>+ Add time</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Interval */}
      {patternType === 'interval' && (
        <View>
          <Text style={s.sectionLabel}>REPEAT EVERY</Text>
          <View style={s.stepper}>
            <TouchableOpacity
              onPress={() => setIntervalHours((h) => Math.max(1, h - 1))}
              style={s.stepBtn}
            >
              <Text style={s.stepBtnText}>−</Text>
            </TouchableOpacity>
            <View style={s.stepValWrap}>
              <Text style={s.stepVal}>{intervalHours}</Text>
              <Text style={s.stepUnit}>hours</Text>
            </View>
            <TouchableOpacity
              onPress={() => setIntervalHours((h) => Math.min(24, h + 1))}
              style={s.stepBtn}
            >
              <Text style={s.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.sectionLabel}>DOSE PER OCCURRENCE</Text>
          <TextInput
            value={intervalDosage}
            onChangeText={setIntervalDosageStr}
            placeholder="1"
            placeholderTextColor={C.muted}
            style={[s.timeInput, { width: 120 }]}
            keyboardType="decimal-pad"
            keyboardAppearance="dark"
          />
        </View>
      )}

      {/* Days of week */}
      {patternType === 'days_of_week' && (
        <View>
          <Text style={s.sectionLabel}>DAYS OF WEEK</Text>
          <View style={s.daysRow}>
            {DAY_NAMES.map((name, i) => {
              const active = daysOfWeek.includes(i);
              return (
                <TouchableOpacity
                  key={i}
                  onPress={() =>
                    setDaysOfWeek((prev) =>
                      prev.includes(i)
                        ? prev.filter((d) => d !== i)
                        : [...prev, i].sort((a, b) => a - b),
                    )
                  }
                  style={[s.dayBtn, active && s.dayBtnActive]}
                >
                  <Text style={[s.dayBtnText, active && s.dayBtnTextActive]}>{name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Human-readable summary */}
      <View style={s.summary}>
        <Text style={s.summaryLabel}>SCHEDULE PREVIEW</Text>
        <Text style={s.summaryText}>{humanReadable}</Text>
      </View>

      {/* Submit */}
      <TouchableOpacity
        onPress={() => onSubmit(getDto())}
        disabled={loading}
        style={s.submitBtn}
      >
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
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 48 },

  medRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 18, paddingHorizontal: 18, paddingVertical: 16, marginBottom: 28,
  },
  medIcon: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  medLabel: { fontSize: 10, fontWeight: '700', color: C.muted, letterSpacing: 1, marginBottom: 4 },
  medName: { fontSize: 16, fontWeight: '700', color: C.white, letterSpacing: -0.2 },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: C.muted,
    letterSpacing: 1.2, marginBottom: 12, marginTop: 4, textTransform: 'uppercase',
  },

  patternRow: { gap: 8, marginBottom: 28 },
  patternBtn: {
    paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.card,
  },
  patternBtnActive: { backgroundColor: C.blue, borderColor: C.blue },
  patternText: { fontSize: 15, fontWeight: '600', color: C.mutedLight },
  patternTextActive: { color: '#fff' },

  slotHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },

  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  timeInput: {
    flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 14, paddingHorizontal: 18, paddingVertical: 14,
    fontSize: 18, fontWeight: '600', color: C.white, letterSpacing: 1,
  },
  dosageInput: {
    width: 86, backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14,
    fontSize: 18, fontWeight: '600', color: C.white, textAlign: 'center',
  },
  removeBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#ff6b6b18', borderWidth: 1, borderColor: '#ff6b6b33',
    alignItems: 'center', justifyContent: 'center',
  },
  removeBtnText: { color: C.red, fontSize: 14 },
  addTimeBtn: { paddingVertical: 12, paddingHorizontal: 4, marginBottom: 20 },
  addTimeBtnText: { color: C.blue, fontSize: 14, fontWeight: '600' },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 28 },
  stepBtn: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: C.card,
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  stepBtnText: { color: C.white, fontSize: 26, fontWeight: '300', lineHeight: 30 },
  stepValWrap: { alignItems: 'center', minWidth: 80 },
  stepVal: { fontSize: 48, fontWeight: '800', color: C.white, letterSpacing: -1 },
  stepUnit: { fontSize: 13, color: C.muted, fontWeight: '500', marginTop: -4 },

  daysRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 28 },
  dayBtn: {
    width: 46, height: 46, borderRadius: 14, borderWidth: 1,
    borderColor: C.border, backgroundColor: C.card,
    alignItems: 'center', justifyContent: 'center',
  },
  dayBtnActive: { backgroundColor: C.blue, borderColor: C.blue },
  dayBtnText: { fontSize: 12, fontWeight: '600', color: C.mutedLight },
  dayBtnTextActive: { color: '#fff' },

  summary: {
    backgroundColor: C.card, borderWidth: 1, borderColor: C.teal + '44',
    borderRadius: 16, paddingHorizontal: 20, paddingVertical: 16, marginBottom: 28,
  },
  summaryLabel: {
    fontSize: 10, fontWeight: '700', color: C.teal,
    letterSpacing: 1.2, marginBottom: 6, textTransform: 'uppercase',
  },
  summaryText: { fontSize: 16, color: C.white, fontWeight: '500', lineHeight: 22 },

  submitBtn: {
    backgroundColor: C.blue, borderRadius: 16, paddingVertical: 18, alignItems: 'center',
    shadowColor: C.blue, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 20,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
