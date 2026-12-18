import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

export function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new HttpError(500, `Server is missing the ${name} setting`);
  return v;
}

export function optionalEnv(name: string): string | undefined {
  return Deno.env.get(name) || undefined;
}

/** Service-role client: bypasses row-level security. Only use after checking the caller. */
export function adminClient(): SupabaseClient {
  return createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireUser(req: Request): Promise<{ user: User; admin: SupabaseClient }> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'Please sign in');
  const admin = adminClient();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, 'Your session expired. Please sign in again.');
  return { user: data.user, admin };
}

export async function requireAdmin(req: Request) {
  const ctx = await requireUser(req);
  const { data } = await ctx.admin.from('profiles').select('is_admin').eq('id', ctx.user.id).single();
  if (!data?.is_admin) throw new HttpError(403, 'Admins only');
  return ctx;
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, 'Invalid request');
  }
}

/** Wraps a handler with CORS, JSON errors and logging. */
export function serve(fn: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
    try {
      return await fn(req);
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status >= 500) console.error(e);
      const message = e instanceof HttpError ? e.message : 'Something went wrong. Please try again.';
      return json({ error: message }, status);
    }
  });
}

export function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function checkPoint(p: unknown, label: string): { lat: number; lng: number } {
  const o = p as { lat?: unknown; lng?: unknown } | null;
  if (!o || !isNum(o.lat) || !isNum(o.lng) || Math.abs(o.lat) > 90 || Math.abs(o.lng) > 180) {
    throw new HttpError(400, `Choose a valid ${label}`);
  }
  return { lat: o.lat, lng: o.lng };
}
