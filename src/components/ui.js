import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C, R, shadow } from '../theme';

export function Button({ title, onPress, variant = 'primary', icon, disabled, style, small }) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        small && { height: 44, paddingHorizontal: 16 },
        { backgroundColor: v.bg },
        pressed && !disabled && { opacity: 0.8 },
        disabled && { opacity: 0.35 },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={v.fg} style={{ marginRight: 8 }} /> : null}
      <Text style={[styles.btnText, small && { fontSize: 15 }, { color: v.fg }]}>{title}</Text>
    </Pressable>
  );
}

const VARIANTS = {
  primary: { bg: C.ink, fg: '#fff' },
  light: { bg: C.tile, fg: C.ink },
  green: { bg: C.green, fg: '#fff' },
  danger: { bg: C.dangerSoft, fg: C.danger },
};

export function Pill({ label, icon, active, onPress, style }) {
  return (
    <Pressable onPress={onPress} style={[styles.pill, active && { backgroundColor: C.ink }, style]}>
      {icon ? <Icon name={icon} size={16} color={active ? '#fff' : C.ink} style={{ marginRight: 6 }} /> : null}
      <Text style={[styles.pillText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min = 0, max = 20 }) {
  return (
    <View style={styles.stepper}>
      <Pressable hitSlop={8} onPress={() => onChange(Math.max(min, value - 1))} style={[styles.stepBtn, value <= min && { opacity: 0.3 }]}>
        <Icon name="minus" size={18} color={C.ink} />
      </Pressable>
      <Text style={styles.stepVal}>{value}</Text>
      <Pressable hitSlop={8} onPress={() => onChange(Math.min(max, value + 1))} style={styles.stepBtn}>
        <Icon name="plus" size={18} color={C.ink} />
      </Pressable>
    </View>
  );
}

export function RoundButton({ icon, onPress, style }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={[styles.round, shadow, style]}>
      <Icon name={icon} size={22} color={C.ink} />
    </Pressable>
  );
}

export function Row({ icon, title, subtitle, right, onPress, last }) {
  return (
    <Pressable onPress={onPress} style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size={20} color={C.ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.rowSub} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

export function Toggle({ value, onChange }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={[styles.toggle, value && { backgroundColor: C.ink }]}>
      <View style={[styles.knob, value && { transform: [{ translateX: 20 }] }]} />
    </Pressable>
  );
}

export function Grabber() {
  return <View style={styles.grabber} />;
}

const styles = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: R.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  btnText: { fontSize: 17, fontWeight: '600' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 36,
    borderRadius: R.pill,
    backgroundColor: C.tile,
    marginRight: 8,
  },
  pillText: { fontSize: 14, fontWeight: '600', color: C.ink },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.pill, padding: 3 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  stepVal: { width: 30, textAlign: 'center', fontSize: 16, fontWeight: '700', color: C.ink },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  rowIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: C.ink },
  rowSub: { fontSize: 14, color: C.sub, marginTop: 2 },
  toggle: { width: 48, height: 28, borderRadius: 14, backgroundColor: '#DDDDDD', padding: 3 },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: '#DDDDDD', marginBottom: 12 },
});
