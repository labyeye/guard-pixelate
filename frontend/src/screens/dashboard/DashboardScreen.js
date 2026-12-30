import React, { useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import {
  ScanFace, Search, ClipboardList, User, LogOut,
  Users, GraduationCap, Car, CheckCircle, Clock, Target,
} from 'lucide-react-native';
import { fetchDashboardStats } from '../../redux/dashboardSlice';
import { logoutThunk } from '../../redux/authSlice';
import { useResponsive } from '../../utils/responsive';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const STATUS_COLORS = {
  approved: { bg: '#22c55e', text: '#fff' },
  pending: { bg: '#FFDE00', text: '#000' },
  rejected: { bg: '#ef4444', text: '#fff' },
};

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { stats, recentPickups, loading } = useSelector((s) => s.dashboard);

  const load = useCallback(() => dispatch(fetchDashboardStats()), [dispatch]);
  useEffect(() => { load(); }, [load]);

  const handleLogout = () => dispatch(logoutThunk());

  const statCards = stats ? [
    { label: 'Total Parents', value: stats.totalParents, color: '#024BAB', Icon: Users },
    { label: 'Total Students', value: stats.totalStudents, color: '#8b5cf6', Icon: GraduationCap },
    { label: "Today's Pickups", value: stats.totalPickupsToday, color: '#FF751F', Icon: Car },
    { label: 'Approved Today', value: stats.approvedPickupsToday, color: '#22c55e', Icon: CheckCircle },
    { label: 'Pending', value: stats.pendingPickups, color: '#FFDE00', textColor: '#000', Icon: Clock },
    { label: 'Face Accuracy', value: `${stats.faceAccuracy}%`, color: '#06b6d4', Icon: Target },
  ] : [];

  const quickActions = [
    { label: 'Manual\nSearch', Icon: Search, screen: 'ManualSearch', bg: '#fff' },
    { label: 'Pickup\nHistory', Icon: ClipboardList, screen: 'PickupHistory', bg: '#fff' },
    { label: 'Parents', Icon: Users, screen: 'ParentsList', bg: '#eff6ff' },
    { label: 'Students', Icon: GraduationCap, screen: 'StudentsList', bg: '#faf5ff' },
    { label: 'Profile', Icon: User, screen: 'Profile', bg: '#fff' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}><Text style={styles.logoText}>NG</Text></View>
          <View>
            <Text style={styles.headerTitle}>NestGuard</Text>
            <Text style={styles.headerSub}>{user?.role?.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarSmallText}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={handleLogout}>
            <LogOut size={16} color="#000" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
          isTablet && styles.scrollTablet,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#024BAB" />}>
      <View style={[styles.contentInner, isTablet && styles.tabletContent]}>

        {/* Greeting */}
        <View style={styles.greetBox}>
          <Text style={styles.greetText}>
            Good day, <Text style={styles.greetName}>{user?.name?.split(' ')[0]}</Text>
          </Text>
          <Text style={styles.greetSub}>Ready to verify pickups today</Text>
        </View>

        {/* Primary CTA */}
        <TouchableOpacity style={styles.scanCTA} onPress={() => navigation.navigate('FaceScan')} activeOpacity={0.85}>
          <View style={styles.scanCTAIcon}>
            <ScanFace size={32} color="#fff" strokeWidth={2} />
          </View>
          <View style={styles.scanCTAText}>
            <Text style={styles.scanCTATitle}>Start Face Scan</Text>
            <Text style={styles.scanCTASub}>Verify parent for pickup</Text>
          </View>
          <Text style={styles.scanCTAArrow}>→</Text>
        </TouchableOpacity>

        {/* Stats grid */}
        {loading && !stats ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#024BAB" />
          </View>
        ) : (
          <>
            <Text style={styles.sectionLabel}>TODAY'S OVERVIEW</Text>
            <View style={styles.statsGrid}>
              {statCards.map((card, i) => (
                <View key={i} style={[styles.statCard, isTablet && styles.statCardTablet, { backgroundColor: card.color }]}>
                  <card.Icon size={20} color={card.textColor ? '#000' : '#fff'} strokeWidth={2} />
                  <Text style={[styles.statValue, { color: card.textColor || '#fff' }]}>
                    {card.value ?? '—'}
                  </Text>
                  <Text style={[styles.statLabel, { color: card.textColor ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.85)' }]}>
                    {card.label}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map(({ label, Icon, screen, bg }) => (
            <TouchableOpacity
              key={screen}
              style={[styles.actionCard, isTablet && styles.actionCardTablet, { backgroundColor: bg }]}
              onPress={() => navigation.navigate(screen)}>
              <Icon size={24} color="#024BAB" strokeWidth={2} />
              <Text style={styles.actionLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Pickups */}
        {recentPickups.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>RECENT PICKUPS</Text>
            {recentPickups.map((p, i) => {
              const sc = STATUS_COLORS[p.status] || { bg: '#e2e8f0', text: '#000' };
              return (
                <TouchableOpacity
                  key={i}
                  style={styles.pickupCard}
                  onPress={() => navigation.navigate('PickupDetails', { pickupId: p._id })}>
                  <View style={styles.pickupCardLeft}>
                    <View style={styles.pickupAvatar}>
                      <Text style={styles.pickupAvatarText}>
                        {(p.parentId?.name || 'P')[0].toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.pickupParent}>{p.parentId?.name || 'Unknown'}</Text>
                      <Text style={styles.pickupStudent}>
                        {p.studentId?.name} · {p.studentId?.className}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusPillText, { color: sc.text }]}>
                      {p.status?.toUpperCase()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={styles.viewAllBtn} onPress={() => navigation.navigate('PickupHistory')}>
              <Text style={styles.viewAllText}>View All History →</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: {
    width: 36, height: 36, backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: { fontSize: 13, fontWeight: '900', color: '#fff' },
  headerTitle: { fontSize: 16, fontWeight: '900', color: '#000' },
  headerSub: { fontSize: 9, color: '#64748b', fontWeight: '700' },
  headerRight: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    width: 36, height: 36, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  avatarSmall: {
    width: 28, height: 28, backgroundColor: '#024BAB', alignItems: 'center', justifyContent: 'center',
  },
  avatarSmallText: { fontSize: 12, fontWeight: '900', color: '#fff' },
  scroll: { padding: 16 },
  scrollTablet: { alignItems: 'center' },
  contentInner: { gap: 12 },
  tabletContent: { width: '100%', maxWidth: 700 },
  greetBox: { borderWidth: 2, borderColor: '#000', padding: 14, backgroundColor: '#eff6ff', ...NB_SHADOW },
  greetText: { fontSize: 18, fontWeight: '700', color: '#000' },
  greetName: { fontWeight: '900', color: '#024BAB' },
  greetSub: { fontSize: 12, color: '#64748b', fontWeight: '500', marginTop: 2 },
  scanCTA: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000', padding: 18, ...NB_SHADOW,
  },
  scanCTAIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  scanCTAText: { flex: 1 },
  scanCTATitle: { fontSize: 18, fontWeight: '900', color: '#fff' },
  scanCTASub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '500', marginTop: 2 },
  scanCTAArrow: { fontSize: 24, color: '#fff', fontWeight: '900' },
  centerBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 32 },
  sectionLabel: {
    fontSize: 10, fontWeight: '900', color: '#64748b',
    letterSpacing: 1, textTransform: 'uppercase', marginTop: 4,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCard: {
    width: '47%', borderWidth: 2, borderColor: '#000', padding: 14, gap: 4, ...NB_SHADOW,
  },
  statCardTablet: { width: '31%' },
  statValue: { fontSize: 26, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 11, fontWeight: '700' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionCard: {
    width: '30%', flexGrow: 1, borderWidth: 2, borderColor: '#000', padding: 14,
    alignItems: 'center', gap: 6, ...NB_SHADOW,
  },
  actionCardTablet: { width: '18%' },
  actionLabel: { fontSize: 11, fontWeight: '700', color: '#000', textAlign: 'center' },
  pickupCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 2, borderColor: '#000', padding: 12, backgroundColor: '#fff', ...NB_SHADOW,
  },
  pickupCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pickupAvatar: {
    width: 36, height: 36, backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  pickupAvatarText: { fontSize: 14, fontWeight: '900', color: '#fff' },
  pickupParent: { fontSize: 13, fontWeight: '700', color: '#000' },
  pickupStudent: { fontSize: 11, color: '#64748b', fontWeight: '500' },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderWidth: 2, borderColor: '#000' },
  statusPillText: { fontSize: 9, fontWeight: '900' },
  viewAllBtn: {
    borderWidth: 2, borderColor: '#000', paddingVertical: 12,
    alignItems: 'center', backgroundColor: '#fff',
  },
  viewAllText: { fontSize: 13, fontWeight: '700', color: '#024BAB' },
});
