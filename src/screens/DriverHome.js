import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { Button } from '../components/ui';
import { useStore } from '../store';
import { C, R, shadow, money } from '../theme';
import { CURRENT_LOCATION, PLACES, distanceKm, estimatePrice, randomPick } from '../data';

const LOADS = {
  bakkie: ['Couch and 2 boxes', 'Fridge', 'Washing machine & dryer', 'Garden waste, 1 load'],
  van: ['Bed, desk and 6 boxes', 'Student room move', 'Dining set (table + 6 chairs)'],
  flatbed: ['Garden shed panels', 'Steel beams', '3-seater and wardrobe'],
  furniture: ['2-bedroom flat move', 'Full lounge suite + fridge', 'Office move, 10 desks'],
  tipper: ['Rubble, 6 cubes', 'River sand, 10 cubes', 'Building waste removal'],
};

const JOB_STEPS = [
  { label: 'Head to pickup', btn: "I've arrived" },
  { label: 'Load the items', btn: 'Loaded, start trip' },
  { label: 'Drive to drop-off', btn: "I've arrived" },
  { label: 'Offload & confirm', btn: 'Complete moove' },
];

const REQUEST_SECONDS = 15;

function makeRequest(vehicle) {
  const pickup = randomPick(PLACES);
  let dropoff = randomPick(PLACES);
  while (dropoff.id === pickup.id) dropoff = randomPick(PLACES);
  const km = distanceKm(pickup, dropoff);
  const helpers = Math.random() < 0.4 ? 1 : 0;
  const fare = estimatePrice(vehicle, km, helpers, false);
  return {
    id: String(Date.now()),
    pickup,
    dropoff,
    km,
    helpers,
    load: randomPick(LOADS[vehicle.id] || LOADS.bakkie),
    payout: fare * 0.8, // driver keeps 80%
    awayMin: 3 + Math.floor(Math.random() * 9),
  };
}

export default function DriverHome() {
  const insets = useSafeAreaInsets();
  const { driverProfile, driverStats, addDriverJob } = useStore();
  const vehicle = driverProfile.vehicle;
  const [online, setOnline] = useState(false);
  const [request, setRequest] = useState(null);
  const [secs, setSecs] = useState(REQUEST_SECONDS);
  const [job, setJob] = useState(null);
  const [jobStep, setJobStep] = useState(0);
  const [toast, setToast] = useState(null);

  // When online and idle, a new request comes in after a few seconds.
  useEffect(() => {
    if (!online || request || job) return undefined;
    const t = setTimeout(() => {
      setRequest(makeRequest(vehicle));
      setSecs(REQUEST_SECONDS);
    }, 3500 + Math.random() * 3000);
    return () => clearTimeout(t);
  }, [online, request, job, vehicle]);

  // Countdown on an incoming request.
  useEffect(() => {
    if (!request) return undefined;
    if (secs <= 0) {
      setRequest(null);
      return undefined;
    }
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [request, secs]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const accept = () => {
    setJob(request);
    setJobStep(0);
    setRequest(null);
  };

  const advance = () => {
    if (jobStep < JOB_STEPS.length - 1) {
      setJobStep(jobStep + 1);
      return;
    }
    addDriverJob({ ...job, completedAt: new Date().toISOString() });
    setToast(`+${money(job.payout)} earned`);
    setJob(null);
  };

  const mapPickup = job ? job.pickup : request ? request.pickup : CURRENT_LOCATION;
  const mapDrop = job ? job.dropoff : request ? request.dropoff : null;
  const vehiclePos = job ? (jobStep >= 2 ? job.dropoff : job.pickup) : online ? CURRENT_LOCATION : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={mapPickup} dropoff={mapDrop} vehiclePos={vehiclePos} vehicleIcon={vehicle.icon} bottomPad={360} />

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <View style={[styles.earn, shadow]}>
          <Text style={styles.earnLabel}>Today</Text>
          <Text style={styles.earnValue}>{money(driverStats.earnings)}</Text>
          <Text style={styles.earnSub}>{driverStats.jobs} mooves</Text>
        </View>
        <Pressable
          onPress={() => {
            if (job) return;
            setOnline(!online);
            setRequest(null);
          }}
          style={[styles.onlineBtn, online ? { backgroundColor: C.green } : { backgroundColor: C.ink }]}
        >
          <View style={[styles.onlineDot, { backgroundColor: online ? '#fff' : C.faint }]} />
          <Text style={styles.onlineText}>{online ? 'Online' : 'Offline'}</Text>
        </Pressable>
      </View>

      {toast ? (
        <View style={[styles.toast, { top: insets.top + 90 }]}>
          <Icon name="cash-plus" size={20} color="#fff" />
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      <View style={[styles.sheet, shadow]}>
        <View style={styles.grabber} />
        {!online && !job ? (
          <Pressable onPress={() => setOnline(true)} style={styles.go}>
            <Text style={styles.goText}>GO</Text>
          </Pressable>
        ) : null}

        {job ? (
          <>
            <Text style={styles.kicker}>
              STEP {jobStep + 1} OF {JOB_STEPS.length}
            </Text>
            <Text style={styles.title}>{JOB_STEPS[jobStep].label}</Text>
            <JobRoute job={job} highlightDrop={jobStep >= 2} />
            <View style={styles.jobMeta}>
              <Meta icon="package-variant" text={job.load} />
              {job.helpers ? <Meta icon="account-group-outline" text="Loader booked" /> : null}
              <Meta icon="cash" text={money(job.payout)} />
            </View>
            <Button title={JOB_STEPS[jobStep].btn} onPress={advance} variant={jobStep === 3 ? 'green' : 'primary'} />
          </>
        ) : request ? (
          <>
            <View style={styles.reqHead}>
              <View>
                <Text style={styles.kicker}>NEW MOOVE REQUEST</Text>
                <Text style={styles.reqPay}>{money(request.payout)}</Text>
                <Text style={styles.sub}>
                  {Math.round(request.km)} km trip · {request.awayMin} min away
                </Text>
              </View>
              <View style={styles.timer}>
                <Text style={styles.timerText}>{secs}</Text>
              </View>
            </View>
            <JobRoute job={request} />
            <View style={styles.jobMeta}>
              <Meta icon="package-variant" text={request.load} />
              {request.helpers ? <Meta icon="account-group-outline" text="+1 loader" /> : null}
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Button title="Decline" variant="light" onPress={() => setRequest(null)} style={{ flex: 1, marginRight: 10 }} />
              <Button title="Accept" onPress={accept} style={{ flex: 2 }} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.title}>{online ? 'Looking for mooves…' : "You're offline"}</Text>
            <Text style={styles.sub}>
              {online
                ? `Requests that fit your ${vehicle.name.toLowerCase()} will pop up here.`
                : 'Tap GO to start getting mooves near you.'}
            </Text>
            <View style={styles.vehicleRow}>
              <View style={styles.vIcon}>
                <Icon name={vehicle.icon} size={28} color={C.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.vName}>{vehicle.name}</Text>
                <Text style={styles.sub2}>{driverProfile.plate}</Text>
              </View>
              <View style={styles.verified}>
                <Icon name="check-decagram" size={14} color={C.green} />
                <Text style={styles.verifiedText}>Active</Text>
              </View>
            </View>

          </>
        )}
      </View>
    </View>
  );
}

function JobRoute({ job, highlightDrop }) {
  return (
    <View style={styles.route}>
      <View style={styles.routeRow}>
        <View style={[styles.mDot, { backgroundColor: C.ink }]} />
        <Text style={[styles.routeText, highlightDrop && { color: C.faint }]} numberOfLines={1}>
          {job.pickup.name}, {job.pickup.area}
        </Text>
      </View>
      <View style={styles.routeRow}>
        <View style={[styles.mSquare, { backgroundColor: C.ink }]} />
        <Text style={styles.routeText} numberOfLines={1}>
          {job.dropoff.name}, {job.dropoff.area}
        </Text>
      </View>
    </View>
  );
}

function Meta({ icon, text }) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={15} color={C.ink} />
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  earn: { backgroundColor: '#fff', borderRadius: R.lg, paddingHorizontal: 16, paddingVertical: 10 },
  earnLabel: { fontSize: 12, color: C.sub, fontWeight: '700' },
  earnValue: { fontSize: 22, fontWeight: '800', color: C.ink },
  earnSub: { fontSize: 12, color: C.sub },
  onlineBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: R.pill, paddingHorizontal: 16, height: 44 },
  onlineDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  onlineText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.green,
    borderRadius: R.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toastText: { color: '#fff', fontWeight: '800', marginLeft: 8, fontSize: 15 },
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
  go: {
    position: 'absolute',
    top: -48,
    left: '50%',
    marginLeft: -40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.blue,
    borderWidth: 5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 14 },
  kicker: { fontSize: 12, fontWeight: '800', color: C.ink, letterSpacing: 0.8 },
  title: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4, marginTop: 2 },
  sub: { fontSize: 14, color: C.sub, marginTop: 4, marginBottom: 14 },
  sub2: { fontSize: 13, color: C.sub, marginTop: 2 },
  reqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reqPay: { fontSize: 34, fontWeight: '800', color: C.ink, letterSpacing: -1 },
  timer: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  timerText: { fontSize: 18, fontWeight: '800', color: C.ink },
  route: { backgroundColor: C.tile, borderRadius: R.md, padding: 12, marginVertical: 12 },
  routeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  routeText: { flex: 1, fontSize: 15, fontWeight: '700', color: C.ink },
  mDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  mSquare: { width: 10, height: 10, borderRadius: 2, marginRight: 12 },
  jobMeta: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  meta: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.sunSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, marginRight: 6, marginBottom: 6, maxWidth: '100%' },
  metaText: { marginLeft: 5, fontSize: 13, fontWeight: '700', color: C.ink },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.lg, padding: 12, marginBottom: 14 },
  vIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  vName: { fontSize: 16, fontWeight: '800', color: C.ink },
  verified: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.greenSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  verifiedText: { marginLeft: 4, fontSize: 12, fontWeight: '800', color: C.green },
});
