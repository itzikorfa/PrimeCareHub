import {
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../../services/api';
import { PillIcon } from '../PillIcon';
import type { IconSpec } from '@primecarehuib/shared';

interface GlobalMedication {
  id: string;
  name: string;
  type: string;
  color: string;
  shape?: string;
  sizeLabel: string;
  unitsPerDose: number;
  constraints: string[];
  noEatHoursAfter?: number;
  notes?: string;
  iconSpec: IconSpec;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onImport: (med: GlobalMedication) => void;
}

export function GlobalCatalogSearch({ visible, onClose, onImport }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalMedication[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) {
      setQuery('');
      setResults([]);
    }
  }, [visible]);

  function handleQueryChange(text: string) {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      search(text);
    }, 300);
  }

  async function search(q: string) {
    setLoading(true);
    try {
      const data = await apiFetch<GlobalMedication[]>(
        `/global-medications?q=${encodeURIComponent(q)}&limit=20`,
      );
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleImport(globalMed: GlobalMedication) {
    setImporting(globalMed.id);
    try {
      const imported = await apiFetch<GlobalMedication>(
        `/global-medications/${globalMed.id}/import`,
        { method: 'POST' },
      );
      onImport(imported);
      onClose();
    } finally {
      setImporting(null);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 pt-6 pb-3 border-b border-gray-100">
          <Text className="text-xl font-bold text-gray-900">Global Catalog</Text>
          <TouchableOpacity onPress={onClose} className="px-3 py-1">
            <Text className="text-blue-600 font-medium">Close</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View className="px-4 py-3">
          <TextInput
            autoFocus
            placeholder="Search medications…"
            value={query}
            onChangeText={handleQueryChange}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            returnKeyType="search"
            onSubmitEditing={() => search(query)}
          />
        </View>

        {/* Results */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#2563eb" />
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            contentContainerStyle={results.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-20">
                <Text className="text-gray-400 text-base">
                  {query.length > 0 ? 'No results found' : 'Start typing to search'}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isImporting = importing === item.id;
              return (
                <View className="mx-4 mb-3 bg-gray-50 border border-gray-100 rounded-2xl p-4 flex-row items-center">
                  <PillIcon spec={item.iconSpec} size="sm" />
                  <View className="flex-1 mx-3">
                    <Text className="text-gray-900 font-semibold">{item.name}</Text>
                    <Text className="text-gray-500 text-xs capitalize">{item.type}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleImport(item)}
                    disabled={isImporting}
                    className="bg-blue-600 rounded-xl px-4 py-2"
                  >
                    {isImporting ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Text className="text-white font-semibold text-sm">Use</Text>
                    )}
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        )}
      </View>
    </Modal>
  );
}
