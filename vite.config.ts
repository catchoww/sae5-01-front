import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** The mkcert certificate of `npm run dev:phone`, see « Demo on a Phone » in the README. */
function phoneCertificate() {
  try {
    return { cert: readFileSync('certs/dev.pem'), key: readFileSync('certs/dev-key.pem') };
  } catch {
    throw new Error(
      'certs/dev.pem and certs/dev-key.pem are missing: see « Demo on a Phone » in the README.',
    );
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'BACK_']);
  // The API and the back office answer on the app's address, as behind the nginx of the image.
  // The Host header is kept, so the back's redirects stay on this address.
  // BACK_URL stays out of .env, which Docker Compose reads too: see .env.
  const toBack = {
    target: env.BACK_URL || 'http://localhost:8000',
    changeOrigin: false,
    xfwd: true,
  };
  const backProxy = { '/api': toBack, '/creator': toBack };

  return {
    server: {
      proxy: backProxy,
      ...(mode === 'phone' && { host: true, https: phoneCertificate() }),
    },
    preview: { proxy: backProxy },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: env.VITE_APP_NAME,
          short_name: env.VITE_APP_SHORT_NAME,
          lang: 'fr',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#fdf4e3',
          theme_color: '#1c5563',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          navigateFallback: 'index.html',
          // The back office pages are Symfony's: the service worker must not answer them with the app.
          navigateFallbackDenylist: [/^\/api/, /^\/creator/],
          globPatterns: [
            '**/*.{js,css,html}',
            '**/*.{svg,png,webp,jpg,jpeg}',
            '**/*-latin-*.woff2',
          ],
          // The real map needs the network for its tiles: its library is not worth 1 MB of install.
          globIgnores: ['**/*-latin-ext-*', '**/maplibre-gl-*'],
        },
      }),
    ],
  };
});
