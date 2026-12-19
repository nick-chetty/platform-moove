import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { rpc, TERMS_URL } from '../../lib/api';
import { useApp } from '../../state';
import { Agree, Button, Field, Notice } from '../../components/ui';
import { C } from '../../theme';

export const emailOk = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export default function ProfileSetup() {
  const { userId, profile, refreshProfile } = useApp();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [agreed, setAgreed] = useState(!!profile?.terms_accepted_at);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const save = async () => {
    if (!email.trim()) return setError('Add your email. Mooovv is paid by card and your receipt goes there.');
    if (!emailOk(email.trim())) return setError('That email address looks wrong');
    setBusy(true);
    setError(null);
    const { error: e } = await supabase
      .from('profiles')
      .update({ full_name: name.trim(), email: email.trim() || null })
      .eq('id', userId);
    if (e) { setBusy(false); return setError(e.message); }
    if (!profile?.terms_accepted_at) {
      try { await rpc('accept_terms'); } catch (err) { setBusy(false); return setError(err.message); }
    }
    setBusy(false);
    refreshProfile();
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.body}>
          <Text style={styles.h1}>Welcome to Mooovv</Text>
          <Text style={styles.sub}>What should drivers call you?</Text>
          <Field label="Your name" icon="account-outline" value={name} onChangeText={setName} placeholder="e.g. Thandi Mokoena" autoFocus autoCapitalize="words" />
          <Field
            label="Email (your card receipts go here)"
            icon="email-outline"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{ marginTop: 16 }}
          />
          <View style={{ marginTop: 18 }}>
            <Agree
              value={agreed}
              onChange={setAgreed}
              text="Mooovv connects you with verified, independent drivers. The move is between you and your driver, and each of you carries your own risk. I agree to the "
              linkText="Terms and Privacy Policy"
              url={TERMS_URL}
            />
          </View>
          {error ? <Notice tone="error" text={error} style={{ marginTop: 16 }} /> : null}
        </View>
        <View style={styles.footer}>
          <Button title="Get started" onPress={save} disabled={name.trim().length < 2 || !agreed} loading={busy} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { flex: 1, padding: 20, paddingTop: 40 },
  h1: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.8 },
  sub: { fontSize: 16, color: C.sub, marginTop: 6, marginBottom: 24 },
  footer: { padding: 20 },
});
