import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, ActivityIndicator, RefreshControl, Alert, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft, Search, User, CheckCircle, XCircle,
  Camera, Upload, ScanFace,
} from 'lucide-react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { parentsAPI } from '../../services/api';
import { registerParentFace } from '../../services/faceService';
import { useResponsive } from '../../utils/responsive';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 3, height: 3 }, elevation: 3,
};

export default function ParentsListScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const numColumns = isTablet ? 2 : 1;
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [registeringId, setRegisteringId] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await parentsAPI.getAll({ limit: 100 });
      setParents(res.data || []);
    } catch (e) {
      setParents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = parents.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.mobile?.includes(search) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRegisterFace = (parent) => {
    Alert.alert(
      'Register Face',
      `Choose photo source for ${parent.name}`,
      [
        {
          text: 'Camera', onPress: () => pickAndRegister(parent, 'camera'),
        },
        {
          text: 'Gallery', onPress: () => pickAndRegister(parent, 'gallery'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const pickAndRegister = (parent, mode) => {
    const opts = { mediaType: 'photo', quality: 0.85, includeBase64: false };
    const fn = mode === 'camera' ? launchCamera : launchImageLibrary;
    fn(opts, async (res) => {
      if (res.didCancel || !res.assets?.[0]) return;
      const photo = res.assets[0];
      setRegisteringId(parent._id);
      try {
        await registerParentFace(parent._id, photo.uri);
        Alert.alert('Success', `Face registered for ${parent.name}`);
        load();
      } catch (e) {
        Alert.alert('Error', e.message || 'Face registration failed');
      } finally {
        setRegisteringId(null);
      }
    });
  };

  const renderItem = ({ item }) => {
    const isRegistering = registeringId === item._id;
    return (
      <View style={[styles.card, isTablet && styles.cardTablet]}>
        <View style={[styles.avatar, item.faceRegistered && styles.avatarRegistered]}>
          {item.photo ? (
            <Image source={{ uri: item.photo }} style={styles.avatarImg} />
          ) : (
            <User size={22} color="#fff" strokeWidth={2.5} />
          )}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardMobile}>{item.mobile}</Text>
          {item.faceRegistered ? (
            <View style={styles.faceBadge}>
              <CheckCircle size={11} color="#16a34a" strokeWidth={2.5} />
              <Text style={styles.faceBadgeText}>Face Registered</Text>
            </View>
          ) : (
            <View style={[styles.faceBadge, styles.faceBadgeNo]}>
              <XCircle size={11} color="#dc2626" strokeWidth={2.5} />
              <Text style={[styles.faceBadgeText, { color: '#dc2626' }]}>Not Registered</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[styles.regBtn, item.faceRegistered && styles.regBtnDone, isRegistering && { opacity: 0.6 }]}
          onPress={() => handleRegisterFace(item)}
          disabled={isRegistering}>
          {isRegistering ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <ScanFace size={16} color="#fff" strokeWidth={2.5} />
          )}
          <Text style={styles.regBtnText}>
            {isRegistering ? 'Saving...' : item.faceRegistered ? 'Update' : 'Register'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#000" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parents</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{parents.length}</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Search size={16} color="#64748b" strokeWidth={2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or mobile..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{parents.filter(p => p.faceRegistered).length}</Text>
          <Text style={styles.statLabel}>Face Registered</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#ef4444' }]}>{parents.filter(p => !p.faceRegistered).length}</Text>
          <Text style={styles.statLabel}>Pending Registration</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#024BAB" />
        </View>
      ) : (
        <FlatList
          key={numColumns}
          data={filtered}
          keyExtractor={(i) => i._id}
          renderItem={renderItem}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#024BAB" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <User size={48} color="#cbd5e1" strokeWidth={1.5} />
              <Text style={styles.emptyText}>No parents found</Text>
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
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '900', color: '#000' },
  headerBadge: {
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 10, paddingVertical: 4,
  },
  headerBadgeText: { fontSize: 13, fontWeight: '900', color: '#fff' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    margin: 16, marginBottom: 0,
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: '#f8fafc',
  },
  searchInput: { flex: 1, fontSize: 14, color: '#000', fontWeight: '500', padding: 0 },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginTop: 12,
    borderWidth: 2, borderColor: '#000', backgroundColor: '#f8fafc',
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  statValue: { fontSize: 22, fontWeight: '900', color: '#22c55e' },
  statLabel: { fontSize: 10, color: '#64748b', fontWeight: '700', marginTop: 2 },
  statDivider: { width: 2, height: 40, backgroundColor: '#000' },
  list: { padding: 16, gap: 10 },
  row: { gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#000', padding: 12, backgroundColor: '#fff', ...NB_SHADOW,
  },
  cardTablet: { flex: 1 },
  avatar: {
    width: 48, height: 48, backgroundColor: '#64748b', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  avatarRegistered: { backgroundColor: '#16a34a' },
  avatarImg: { width: '100%', height: '100%' },
  cardBody: { flex: 1, gap: 2 },
  cardName: { fontSize: 15, fontWeight: '800', color: '#000' },
  cardMobile: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  faceBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start',
    backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#86efac',
    paddingHorizontal: 6, paddingVertical: 2, marginTop: 3,
  },
  faceBadgeNo: { backgroundColor: '#fef2f2', borderColor: '#fca5a5' },
  faceBadgeText: { fontSize: 10, fontWeight: '700', color: '#16a34a' },
  regBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 10, paddingVertical: 8, ...NB_SHADOW,
  },
  regBtnDone: { backgroundColor: '#024BAB' },
  regBtnText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#94a3b8' },
});
