// Creates a booking with a server-side price. Card bookings get a Paystack checkout link;
// cash bookings (only when cash is switched on in settings) go straight out to drivers.
import { checkPoint, env, HttpError, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { route } from '../_shared/maps.ts';
import { cleanHelpers, cleanItems, fits, loadPricing, price } from '../_shared/pricing.ts';
import { paystack } from '../_shared/paystack.ts';

function address(v: unknown, label: string) {
  const s = String(v ?? '').trim();
  if (s.length < 2) throw new HttpError(400, `Choose a ${label}`);
  return s.slice(0, 200);
}

serve(async (req) => {
  const { user, admin } = await requireUser(req);
  const b = await readJson<any>(req);

  const pickup = checkPoint(b.pickup, 'pickup');
  const dropoff = checkPoint(b.dropoff, 'drop-off');
  const pickupAddress = address(b.pickup?.address, 'pickup address');
  const dropoffAddress = address(b.dropoff?.address, 'drop-off address');
  if (b.payment_method !== 'card' && b.payment_method !== 'cash') throw new HttpError(400, 'Choose how to pay');
  const method: 'card' | 'cash' = b.payment_method;
  const helpers = cleanHelpers(b.helpers);
  const items = cleanItems(b.items);
  const note = b.note ? String(b.note).slice(0, 500) : null;

  const { types, settings, peak } = await loadPricing(admin);
  if (method === 'cash' && !settings.cash_enabled) throw new HttpError(400, 'Mooovv is card only right now');
  const vt = types.find((t) => t.id === b.vehicle_type);
  if (!vt) throw new HttpError(400, 'Choose a vehicle');
  if (!fits(vt, items)) throw new HttpError(400, `Your items won't fit in a ${vt.name}`);

  const { data: profile } = await admin.from('profiles').select('full_name, email').eq('id', user.id).single();
  if (method === 'card' && !profile?.email) throw new HttpError(400, 'Add your email in Account to pay by card');

  // On demand only: don't take a booking (or a payment) when no driver is free to do it.
  const { data: avail } = await admin.rpc('availability', { p_lat: pickup.lat, p_lng: pickup.lng });
  if (!((avail ?? []) as { vehicle_type: string }[]).some((a) => a.vehicle_type === vt.id)) {
    throw new HttpError(409, `No ${vt.name.toLowerCase()} drivers are free near you right now. Try another vehicle.`);
  }

  const r = await route(pickup, dropoff);
  if (r.distance_km < 0.2) throw new HttpError(400, 'Pickup and drop-off are the same place');
  if (r.distance_km > 500) throw new HttpError(400, 'That trip is too long for Mooovv right now');
  const p = price(vt, settings, r.distance_km, helpers, peak);
  const reference = method === 'card' ? `moove_${crypto.randomUUID().replace(/-/g, '')}` : null;

  const { data: booking, error } = await admin
    .from('bookings')
    .insert({
      customer_id: user.id,
      status: method === 'card' ? 'awaiting_payment' : 'requested',
      vehicle_type: vt.id,
      pickup_address: pickupAddress, pickup_lat: pickup.lat, pickup_lng: pickup.lng,
      dropoff_address: dropoffAddress, dropoff_lat: dropoff.lat, dropoff_lng: dropoff.lng,
      distance_km: r.distance_km, duration_min: r.duration_min, route_polyline: r.polyline,
      items, helpers, note, ...p,
      payment_method: method,
      paystack_reference: reference,
    })
    .select('*')
    .single();
  if (error) {
    if (error.code === '23505') throw new HttpError(409, 'You already have a Mooovv in progress');
    throw error;
  }

  if (method === 'cash') return json({ booking });

  const appReturn = typeof b.return_url === 'string' ? b.return_url.slice(0, 300) : '';
  const callback = `${env('SUPABASE_URL')}/functions/v1/payment-return?ref=${reference}&app=${encodeURIComponent(appReturn)}`;
  try {
    const tx = await paystack<{ authorization_url: string }>('/transaction/initialize', {
      method: 'POST',
      body: JSON.stringify({
        email: profile!.email,
        amount: p.price_cents,
        currency: 'ZAR',
        reference,
        callback_url: callback,
        metadata: { booking_id: booking.id, cancel_action: callback },
      }),
    });
    await admin.from('bookings').update({ paystack_auth_url: tx.authorization_url }).eq('id', booking.id);
    return json({ booking: { ...booking, paystack_auth_url: tx.authorization_url } });
  } catch (e) {
    await admin.from('bookings')
      .update({ status: 'cancelled', cancelled_by: 'system', cancelled_at: new Date().toISOString() })
      .eq('id', booking.id);
    throw e;
  }
});
