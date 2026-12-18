import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Button, Header } from '../components/ui';
import { C, R } from '../theme';
import { VEHICLES } from '../data';

const DOCS = [
  { id: 'licence', label: "Driver's licence (Code 8/10/14)", icon: 'card-account-details-outline' },
  { id: 'prdp', label: 'PrDP (professional driving permit)', icon: 'file-certificate-outline' },
  { id: 'disc', label: 'Vehicle licence disc', icon: 'circle-double' },
  { id: 'insurance', label: 'Goods-in-transit insurance', icon: 'shield-check-outline' },
];

export default function DriverSignup({ onBack, onDone }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleId, setVehicleId] = useState('bakkie');
  const [plate, setPlate] = useState('');
  const [docs, setDocs] = useState({});

  const ready = name.trim() && phone.trim().length >= 9 && plate.trim();

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title="Drive with Moove" onBack={onBack} />
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.hero}>Turn your vehicle into income.</Text>
          <Text style={styles.lead}>Set your own hours. Get paid per moove, plus tips and loader fees.</Text>

          <Text style={styles.section}>About you</Text>
          <Field icon="account-outline" placeholder="Full name" value={name} onChangeText={setName} />
          <Field icon="phone-outline" placeholder="Cellphone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Text style={styles.section}>Your vehicle</Text>
          <View style={styles.vGrid}>
            {VEHICLES.map((v) => {
              const on = v.id === vehicleId;
              return (
                <Pressable key={v.id} onPress={() => setVehicleId(v.id)} style={[styles.vCard, on && styles.vCardOn]}>
                  <Icon name={v.icon} size={32} color={on ? '#fff' : C.ink} />
                  <Text style={[styles.vName, on && { color: '#fff' }]}>{v.name}</Text>
                </Pressable>
              );
            })}
          </View>
          <Field
            icon="card-text-outline"
            placeholder="Registration (e.g. ND 123-456)"
            value={plate}
            onChangeText={(t) => setPlate(t.toUpperCase())}
            autoCapitalize="characters"
          />

          <Text style={styles.section}>Documents</Text>
          <Text style={styles.small}>Tap to mark as uploaded. Real uploads come in the next version.</Text>
          {DOCS.map((d) => (
            <Pressable key={d.id} style={styles.doc} onPress={() => setDocs({ ...docs, [d.id]: !docs[d.id] })}>
              <Icon name={d.icon} size={22} color={C.ink} />
              <Text style={styles.docLabel}>{d.label}</Text>
              <Icon
                name={docs[d.id] ? 'check-circle' : 'upload-outline'}
                size={22}
                color={docs[d.id] ? C.mint : C.faint}
              />
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          <Button
            title="Start driving"
            icon="steering"
            disabled={!ready}
            onPress={() =>
              onDone({
                name: name.trim(),
                phone: phone.trim(),
                plate: plate.trim(),
                vehicle: VEHICLES.find((v) => v.id === vehicleId),
                docs,
              })
            }
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ icon, ...props }) {
  return (
    <View style={styles.field}>
      <Icon name={icon} size={20} color={C.sub} />
      <TextInput placeholderTextColor={C.faint} style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 20, paddingBottom: 40 },
  hero: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  lead: { fontSize: 15, color: C.sub, marginTop: 6, lineHeight: 21 },
  section: { fontSize: 13, fontWeight: '800', color: C.sub, letterSpacing: 0.6, marginTop: 24, marginBottom: 10, textTransform: 'uppercase' },
  small: { fontSize: 13, color: C.sub, marginBottom: 10 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 14,
    height: 54,
    marginBottom: 10,
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: C.ink },
  vGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 6 },
  vCard: {
    width: '31.5%',
    aspectRatio: 1,
    backgroundColor: '#fff',
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    padding: 6,
  },
  vCardOn: { backgroundColor: C.mint, borderColor: C.mint },
  vName: { fontSize: 12, fontWeight: '700', color: C.ink, marginTop: 6, textAlign: 'center' },
  doc: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    marginBottom: 8,
  },
  docLabel: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '600', color: C.ink },
  footer: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
});
