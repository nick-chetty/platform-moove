import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as NativeSplash from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { useFonts, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { setBrandFontReady } from './src/components/Wordmark';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

import { AppProvider, useApp } from './src/state';
import { isConfigured, supabase } from './src/lib/supabase';
import { LIVE } from './src/lib/api';
import { C } from './src/theme';
import { Loading } from './src/components/ui';
import SplashScreen from './src/screens/SplashScreen';
import AuthScreen from './src/screens/auth/AuthScreen';
import ProfileSetup from './src/screens/auth/ProfileSetup';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import ChooseScreen from './src/screens/ChooseScreen';
import TripScreen from './src/screens/TripScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import AccountScreen from './src/screens/AccountScreen';
import DriverSignup from './src/screens/driver/DriverSignup';
import DriverPending from './src/screens/driver/DriverPending';
import DriverHome from './src/screens/driver/DriverHome';
import DriverEarnings from './src/screens/driver/DriverEarnings';
import BankAccountScreen from './src/screens/driver/BankAccountScreen';
import { useRecentPlaces } from './src/hooks';

NativeSplash.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [splash, setSplash] = useState(true);
  const [fontsLoaded, fontError] = useFonts({ Fredoka_700Bold });
  const fontsDone = fontsLoaded || !!fontError;
  setBrandFontReady(fontsLoaded);
  useEffect(() => {
    if (fontsDone) NativeSplash.hideAsync().catch(() => {});
  }, [fontsDone]);
  if (!fontsDone) return null; // native splash stays up while the brand font loads
  return (
    <SafeAreaProvider>
      <StatusBar style={splash ? 'light' : 'dark'} />
      {splash ? (
        <SplashScreen onDone={() => setSplash(false)} />
      ) : !isConfigured ? (
        <NotConfigured />
      ) : (
        <AppProvider>
          <Root />
        </AppProvider>
      )}
    </SafeAreaProvider>
  );
}

const RIDER_TABS = [
  { id: 'home', label: 'Home', icon: 'home-variant', iconOff: 'home-variant-outline' },
  { id: 'activity', label: 'Activity', icon: 'receipt-text', iconOff: 'receipt-text-outline' },
  { id: 'account', label: 'Account', icon: 'account-circle', iconOff: 'account-circle-outline' },
];
const DRIVER_TABS = [
  { id: 'home', label: 'Drive', icon: 'steering', iconOff: 'steering' },
  { id: 'activity', label: 'Earnings', icon: 'wallet', iconOff: 'wallet-outline' },
  { id: 'account', label: 'Account', icon: 'account-circle', iconOff: 'account-circle-outline' },
];

function Root() {
  const { authReady, session, loaded, profile, userId, driver, mode, setMode, refreshDriver } = useApp();
  const [tab, setTab] = useState('home');
  const [flow, setFlow] = useState(null); // null | 'search' | 'choose'
  const [draft, setDraft] = useState({});
  const [tripId, setTripId] = useState(null);
  const [signingUp, setSigningUp] = useState(false);
  const [bank, setBank] = useState(false);
  const recents = useRecentPlaces(4);

  // Re-open a Mooovv that's still in progress (or waiting for a rating).
  useEffect(() => {
    if (!loaded || !userId) return;
    supabase
      .from('bookings')
      .select('id, status, customer_rating, delivered_at')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data: b }) => {
        if (!b) return;
        const unrated = b.status === 'delivered' && !b.customer_rating && Date.now() - new Date(b.delivered_at).getTime() < 2 * 3600_000;
        if (LIVE.includes(b.status) || unrated) {
          setMode('rider');
          setTripId(b.id);
        }
      });
  }, [loaded, userId, setMode]);

  // Tapping a notification opens the right screen.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const d = r.notification.request.content.data || {};
      if (d.kind === 'trip' && d.booking_id) {
        setMode('rider');
        setTripId(d.booking_id);
      } else if (d.kind === 'request' || d.kind === 'job') {
        setMode('driver');
        setTab('home');
      }
    });
    return () => sub.remove();
  }, [setMode]);

  const goBack = useCallback(() => {
    if (tripId) return true;
    if (bank) return setBank(false), true;
    if (signingUp) return setSigningUp(false), true;
    if (flow === 'choose') return setFlow('search'), true;
    if (flow === 'search') return setFlow(null), true;
    if (tab !== 'home') return setTab('home'), true;
    return false;
  }, [tripId, bank, signingUp, flow, tab]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  }, [goBack]);

  const startDriving = () => {
    if (driver) {
      setMode('driver');
      setTab('home');
    } else setSigningUp(true);
  };
  const startRiding = () => {
    setMode('rider');
    setTab('home');
  };

  if (!authReady) return <Loading />;
  if (!session) return <AuthScreen />;
  if (!loaded) return <Loading label="Loading your account…" />;
  if (!profile?.full_name || !profile?.terms_accepted_at) return <ProfileSetup />;

  if (bank) return <BankAccountScreen onBack={() => setBank(false)} />;
  if (signingUp) {
    return (
      <DriverSignup
        onBack={() => setSigningUp(false)}
        onDone={async () => {
          await refreshDriver();
          setSigningUp(false);
          setMode('driver');
          setTab('home');
        }}
      />
    );
  }
  if (tripId) {
    return (
      <TripScreen
        bookingId={tripId}
        onClose={() => {
          setTripId(null);
          setTab('home');
        }}
      />
    );
  }
  if (flow === 'search') {
    return (
      <SearchScreen
        recents={recents}
        initialDropoff={draft.dropoff}
        onBack={() => { setFlow(null); setDraft({}); }}
        onPick={({ pickup, dropoff }) => {
          setDraft((d) => ({ ...d, pickup, dropoff }));
          setFlow('choose');
        }}
      />
    );
  }
  if (flow === 'choose' && draft.pickup) {
    return (
      <ChooseScreen
        pickup={draft.pickup}
        dropoff={draft.dropoff}
        initialVehicleId={draft.vehicleId}
        initialHelpers={draft.helpers}
        onBack={() => { setDraft((d) => ({ ...d, dropoff: undefined })); setFlow('search'); }}
        onBooked={(id) => {
          setFlow(null);
          setDraft({});
          setTripId(id);
        }}
      />
    );
  }

  const isDriver = mode === 'driver' && !!driver;
  if (isDriver && driver.status !== 'approved') return <DriverPending onRide={startRiding} />;

  let body;
  if (tab === 'home') {
    body = isDriver ? (
      <DriverHome />
    ) : (
      <HomeScreen
        onSearch={(opts) => {
          // A recent place jumps straight to search with the drop-off pre-chosen.
          setDraft({ vehicleId: opts.vehicleId, helpers: opts.helpers, dropoff: opts.dropoff });
          setFlow('search');
        }}
        onDrive={startDriving}
      />
    );
  } else if (tab === 'activity') {
    body = isDriver ? <DriverEarnings onBank={() => setBank(true)} /> : <ActivityScreen onOpen={setTripId} />;
  } else {
    body = <AccountScreen onDrive={startDriving} onRide={startRiding} onBank={() => setBank(true)} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>{body}</View>
      <TabBar tabs={isDriver ? DRIVER_TABS : RIDER_TABS} active={tab} onChange={setTab} />
    </View>
  );
}

function TabBar({ tabs, active, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.tab}>
            <Icon name={on ? t.icon : t.iconOff} size={26} color={on ? C.ink : C.faint} />
            <Text style={[styles.tabLabel, on && { color: C.ink }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function NotConfigured() {
  return (
    <View style={styles.nc}>
      <Text style={styles.ncTitle}>Mooovv isn't connected yet</Text>
      <Text style={styles.ncText}>
        Copy .env.example to .env and add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY from your Supabase project
        (Project Settings → API), then restart with npx expo start -c.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 12, fontWeight: '600', color: C.faint, marginTop: 2 },
  nc: { flex: 1, justifyContent: 'center', padding: 28, backgroundColor: C.bg },
  ncTitle: { fontSize: 24, fontWeight: '800', color: C.ink },
  ncText: { fontSize: 16, color: C.sub, marginTop: 10, lineHeight: 23 },
});
