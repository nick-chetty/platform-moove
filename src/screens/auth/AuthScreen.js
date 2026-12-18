import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Button, Notice } from '../../components/ui';
import { C, R } from '../../theme';

/** "082 123 4567" / "27821234567" / "+27 82…" → "+27821234567" (South Africa by default). */
export function normalisePhone(input) {
  const digits = input.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('27')) return '+' + digits;
  if (digits.startsWith('0')) return '+27' + digits.slice(1);
  return '+27' + digits;
}

export default function AuthScreen() {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef(null);

  const e164 = normalisePhone(phone);
  const phoneOk = /^\+\d{10,14}$/.test(e164);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.signInWithOtp({ phone: e164 });
    setBusy(false);
    if (e) return setError(e.message);
    setStep('code');
    setWait(30);
    setTimeout(() => codeRef.current?.focus(), 300);
  };

  const verify = async (token = code) => {
    if (token.length < 6) return;
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.verifyOtp({ phone: e164, token, type: 'sms' });
    setBusy(false);
    if (e) setError(/expired|invalid/i.test(e.message) ? 'That code is wrong or expired. Try again.' : e.message);
    // On success the session listener in AppProvider moves the app on.
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.body}>
          {step === 'code' ? (
            <Pressable onPress={() => { setStep('phone'); setCode(''); setError(null); }} hitSlop={10} style={styles.back}>
              <Icon name="arrow-left" size={26} color={C.ink} />
            </Pressable>
          ) : (
            <View style={styles.brandRow}>
              <Text style={styles.brand}>moove</Text>
              <View style={styles.dot} />
            </View>
          )}

          {step === 'phone' ? (
            <>
              <Text style={styles.h1}>What's your number?</Text>
              <Text style={styles.sub}>We'll SMS you a code to sign in. No password needed.</Text>
              <View style={styles.phoneRow}>
                <View style={styles.cc}>
                  <Text style={styles.ccText}>🇿🇦 +27</Text>
                </View>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="82 123 4567"
                  placeholderTextColor={C.faint}
                  keyboardType="phone-pad"
                  autoFocus
                  style={styles.phoneInput}
                  onSubmitEditing={() => phoneOk && sendCode()}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.h1}>Enter the 6-digit code</Text>
              <Text style={styles.sub}>Sent to {e164}</Text>
              <TextInput
                ref={codeRef}
                value={code}
                onChangeText={(t) => {
                  const c = t.replace(/\D/g, '').slice(0, 6);
                  setCode(c);
                  if (c.length === 6) verify(c);
                }}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                maxLength={6}
                style={styles.codeInput}
                placeholder="••••••"
                placeholderTextColor={C.faint}
              />
              <Pressable disabled={wait > 0 || busy} onPress={sendCode} style={{ marginTop: 16 }}>
                <Text style={[styles.resend, wait > 0 && { color: C.faint }]}>
                  {wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
                </Text>
              </Pressable>
            </>
          )}

          {error ? <Notice tone="error" text={error} style={{ marginTop: 16 }} /> : null}
        </View>

        <View style={styles.footer}>
          {step === 'phone' ? (
            <Button title="Continue" onPress={sendCode} disabled={!phoneOk} loading={busy} />
          ) : (
            <Button title="Verify" onPress={() => verify()} disabled={code.length < 6} loading={busy} />
          )}
          <Text style={styles.fine}>By continuing you agree to Moove's Terms and Privacy Policy.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { flex: 1, padding: 20 },
  brandRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 12, marginBottom: 28 },
  brand: { fontSize: 34, fontWeight: '800', color: C.ink, letterSpacing: -1.4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.brand, marginLeft: 2, marginBottom: 9 },
  back: { width: 40, height: 40, justifyContent: 'center', marginBottom: 16 },
  h1: { fontSize: 28, fontWeight: '700', color: C.ink, letterSpacing: -0.5 },
  sub: { fontSize: 16, color: C.sub, marginTop: 6, marginBottom: 24 },
  phoneRow: { flexDirection: 'row' },
  cc: { height: 56, paddingHorizontal: 14, borderRadius: R.md, backgroundColor: C.tile, justifyContent: 'center', marginRight: 10 },
  ccText: { fontSize: 17, fontWeight: '600', color: C.ink },
  phoneInput: { flex: 1, height: 56, borderRadius: R.md, backgroundColor: C.tile, paddingHorizontal: 16, fontSize: 19, color: C.ink },
  codeInput: { height: 64, borderRadius: R.md, backgroundColor: C.tile, paddingHorizontal: 16, fontSize: 30, letterSpacing: 12, color: C.ink, fontWeight: '700' },
  resend: { fontSize: 15, fontWeight: '600', color: C.ink },
  footer: { padding: 20, paddingTop: 0 },
  fine: { fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 10 },
});
