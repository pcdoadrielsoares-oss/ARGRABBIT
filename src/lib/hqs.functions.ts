import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import cover from '@/assets/hq-especial-natal-capa.jpg.asset.json';
import { NATAL_RELEASE_AT, isHqReleased } from './hqs-rules';

export const listHqs = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'no-store');
  return [{ id: 'especial-natal', name: 'HQ ESPECIAL NATAL', cover: cover.url, releaseAt: NATAL_RELEASE_AT, released: isHqReleased(NATAL_RELEASE_AT) }];
});

export const openHq = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.literal('especial-natal') }))
  .handler(async () => {
    setResponseHeader('Cache-Control', 'no-store');
    if (!isHqReleased(NATAL_RELEASE_AT)) throw new Error('HQ ESPECIAL NATAL será liberada em 25/12/2026, à meia-noite de Brasília.');
    const { hqsPublicClient } = await import('./hqs.server');
    // The public storage policy independently enforces the same release date.
    const { data, error } = await hqsPublicClient().storage.from('hqs').createSignedUrl('hq-especial-natal.pdf', 300);
    if (error || !data) throw new Error('Não foi possível abrir a HQ. Tente novamente.');
    const url = new URL(data.signedUrl);
    const browserHost = process.env['VITE_SUPABASE_URL'];
    return { url: browserHost ? `${browserHost}${url.pathname}${url.search}` : data.signedUrl };
  });