import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C } from '../theme';

export const BRAND_FONT = 'Fredoka_700Bold';

// Set by App once the rounded brand font has loaded; until then (or if it fails) we use the system bold.
let fontReady = false;
export const setBrandFontReady = (v) => { fontReady = !!v; };
export const brandFontReady = () => fontReady;

/** One "o" of mooov: a wheel. */
export function Wheel({ size, color, lift = 0, style }) {
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size / 2, borderWidth: size * 0.24, borderColor: color, marginBottom: lift },
        style,
      ]}
    />
  );
}

/** The Mooovv wordmark: m + three wheels (orange, white/black, orange, middle one raised) + vv. */
export default function Wordmark({ size = 34, light = false, style }) {
  const ink = light ? C.ink : '#fff';
  const wheel = size * 0.52;
  return (
    <View style={[styles.row, style]}>
      <Text style={[styles.letter, fontReady && styles.brand, { fontSize: size, color: ink }]}>m</Text>
      <Wheel size={wheel} color={C.brand} lift={size * 0.06} style={{ marginHorizontal: size * 0.03 }} />
      <Wheel size={wheel} color={ink} lift={size * 0.2} style={{ marginHorizontal: size * 0.03 }} />
      <Wheel size={wheel} color={C.brand} lift={size * 0.06} style={{ marginHorizontal: size * 0.03 }} />
      <Text style={[styles.letter, fontReady && styles.brand, { fontSize: size, color: ink }]}>vv</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  letter: { fontWeight: '800', includeFontPadding: false },
  brand: { fontFamily: BRAND_FONT, fontWeight: '700' },
});
