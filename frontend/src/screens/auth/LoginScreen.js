import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView, StatusBar, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { loginThunk, clearError } from '../../redux/authSlice';
import { useResponsive } from '../../utils/responsive';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Required', 'Please enter email and password.');
      return;
    }
    dispatch(clearError());
    dispatch(loginThunk({ email: email.trim().toLowerCase(), password }));
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
          isTablet && styles.containerTablet,
        ]}
        keyboardShouldPersistTaps="handled">
        <View style={isTablet && styles.tabletCard}>

        {/* Brand strip */}
        <View style={styles.brandStrip}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>NG</Text>
          </View>
          <View>
            <Text style={styles.brandName}>NestGuard</Text>
            <Text style={styles.brandSub}>School pickup verification</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Role badges */}
        <View style={styles.roleRow}>
          {['Security Guard', 'School Admin', 'Super Admin'].map((r) => (
            <View key={r} style={styles.rolePill}>
              <Text style={styles.rolePillText}>{r}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subheading}>Sign in to your school workspace</Text>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠ {error}</Text>
          </View>
        )}

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputBorder}>
            <TextInput
              style={styles.input}
              placeholder="guard@school.edu"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={(v) => { setEmail(v); dispatch(clearError()); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputBorder}>
            <TextInput
              style={[styles.input, styles.inputFlex]}
              placeholder="Your password"
              placeholderTextColor="#94a3b8"
              value={password}
              onChangeText={(v) => { setPassword(v); dispatch(clearError()); }}
              secureTextEntry={!showPw}
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPw((v) => !v)}>
              <Text style={styles.eyeText}>{showPw ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}>
          {loading ? (
            <View style={styles.submitInner}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitText}>Signing in...</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>Sign In →</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>🏫 Multi-school SaaS platform</Text>
          <Text style={styles.infoText}>🔒 Face recognition powered by ArcFace</Text>
          <Text style={styles.infoText}>⚡ Real-time pickup verification</Text>
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  container: { flexGrow: 1, paddingHorizontal: 24, backgroundColor: '#fff' },
  containerTablet: { alignItems: 'center' },
  tabletCard: { width: '100%', maxWidth: 460 },
  brandStrip: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  logoBox: {
    width: 56, height: 56, backgroundColor: '#024BAB',
    borderWidth: 2, borderColor: '#000', alignItems: 'center', justifyContent: 'center',
  },
  logoText: { fontSize: 20, fontWeight: '900', color: '#fff' },
  brandName: { fontSize: 22, fontWeight: '900', color: '#000' },
  brandSub: { fontSize: 12, color: '#64748b', fontWeight: '500', marginTop: 1 },
  divider: { height: 2, backgroundColor: '#000', marginBottom: 16 },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 24 },
  rolePill: {
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#eff6ff',
  },
  rolePillText: { fontSize: 10, fontWeight: '700', color: '#024BAB' },
  heading: { fontSize: 28, fontWeight: '900', color: '#000', marginBottom: 4 },
  subheading: { fontSize: 14, color: '#64748b', marginBottom: 24, fontWeight: '500' },
  errorBox: {
    borderWidth: 2, borderColor: '#EF4444', backgroundColor: 'rgba(239,68,68,0.08)',
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 16,
  },
  errorText: { fontSize: 13, color: '#EF4444', fontWeight: '600' },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#000', marginBottom: 6 },
  inputBorder: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 2, borderColor: '#000', backgroundColor: '#fff',
  },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 12, fontSize: 14, color: '#000', fontWeight: '500' },
  inputFlex: { flex: 1 },
  eyeBtn: { borderLeftWidth: 2, borderLeftColor: '#000', paddingHorizontal: 12, paddingVertical: 12 },
  eyeText: { fontSize: 16 },
  submitBtn: {
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    paddingVertical: 14, alignItems: 'center', marginTop: 8, marginBottom: 28, ...NB_SHADOW,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { fontSize: 15, fontWeight: '900', color: '#fff', letterSpacing: 0.3 },
  infoBox: {
    borderWidth: 2, borderColor: '#000', padding: 14, backgroundColor: '#f8fafc', gap: 6,
  },
  infoText: { fontSize: 12, fontWeight: '600', color: '#475569' },
});
