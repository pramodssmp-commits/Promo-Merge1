import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { compile } from 'tailwindcss';
import fs from 'node:fs/promises';
import path from 'node:path';

function tailwindPlugin(): Plugin {
  let compilerPromise: ReturnType<typeof compile> | null = null;

  async function getCompiler() {
    if (!compilerPromise) {
      compilerPromise = compile('@import "tailwindcss";', {
        base: process.cwd(),
        loadStylesheet: async (id, base) => {
          let resolvedPath: string;
          if (id === 'tailwindcss' || id === 'tailwindcss/index.css') {
            resolvedPath = path.resolve('node_modules/tailwindcss/index.css');
          } else if (id.startsWith('tailwindcss/')) {
            resolvedPath = path.resolve('node_modules/tailwindcss', id.replace('tailwindcss/', ''));
          } else {
            resolvedPath = path.resolve(base || process.cwd(), id);
          }
          const content = await fs.readFile(resolvedPath, 'utf-8');
          return {
            path: resolvedPath,
            base: path.dirname(resolvedPath),
            content,
          };
        },
      });
    }
    return compilerPromise;
  }

  const candidateTokens = new Set<string>();

  async function scanDirectory(dir: string) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== 'dist' && entry.name !== '.git') {
            await scanDirectory(fullPath);
          }
        } else if (/\.(tsx|ts|html|css)$/.test(entry.name)) {
          const content = await fs.readFile(fullPath, 'utf-8');
          const matches = content.match(/[a-zA-Z0-9_\-\/\[\]\:\.\%#]+/g) || [];
          for (const m of matches) {
            candidateTokens.add(m);
          }
        }
      }
    } catch (e) {
      console.error('Scan error:', e);
    }
  }

  return {
    name: 'promomerge-tailwind-compiler',
    enforce: 'pre',
    async buildStart() {
      candidateTokens.clear();
      await scanDirectory(path.resolve('src'));
      try {
        const html = await fs.readFile(path.resolve('index.html'), 'utf-8');
        const matches = html.match(/[a-zA-Z0-9_\-\/\[\]\:\.\%#]+/g) || [];
        for (const m of matches) candidateTokens.add(m);
      } catch {}
    },
    async transform(code, id) {
      if (id.endsWith('.tsx') || id.endsWith('.ts')) {
        const matches = code.match(/[a-zA-Z0-9_\-\/\[\]\:\.\%#]+/g) || [];
        for (const m of matches) candidateTokens.add(m);
      }

      const normalized = path.normalize(id);
      if (normalized.endsWith(path.normalize('src/index.css'))) {
        const compiler = await getCompiler();
        if (candidateTokens.size === 0) {
          await scanDirectory(path.resolve('src'));
        }
        const compiledCss = compiler.build(Array.from(candidateTokens));
        return {
          code: `${compiledCss}\n${code.replace('@import "tailwindcss";', '')}`,
          map: null,
        };
      }
      return null;
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.html')) {
        const cssModule = server.moduleGraph.getModuleById(path.resolve('src/index.css'));
        if (cssModule) {
          server.moduleGraph.invalidateModule(cssModule);
          server.ws.send({
            type: 'update',
            updates: [
              {
                type: 'js-update',
                path: '/src/index.css',
                acceptedPath: '/src/index.css',
                timestamp: Date.now(),
              },
            ],
          });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [tailwindPlugin(), react()],
});
