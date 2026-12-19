// Admin decides on a "Report a problem". No blame on the driver: their earnings are never touched.
//  - refund:   card bookings get Mooovv's own platform fee refunded through Paystack.
//  - settled:  for cash bookings, the admin has sorted it out directly (e.g. EFT of the fee); records the amount.
//  - declined: no refund, with a short note to the customer.
import { HttpError, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { paystack } from '../_shared/paystack.ts';
import { rands, sendPush } from '../_shared/push.ts';

serve(async (req) => {
  const { user, admin } = await requireUser(req);
  const { data: me } = await admin.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!me?.is_admin) throw new HttpError(403, 'Admins only');

  const { issue_id, action, note } = await readJson<{ issue_id?: string; action?: string; note?: string }>(req);
  if (!issue_id || !['refund', 'settled', 'declined'].includes(String(action))) throw new HttpError(400, 'Choose an outcome');

  const { data: issue } = await admin.from('issues').select('*').eq('id', issue_id).maybeSingle();
  if (!issue) throw new HttpError(404, 'Report not found');
  if (issue.status !== 'open') throw new HttpError(409, 'This report was already handled');
  const { data: b } = await admin.from('bookings').select('*').eq('id', issue.booking_id).single();

  const fee = b.price_cents - b.driver_payout_cents; // Mooovv's share only
  let status = action === 'refund' ? 'refunded' : action!;
  let refundCents = action === 'declined' ? 0 : fee;

  if (action === 'refund') {
    if (b.payment_method !== 'card' || b.payment_status !== 'paid' || !b.paystack_reference) {
      throw new HttpError(400, 'Only paid card bookings can be refunded automatically. For cash, settle it directly and choose "Settled".');
    }
    await paystack('/refund', {
      method: 'POST',
      body: JSON.stringify({ transaction: b.paystack_reference, amount: fee, merchant_note: `Mooovv fee refund, report ${issue.id}` }),
    });
  }

  const { data: resolved, error } = await admin.rpc('admin_resolve_issue', {
    p_issue: issue.id, p_status: status, p_refund_cents: refundCents, p_note: note ? String(note).slice(0, 500) : null,
  });
  if (error) throw new HttpError(409, error.message);

  const { data: c } = await admin.from('profiles').select('push_token').eq('id', issue.customer_id).maybeSingle();
  if (c?.push_token) {
    await sendPush([{
      to: c.push_token,
      title: status === 'declined' ? 'About your report' : 'Your report was resolved',
      body: status === 'refunded' ? `We've refunded ${rands(refundCents)} to your card.`
        : status === 'settled' ? `We've settled ${rands(refundCents)} with you.`
        : (note ? String(note).slice(0, 120) : "We looked into it and couldn't offer a refund this time."),
      data: { kind: 'trip', booking_id: b.id },
    }]);
  }
  return json({ issue: resolved });
});
