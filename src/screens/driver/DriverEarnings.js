import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { rpc } from '../../lib/api';
import { useApp } from '../../state';
import { Notice } from '../../components/ui';
import { C, R, rands } from '../../theme';

const KIND = {
  trip_earning: ['Card moove', 'cash-plus', C.green],
  cash_commission: ['Mooovv fee on cash moove', 'cash-minus', C.ink],
  payout: ['Paid to your bank', 'bank-transfer-out', C.ink],
  adjustment: ['Adjustment', 'swap-horizontal', C.ink],
};

export default function DriverEarnings({ onBank }) {
  const { userId, driver } = useApp();
  const [balance, setBalance] = useState(null);
  const [rows, setRows] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [b, l] = await Promise.all([
      rpc('driver_balance').catch(() => null),
      supabase.from('ledger').select('*').eq('driver_id', userId).order('created_at', { ascending: false }).limit(100),
    ]);
    setBalance(b);
    setRows(l.data ?? []);
  }, [userId]);
  useEffect(() => { load(); }, [load]);

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const week = rows.filter((r) => r.kind !== 'payout' && new Date(r.created_at) >= weekStart);
  const trips = rows.filter((r) => r.kind === 'trip_earning' || r.kind === 'cash_commission').length;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Text style={styles.h1}>Earnings</Text>
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 4 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        ListHeaderComponent={
          <>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>{balance < 0 ? 'You owe Mooovv' : 'Mooovv owes you'}</Text>
              <Text style={styles.heroValue}>{balance == null ? '…' : rands(Math.abs(balance))}</Text>
              <View style={styles.heroRow}>
                <Stat label="Mooves" value={String(trips)} />
                <Stat label="This week" value={rands(week.reduce((s, r) => s + r.amount_cents, 0))} />
                <Stat label="Payouts" value="Weekly" />
              </View>
            </View>
            {balance < 0 ? (
              <Notice style={{ marginTop: 12 }} text="This is Mooovv's fee from cash mooves. It comes off your next card earnings." />
            ) : null}
            <Pressable style={styles.bank} onPress={onBank}>
              <Icon name="bank-outline" size={22} color={C.ink} />
              <Text style={styles.bankText}>{driver.account_last4 ? `${driver.bank_name} ••${driver.account_last4}` : 'Add your bank account to get paid'}</Text>
              <Icon name="chevron-right" size={22} color={C.faint} />
            </Pressable>
            <Text style={styles.section}>History</Text>
            {!rows.length ? <Text style={styles.empty}>Completed mooves will show here.</Text> : null}
          </>
        }
        renderItem={({ item: r }) => {
          const [label, icon, color] = KIND[r.kind] || KIND.adjustment;
          return (
            <View style={styles.row}>
              <Icon name={icon} size={22} color={color} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle}>{r.note || label}</Text>
                <Text style={styles.rowSub}>{new Date(r.created_at).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              <Text style={[styles.rowAmt, r.amount_cents > 0 && { color: C.green }]}>
                {r.amount_cents > 0 ? '+' : '−'}{rands(Math.abs(r.amount_cents))}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const Stat = ({ label, value }) => (
  <View style={{ flex: 1 }}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  h1: { fontSize: 30, fontWeight: '800', color: C.ink, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, letterSpacing: -0.6 },
  hero: { backgroundColor: C.ink, borderRadius: R.xl, padding: 20 },
  heroLabel: { color: '#B9B9C2', fontWeight: '700' },
  heroValue: { color: '#fff', fontSize: 40, fontWeight: '800', letterSpacing: -1, marginTop: 4 },
  heroRow: { flexDirection: 'row', marginTop: 18 },
  statValue: { color: '#fff', fontSize: 17, fontWeight: '800' },
  statLabel: { color: '#B9B9C2', fontSize: 12, marginTop: 2 },
  bank: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 16, marginTop: 12 },
  bankText: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '600', color: C.ink },
  section: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 24, marginBottom: 6 },
  empty: { color: C.sub, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  rowTitle: { fontSize: 15, fontWeight: '600', color: C.ink },
  rowSub: { fontSize: 13, color: C.sub, marginTop: 2 },
  rowAmt: { fontSize: 16, fontWeight: '700', color: C.ink, marginLeft: 8 },
});
