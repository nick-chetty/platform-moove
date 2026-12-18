import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { env, HttpError } from './http.ts';

const BASE = 'https://api.paystack.co';

export async function paystack<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${env('PAYSTACK_SECRET_KEY')}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.status === false) {
    console.error('Paystack', path, body);
    throw new HttpError(502, body.message || 'The payment provider returned an error');
  }
  return body.data as T;
}

/** Verify a payment with Paystack and, if it's good, mark the booking paid and send it to drivers. Safe to call twice. */
export async function confirmPayment(admin: SupabaseClient, reference: string) {
  const { data: b } = await admin.from('bookings').select('*').eq('paystack_reference', reference).maybeSingle();
  if (!b) return null;
  if (b.payment_status === 'paid') return b;

  const tx = await paystack<{ status: string; amount: number; currency: string }>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );
  if (tx.status !== 'success') return b;
  if (tx.amount !== b.price_cents || tx.currency !== 'ZAR') {
    console.error('Amount mismatch', reference, tx.amount, b.price_cents);
    return b;
  }

  // If the customer cancelled or it expired while paying, keep that state and flag a refund.
  const stillWaiting = b.status === 'awaiting_payment';
  const { data: updated } = await admin
    .from('bookings')
    .update({
      payment_status: stillWaiting ? 'paid' : 'refund_pending',
      status: stillWaiting ? 'requested' : b.status,
    })
    .eq('id', b.id)
    .eq('payment_status', 'unpaid')
    .select('*')
    .maybeSingle();
  return updated ?? b;
}

export async function refund(admin: SupabaseClient, booking: { id: string; paystack_reference: string | null }) {
  if (!booking.paystack_reference) return;
  await paystack('/refund', { method: 'POST', body: JSON.stringify({ transaction: booking.paystack_reference }) });
  await admin.from('bookings').update({ payment_status: 'refunded' }).eq('id', booking.id);
}

export async function hmacSha512Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
