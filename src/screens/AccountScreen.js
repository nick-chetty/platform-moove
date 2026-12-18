import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useStore } from '../store';
import { Row } from '../components/ui';
import { C, R } from '../theme';

export default function AccountScreen({ onDrive, onRide }) {
  const { mode, driverProfile } = useStore();
  const isDriver = mode === 'driver';
  const name = driverProfile ? driverProfile.name : 'Moove guest';

  const rows = isDriver
    ? [
        { icon: 'card-account-details-outline', title: 'Documents', subtitle: 'Licence, PrDP, licence disc' },
        { icon: 'truck-outline', title: 'Vehicle', subtitle: `${driverProfile.vehicle.name} · ${driverProfile.plate}` },
        { icon: 'bank-outline', title: 'Payout account' },
        { icon: 'help-circle-outline', title: 'Help' },
      ]
    : [
        { icon: 'wallet-outline', title: 'Wallet', subtitle: 'Cash, card, instant EFT' },
        { icon: 'map-marker-star-outline', title: 'Saved places' },
        { icon: 'ticket-percent-outline', title: 'Promotions' },
        { icon: 'help-circle-outline', title: 'Help' },
      ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
        <View style={styles.profile}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            <View style={styles.rating}>
              <Icon name="star" size={14} color={C.ink} />
              <Text style={styles.ratingText}>5.0</Text>
            </View>
          </View>
          <View style={styles.avatar}>
            <Icon name="account" size={36} color={C.faint} />
          </View>
        </View>

        {isDriver ? (
          <Pressable style={styles.switchCard} onPress={onRide}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Need something moved?</Text>
              <Text style={styles.switchSub}>Switch back to booking a moove</Text>
            </View>
            <Icon name="sofa" size={34} color={C.ink} />
          </Pressable>
        ) : (
          <Pressable style={[styles.switchCard, { backgroundColor: C.ink }]} onPress={onDrive}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.switchTitle, { color: '#fff' }]}>
                {driverProfile ? 'Switch to driving' : 'Drive with Moove'}
              </Text>
              <Text style={[styles.switchSub, { color: '#BDBDBD' }]}>
                {driverProfile ? 'Go online and take jobs' : 'Got a bakkie or truck? Earn with it.'}
              </Text>
            </View>
            <Icon name="steering" size={34} color={C.brand} />
          </Pressable>
        )}

        {rows.map((r, i) => (
          <Row
            key={r.title}
            icon={r.icon}
            title={r.title}
            subtitle={r.subtitle}
            last={i === rows.length - 1}
            right={<Icon name="chevron-right" size={22} color={C.faint} />}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  profile: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 20 },
  name: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.8 },
  rating: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: C.tile, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 4, marginTop: 8 },
  ratingText: { marginLeft: 4, fontSize: 13, fontWeight: '700', color: C.ink },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  switchCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 18, marginBottom: 12 },
  switchTitle: { fontSize: 18, fontWeight: '700', color: C.ink },
  switchSub: { fontSize: 14, color: C.sub, marginTop: 3 },
});
