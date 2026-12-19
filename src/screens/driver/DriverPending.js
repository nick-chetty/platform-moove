import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../state';
import { Button } from '../../components/ui';
import { C, R } from '../../theme';

export default function DriverPending({ onRide }) {
  const { driver, setDriver, refreshDriver, vehicles } = useApp();
  const [checking, setChecking] = useState(false);
  const suspended = driver.status === 'suspended';
  const vehicle = vehicles.find((v) => v.id === driver.vehicle_type);

  // Flip straight to the driver home the moment an admin approves.
  useEffect(() => {
    const ch = supabase
      .channel(`me-driver-${driver.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'drivers', filter: `id=eq.${driver.id}` }, (p) => setDriver(p.new))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [driver.id, setDriver]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.badge, suspended && { backgroundColor: C.dangerSoft }]}>
          <Icon name={suspended ? 'account-cancel-outline' : 'clipboard-check-outline'} size={44} color={suspended ? C.danger : C.ink} />
        </View>
        <Text style={styles.h1}>{suspended ? 'Your account is paused' : "We're checking your details"}</Text>
        <Text style={styles.sub}>
          {suspended
            ? 'Contact support@mooovv.co.za to sort it out.'
            : "We'll notify you as soon as you're approved. Then tap GO to start taking mooves."}
        </Text>
        <View style={styles.card}>
          <Icon name={vehicle?.icon || 'truck'} size={30} color={C.ink} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.cardTitle}>{vehicle?.name}</Text>
            <Text style={styles.cardSub}>{driver.plate}</Text>
          </View>
        </View>
        <Button title="Check again" variant="light" loading={checking} onPress={async () => { setChecking(true); await refreshDriver(); setChecking(false); }} />
        <Button title="Book a moove instead" variant="light" onPress={onRide} style={{ marginTop: 10 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 24, paddingTop: 60 },
  badge: { width: 88, height: 88, borderRadius: 44, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  h1: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.6 },
  sub: { fontSize: 16, color: C.sub, marginTop: 8, lineHeight: 22 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 16, marginVertical: 24 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.ink },
  cardSub: { fontSize: 14, color: C.sub, marginTop: 2 },
});
