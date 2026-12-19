import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Easing, Linking, Alert, TextInput, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { Button, Grabber, Loading, Notice } from '../components/ui';
import { C, R, shadow, rands } from '../theme';
import { supabase } from '../lib/supabase';
import { decodePolyline, fn, haversineKm, intlPhone, placeFromBooking, rpc } from '../lib/api';
import { openCheckout } from '../lib/payments';
import { usePolling } from '../hooks';
import { useApp } from '../state';
import { pickAndUpload } from './driver/DriverSignup';

const COPY = {
  awaiting_payment: ['Finish paying', 'Your Mooovv is reserved. Pay by card to send it to drivers.'],
  requested: ['Finding your driver…', 'Asking the nearest free drivers'],
  accepted: ['Driver on the way', 'Have your items ready at the door'],
  arrived: ['Your driver is here', 'Meet them at the pickup'],
  loading: ['Loading up', 'Your items are going on board'],
  in_transit: ['On the way', 'Your items are on the road'],
  delivered: ['Delivered!', 'Everything arrived'],
  cancelled: ['Mooovv cancelled', ''],
  expired: ['No driver available', "Nobody could take this Mooovv, so you won't be charged. Please try again in a few minutes."],
};
const STEPS = ['accepted', 'arrived', 'loading', 'in_transit', 'delivered'];
const STEP_ICONS = ['account-check-outline', 'map-marker-check-outline', 'package-variant', 'truck-fast-outline', 'flag-checkered'];

export default function TripScreen({ bookingId, onClose }) {
  const insets = useSafeAreaInsets();
  const { vehicles } = useApp();
  const [b, setB] = useState(null);
  const [driver, setDriver] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle();
    if (data) setB(data);
  }, [bookingId]);

  // Booking: load + live updates.
  useEffect(() => {
    load();
    const ch = supabase
      .channel(`booking-${bookingId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bookings', filter: `id=eq.${bookingId}` }, (p) => setB(p.new))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [bookingId, load]);
  usePolling(load, 15000, !!b && !['delivered', 'cancelled', 'expired'].includes(b.status));

  // Driver: details + live location once assigned.
  const driverId = b?.driver_id;
  useEffect(() => {
    if (!driverId) return undefined;
    supabase.from('drivers').select('*').eq('id', driverId).maybeSingle().then(({ data }) => data && setDriver(data));
    supabase.from('profiles').select('full_name, phone').eq('id', driverId).maybeSingle().then(({ data }) => data && setDriverProfile(data));
    const ch = supabase
      .channel(`driver-${driverId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'drivers', filter: `id=eq.${driverId}` }, (p) => setDriver(p.new))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [driverId]);

  const route = useMemo(() => decodePolyline(b?.route_polyline), [b?.route_polyline]);
  if (!b) return <Loading label="Loading your Mooovv…" />;

  const pickup = placeFromBooking(b, 'pickup');
  const dropoff = placeFromBooking(b, 'dropoff');
  const vehicle = vehicles.find((v) => v.id === b.vehicle_type);
  const live = ['accepted', 'arrived', 'loading', 'in_transit'].includes(b.status);
  const pos = driver?.lat != null ? { lat: driver.lat, lng: driver.lng } : null;
  const eta =
    pos && b.status === 'accepted' ? Math.max(1, Math.round(haversineKm(pos, pickup) * 2.6)) :
    pos && b.status === 'in_transit' ? Math.max(1, Math.round(haversineKm(pos, dropoff) * 2.6)) : null;
  const stepIdx = STEPS.indexOf(b.status);
  const [title, sub] = COPY[b.status] || ['', ''];
  const refundNote =
    b.payment_status === 'refunded' ? 'Your card payment has been refunded.' :
    b.payment_status === 'refund_pending' ? 'Your card refund is being processed.' : null;

  const run = async (f) => {
    setBusy(true);
    setError(null);
    try { await f(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const cancel = () =>
    Alert.alert('Cancel this Mooovv?', b.payment_method === 'card' && b.payment_status === 'paid' ? 'Cancelling is free before loading starts. Your card payment will be refunded in full.' : undefined, [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Cancel Mooovv', style: 'destructive', onPress: () => run(() => fn('cancel-booking', { booking_id: b.id })) },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={pickup} dropoff={dropoff} route={route} vehiclePos={live ? pos : null} vehicleIcon={vehicle?.icon} bottomPad={400} followVehicle={live} />

      {eta ? (
        <View style={[styles.etaPill, { top: insets.top + 12 }]}>
          <Text style={styles.etaNum}>{eta} min</Text>
          <Text style={styles.etaSub}>{b.status === 'accepted' ? 'to pickup' : 'to drop-off'}</Text>
        </View>
      ) : null}

      <View style={[styles.sheet, shadow, { paddingBottom: 20 + insets.bottom }]}>
        <Grabber />
        {b.status === 'requested' ? <Searching icon={vehicle?.icon} /> : null}
        <Text style={styles.title}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}

        {stepIdx >= 0 ? (
          <View style={styles.tl}>
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                {i > 0 ? <View style={[styles.tlBar, i <= stepIdx && { backgroundColor: C.ink }]} /> : null}
                <View style={[styles.tlDot, i <= stepIdx && { backgroundColor: C.ink }]}>
                  <Icon name={STEP_ICONS[i]} size={16} color={i <= stepIdx ? '#fff' : C.faint} />
                </View>
              </React.Fragment>
            ))}
          </View>
        ) : null}

        {driver && (live || b.status === 'delivered') ? (
          <View style={styles.driverCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(driverProfile?.full_name || 'D')[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.driverName}>{driverProfile?.full_name || 'Your driver'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {driver.status === 'approved' ? (
                  <View style={styles.verified}>
                    <Icon name="check-decagram" size={13} color="#fff" />
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                ) : null}
                <Text style={styles.driverMeta}>★ {Number(driver.rating).toFixed(1)}{driver.rating_count ? ` (${driver.rating_count})` : ''} · {vehicle?.name}</Text>
              </View>
            </View>
            <Text style={styles.plate}>{driver.plate}</Text>
          </View>
        ) : null}

        <View style={styles.payRow}>
          <Icon name={b.payment_method === 'card' ? 'credit-card-outline' : 'cash'} size={18} color={C.green} />
          <Text style={styles.payText}>
            {rands(b.price_cents)} · {b.payment_method === 'card' ? (b.payment_status === 'paid' ? 'Paid by card' : 'Card') : 'Pay the driver in cash'}
          </Text>
        </View>

        <JobPhotos b={b} />

        {refundNote ? <Notice text={refundNote} style={{ marginBottom: 12 }} /> : null}
        {error ? <Notice tone="error" text={error} style={{ marginBottom: 12 }} /> : null}

        {b.status === 'awaiting_payment' ? (
          <View style={{ flexDirection: 'row' }}>
            <Button title="Cancel" variant="light" onPress={cancel} style={{ flex: 1, marginRight: 10 }} />
            <Button title="Pay now" onPress={() => run(() => openCheckout(b.paystack_auth_url))} loading={busy} style={{ flex: 2 }} />
          </View>
        ) : null}

        {b.status === 'delivered' ? (
          b.customer_rating ? (
            <>
              <ReportProblem b={b} />
              <Button title="Done" onPress={onClose} />
            </>
          ) : (
            <>
              <Text style={styles.rateLabel}>How was {driverProfile?.full_name?.split(' ')[0] || 'your driver'}?</Text>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                    <Icon name={n <= rating ? 'star' : 'star-outline'} size={40} color={C.ink} />
                  </Pressable>
                ))}
              </View>
              <Button title="Submit rating" loading={busy} onPress={() => run(async () => { await rpc('rate_booking', { p_booking: b.id, p_rating: rating }); onClose(); })} />
            </>
          )
        ) : null}

        {['cancelled', 'expired'].includes(b.status) ? <Button title="Done" onPress={onClose} /> : null}

        {['requested', 'accepted', 'arrived', 'loading', 'in_transit'].includes(b.status) ? (
          <View style={styles.actions}>
            {driverProfile?.phone ? <Action icon="phone" label="Call" onPress={() => Linking.openURL(`tel:${intlPhone(driverProfile.phone)}`)} /> : null}
            {driverProfile?.phone ? <Action icon="message-text-outline" label="Message" onPress={() => Linking.openURL(`sms:${intlPhone(driverProfile.phone)}`)} /> : null}
            {['requested', 'accepted', 'arrived'].includes(b.status) ? <Action icon="close" label="Cancel" danger onPress={cancel} /> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

// The driver's photos of the load at pickup and at drop-off: a shared record of how things looked.
function JobPhotos({ b }) {
  const [urls, setUrls] = useState({});
  useEffect(() => {
    let live = true;
    (async () => {
      const next = {};
      for (const [k, path] of [['pickup', b.pickup_photo_path], ['dropoff', b.dropoff_photo_path]]) {
        if (!path) continue;
        const { data } = await supabase.storage.from('job-photos').createSignedUrl(path, 3600);
        if (data?.signedUrl) next[k] = data.signedUrl;
      }
      if (live) setUrls(next);
    })();
    return () => { live = false; };
  }, [b.pickup_photo_path, b.dropoff_photo_path]);
  if (!urls.pickup && !urls.dropoff) return null;
  return (
    <View style={styles.photos}>
      {[['pickup', 'At pickup'], ['dropoff', 'At drop-off']].map(([k, label]) =>
        urls[k] ? (
          <Pressable key={k} onPress={() => Linking.openURL(urls[k])} style={styles.photo}>
            <Image source={{ uri: urls[k] }} style={styles.photoImg} />
            <Text style={styles.photoLabel}>{label}</Text>
          </Pressable>
        ) : null,
      )}
    </View>
  );
}

// Within a few days of delivery, send a photo and what went wrong. It's a shared record for you and
// your driver to sort out between yourselves; Mooovv keeps it on file and watches for repeat problems.
const ISSUE_DAYS = 3;
const ISSUE_STATUS = {
  open: ['clock-outline', 'Your driver can see this report. Contact them to sort it out.'],
  resolved: ['check-circle-outline', 'Marked as resolved'],
  closed: ['information-outline', 'Report closed'],
};

function ReportProblem({ b }) {
  const { userId } = useApp();
  const [issue, setIssue] = useState(undefined);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    supabase.from('issues').select('*').eq('booking_id', b.id).maybeSingle().then(({ data }) => setIssue(data ?? null));
  }, [b.id]);

  if (issue === undefined) return null;
  if (issue) {
    const [icon, label] = ISSUE_STATUS[issue.status];
    return (
      <View style={styles.issueBox}>
        <Icon name={icon} size={20} color={C.ink} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.issueTitle}>Problem reported</Text>
          <Text style={styles.issueSub}>
            {label}{issue.admin_note ? ` ${issue.admin_note}` : ''}
          </Text>
        </View>
      </View>
    );
  }
  const deadline = new Date(b.delivered_at).getTime() + ISSUE_DAYS * 86400000;
  if (Date.now() > deadline) return null;

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} style={styles.issueLink} hitSlop={6}>
        <Icon name="alert-circle-outline" size={18} color={C.sub} />
        <Text style={styles.issueLinkText}>Report a problem</Text>
      </Pressable>
    );
  }

  const addPhoto = async (camera) => {
    setError(null);
    try {
      const p = await pickAndUpload(userId, `${b.id}-${Date.now()}`, camera, 'issue-photos');
      if (p) setPhoto(p);
    } catch (e) { setError(e.message); }
  };
  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      setIssue(await rpc('report_issue', { p_booking: b.id, p_description: text.trim(), p_photo_path: photo?.path ?? null }));
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <View style={styles.issueForm}>
      <Text style={styles.issueTitle}>What went wrong?</Text>
      <Text style={styles.issueSub}>Add a photo if something was damaged. Your driver sees this report, and we keep it on record. Mooovv doesn't pay out for damage.</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="e.g. The couch leg was broken when it arrived"
        placeholderTextColor={C.faint}
        multiline
        maxLength={1000}
        style={styles.issueInput}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        {photo ? <Image source={{ uri: photo.preview }} style={styles.issueThumb} /> : null}
        <Pressable onPress={() => addPhoto(true)} style={styles.issueBtn}><Icon name="camera-outline" size={18} color={C.ink} /><Text style={styles.issueBtnText}>Camera</Text></Pressable>
        <Pressable onPress={() => addPhoto(false)} style={styles.issueBtn}><Icon name="image-outline" size={18} color={C.ink} /><Text style={styles.issueBtnText}>Gallery</Text></Pressable>
      </View>
      {error ? <Notice tone="error" text={error} style={{ marginBottom: 10 }} /> : null}
      <View style={{ flexDirection: 'row' }}>
        <Button title="Cancel" variant="light" onPress={() => setOpen(false)} style={{ flex: 1, marginRight: 10 }} />
        <Button title="Send report" onPress={send} loading={busy} disabled={text.trim().length < 10} style={{ flex: 2 }} />
      </View>
    </View>
  );
}

function Searching({ icon }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.6] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] });
  return (
    <View style={styles.searchWrap}>
      <Animated.View style={[styles.ring, { transform: [{ scale }], opacity }]} />
      <View style={styles.searchCore}>
        <Icon name={icon || 'truck'} size={30} color="#fff" />
      </View>
    </View>
  );
}

function Action({ icon, label, onPress, danger }) {
  return (
    <Pressable onPress={onPress} style={styles.action}>
      <View style={[styles.actionIcon, danger && { backgroundColor: C.dangerSoft }]}>
        <Icon name={icon} size={22} color={danger ? C.danger : C.ink} />
      </View>
      <Text style={[styles.actionLabel, danger && { color: C.danger }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', marginBottom: 12 },
  photo: { marginRight: 10, alignItems: 'center' },
  photoImg: { width: 96, height: 72, borderRadius: R.md, backgroundColor: C.tile },
  photoLabel: { fontSize: 12, fontWeight: '700', color: C.sub, marginTop: 4 },
  issueLink: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', paddingVertical: 8, marginBottom: 8 },
  issueLinkText: { marginLeft: 6, fontSize: 14, fontWeight: '700', color: C.sub, textDecorationLine: 'underline' },
  issueBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: C.tile, borderRadius: R.md, padding: 12, marginBottom: 12 },
  issueForm: { backgroundColor: C.tile, borderRadius: R.lg, padding: 14, marginBottom: 12 },
  issueTitle: { fontSize: 16, fontWeight: '800', color: C.ink },
  issueSub: { fontSize: 13, color: C.sub, marginTop: 2, marginBottom: 8 },
  issueInput: { minHeight: 80, backgroundColor: '#fff', borderRadius: R.md, padding: 12, fontSize: 15, color: C.ink, textAlignVertical: 'top', marginBottom: 10 },
  issueBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: R.pill, paddingHorizontal: 12, height: 38, marginRight: 8 },
  issueBtnText: { marginLeft: 6, fontSize: 14, fontWeight: '700', color: C.ink },
  issueThumb: { width: 38, height: 38, borderRadius: 8, marginRight: 8 },
  verified: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.green, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginRight: 6 },
  verifiedText: { color: '#fff', fontSize: 11, fontWeight: '800', marginLeft: 3 },
  etaPill: { position: 'absolute', alignSelf: 'center', backgroundColor: C.ink, borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'baseline' },
  etaNum: { color: '#fff', fontSize: 18, fontWeight: '800' },
  etaSub: { color: '#B9B9C2', fontSize: 13, marginLeft: 6 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: 20, paddingTop: 10 },
  title: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4 },
  sub: { fontSize: 15, color: C.sub, marginTop: 4 },
  searchWrap: { alignSelf: 'center', width: 110, height: 110, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  ring: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: C.ink },
  searchCore: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  tl: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  tlDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  tlBar: { flex: 1, height: 3, backgroundColor: C.line, marginHorizontal: 4, borderRadius: 2 },
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 14, marginTop: 16 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '800' },
  driverName: { fontSize: 16, fontWeight: '800', color: C.ink },
  driverMeta: { fontSize: 13, color: C.sub, marginTop: 2 },
  plate: { fontSize: 14, fontWeight: '800', color: C.ink, backgroundColor: C.sunSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  payRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 14 },
  payText: { marginLeft: 8, fontSize: 15, fontWeight: '600', color: C.ink },
  actions: { flexDirection: 'row', justifyContent: 'space-around' },
  action: { alignItems: 'center', width: 72 },
  actionIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { marginTop: 6, fontSize: 12, fontWeight: '700', color: C.ink },
  rateLabel: { fontSize: 16, fontWeight: '700', color: C.ink, textAlign: 'center' },
  stars: { flexDirection: 'row', justifyContent: 'center', marginVertical: 12 },
});
