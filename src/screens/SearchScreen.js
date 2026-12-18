import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Row } from '../components/ui';
import { C, R } from '../theme';
import { CURRENT_LOCATION, PLACES } from '../data';

// "Plan your moove": pickup is pre-filled, cursor goes straight to drop-off.
export default function SearchScreen({ onBack, onPick }) {
  const [pickup, setPickup] = useState(CURRENT_LOCATION);
  const [focus, setFocus] = useState('dropoff');
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = focus === 'pickup' ? [CURRENT_LOCATION, ...PLACES] : PLACES;
    if (!q) return list;
    return list.filter((p) => (p.name + ' ' + p.area).toLowerCase().includes(q));
  }, [query, focus]);

  const choose = (p) => {
    setQuery('');
    if (focus === 'pickup') {
      setPickup(p);
      setFocus('dropoff');
    } else if (p.id !== pickup.id) {
      onPick({ pickup, dropoff: p });
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
          <Icon name="arrow-left" size={26} color={C.ink} />
        </Pressable>
        <Text style={styles.title}>Plan your moove</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.pills}>
        <View style={styles.pill}>
          <Icon name="clock-time-four" size={16} color={C.ink} />
          <Text style={styles.pillText}>Pickup now</Text>
          <Icon name="chevron-down" size={16} color={C.ink} />
        </View>
      </View>

      <View style={styles.fields}>
        <View style={styles.markers}>
          <View style={styles.mDot} />
          <View style={styles.mLine} />
          <View style={styles.mSquare} />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            active={focus === 'pickup'}
            value={focus === 'pickup' ? query : pickup.name}
            placeholder="Pickup location"
            onFocus={() => {
              setFocus('pickup');
              setQuery('');
            }}
            onChangeText={setQuery}
          />
          <View style={{ height: 8 }} />
          <Field
            active={focus === 'dropoff'}
            value={focus === 'dropoff' ? query : ''}
            placeholder="Where to?"
            autoFocus
            onFocus={() => {
              setFocus('dropoff');
              setQuery('');
            }}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        {results.map((p, i) => (
          <Row
            key={p.id}
            icon={p.id === 'current' ? 'crosshairs-gps' : 'map-marker'}
            title={p.name}
            subtitle={p.area}
            last={i === results.length - 1}
            onPress={() => choose(p)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ active, ...props }) {
  return (
    <View style={[styles.field, active && styles.fieldOn]}>
      <TextInput placeholderTextColor={C.sub} style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: C.ink },
  pills: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.pill, paddingHorizontal: 12, height: 36 },
  pillText: { marginHorizontal: 6, fontWeight: '600', fontSize: 14, color: C.ink },
  fields: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 10,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.line,
    marginBottom: 6,
  },
  markers: { width: 26, alignItems: 'center' },
  mDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.ink },
  mLine: { width: 2, height: 38, backgroundColor: C.ink, marginVertical: 4 },
  mSquare: { width: 9, height: 9, backgroundColor: C.ink },
  field: { height: 44, borderRadius: R.sm, backgroundColor: C.tile, justifyContent: 'center', paddingHorizontal: 12 },
  fieldOn: { backgroundColor: '#E8E8E8' },
  input: { fontSize: 16, color: C.ink, fontWeight: '500' },
});
