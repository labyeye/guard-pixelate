import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, Alert, ActivityIndicator, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ArrowLeft, Camera, Upload, User, GraduationCap,
  CheckCircle, ScanFace, Plus, Trash2,
} from 'lucide-react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { studentsAPI, parentsAPI, guardiansAPI } from '../../services/api';
import { registerParentFace } from '../../services/faceService';
import { useResponsive } from '../../utils/responsive';

const NB_SHADOW = {
  shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
  shadowOffset: { width: 3, height: 3 }, elevation: 3,
};

const RELATIONSHIPS = ['father', 'mother', 'guardian', 'sibling', 'other'];

const emptyGuardian = () => ({
  id: Date.now() + Math.random(),
  photo: null,
  name: '',
  mobile: '',
  email: '',
  relationship: 'father',
});

function PhotoPicker({ photo, onPick }) {
  const pick = (mode) => {
    const opts = { mediaType: 'photo', quality: 0.85 };
    const fn = mode === 'camera' ? launchCamera : launchImageLibrary;
    fn(opts, (res) => {
      if (!res.didCancel && res.assets?.[0]) onPick(res.assets[0]);
    });
  };

  return (
    <View style={pp.container}>
      <TouchableOpacity style={pp.preview} onPress={() => pick('gallery')} activeOpacity={0.85}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={pp.img} />
        ) : (
          <View style={pp.empty}>
            <User size={28} color="#94a3b8" strokeWidth={1.5} />
            <Text style={pp.emptyText}>Add photo</Text>
          </View>
        )}
      </TouchableOpacity>
      <View style={pp.btns}>
        <TouchableOpacity style={pp.btn} onPress={() => pick('camera')}>
          <Camera size={15} color="#000" strokeWidth={2.5} />
          <Text style={pp.btnText}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[pp.btn, { backgroundColor: '#f8fafc' }]} onPress={() => pick('gallery')}>
          <Upload size={15} color="#000" strokeWidth={2.5} />
          <Text style={pp.btnText}>Gallery</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const pp = StyleSheet.create({
  container: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  preview: {
    width: 80, height: 80, borderWidth: 2, borderColor: '#000',
    overflow: 'hidden', backgroundColor: '#f1f5f9',
  },
  img: { width: '100%', height: '100%' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  emptyText: { fontSize: 9, color: '#94a3b8', fontWeight: '600', textAlign: 'center' },
  btns: { flex: 1, gap: 8, justifyContent: 'center' },
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10, paddingVertical: 8,
    backgroundColor: '#fff', ...NB_SHADOW,
  },
  btnText: { fontSize: 12, fontWeight: '700', color: '#000' },
});

function Field({ label, value, onChangeText, placeholder, keyboardType, required }) {
  return (
    <View style={fld.wrap}>
      <Text style={fld.label}>
        {label}{required && <Text style={{ color: '#ef4444' }}> *</Text>}
      </Text>
      <TextInput
        style={fld.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        keyboardType={keyboardType || 'default'}
        autoCapitalize={keyboardType === 'email-address' || keyboardType === 'phone-pad' ? 'none' : 'words'}
      />
    </View>
  );
}

const fld = StyleSheet.create({
  wrap: { gap: 5 },
  label: { fontSize: 10, fontWeight: '800', color: '#000', letterSpacing: 0.5 },
  input: {
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: '#000', fontWeight: '500', backgroundColor: '#fff',
  },
});

function GuardianCard({ guardian, index, total, onChange, onRemove }) {
  const update = (key, val) => onChange({ ...guardian, [key]: val });

  return (
    <View style={gc.card}>
      {/* Card header */}
      <View style={gc.cardHeader}>
        <View style={gc.indexBadge}>
          <Text style={gc.indexText}>{index + 1}</Text>
        </View>
        <Text style={gc.cardTitle}>GUARDIAN {index + 1}</Text>
        {total > 1 && (
          <TouchableOpacity style={gc.removeBtn} onPress={onRemove}>
            <Trash2 size={14} color="#ef4444" strokeWidth={2.5} />
          </TouchableOpacity>
        )}
      </View>

      {/* Face photo */}
      <View style={gc.photoSection}>
        <View style={gc.photoLabel}>
          <ScanFace size={13} color="#FF751F" strokeWidth={2.5} />
          <Text style={gc.photoLabelText}>FACE PHOTO (for recognition)</Text>
        </View>
        <PhotoPicker photo={guardian.photo} onPick={(p) => update('photo', p)} />
        {guardian.photo && (
          <View style={gc.faceTip}>
            <CheckCircle size={12} color="#16a34a" strokeWidth={2.5} />
            <Text style={gc.faceTipText}>Face will be auto-registered</Text>
          </View>
        )}
      </View>

      {/* Fields */}
      <Field
        label="Full Name" value={guardian.name}
        onChangeText={(v) => update('name', v)}
        placeholder="e.g. Rahul Sharma" required
      />
      <Field
        label="Mobile Number" value={guardian.mobile}
        onChangeText={(v) => update('mobile', v)}
        placeholder="e.g. 9876543210" keyboardType="phone-pad" required
      />
      <Field
        label="Email (optional)" value={guardian.email}
        onChangeText={(v) => update('email', v)}
        placeholder="e.g. rahul@example.com" keyboardType="email-address"
      />

      {/* Relationship */}
      <View style={fld.wrap}>
        <Text style={fld.label}>RELATIONSHIP</Text>
        <View style={gc.relRow}>
          {RELATIONSHIPS.map((r) => (
            <TouchableOpacity
              key={r}
              style={[gc.chip, guardian.relationship === r && gc.chipActive]}
              onPress={() => update('relationship', r)}>
              <Text style={[gc.chipText, guardian.relationship === r && gc.chipTextActive]}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const gc = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderWidth: 2, borderColor: '#000',
    padding: 14, gap: 12, ...NB_SHADOW,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: '#f1f5f9',
  },
  indexBadge: {
    width: 24, height: 24, backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    alignItems: 'center', justifyContent: 'center',
  },
  indexText: { fontSize: 11, fontWeight: '900', color: '#fff' },
  cardTitle: { flex: 1, fontSize: 12, fontWeight: '900', color: '#000', letterSpacing: 1 },
  removeBtn: { padding: 4 },
  photoSection: { gap: 8 },
  photoLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  photoLabelText: { fontSize: 10, fontWeight: '800', color: '#FF751F', letterSpacing: 0.5 },
  faceTip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#86efac', padding: 7,
  },
  faceTipText: { fontSize: 11, color: '#166534', fontWeight: '600' },
  relRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  chip: {
    borderWidth: 2, borderColor: '#000', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: '#024BAB' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#000' },
  chipTextActive: { color: '#fff' },
});

export default function AddStudentScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { isTablet } = useResponsive();
  const route = useRoute();
  const [submitting, setSubmitting] = useState(false);

  const [studentPhoto, setStudentPhoto] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [admissionNo, setAdmissionNo] = useState('');
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('');
  const [rollNumber, setRollNumber] = useState('');

  const [guardians, setGuardians] = useState([emptyGuardian()]);

  const updateGuardian = (index, updated) => {
    setGuardians((prev) => prev.map((g, i) => (i === index ? updated : g)));
  };

  const addGuardian = () => {
    setGuardians((prev) => [...prev, emptyGuardian()]);
  };

  const removeGuardian = (index) => {
    setGuardians((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!studentName.trim()) { Alert.alert('Required', 'Student name is required'); return; }
    if (!admissionNo.trim()) { Alert.alert('Required', 'Admission number is required'); return; }
    if (!className.trim()) { Alert.alert('Required', 'Class is required'); return; }

    const validGuardians = guardians.filter(g => g.name.trim() && g.mobile.trim());
    if (validGuardians.length === 0) {
      Alert.alert('Required', 'At least one guardian with name and mobile is required');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create student
      const studentForm = new FormData();
      studentForm.append('name', studentName.trim());
      studentForm.append('admissionNumber', admissionNo.trim());
      studentForm.append('className', className.trim());
      if (section.trim()) studentForm.append('section', section.trim());
      if (rollNumber.trim()) studentForm.append('rollNumber', rollNumber.trim());
      if (studentPhoto) {
        studentForm.append('photo', {
          uri: studentPhoto.uri,
          type: studentPhoto.type || 'image/jpeg',
          name: studentPhoto.fileName || 'student.jpg',
        });
      }
      const studentRes = await studentsAPI.create(studentForm);
      const studentId = studentRes.data._id;

      // 2. Create each guardian → register face → link to student
      for (const g of validGuardians) {
        const parentForm = new FormData();
        parentForm.append('name', g.name.trim());
        parentForm.append('mobile', g.mobile.trim());
        if (g.email.trim()) parentForm.append('email', g.email.trim());
        if (g.photo) {
          parentForm.append('photo', {
            uri: g.photo.uri,
            type: g.photo.type || 'image/jpeg',
            name: g.photo.fileName || 'parent.jpg',
          });
        }
        const parentRes = await parentsAPI.create(parentForm);
        const parentId = parentRes.data._id;

        if (g.photo) {
          try { await registerParentFace(parentId, g.photo.uri); } catch (_) {}
        }

        await guardiansAPI.create({ parentId, studentId, relationship: g.relationship });
      }

      Alert.alert(
        'Saved',
        `${studentName} added with ${validGuardians.length} guardian${validGuardians.length > 1 ? 's' : ''}.`,
        [{ text: 'Done', onPress: () => { route.params?.onSuccess?.(); navigation.goBack(); } }]
      );
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to save. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#000" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Student</Text>
        <View style={styles.guardianCount}>
          <Text style={styles.guardianCountText}>{guardians.length} Guardian{guardians.length > 1 ? 's' : ''}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
          isTablet && styles.scrollTablet,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
      <View style={[styles.contentInner, isTablet && styles.tabletContent]}>

        {/* Student Card */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: '#024BAB' }]}>
              <GraduationCap size={15} color="#fff" strokeWidth={2.5} />
            </View>
            <Text style={styles.sectionTitle}>STUDENT DETAILS</Text>
          </View>

          <PhotoPicker photo={studentPhoto} onPick={setStudentPhoto} />

          <Field label="Full Name" value={studentName} onChangeText={setStudentName} placeholder="e.g. Aryan Sharma" required />
          <Field label="Admission Number" value={admissionNo} onChangeText={setAdmissionNo} placeholder="e.g. SCH2024001" required />
          <View style={styles.row}>
            <View style={{ flex: 2 }}>
              <Field label="Class" value={className} onChangeText={setClassName} placeholder="Class 5" required />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Section" value={section} onChangeText={setSection} placeholder="A" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Roll No" value={rollNumber} onChangeText={setRollNumber} placeholder="12" keyboardType="numeric" />
            </View>
          </View>
        </View>

        {/* Guardians label row */}
        <View style={styles.guardiansHeader}>
          <Text style={styles.guardiansTitle}>GUARDIANS / PARENTS</Text>
          <TouchableOpacity style={styles.addGuardianBtn} onPress={addGuardian}>
            <Plus size={15} color="#fff" strokeWidth={2.5} />
            <Text style={styles.addGuardianText}>Add Guardian</Text>
          </TouchableOpacity>
        </View>

        {/* Guardian Cards */}
        {guardians.map((g, i) => (
          <GuardianCard
            key={g.id}
            guardian={g}
            index={i}
            total={guardians.length}
            onChange={(updated) => updateGuardian(i, updated)}
            onRemove={() => removeGuardian(i)}
          />
        ))}

        {/* Add another */}
        <TouchableOpacity style={styles.addMoreBtn} onPress={addGuardian}>
          <Plus size={16} color="#024BAB" strokeWidth={2.5} />
          <Text style={styles.addMoreText}>Add Another Guardian</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.7 }, isTablet && styles.tabletContent]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.85}>
          {submitting
            ? <ActivityIndicator size="small" color="#fff" />
            : <CheckCircle size={20} color="#fff" strokeWidth={2.5} />}
          <Text style={styles.submitBtnText}>
            {submitting ? 'Saving...' : `Save Student + ${guardians.length} Guardian${guardians.length > 1 ? 's' : ''}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: {
    height: 64, backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#000',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '900', color: '#000' },
  guardianCount: {
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 10, paddingVertical: 4,
  },
  guardianCountText: { fontSize: 11, fontWeight: '900', color: '#fff' },
  scroll: { padding: 16 },
  scrollTablet: { alignItems: 'center' },
  contentInner: { gap: 12 },
  tabletContent: { width: '100%', maxWidth: 560 },
  sectionCard: {
    backgroundColor: '#fff', borderWidth: 2, borderColor: '#000', padding: 16, gap: 12, ...NB_SHADOW,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: {
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#000',
  },
  sectionTitle: { fontSize: 12, fontWeight: '900', color: '#000', letterSpacing: 1 },
  row: { flexDirection: 'row', gap: 8 },
  guardiansHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 4,
  },
  guardiansTitle: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1 },
  addGuardianBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#FF751F', borderWidth: 2, borderColor: '#000',
    paddingHorizontal: 10, paddingVertical: 6, ...NB_SHADOW,
  },
  addGuardianText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  addMoreBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 2, borderColor: '#000', borderStyle: 'dashed',
    paddingVertical: 14, backgroundColor: '#fff',
  },
  addMoreText: { fontSize: 14, fontWeight: '700', color: '#024BAB' },
  footer: {
    backgroundColor: '#fff', borderTopWidth: 2, borderTopColor: '#000',
    paddingHorizontal: 16, paddingTop: 12,
  },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#000',
    paddingVertical: 16, ...NB_SHADOW,
  },
  submitBtnText: { fontSize: 16, fontWeight: '900', color: '#fff' },
});
