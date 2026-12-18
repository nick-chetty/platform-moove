import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C } from '../theme';

// Animated brand splash shown after the native splash: wordmark pops in,
// a truck drives across, then it fades into the app.
export default function SplashScreen({ onDone }) {
  const pop = useRef(new Animated.Value(0)).current;
  const drive = useRef(new Animated.Value(0)).current;
  const tag = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(drive, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(tag, { toValue: 1, duration: 500, delay: 250, useNativeDriver: true }),
      ]),
      Animated.delay(450),
      Animated.timing(out, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onDone && onDone());
  }, [pop, drive, tag, out, onDone]);

  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const truckX = drive.interpolate({ inputRange: [0, 1], outputRange: [-220, 220] });
  const tagY = tag.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  return (
    <Animated.View style={[styles.root, { opacity: out }]}>
      <Animated.View style={[styles.wordRow, { opacity: pop, transform: [{ scale }] }]}>
        <Text style={styles.word}>moove</Text>
        <View style={styles.dot} />
      </Animated.View>
      <Animated.Text style={[styles.tag, { opacity: tag, transform: [{ translateY: tagY }] }]}>
        Big stuff. Moved easy.
      </Animated.Text>
      <View style={styles.road}>
        <Animated.View style={{ transform: [{ translateX: truckX }] }}>
          <Icon name="truck-fast" size={30} color={C.brand} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  wordRow: { flexDirection: 'row', alignItems: 'flex-end' },
  word: { color: '#fff', fontSize: 64, fontWeight: '800', letterSpacing: -2.5 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: C.brand, marginLeft: 4, marginBottom: 15 },
  tag: { color: '#9E9E9E', fontSize: 16, fontWeight: '500', marginTop: 8 },
  road: { position: 'absolute', bottom: 110, height: 34, width: '100%', alignItems: 'center', overflow: 'hidden' },
});
