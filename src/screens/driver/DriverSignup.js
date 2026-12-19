import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../lib/supabase';
import { base64ToBytes, rpc, TERMS_URL } from '../../lib/api';
import { useApp } from '../../state';
import { Agree, Button, Field, Notice } from '../../components/ui';
import { C, R } from '../../theme';

export const DOCS = [
  { id: 'licence', label: "Driver's licence", hint: 'Front of the card', required: true },
  { id: 'disc', label: 'Vehicle licence disc', hint: 'Clear photo of the disc', required: true },
  { id: 'prdp', label: 'PrDP', hint: 'Professional driving permit (trucks)', required: false },
];

export async function pickAndUpload(userId, docId, fromCamera, bucket = 'driver-docs') {
  const perm = fromCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Allow camera or photo access to add a photo');
  const opts = { mediaTypes: ['images'], quality: 0.5, base64: true, allowsEditing: false };
  const res = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]?.base64) return null;
  const asset = res.assets[0];
  const path = `${userId}/${docId}.jpg`;
  const { error } = await supabase.storage.from(bucket).upload(path, base64ToBytes(asset.base64), { contentType: 'image/jpeg', upsert: true });
  if (error) throw new Error(error.message);
  return { path, preview: asset.uri };
}

export default function DriverSignup({ onBack, onDone }) {
  const { userId, vehicles } = useApp();
  const [vehicleId, setVehicleId] = useState('bakkie');
  const [plate, setPlate] = useState('');
  const [docs, setDocs] = useState({});
  const [agreed, setAgreed] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const addDoc = async (docId, fromCamera) => {
    setError(null);
    setUploading(docId);
    try {
      const r = await pickAndUpload(userId, docId, fromCamera);
      if (r) setDocs((d) => ({ ...d, [docId]: r }));
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(null);
    }
  };

  const ready = agreed && plate.trim().length >= 4 && DOCS.every((d) => !d.required || docs[d.id]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const paths = Object.fromEntries(Object.entries(docs).map(([k, v]) => [k, v.path]));
    const { error: e } = await supabase.from('drivers').insert({ id: userId, vehicle_type: vehicleId, plate: plate.trim().toUpperCase(), docs: paths });
    if (e) { setBusy(false); return setError(e.code === '23505' ? 'You are already registered as a driver.' : e.message); }
    await rpc('accept_driver_terms').catch(() => {});
    setBusy(false);
    onDone();
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
          <Icon name="arrow-left" size={26} color={C.ink} />
        </Pressable>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.hero}>Drive with Mooovv</Text>
          <Text style={styles.lead}>Your bakkie or truck can earn money. Pick your own hours, get paid per job.</Text>

          <Text style={styles.section}>Your vehicle</Text>
          <View style={styles.vGrid}>
            {vehicles.map((v) => {
              const on = v.id === vehicleId;
              return (
                <Pressable key={v.id} onPress={() => setVehicleId(v.id)} style={[styles.vCard, on && styles.vCardOn]}>
                  <Icon name={v.icon} size={32} color={on ? '#fff' : C.ink} />
                  <Text style={[styles.vName, on && { color: '#fff' }]}>{v.name}</Text>
                </Pressable>
              );
            })}
          </View>
          <Field icon="card-text-outline" placeholder="Registration, e.g. ND 123-456" value={plate} onChangeText={(t) => setPlate(t.toUpperCase())} autoCapitalize="characters" />

          <Text style={styles.section}>Documents</Text>
          <Text style={styles.small}>We check these before you can go online. Usually within a day.</Text>
          {DOCS.map((d) => (
            <View key={d.id} style={styles.doc}>
              {docs[d.id] ? <Image source={{ uri: docs[d.id].preview }} style={styles.thumb} /> : (
                <View style={[styles.thumb, styles.thumbEmpty]}>
                  {uploading === d.id ? <ActivityIndicator color={C.ink} /> : <Icon name="file-document-outline" size={22} color={C.faint} />}
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.docLabel}>{d.label}{d.required ? '' : ' (optional)'}</Text>
                <Text style={styles.docHint}>{docs[d.id] ? 'Uploaded' : d.hint}</Text>
              </View>
              <Pressable onPress={() => addDoc(d.id, true)} hitSlop={6} style={styles.docBtn}>
                <Icon name="camera-outline" size={20} color={C.ink} />
              </Pressable>
              <Pressable onPress={() => addDoc(d.id, false)} hitSlop={6} style={styles.docBtn}>
                <Icon name="image-outline" size={20} color={C.ink} />
              </Pressable>
            </View>
          ))}
          {error ? <Notice tone="error" text={error} style={{ marginTop: 8 }} /> : null}
        </ScrollView>
        <View style={styles.footer}>
          <View style={{ marginBottom: 12 }}>
            <Agree
              value={agreed}
              onChange={setAgreed}
              text="I'm an independent operator. I carry my own risk and insurance for my vehicle, the goods I move and anyone I bring to help, and I agree to the "
              linkText="Driver Terms"
              url={`${TERMS_URL}#drivers`}
            />
          </View>
          <Button title="Submit for approval" icon="steering" disabled={!ready || !!uploading} loading={busy} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  back: { width: 40, height: 40, marginLeft: 10, justifyContent: 'center' },
  body: { padding: 20, paddingTop: 4, paddingBottom: 40 },
  hero: { fontSize: 32, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  lead: { fontSize: 15, color: C.sub, marginTop: 6, lineHeight: 21 },
  section: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 24, marginBottom: 10 },
  small: { fontSize: 14, color: C.sub, marginTop: -4, marginBottom: 10 },
  vGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  vCard: { width: '31.3%', aspectRatio: 1, backgroundColor: C.tile, borderRadius: R.lg, alignItems: 'center', justifyContent: 'center', padding: 6 },
  vCardOn: { backgroundColor: C.ink },
  vName: { fontSize: 12, fontWeight: '700', color: C.ink, marginTop: 6, textAlign: 'center' },
  doc: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  thumb: { width: 52, height: 52, borderRadius: R.sm, marginRight: 12 },
  thumbEmpty: { backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  docLabel: { fontSize: 15, fontWeight: '600', color: C.ink },
  docHint: { fontSize: 13, color: C.sub, marginTop: 2 },
  docBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: C.line },
});
