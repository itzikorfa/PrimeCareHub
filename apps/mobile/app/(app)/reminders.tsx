import { View, Text, SectionList, ActivityIndicator, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { useState, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTodayDoses } from '../../hooks/useTodayDoses';
import { PillIcon } from '../../components/PillIcon';
import type { DailyDoseEntry } from '@primecarehuib/shared';

const C = {
  bg: '#080d1a', card: '#0f1829', border: '#1a2740',
  white: '#f0f4ff', muted: '#6b7fa8', mutedLight: '#8fa0c4',
  blue: '#3b7cff', teal: '#34d399', red: '#ff6b6b',
};

function formatTime(t: string): string {
  const [hourStr, minuteStr] = t.split(':');
  const hour = parseInt(hourStr, 10);
  const period = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${minuteStr} ${period}`;
}

function formatDosage(dosage: number): string {
  const rounded = Math.round(dosage * 100) / 100;
  return `${rounded} pill${rounded === 1 ? '' : 's'}`;
}

export default function TodayScreen() {
  const { data, loading, error, refresh } = useTodayDoses();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  // Group entries by scheduledTime → SectionList sections
  const sections = useMemo(() => {
    const map: Record<string, DailyDoseEntry[]> = {};
    for (const entry of data) {
      if (!map[entry.scheduledTime]) map[entry.scheduledTime] = [];
      map[entry.scheduledTime].push(entry);
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([time, entries]) => ({ time, data: entries, isPast: entries[0]?.isPast ?? false }));
  }, [data]);

  if (loading && !refreshing) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.blue} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Text style={{ color: C.red, textAlign: 'center', paddingHorizontal: 24 }}>{error}</Text>
      </View>
    );
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Today's Pills</Text>
        <Text style={s.headerSub}>{today}</Text>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item, idx) => `${item.medicationId}-${item.scheduledTime}-${idx}`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={C.blue} />}
        contentContainerStyle={sections.length === 0 ? s.emptyContainer : s.listContent}
        ListEmptyComponent={
          <View style={s.emptyState}>
            <Text style={s.emptyIcon}>💊</Text>
            <Text style={s.emptyTitle}>All clear today</Text>
            <Text style={s.emptySub}>No medications scheduled for today.{'\n'}Add a schedule to a medication to see it here.</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={[s.timeHeader, section.isPast && s.timeHeaderPast]}>
            <View style={[s.timeDot, section.isPast ? s.timeDotPast : s.timeDotFuture]} />
            <Text style={[s.timeLabel, section.isPast && s.timeLabelPast]}>
              {formatTime(section.time)}
            </Text>
            {section.isPast && (
              <View style={s.pastBadge}>
                <Text style={s.pastBadgeText}>past</Text>
              </View>
            )}
          </View>
        )}
        renderItem={({ item, section }) => (
          <TouchableOpacity
            onPress={() => router.push(`/(app)/medications/${item.medicationId}`)}
            style={[s.doseRow, section.isPast && s.doseRowPast]}
            activeOpacity={0.7}
          >
            <View style={[s.pillIconWrap, section.isPast && s.pillIconWrapPast]}>
              <PillIcon spec={item.iconSpec as any} size="sm" />
            </View>
            <View style={s.doseInfo}>
              <Text style={[s.doseMedName, section.isPast && s.doseMedNamePast]} numberOfLines={1}>
                {item.medicationName}
              </Text>
              <Text style={s.doseDosage}>{formatDosage(item.dosage)}</Text>
            </View>
            <Text style={s.doseChevron}>›</Text>
          </TouchableOpacity>
        )}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },

  header: {
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: C.white, letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: C.muted, marginTop: 3 },

  listContent: { paddingBottom: 40 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  emptyState: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: C.white, marginBottom: 10 },
  emptySub: { fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 22 },

  // Section header — the time slot
  timeHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10,
  },
  timeHeaderPast: { opacity: 0.55 },
  timeDot: { width: 8, height: 8, borderRadius: 4 },
  timeDotFuture: { backgroundColor: C.blue },
  timeDotPast: { backgroundColor: C.muted },
  timeLabel: { fontSize: 17, fontWeight: '700', color: C.white, letterSpacing: -0.3 },
  timeLabelPast: { color: C.muted },
  pastBadge: {
    backgroundColor: C.muted + '22', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 2, marginLeft: 4,
  },
  pastBadgeText: { fontSize: 10, fontWeight: '600', color: C.muted, letterSpacing: 0.5 },

  // Dose row
  doseRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    marginHorizontal: 20, marginBottom: 10,
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
  },
  doseRowPast: { opacity: 0.5 },
  pillIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  pillIconWrapPast: { borderColor: C.muted + '44' },
  doseInfo: { flex: 1 },
  doseMedName: { fontSize: 15, fontWeight: '600', color: C.white, marginBottom: 3 },
  doseMedNamePast: { color: C.mutedLight },
  doseDosage: { fontSize: 13, color: C.teal, fontWeight: '500' },
  doseChevron: { fontSize: 20, color: C.muted, fontWeight: '300' },
});
