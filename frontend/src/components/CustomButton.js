import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';

const VARIANTS = {
  primary: { bg: '#024BAB', text: '#fff' },
  orange: { bg: '#FF751F', text: '#fff' },
  success: { bg: '#22c55e', text: '#fff' },
  danger: { bg: '#ef4444', text: '#fff' },
  outline: { bg: '#fff', text: '#000' },
};

export default function CustomButton({
  title, onPress, variant = 'primary', loading = false,
  disabled = false, style, textStyle,
}) {
  const v = VARIANTS[variant] || VARIANTS.primary;

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: v.bg },
        (disabled || loading) && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}>
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <Text style={[styles.btnText, { color: v.text }, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderWidth: 2, borderColor: '#000', paddingVertical: 13, paddingHorizontal: 20,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 4, height: 4 }, elevation: 4,
  },
  disabled: { opacity: 0.6 },
  btnText: { fontSize: 14, fontWeight: '900', letterSpacing: 0.3 },
});
