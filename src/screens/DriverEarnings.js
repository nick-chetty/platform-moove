import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useStore } from '../store';
import { C, R, money } from '../theme';

export default function DriverEarnings() {
  const { driverStats } = useStore();
  const { earnings, jobs, history } = driverStats;
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Text style={styles.h1}>Earnings</Text>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4 }}>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>This week</Text>
          <Text style={styles.heroValue}>{money(earnings)}</Text>
          <View style={styles.heroRow}>
            <Stat label="Mooves" value={String(jobs)} />
            <Stat label="Avg per moove" value={jobs ? money(earnings / jobs) : money(0)} />
            <Stat label="Payout" value="Mon" />
          </View>
        </View>

        <Text style={styles.section}>Completed</Text>
        {history.length === 0 ? (
          <Text style={styles.empty}>Go online and accept a request to see it here.</Text>
        ) : (
          history.map((j) => (
            <View key={j.id} style={styles.row}>
              <Icon name="check-circle" size={22} color={C.green} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {j.pickup.area} → {j.dropoff.area}
                </Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {j.load}
                </Text>
              </View>
              <Text style={styles.rowPay}>{money(j.payout)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  h1: { fontSize: 30, fontWeight: '800', color: C.ink, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, letterSpacing: -0.6 },
  hero: { backgroundColor: C.ink, borderRadius: R.xl, padding: 20 },
  heroLabel: { color: '#B9B9C2', fontWeight: '700' },
  heroValue: { color: '#fff', fontSize: 40, fontWeight: '800', letterSpacing: -1, marginTop: 4 },
  heroRow: { flexDirection: 'row', marginTop: 18 },
  statValue: { color: '#fff', fontSize: 17, fontWeight: '800' },
  statLabel: { color: '#B9B9C2', fontSize: 12, marginTop: 2 },
  section: { fontSize: 13, fontWeight: '800', color: C.sub, letterSpacing: 0.6, marginTop: 24, marginBottom: 10, textTransform: 'uppercase' },
  empty: { color: C.sub, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: R.lg, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: C.line },
  rowTitle: { fontSize: 15, fontWeight: '800', color: C.ink },
  rowSub: { fontSize: 13, color: C.sub, marginTop: 2 },
  rowPay: { fontSize: 16, fontWeight: '800', color: C.ink, marginLeft: 8 },
});
