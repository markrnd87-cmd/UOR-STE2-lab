import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'inline-lex-model-sources',
        enforce: 'pre',
        load(id: string): string | null {
          const cleanId = id.split('?')[0];
          if (!cleanId.endsWith('/src/lib/lexModelSources.ts')) {
            return null;
          }
          const modelDir = path.resolve(import.meta.dirname, 'model/uor-ste2/src');
          const read = (file: string) =>
            JSON.stringify(fs.readFileSync(path.join(modelDir, file), 'utf8').trimEnd());
          return [
            `export const STE_Q8_LEX_TEX = ${read('Q8Errors.lex.tex')};`,
            `export const STE_EPISTEMIC_GATE_LEX_TEX = ${read('EpistemicGate.lex.tex')};`,
            `export const STE_AUDITOR_LEX_TEX = ${read('SteAuditor.lex.tex')};`,
          ].join('\n');
        },
      },
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
