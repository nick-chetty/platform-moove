import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C, R } from '../theme';

export default function WelcomeScreen({ onPick }) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <View style={styles.logoRow}>
          <View style={styles.logo}>
            <Icon name="truck-fast" size={26} color="#fff" />
          </View>
          <Text style={styles.brand}>moove</Text>
        </View>
        <Text style={styles.hero}>Big stuff.{'\n'}Moved easy.</Text>
        <Text style={styles.sub}>
          Couches, fridges, a whole house or a load of rubble. Book a bakkie, van or truck in a few
          taps, with loaders if you need them.
        </Text>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.ask}>How do you want to use Moove?</Text>
        <RoleCard
          icon="sofa-outline"
          title="I need something moved"
          subtitle="Book a moove"
          color={C.primary}
          onPress={() => onPick('customer')}
        />
        <RoleCard
          icon="steering"
          title="I drive a bakkie or truck"
          subtitle="Earn with your vehicle"
          color={C.mint}
          onPress={() => onPick('driver')}
        />
        <Text style={styles.fine}>Prototype · Durban, South Africa</Text>
      </View>
    </SafeAreaView>
  );
}

function RoleCard({ icon, title, subtitle, color, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <View style={[styles.cardIcon, { backgroundColor: color }]}>
        <Icon name={icon} size={26} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub}>{subtitle}</Text>
      </View>
      <Icon name="chevron-right" size={26} color={C.faint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.ink },
  top: { flex: 1, paddingHorizontal: 24, paddingTop: 24, justifyContent: 'center' },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 36 },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brand: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  hero: { color: '#fff', fontSize: 44, fontWeight: '800', lineHeight: 48, letterSpacing: -1 },
  sub: { color: '#B9B9C2', fontSize: 16, lineHeight: 23, marginTop: 16, maxWidth: 340 },
  bottom: {
    backgroundColor: C.bg,
    borderTopLeftRadius: R.xl,
    borderTopRightRadius: R.xl,
    padding: 20,
    paddingBottom: 28,
  },
  ask: { fontSize: 15, fontWeight: '700', color: C.sub, marginBottom: 12, marginLeft: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.line,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.ink },
  cardSub: { fontSize: 14, color: C.sub, marginTop: 2 },
  fine: { textAlign: 'center', color: C.faint, fontSize: 12, marginTop: 8 },
});
