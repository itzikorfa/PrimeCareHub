import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { apiFetch } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';
import { PillIcon } from '../../components/PillIcon';
import type { IconSpec } from '@primecarehuib/shared';

interface Submission {
  submission: {
    id: string;
    medicationId: string;
    submittedByUserId: string;
    status: string;
    createdAt: string;
  };
  medication: {
    id: string;
    name: string;
    type: string;
    color: string;
    iconSpec: IconSpec;
  };
}

export default function AdminApprovalsScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rejectModal, setRejectModal] = useState<{ id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      router.replace('/(app)/medications');
      return;
    }
    loadSubmissions();
  }, [user]);

  async function loadSubmissions() {
    try {
      const data = await apiFetch<Submission[]>('/admin/submissions');
      setSubmissions(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function handleApprove(submissionId: string, medName: string) {
    Alert.alert('Approve', `Approve "${medName}" for the global catalog?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          setActing(submissionId);
          try {
            await apiFetch(`/admin/submissions/${submissionId}/approve`, { method: 'POST' });
            setSubmissions((prev) => prev.filter((s) => s.submission.id !== submissionId));
          } finally {
            setActing(null);
          }
        },
      },
    ]);
  }

  async function handleRejectConfirm() {
    if (!rejectModal) return;
    setActing(rejectModal.id);
    setRejectModal(null);
    try {
      await apiFetch(`/admin/submissions/${rejectModal.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason }),
      });
      setSubmissions((prev) => prev.filter((s) => s.submission.id !== rejectModal.id));
    } finally {
      setActing(null);
      setRejectReason('');
    }
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 pt-6 pb-3 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Pending Approvals</Text>
        <Text className="text-gray-500 text-sm mt-1">{submissions.length} submission(s) awaiting review</Text>
      </View>

      <FlatList
        data={submissions}
        keyExtractor={(item) => item.submission.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadSubmissions(); }} />}
        contentContainerStyle={submissions.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-4xl mb-3">✓</Text>
            <Text className="text-gray-500 text-base">No pending submissions</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isActing = acting === item.submission.id;
          const submitted = new Date(item.submission.createdAt).toLocaleDateString();
          return (
            <View className="mx-4 mt-4 bg-gray-50 border border-gray-100 rounded-2xl p-4">
              <View className="flex-row items-center gap-3">
                <PillIcon spec={item.medication.iconSpec} size="md" />
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold text-base">{item.medication.name}</Text>
                  <Text className="text-gray-500 text-xs capitalize">{item.medication.type} · submitted {submitted}</Text>
                </View>
              </View>

              <View className="flex-row gap-2 mt-4">
                <TouchableOpacity
                  onPress={() => handleApprove(item.submission.id, item.medication.name)}
                  disabled={isActing}
                  className="flex-1 bg-green-600 rounded-xl py-3 items-center"
                >
                  {isActing ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-white font-semibold text-sm">Approve</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => { setRejectModal({ id: item.submission.id, name: item.medication.name }); setRejectReason(''); }}
                  disabled={isActing}
                  className="flex-1 border border-red-200 rounded-xl py-3 items-center"
                >
                  <Text className="text-red-500 font-semibold text-sm">Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <Modal visible={!!rejectModal} transparent animationType="fade">
        <View className="flex-1 bg-black/40 items-center justify-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full">
            <Text className="text-gray-900 font-bold text-lg mb-1">Reject Submission</Text>
            <Text className="text-gray-500 text-sm mb-4">"{rejectModal?.name}"</Text>
            <TextInput
              placeholder="Reason (optional)"
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={3}
              className="border border-gray-200 rounded-xl p-3 text-gray-900 text-sm mb-4"
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setRejectModal(null)}
                className="flex-1 border border-gray-200 rounded-xl py-3 items-center"
              >
                <Text className="text-gray-600 font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRejectConfirm}
                className="flex-1 bg-red-500 rounded-xl py-3 items-center"
              >
                <Text className="text-white font-semibold">Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
