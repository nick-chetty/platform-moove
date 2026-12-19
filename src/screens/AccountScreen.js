import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { fn, intlPhone } from '../lib/api';
import { stopDriverTracking } from '../lib/backgroundLocation';
import { useApp } from '../state';
import { Button, Field, Notice, Row } from '../components/ui';
import { emailOk } from './auth/ProfileSetup';
import { C, R } from '../theme';

export default function AccountScreen({ onDrive, onRide, onBank }) {
  const { userId, profile, refreshProfile, driver, mode, signOut, vehicles } = useApp();
  const isDriver = mode === 'driver';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.full_name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Required by Apple and Google: delete the account from inside the app.
  const deleteAccount = () =>
    Alert.alert(
      'Delete your account?',
      'Your name, phone number, email' + (driver ? ', driver documents and bank details' : '') +
        ' are removed and you are signed out. Past trips and payments stay on record without your details, for tax purposes. This cannot be undone.',
      [
        { text: 'Keep my account', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            setError(null);
            try {
              await fn('delete-account', {});
              await stopDriverTracking();
              await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            } catch (e) {
              setError(e.message);
              setBusy(false);
            }
          },
        },
      ],
    );

  const save = async () => {
    if (!emailOk(email.trim())) return setError('That email address looks wrong');
    setBusy(true);
    const { error: e } = await supabase.from('profiles').update({ full_name: name.trim(), email: email.trim() || null }).eq('id', userId);
    setBusy(false);
    if (e) return setError(e.message);
    await refreshProfile();
    setEditing(false);
    setError(null);
  };

  const vehicle = driver && vehicles.find((v) => v.id === driver.vehicle_type);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.profile}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{profile?.full_name || 'Your account'}</Text>
            <Text style={styles.phone}>{intlPhone(profile?.phone)}</Text>
          </View>
          <View style={styles.avatar}>
            <Icon name="account" size={36} color={C.faint} />
          </View>
        </View>

        {editing ? (
          <View style={{ marginBottom: 16 }}>
            <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" />
            <Field label="Email (for card receipts)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={{ marginTop: 12 }} />
            {error ? <Notice tone="error" text={error} style={{ marginTop: 12 }} /> : null}
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Button title="Cancel" variant="light" onPress={() => setEditing(false)} style={{ flex: 1, marginRight: 10 }} />
              <Button title="Save" onPress={save} loading={busy} disabled={name.trim().length < 2} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}

        {isDriver ? (
          <Pressable style={styles.switchCard} onPress={onRide}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Need something moved?</Text>
              <Text style={styles.switchSub}>Switch to booking a Mooovv</Text>
            </View>
            <Icon name="sofa" size={34} color={C.ink} />
          </Pressable>
        ) : (
          <Pressable style={[styles.switchCard, { backgroundColor: C.ink }]} onPress={onDrive}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.switchTitle, { color: '#fff' }]}>{driver ? 'Switch to driving' : 'Drive with Mooovv'}</Text>
              <Text style={[styles.switchSub, { color: '#BDBDBD' }]}>{driver ? 'Go online and take jobs' : 'Got a bakkie or truck? Earn with it.'}</Text>
            </View>
            <Icon name="steering" size={34} color={C.brand} />
          </Pressable>
        )}

        <Row icon="account-edit-outline" title="Edit name & email" subtitle={profile?.email || 'Add an email to pay by card'} onPress={() => setEditing(true)}
          right={<Icon name="chevron-right" size={22} color={C.faint} />} />
        {driver ? (
          <>
            <Row icon="truck-outline" title="Vehicle" subtitle={`${vehicle?.name ?? driver.vehicle_type} · ${driver.plate}`} />
            <Row icon="bank-outline" title="Payout account" subtitle={driver.account_last4 ? `${driver.bank_name} ••${driver.account_last4}` : 'Add the bank account you get paid into'}
              onPress={onBank} right={<Icon name="chevron-right" size={22} color={C.faint} />} />
          </>
        ) : null}
        <Row icon="help-circle-outline" title="Help" subtitle="support@mooovv.co.za" />
        {error && !editing ? <Notice tone="error" text={error} style={{ marginVertical: 8 }} /> : null}
        <Row icon="logout" title="Sign out" onPress={() => Alert.alert('Sign out?', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: signOut }])} />
        <Row icon="account-remove-outline" title="Delete account" subtitle="Remove your details from Mooovv" last onPress={busy ? undefined : deleteAccount} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  profile: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 20 },
  name: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.8 },
  phone: { fontSize: 15, color: C.sub, marginTop: 4 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  switchCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 18, marginBottom: 8 },
  switchTitle: { fontSize: 18, fontWeight: '700', color: C.ink },
  switchSub: { fontSize: 14, color: C.sub, marginTop: 3 },
});
