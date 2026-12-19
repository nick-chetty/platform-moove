import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { fn } from '../../lib/api';
import { useApp } from '../../state';
import { Button, Field, Notice } from '../../components/ui';
import { C, R } from '../../theme';

export default function BankAccountScreen({ onBack }) {
  const { driver, refreshDriver, profile } = useApp();
  const [banks, setBanks] = useState(null);
  const [bank, setBank] = useState(null);
  const [search, setSearch] = useState('');
  const [account, setAccount] = useState('');
  const [holder, setHolder] = useState(profile?.full_name ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fn('bank-account', { action: 'banks' }).then((r) => setBanks(r.banks)).catch((e) => setError(e.message));
  }, []);

  const list = useMemo(() => (banks ?? []).filter((b) => b.name.toLowerCase().includes(search.toLowerCase())).slice(0, 30), [banks, search]);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await fn('bank-account', { action: 'save', bank_code: bank.code, bank_name: bank.name, account_number: account, account_name: holder });
      await refreshDriver();
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable onPress={onBack} hitSlop={10} style={{ width: 40 }}>
            <Icon name="arrow-left" size={26} color={C.ink} />
          </Pressable>
          <Text style={styles.title}>Payout account</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          {driver?.account_last4 ? (
            <Notice tone="good" text={`Payouts go to ${driver.bank_name} ••${driver.account_last4}. Save a new one below to change it.`} style={{ marginBottom: 16 }} />
          ) : null}
          {saved ? <Notice tone="good" text="Saved. Your earnings will be paid into this account." style={{ marginBottom: 16 }} /> : null}

          <Text style={styles.label}>Bank</Text>
          {bank ? (
            <Pressable style={styles.chosen} onPress={() => setBank(null)}>
              <Text style={styles.chosenText}>{bank.name}</Text>
              <Text style={styles.change}>Change</Text>
            </Pressable>
          ) : (
            <>
              <Field icon="magnify" placeholder="Search banks (e.g. Capitec, FNB)" value={search} onChangeText={setSearch} />
              {!banks && !error ? <ActivityIndicator style={{ marginTop: 16 }} color={C.ink} /> : null}
              {list.map((b) => (
                <Pressable key={b.code + b.name} style={styles.bankRow} onPress={() => setBank(b)}>
                  <Text style={styles.bankName}>{b.name}</Text>
                </Pressable>
              ))}
            </>
          )}

          {bank ? (
            <>
              <Field label="Account number" icon="numeric" value={account} onChangeText={(t) => setAccount(t.replace(/\D/g, ''))} keyboardType="number-pad" style={{ marginTop: 16 }} />
              <Field label="Account holder name" icon="account-outline" value={holder} onChangeText={setHolder} autoCapitalize="words" style={{ marginTop: 16 }} />
              <Text style={styles.fine}>Mooovv only keeps the last 4 digits. Your full details are stored securely by Paystack.</Text>
            </>
          ) : null}
          {error ? <Notice tone="error" text={error} style={{ marginTop: 16 }} /> : null}
        </ScrollView>
        <View style={{ padding: 16 }}>
          <Button title="Save account" onPress={save} loading={busy} disabled={!bank || account.length < 6 || holder.trim().length < 2} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { fontSize: 18, fontWeight: '700', color: C.ink },
  label: { fontSize: 14, fontWeight: '600', color: C.ink, marginBottom: 6 },
  chosen: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.md, paddingHorizontal: 14, height: 54 },
  chosenText: { flex: 1, fontSize: 17, fontWeight: '600', color: C.ink },
  change: { fontSize: 14, fontWeight: '700', color: C.blue },
  bankRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  bankName: { fontSize: 16, color: C.ink },
  fine: { fontSize: 12, color: C.sub, marginTop: 10 },
});
