import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';

function buildSha() {
  const fromHost = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA;
  if (fromHost) return fromHost.slice(0, 7);
  try {
    const sha = execSync('git rev-parse --short HEAD').toString().trim();
    const dirty = execSync('git status --porcelain').toString().trim();
    return dirty ? `${sha}+local` : sha;
  } catch {
    return 'unknown';
  }
}

export default defineConfig({
  plugins: [react()],
  define: { __BUILD_SHA__: JSON.stringify(buildSha()) },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    watch: {
      ignored: [
        '**/qa/**',
        '**/playwright-report/**',
        '**/test-results/**',
        '**/.logs/**',
      ],
    },
  },
  // Lets the preview build be reached through `tailscale serve` (*.ts.net) as well as localhost.
  preview: { allowedHosts: ['.ts.net'] },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'canonical-inventory', test: /src[\\/]data[\\/]/ },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
            },
            { name: 'validation', test: /node_modules[\\/]zod[\\/]/ },
          ],
        },
      },
    },
  },
});
