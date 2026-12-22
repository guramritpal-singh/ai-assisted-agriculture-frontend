import type { MetadataRoute } from 'next';

/** Lets the app be added to the Home Screen, which iPhone requires for web push. Colours as in globals.css. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Khet Saathi',
    short_name: 'Khet Saathi',
    start_url: '/',
    display: 'standalone',
    theme_color: '#1f3d2b',
    background_color: '#f4f6f2',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
