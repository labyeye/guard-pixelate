import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

export default function CustomInput({
  label, value, onChangeText, placeholder, secureTextEntry,
  keyboardType, autoCapitalize = 'none', error, style, inputStyle,
  multiline, numberOfLines,
}) {
  return (
    <View style={[styles.wrapper, style]}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputBorder, !!error && styles.inputBorderError]}>
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: '#000', marginBottom: 6 },
  inputBorder: { borderWidth: 2, borderColor: '#000', backgroundColor: '#fff' },
  inputBorderError: { borderColor: '#ef4444' },
  input: { paddingHorizontal: 12, paddingVertical: 12, fontSize: 14, color: '#000', fontWeight: '500' },
  inputMultiline: { minHeight: 80 },
  errorText: { fontSize: 12, color: '#ef4444', fontWeight: '600', marginTop: 4 },
});
