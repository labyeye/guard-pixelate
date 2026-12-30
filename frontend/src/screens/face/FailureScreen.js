import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useResponsive } from '../../utils/responsive';

export default function FailureScreen() {
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const navigation = useNavigation();
  const route = useRoute();
  const { reason, confidence } = route.params || {};

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={[styles.body, isTablet && styles.bodyTablet]}>
        <View style={styles.iconBox}>
          <Text style={styles.iconText}>✕</Text>
        </View>

        <Text style={styles.title}>VERIFICATION FAILED</Text>
        <Text style={styles.subtitle}>Could not identify parent</Text>

        <View style={styles.divider} />

        <View style={styles.reasonBox}>
          <Text style={styles.reasonLabel}>REASON</Text>
          <Text style={styles.reasonText}>{reason || 'Unknown error'}</Text>
        </View>

        {confidence !== undefined && (
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>CONFIDENCE SCORE</Text>
            <Text style={styles.scoreValue}>{confidence?.toFixed(1)}%</Text>
            <Text style={styles.scoreThreshold}>Minimum required: 68%</Text>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>WHAT TO DO NEXT</Text>
          <Text style={styles.infoItem}>▶ Try scanning again with better lighting</Text>
          <Text style={styles.infoItem}>▶ Use manual search to find the parent</Text>
          <Text style={styles.infoItem}>▶ Ask parent for ID verification</Text>
          <Text style={styles.infoItem}>▶ Contact school admin if needed</Text>
        </View>
      </View>

      <View style={[styles.actions, isTablet && styles.actionsTablet]}>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => navigation.navigate('FaceScan')}>
          <Text style={styles.retryBtnText}>📷  Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.manualBtn}
          onPress={() => navigation.navigate('ManualSearch')}>
          <Text style={styles.manualBtnText}>🔍  Manual Search</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('Dashboard')}>
          <Text style={styles.homeBtnText}>← Back to Dashboard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  bodyTablet: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  actionsTablet: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  iconBox: {
    width: 96, height: 96, backgroundColor: '#ef4444', borderWidth: 3, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center', ...NB_SHADOW,
  },
  iconText: { fontSize: 48, color: '#fff', fontWeight: '900' },
  title: { fontSize: 26, fontWeight: '900', color: '#000', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  divider: { width: '100%', height: 2, backgroundColor: '#000' },
  reasonBox: {
    width: '100%', borderWidth: 2, borderColor: '#ef4444',
    borderLeftWidth: 4, padding: 14, backgroundColor: 'rgba(239,68,68,0.06)',
  },
  reasonLabel: { fontSize: 10, fontWeight: '900', color: '#ef4444', letterSpacing: 1, marginBottom: 6 },
  reasonText: { fontSize: 13, color: '#000', fontWeight: '600' },
  scoreBox: {
    width: '100%', borderWidth: 2, borderColor: '#000', padding: 14,
    backgroundColor: '#f8fafc', alignItems: 'center', ...NB_SHADOW,
  },
  scoreLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 4 },
  scoreValue: { fontSize: 40, fontWeight: '900', color: '#ef4444' },
  scoreThreshold: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  infoBox: {
    width: '100%', borderWidth: 2, borderColor: '#000', padding: 14, backgroundColor: '#fff', gap: 6,
  },
  infoTitle: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 4 },
  infoItem: { fontSize: 12, color: '#475569', fontWeight: '600' },
  actions: { gap: 10 },
  retryBtn: {
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    paddingVertical: 15, alignItems: 'center', ...NB_SHADOW,
  },
  retryBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  manualBtn: {
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    paddingVertical: 13, alignItems: 'center',
  },
  manualBtnText: { fontSize: 14, fontWeight: '900', color: '#fff' },
  homeBtn: {
    borderWidth: 2, borderColor: '#000', paddingVertical: 13, alignItems: 'center', backgroundColor: '#fff',
  },
  homeBtnText: { fontSize: 14, fontWeight: '700', color: '#000' },
});
