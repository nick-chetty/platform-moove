import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';
import WelcomeScreen from './src/screens/WelcomeScreen';
import CustomerHome from './src/screens/CustomerHome';
import BookingFlow from './src/screens/BookingFlow';
import TripScreen from './src/screens/TripScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import AccountScreen from './src/screens/AccountScreen';
import DriverSignup from './src/screens/DriverSignup';
import DriverHome from './src/screens/DriverHome';
import DriverEarnings from './src/screens/DriverEarnings';

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const CUSTOMER_TABS = [
  { id: 'home', label: 'Home', icon: 'home-variant' },
  { id: 'activity', label: 'Activity', icon: 'receipt-text-outline' },
  { id: 'account', label: 'Account', icon: 'account-circle-outline' },
];
const DRIVER_TABS = [
  { id: 'home', label: 'Drive', icon: 'steering' },
  { id: 'activity', label: 'Earnings', icon: 'wallet-outline' },
  { id: 'account', label: 'Account', icon: 'account-circle-outline' },
];

function Root() {
  const { role, setRole, driverProfile, setDriverProfile, addTrip } = useStore();
  const [tab, setTab] = useState('home');
  const [booking, setBooking] = useState(null); // { cart, dropoff }
  const [trip, setTrip] = useState(null);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (trip) return true;
      if (booking) {
        setBooking(null);
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [trip, booking, tab]);

  let screen;
  let dark = false;

  if (!role) {
    dark = true;
    screen = <WelcomeScreen onPick={(r) => { setRole(r); setTab('home'); }} />;
  } else if (role === 'driver' && !driverProfile) {
    screen = <DriverSignup onBack={() => setRole(null)} onDone={setDriverProfile} />;
  } else if (trip) {
    screen = (
      <TripScreen
        trip={trip}
        onDone={(t) => { addTrip(t); setTrip(null); setTab('activity'); }}
        onCancel={(t) => { addTrip(t); setTrip(null); }}
      />
    );
  } else if (booking) {
    screen = (
      <BookingFlow
        initialCart={booking.cart}
        initialDropoff={booking.dropoff}
        onClose={() => setBooking(null)}
        onConfirm={(t) => { setBooking(null); setTrip(t); }}
      />
    );
  } else {
    const isDriver = role === 'driver';
    const tabs = isDriver ? DRIVER_TABS : CUSTOMER_TABS;
    let body;
    if (tab === 'home') {
      body = isDriver ? (
        <DriverHome />
      ) : (
        <CustomerHome onStartBooking={(cart, dropoff) => setBooking({ cart, dropoff: dropoff || null })} />
      );
    } else if (tab === 'activity') {
      body = isDriver ? <DriverEarnings /> : <ActivityScreen />;
    } else {
      body = (
        <AccountScreen
          onSwitchRole={() => {
            setRole(isDriver ? 'customer' : 'driver');
            setTab('home');
          }}
        />
      );
    }
    screen = (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>{body}</View>
        <TabBar tabs={tabs} active={tab} onChange={setTab} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: dark ? C.ink : C.bg }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {screen}
    </View>
  );
}

function TabBar({ tabs, active, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.tab}>
            <View style={[styles.tabIcon, on && { backgroundColor: C.primarySoft }]}>
              <Icon name={t.icon} size={24} color={on ? C.primaryDark : C.faint} />
            </View>
            <Text style={[styles.tabLabel, on && { color: C.ink }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  tabIcon: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 12, fontWeight: '700', color: C.faint, marginTop: 2 },
});
