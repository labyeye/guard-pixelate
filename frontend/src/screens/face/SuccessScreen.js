import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useResponsive } from '../../utils/responsive';

export default function SuccessScreen() {
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const navigation = useNavigation();
  const route = useRoute();
  const { parent, confidence } = route.params || {};
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1, tension: 100, friction: 5, useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Success icon */}
      <View style={[styles.body, isTablet && styles.bodyTablet]}>
        <Animated.View style={[styles.iconWrap, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.iconBox}>
            <Text style={styles.iconText}>✓</Text>
          </View>
        </Animated.View>

        <Text style={styles.title}>PICKUP APPROVED</Text>
        <Text style={styles.subtitle}>Verification successful</Text>

        <View style={styles.divider} />

        <View style={styles.infoCard}>
          <Row label="Parent" value={parent?.name || '—'} />
          <Row label="Mobile" value={parent?.mobile || '—'} />
          <Row label="Match Score" value={`${confidence?.toFixed(1)}%`} valueColor="#22c55e" />
          <Row label="Time" value={now} />
          <Row label="Method" value="ArcFace Recognition" />
        </View>

        <View style={styles.successBanner}>
          <Text style={styles.successBannerText}>
            ✅ The parent has been verified and the student can be released for pickup.
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={[styles.actions, isTablet && styles.actionsTablet]}>
        <TouchableOpacity
          style={styles.scanAgainBtn}
          onPress={() => navigation.navigate('FaceScan')}>
          <Text style={styles.scanAgainText}>📷  Scan Next Parent</Text>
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

function Row({ label, value, valueColor }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, valueColor && { color: valueColor, fontWeight: '900' }]}>{value}</Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e2e8f0', paddingVertical: 10,
  },
  label: { width: 110, fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { flex: 1, fontSize: 13, color: '#000', fontWeight: '500' },
});

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  bodyTablet: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  actionsTablet: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  iconWrap: { marginBottom: 8 },
  iconBox: {
    width: 96, height: 96, backgroundColor: '#22c55e', borderWidth: 3, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center', ...NB_SHADOW,
  },
  iconText: { fontSize: 48, color: '#fff', fontWeight: '900' },
  title: { fontSize: 28, fontWeight: '900', color: '#000', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  divider: { width: '100%', height: 2, backgroundColor: '#000' },
  infoCard: {
    width: '100%', borderWidth: 2, borderColor: '#000', padding: 14,
    backgroundColor: '#f8fafc', ...NB_SHADOW,
  },
  successBanner: {
    width: '100%', borderWidth: 2, borderColor: '#22c55e',
    backgroundColor: 'rgba(34,197,94,0.08)', padding: 12,
  },
  successBannerText: { fontSize: 12, color: '#15803d', fontWeight: '600', textAlign: 'center' },
  actions: { gap: 10 },
  scanAgainBtn: {
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000',
    paddingVertical: 15, alignItems: 'center', ...NB_SHADOW,
  },
  scanAgainText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  homeBtn: {
    borderWidth: 2, borderColor: '#000', paddingVertical: 13, alignItems: 'center', backgroundColor: '#fff',
  },
  homeBtnText: { fontSize: 14, fontWeight: '700', color: '#000' },
});
