// Paystack → Mooovv events. Signature-checked. Deployed without JWT verification.
// Set this URL in Paystack: Settings → API Keys & Webhooks → Webhook URL.
import { adminClient, env } from '../_shared/http.ts';
import { confirmPayment, hmacSha512Hex, safeEqual } from '../_shared/paystack.ts';

Deno.serve(async (req) => {
  try {
    const raw = await req.text();
    const expected = await hmacSha512Hex(env('PAYSTACK_SECRET_KEY'), raw);
    if (!safeEqual(req.headers.get('x-paystack-signature') ?? '', expected)) {
      return new Response('invalid signature', { status: 401 });
    }
    const evt = JSON.parse(raw);
    const admin = adminClient();

    if (evt.event === 'charge.success' && typeof evt.data?.reference === 'string') {
      await confirmPayment(admin, evt.data.reference);
    }

    if (evt.event === 'transfer.failed' || evt.event === 'transfer.reversed') {
      // Put the money back on the driver's balance (once).
      const code = evt.data?.transfer_code;
      const { data: payout } = await admin.from('ledger').select('*').eq('paystack_transfer_code', code).eq('kind', 'payout').maybeSingle();
      const { data: already } = await admin.from('ledger').select('id').eq('paystack_transfer_code', code).eq('kind', 'adjustment').maybeSingle();
      if (payout && !already) {
        await admin.from('ledger').insert({
          driver_id: payout.driver_id,
          kind: 'adjustment',
          amount_cents: -payout.amount_cents,
          note: `Payout ${evt.event === 'transfer.failed' ? 'failed' : 'reversed'}; amount returned to balance`,
          paystack_transfer_code: code,
        });
      }
    }

    if (evt.event === 'transfer.success') {
      await admin.from('ledger').update({ note: 'Paid to bank' }).eq('paystack_transfer_code', evt.data?.transfer_code).eq('kind', 'payout');
    }
    return new Response('ok');
  } catch (e) {
    console.error(e);
    return new Response('error', { status: 500 });
  }
});
