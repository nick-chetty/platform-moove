// Called by a Supabase Database Webhook on every insert/update of public.bookings.
// Sends push notifications: a job offer to the one driver it's offered to, status updates to customers.
// Protected by the WEBHOOK_SECRET header. Deployed without JWT verification.
import { adminClient, env } from '../_shared/http.ts';
import { rands, sendPush, type PushMessage } from '../_shared/push.ts';

const short = (a: string) => a.split(',')[0];

const CUSTOMER_MSG: Record<string, [string, string]> = {
  accepted: ['Driver found', 'Your driver is on the way to pickup.'],
  arrived: ['Your driver is here', 'Your driver has arrived at pickup.'],
  in_transit: ['On the way', 'Your items are on the road.'],
  delivered: ['Delivered', 'Everything arrived. Tap to rate your driver.'],
  expired: ['No driver available', 'Nobody could take this Mooovv. Any card payment is being refunded.'],
};

Deno.serve(async (req) => {
  try {
    if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) return new Response('forbidden', { status: 403 });
    const evt = await req.json();
    const rec = evt.record;
    const old = evt.old_record;
    const statusChanged = !old || old.status !== rec.status;
    const newOffer = rec.status === 'requested' && rec.offered_to && rec.offered_to !== old?.offered_to;
    if (evt.table !== 'bookings' || !rec || (!statusChanged && !newOffer)) return new Response('ignored');

    const admin = adminClient();
    const messages: PushMessage[] = [];
    const tokenOf = async (id: string) =>
      (await admin.from('profiles').select('push_token').eq('id', id).maybeSingle()).data?.push_token as string | undefined;

    // Only the nearest free driver is offered the job (the database picks them).
    if (newOffer) {
      const token = await tokenOf(rec.offered_to);
      if (token) {
        messages.push({
          to: token,
          title: `New job · ${rands(rec.driver_payout_cents)}`,
          body: `${short(rec.pickup_address)} → ${short(rec.dropoff_address)} · ${rec.distance_km} km · tap to accept`,
          data: { kind: 'request', booking_id: rec.id },
        });
      }
    }

    const cm = statusChanged ? CUSTOMER_MSG[rec.status] : undefined;
    if (cm) {
      const t = await tokenOf(rec.customer_id);
      if (t) messages.push({ to: t, title: cm[0], body: cm[1], data: { kind: 'trip', booking_id: rec.id } });
    }

    if (statusChanged && rec.status === 'cancelled' && old?.driver_id) {
      const t = await tokenOf(old.driver_id);
      if (t) messages.push({ to: t, title: 'Job cancelled', body: 'The customer cancelled this job.', data: { kind: 'job', booking_id: rec.id } });
    }

    await sendPush(messages);
    return new Response(`sent ${messages.length}`);
  } catch (e) {
    console.error(e);
    return new Response('error', { status: 500 });
  }
});
