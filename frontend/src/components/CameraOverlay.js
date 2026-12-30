import React from 'react';
import { View, StyleSheet } from 'react-native';

const CORNER = 28;
const THICKNESS = 3;
const COLOR = '#FF751F';

export default function CameraOverlay() {
  return (
    <View style={styles.overlay} pointerEvents="none">
      <View style={[styles.corner, styles.tl]} />
      <View style={[styles.corner, styles.tr]} />
      <View style={[styles.corner, styles.bl]} />
      <View style={[styles.corner, styles.br]} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  corner: { position: 'absolute', width: CORNER, height: CORNER },
  tl: { top: 24, left: 24, borderTopWidth: THICKNESS, borderLeftWidth: THICKNESS, borderColor: COLOR },
  tr: { top: 24, right: 24, borderTopWidth: THICKNESS, borderRightWidth: THICKNESS, borderColor: COLOR },
  bl: { bottom: 24, left: 24, borderBottomWidth: THICKNESS, borderLeftWidth: THICKNESS, borderColor: COLOR },
  br: { bottom: 24, right: 24, borderBottomWidth: THICKNESS, borderRightWidth: THICKNESS, borderColor: COLOR },
});
