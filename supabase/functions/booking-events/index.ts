// Called by a Supabase Database Webhook on every insert/update of public.bookings.
// Sends push notifications: job offers to the drivers being asked, status updates to customers.
// Protected by the WEBHOOK_SECRET header. Deployed without JWT verification.
import { adminClient, env } from '../_shared/http.ts';
import { rands, sendPush, type PushMessage } from '../_shared/push.ts';
import { refund } from '../_shared/paystack.ts';

const short = (a: string) => a.split(',')[0];

const CUSTOMER_MSG: Record<string, [string, string]> = {
  accepted: ['Driver found', 'Your driver is on the way to pickup.'],
  arrived: ['Your driver is here', 'Your driver has arrived at pickup.'],
  in_transit: ['On the way', 'Your items are on the road.'],
  delivered: ['Delivered', 'Everything arrived. Tap to rate your driver.'],
  expired: ['No driver available', "Nobody could take this Mooovv, so you won't be charged. Your card payment is being refunded."],
};

Deno.serve(async (req) => {
  try {
    if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) return new Response('forbidden', { status: 403 });
    const evt = await req.json();
    const rec = evt.record;
    const old = evt.old_record;
    const statusChanged = !old || old.status !== rec.status;
    const before: string[] = old?.offered_to ?? [];
    const newlyOffered: string[] = rec.status === 'requested' ? (rec.offered_to ?? []).filter((id: string) => !before.includes(id)) : [];
    const newOffer = newlyOffered.length > 0;
    // No driver, no charge: a card payment on a job that expired (or was paid after it ended) is refunded
    // straight away. Customer cancellations are refunded by the cancel-booking function itself.
    const autoRefund = !!old && rec?.payment_status === 'refund_pending' && old.payment_status !== 'refund_pending' &&
      (rec.status === 'expired' || old.payment_status === 'unpaid');
    if (evt.table !== 'bookings' || !rec || (!statusChanged && !newOffer && !autoRefund)) return new Response('ignored');

    const admin = adminClient();
    if (autoRefund) {
      try {
        await refund(admin, rec);
      } catch (e) {
        console.error('Auto refund failed; stays refund_pending for an admin to retry', e);
      }
    }
    const messages: PushMessage[] = [];
    const tokenOf = async (id: string) =>
      (await admin.from('profiles').select('push_token').eq('id', id).maybeSingle()).data?.push_token as string | undefined;

    // The database offers each job to the nearest free drivers; tell each one, first to accept gets it.
    for (const id of newlyOffered) {
      const token = await tokenOf(id);
      if (token) {
        messages.push({
          to: token,
          title: `New job · ${rands(rec.driver_payout_cents)}`,
          body: `${short(rec.pickup_address)} → ${short(rec.dropoff_address)} · ${rec.distance_km} km · first to accept gets it`,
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
