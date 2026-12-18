import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as NativeSplash from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';
import { CURRENT_LOCATION } from './src/data';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import ChooseScreen from './src/screens/ChooseScreen';
import TripScreen from './src/screens/TripScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import AccountScreen from './src/screens/AccountScreen';
import DriverSignup from './src/screens/DriverSignup';
import DriverHome from './src/screens/DriverHome';
import DriverEarnings from './src/screens/DriverEarnings';

// Keep the native splash up until our animated one is ready to take over.
NativeSplash.preventAutoHideAsync().catch(() => {});

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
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
  const { mode, setMode, driverProfile, setDriverProfile, addTrip } = useStore();
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState('home');
  // Rider flow: null → 'search' → 'choose' → trip
  const [flow, setFlow] = useState(null);
  const [draft, setDraft] = useState({});
  const [trip, setTrip] = useState(null);
  const [signingUp, setSigningUp] = useState(false);

  useEffect(() => {
    NativeSplash.hideAsync().catch(() => {});
  }, []);

  const goBack = useCallback(() => {
    if (trip) return true;
    if (signingUp) return setSigningUp(false), true;
    if (flow === 'choose') return setFlow('search'), true;
    if (flow === 'search') return setFlow(null), true;
    if (tab !== 'home') return setTab('home'), true;
    return false;
  }, [trip, signingUp, flow, tab]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  }, [goBack]);

  const startSearch = (opts) => {
    setDraft(opts);
    setFlow(opts.dropoff ? 'choose' : 'search');
  };

  const startDriving = () => {
    if (driverProfile) {
      setMode('driver');
      setTab('home');
    } else {
      setSigningUp(true);
    }
  };

  let screen;
  let light = false;

  if (splash) {
    light = true;
    screen = <SplashScreen onDone={() => setSplash(false)} />;
  } else if (signingUp) {
    screen = (
      <DriverSignup
        onBack={() => setSigningUp(false)}
        onDone={(p) => {
          setDriverProfile(p);
          setSigningUp(false);
          setMode('driver');
          setTab('home');
        }}
      />
    );
  } else if (trip) {
    screen = (
      <TripScreen
        trip={trip}
        onDone={(t) => {
          addTrip(t);
          setTrip(null);
          setTab('activity');
        }}
        onCancel={(t) => {
          addTrip(t);
          setTrip(null);
        }}
      />
    );
  } else if (flow === 'search') {
    screen = (
      <SearchScreen
        onBack={() => setFlow(null)}
        onPick={({ pickup, dropoff }) => {
          setDraft({ ...draft, pickup, dropoff });
          setFlow('choose');
        }}
      />
    );
  } else if (flow === 'choose') {
    screen = (
      <ChooseScreen
        pickup={draft.pickup || CURRENT_LOCATION}
        dropoff={draft.dropoff}
        initialVehicleId={draft.vehicleId}
        initialHelpers={draft.helpers}
        onBack={() => setFlow('search')}
        onConfirm={(t) => {
          setFlow(null);
          setTrip(t);
        }}
      />
    );
  } else {
    const isDriver = mode === 'driver';
    let body;
    if (tab === 'home') {
      body = isDriver ? <DriverHome /> : <HomeScreen onSearch={startSearch} onDrive={startDriving} />;
    } else if (tab === 'activity') {
      body = isDriver ? <DriverEarnings /> : <ActivityScreen />;
    } else {
      body = (
        <AccountScreen
          onDrive={startDriving}
          onRide={() => {
            setMode('rider');
            setTab('home');
          }}
        />
      );
    }
    screen = (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>{body}</View>
        <TabBar tabs={isDriver ? DRIVER_TABS : RIDER_TABS} active={tab} onChange={setTab} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: light ? '#000' : C.bg }}>
      <StatusBar style={light ? 'light' : 'dark'} />
      {screen}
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

const styles = StyleSheet.create({
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 12, fontWeight: '600', color: C.faint, marginTop: 2 },
});
