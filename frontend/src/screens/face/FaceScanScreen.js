import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  ActivityIndicator, Alert, Image, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { ArrowLeft, Camera as CameraIcon, Upload, ScanFace, RotateCcw, Search } from 'lucide-react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { verifyParentFace } from '../../services/faceService';
import { useResponsive } from '../../utils/responsive';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 4, height: 4 }, elevation: 4,
};

const CORNER_SIZE = 28;
const CORNER_THICKNESS = 3;
const CORNER_SIZE_TABLET = 44;

export default function FaceScanScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const [capturedImage, setCapturedImage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [mode, setMode] = useState('camera'); // 'camera' | 'upload'
  const cameraRef = useRef(null);
  const device = useCameraDevice('front');
  const { hasPermission, requestPermission } = useCameraPermission();

  useEffect(() => {
    if (!hasPermission) {
      requestPermission().then((granted) => {
        if (!granted) {
          Alert.alert(
            'Camera Permission Required',
            'NestGuard needs camera access to verify parents. Please allow it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
        }
      });
    }
  }, []);

  const capturePhoto = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) { Alert.alert('Permission Required', 'Camera permission is needed. Please enable it in Settings.'); return; }
    }
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePhoto({ qualityPrioritization: 'balanced' });
      setCapturedImage(`file://${photo.path}`);
    } catch (e) {
      Alert.alert('Error', 'Failed to capture photo.');
    }
  };

  const uploadPhoto = () => {
    const opts = { mediaType: 'photo', quality: 0.85, includeBase64: false };
    launchImageLibrary(opts, (res) => {
      if (!res.didCancel && res.assets?.[0]) setCapturedImage(res.assets[0].uri);
    });
  };

  const uploadFromCamera = () => {
    const opts = { mediaType: 'photo', quality: 0.85, includeBase64: false };
    launchCamera(opts, (res) => {
      if (!res.didCancel && res.assets?.[0]) setCapturedImage(res.assets[0].uri);
    });
  };

  // Auto-verify when a photo is captured in live camera mode (DigiYatra-style)
  useEffect(() => {
    if (capturedImage && mode === 'camera') {
      handleScan();
    }
  }, [capturedImage]);

  const handleScan = async () => {
    if (!capturedImage) { Alert.alert('Required', 'Please capture or select a photo first.'); return; }
    setScanning(true);
    try {
      const result = await verifyParentFace(capturedImage);
      if (result.data?.matched) {
        navigation.navigate('Verification', {
          parent: result.data.parent,
          confidence: result.data.confidence,
          students: result.data.students || [],
          capturedImage,
        });
      } else {
        navigation.navigate('Failure', {
          reason: 'No matching parent found for this face.',
          confidence: result.data?.confidence || 0,
          capturedImage,
        });
      }
    } catch (err) {
      navigation.navigate('Failure', {
        reason: err.message || 'Face recognition service error.',
        confidence: 0,
        capturedImage,
      });
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <ArrowLeft size={20} color="#000" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Face Scan</Text>
        <TouchableOpacity style={styles.manualBtn} onPress={() => navigation.navigate('ManualSearch')}>
          <Search size={14} color="#000" strokeWidth={2.5} />
          <Text style={styles.manualBtnText}>Manual</Text>
        </TouchableOpacity>
      </View>

      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'camera' && styles.modeBtnActive]}
          onPress={() => { setMode('camera'); setCapturedImage(null); }}>
          <CameraIcon size={15} color={mode === 'camera' ? '#fff' : '#000'} strokeWidth={2.5} />
          <Text style={[styles.modeBtnText, mode === 'camera' && styles.modeBtnTextActive]}>Live Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'upload' && styles.modeBtnActive]}
          onPress={() => { setMode('upload'); setCapturedImage(null); }}>
          <Upload size={15} color={mode === 'upload' ? '#fff' : '#000'} strokeWidth={2.5} />
          <Text style={[styles.modeBtnText, mode === 'upload' && styles.modeBtnTextActive]}>Upload Photo</Text>
        </TouchableOpacity>
      </View>

      {/* Camera / Preview Area */}
      <View style={[styles.cameraArea, isTablet && styles.cameraAreaTablet]}>
        {capturedImage ? (
          <Image source={{ uri: capturedImage }} style={styles.capturedImg} resizeMode="cover" />
        ) : mode === 'camera' && device && hasPermission ? (
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={!capturedImage}
            photo={true}
          />
        ) : (
          <View style={styles.uploadPlaceholder}>
            {mode === 'upload' ? (
              <>
                <Upload size={48} color="#475569" strokeWidth={1.5} />
                <Text style={styles.placeholderTitle}>Select a photo to verify</Text>
                <Text style={styles.placeholderSub}>Tap the buttons below to pick from gallery or camera</Text>
              </>
            ) : (
              <>
                <CameraIcon size={48} color="#475569" strokeWidth={1.5} />
                <Text style={styles.placeholderTitle}>No camera available</Text>
                <Text style={styles.placeholderSub}>Ensure camera permissions are granted</Text>
              </>
            )}
          </View>
        )}

        {/* Corner overlay */}
        <View style={[styles.corner, styles.cornerTL, isTablet && styles.cornerTablet]} />
        <View style={[styles.corner, styles.cornerTR, isTablet && styles.cornerTablet]} />
        <View style={[styles.corner, styles.cornerBL, isTablet && styles.cornerTablet]} />
        <View style={[styles.corner, styles.cornerBR, isTablet && styles.cornerTablet]} />
      </View>

      {/* Instructions */}
      {!capturedImage && (
        <View style={[styles.instructionBox, isTablet && styles.tabletCentered]}>
          <Text style={styles.instructionTitle}>
            {mode === 'camera' ? 'CAPTURE INSTRUCTIONS' : 'UPLOAD INSTRUCTIONS'}
          </Text>
          {mode === 'camera' ? (
            <>
              <Instruction text="Position parent's face in the frame" />
              <Instruction text="Ensure good lighting — avoid shadows" />
              <Instruction text="Parent should look directly at camera" />
            </>
          ) : (
            <>
              <Instruction text="Select a clear, front-facing photo" />
              <Instruction text="Photo should show only one face" />
              <Instruction text="Avoid blurry or dark images" />
            </>
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View style={[styles.actionsArea, { paddingBottom: insets.bottom + 12 }, isTablet && styles.tabletCentered]}>
        {!capturedImage ? (
          mode === 'camera' ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={capturePhoto} activeOpacity={0.85}>
              <CameraIcon size={20} color="#fff" strokeWidth={2.5} />
              <Text style={styles.primaryBtnText}>Capture Photo</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.uploadRow}>
              <TouchableOpacity style={[styles.uploadBtn, { flex: 1 }]} onPress={uploadFromCamera} activeOpacity={0.85}>
                <CameraIcon size={18} color="#fff" strokeWidth={2.5} />
                <Text style={styles.uploadBtnText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.uploadBtn, { flex: 1, backgroundColor: '#475569' }]} onPress={uploadPhoto} activeOpacity={0.85}>
                <Upload size={18} color="#fff" strokeWidth={2.5} />
                <Text style={styles.uploadBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )
        ) : mode === 'camera' ? (
          // Auto-scanning in camera mode — show status only
          <View style={[styles.scanBtn, { opacity: 0.85 }]}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.scanBtnText}>Verifying...</Text>
          </View>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.scanBtn, scanning && { opacity: 0.7 }]}
              onPress={handleScan}
              disabled={scanning}
              activeOpacity={0.85}>
              {scanning ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <ScanFace size={20} color="#fff" strokeWidth={2.5} />
              )}
              <Text style={styles.scanBtnText}>{scanning ? 'Verifying...' : 'Verify Face'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.retakeBtn} onPress={() => setCapturedImage(null)}>
              <RotateCcw size={16} color="#000" strokeWidth={2.5} />
              <Text style={styles.retakeBtnText}>Retake / Change</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

function Instruction({ text }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <View style={{ width: 5, height: 5, backgroundColor: '#FF751F', marginTop: 5 }} />
      <Text style={{ flex: 1, fontSize: 12, color: '#475569', fontWeight: '500' }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12,
  },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '900', color: '#000' },
  manualBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10, paddingVertical: 6,
  },
  manualBtnText: { fontSize: 12, fontWeight: '700', color: '#000' },
  modeToggle: {
    flexDirection: 'row', margin: 16, marginBottom: 0,
    borderWidth: 2, borderColor: '#000', overflow: 'hidden',
  },
  modeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, backgroundColor: '#fff',
  },
  modeBtnActive: { backgroundColor: '#024BAB' },
  modeBtnText: { fontSize: 13, fontWeight: '800', color: '#000' },
  modeBtnTextActive: { color: '#fff' },
  cameraArea: {
    flex: 1, margin: 16, borderWidth: 2, borderColor: '#000', backgroundColor: '#0f172a',
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  cameraAreaTablet: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  tabletCentered: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  capturedImg: { width: '100%', height: '100%' },
  uploadPlaceholder: { alignItems: 'center', gap: 10, paddingHorizontal: 32 },
  placeholderTitle: { fontSize: 16, fontWeight: '700', color: '#94a3b8', textAlign: 'center' },
  placeholderSub: { fontSize: 12, color: '#475569', textAlign: 'center', lineHeight: 18 },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE },
  cornerTablet: { width: CORNER_SIZE_TABLET, height: CORNER_SIZE_TABLET },
  cornerTL: { top: 10, left: 10, borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS, borderColor: '#FF751F' },
  cornerTR: { top: 10, right: 10, borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS, borderColor: '#FF751F' },
  cornerBL: { bottom: 10, left: 10, borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS, borderColor: '#FF751F' },
  cornerBR: { bottom: 10, right: 10, borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS, borderColor: '#FF751F' },
  instructionBox: {
    marginHorizontal: 16, borderWidth: 2, borderColor: '#000', padding: 14,
    backgroundColor: '#f8fafc', gap: 8,
  },
  instructionTitle: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 2 },
  actionsArea: { padding: 16, gap: 10 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000', paddingVertical: 15, ...NB_SHADOW,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  uploadRow: { flexDirection: 'row', gap: 10 },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#024BAB', borderWidth: 2, borderColor: '#000', paddingVertical: 14, ...NB_SHADOW,
  },
  uploadBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
  scanBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000', paddingVertical: 15, ...NB_SHADOW,
  },
  scanBtnText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  retakeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 2, borderColor: '#000', paddingVertical: 12, backgroundColor: '#fff',
  },
  retakeBtnText: { fontSize: 13, fontWeight: '700', color: '#000' },
});
