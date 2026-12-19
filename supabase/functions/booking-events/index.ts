// Called by a Supabase Database Webhook on every insert/update of public.bookings.
// Sends push notifications: new requests to nearby drivers, status updates to customers.
// Protected by the WEBHOOK_SECRET header. Deployed without JWT verification.
import { adminClient, env } from '../_shared/http.ts';
import { haversineKm } from '../_shared/maps.ts';
import { rands, sendPush, type PushMessage } from '../_shared/push.ts';

const short = (a: string) => a.split(',')[0];

const CUSTOMER_MSG: Record<string, [string, string]> = {
  accepted: ['Driver found', 'Your driver is on the way to pickup.'],
  arrived: ['Your driver is here', 'Your driver has arrived at pickup.'],
  in_transit: ['On the way', 'Your items are on the road.'],
  delivered: ['Delivered', 'Everything arrived. Tap to rate your driver.'],
  expired: ['No driver available', 'Nobody could take this moove. Any card payment is being refunded.'],
};

Deno.serve(async (req) => {
  try {
    if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) return new Response('forbidden', { status: 403 });
    const evt = await req.json();
    const rec = evt.record;
    const old = evt.old_record;
    if (evt.table !== 'bookings' || !rec || (old && old.status === rec.status)) return new Response('ignored');

    const admin = adminClient();
    const messages: PushMessage[] = [];
    const tokenOf = async (id: string) =>
      (await admin.from('profiles').select('push_token').eq('id', id).maybeSingle()).data?.push_token as string | undefined;

    if (rec.status === 'requested') {
      const { data: s } = await admin.from('settings').select('search_radius_km').eq('id', 1).single();
      const { data: drivers } = await admin
        .from('drivers')
        .select('id, lat, lng, profiles!inner(push_token)')
        .eq('status', 'approved')
        .eq('online', true)
        .eq('vehicle_type', rec.vehicle_type);
      const from = { lat: rec.pickup_lat, lng: rec.pickup_lng };
      for (const d of (drivers ?? []) as any[]) {
        const token = d.profiles?.push_token;
        if (!token || d.lat == null) continue;
        if (haversineKm(from, { lat: d.lat, lng: d.lng }) > Number(s?.search_radius_km ?? 30)) continue;
        messages.push({
          to: token,
          title: `New moove · ${rands(rec.driver_payout_cents)}`,
          body: `${short(rec.pickup_address)} → ${short(rec.dropoff_address)} · ${rec.distance_km} km`,
          data: { kind: 'request', booking_id: rec.id },
        });
      }
    }

    const cm = CUSTOMER_MSG[rec.status];
    if (cm) {
      const t = await tokenOf(rec.customer_id);
      if (t) messages.push({ to: t, title: cm[0], body: cm[1], data: { kind: 'trip', booking_id: rec.id } });
    }

    if (rec.status === 'cancelled' && old?.driver_id) {
      const t = await tokenOf(old.driver_id);
      if (t) messages.push({ to: t, title: 'Mooovv cancelled', body: 'The customer cancelled this moove.', data: { kind: 'job', booking_id: rec.id } });
    }

    await sendPush(messages);
    return new Response(`sent ${messages.length}`);
  } catch (e) {
    console.error(e);
    return new Response('error', { status: 500 });
  }
});
