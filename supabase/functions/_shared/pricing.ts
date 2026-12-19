import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { HttpError } from './http.ts';

export type VehicleType = {
  id: string; name: string; capacity: number; furniture: boolean; bulk: boolean; tow?: boolean;
  base_cents: number; per_km_cents: number; waiting_fee_cents?: number; active: boolean;
};
export type Settings = {
  platform_fee_pct: number; helper_cents: number; min_fare_cents: number;
  search_radius_km: number; request_expiry_min: number;
  cash_enabled?: boolean; no_peak_vehicles?: string[] | null; no_peak_until?: string | null;
};

// Must match ITEMS in the app (src/data.js). Units = space taken in a vehicle.
export const ITEM_UNITS: Record<string, { units: number; bulk?: boolean; tow?: boolean }> = {
  couch: { units: 3 }, bed: { units: 3 }, table: { units: 2 }, chairs: { units: 0.5 },
  fridge: { units: 2 }, washer: { units: 1.5 }, wardrobe: { units: 3 }, tv: { units: 0.5 },
  desk: { units: 1.5 }, boxes: { units: 0.5 }, rubble: { units: 6, bulk: true }, garden: { units: 4, bulk: true },
  car: { units: 10, tow: true }, motorbike: { units: 3, tow: true },
};

export function cleanItems(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      const n = Math.floor(Number(v));
      if (ITEM_UNITS[k] && n > 0) out[k] = Math.min(n, 50);
    }
  }
  return out;
}

export function fits(vt: VehicleType, items: Record<string, number>): boolean {
  let units = 0, bulk = false, furniture = false, tow = false;
  for (const [k, n] of Object.entries(items)) {
    units += ITEM_UNITS[k].units * n;
    if (ITEM_UNITS[k].tow) tow = true; else if (ITEM_UNITS[k].bulk) bulk = true; else furniture = true;
  }
  // A tow truck carries one vehicle and nothing else; a vehicle can only go on a tow truck.
  return units <= Number(vt.capacity) && (!bulk || vt.bulk) && (!furniture || vt.furniture) && (!tow || !!vt.tow);
}

export type PeakRule = {
  name: string; pct: number; weekdays: number[] | null; month_days: number[] | null;
  from_time: string | null; to_time: string | null;
};
export type Peak = { pct: number; name: string | null };

export async function loadPricing(admin: SupabaseClient) {
  const [t, s, pr] = await Promise.all([
    admin.from('vehicle_types').select('*').eq('active', true).order('sort'),
    admin.from('settings').select('*').eq('id', 1).single(),
    admin.from('peak_rules').select('*').eq('active', true),
  ]);
  if (t.error || s.error) throw new HttpError(500, 'Pricing is unavailable');
  return { types: t.data as VehicleType[], settings: s.data as Settings, peak: peakAt(new Date(), (pr.data ?? []) as PeakRule[]) };
}

/** The busy-time increase at a moment (South African time). Highest matching rule wins; rules don't stack. */
export function peakAt(when: Date, rules: PeakRule[]): Peak {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Johannesburg', weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(when).map((p) => [p.type, p.value]),
  );
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const day = Number(parts.day);
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  let best: Peak = { pct: 0, name: null };
  for (const r of rules) {
    if (r.weekdays && !r.weekdays.includes(weekday)) continue;
    if (r.month_days && !r.month_days.includes(day)) continue;
    if (r.from_time && r.to_time) {
      const a = toMin(r.from_time), b = toMin(r.to_time);
      const inside = a <= b ? minutes >= a && minutes < b : minutes >= a || minutes < b;
      if (!inside) continue;
    }
    if (Number(r.pct) > best.pct) best = { pct: Number(r.pct), name: r.name };
  }
  return best;
}

/**
 * Price rounded to whole rands: base + distance + loaders + the vehicle's flat waiting fee per leg,
 * then any busy-time increase. The driver keeps everything except the platform fee.
 */
/** Some vehicles (bakkies at launch) pay no busy-time extra until a date in settings. */
export function peakFor(vt: VehicleType, s: Settings, peak: Peak, now = new Date()): Peak {
  const exempt = (s.no_peak_vehicles ?? []).includes(vt.id) && (!s.no_peak_until || now < new Date(s.no_peak_until));
  return exempt ? { pct: 0, name: null } : peak;
}

export function price(vt: VehicleType, s: Settings, km: number, helpers: number, busy: Peak = { pct: 0, name: null }) {
  const peak = peakFor(vt, s, busy);
  const waiting_fee_cents = Number(vt.waiting_fee_cents ?? 0);
  const raw = (vt.base_cents + vt.per_km_cents * km + helpers * s.helper_cents + waiting_fee_cents) * (1 + peak.pct / 100);
  const price_cents = Math.max(s.min_fare_cents, Math.round(raw / 100) * 100);
  const driver_payout_cents = Math.round((price_cents * (100 - Number(s.platform_fee_pct))) / 100);
  return { price_cents, driver_payout_cents, waiting_fee_cents, peak_pct: peak.pct, peak_name: peak.name };
}

export function cleanHelpers(v: unknown): number {
  const n = Math.floor(Number(v ?? 0));
  if (!Number.isFinite(n) || n < 0 || n > 4) throw new HttpError(400, 'Choose 0 to 4 loaders');
  return n;
}
