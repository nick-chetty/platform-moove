import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { LIVE, placeFromBooking } from '../lib/api';
import { STATUS_LABEL, describeItems } from '../data';
import { useApp } from '../state';
import { C, R, rands } from '../theme';

export default function ActivityScreen({ onOpen }) {
  const { userId, vehicles } = useApp();
  const [rows, setRows] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('bookings').select('*').eq('customer_id', userId).order('created_at', { ascending: false }).limit(50);
    setRows(data ?? []);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Text style={styles.h1}>Activity</Text>
      <FlatList
        data={rows ?? []}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: 16, paddingTop: 4 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        ListEmptyComponent={rows ? (
          <View style={styles.empty}>
            <Icon name="truck-outline" size={56} color={C.faint} />
            <Text style={styles.emptyTitle}>No Mooovvs yet</Text>
            <Text style={styles.emptySub}>Your bookings will show up here.</Text>
          </View>
        ) : null}
        renderItem={({ item: b }) => {
          const v = vehicles.find((x) => x.id === b.vehicle_type);
          const bad = ['cancelled', 'expired'].includes(b.status);
          const live = LIVE.includes(b.status);
          const date = new Date(b.created_at);
          return (
            <Pressable style={styles.card} onPress={() => (live || (b.status === 'delivered' && !b.customer_rating)) && onOpen(b.id)}>
              <View style={styles.iconWrap}>
                <Icon name={v?.icon || 'truck'} size={26} color={C.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.route} numberOfLines={1}>{placeFromBooking(b, 'dropoff').name}</Text>
                <Text style={styles.items} numberOfLines={1}>
                  {date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })} · {describeItems(b.items) || v?.name}
                </Text>
                <View style={[styles.badge, bad && { backgroundColor: C.dangerSoft }, live && { backgroundColor: C.ink }]}>
                  <Text style={[styles.badgeText, bad && { color: C.danger }, live && { color: '#fff' }]}>{STATUS_LABEL[b.status]}</Text>
                </View>
              </View>
              <Text style={[styles.price, bad && { color: C.faint, textDecorationLine: 'line-through' }]}>{rands(b.price_cents)}</Text>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  h1: { fontSize: 30, fontWeight: '800', color: C.ink, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, letterSpacing: -0.6 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 12 },
  emptySub: { fontSize: 14, color: C.sub, marginTop: 4 },
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  iconWrap: { width: 56, height: 56, borderRadius: R.md, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  route: { fontSize: 16, fontWeight: '700', color: C.ink },
  items: { fontSize: 13, color: C.sub, marginTop: 2 },
  badge: { alignSelf: 'flex-start', backgroundColor: C.greenSoft, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginTop: 6 },
  badgeText: { fontSize: 11, fontWeight: '800', color: C.green },
  price: { fontSize: 16, fontWeight: '700', color: C.ink, marginLeft: 8 },
});
