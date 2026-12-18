import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { Button, Pill, RoundButton, Stepper, Grabber } from '../components/ui';
import { C, R, shadow, money, clockIn } from '../theme';
import {
  ITEMS,
  VEHICLES,
  HELPER_PRICE,
  distanceKm,
  estimatePrice,
  loadSummary,
  vehicleFits,
  recommendVehicle,
  describeCart,
} from '../data';

const ITEM_PILLS = ['couch', 'bed', 'fridge', 'washer', 'wardrobe', 'boxes', 'rubble', 'garden'];
const PAY = [
  { id: 'cash', label: 'Cash', icon: 'cash' },
  { id: 'card', label: 'Card', icon: 'credit-card-outline' },
  { id: 'eft', label: 'Instant EFT', icon: 'bank-outline' },
];
const SHEET = 0.62;

export default function ChooseScreen({ pickup, dropoff, initialVehicleId, initialHelpers = 0, onBack, onConfirm }) {
  const insets = useSafeAreaInsets();
  const [vehicleId, setVehicleId] = useState(initialVehicleId || 'bakkie');
  const [cart, setCart] = useState({});
  const [helpers, setHelpers] = useState(initialHelpers);
  const [payIdx, setPayIdx] = useState(0);

  const km = distanceKm(pickup, dropoff);
  const load = loadSummary(cart);
  const vehicle = VEHICLES.find((v) => v.id === vehicleId);
  const fits = vehicleFits(vehicle, load);
  const pay = PAY[payIdx];
  const tripMin = Math.round(km * 1.6);

  const toggleItem = (id) => {
    const next = { ...cart, [id]: cart[id] ? 0 : 1 };
    setCart(next);
    const nl = loadSummary(next);
    if (nl.count && !vehicleFits(vehicle, nl)) setVehicleId(recommendVehicle(nl).id);
  };

  const confirm = () =>
    onConfirm({
      id: String(Date.now()),
      pickup,
      dropoff,
      km,
      vehicle,
      helpers,
      cart,
      itemsText: describeCart(cart) || vehicle.fits,
      pay: pay.id,
      total: estimatePrice(vehicle, km, helpers, false),
      createdAt: new Date().toISOString(),
    });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={pickup} dropoff={dropoff} bottomPad={Dimensions.get('window').height * SHEET + 10} />
      <RoundButton icon="arrow-left" onPress={onBack} style={{ position: 'absolute', top: insets.top + 8, left: 16 }} />

      <View style={[styles.sheet, shadow, { height: `${SHEET * 100}%` }]}>
        <Grabber />
        <Text style={styles.title}>Choose a moove</Text>
        <Text style={styles.route} numberOfLines={1}>
          {pickup.area} → {dropoff.name} · {Math.round(km)} km
        </Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>What are you mooving? (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: 16 }}>
              {ITEM_PILLS.map((id) => {
                const it = ITEMS.find((i) => i.id === id);
                return <Pill key={id} label={it.name} icon={it.icon} active={!!cart[id]} onPress={() => toggleItem(id)} />;
              })}
            </View>
          </ScrollView>

          {VEHICLES.map((v) => {
            const ok = vehicleFits(v, load);
            const on = v.id === vehicleId;
            return (
              <Pressable
                key={v.id}
                disabled={!ok}
                onPress={() => setVehicleId(v.id)}
                style={[styles.opt, on && styles.optOn, !ok && { opacity: 0.35 }]}
              >
                <View style={styles.optIcon}>
                  <Icon name={v.icon} size={40} color={C.ink} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optName}>{v.name}</Text>
                  <Text style={styles.optMeta}>
                    {v.eta} min away · {clockIn(v.eta + tripMin)}
                  </Text>
                  <Text style={styles.optFits} numberOfLines={1}>
                    {ok ? v.fits : 'Too small for your items'}
                  </Text>
                </View>
                <Text style={styles.optPrice}>{money(estimatePrice(v, km, helpers, false))}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.extras}>
            <Pressable style={styles.payBtn} onPress={() => setPayIdx((payIdx + 1) % PAY.length)}>
              <Icon name={pay.icon} size={20} color={C.green} />
              <Text style={styles.payText}>{pay.label}</Text>
              <Icon name="chevron-right" size={18} color={C.ink} />
            </Pressable>
            <View style={styles.loaders}>
              <Icon name="account-group" size={18} color={C.ink} />
              <Text style={styles.loadersText}>Loaders</Text>
              <Stepper value={helpers} onChange={setHelpers} max={4} />
            </View>
          </View>
          {helpers ? <Text style={styles.helperNote}>{money(HELPER_PRICE)} per loader is included in the price</Text> : null}
          <Button title={`Choose ${vehicle.name}`} onPress={confirm} disabled={!fits} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: R.xl,
    borderTopRightRadius: R.xl,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  title: { fontSize: 20, fontWeight: '700', color: C.ink, textAlign: 'center' },
  route: { fontSize: 14, color: C.sub, textAlign: 'center', marginTop: 2, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: C.sub, marginBottom: 8 },
  opt: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: R.lg, borderWidth: 2, borderColor: 'transparent' },
  optOn: { borderColor: C.ink },
  optIcon: { width: 72, height: 56, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  optName: { fontSize: 18, fontWeight: '700', color: C.ink },
  optMeta: { fontSize: 14, color: C.ink, marginTop: 1 },
  optFits: { fontSize: 13, color: C.sub, marginTop: 1 },
  optPrice: { fontSize: 18, fontWeight: '700', color: C.ink, marginLeft: 8 },
  footer: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, marginHorizontal: -16, paddingHorizontal: 16, backgroundColor: '#fff' },
  extras: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  payBtn: { flexDirection: 'row', alignItems: 'center', height: 40 },
  payText: { fontSize: 16, fontWeight: '600', color: C.ink, marginHorizontal: 8 },
  loaders: { flexDirection: 'row', alignItems: 'center' },
  loadersText: { fontSize: 15, fontWeight: '600', color: C.ink, marginLeft: 6, marginRight: 10 },
  helperNote: { fontSize: 12, color: C.sub, marginTop: -4, marginBottom: 8 },
});
