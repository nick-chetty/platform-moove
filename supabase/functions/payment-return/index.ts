// Paystack sends the customer here after checkout. We confirm the payment and bounce back into the app.
// Deployed without JWT verification (see config.toml).
import { adminClient } from '../_shared/http.ts';
import { confirmPayment } from '../_shared/paystack.ts';

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const ref = url.searchParams.get('ref') ?? url.searchParams.get('reference') ?? '';
  const app = url.searchParams.get('app') ?? '';

  let paid = false;
  if (/^moove_[a-f0-9]{32}$/.test(ref)) {
    try {
      const b = await confirmPayment(adminClient(), ref);
      paid = b?.payment_status === 'paid';
    } catch (e) {
      console.error(e);
    }
  }

  // Only ever redirect into the Mooovv app (or Expo Go while testing).
  if (/^(moove|exp|exps):\/\//.test(app)) {
    const sep = app.includes('?') ? '&' : '?';
    return new Response(null, { status: 302, headers: { Location: `${app}${sep}ref=${encodeURIComponent(ref)}&paid=${paid ? 1 : 0}` } });
  }
  return new Response(paid ? 'Payment received. You can go back to the Mooovv app.' : 'Payment not completed. Go back to the Mooovv app to try again.', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
});
