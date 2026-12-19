import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { HttpError } from './http.ts';

export type VehicleType = {
  id: string; name: string; capacity: number; furniture: boolean; bulk: boolean; tow?: boolean;
  base_cents: number; per_km_cents: number; active: boolean;
};
export type Settings = {
  platform_fee_pct: number; helper_cents: number; min_fare_cents: number;
  search_radius_km: number; request_expiry_min: number; waiting_fee_cents?: number;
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

export async function loadPricing(admin: SupabaseClient) {
  const [t, s] = await Promise.all([
    admin.from('vehicle_types').select('*').eq('active', true).order('sort'),
    admin.from('settings').select('*').eq('id', 1).single(),
  ]);
  if (t.error || s.error) throw new HttpError(500, 'Pricing is unavailable');
  return { types: t.data as VehicleType[], settings: s.data as Settings };
}

/** Price rounded to whole rands, including the flat waiting fee per trip; driver keeps everything except the platform fee. */
export function price(vt: VehicleType, s: Settings, km: number, helpers: number) {
  const waiting_fee_cents = Number(s.waiting_fee_cents ?? 0);
  const raw = vt.base_cents + vt.per_km_cents * km + helpers * s.helper_cents + waiting_fee_cents;
  const price_cents = Math.max(s.min_fare_cents, Math.round(raw / 100) * 100);
  const driver_payout_cents = Math.round((price_cents * (100 - Number(s.platform_fee_pct))) / 100);
  return { price_cents, driver_payout_cents, waiting_fee_cents };
}

export function cleanHelpers(v: unknown): number {
  const n = Math.floor(Number(v ?? 0));
  if (!Number.isFinite(n) || n < 0 || n > 4) throw new HttpError(400, 'Choose 0 to 4 loaders');
  return n;
}
