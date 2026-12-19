import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions, ActivityIndicator, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { Button, Notice, Pill, RoundButton, Stepper, Grabber } from '../components/ui';
import { C, R, shadow, rands, clockIn } from '../theme';
import { ITEMS, loadSummary, vehicleFits, recommendVehicle, whyNotFits } from '../data';
import { TERMS_URL, addressOf, decodePolyline, fn } from '../lib/api';
import { openCheckout, paymentReturnUrl } from '../lib/payments';
import { useApp } from '../state';

const ITEM_PILLS = ['couch', 'bed', 'fridge', 'washer', 'wardrobe', 'boxes', 'rubble', 'garden', 'car', 'motorbike'];
const SHEET = 0.62;

export default function ChooseScreen({ pickup, dropoff, initialVehicleId, initialHelpers = 0, onBack, onBooked, onNeedEmail }) {
  const insets = useSafeAreaInsets();
  const { vehicles, profile } = useApp();
  const [vehicleId, setVehicleId] = useState(initialVehicleId || vehicles[0]?.id);
  const [cart, setCart] = useState({});
  const [helpers, setHelpers] = useState(initialHelpers);
  const [pay, setPay] = useState('card');
  const [quote, setQuote] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState(null);

  // Prices come from the server (same maths it uses when you book).
  useEffect(() => {
    let alive = true;
    setLoadingQuote(true);
    const t = setTimeout(async () => {
      try {
        const q = await fn('quote', { pickup, dropoff, helpers });
        if (alive) { setQuote(q); setError(null); }
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setLoadingQuote(false);
      }
    }, 250);
    return () => { alive = false; clearTimeout(t); };
  }, [pickup, dropoff, helpers]);

  const route = useMemo(() => decodePolyline(quote?.route?.polyline), [quote]);
  const load = loadSummary(cart);
  const vehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];
  const optionFor = (id) => quote?.options?.find((o) => o.vehicle_type === id);
  const selected = vehicle ? optionFor(vehicle.id) : null;
  const tripMin = quote?.route?.duration_min ?? 0;
  const towing = !!vehicle?.tow;

  // A tow needs no loaders.
  useEffect(() => { if (towing && helpers) setHelpers(0); }, [towing]);

  // On demand: a vehicle can only be booked when a driver is free for it right now.
  const freeNow = (v) => (optionFor(v.id)?.free_drivers ?? 0) > 0;
  const bookable = (v, l = load) => vehicleFits(v, l) && freeNow(v);
  const best = (l) => vehicles.find((v) => bookable(v, l)) || recommendVehicle(l, vehicles);

  // Once availability is in, move off a vehicle nobody is free for.
  useEffect(() => {
    if (quote && vehicle && !bookable(vehicle)) setVehicleId(best(load).id);
  }, [quote]); // eslint-disable-line react-hooks/exhaustive-deps

  // Card only unless cash is switched on in settings.
  useEffect(() => {
    if (quote && !quote.cash_enabled && pay === 'cash') setPay('card');
  }, [quote]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleItem = (id) => {
    const next = { ...cart, [id]: cart[id] ? 0 : 1 };
    setCart(next);
    const nl = loadSummary(next);
    if (nl.count && vehicle && !bookable(vehicle, nl)) setVehicleId(best(nl).id);
  };

  const book = async () => {
    if (pay === 'card' && !profile?.email) {
      setError('Add your email in Account to pay by card (Paystack sends the receipt there).');
      onNeedEmail && onNeedEmail();
      return;
    }
    setBooking(true);
    setError(null);
    try {
      const { booking: b } = await fn('create-booking', {
        pickup: { lat: pickup.lat, lng: pickup.lng, address: addressOf(pickup) },
        dropoff: { lat: dropoff.lat, lng: dropoff.lng, address: addressOf(dropoff) },
        vehicle_type: vehicle.id,
        helpers,
        items: cart,
        payment_method: pay,
        return_url: paymentReturnUrl(),
      });
      if (b.payment_method === 'card' && b.paystack_auth_url) await openCheckout(b.paystack_auth_url);
      onBooked(b.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBooking(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={pickup} dropoff={dropoff} route={route} bottomPad={Dimensions.get('window').height * SHEET + 10} />
      <RoundButton icon="arrow-left" onPress={onBack} style={{ position: 'absolute', top: insets.top + 8, left: 16 }} />

      <View style={[styles.sheet, shadow, { height: `${SHEET * 100}%` }]}>
        <Grabber />
        <Text style={styles.title}>Choose your Mooovv</Text>
        <Text style={styles.route} numberOfLines={1}>
          {dropoff.name}
          {quote ? ` · ${quote.route.distance_km} km · ${quote.route.duration_min} min` : ''}
        </Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>What are you moving? (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: 16 }}>
              {ITEM_PILLS.map((id) => {
                const it = ITEMS.find((i) => i.id === id);
                return <Pill key={id} label={it.name} icon={it.icon} active={!!cart[id]} onPress={() => toggleItem(id)} />;
              })}
            </View>
          </ScrollView>

          {vehicles.map((v) => {
            const fitsLoad = vehicleFits(v, load);
            const ok = fitsLoad && (!quote || freeNow(v));
            const on = v.id === vehicle?.id;
            const o = optionFor(v.id);
            return (
              <Pressable key={v.id} disabled={!ok} onPress={() => setVehicleId(v.id)} style={[styles.opt, on && styles.optOn, !ok && { opacity: 0.35 }]}>
                <View style={styles.optIcon}>
                  <Icon name={v.icon} size={40} color={C.ink} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optName}>{v.name}</Text>
                  <Text style={styles.optMeta}>
                    {o?.eta_min != null ? `${o.eta_min} min away · drop-off ${clockIn(o.eta_min + tripMin)}` : quote ? 'None free nearby right now' : ' '}
                  </Text>
                  <Text style={styles.optFits} numberOfLines={1}>{!fitsLoad ? whyNotFits(v, load) : v.fits}</Text>
                </View>
                {o ? <Text style={styles.optPrice}>{rands(o.price_cents)}</Text> : loadingQuote ? <ActivityIndicator color={C.faint} /> : null}
              </Pressable>
            );
          })}
          {selected?.peak_pct ? (
            <View style={styles.peak}>
              <Icon name="trending-up" size={16} color={C.brand} />
              <Text style={styles.peakText}>{selected.peak_name}: prices are {selected.peak_pct}% higher right now</Text>
            </View>
          ) : null}
          <Text style={styles.feeNote}>No driver, no charge: if nobody accepts, your payment is refunded in full. You can cancel free any time before loading starts.</Text>
          {selected?.waiting_fee_cents ? (
            <Text style={styles.feeNote}>Includes a {rands(selected.waiting_fee_cents)} waiting fee for loading and offloading, however long it takes.</Text>
          ) : null}
          <Text style={styles.feeNote}>
            Drivers are verified, independent operators. Mooovv connects you, and the move is between you and your driver. Items worth over R25 000 need your own insurance.{' '}
            <Text style={{ fontWeight: '700', color: C.ink, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(TERMS_URL)}>Terms</Text>
          </Text>
          {error ? <Notice tone="error" text={error} style={{ marginTop: 8 }} /> : null}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.extras}>
            <View style={styles.payToggle}>
              {(quote?.cash_enabled ? [['cash', 'cash', 'Cash'], ['card', 'credit-card-outline', 'Card']] : [['card', 'credit-card-outline', 'Card']]).map(([id, icon, label]) => (
                <Pressable key={id} onPress={() => setPay(id)} style={[styles.payOpt, pay === id && styles.payOn]}>
                  <Icon name={icon} size={18} color={pay === id ? '#fff' : C.ink} />
                  <Text style={[styles.payText, pay === id && { color: '#fff' }]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            {towing ? null : (
              <View style={styles.loaders}>
                <Icon name="account-group" size={18} color={C.ink} />
                <Text style={styles.loadersText}>Loaders</Text>
                <Stepper value={helpers} onChange={setHelpers} max={4} />
              </View>
            )}
          </View>
          <Button
            title={!selected ? 'Getting prices…' : freeNow(vehicle) ? `Book ${vehicle.name} · ${rands(selected.price_cents)}` : 'No drivers free right now'}
            onPress={book}
            disabled={!selected || !bookable(vehicle) || loadingQuote}
            loading={booking}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  feeNote: { fontSize: 13, color: C.sub, marginTop: 6, marginHorizontal: 4 },
  peak: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.md, paddingHorizontal: 12, paddingVertical: 8, marginTop: 8 },
  peakText: { marginLeft: 8, fontSize: 13, fontWeight: '700', color: C.ink, flex: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: 16, paddingTop: 10 },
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
  payToggle: { flexDirection: 'row', backgroundColor: C.tile, borderRadius: R.pill, padding: 3 },
  payOpt: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 34, borderRadius: R.pill },
  payOn: { backgroundColor: C.ink },
  payText: { marginLeft: 6, fontSize: 14, fontWeight: '600', color: C.ink },
  loaders: { flexDirection: 'row', alignItems: 'center' },
  loadersText: { fontSize: 15, fontWeight: '600', color: C.ink, marginLeft: 6, marginRight: 8 },
});
