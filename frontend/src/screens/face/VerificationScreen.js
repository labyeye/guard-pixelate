import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  ScrollView, Image, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { createPickupRequest } from '../../services/pickupService';
import { API_BASE } from '../../services/api';
import { useResponsive } from '../../utils/responsive';

const SERVER_BASE = API_BASE.replace('/api', '');

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

export default function VerificationScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const route = useRoute();
  const { parent, confidence, capturedImage, students } = route.params || {};
  const [approving, setApproving] = useState(false);
  const [studentId, setStudentId] = useState(
    students?.length === 1 ? students[0]._id : (route.params?.studentId || null)
  );

  const confidenceColor =
    confidence >= 90 ? '#22c55e' : confidence >= 75 ? '#FFDE00' : '#ef4444';
  const confidenceLabel =
    confidence >= 90 ? 'HIGH CONFIDENCE' : confidence >= 75 ? 'MEDIUM CONFIDENCE' : 'LOW CONFIDENCE';

  const handleApprove = async () => {
    if (!studentId) {
      Alert.alert('Select Student', 'Please select the student being picked up.');
      return;
    }
    setApproving(true);
    try {
      const pickup = await createPickupRequest(
        studentId, parent?._id, capturedImage, 'face', confidence
      );
      navigation.navigate('Success', { pickup: pickup.data, parent, confidence });
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to create pickup request');
    } finally {
      setApproving(false);
    }
  };

  const handleReject = () => {
    navigation.navigate('Failure', {
      reason: 'Pickup rejected by security guard.',
      confidence,
      capturedImage,
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verification</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
          isTablet && styles.scrollTablet,
        ]}
        showsVerticalScrollIndicator={false}>
      <View style={[styles.contentInner, isTablet && styles.tabletContent]}>

        {/* Match Result Banner */}
        <View style={[styles.matchBanner, { borderColor: '#22c55e' }]}>
          <Text style={styles.matchBannerEmoji}>✅</Text>
          <View>
            <Text style={styles.matchBannerTitle}>FACE MATCHED</Text>
            <Text style={styles.matchBannerSub}>Parent identity verified</Text>
          </View>
        </View>

        {/* Confidence Score */}
        <View style={styles.confidenceBox}>
          <Text style={styles.confidenceLabel}>MATCH CONFIDENCE</Text>
          <View style={styles.confidenceBar}>
            <View style={[styles.confidenceFill, { width: `${confidence}%`, backgroundColor: confidenceColor }]} />
          </View>
          <View style={styles.confidenceRow}>
            <View style={[styles.confBadge, { backgroundColor: confidenceColor }]}>
              <Text style={[styles.confBadgeText, { color: confidence >= 75 && confidence < 90 ? '#000' : '#fff' }]}>
                {confidence?.toFixed(1)}%
              </Text>
            </View>
            <Text style={[styles.confLabel, { color: confidenceColor === '#FFDE00' ? '#000' : confidenceColor }]}>
              {confidenceLabel}
            </Text>
          </View>
        </View>

        {/* Parent Info */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>IDENTIFIED PARENT</Text>
          <View style={styles.parentRow}>
            <View style={styles.parentAvatar}>
              <Text style={styles.parentAvatarText}>{(parent?.name || 'P')[0].toUpperCase()}</Text>
            </View>
            <View style={styles.parentInfo}>
              <Text style={styles.parentName}>{parent?.name || '—'}</Text>
              <Text style={styles.parentMobile}>📞 {parent?.mobile || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Linked Students */}
        {students?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>LINKED STUDENTS</Text>
            {students.map((s) => (
              <TouchableOpacity
                key={s._id}
                style={[styles.studentRow, studentId === s._id && styles.studentRowSelected]}
                onPress={() => setStudentId(s._id)}
                activeOpacity={0.8}>
                {s.photo ? (
                  <Image source={{ uri: `${SERVER_BASE}/${s.photo}` }} style={styles.studentPhoto} />
                ) : (
                  <View style={[styles.studentPhoto, styles.studentPhotoPlaceholder]}>
                    <Text style={styles.studentPhotoPlaceholderText}>
                      {(s.name || 'S')[0].toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{s.name}</Text>
                  {s.admissionNumber ? (
                    <Text style={styles.studentSub}>Adm: {s.admissionNumber}</Text>
                  ) : null}
                  {s.class ? (
                    <Text style={styles.studentSub}>Class: {s.class}</Text>
                  ) : null}
                </View>
                <View style={[styles.selectCircle, studentId === s._id && styles.selectCircleActive]}>
                  {studentId === s._id && <View style={styles.selectCircleDot} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Captured vs Registered */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>FACE COMPARISON</Text>
          <View style={styles.faceRow}>
            <View style={styles.faceCard}>
              <Text style={styles.faceCardLabel}>CAPTURED</Text>
              {capturedImage ? (
                <Image source={{ uri: capturedImage }} style={styles.faceImg} />
              ) : (
                <View style={[styles.faceImg, styles.facePlaceholder]}>
                  <Text style={styles.facePlaceholderText}>📷</Text>
                </View>
              )}
            </View>
            <View style={styles.vsBox}>
              <Text style={styles.vsText}>VS</Text>
              <Text style={styles.checkText}>✓</Text>
            </View>
            <View style={styles.faceCard}>
              <Text style={styles.faceCardLabel}>REGISTERED</Text>
              {parent?.photo ? (
                <Image source={{ uri: `${SERVER_BASE}/${parent.photo}` }} style={styles.faceImg} />
              ) : (
                <View style={[styles.faceImg, styles.facePlaceholder]}>
                  <Text style={styles.facePlaceholderText}>👤</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Warning for low confidence */}
        {confidence < 75 && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              ⚠ Low confidence score. Consider manual verification before approving.
            </Text>
          </View>
        )}

        {/* Action buttons */}
        <TouchableOpacity
          style={[styles.approveBtn, approving && styles.btnDisabled]}
          onPress={handleApprove}
          disabled={approving}
          activeOpacity={0.85}>
          {approving ? (
            <View style={styles.btnInner}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.approveBtnText}>Approving...</Text>
            </View>
          ) : (
            <Text style={styles.approveBtnText}>✅  Approve Pickup</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.rejectBtn} onPress={handleReject} disabled={approving}>
          <Text style={styles.rejectBtnText}>✕  Reject Pickup</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.manualBtn}
          onPress={() => navigation.navigate('ManualSearch')}
          disabled={approving}>
          <Text style={styles.manualBtnText}>🔍 Manual Search Instead</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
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
  scroll: { padding: 16 },
  scrollTablet: { alignItems: 'center' },
  contentInner: { gap: 12 },
  tabletContent: { width: '100%', maxWidth: 560 },
  matchBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 3, padding: 16, backgroundColor: 'rgba(34,197,94,0.08)', ...NB_SHADOW,
  },
  matchBannerEmoji: { fontSize: 32 },
  matchBannerTitle: { fontSize: 18, fontWeight: '900', color: '#22c55e' },
  matchBannerSub: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  confidenceBox: {
    borderWidth: 2, borderColor: '#000', padding: 14, backgroundColor: '#fff', ...NB_SHADOW,
  },
  confidenceLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 10 },
  confidenceBar: {
    height: 8, backgroundColor: '#e2e8f0', borderWidth: 1, borderColor: '#000', marginBottom: 10,
  },
  confidenceFill: { height: '100%' },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  confBadge: { paddingHorizontal: 10, paddingVertical: 4, borderWidth: 2, borderColor: '#000' },
  confBadgeText: { fontSize: 14, fontWeight: '900' },
  confLabel: { fontSize: 12, fontWeight: '700' },
  section: { borderWidth: 2, borderColor: '#000', padding: 14, ...NB_SHADOW },
  sectionLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 12 },
  parentRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  parentAvatar: {
    width: 48, height: 48, backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  parentAvatarText: { fontSize: 20, fontWeight: '900', color: '#fff' },
  parentInfo: { flex: 1 },
  parentName: { fontSize: 17, fontWeight: '900', color: '#000' },
  parentMobile: { fontSize: 13, color: '#64748b', fontWeight: '500', marginTop: 2 },
  faceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  faceCard: { flex: 1, alignItems: 'center', gap: 6 },
  faceCardLabel: { fontSize: 9, fontWeight: '900', color: '#64748b', letterSpacing: 1 },
  faceImg: { width: '100%', aspectRatio: 1, borderWidth: 2, borderColor: '#000' },
  facePlaceholder: { backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  facePlaceholderText: { fontSize: 32 },
  vsBox: { alignItems: 'center', gap: 4 },
  vsText: { fontSize: 11, fontWeight: '900', color: '#64748b' },
  checkText: { fontSize: 20, color: '#22c55e', fontWeight: '900' },
  warningBox: {
    borderWidth: 2, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.08)', padding: 12,
  },
  warningText: { fontSize: 12, color: '#92400e', fontWeight: '600' },
  approveBtn: {
    backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#000',
    paddingVertical: 16, alignItems: 'center', ...NB_SHADOW,
  },
  btnDisabled: { opacity: 0.6 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  approveBtnText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  rejectBtn: {
    backgroundColor: '#ef4444', borderWidth: 2, borderColor: '#000',
    paddingVertical: 14, alignItems: 'center',
  },
  rejectBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  manualBtn: {
    borderWidth: 2, borderColor: '#000', paddingVertical: 12, alignItems: 'center', backgroundColor: '#fff',
  },
  manualBtnText: { fontSize: 13, fontWeight: '700', color: '#024BAB' },
  studentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 2, borderColor: '#000', padding: 10, marginBottom: 8,
    backgroundColor: '#fff',
  },
  studentRowSelected: { backgroundColor: 'rgba(2,75,171,0.08)', borderColor: '#024BAB' },
  studentPhoto: { width: 52, height: 52, borderWidth: 2, borderColor: '#000' },
  studentPhotoPlaceholder: { backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
  studentPhotoPlaceholderText: { fontSize: 22, fontWeight: '900', color: '#475569' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 15, fontWeight: '900', color: '#000' },
  studentSub: { fontSize: 12, color: '#64748b', fontWeight: '500', marginTop: 1 },
  selectCircle: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  selectCircleActive: { borderColor: '#024BAB', backgroundColor: '#024BAB' },
  selectCircleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
});
