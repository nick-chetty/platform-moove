// Prices, and how soon a free driver can be there, for every vehicle type on a route.
import { checkPoint, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { route } from '../_shared/maps.ts';
import { cleanHelpers, loadPricing, price } from '../_shared/pricing.ts';

serve(async (req) => {
  const { admin } = await requireUser(req);
  const b = await readJson<any>(req);
  const pickup = checkPoint(b.pickup, 'pickup');
  const dropoff = checkPoint(b.dropoff, 'drop-off');
  const helpers = cleanHelpers(b.helpers);

  const [r, { types, settings, peak }, avail] = await Promise.all([
    route(pickup, dropoff),
    loadPricing(admin),
    admin.rpc('availability', { p_lat: pickup.lat, p_lng: pickup.lng }),
  ]);

  // Free drivers (online, not on a job) per vehicle type → rough ETA at ~30 km/h on roads.
  const free: Record<string, { count: number; km: number }> = {};
  for (const a of (avail.data ?? []) as { vehicle_type: string; free_count: number; nearest_km: number }[]) {
    free[a.vehicle_type] = { count: a.free_count, km: a.nearest_km };
  }

  return json({
    route: r,
    helper_cents: settings.helper_cents,
    cash_enabled: !!settings.cash_enabled,
    peak,
    options: types.map((vt) => ({
      vehicle_type: vt.id,
      ...price(vt, settings, r.distance_km, helpers, peak),
      free_drivers: free[vt.id]?.count ?? 0,
      eta_min: free[vt.id] == null ? null : Math.max(2, Math.round(free[vt.id].km * 1.3 * 2)),
    })),
  });
});
