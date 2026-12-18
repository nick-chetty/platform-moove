import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { Button } from '../components/ui';
import { C, R, shadow, money } from '../theme';
import { DRIVERS, randomPick } from '../data';

// Simulated trip lifecycle so you can test the full experience on your phone.
const STAGES = ['searching', 'assigned', 'arriving', 'loading', 'transit', 'delivered'];
const DURATION = { searching: 4500, assigned: 3000, arriving: 9000, loading: 6000, transit: 11000 };

const COPY = {
  searching: { title: 'Finding your driver…', sub: 'Pinging vehicles nearby' },
  assigned: { title: 'Driver confirmed', sub: 'Getting ready to head your way' },
  arriving: { title: 'On the way to pickup', sub: 'Have your items ready at the door' },
  loading: { title: 'Loading up', sub: 'Your items are going on board' },
  transit: { title: 'Mooving', sub: 'Your items are on the road' },
  delivered: { title: 'Delivered!', sub: 'Everything arrived safely' },
};

const lerp = (a, b, t) => ({ lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t });

export default function TripScreen({ trip, onDone, onCancel }) {
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState('searching');
  const [progress, setProgress] = useState(0);
  const [rating, setRating] = useState(5);
  const driver = useMemo(() => randomPick(DRIVERS), []);
  const start = useMemo(
    () => ({ lat: trip.pickup.lat + 0.03, lng: trip.pickup.lng - 0.025 }),
    [trip.pickup]
  );

  useEffect(() => {
    if (stage === 'delivered') return undefined;
    const began = Date.now();
    const d = DURATION[stage];
    const t = setInterval(() => {
      const p = Math.min(1, (Date.now() - began) / d);
      setProgress(p);
      if (p >= 1) {
        clearInterval(t);
        setProgress(0);
        setStage(STAGES[STAGES.indexOf(stage) + 1]);
      }
    }, 250);
    return () => clearInterval(t);
  }, [stage]);

  let vehiclePos = null;
  if (stage === 'assigned') vehiclePos = start;
  if (stage === 'arriving') vehiclePos = lerp(start, trip.pickup, progress);
  if (stage === 'loading') vehiclePos = trip.pickup;
  if (stage === 'transit') vehiclePos = lerp(trip.pickup, trip.dropoff, progress);
  if (stage === 'delivered') vehiclePos = trip.dropoff;

  const stageIdx = STAGES.indexOf(stage);
  const eta =
    stage === 'arriving'
      ? Math.max(1, Math.round(12 * (1 - progress)))
      : stage === 'transit'
      ? Math.max(1, Math.round(trip.km * 1.6 * (1 - progress)))
      : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={trip.pickup} dropoff={trip.dropoff} vehiclePos={vehiclePos} vehicleIcon={trip.vehicle.icon} bottomPad={380} />

      {eta ? (
        <View style={[styles.etaPill, { top: insets.top + 12 }]}>
          <Text style={styles.etaNum}>{eta} min</Text>
          <Text style={styles.etaSub}>{stage === 'arriving' ? 'to pickup' : 'to drop-off'}</Text>
        </View>
      ) : null}

      <View style={[styles.sheet, shadow, { paddingBottom: 20 + insets.bottom }]}>
        <View style={styles.grabber} />

        {stage === 'searching' ? <Searching vehicle={trip.vehicle} /> : null}

        <Text style={styles.title}>{COPY[stage].title}</Text>
        <Text style={styles.sub}>{COPY[stage].sub}</Text>

        {stage !== 'searching' ? (
          <>
            <Timeline idx={stageIdx} />
            <View style={styles.driverCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{driver.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.driverName}>{driver.name}</Text>
                <Text style={styles.driverMeta}>
                  ★ {driver.rating} · {driver.trips} mooves
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.plate}>{driver.plate}</Text>
                <Text style={styles.driverMeta}>{trip.vehicle.name}</Text>
              </View>
            </View>
          </>
        ) : null}

        {stage === 'delivered' ? (
          <>
            <Text style={styles.rateLabel}>Rate {driver.name.split(' ')[0]}</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                  <Icon name={n <= rating ? 'star' : 'star-outline'} size={38} color={C.sun} />
                </Pressable>
              ))}
            </View>
            <Button
              title={`Done · ${money(trip.total)}`}
              onPress={() => onDone({ ...trip, driver, rating, status: 'Delivered' })}
            />
          </>
        ) : (
          <View style={styles.actions}>
            {stageIdx >= 1 ? (
              <>
                <Action icon="phone" label="Call" />
                <Action icon="message-text-outline" label="Message" />
                <Action icon="shield-check-outline" label="Safety" />
              </>
            ) : null}
            {stageIdx <= 2 ? (
              <Action icon="close" label="Cancel" danger onPress={() => onCancel({ ...trip, status: 'Cancelled' })} />
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}

function Searching({ vehicle }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.6] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  return (
    <View style={styles.searchWrap}>
      <Animated.View style={[styles.ring, { transform: [{ scale }], opacity }]} />
      <View style={styles.searchCore}>
        <Icon name={vehicle.icon} size={30} color="#fff" />
      </View>
    </View>
  );
}

const TL = [
  { key: 'assigned', icon: 'account-check-outline' },
  { key: 'arriving', icon: 'map-marker-path' },
  { key: 'loading', icon: 'package-variant' },
  { key: 'transit', icon: 'truck-fast-outline' },
  { key: 'delivered', icon: 'flag-checkered' },
];

function Timeline({ idx }) {
  return (
    <View style={styles.tl}>
      {TL.map((s, i) => {
        const done = STAGES.indexOf(s.key) <= idx;
        return (
          <React.Fragment key={s.key}>
            {i > 0 ? <View style={[styles.tlBar, done && { backgroundColor: C.primary }]} /> : null}
            <View style={[styles.tlDot, done && { backgroundColor: C.primary }]}>
              <Icon name={s.icon} size={16} color={done ? '#fff' : C.faint} />
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

function Action({ icon, label, onPress, danger }) {
  return (
    <Pressable onPress={onPress} style={styles.action}>
      <View style={[styles.actionIcon, danger && { backgroundColor: '#FDECEC' }]}>
        <Icon name={icon} size={22} color={danger ? C.danger : C.ink} />
      </View>
      <Text style={[styles.actionLabel, danger && { color: C.danger }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  etaPill: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: C.ink,
    borderRadius: R.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  etaNum: { color: '#fff', fontSize: 18, fontWeight: '800' },
  etaSub: { color: '#B9B9C2', fontSize: 13, marginLeft: 6 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: R.xl,
    borderTopRightRadius: R.xl,
    padding: 20,
    paddingTop: 10,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 14 },
  title: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4 },
  sub: { fontSize: 15, color: C.sub, marginTop: 4, marginBottom: 16 },
  searchWrap: { alignSelf: 'center', width: 110, height: 110, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: C.primary },
  searchCore: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  tl: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  tlDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  tlBar: { flex: 1, height: 3, backgroundColor: C.line, marginHorizontal: 4, borderRadius: 2 },
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: R.lg, padding: 14, marginBottom: 14 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '800' },
  driverName: { fontSize: 16, fontWeight: '800', color: C.ink },
  driverMeta: { fontSize: 13, color: C.sub, marginTop: 2 },
  plate: { fontSize: 14, fontWeight: '800', color: C.ink, backgroundColor: C.sunSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  actions: { flexDirection: 'row', justifyContent: 'space-around' },
  action: { alignItems: 'center', width: 72 },
  actionIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { marginTop: 6, fontSize: 12, fontWeight: '700', color: C.ink },
  rateLabel: { fontSize: 15, fontWeight: '700', color: C.ink, textAlign: 'center' },
  stars: { flexDirection: 'row', justifyContent: 'center', marginVertical: 12 },
});
