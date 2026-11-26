import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ApiController } from './controllers/api.controller.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = parseInt(process.env.PORT || '4000', 10);

function getCandidateHtmlPaths(): string[] {
  return [
    path.resolve(__dirname, '..', 'standalone-preview.html'),
    path.resolve(__dirname, '..', '..', 'frontend', 'standalone-preview.html'),
    path.resolve(__dirname, '..', '..', 'frontend', 'dist', 'index.html'),
    path.resolve(__dirname, '..', 'dist', 'index.html'),
    path.resolve(process.cwd(), 'standalone-preview.html'),
    path.resolve(process.cwd(), 'frontend', 'standalone-preview.html'),
    path.resolve(process.cwd(), '..', 'frontend', 'standalone-preview.html'),
    path.resolve(process.cwd(), 'backend', 'standalone-preview.html'),
  ];
}

function parseJsonBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export async function startServer(portOverride?: number) {
  const PORT = portOverride || parseInt(process.env.PORT || '4000', 10);
  // Check if express is available
  let expressModule: any = null;
  let corsModule: any = null;

  try {
    expressModule = (await import('express')).default;
    corsModule = (await import('cors')).default;
  } catch {
    // express not installed, will use native HTTP engine
  }

  if (expressModule && corsModule) {
    const app = expressModule();
    app.use(corsModule());
    app.use(expressModule.json({ limit: '10mb' }));

    app.get('/api/health', (req: any, res: any) => res.json({ status: 'ok', service: 'Wishluck AI Landing Page Builder', timestamp: new Date().toISOString() }));
    app.post('/api/analyze', ApiController.analyzeUrl);
    app.get('/api/presets', ApiController.getPresets);
    app.post('/api/competitors', ApiController.getCompetitors);
    app.post('/api/generate', ApiController.generateDesigns);
    app.post('/api/regenerate-direction', ApiController.regenerateDirection);
    app.post('/api/feedback', ApiController.recordFeedback);
    app.post('/api/publish', ApiController.publishToShopify);
    app.get('/api/export-zip/:runId/:direction', ApiController.exportZip);
    app.get('/api/history', ApiController.getHistory);
    app.post('/api/banner', ApiController.generateBanner);
    app.post('/api/ab-test', ApiController.generateAbTest);

    app.get(['/', '/dashboard'], (req: any, res: any) => {
      for (const p of getCandidateHtmlPaths()) {
        if (fs.existsSync(p)) return res.sendFile(p);
      }
      res.json({ status: 'ok', service: 'Wishluck AI Landing Page Builder' });
    });

    const frontendDist = path.join(process.cwd(), '..', 'frontend', 'dist');
    if (fs.existsSync(frontendDist)) {
      app.use(expressModule.static(frontendDist));
      app.get('*', (req: any, res: any) => res.sendFile(path.join(frontendDist, 'index.html')));
    }

    return new Promise((resolve) => {
      const server = app.listen(PORT, () => {
        console.log(`✨ Wishluck AI Express Backend running on http://localhost:${PORT}`);
        resolve(server);
      });
    });
  }

  // Native ultra-fast zero-dependency Node HTTP engine
  console.log('⚡ Wishluck AI starting on native Node HTTP engine...');
  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Shopify-Access-Token');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://localhost:${PORT}`);
    const pathname = url.pathname;

    const mockRes: any = {
      status(code: number) {
        res.statusCode = code;
        return mockRes;
      },
      json(data: any) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(data));
      },
      setHeader(name: string, val: string | number) {
        res.setHeader(name, String(val));
      },
      send(data: any) {
        res.end(data);
      }
    };

    try {
      if (pathname === '/' || pathname === '/dashboard' || pathname === '/index.html') {
        const candidateHtmlPaths = getCandidateHtmlPaths();
        let served = false;
        for (const htmlPath of candidateHtmlPaths) {
          if (fs.existsSync(htmlPath)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            fs.createReadStream(htmlPath).pipe(res);
            served = true;
            break;
          }
        }
        if (!served) {
          mockRes.json({ status: 'ok', message: 'Wishluck AI Backend running! API endpoints available at /api/...', endpoints: ['/api/health', '/api/presets', '/api/analyze', '/api/competitors', '/api/generate'] });
        }
        return;
      }

      if (pathname === '/api/health' && req.method === 'GET') {
        mockRes.json({ status: 'ok', service: 'Wishluck AI Landing Page Builder', timestamp: new Date().toISOString() });
      } else if (pathname === '/api/analyze' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        await ApiController.analyzeUrl({ body } as any, mockRes);
      } else if (pathname === '/api/presets' && req.method === 'GET') {
        ApiController.getPresets({} as any, mockRes);
      } else if (pathname === '/api/competitors' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        await ApiController.getCompetitors({ body } as any, mockRes);
      } else if (pathname === '/api/generate' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        await ApiController.generateDesigns({ body } as any, mockRes);
      } else if (pathname === '/api/regenerate-direction' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        await ApiController.regenerateDirection({ body } as any, mockRes);
      } else if (pathname === '/api/feedback' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        ApiController.recordFeedback({ body } as any, mockRes);
      } else if (pathname === '/api/publish' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        await ApiController.publishToShopify({ body } as any, mockRes);
      } else if (pathname.startsWith('/api/export-zip/') && req.method === 'GET') {
        const parts = pathname.split('/').filter(Boolean);
        const runId = parts[2] || 'run-1';
        const direction = parts[3] || 'story';
        await ApiController.exportZip({ params: { runId, direction } } as any, mockRes);
      } else if (pathname === '/api/history' && req.method === 'GET') {
        ApiController.getHistory({} as any, mockRes);
      } else if (pathname === '/api/banner' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        ApiController.generateBanner({ body } as any, mockRes);
      } else if (pathname === '/api/ab-test' && req.method === 'POST') {
        const body = await parseJsonBody(req);
        ApiController.generateAbTest({ body } as any, mockRes);
      } else {
        // Simple static file serving if frontend exists
        const frontendDist = path.join(process.cwd(), '..', 'frontend', 'dist');
        const staticFile = path.join(frontendDist, pathname === '/' ? 'index.html' : pathname);
        if (fs.existsSync(staticFile) && !fs.statSync(staticFile).isDirectory()) {
          const ext = path.extname(staticFile);
          const mimeTypes: Record<string, string> = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.svg': 'image/svg+xml',
            '.json': 'application/json'
          };
          res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
          fs.createReadStream(staticFile).pipe(res);
        } else {
          mockRes.status(404).json({ error: 'Endpoint not found' });
        }
      }
    } catch (err: any) {
      mockRes.status(500).json({ error: err.message || 'Internal server error' });
    }
  });

  return new Promise((resolve) => {
    server.listen(PORT, () => {
      console.log(`✨ Wishluck AI Backend running on http://localhost:${PORT}`);
      resolve(server);
    });
  });
}

// Auto start if run directly
if (process.argv[1]?.includes('src/index.ts') || process.argv[1]?.includes('src\\index.ts')) {
  startServer();
}
