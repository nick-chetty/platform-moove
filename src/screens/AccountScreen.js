import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useStore } from '../store';
import { C, R } from '../theme';

export default function AccountScreen({ onSwitchRole }) {
  const { role, driverProfile } = useStore();
  const isDriver = role === 'driver';
  const name = isDriver && driverProfile ? driverProfile.name : 'Moove guest';

  const rows = isDriver
    ? [
        { icon: 'card-account-details-outline', label: 'Documents & licence' },
        { icon: 'truck-outline', label: 'My vehicle' },
        { icon: 'bank-outline', label: 'Payout account' },
        { icon: 'help-circle-outline', label: 'Driver support' },
      ]
    : [
        { icon: 'credit-card-outline', label: 'Payment methods' },
        { icon: 'map-marker-star-outline', label: 'Saved places' },
        { icon: 'ticket-percent-outline', label: 'Promos' },
        { icon: 'help-circle-outline', label: 'Help' },
      ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.profile}>
          <View style={[styles.avatar, { backgroundColor: isDriver ? C.mint : C.primary }]}>
            <Text style={styles.avatarText}>{name[0]}</Text>
          </View>
          <View>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.role}>{isDriver ? 'Driver account' : 'Customer account'}</Text>
          </View>
        </View>

        <View style={styles.list}>
          {rows.map((r, i) => (
            <Pressable key={r.label} style={[styles.row, i === rows.length - 1 && { borderBottomWidth: 0 }]}>
              <Icon name={r.icon} size={22} color={C.ink} />
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Icon name="chevron-right" size={20} color={C.faint} />
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.switch} onPress={onSwitchRole}>
          <Icon name="swap-horizontal" size={22} color={C.primaryDark} />
          <Text style={styles.switchText}>
            {isDriver ? 'Switch to booking a moove' : 'Switch to driving with Moove'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  profile: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarText: { color: '#fff', fontSize: 26, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: C.ink },
  role: { fontSize: 14, color: C.sub, marginTop: 2 },
  list: { backgroundColor: '#fff', borderRadius: R.lg, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  rowLabel: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '600', color: C.ink },
  switch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primarySoft,
    borderRadius: R.md,
    height: 56,
    marginTop: 20,
  },
  switchText: { marginLeft: 8, fontSize: 15, fontWeight: '800', color: C.primaryDark },
});
