import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Row } from '../components/ui';
import { C, R } from '../theme';
import { PLACES, VEHICLES } from '../data';

const TILES = ['bakkie', 'van', 'furniture', 'tipper'];
const TILE_LABEL = { bakkie: 'Bakkie', van: 'Van', furniture: 'Truck', tipper: 'Tipper' };

export default function HomeScreen({ onSearch, onDrive }) {
  const recent = [PLACES[2], PLACES[0]];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.brandRow}>
          <Text style={styles.brand}>moove</Text>
          <View style={styles.brandDot} />
        </View>

        <Pressable style={styles.search} onPress={() => onSearch({})}>
          <Icon name="magnify" size={24} color={C.ink} />
          <Text style={styles.searchText}>Where to?</Text>
          <View style={styles.now}>
            <Icon name="clock-time-four" size={16} color={C.ink} />
            <Text style={styles.nowText}>Now</Text>
            <Icon name="chevron-down" size={16} color={C.ink} />
          </View>
        </Pressable>

        {recent.map((p, i) => (
          <Row
            key={p.id}
            icon="clock-outline"
            title={p.name}
            subtitle={p.area}
            last={i === recent.length - 1}
            onPress={() => onSearch({ dropoff: p })}
          />
        ))}

        <View style={styles.sectionHead}>
          <Text style={styles.h2}>Suggestions</Text>
        </View>
        <View style={styles.tiles}>
          {TILES.map((id) => {
            const v = VEHICLES.find((x) => x.id === id);
            return (
              <Pressable key={id} style={styles.tileWrap} onPress={() => onSearch({ vehicleId: id })}>
                <View style={styles.tile}>
                  <Icon name={v.icon} size={40} color={C.ink} />
                </View>
                <Text style={styles.tileLabel}>{TILE_LABEL[id]}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.h2, { marginTop: 26, marginBottom: 12 }]}>Ways to moove</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }}>
          <View style={{ flexDirection: 'row', paddingHorizontal: 16 }}>
            <Promo
              dark
              title="Moving house?"
              text="Furniture truck + 2 loaders. They carry, you relax."
              cta="Book now"
              icon="home-export-outline"
              onPress={() => onSearch({ vehicleId: 'furniture', helpers: 2 })}
            />
            <Promo
              title="Clearing rubble?"
              text="Tippers for sand, rubble and garden refuse."
              cta="Get a tipper"
              icon="dump-truck"
              onPress={() => onSearch({ vehicleId: 'tipper' })}
            />
            <Promo
              title="Got a bakkie?"
              text="Earn money mooving stuff in your free time."
              cta="Drive with Moove"
              icon="steering"
              onPress={onDrive}
            />
          </View>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

function Promo({ title, text, cta, icon, onPress, dark }) {
  const fg = dark ? '#fff' : C.ink;
  return (
    <Pressable onPress={onPress} style={[styles.promo, { backgroundColor: dark ? C.ink : C.tile }]}>
      <Icon name={icon} size={36} color={dark ? C.brand : C.ink} />
      <Text style={[styles.promoTitle, { color: fg }]}>{title}</Text>
      <Text style={[styles.promoText, { color: dark ? '#BDBDBD' : C.sub }]}>{text}</Text>
      <View style={styles.promoCta}>
        <Text style={[styles.promoCtaText, { color: fg }]}>{cta}</Text>
        <Icon name="arrow-right" size={16} color={fg} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { paddingHorizontal: 16, paddingBottom: 30 },
  brandRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 8, marginBottom: 16 },
  brand: { fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -1.2 },
  brandDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.brand, marginLeft: 2, marginBottom: 8 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: R.pill,
    backgroundColor: C.tile,
    paddingLeft: 18,
    paddingRight: 8,
    marginBottom: 6,
  },
  searchText: { flex: 1, marginLeft: 12, fontSize: 19, fontWeight: '600', color: C.ink },
  now: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.pill,
    paddingHorizontal: 12,
    height: 40,
  },
  nowText: { marginHorizontal: 6, fontWeight: '600', fontSize: 15, color: C.ink },
  sectionHead: { marginTop: 22, marginBottom: 12 },
  h2: { fontSize: 20, fontWeight: '700', color: C.ink },
  tiles: { flexDirection: 'row', justifyContent: 'space-between' },
  tileWrap: { width: '23%', alignItems: 'center' },
  tile: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: R.lg,
    backgroundColor: C.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { marginTop: 6, fontSize: 13, fontWeight: '600', color: C.ink },
  promo: { width: 250, borderRadius: R.lg, padding: 18, marginRight: 12 },
  promoTitle: { fontSize: 19, fontWeight: '700', marginTop: 14 },
  promoText: { fontSize: 14, marginTop: 4, lineHeight: 19 },
  promoCta: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  promoCtaText: { fontSize: 15, fontWeight: '700', marginRight: 6 },
});
