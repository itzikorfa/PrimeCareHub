import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { useState } from 'react';
import { humanReadableSchedule } from '@primecarehuib/shared';
import type { CreateScheduleDto, UpdateScheduleDto, IconSpec } from '@primecarehuib/shared';
import { PillIcon } from '../PillIcon';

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
  const [timesOfDay, setTimesOfDay] = useState<string[]>(
    initial?.patternType === 'specific_times' || initial?.patternType === 'days_of_week'
      ? (initial?.timesOfDay ?? ['08:00'])
      : ['08:00'],
  );
  const [intervalHours, setIntervalHours] = useState<number>(
    initial?.patternType === 'interval' ? (initial?.intervalHours ?? 8) : 8,
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    initial?.patternType === 'days_of_week' ? (initial?.daysOfWeek ?? [1, 2, 3, 4, 5]) : [1, 2, 3, 4, 5],
  );

  function getDto(): CreateScheduleDto {
    if (patternType === 'specific_times') {
      return { patternType: 'specific_times', timesOfDay };
    } else if (patternType === 'interval') {
      return { patternType: 'interval', intervalHours };
    } else {
      return { patternType: 'days_of_week', daysOfWeek, timesOfDay };
    }
  }

  const humanReadable = humanReadableSchedule({
    patternType,
    timesOfDay: patternType !== 'interval' ? timesOfDay : null,
    intervalHours: patternType === 'interval' ? intervalHours : null,
    daysOfWeek: patternType === 'days_of_week' ? daysOfWeek : null,
  });

  function addTime() {
    setTimesOfDay((prev) => [...prev, '12:00']);
  }

  function updateTime(index: number, value: string) {
    setTimesOfDay((prev) => prev.map((t, i) => (i === index ? value : t)));
  }

  function removeTime(index: number) {
    setTimesOfDay((prev) => prev.filter((_, i) => i !== index));
  }

  function toggleDay(day: number) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  }

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Medication preview */}
      <View className="flex-row items-center gap-3 bg-blue-50 px-4 py-4 mx-4 mt-4 rounded-2xl">
        <PillIcon spec={medicationIconSpec} size="md" />
        <Text className="text-gray-900 font-semibold text-base">{medicationName}</Text>
      </View>

      {/* Pattern type selector */}
      <View className="px-4 mt-5">
        <Text className="text-gray-600 text-sm font-medium mb-2">Schedule type</Text>
        <View className="flex-row gap-2">
          {(['specific_times', 'interval', 'days_of_week'] as PatternType[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPatternType(p)}
              className={`flex-1 py-2 rounded-xl border items-center ${
                patternType === p
                  ? 'bg-blue-600 border-blue-600'
                  : 'bg-white border-gray-200'
              }`}
            >
              <Text
                className={`text-xs font-medium ${patternType === p ? 'text-white' : 'text-gray-600'}`}
              >
                {p === 'specific_times' ? 'Times' : p === 'interval' ? 'Interval' : 'Days'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Specific times inputs */}
      {(patternType === 'specific_times' || patternType === 'days_of_week') && (
        <View className="px-4 mt-4">
          <Text className="text-gray-600 text-sm font-medium mb-2">Times of day</Text>
          {timesOfDay.map((t, i) => (
            <View key={i} className="flex-row items-center gap-2 mb-2">
              <TextInput
                value={t}
                onChangeText={(v) => updateTime(i, v)}
                placeholder="HH:MM"
                className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                keyboardType="numbers-and-punctuation"
              />
              {timesOfDay.length > 1 && (
                <TouchableOpacity onPress={() => removeTime(i)} className="px-3 py-3">
                  <Text className="text-red-400 text-lg">✕</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity onPress={addTime} className="mt-1">
            <Text className="text-blue-600 text-sm font-medium">+ Add time</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Interval */}
      {patternType === 'interval' && (
        <View className="px-4 mt-4">
          <Text className="text-gray-600 text-sm font-medium mb-2">Every (hours)</Text>
          <View className="flex-row items-center gap-4">
            <TouchableOpacity
              onPress={() => setIntervalHours((h) => Math.max(1, h - 1))}
              className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center"
            >
              <Text className="text-gray-700 text-xl font-bold">−</Text>
            </TouchableOpacity>
            <Text className="text-gray-900 text-2xl font-bold w-12 text-center">{intervalHours}</Text>
            <TouchableOpacity
              onPress={() => setIntervalHours((h) => Math.min(24, h + 1))}
              className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center"
            >
              <Text className="text-gray-700 text-xl font-bold">+</Text>
            </TouchableOpacity>
            <Text className="text-gray-500 text-sm">hours</Text>
          </View>
        </View>
      )}

      {/* Days of week */}
      {patternType === 'days_of_week' && (
        <View className="px-4 mt-4">
          <Text className="text-gray-600 text-sm font-medium mb-2">Days of week</Text>
          <View className="flex-row gap-2 flex-wrap">
            {DAY_NAMES.map((name, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => toggleDay(i)}
                className={`w-10 h-10 rounded-xl items-center justify-center ${
                  daysOfWeek.includes(i) ? 'bg-blue-600' : 'bg-gray-100'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${daysOfWeek.includes(i) ? 'text-white' : 'text-gray-600'}`}
                >
                  {name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Human-readable summary */}
      <View className="mx-4 mt-5 bg-green-50 border border-green-100 rounded-2xl px-4 py-3">
        <Text className="text-green-700 text-sm font-medium">{humanReadable}</Text>
      </View>

      {/* Submit */}
      <View className="px-4 mt-6">
        <TouchableOpacity
          onPress={() => onSubmit(getDto())}
          disabled={loading}
          className="bg-blue-600 rounded-2xl py-4 items-center"
        >
          <Text className="text-white font-semibold text-base">
            {loading ? 'Saving…' : submitLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
