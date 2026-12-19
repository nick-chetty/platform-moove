// Admin pays a driver's full positive balance to their bank via Paystack Transfers.
import { HttpError, json, readJson, requireAdmin, serve } from '../_shared/http.ts';
import { paystack } from '../_shared/paystack.ts';

serve(async (req) => {
  const { admin } = await requireAdmin(req);
  const { driver_id } = await readJson<{ driver_id?: string }>(req);
  if (!driver_id) throw new HttpError(400, 'Missing driver');

  const { data: d } = await admin.from('drivers').select('id, paystack_recipient_code').eq('id', driver_id).single();
  if (!d?.paystack_recipient_code) throw new HttpError(400, 'This driver has not added a bank account');

  const { data: rows } = await admin.from('ledger').select('amount_cents').eq('driver_id', driver_id);
  const balance = (rows ?? []).reduce((s, r) => s + r.amount_cents, 0);
  if (balance < 1000) throw new HttpError(400, 'Balance is below R10, nothing to pay');

  // Record first so a double click can't pay twice; undo if Paystack refuses.
  const { data: row, error } = await admin
    .from('ledger')
    .insert({ driver_id, kind: 'payout', amount_cents: -balance, note: 'Payout to bank (processing)' })
    .select('id')
    .single();
  if (error) throw error;

  try {
    const t = await paystack<{ transfer_code: string; status: string }>('/transfer', {
      method: 'POST',
      body: JSON.stringify({
        source: 'balance',
        amount: balance,
        currency: 'ZAR',
        recipient: d.paystack_recipient_code,
        reason: 'Mooovv earnings',
        reference: `payout_${crypto.randomUUID().replace(/-/g, '')}`,
      }),
    });
    await admin.from('ledger').update({ paystack_transfer_code: t.transfer_code, note: `Payout to bank (${t.status})` }).eq('id', row.id);
    return json({ amount_cents: balance, status: t.status });
  } catch (e) {
    await admin.from('ledger').delete().eq('id', row.id);
    throw e;
  }
});
