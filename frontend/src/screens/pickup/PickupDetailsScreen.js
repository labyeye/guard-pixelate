import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Alert, Image, Modal, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { pickupsAPI } from '../../services/api';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const STATUS_CONFIG = {
  approved: { bg: '#22c55e', text: '#fff' },
  pending: { bg: '#FFDE00', text: '#000' },
  rejected: { bg: '#ef4444', text: '#fff' },
};

export default function PickupDetailsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { pickupId } = route.params || {};
  const [pickup, setPickup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadPickup();
  }, [pickupId]);

  const loadPickup = async () => {
    // Load from history (no single pickup endpoint shown — use history with filter)
    try {
      setLoading(true);
      const res = await pickupsAPI.getHistory({});
      const found = res.data?.find((p) => p._id === pickupId);
      setPickup(found || null);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await pickupsAPI.approve(pickupId, remarks);
      setModalType(null);
      await loadPickup();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    setProcessing(true);
    try {
      await pickupsAPI.reject(pickupId, remarks || 'Rejected by guard');
      setModalType(null);
      await loadPickup();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pickup Details</Text>
        </View>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#024BAB" />
        </View>
      </View>
    );
  }

  if (!pickup) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pickup Details</Text>
        </View>
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>Pickup record not found</Text>
        </View>
      </View>
    );
  }

  const sc = STATUS_CONFIG[pickup.status] || { bg: '#e2e8f0', text: '#000' };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pickup Details</Text>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusBadgeText, { color: sc.text }]}>
            {pickup.status?.toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}>

        {/* Parent */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PARENT</Text>
          <View style={styles.personRow}>
            <View style={[styles.avatar, { backgroundColor: '#024BAB' }]}>
              <Text style={styles.avatarText}>{(pickup.parentId?.name || 'P')[0]}</Text>
            </View>
            <View>
              <Text style={styles.personName}>{pickup.parentId?.name || '—'}</Text>
              <Text style={styles.personSub}>📞 {pickup.parentId?.mobile || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Student */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>STUDENT</Text>
          <View style={styles.personRow}>
            <View style={[styles.avatar, { backgroundColor: '#8b5cf6' }]}>
              <Text style={styles.avatarText}>{(pickup.studentId?.name || 'S')[0]}</Text>
            </View>
            <View>
              <Text style={styles.personName}>{pickup.studentId?.name || '—'}</Text>
              <Text style={styles.personSub}>
                {pickup.studentId?.className} · #{pickup.studentId?.admissionNumber}
              </Text>
            </View>
          </View>
        </View>

        {/* Verification Info */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>VERIFICATION DETAILS</Text>
          <InfoRow label="Method" value={pickup.verificationMethod === 'face' ? '🎯 Face Recognition' : '🔍 Manual'} />
          <InfoRow label="Confidence" value={pickup.confidenceScore != null ? `${pickup.confidenceScore.toFixed(1)}%` : '—'} />
          <InfoRow label="Guard" value={pickup.guardId?.name || '—'} />
          <InfoRow
            label="Requested"
            value={new Date(pickup.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          />
          {pickup.pickupTime && (
            <InfoRow
              label="Pickup Time"
              value={new Date(pickup.pickupTime).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
            />
          )}
          {pickup.remarks && <InfoRow label="Remarks" value={pickup.remarks} />}
          {pickup.rejectionReason && <InfoRow label="Rejection Reason" value={pickup.rejectionReason} />}
        </View>

        {/* Captured Image */}
        {pickup.capturedImage && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CAPTURED IMAGE</Text>
            <Image
              source={{ uri: pickup.capturedImage }}
              style={styles.capturedImage}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Actions for pending */}
        {pickup.status === 'pending' && (
          <View style={styles.actionsSection}>
            <TouchableOpacity
              style={styles.approveBtn}
              onPress={() => setModalType('approve')}>
              <Text style={styles.approveBtnText}>✅ Approve Pickup</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={() => setModalType('reject')}>
              <Text style={styles.rejectBtnText}>✕ Reject Pickup</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Modal */}
      <Modal visible={!!modalType} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>
              {modalType === 'approve' ? 'Approve Pickup' : 'Reject Pickup'}
            </Text>
            <Text style={styles.modalLabel}>
              {modalType === 'approve' ? 'REMARKS (OPTIONAL)' : 'REJECTION REASON'}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder={modalType === 'approve' ? 'Add remarks...' : 'Reason for rejection...'}
              placeholderTextColor="#94a3b8"
              value={remarks}
              onChangeText={setRemarks}
              multiline
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => { setModalType(null); setRemarks(''); }}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalConfirmBtn,
                  { backgroundColor: modalType === 'approve' ? '#22c55e' : '#ef4444' },
                ]}
                onPress={modalType === 'approve' ? handleApprove : handleReject}
                disabled={processing}>
                {processing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalConfirmText}>
                    {modalType === 'approve' ? 'Confirm Approve →' : 'Confirm Reject →'}
                  </Text>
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
  label: { width: 120, fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.3 },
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
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderWidth: 2, borderColor: '#000' },
  statusBadgeText: { fontSize: 10, fontWeight: '900' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: '#64748b' },
  scroll: { padding: 16, gap: 12 },
  section: { borderWidth: 2, borderColor: '#000', padding: 14, ...NB_SHADOW },
  sectionLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 12 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44, height: 44, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#fff' },
  personName: { fontSize: 15, fontWeight: '700', color: '#000' },
  personSub: { fontSize: 12, color: '#64748b', fontWeight: '500', marginTop: 2 },
  capturedImage: { width: '100%', height: 200, borderWidth: 2, borderColor: '#000' },
  actionsSection: { gap: 10 },
  approveBtn: {
    backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#000',
    paddingVertical: 14, alignItems: 'center', ...NB_SHADOW,
  },
  approveBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  rejectBtn: {
    backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#000',
    paddingVertical: 13, alignItems: 'center',
  },
  rejectBtnText: { fontSize: 14, fontWeight: '900', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#fff', borderTopWidth: 2, borderLeftWidth: 2,
    borderRightWidth: 2, borderColor: '#000', padding: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#000', marginBottom: 14 },
  modalLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 6 },
  modalInput: {
    borderWidth: 2, borderColor: '#000', padding: 12, fontSize: 14,
    color: '#000', height: 80, textAlignVertical: 'top', marginBottom: 16,
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: {
    flex: 1, paddingVertical: 13, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', backgroundColor: '#fff',
  },
  modalCancelText: { fontWeight: '700', color: '#000', fontSize: 14 },
  modalConfirmBtn: {
    flex: 1, paddingVertical: 13, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', ...NB_SHADOW,
  },
  modalConfirmText: { fontWeight: '900', color: '#fff', fontSize: 14 },
});
