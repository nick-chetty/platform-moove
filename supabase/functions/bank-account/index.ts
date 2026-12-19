// Drivers add the bank account they get paid into. Only the last 4 digits are stored by Mooovv;
// Paystack keeps the full details as a "transfer recipient".
import { HttpError, json, readJson, requireUser, serve } from '../_shared/http.ts';
import { paystack } from '../_shared/paystack.ts';

serve(async (req) => {
  const { user, admin } = await requireUser(req);
  const b = await readJson<any>(req);

  if (b.action === 'banks') {
    const banks = await paystack<any[]>('/bank?country=south%20africa&currency=ZAR&perPage=200');
    return json({ banks: banks.filter((x) => x.active !== false).map((x) => ({ code: x.code, name: x.name })) });
  }

  if (b.action === 'save') {
    const { data: driver } = await admin.from('drivers').select('id').eq('id', user.id).maybeSingle();
    if (!driver) throw new HttpError(403, 'Register as a driver first');
    const account = String(b.account_number ?? '').replace(/\D/g, '');
    const name = String(b.account_name ?? '').trim();
    const code = String(b.bank_code ?? '');
    if (!code) throw new HttpError(400, 'Choose your bank');
    if (account.length < 6 || account.length > 16) throw new HttpError(400, 'Enter a valid account number');
    if (name.length < 2) throw new HttpError(400, 'Enter the account holder name');

    const r = await paystack<{ recipient_code: string; details?: { bank_name?: string } }>('/transferrecipient', {
      method: 'POST',
      body: JSON.stringify({ type: 'basa', name, account_number: account, bank_code: code, currency: 'ZAR' }),
    });
    const bank_name = r.details?.bank_name ?? String(b.bank_name ?? '');
    await admin.from('drivers')
      .update({ paystack_recipient_code: r.recipient_code, bank_name, account_last4: account.slice(-4) })
      .eq('id', user.id);
    return json({ bank_name, account_last4: account.slice(-4) });
  }

  throw new HttpError(400, 'Unknown action');
});
