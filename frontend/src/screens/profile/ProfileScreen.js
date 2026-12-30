import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  ScrollView, TextInput, Alert, ActivityIndicator, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutThunk } from '../../redux/authSlice';
import { changePassword } from '../../services/authService';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  school_admin: 'School Admin',
  security_guard: 'Security Guard',
};

const ROLE_COLORS = {
  super_admin: '#ef4444',
  school_admin: '#024BAB',
  security_guard: '#22c55e',
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [pwModal, setPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changing, setChanging] = useState(false);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => dispatch(logoutThunk()) },
    ]);
  };

  const handleChangePassword = async () => {
    if (!currentPw || !newPw || !confirmPw) {
      Alert.alert('Required', 'All fields are required.');
      return;
    }
    if (newPw !== confirmPw) {
      Alert.alert('Mismatch', 'New passwords do not match.');
      return;
    }
    if (newPw.length < 6) {
      Alert.alert('Too Short', 'Password must be at least 6 characters.');
      return;
    }
    setChanging(true);
    try {
      await changePassword(currentPw, newPw);
      Alert.alert('Success', 'Password changed successfully.');
      setPwModal(false);
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setChanging(false);
    }
  };

  const roleColor = ROLE_COLORS[user?.role] || '#64748b';
  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}>

        {/* Avatar + info */}
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</Text>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: roleColor }]}>
            <Text style={styles.roleBadgeText}>{roleLabel?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ACCOUNT DETAILS</Text>
          <InfoRow label="Name" value={user?.name || '—'} />
          <InfoRow label="Email" value={user?.email || '—'} />
          <InfoRow label="Mobile" value={user?.mobile || '—'} />
          <InfoRow label="Role" value={roleLabel || '—'} />
          <InfoRow label="Status" value={user?.status?.toUpperCase() || '—'} />
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SETTINGS</Text>

          <TouchableOpacity style={styles.actionRow} onPress={() => setPwModal(true)}>
            <Text style={styles.actionRowText}>🔑 Change Password</Text>
            <Text style={styles.actionRowArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>APP INFO</Text>
          <InfoRow label="App" value="NestGuard" />
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Engine" value="ArcFace (DeepFace)" />
          <InfoRow label="Architecture" value="Multi-Tenant SaaS" />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>↩  Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Change password modal */}
      <Modal visible={pwModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Change Password</Text>

            <Text style={styles.modalLabel}>CURRENT PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter current password"
              placeholderTextColor="#94a3b8"
              value={currentPw}
              onChangeText={setCurrentPw}
              secureTextEntry
            />

            <Text style={styles.modalLabel}>NEW PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter new password"
              placeholderTextColor="#94a3b8"
              value={newPw}
              onChangeText={setNewPw}
              secureTextEntry
            />

            <Text style={styles.modalLabel}>CONFIRM NEW PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Confirm new password"
              placeholderTextColor="#94a3b8"
              value={confirmPw}
              onChangeText={setConfirmPw}
              secureTextEntry
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => { setPwModal(false); setCurrentPw(''); setNewPw(''); setConfirmPw(''); }}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleChangePassword}
                disabled={changing}>
                {changing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalConfirmText}>Change →</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e2e8f0', paddingVertical: 8 },
  label: { width: 100, fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { flex: 1, fontSize: 13, color: '#000', fontWeight: '500' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12,
  },
  backBtn: { paddingVertical: 4, paddingRight: 4 },
  backBtnText: { fontSize: 14, fontWeight: '700', color: '#024BAB' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '900', color: '#000' },
  scroll: { padding: 16, gap: 12 },
  profileCard: {
    borderWidth: 2, borderColor: '#000', padding: 24, alignItems: 'center', gap: 8, ...NB_SHADOW,
    backgroundColor: '#eff6ff',
  },
  avatarLarge: {
    width: 80, height: 80, backgroundColor: '#024BAB', borderWidth: 3, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLargeText: { fontSize: 36, fontWeight: '900', color: '#fff' },
  userName: { fontSize: 22, fontWeight: '900', color: '#000' },
  userEmail: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  roleBadge: {
    paddingHorizontal: 12, paddingVertical: 5, borderWidth: 2, borderColor: '#000', marginTop: 4,
  },
  roleBadgeText: { fontSize: 11, fontWeight: '900', color: '#fff' },
  section: { borderWidth: 2, borderColor: '#000', padding: 14, ...NB_SHADOW },
  sectionLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 12 },
  actionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0',
  },
  actionRowText: { fontSize: 14, fontWeight: '600', color: '#000' },
  actionRowArrow: { fontSize: 16, color: '#64748b' },
  logoutBtn: {
    backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#000',
    paddingVertical: 15, alignItems: 'center', ...NB_SHADOW,
  },
  logoutBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#fff', borderTopWidth: 2, borderLeftWidth: 2,
    borderRightWidth: 2, borderColor: '#000', padding: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#000', marginBottom: 16 },
  modalLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 6 },
  modalInput: {
    borderWidth: 2, borderColor: '#000', padding: 12, fontSize: 14,
    color: '#000', marginBottom: 12,
  },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 4 },
  modalCancelBtn: {
    flex: 1, paddingVertical: 13, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', backgroundColor: '#fff',
  },
  modalCancelText: { fontWeight: '700', color: '#000', fontSize: 14 },
  modalConfirmBtn: {
    flex: 1, paddingVertical: 13, backgroundColor: '#FF751F',
    borderWidth: 2, borderColor: '#000', alignItems: 'center', ...NB_SHADOW,
  },
  modalConfirmText: { fontWeight: '900', color: '#fff', fontSize: 14 },
});
