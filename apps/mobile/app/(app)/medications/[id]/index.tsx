import { View, Text, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Switch, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useMedication, useDeleteMedication } from '../../../../hooks/useMedications';
import { useDeleteSchedule } from '../../../../hooks/useSchedules';
import { PillIcon } from '../../../../components/PillIcon';
import { apiFetch } from '../../../../services/api';
import { useState } from 'react';

const C = {
  bg: '#080d1a',
  card: '#0f1829',
  border: '#1a2740',
  white: '#f0f4ff',
  muted: '#6b7fa8',
  blue: '#3b7cff',
  teal: '#34d399',
  amber: '#fbbf24',
  red: '#ff6b6b',
};

function formatSlotDetail(sc: any): string {
  if (sc.patternType === 'interval') {
    const dose = sc.intervalDosage ?? 1;
    return `Every ${sc.intervalHours}h — ${dose} pill${dose === 1 ? '' : 's'}`;
  }
  const slots: { time: string; dosage: number }[] = sc.timeSlots ?? [];
  if (slots.length === 0) return sc.patternType.replace(/_/g, ' ');
  return slots.map((s) => `${s.time} — ${s.dosage} pill${s.dosage === 1 ? '' : 's'}`).join(' | ');
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value}</Text>
    </View>
  );
}

export default function MedicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: med, loading, error, refresh } = useMedication(id);
  const { remove, loading: deleting } = useDeleteMedication();
  const { remove: removeSchedule } = useDeleteSchedule();
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" color={C.blue} /></View>;
  }
  if (error || !med) {
    return <View style={s.center}><Text style={{ color: C.red }}>{error ?? 'Not found'}</Text></View>;
  }

  function confirmDelete() {
    Alert.alert('Delete medication', `Delete "${med!.name}"? This also removes all its schedules and reminders.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await remove(id); router.replace('/(app)/medications'); },
      },
    ]);
  }

  async function toggleGlobal(on: boolean) {
    setSubmitting(true);
    try {
      if (on) await apiFetch(`/medications/${id}/submit-global`, { method: 'POST' });
      else await apiFetch(`/medications/${id}/withdraw-global`, { method: 'DELETE' });
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const STATUS: Record<string, { bg: string; fg: string; dot: string; label: string }> = {
    pending:  { bg: '#fbbf2422', fg: C.amber, dot: C.amber, label: 'Pending approval' },
    approved: { bg: '#34d39922', fg: C.teal, dot: C.teal, label: 'In global catalog' },
    private:  { bg: '#6b7fa822', fg: C.muted, dot: C.muted, label: 'Private' },
  };
  const st = STATUS[med.globalStatus] ?? STATUS.private;

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen options={{ title: med.name }} />

      {/* Hero */}
      <View style={s.hero}>
        <View style={s.heroGlow} />
        <View style={s.heroIcon}>
          <PillIcon spec={med.iconSpec as any} size="lg" />
        </View>
        <Text style={s.heroName}>{med.name}</Text>
        <View style={[s.badge, { backgroundColor: st.bg }]}>
          <View style={[s.badgeDot, { backgroundColor: st.dot }]} />
          <Text style={[s.badgeLabel, { color: st.fg }]}>{st.label}</Text>
        </View>
      </View>

      {/* Details */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Details</Text>
        <InfoRow label="Type" value={med.type} />
        {med.shape && <InfoRow label="Shape" value={med.shape} />}
        <InfoRow label="Color" value={med.color} />
        <InfoRow label="Size" value={med.sizeLabel} />
        <InfoRow label="Units per dose" value={String(med.unitsPerDose)} />
        {(med.constraints as string[])?.length > 0 && (
          <InfoRow label="Constraints" value={(med.constraints as string[]).join(', ').replace(/_/g, ' ')} />
        )}
        {med.noEatHoursAfter && <InfoRow label="No eating after" value={`${med.noEatHoursAfter} hours`} />}
        {med.notes && <InfoRow label="Notes" value={med.notes} />}
      </View>

      {/* Schedules */}
      <View style={s.card}>
        <View style={s.cardHeader}>
          <Text style={s.cardTitle}>Schedules</Text>
          <TouchableOpacity
            onPress={() => router.push(`/(app)/medications/${id}/schedules/new`)}
            style={s.addBtn}
          >
            <Text style={s.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        {((med as any).schedules as any[])?.length === 0 && (
          <Text style={s.emptyText}>No schedules yet.</Text>
        )}
        {((med as any).schedules as any[] | undefined)?.map((sc: any) => (
          <View key={sc.id} style={s.scheduleRow}>
            <View style={s.scheduleIcon}>
              <Text style={{ fontSize: 16 }}>⏱</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.scheduleHuman}>{sc.humanReadable}</Text>
              <Text style={s.scheduleSub}>{formatSlotDetail(sc)}</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/medications/${id}/schedules/${sc.id}/edit`)}
              style={s.scheduleAction}
            >
              <Text style={{ color: C.blue, fontSize: 12, fontWeight: '600' }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert('Delete schedule?', sc.humanReadable, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: async () => { await removeSchedule(id, sc.id); await refresh(); } },
              ])}
              style={s.scheduleAction}
            >
              <Text style={{ color: C.red, fontSize: 12, fontWeight: '600' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Community share */}
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={s.cardTitle}>Share with community</Text>
            <Text style={s.cardSub}>Submit for review to appear in the global catalog.</Text>
          </View>
          <Switch
            value={med.globalStatus !== 'private'}
            onValueChange={toggleGlobal}
            disabled={submitting || med.globalStatus === 'approved'}
            trackColor={{ true: C.blue, false: C.border }}
            thumbColor={C.white}
          />
        </View>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/medications/${id}/edit`)}
          style={s.editBtn}
        >
          <Text style={s.editBtnText}>Edit Medication</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={confirmDelete}
          disabled={deleting}
          style={s.deleteBtn}
        >
          <Text style={s.deleteBtnText}>{deleting ? 'Deleting…' : 'Delete Medication'}</Text>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },

  hero: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#3b7cff',
    opacity: 0.08,
    alignSelf: 'center',
  },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroName: { fontSize: 26, fontWeight: '800', color: C.white, letterSpacing: -0.5, marginBottom: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeLabel: { fontSize: 12, fontWeight: '600' },

  card: {
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 },
  cardSub: { fontSize: 12, color: C.muted, marginTop: 2 },
  emptyText: { fontSize: 13, color: C.muted, paddingBottom: 4 },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  infoLabel: { fontSize: 14, color: C.muted },
  infoValue: { fontSize: 14, color: C.white, fontWeight: '500', textTransform: 'capitalize' },

  addBtn: {
    backgroundColor: '#1e3a6e44',
    borderWidth: 1,
    borderColor: C.blue + '55',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addBtnText: { color: C.blue, fontSize: 12, fontWeight: '700' },

  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: C.border,
    gap: 10,
  },
  scheduleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleHuman: { fontSize: 14, color: C.white, fontWeight: '500' },
  scheduleSub: { fontSize: 11, color: C.muted, marginTop: 2, textTransform: 'capitalize' },
  scheduleAction: { paddingHorizontal: 4, paddingVertical: 6 },

  actions: { paddingHorizontal: 20, paddingTop: 8, gap: 10 },
  editBtn: {
    backgroundColor: C.blue,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  editBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    borderWidth: 1,
    borderColor: C.red + '55',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  deleteBtnText: { color: C.red, fontSize: 15, fontWeight: '600' },
});
