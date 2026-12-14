import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { writeOfflineFiles } from './scripts/offline-files.js';

export default defineConfig({
  plugins: [
    react(),
    // After each build, list every file the phone must save for offline use.
    { name: 'offline-files', apply: 'build', closeBundle: () => writeOfflineFiles('dist') },
  ],
  test: { include: ['tests/unit/**/*.test.js'] },
});
