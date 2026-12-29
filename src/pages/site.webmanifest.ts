import type { APIRoute } from 'astro';
import { withBase } from '../lib/breaches';

export const GET: APIRoute = () => {
  const manifest = {
    name: 'leaklah.sg — Singapore Data Breach Tracker',
    short_name: 'leaklah.sg',
    description:
      'Public-interest tracker of confirmed data breaches in Singapore, backed strictly by authoritative sources and actionable security guidance.',
    start_url: withBase('/'),
    scope: withBase('/'),
    display: 'standalone',
    background_color: '#f4f6f9',
    theme_color: '#f4f6f9',
    lang: 'en-SG',
    icons: [
      {
        src: withBase('/favicon.svg'),
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: withBase('/apple-touch-icon.png'),
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2) + '\n', {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  });
};
