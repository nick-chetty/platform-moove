import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Linking, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../../components/MooveMap';
import { Button, Grabber, Notice } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { DRIVER_LIVE, TERMS_URL, decodePolyline, haversineKm, intlPhone, placeFromBooking, rpc } from '../../lib/api';
import { watchPosition } from '../../lib/device';
import { startDriverTracking, stopDriverTracking } from '../../lib/backgroundLocation';
import { describeItems } from '../../data';
import { usePolling } from '../../hooks';
import { useApp } from '../../state';
import { pickAndUpload } from './DriverSignup';
import { C, R, shadow, rands } from '../../theme';

// What the driver does at each stage, and which status the button moves the job to.
const STEP = {
  accepted: { label: 'Head to pickup', btn: "I've arrived", next: 'arrived', to: 'pickup' },
  arrived: { label: 'Meet the customer', btn: 'Start loading', next: 'loading', to: 'pickup' },
  loading: { label: 'Load the items', btn: 'Loaded, start trip', next: 'in_transit', to: 'dropoff' },
  in_transit: { label: 'Drive to drop-off', btn: 'Complete delivery', next: 'delivered', to: 'dropoff' },
};

export default function DriverHome() {
  const insets = useSafeAreaInsets();
  const { driver, setDriver, userId, vehicles } = useApp();
  const vehicle = vehicles.find((v) => v.id === driver.vehicle_type);
  const online = driver.online;

  const [pos, setPos] = useState(null);
  const [offer, setOffer] = useState(null);
  const [offerSecs, setOfferSecs] = useState(20);
  const [now, setNow] = useState(Date.now());
  const firstSeen = useRef({});
  const offerSecsRef = useRef(20);
  offerSecsRef.current = offerSecs;
  const [job, setJob] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [balance, setBalance] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const lastSent = useRef(0);

  const loadBalance = useCallback(() => rpc('driver_balance').then(setBalance).catch(() => {}), []);

  // Resume an unfinished job after the app restarts.
  useEffect(() => {
    loadBalance();
    supabase.from('bookings').select('*').eq('driver_id', userId).in('status', DRIVER_LIVE).limit(1).maybeSingle()
      .then(({ data }) => data && setJob(data));
  }, [userId, loadBalance]);

  // Track location while online (or on a job) and share it.
  useEffect(() => {
    if (!online && !job) {
      stopDriverTracking();
      return undefined;
    }
    let sub;
    let alive = true;
    // Background GPS keeps the customer's map live while the driver navigates in another app.
    // If the driver says no to "Allow all the time", the app still sends GPS while it's open.
    let background = false;
    startDriverTracking()
      .then((on) => {
        background = on;
        if (!on && alive) setToast({ text: 'Keep Mooovv open while you drive so customers can track you', tone: 'error' });
      })
      .catch((e) => setError(e.message));
    watchPosition((p) => {
      setPos(p);
      const now = Date.now();
      if (!background && now - lastSent.current > 5000) {
        lastSent.current = now;
        rpc('update_location', { p_lat: p.lat, p_lng: p.lng, p_heading: p.heading }).catch(() => {});
      }
    })
      .then((s) => { if (alive) sub = s; else s.remove(); })
      .catch((e) => setError(e.message));
    return () => { alive = false; sub && sub.remove(); };
  }, [online, !!job]); // eslint-disable-line react-hooks/exhaustive-deps

  // How long a driver gets to accept an offer (set in the settings table).
  useEffect(() => {
    supabase.from('settings').select('offer_seconds').eq('id', 1).maybeSingle()
      .then(({ data }) => data?.offer_seconds && setOfferSecs(data.offer_seconds));
  }, []);

  // The job the system is offering me: the database offers each request to the nearest
  // free driver, and row-level security only returns a request while it's offered to me.
  const loadRequests = useCallback(async () => {
    const { data } = await supabase.from('bookings').select('*').eq('status', 'requested').limit(1).maybeSingle();
    if (data && !firstSeen.current[data.id]) firstSeen.current[data.id] = Date.now();
    // Already timed out on this phone: wait for the server to pass it on, don't show it again.
    const stale = data && Date.now() > firstSeen.current[data.id] + offerSecsRef.current * 1000;
    setOffer(stale ? null : data ?? null);
  }, []);

  useEffect(() => {
    if (!online || job) { setOffer(null); return undefined; }
    loadRequests();
    const ch = supabase
      .channel(`requests-${driver.vehicle_type}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: `vehicle_type=eq.${driver.vehicle_type}` }, loadRequests)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [online, job, driver.vehicle_type, loadRequests]);
  usePolling(loadRequests, 5000, online && !job);

  // Countdown, timed from when this phone first saw the offer (phone clocks can be off).
  const deadline = offer ? firstSeen.current[offer.id] + offerSecs * 1000 : 0;
  const secsLeft = offer ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
  useEffect(() => {
    if (!offer) return undefined;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [offer?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (offer && secsLeft === 0) { setOffer(null); setToast({ text: 'Offer passed to the next driver', tone: 'error' }); }
  }, [offer, secsLeft]);

  // Watch the current job (customer may cancel).
  const jobId = job?.id;
  useEffect(() => {
    if (!jobId) { setCustomer(null); return undefined; }
    supabase.from('profiles').select('full_name, phone').eq('id', job.customer_id).maybeSingle().then(({ data }) => setCustomer(data));
    const ch = supabase
      .channel(`job-${jobId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bookings', filter: `id=eq.${jobId}` }, (p) => {
        if (p.new.status === 'cancelled') {
          setJob(null);
          setToast({ text: 'The customer cancelled this job', tone: 'error' });
        } else setJob(p.new);
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [jobId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const run = async (f) => {
    setBusy(true);
    setError(null);
    try { await f(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const goOnline = (on) => run(async () => setDriver(await rpc('set_online', { p_online: on })));
  const toggleOnline = () => {
    // Drivers who signed up before the driver terms existed agree once before going online.
    if (!online && !driver.driver_terms_accepted_at) {
      Alert.alert(
        'Driver terms',
        "You're an independent operator. You carry your own risk and insurance for your vehicle, the goods you move and anyone you bring to help. Mooovv connects you with customers.",
        [
          { text: 'Read terms', onPress: () => Linking.openURL(`${TERMS_URL}#drivers`) },
          { text: 'Cancel', style: 'cancel' },
          { text: 'I agree', onPress: () => run(async () => {
            await rpc('accept_driver_terms');
            setDriver({ ...driver, ...(await rpc('set_online', { p_online: true })) });
          }) },
        ],
      );
      return;
    }
    goOnline(!online);
  };

  const request = offer && secsLeft > 0 ? offer : null;

  const accept = () => run(async () => {
    try {
      setJob(await rpc('accept_booking', { p_booking: request.id }));
      setOffer(null);
    } catch (e) {
      setOffer(null);
      throw e;
    }
  });

  const decline = () => run(async () => {
    const id = request.id;
    setOffer(null);
    await rpc('decline_booking', { p_booking: id }).catch(() => {});
  });

  const advance = () => run(async () => {
    const step = STEP[job.status];
    const updated = await rpc('advance_booking', { p_booking: job.id, p_status: step.next });
    if (updated.status === 'delivered') {
      setJob(null);
      setToast({ text: job.payment_method === 'cash' ? `Done! Collect ${rands(job.price_cents)} cash` : `+${rands(job.driver_payout_cents)} earned`, tone: 'good' });
      loadBalance();
    } else setJob(updated);
  });

  // A photo of the load before driving off, and another at drop-off. The customer sees both.
  const photoKind = job?.status === 'loading' && !job.pickup_photo_path ? 'pickup'
    : job?.status === 'in_transit' && !job.dropoff_photo_path ? 'dropoff' : null;
  const takePhoto = () => run(async () => {
    const r = await pickAndUpload(userId, `${job.id}-${photoKind}`, true, 'job-photos');
    if (!r) return;
    setJob(await rpc('set_job_photo', { p_booking: job.id, p_kind: photoKind, p_path: r.path }));
  });

  const handBack = () => Alert.alert('Hand this job back?', 'It goes to the next nearest driver.', [
    { text: 'Keep it', style: 'cancel' },
    { text: 'Hand back', style: 'destructive', onPress: () => run(async () => { await rpc('release_booking', { p_booking: job.id }); setJob(null); }) },
  ]);

  const navigate = () => {
    const p = placeFromBooking(job, STEP[job.status].to);
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving`);
  };

  const shown = job || request;
  const route = useMemo(() => decodePolyline(shown?.route_polyline), [shown?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const step = job ? STEP[job.status] : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap
        pickup={shown ? placeFromBooking(shown, 'pickup') : null}
        dropoff={shown ? placeFromBooking(shown, 'dropoff') : null}
        route={route}
        vehiclePos={pos}
        vehicleIcon={vehicle?.icon}
        center={pos}
        followVehicle={!!job}
        bottomPad={380}
      />

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <View style={[styles.earn, shadow]}>
          <Text style={styles.earnLabel}>Balance</Text>
          <Text style={[styles.earnValue, balance < 0 && { color: C.danger }]}>{balance == null ? '…' : rands(balance)}</Text>
        </View>
        <Pressable onPress={job ? undefined : toggleOnline} style={[styles.onlineBtn, { backgroundColor: online ? C.green : C.ink }]}>
          <View style={[styles.onlineDot, { backgroundColor: online ? '#fff' : C.faint }]} />
          <Text style={styles.onlineText}>{online ? 'Online' : 'Offline'}</Text>
        </Pressable>
      </View>

      {toast ? (
        <View style={[styles.toast, { top: insets.top + 80, backgroundColor: toast.tone === 'error' ? C.danger : C.green }]}>
          <Text style={styles.toastText}>{toast.text}</Text>
        </View>
      ) : null}

      <View style={[styles.sheet, shadow, { paddingBottom: 16 }]}>
        <Grabber />
        {!online && !job ? (
          <Pressable onPress={toggleOnline} style={styles.go} disabled={busy}>
            <Text style={styles.goText}>GO</Text>
          </Pressable>
        ) : null}

        {job ? (
          <>
            <Text style={styles.kicker}>{job.payment_method === 'cash' ? `CASH · COLLECT ${rands(job.price_cents)}` : `CARD · PAID · YOU GET ${rands(job.driver_payout_cents)}`}</Text>
            <Text style={styles.title}>{step.label}</Text>
            <JobRoute b={job} active={step.to} />
            <View style={styles.metaRow}>
              <Meta icon="account" text={customer?.full_name || 'Customer'} />
              {job.helpers ? <Meta icon="account-group" text={`${job.helpers} loader${job.helpers > 1 ? 's' : ''}`} /> : null}
              {describeItems(job.items) ? <Meta icon="package-variant" text={describeItems(job.items)} /> : null}
            </View>
            {job.note ? <Notice text={`Note: ${job.note}`} style={{ marginBottom: 10 }} /> : null}
            <View style={styles.quick}>
              <Quick icon="navigation-variant" label="Navigate" onPress={navigate} />
              {customer?.phone ? <Quick icon="phone" label="Call" onPress={() => Linking.openURL(`tel:${intlPhone(customer.phone)}`)} /> : null}
              {['accepted', 'arrived'].includes(job.status) ? <Quick icon="undo" label="Hand back" onPress={handBack} /> : null}
            </View>
            {photoKind ? (
              <>
                <Notice text={photoKind === 'pickup' ? 'Photograph the load on the vehicle before you drive. The customer sees it too.' : 'Photograph the items where you dropped them off. The customer sees it too.'} style={{ marginBottom: 10 }} />
                <Button title={photoKind === 'pickup' ? 'Take a photo of the load' : 'Take a photo at drop-off'} onPress={takePhoto} loading={busy} />
              </>
            ) : (
              <Button title={step.btn} onPress={advance} loading={busy} variant={job.status === 'in_transit' ? 'green' : 'primary'} />
            )}
          </>
        ) : request ? (
          <>
            <View style={styles.offerTop}>
              <Text style={styles.kicker}>NEW JOB · FIRST TO ACCEPT</Text>
              <Text style={[styles.secs, secsLeft <= 5 && { color: C.danger }]}>{secsLeft}s</Text>
            </View>
            <View style={styles.timer}><View style={[styles.timerFill, { width: `${(secsLeft / offerSecs) * 100}%` }]} /></View>
            <Text style={styles.pay}>{rands(request.driver_payout_cents)}</Text>
            <Text style={styles.sub}>
              {request.distance_km} km trip
              {pos ? ` · ${haversineKm(pos, { lat: request.pickup_lat, lng: request.pickup_lng }).toFixed(1)} km away` : ''}
              {request.payment_method === 'cash' ? ' · cash' : ' · paid by card'}
            </Text>
            <JobRoute b={request} />
            <View style={styles.metaRow}>
              {describeItems(request.items) ? <Meta icon="package-variant" text={describeItems(request.items)} /> : null}
              {request.helpers ? <Meta icon="account-group" text={`Bring ${request.helpers} loader${request.helpers > 1 ? 's' : ''}`} /> : null}
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Button title="Decline" variant="light" onPress={decline} style={{ flex: 1, marginRight: 10 }} />
              <Button title="Accept" onPress={accept} loading={busy} style={{ flex: 2 }} />
            </View>
          </>
        ) : (
          <View style={{ paddingTop: online ? 0 : 30 }}>
            <Text style={styles.title}>{online ? 'Looking for jobs…' : "You're offline"}</Text>
            <Text style={styles.sub}>
              {online ? `Jobs near you pop up here. Accept fast, the nearest free drivers are asked at the same time. Keep Mooovv open.` : 'Tap GO to start getting jobs near you.'}
            </Text>
            <View style={styles.vehicleRow}>
              <Icon name={vehicle?.icon || 'truck'} size={28} color={C.ink} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.vName}>{vehicle?.name}</Text>
                <Text style={styles.sub2}>{driver.plate} · ★ {Number(driver.rating).toFixed(1)}</Text>
              </View>
            </View>
          </View>
        )}
        {error ? <Notice tone="error" text={error} style={{ marginTop: 10 }} /> : null}
      </View>
    </View>
  );
}

function JobRoute({ b, active }) {
  return (
    <View style={styles.route}>
      {['pickup', 'dropoff'].map((w) => (
        <View key={w} style={styles.routeRow}>
          <View style={w === 'pickup' ? styles.mDot : styles.mSquare} />
          <Text style={[styles.routeText, active && active !== w && { color: C.faint }]} numberOfLines={1}>{b[`${w}_address`]}</Text>
        </View>
      ))}
    </View>
  );
}

const Meta = ({ icon, text }) => (
  <View style={styles.meta}>
    <Icon name={icon} size={15} color={C.ink} />
    <Text style={styles.metaText} numberOfLines={1}>{text}</Text>
  </View>
);

const Quick = ({ icon, label, onPress }) => (
  <Pressable onPress={onPress} style={styles.quickBtn}>
    <Icon name={icon} size={20} color={C.ink} />
    <Text style={styles.quickText}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  earn: { backgroundColor: '#fff', borderRadius: R.lg, paddingHorizontal: 16, paddingVertical: 10 },
  earnLabel: { fontSize: 12, color: C.sub, fontWeight: '700' },
  earnValue: { fontSize: 22, fontWeight: '800', color: C.ink },
  onlineBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: R.pill, paddingHorizontal: 16, height: 44 },
  onlineDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  onlineText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  toast: { position: 'absolute', alignSelf: 'center', borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 10 },
  toastText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: 20, paddingTop: 10 },
  go: { position: 'absolute', top: -48, left: '50%', marginLeft: -40, width: 80, height: 80, borderRadius: 40, backgroundColor: C.blue, borderWidth: 5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  goText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  kicker: { fontSize: 12, fontWeight: '800', color: C.sub, letterSpacing: 0.6 },
  offerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  secs: { fontSize: 15, fontWeight: '800', color: C.ink },
  timer: { height: 4, borderRadius: 2, backgroundColor: C.tile, marginTop: 6, marginBottom: 6, overflow: 'hidden' },
  timerFill: { height: 4, backgroundColor: C.green },
  title: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4, marginTop: 2 },
  pay: { fontSize: 36, fontWeight: '800', color: C.ink, letterSpacing: -1 },
  sub: { fontSize: 14, color: C.sub, marginTop: 4 },
  sub2: { fontSize: 13, color: C.sub, marginTop: 2 },
  route: { backgroundColor: C.tile, borderRadius: R.md, padding: 12, marginVertical: 12 },
  routeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  routeText: { flex: 1, fontSize: 15, fontWeight: '600', color: C.ink },
  mDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.ink, marginRight: 12 },
  mSquare: { width: 10, height: 10, backgroundColor: C.ink, marginRight: 12 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.sunSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, marginRight: 6, marginBottom: 6, maxWidth: '100%' },
  metaText: { marginLeft: 5, fontSize: 13, fontWeight: '700', color: C.ink },
  quick: { flexDirection: 'row', marginBottom: 12 },
  quickBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.pill, paddingHorizontal: 14, height: 40, marginRight: 8 },
  quickText: { marginLeft: 6, fontSize: 14, fontWeight: '700', color: C.ink },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 14, marginTop: 14 },
  vName: { fontSize: 16, fontWeight: '800', color: C.ink },
});
