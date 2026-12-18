import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Button, Chip, Header, Stepper, Toggle } from '../components/ui';
import { C, R, money } from '../theme';
import {
  CURRENT_LOCATION,
  PLACES,
  ITEMS,
  VEHICLES,
  HELPER_PRICE,
  STAIRS_PRICE,
  distanceKm,
  loadSummary,
  vehicleFits,
  estimatePrice,
  recommendVehicle,
  describeCart,
} from '../data';

const STEPS = ['Route', 'Items', 'Vehicle', 'Confirm'];
const WHEN = ['Now', 'In 2 hours', 'Tomorrow AM', 'Tomorrow PM'];
const PAY = [
  { id: 'card', label: 'Card', icon: 'credit-card-outline' },
  { id: 'cash', label: 'Cash', icon: 'cash' },
  { id: 'eft', label: 'Instant EFT', icon: 'bank-outline' },
];

export default function BookingFlow({ initialCart = {}, initialDropoff = null, onClose, onConfirm }) {
  const [step, setStep] = useState(0);
  const [pickup, setPickup] = useState(CURRENT_LOCATION);
  const [dropoff, setDropoff] = useState(initialDropoff);
  const [focus, setFocus] = useState(initialDropoff ? 'pickup' : 'dropoff');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState(initialCart);
  const [vehicleId, setVehicleId] = useState(null);
  const [helpers, setHelpers] = useState(0);
  const [stairs, setStairs] = useState(false);
  const [when, setWhen] = useState('Now');
  const [pay, setPay] = useState('card');
  const [note, setNote] = useState('');

  const km = distanceKm(pickup, dropoff);
  const load = loadSummary(cart);
  const recommended = recommendVehicle(load);
  const vehicle = VEHICLES.find((v) => v.id === vehicleId) || recommended;
  const total = estimatePrice(vehicle, km, helpers, stairs);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [CURRENT_LOCATION, ...PLACES];
    if (!q) return list;
    return list.filter((p) => (p.name + ' ' + p.area).toLowerCase().includes(q));
  }, [query]);

  const canNext =
    (step === 0 && pickup && dropoff && pickup.id !== dropoff.id) ||
    (step === 1 && load.count > 0) ||
    (step === 2 && vehicleFits(vehicle, load)) ||
    step === 3;

  const back = () => (step === 0 ? onClose() : setStep(step - 1));
  const next = () => {
    if (step < 3) {
      if (step === 1) setVehicleId(null); // re-recommend after items change
      setStep(step + 1);
      return;
    }
    onConfirm({
      id: String(Date.now()),
      pickup,
      dropoff,
      km,
      cart,
      itemsText: describeCart(cart),
      vehicle,
      helpers,
      stairs,
      when,
      pay,
      note,
      total,
      createdAt: new Date().toISOString(),
    });
  };

  const choosePlace = (p) => {
    if (focus === 'pickup') {
      setPickup(p);
      if (!dropoff) setFocus('dropoff');
    } else {
      setDropoff(p);
    }
    setQuery('');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header title={STEPS[step]} onBack={back} right={<Text style={styles.stepCount}>{step + 1}/4</Text>} />
        <View style={styles.progress}>
          {STEPS.map((s, i) => (
            <View key={s} style={[styles.progSeg, i <= step && { backgroundColor: C.primary }]} />
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {step === 0 && (
            <>
              <View style={styles.routeBox}>
                <RouteField
                  label="Pick up from"
                  value={pickup}
                  active={focus === 'pickup'}
                  onPress={() => setFocus('pickup')}
                  marker="dot"
                />
                <View style={styles.routeLine} />
                <RouteField
                  label="Drop off at"
                  value={dropoff}
                  active={focus === 'dropoff'}
                  onPress={() => setFocus('dropoff')}
                  marker="square"
                />
              </View>

              <View style={styles.searchBox}>
                <Icon name="magnify" size={20} color={C.sub} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={focus === 'pickup' ? 'Search pickup address' : 'Search drop-off address'}
                  placeholderTextColor={C.faint}
                  style={styles.searchInput}
                />
              </View>

              {results.map((p) => (
                <Pressable key={p.id} style={styles.placeRow} onPress={() => choosePlace(p)}>
                  <View style={styles.placeIcon}>
                    <Icon
                      name={p.id === 'current' ? 'crosshairs-gps' : 'map-marker-outline'}
                      size={18}
                      color={C.ink}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.placeName}>{p.name}</Text>
                    <Text style={styles.placeArea}>{p.area}</Text>
                  </View>
                </Pressable>
              ))}
            </>
          )}

          {step === 1 && (
            <>
              <Text style={styles.lead}>Add what you're mooving. We'll match the right vehicle.</Text>
              <LoadMeter load={load} />
              <View style={styles.grid}>
                {ITEMS.map((item) => {
                  const q = cart[item.id] || 0;
                  return (
                    <View key={item.id} style={[styles.itemCard, q > 0 && styles.itemCardOn]}>
                      <Icon name={item.icon} size={30} color={q > 0 ? C.primaryDark : C.ink} />
                      <Text style={styles.itemName}>{item.name}</Text>
                      {item.bulk ? <Text style={styles.bulkTag}>per load</Text> : null}
                      <View style={{ marginTop: 10 }}>
                        <Stepper value={q} onChange={(v) => setCart({ ...cart, [item.id]: v })} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          )}

          {step === 2 && (
            <>
              <Text style={styles.lead}>
                {Math.round(km)} km · {describeCart(cart)}
              </Text>
              {VEHICLES.map((v) => {
                const fits = vehicleFits(v, load);
                const selected = v.id === vehicle.id;
                return (
                  <Pressable
                    key={v.id}
                    disabled={!fits}
                    onPress={() => setVehicleId(v.id)}
                    style={[styles.vehRow, selected && styles.vehRowOn, !fits && { opacity: 0.45 }]}
                  >
                    <View style={[styles.vehIcon, selected && { backgroundColor: C.primary }]}>
                      <Icon name={v.icon} size={30} color={selected ? '#fff' : C.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.vehName}>{v.name}</Text>
                        {v.id === recommended.id ? (
                          <View style={styles.bestTag}>
                            <Text style={styles.bestText}>BEST FIT</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.vehBlurb}>{fits ? v.blurb : "Won't fit this load"}</Text>
                    </View>
                    <Text style={styles.vehPrice}>{money(estimatePrice(v, km, helpers, stairs))}</Text>
                  </Pressable>
                );
              })}

              <Text style={styles.section}>Extras</Text>
              <View style={styles.extraRow}>
                <Icon name="account-group-outline" size={24} color={C.ink} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.extraTitle}>Loaders</Text>
                  <Text style={styles.extraSub}>{money(HELPER_PRICE)} each, they load and offload</Text>
                </View>
                <Stepper value={helpers} onChange={setHelpers} max={4} />
              </View>
              <View style={styles.extraRow}>
                <Icon name="stairs" size={24} color={C.ink} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.extraTitle}>Stairs or no lift</Text>
                  <Text style={styles.extraSub}>+{money(STAIRS_PRICE)} for carrying up/down floors</Text>
                </View>
                <Toggle value={stairs} onChange={setStairs} />
              </View>

              <Text style={styles.section}>When</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {WHEN.map((w) => (
                  <Chip
                    key={w}
                    label={w}
                    icon={w === 'Now' ? 'lightning-bolt' : 'calendar-clock'}
                    active={when === w}
                    onPress={() => setWhen(w)}
                  />
                ))}
              </ScrollView>
            </>
          )}

          {step === 3 && (
            <>
              <View style={styles.summary}>
                <SumRow icon="circle-slice-8" label="Pickup" value={`${pickup.name}, ${pickup.area}`} />
                <SumRow icon="square-rounded" label="Drop-off" value={`${dropoff.name}, ${dropoff.area}`} />
                <SumRow icon="package-variant" label="Items" value={describeCart(cart)} />
                <SumRow icon={vehicle.icon} label="Vehicle" value={vehicle.name} />
                <SumRow
                  icon="account-group-outline"
                  label="Loaders"
                  value={helpers ? `${helpers} loader${helpers > 1 ? 's' : ''}` : 'None, I will help'}
                />
                <SumRow icon="clock-outline" label="When" value={when} />
              </View>

              <View style={styles.breakdown}>
                <Line label={`${vehicle.name} base`} value={money(vehicle.base)} />
                <Line label={`Distance (${Math.round(km)} km)`} value={money(vehicle.perKm * km)} />
                {helpers ? <Line label={`Loaders ×${helpers}`} value={money(helpers * HELPER_PRICE)} /> : null}
                {stairs ? <Line label="Stairs" value={money(STAIRS_PRICE)} /> : null}
                <View style={styles.divider} />
                <Line label="Total" value={money(total)} bold />
              </View>

              <Text style={styles.section}>Pay with</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {PAY.map((p) => (
                  <Chip key={p.id} label={p.label} icon={p.icon} active={pay === p.id} onPress={() => setPay(p.id)} />
                ))}
              </ScrollView>

              <Text style={styles.section}>Note for driver</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Gate code, parking, fragile items…"
                placeholderTextColor={C.faint}
                multiline
                style={styles.note}
              />
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step >= 2 ? (
            <View style={styles.footTotal}>
              <Text style={styles.footLabel}>Estimated total</Text>
              <Text style={styles.footValue}>{money(total)}</Text>
            </View>
          ) : null}
          <Button
            title={step === 3 ? `Book ${vehicle.name}` : 'Continue'}
            icon={step === 3 ? 'check-circle-outline' : null}
            onPress={next}
            disabled={!canNext}
            style={{ flex: 1 }}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RouteField({ label, value, active, onPress, marker }) {
  return (
    <Pressable onPress={onPress} style={[styles.routeField, active && styles.routeFieldOn]}>
      <View
        style={[
          marker === 'dot' ? styles.mDot : styles.mSquare,
          { backgroundColor: marker === 'dot' ? C.ink : C.primary },
        ]}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.routeLabel}>{label}</Text>
        <Text style={[styles.routeValue, !value && { color: C.faint }]} numberOfLines={1}>
          {value ? `${value.name}, ${value.area}` : 'Choose a place'}
        </Text>
      </View>
    </Pressable>
  );
}

function LoadMeter({ load }) {
  const max = VEHICLES[VEHICLES.length - 1].capacity;
  const pct = Math.min(1, load.units / max);
  const v = recommendVehicle(load);
  return (
    <View style={styles.meter}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={styles.meterLabel}>
          {load.count ? `${load.count} item${load.count > 1 ? 's' : ''}` : 'Nothing added yet'}
        </Text>
        {load.count ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon name={v.icon} size={16} color={C.mint} />
            <Text style={styles.meterFit}> Fits a {v.name.toLowerCase()}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${Math.max(pct * 100, load.count ? 6 : 0)}%` }]} />
      </View>
    </View>
  );
}

function SumRow({ icon, label, value }) {
  return (
    <View style={styles.sumRow}>
      <Icon name={icon} size={20} color={C.sub} style={{ width: 28 }} />
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={styles.sumValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function Line({ label, value, bold }) {
  return (
    <View style={styles.line}>
      <Text style={[styles.lineLabel, bold && styles.lineBold]}>{label}</Text>
      <Text style={[styles.lineValue, bold && styles.lineBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  stepCount: { color: C.sub, fontWeight: '700' },
  progress: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 6 },
  progSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.line, marginHorizontal: 3 },
  body: { padding: 16, paddingBottom: 40 },
  lead: { fontSize: 15, color: C.sub, marginBottom: 14, lineHeight: 21 },
  routeBox: {
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 8,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  routeField: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: R.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  routeFieldOn: { borderColor: C.ink, backgroundColor: C.bg },
  routeLine: { position: 'absolute', left: 25, top: 40, width: 2, height: 36, backgroundColor: C.line },
  mDot: { width: 12, height: 12, borderRadius: 6, marginRight: 14 },
  mSquare: { width: 12, height: 12, borderRadius: 3, marginRight: 14 },
  routeLabel: { fontSize: 12, color: C.sub, fontWeight: '600' },
  routeValue: { fontSize: 16, color: C.ink, fontWeight: '700', marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.md,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 6,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 16, color: C.ink },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  placeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  placeName: { fontSize: 15, fontWeight: '700', color: C.ink },
  placeArea: { fontSize: 13, color: C.sub },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  itemCard: {
    width: '48.5%',
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: C.line,
    alignItems: 'flex-start',
  },
  itemCardOn: { borderColor: C.primary, backgroundColor: '#FFF8F5' },
  itemName: { fontSize: 15, fontWeight: '700', color: C.ink, marginTop: 8 },
  bulkTag: { fontSize: 11, color: C.sub, marginTop: 2 },
  meter: {
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  meterLabel: { fontWeight: '700', color: C.ink },
  meterFit: { color: C.mint, fontWeight: '700' },
  meterTrack: { height: 10, borderRadius: 5, backgroundColor: C.bg, overflow: 'hidden' },
  meterFill: { height: 10, borderRadius: 5, backgroundColor: C.primary },
  vehRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: C.line,
  },
  vehRowOn: { borderColor: C.ink },
  vehIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  vehName: { fontSize: 16, fontWeight: '800', color: C.ink },
  vehBlurb: { fontSize: 13, color: C.sub, marginTop: 2 },
  vehPrice: { fontSize: 16, fontWeight: '800', color: C.ink },
  bestTag: { backgroundColor: C.mintSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 },
  bestText: { fontSize: 10, fontWeight: '800', color: C.mint, letterSpacing: 0.5 },
  section: { fontSize: 13, fontWeight: '800', color: C.sub, letterSpacing: 0.6, marginTop: 20, marginBottom: 10, textTransform: 'uppercase' },
  extraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  extraTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  extraSub: { fontSize: 12, color: C.sub, marginTop: 2 },
  summary: { backgroundColor: '#fff', borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line },
  sumRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
  sumLabel: { width: 76, fontSize: 14, color: C.sub, fontWeight: '600' },
  sumValue: { flex: 1, fontSize: 14, color: C.ink, fontWeight: '700' },
  breakdown: { backgroundColor: '#fff', borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line, marginTop: 12 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  lineLabel: { color: C.sub, fontSize: 14 },
  lineValue: { color: C.ink, fontSize: 14, fontWeight: '600' },
  lineBold: { color: C.ink, fontSize: 17, fontWeight: '800' },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 6 },
  note: {
    backgroundColor: '#fff',
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    minHeight: 80,
    padding: 12,
    fontSize: 15,
    color: C.ink,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  footTotal: { marginRight: 14 },
  footLabel: { fontSize: 12, color: C.sub },
  footValue: { fontSize: 20, fontWeight: '800', color: C.ink },
});
