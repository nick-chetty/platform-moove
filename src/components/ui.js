import React from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, ActivityIndicator, Linking } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C, R, shadow } from '../theme';

export function Button({ title, onPress, variant = 'primary', icon, disabled, style, small, loading }) {
  const v = VARIANTS[variant];
  disabled = disabled || loading;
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
      {loading ? <ActivityIndicator color={v.fg} style={{ marginRight: 8 }} /> : null}
      {icon && !loading ? <Icon name={icon} size={20} color={v.fg} style={{ marginRight: 8 }} /> : null}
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

export function Field({ icon, label, style, ...props }) {
  return (
    <View style={style}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <View style={styles.field}>
        {icon ? <Icon name={icon} size={20} color={C.sub} style={{ marginRight: 10 }} /> : null}
        <TextInput placeholderTextColor={C.faint} style={styles.fieldInput} {...props} />
      </View>
    </View>
  );
}

export function Loading({ label }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={C.ink} />
      {label ? <Text style={styles.loadingText}>{label}</Text> : null}
    </View>
  );
}

export function Notice({ text, tone = 'info', style }) {
  const bg = tone === 'error' ? C.dangerSoft : tone === 'good' ? C.greenSoft : C.tile;
  const fg = tone === 'error' ? C.danger : tone === 'good' ? C.green : C.ink;
  const icon = tone === 'error' ? 'alert-circle-outline' : tone === 'good' ? 'check-circle-outline' : 'information-outline';
  return (
    <View style={[styles.notice, { backgroundColor: bg }, style]}>
      <Icon name={icon} size={20} color={fg} />
      <Text style={[styles.noticeText, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function Grabber() {
  return <View style={styles.grabber} />;
}

const styles = StyleSheet.create({
  agree: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  agreeText: { flex: 1, marginLeft: 10, fontSize: 14, lineHeight: 20, color: C.sub },
  agreeLink: { color: C.ink, fontWeight: '700', textDecorationLine: 'underline' },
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
  fieldLabel: { fontSize: 14, fontWeight: '600', color: C.ink, marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.tile, borderRadius: R.md, paddingHorizontal: 14, height: 54 },
  fieldInput: { flex: 1, fontSize: 17, color: C.ink },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg, padding: 24 },
  loadingText: { marginTop: 12, fontSize: 15, color: C.sub, textAlign: 'center' },
  notice: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: R.md, padding: 12 },
  noticeText: { flex: 1, marginLeft: 10, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: '#DDDDDD', marginBottom: 12 },
});

// Tick box with a link, e.g. "I agree to the Terms".
export function Agree({ value, onChange, text, linkText, url }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={styles.agree} accessibilityRole="checkbox" accessibilityState={{ checked: value }}>
      <Icon name={value ? 'checkbox-marked' : 'checkbox-blank-outline'} size={24} color={C.ink} />
      <Text style={styles.agreeText}>
        {text}
        {linkText ? <Text style={styles.agreeLink} onPress={() => Linking.openURL(url)}>{linkText}</Text> : null}
      </Text>
    </Pressable>
  );
}
