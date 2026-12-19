// Deletes the caller's account (Apple and Google require this in the app).
// Personal details, push token and driver documents are removed and the login is deleted, so the same
// phone number can sign up again. Past bookings and payments stay on record, without the person's
// name or contact details, because they are financial records Mooovv may need to keep for tax.
import { HttpError, json, requireUser, serve } from '../_shared/http.ts';

const LIVE = ['awaiting_payment', 'requested', 'accepted', 'arrived', 'loading', 'in_transit'];

serve(async (req) => {
  const { user, admin } = await requireUser(req);
  const id = user.id;

  const { count: live } = await admin
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .or(`customer_id.eq.${id},driver_id.eq.${id}`)
    .in('status', LIVE);
  if (live) throw new HttpError(409, 'Finish or cancel your current Mooovv first');

  const { data: driver } = await admin.from('drivers').select('id').eq('id', id).maybeSingle();
  if (driver) {
    const { data: rows } = await admin.from('ledger').select('amount_cents').eq('driver_id', id);
    const owed = (rows ?? []).reduce((s, r) => s + Number(r.amount_cents), 0);
    if (owed > 0) {
      throw new HttpError(409, `You still have R${(owed / 100).toFixed(2)} to be paid. Delete your account after your next payout.`);
    }
    const { data: files } = await admin.storage.from('driver-docs').list(id);
    if (files?.length) await admin.storage.from('driver-docs').remove(files.map((f) => `${id}/${f.name}`));
    await admin.from('drivers').update({
      online: false, status: 'suspended', status_note: 'Account deleted by the driver',
      lat: null, lng: null, heading: null, docs: {}, paystack_recipient_code: null, bank_name: null, account_last4: null,
    }).eq('id', id);
  }

  await admin.from('profiles').update({ full_name: 'Deleted user', email: null, phone: null, push_token: null }).eq('id', id);
  // Soft delete keeps the login row (so old bookings still point somewhere) but removes the phone
  // number and email from it and stops it from signing in.
  const { error } = await admin.auth.admin.deleteUser(id, true);
  if (error) throw new HttpError(500, 'Could not delete your login. Please contact support.');
  return json({ deleted: true });
});
