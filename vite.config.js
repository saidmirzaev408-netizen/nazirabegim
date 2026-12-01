import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // host: true exposes the dev server on your local Wi-Fi (Network URL) so your phone can open it via QR
  server: { port: 5173, host: true, open: true },
});
