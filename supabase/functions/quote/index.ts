// Prices and arrival times for every vehicle type on a route.
import { checkPoint, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { haversineKm, route } from '../_shared/maps.ts';
import { cleanHelpers, loadPricing, price } from '../_shared/pricing.ts';

serve(async (req) => {
  const { admin } = await requireUser(req);
  const b = await readJson<any>(req);
  const pickup = checkPoint(b.pickup, 'pickup');
  const dropoff = checkPoint(b.dropoff, 'drop-off');
  const helpers = cleanHelpers(b.helpers);

  const fresh = new Date(Date.now() - 5 * 60_000).toISOString();
  const [r, { types, settings }, online] = await Promise.all([
    route(pickup, dropoff),
    loadPricing(admin),
    admin.from('drivers').select('vehicle_type, lat, lng').eq('status', 'approved').eq('online', true).gte('location_at', fresh),
  ]);

  // Nearest online driver per vehicle type → rough ETA at ~30 km/h.
  const nearest: Record<string, number> = {};
  for (const d of online.data ?? []) {
    if (d.lat == null || d.lng == null) continue;
    const km = haversineKm(pickup, { lat: d.lat, lng: d.lng });
    if (km <= Number(settings.search_radius_km) && (nearest[d.vehicle_type] == null || km < nearest[d.vehicle_type])) {
      nearest[d.vehicle_type] = km;
    }
  }

  return json({
    route: r,
    helper_cents: settings.helper_cents,
    options: types.map((vt) => ({
      vehicle_type: vt.id,
      ...price(vt, settings, r.distance_km, helpers),
      eta_min: nearest[vt.id] == null ? null : Math.max(2, Math.round(nearest[vt.id] * 1.3 * 2)),
    })),
  });
});
