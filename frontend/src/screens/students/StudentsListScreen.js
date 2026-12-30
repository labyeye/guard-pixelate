import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, ActivityIndicator, RefreshControl, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Plus, Search, GraduationCap, User } from 'lucide-react-native';
import { studentsAPI } from '../../services/api';
import { useResponsive } from '../../utils/responsive';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 3, height: 3 }, elevation: 3,
};

export default function StudentsListScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const numColumns = isTablet ? 2 : 1;
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await studentsAPI.getAll({ limit: 100 });
      setStudents(res.data || []);
    } catch (e) {
      setStudents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.admissionNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.className?.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <View style={[styles.card, isTablet && styles.cardTablet]}>
      {item.photo ? (
        <Image source={{ uri: item.photo }} style={styles.cardAvatar} />
      ) : (
        <View style={styles.cardAvatar}>
          <GraduationCap size={22} color="#fff" strokeWidth={2.5} />
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardSub}>
          {item.className}{item.section ? ` • ${item.section}` : ''} {item.rollNumber ? `• Roll ${item.rollNumber}` : ''}
        </Text>
        <View style={styles.admTag}>
          <Text style={styles.admTagText}>ADM: {item.admissionNumber}</Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        <User size={14} color="#94a3b8" />
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#000" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Students</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddStudent', { onSuccess: load })}>
          <Plus size={18} color="#fff" strokeWidth={2.5} />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Search size={16} color="#64748b" strokeWidth={2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, class or admission no..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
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
              <GraduationCap size={48} color="#cbd5e1" strokeWidth={1.5} />
              <Text style={styles.emptyText}>No students found</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AddStudent', { onSuccess: load })}>
                <Text style={styles.emptyBtnText}>Add First Student</Text>
              </TouchableOpacity>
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
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 12, paddingVertical: 8, ...NB_SHADOW,
  },
  addBtnText: { fontSize: 13, fontWeight: '800', color: '#fff' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    margin: 16, borderWidth: 2, borderColor: '#000', paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: '#f8fafc',
  },
  searchInput: { flex: 1, fontSize: 14, color: '#000', fontWeight: '500', padding: 0 },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 10 },
  row: { gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#000', padding: 12, backgroundColor: '#fff', ...NB_SHADOW,
  },
  cardTablet: { flex: 1 },
  cardAvatar: {
    width: 44, height: 44, backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 2 },
  cardName: { fontSize: 15, fontWeight: '800', color: '#000' },
  cardSub: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  admTag: {
    alignSelf: 'flex-start', backgroundColor: '#eff6ff',
    borderWidth: 1, borderColor: '#bfdbfe', paddingHorizontal: 6, paddingVertical: 2, marginTop: 2,
  },
  admTagText: { fontSize: 10, fontWeight: '700', color: '#1d4ed8' },
  cardRight: { padding: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#94a3b8' },
  emptyBtn: {
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#024BAB', ...NB_SHADOW,
  },
  emptyBtnText: { fontSize: 14, fontWeight: '800', color: '#fff' },
});
