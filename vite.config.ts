import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localSatellitesApiPlugin(): Plugin {
  return {
    name: 'local-satellites-api',
    configureServer(server) {
      server.middlewares.use('/api/satellites', async (req, res) => {
        try {
          const url = new URL(req.url ?? '', 'http://localhost');
          const groupParam = url.searchParams.get('group') ?? 'visual';
          const mod = await server.ssrLoadModule('/api/_lib/celestrak.ts');

          if (!mod.isValidSatelliteGroup(groupParam)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: `Unsupported CelesTrak group "${groupParam}". Allowed groups: ${mod.CELESTRAK_GROUPS.join(', ')}`
              })
            );
            return;
          }

          const { payload, cacheStatus } = await mod.getSatelliteCatalog(groupParam);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('X-Cosmic-Source', payload.source);
          res.setHeader('X-Cosmic-Cache', cacheStatus);
          res.end(JSON.stringify({ ...payload, cacheStatus }));
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Failed to fetch CelesTrak OMM GP catalog',
              source: 'CelesTrak GP (OMM JSON)'
            })
          );
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localSatellitesApiPlugin()],
  worker: {
    format: 'es'
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/@react-three')) {
            return 'vendor-r3f';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
        }
      }
    }
  }
});
