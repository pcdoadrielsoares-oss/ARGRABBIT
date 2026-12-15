import { createClient } from '@supabase/supabase-js';

export function hqsPublicClient() {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const host = process.env['SUPABASE_URL'];
  if (!key || !host) throw new Error('Não foi possível conectar às HQs. Tente novamente.');
  return createClient(host, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
}