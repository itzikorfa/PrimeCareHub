import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useMedicationList } from '../../../hooks/useMedications';
import { PillIcon } from '../../../components/PillIcon';
import type { Medication } from '@primecarehuib/shared';

const TYPE_META: Record<string, { bg: string; fg: string; dot: string }> = {
  pill:      { bg: '#1e3a6e22', fg: '#3b7cff', dot: '#3b7cff' },
  injection: { bg: '#3b1f6e22', fg: '#a78bfa', dot: '#a78bfa' },
  liquid:    { bg: '#0f3d3022', fg: '#34d399', dot: '#34d399' },
  other:     { bg: '#2d2d3a22', fg: '#94a3b8', dot: '#94a3b8' },
};

function MedicationRow({ med, onPress }: { med: Medication; onPress: () => void }) {
  const meta = TYPE_META[med.type] ?? TYPE_META.other;
  return (
    <TouchableOpacity onPress={onPress} style={s.row} activeOpacity={0.7}>
      <View style={s.rowIcon}>
        <PillIcon spec={med.iconSpec as any} size="sm" />
      </View>
      <View style={s.rowBody}>
        <Text style={s.rowName}>{med.name}</Text>
        <Text style={s.rowSub}>
          {med.unitsPerDose} unit{med.unitsPerDose !== 1 ? 's' : ''} · {med.sizeLabel}
        </Text>
      </View>
      <View style={[s.badge, { backgroundColor: meta.bg }]}>
        <View style={[s.badgeDot, { backgroundColor: meta.dot }]} />
        <Text style={[s.badgeText, { color: meta.fg }]}>{med.type}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MedicationsScreen() {
  const router = useRouter();
  const { data, loading, error, refresh } = useMedicationList();

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#3b7cff" />
      </View>
    );
  }

  return (
    <View style={s.root}>
      {error && (
        <View style={s.errorBar}>
          <Text style={s.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={data}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) =>
          <MedicationRow med={item} onPress={() => router.push(`/(app)/medications/${item.id}`)} />
        }
        onRefresh={refresh}
        refreshing={loading}
        contentContainerStyle={data.length === 0 ? { flex: 1 } : { paddingBottom: 100 }}
        ItemSeparatorComponent={() => <View style={s.sep} />}
        ListEmptyComponent={
          <View style={s.center}>
            <Text style={s.emptyEmoji}>💊</Text>
            <Text style={s.emptyTitle}>No medications yet</Text>
            <Text style={s.emptySub}>Tap + to add your first medication.</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push('/(app)/medications/new')}
        style={s.fab}
        activeOpacity={0.85}
      >
        <Text style={s.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#080d1a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#080d1a' },
  errorBar: { backgroundColor: '#ff6b6b22', borderBottomWidth: 1, borderColor: '#ff6b6b33', paddingHorizontal: 20, paddingVertical: 10 },
  errorText: { color: '#ff6b6b', fontSize: 13 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  rowIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#0f1829',
    borderWidth: 1,
    borderColor: '#1a2740',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  rowBody: { flex: 1 },
  rowName: { fontSize: 16, fontWeight: '600', color: '#f0f4ff', letterSpacing: -0.2 },
  rowSub: { fontSize: 12, color: '#6b7fa8', marginTop: 3 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeDot: { width: 5, height: 5, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  sep: { height: 1, backgroundColor: '#0f1829', marginHorizontal: 20 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#f0f4ff', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#6b7fa8', textAlign: 'center' },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b7cff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3b7cff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  fabIcon: { color: '#fff', fontSize: 32, lineHeight: 36, fontWeight: '300' },
});
