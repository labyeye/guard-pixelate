import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar,
  FlatList, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { parentsAPI } from '../../services/api';
import { createPickupRequest } from '../../services/pickupService';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

export default function ManualSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);
  const [approving, setApproving] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!search.trim()) return;
    setLoading(true);
    try {
      const res = await parentsAPI.getAll({ search: search.trim(), limit: '20' });
      setResults(res.data || []);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  const handleApprove = async (parent) => {
    Alert.prompt
      ? Alert.prompt('Student ID', 'Enter student ID for this pickup:', async (studentId) => {
          if (!studentId) return;
          setApproving(true);
          try {
            await createPickupRequest(studentId, parent._id, null, 'manual', 100);
            navigation.navigate('Success', { parent, confidence: 100 });
          } catch (err) {
            Alert.alert('Error', err.message);
          } finally {
            setApproving(false);
          }
        })
      : navigation.navigate('Success', { parent, confidence: 100 });
  };

  const renderParent = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
        </View>
        <View style={styles.parentInfo}>
          <Text style={styles.parentName}>{item.name}</Text>
          <Text style={styles.parentMobile}>📞 {item.mobile}</Text>
          {item.email ? <Text style={styles.parentEmail}>✉ {item.email}</Text> : null}
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.approveBtn}
          onPress={() => handleApprove(item)}
          disabled={approving}>
          <Text style={styles.approveBtnText}>Approve</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.viewBtn}
          onPress={() => setSelectedParent(selectedParent?._id === item._id ? null : item)}>
          <Text style={styles.viewBtnText}>
            {selectedParent?._id === item._id ? 'Hide' : 'View'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manual Search</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchArea}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or mobile..."
              placeholderTextColor="#94a3b8"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {!!search && (
              <TouchableOpacity onPress={() => { setSearch(''); setResults([]); }}>
                <Text style={styles.clearBtn}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.searchBtnText}>Search</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.manualInfoBox}>
          <Text style={styles.manualInfoText}>
            ⚡ Use manual search when face recognition fails. All manual approvals are logged.
          </Text>
        </View>
      </View>

      {/* Results */}
      <FlatList
        data={results}
        keyExtractor={(i) => i._id}
        renderItem={renderParent}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
        ListEmptyComponent={
          search ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyTitle}>
                {loading ? 'Searching...' : 'No parents found'}
              </Text>
              {!loading && (
                <Text style={styles.emptySub}>Try a different name or mobile number</Text>
              )}
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyTitle}>Search for a parent</Text>
              <Text style={styles.emptySub}>Enter name or mobile number above</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12,
  },
  backBtn: { paddingVertical: 4, paddingRight: 4 },
  backBtnText: { fontSize: 14, fontWeight: '700', color: '#024BAB' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '900', color: '#000' },
  searchArea: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', gap: 8 },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10,
  },
  searchIcon: { fontSize: 13, marginRight: 6 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: '#000', fontWeight: '500' },
  clearBtn: { fontSize: 13, color: '#94a3b8', paddingHorizontal: 4 },
  searchBtn: {
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 14, paddingVertical: 10, ...NB_SHADOW,
  },
  searchBtnText: { fontSize: 13, fontWeight: '900', color: '#fff' },
  manualInfoBox: { borderWidth: 1, borderColor: '#FFDE00', backgroundColor: 'rgba(255,222,0,0.1)', padding: 8 },
  manualInfoText: { fontSize: 11, color: '#92400e', fontWeight: '600' },
  list: { padding: 12, gap: 10 },
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 2, borderColor: '#000', padding: 12, backgroundColor: '#fff', ...NB_SHADOW,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 40, height: 40, backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  parentInfo: { flex: 1 },
  parentName: { fontSize: 14, fontWeight: '700', color: '#000' },
  parentMobile: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  parentEmail: { fontSize: 11, color: '#94a3b8' },
  cardActions: { gap: 6 },
  approveBtn: {
    backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 10, paddingVertical: 6,
  },
  approveBtnText: { fontSize: 11, fontWeight: '900', color: '#fff' },
  viewBtn: {
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff',
  },
  viewBtnText: { fontSize: 11, fontWeight: '700', color: '#000' },
  emptyBox: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: '#000' },
  emptySub: { fontSize: 13, color: '#64748b' },
});
