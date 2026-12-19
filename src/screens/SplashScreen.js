import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, AccessibilityInfo } from 'react-native';
import { C } from '../theme';
import { brandFontReady } from '../components/Wordmark';

const SIZE = 64; // letter size
const WHEEL = 34;
const WHEELS = [
  { color: C.brand, lift: 3 },
  { color: '#fff', lift: 13 },
  { color: C.brand, lift: 3 },
];

// "Wheels roll in": the three O's roll in like wheels and stop, m and v pop up
// either side over a soft orange glow, the tagline rises, then it fades into the app.
export default function SplashScreen({ onDone }) {
  const roll = useRef(WHEELS.map(() => new Animated.Value(0))).current;
  const pop = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
  const glow = useRef(new Animated.Value(0)).current;
  const tag = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let cancelled = false;
    const finish = () => !cancelled && onDone && onDone();
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        [...roll, ...pop, glow, tag].forEach((v) => v.setValue(1));
        setTimeout(finish, 900);
        return;
      }
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glow, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.stagger(
            70,
            [...roll].reverse().map((v) =>
              Animated.timing(v, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            ),
          ),
        ]),
        Animated.stagger(90, pop.map((v) => Animated.spring(v, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }))),
        Animated.timing(tag, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.delay(550),
        Animated.timing(out, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start(finish);
    });
    return () => {
      cancelled = true;
    };
  }, [roll, pop, glow, tag, out, onDone]);

  const letter = (i, ch) => (
    <Animated.Text style={[styles.letter, brandFontReady() && styles.brandFont, { transform: [{ scale: pop[i] }] }]}>{ch}</Animated.Text>
  );

  return (
    <Animated.View style={[styles.root, { opacity: out }]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.glowWrap, { opacity: glow, transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
      >
        {[320, 240, 170, 110].map((d) => (
          <View key={d} style={[styles.glow, { width: d, height: d, borderRadius: d / 2 }]} />
        ))}
      </Animated.View>

      <View style={styles.word}>
        {letter(0, 'm')}
        {WHEELS.map((w, i) => (
          <Animated.View
            key={i}
            style={{
              marginHorizontal: 2,
              marginBottom: w.lift,
              transform: [
                { translateX: roll[i].interpolate({ inputRange: [0, 1], outputRange: [-320, 0] }) },
                { rotate: roll[i].interpolate({ inputRange: [0, 1], outputRange: ['-600deg', '0deg'] }) },
              ],
            }}
          >
            <View style={[styles.wheel, { borderColor: w.color }]}>
              <View style={styles.notch} />
            </View>
          </Animated.View>
        ))}
        {letter(1, 'vv')}
      </View>

      <Animated.Text
        style={[styles.tag, { opacity: tag, transform: [{ translateY: tag.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}
      >
        Big stuff. Moved easy.
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  glowWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center', marginTop: -40 },
  glow: { position: 'absolute', backgroundColor: C.brand, opacity: 0.07 },
  word: { flexDirection: 'row', alignItems: 'flex-end' },
  letter: { color: '#fff', fontSize: SIZE, fontWeight: '800', includeFontPadding: false },
  brandFont: { fontFamily: 'Fredoka_700Bold', fontWeight: '700' },
  wheel: { width: WHEEL, height: WHEEL, borderRadius: WHEEL / 2, borderWidth: 8, marginBottom: SIZE * 0.08 },
  notch: { position: 'absolute', top: -6, left: WHEEL / 2 - 8 - 3.5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#000' },
  tag: { color: '#A6A6A6', fontSize: 15, fontWeight: '500', marginTop: 22 },
});
