import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useStore } from '../store';
import { C, R, money } from '../theme';

export default function ActivityScreen() {
  const { trips } = useStore();
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Text style={styles.h1}>Activity</Text>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4 }}>
        {trips.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="truck-outline" size={56} color={C.faint} />
            <Text style={styles.emptyTitle}>No mooves yet</Text>
            <Text style={styles.emptySub}>Your bookings will show up here.</Text>
          </View>
        ) : (
          trips.map((t) => (
            <View key={t.id} style={styles.card}>
              <View style={styles.iconWrap}>
                <Icon name={t.vehicle.icon} size={26} color={C.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.route} numberOfLines={1}>
                  {t.pickup.area} → {t.dropoff.area}
                </Text>
                <Text style={styles.items} numberOfLines={1}>
                  {t.itemsText}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <View style={[styles.badge, t.status === 'Cancelled' && styles.badgeOff]}>
                    <Text style={[styles.badgeText, t.status === 'Cancelled' && { color: C.danger }]}>{t.status}</Text>
                  </View>
                  {t.rating && t.status === 'Delivered' ? (
                    <Text style={styles.meta}>  ★ {t.rating}</Text>
                  ) : null}
                </View>
              </View>
              <Text style={styles.price}>{t.status === 'Cancelled' ? money(0) : money(t.total)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  h1: { fontSize: 30, fontWeight: '800', color: C.ink, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, letterSpacing: -0.6 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 12 },
  emptySub: { fontSize: 14, color: C.sub, marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  iconWrap: { width: 52, height: 52, borderRadius: 18, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  route: { fontSize: 15, fontWeight: '800', color: C.ink },
  items: { fontSize: 13, color: C.sub, marginTop: 2 },
  badge: { backgroundColor: C.greenSoft, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  badgeOff: { backgroundColor: C.dangerSoft },
  badgeText: { fontSize: 11, fontWeight: '800', color: C.green },
  meta: { fontSize: 13, color: C.sub, fontWeight: '600' },
  price: { fontSize: 16, fontWeight: '800', color: C.ink, marginLeft: 8 },
});
