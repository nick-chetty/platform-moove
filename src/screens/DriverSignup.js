import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Button } from '../components/ui';
import { C, R } from '../theme';
import { VEHICLES } from '../data';

export default function DriverSignup({ onBack, onDone }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleId, setVehicleId] = useState('bakkie');
  const [plate, setPlate] = useState('');

  const ready = name.trim() && phone.trim().length >= 9 && plate.trim();

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
          <Icon name="arrow-left" size={26} color={C.ink} />
        </Pressable>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.hero}>Drive with Moove</Text>
          <Text style={styles.lead}>Your bakkie or truck can earn money. Pick your own hours, get paid per moove.</Text>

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

          <View style={styles.note}>
            <Icon name="shield-check-outline" size={20} color={C.ink} />
            <Text style={styles.noteText}>
              You can start straight away. We'll ask for your licence, PrDP and licence disc before your first payout.
            </Text>
          </View>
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
  hero: { fontSize: 32, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  lead: { fontSize: 15, color: C.sub, marginTop: 6, lineHeight: 21 },
  section: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 24, marginBottom: 10 },
  small: { fontSize: 13, color: C.sub, marginBottom: 10 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.tile,
    borderRadius: R.md,
    paddingHorizontal: 14,
    height: 54,
    marginBottom: 10,
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: C.ink },
  vGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  vCard: {
    width: '31.3%',
    aspectRatio: 1,
    backgroundColor: C.tile,
    borderRadius: R.lg,
    borderWidth: 2,
    borderColor: C.tile,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  vCardOn: { backgroundColor: C.ink, borderColor: C.ink },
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
  back: { width: 40, height: 40, marginLeft: 10, justifyContent: 'center' },
  note: { flexDirection: 'row', backgroundColor: C.tile, borderRadius: R.md, padding: 14, marginTop: 8 },
  noteText: { flex: 1, marginLeft: 10, fontSize: 14, color: C.ink, lineHeight: 20 },
  footer: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
});
