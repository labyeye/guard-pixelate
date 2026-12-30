import React, { useEffect, useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, StatusBar,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPickupHistory } from '../../redux/pickupSlice';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const STATUS_CONFIG = {
  approved: { bg: '#22c55e', text: '#fff', label: 'APPROVED' },
  pending: { bg: '#FFDE00', text: '#000', label: 'PENDING' },
  rejected: { bg: '#ef4444', text: '#fff', label: 'REJECTED' },
};

const FILTERS = ['all', 'approved', 'pending', 'rejected'];

export default function PickupHistoryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { history, loading, total } = useSelector((s) => s.pickup);
  const [activeFilter, setActiveFilter] = useState('all');

  const load = useCallback((refresh = false) => {
    const params = {};
    if (activeFilter !== 'all') params.status = activeFilter;
    dispatch(fetchPickupHistory(params));
  }, [dispatch, activeFilter]);

  useEffect(() => { load(); }, [load]);

  const formatTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  };

  const renderItem = ({ item }) => {
    const sc = STATUS_CONFIG[item.status] || { bg: '#e2e8f0', text: '#000', label: item.status?.toUpperCase() };
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('PickupDetails', { pickupId: item._id })}
        activeOpacity={0.75}>
        <View style={styles.cardTop}>
          <View style={styles.cardAvatar}>
            <Text style={styles.cardAvatarText}>
              {(item.parentId?.name || 'P')[0].toUpperCase()}
            </Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.parentName}>{item.parentId?.name || 'Unknown Parent'}</Text>
            <Text style={styles.studentName}>
              👤 {item.studentId?.name || '—'} · {item.studentId?.className || '—'}
            </Text>
            <Text style={styles.timeText}>🕐 {formatTime(item.createdAt)}</Text>
          </View>
          <View style={styles.cardRight}>
            <View style={[styles.statusPill, { backgroundColor: sc.bg, borderColor: '#000' }]}>
              <Text style={[styles.statusPillText, { color: sc.text }]}>{sc.label}</Text>
            </View>
            {item.confidenceScore != null && (
              <Text style={styles.confScore}>{item.confidenceScore.toFixed(0)}%</Text>
            )}
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.methodPill}>
            <Text style={styles.methodPillText}>
              {item.verificationMethod === 'face' ? '🎯 Face' : '🔍 Manual'}
            </Text>
          </View>
          {item.guardId?.name && (
            <Text style={styles.guardText}>→ {item.guardId.name}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Pickup History</Text>
          <Text style={styles.headerSub}>{total} records</Text>
        </View>
      </View>

      {/* Status filters */}
      <View style={styles.filtersRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
            onPress={() => setActiveFilter(f)}>
            <Text style={[styles.filterTabText, activeFilter === f && styles.filterTabTextActive]}>
              {f.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#024BAB" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(i) => i._id}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={() => load(true)} tintColor="#024BAB" />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📋</Text>
              <Text style={styles.emptyTitle}>No pickups found</Text>
              <Text style={styles.emptySub}>Pickup records will appear here</Text>
            </View>
          }
        />
      )}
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
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#000' },
  headerSub: { fontSize: 11, color: '#64748b', fontWeight: '500' },
  filtersRow: {
    flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 6, backgroundColor: '#fff',
  },
  filterTab: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 2, borderColor: '#000', backgroundColor: '#fff',
  },
  filterTabActive: { backgroundColor: '#024BAB' },
  filterTabText: { fontSize: 10, fontWeight: '700', color: '#000' },
  filterTabTextActive: { color: '#fff' },
  divider: { height: 2, backgroundColor: '#000' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  loadingText: { marginTop: 12, color: '#64748b', fontSize: 14, fontWeight: '500' },
  list: { padding: 12, gap: 10 },
  card: {
    backgroundColor: '#fff', borderWidth: 2, borderColor: '#000', padding: 12, ...NB_SHADOW,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  cardAvatar: {
    width: 44, height: 44, backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardAvatarText: { fontSize: 18, fontWeight: '900', color: '#fff' },
  cardInfo: { flex: 1 },
  parentName: { fontSize: 14, fontWeight: '700', color: '#000' },
  studentName: { fontSize: 12, color: '#64748b', fontWeight: '500', marginTop: 2 },
  timeText: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderWidth: 2 },
  statusPillText: { fontSize: 9, fontWeight: '900' },
  confScore: { fontSize: 12, fontWeight: '900', color: '#024BAB' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  methodPill: {
    borderWidth: 1, borderColor: '#000', paddingHorizontal: 8, paddingVertical: 2, backgroundColor: '#eff6ff',
  },
  methodPillText: { fontSize: 10, fontWeight: '700', color: '#024BAB' },
  guardText: { fontSize: 11, color: '#94a3b8', fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: '#000' },
  emptySub: { fontSize: 13, color: '#64748b' },
});
