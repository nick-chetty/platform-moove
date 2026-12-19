import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { Notice, Row } from '../components/ui';
import { C, R } from '../theme';
import { fn, newSessionToken } from '../lib/api';
import { currentPosition } from '../lib/device';

// "Plan your Mooovv": pickup defaults to where you are; cursor goes straight to drop-off.
export default function SearchScreen({ recents = [], initialDropoff, onBack, onPick }) {
  const [pickup, setPickup] = useState(null);
  const [locating, setLocating] = useState(true);
  const [here, setHere] = useState(null);
  const [focus, setFocus] = useState('dropoff');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const session = useRef(newSessionToken());

  // Where am I?
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const pos = await currentPosition();
        if (!alive) return;
        setHere(pos);
        const { place } = await fn('places', { action: 'reverse', lat: pos.lat, lng: pos.lng });
        if (alive) setPickup({ ...place, name: place.name || 'Current location' });
      } catch (e) {
        if (alive) {
          setFocus('pickup');
          setError(e.message);
        }
      } finally {
        if (alive) setLocating(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Came from a recent place on Home: continue as soon as we know the pickup.
  useEffect(() => {
    if (initialDropoff && pickup) onPick({ pickup, dropoff: initialDropoff });
  }, [pickup]); // eslint-disable-line react-hooks/exhaustive-deps

  // Search as you type (debounced).
  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const { results: r } = await fn('places', {
          action: 'autocomplete',
          input: query,
          session: session.current,
          near: here ? { lat: here.lat, lng: here.lng } : undefined,
        });
        if (alive) setResults(r);
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setSearching(false);
      }
    }, query ? 300 : 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [query, here]);

  const choose = async (item) => {
    setError(null);
    let place = item;
    if (item.lat == null) {
      try {
        setSearching(true);
        const r = await fn('places', { action: 'details', id: item.id, session: session.current });
        place = r.place;
        session.current = newSessionToken();
      } catch (e) {
        setSearching(false);
        return setError(e.message);
      }
      setSearching(false);
    }
    setQuery('');
    if (focus === 'pickup') {
      setPickup(place);
      setFocus('dropoff');
    } else if (pickup) {
      onPick({ pickup, dropoff: place });
    } else {
      setError('Choose a pickup location first');
      setFocus('pickup');
    }
  };

  const useMyLocation = () => {
    if (here) choose({ id: 'here', name: 'Current location', area: '', ...here });
  };

  const showRecents = !query && recents.length > 0;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.back}>
          <Icon name="arrow-left" size={26} color={C.ink} />
        </Pressable>
        <Text style={styles.title}>Plan your Mooovv</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.fields}>
        <View style={styles.markers}>
          <View style={styles.mDot} />
          <View style={styles.mLine} />
          <View style={styles.mSquare} />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            active={focus === 'pickup'}
            value={focus === 'pickup' ? query : pickup ? pickup.name : ''}
            placeholder={locating ? 'Finding you…' : 'Pickup location'}
            onFocus={() => { setFocus('pickup'); setQuery(''); }}
            onChangeText={setQuery}
          />
          <View style={{ height: 8 }} />
          <Input
            active={focus === 'dropoff'}
            value={focus === 'dropoff' ? query : ''}
            placeholder="Where to?"
            autoFocus
            onFocus={() => { setFocus('dropoff'); setQuery(''); }}
            onChangeText={setQuery}
          />
        </View>
      </View>

      {error ? <Notice tone="error" text={error} style={{ marginHorizontal: 16, marginTop: 8 }} /> : null}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        {focus === 'pickup' && here ? (
          <Row icon="crosshairs-gps" title="Use my current location" onPress={useMyLocation} />
        ) : null}
        {showRecents
          ? recents.map((p) => <Row key={p.id} icon="clock-outline" title={p.name} subtitle={p.area} onPress={() => choose(p)} />)
          : null}
        {searching && !results.length ? <ActivityIndicator style={{ marginTop: 20 }} color={C.ink} /> : null}
        {results.map((p, i) => (
          <Row key={p.id} icon="map-marker" title={p.name} subtitle={p.area} last={i === results.length - 1} onPress={() => choose(p)} />
        ))}
        {!searching && query.length > 2 && !results.length ? (
          <Text style={styles.empty}>No places found. Try a street name or suburb.</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Input({ active, ...props }) {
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
  fields: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 10, borderRadius: R.lg, borderWidth: 1.5, borderColor: C.line, marginBottom: 6 },
  markers: { width: 26, alignItems: 'center' },
  mDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.ink },
  mLine: { width: 2, height: 38, backgroundColor: C.ink, marginVertical: 4 },
  mSquare: { width: 9, height: 9, backgroundColor: C.ink },
  field: { height: 44, borderRadius: R.sm, backgroundColor: C.tile, justifyContent: 'center', paddingHorizontal: 12 },
  fieldOn: { backgroundColor: '#E8E8E8' },
  input: { fontSize: 16, color: C.ink, fontWeight: '500' },
  empty: { textAlign: 'center', color: C.sub, marginTop: 24, fontSize: 15 },
});
