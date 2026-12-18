import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MooveMap from '../components/MooveMap';
import { C, R, shadow } from '../theme';
import { CURRENT_LOCATION, ITEMS, PLACES } from '../data';

const QUICK = ['couch', 'fridge', 'bed', 'boxes', 'rubble', 'wardrobe'];

export default function CustomerHome({ onStartBooking }) {
  const insets = useSafeAreaInsets();
  const quick = QUICK.map((id) => ITEMS.find((i) => i.id === id));
  const recent = [PLACES[2], PLACES[0]];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <MooveMap pickup={CURRENT_LOCATION} bottomPad={420} />

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <View style={styles.greet}>
          <View style={styles.logo}>
            <Icon name="truck-fast" size={16} color="#fff" />
          </View>
          <Text style={styles.greetText}>moove</Text>
        </View>
        <View style={styles.pinChip}>
          <Icon name="map-marker" size={16} color={C.primary} />
          <Text style={styles.pinText}>{CURRENT_LOCATION.area}</Text>
        </View>
      </View>

      <View style={[styles.sheet, shadow]}>
        <View style={styles.grabber} />
        <Text style={styles.title}>What are we mooving today?</Text>

        <Pressable style={styles.search} onPress={() => onStartBooking({})}>
          <Icon name="magnify" size={22} color={C.ink} />
          <Text style={styles.searchText}>Where's it going?</Text>
          <View style={styles.nowPill}>
            <Icon name="clock-outline" size={14} color={C.ink} />
            <Text style={styles.nowText}>Now</Text>
          </View>
        </Pressable>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }}>
          <View style={{ flexDirection: 'row', paddingHorizontal: 20 }}>
            {quick.map((item) => (
              <Pressable
                key={item.id}
                style={styles.quick}
                onPress={() => onStartBooking({ [item.id]: 1 })}
              >
                <View style={styles.quickIcon}>
                  <Icon name={item.icon} size={28} color={C.ink} />
                </View>
                <Text style={styles.quickLabel} numberOfLines={1}>
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <Pressable style={styles.promo} onPress={() => onStartBooking({})}>
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTitle}>Need extra hands?</Text>
            <Text style={styles.promoSub}>Add loaders to any moove. They carry, you relax.</Text>
          </View>
          <Icon name="arm-flex" size={34} color={C.primaryDark} />
        </Pressable>

        {recent.map((p) => (
          <Pressable key={p.id} style={styles.recent} onPress={() => onStartBooking({}, p)}>
            <View style={styles.recentIcon}>
              <Icon name="history" size={18} color={C.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recentName}>{p.name}</Text>
              <Text style={styles.recentArea}>{p.area}</Text>
            </View>
            <Icon name="chevron-right" size={20} color={C.faint} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  greet: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.ink,
    borderRadius: R.pill,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 14,
  },
  logo: {
    width: 26,
    height: 26,
    borderRadius: 9,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  greetText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  pinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.pill,
    paddingHorizontal: 12,
    ...shadow,
  },
  pinText: { marginLeft: 4, fontWeight: '700', color: C.ink },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.card,
    borderTopLeftRadius: R.xl,
    borderTopRightRadius: R.xl,
    padding: 20,
    paddingTop: 10,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.line,
    marginBottom: 14,
  },
  title: { fontSize: 22, fontWeight: '800', color: C.ink, letterSpacing: -0.4, marginBottom: 14 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: R.md,
    backgroundColor: C.bg,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchText: { flex: 1, marginLeft: 10, fontSize: 17, fontWeight: '600', color: C.sub },
  nowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  nowText: { marginLeft: 4, fontWeight: '700', fontSize: 13, color: C.ink },
  quick: { width: 78, alignItems: 'center', marginRight: 6 },
  quickIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { marginTop: 6, fontSize: 12, fontWeight: '600', color: C.ink },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.primarySoft,
    borderRadius: R.lg,
    padding: 16,
    marginTop: 16,
    marginBottom: 6,
  },
  promoTitle: { fontSize: 16, fontWeight: '800', color: C.primaryDark },
  promoSub: { fontSize: 13, color: C.primaryDark, marginTop: 2, opacity: 0.85 },
  recent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  recentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  recentName: { fontSize: 15, fontWeight: '700', color: C.ink },
  recentArea: { fontSize: 13, color: C.sub },
});
