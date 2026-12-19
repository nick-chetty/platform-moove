// Customer cancels (before loading starts). Card payments are refunded automatically.
// Admins can also use this to retry refunds that are still pending.
import { HttpError, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { refund } from '../_shared/paystack.ts';

const CANCELLABLE = ['awaiting_payment', 'requested', 'accepted', 'arrived'];

serve(async (req) => {
  const { user, admin } = await requireUser(req);
  const { booking_id } = await readJson<{ booking_id?: string }>(req);
  if (!booking_id) throw new HttpError(400, 'Missing booking');

  let { data: b } = await admin.from('bookings').select('*').eq('id', booking_id).maybeSingle();
  if (!b) throw new HttpError(404, 'Mooovv not found');
  const { data: me } = await admin.from('profiles').select('is_admin').eq('id', user.id).single();
  const isAdmin = !!me?.is_admin;
  if (b.customer_id !== user.id && !isAdmin) throw new HttpError(403, 'This is not your Mooovv');

  if (CANCELLABLE.includes(b.status)) {
    const { data: updated } = await admin
      .from('bookings')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancelled_by: b.customer_id === user.id ? 'customer' : 'admin',
        payment_status: b.payment_status === 'paid' ? 'refund_pending' : b.payment_status,
      })
      .eq('id', b.id)
      .in('status', CANCELLABLE)
      .select('*')
      .maybeSingle();
    if (!updated) throw new HttpError(409, 'This Mooovv can no longer be cancelled');
    b = updated;
  } else if (!(isAdmin && b.payment_status === 'refund_pending')) {
    throw new HttpError(409, "Loading has started, so this Mooovv can't be cancelled");
  }

  if (b.payment_status === 'refund_pending') {
    try {
      await refund(admin, b);
      b.payment_status = 'refunded';
    } catch (e) {
      console.error('Refund failed; stays refund_pending for an admin to retry', e);
    }
  }
  return json({ booking: b });
});
