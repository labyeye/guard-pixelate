import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function Header({ title, subtitle, showBack = true, rightAction }) {
  const navigation = useNavigation();
  return (
    <View style={styles.header}>
      {showBack && (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
      )}
      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {rightAction && <View>{rightAction}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12,
  },
  backBtn: { paddingVertical: 4, paddingRight: 4 },
  backBtnText: { fontSize: 14, fontWeight: '700', color: '#024BAB' },
  titleWrap: { flex: 1 },
  title: { fontSize: 18, fontWeight: '900', color: '#000' },
  subtitle: { fontSize: 11, color: '#64748b', fontWeight: '500' },
});
