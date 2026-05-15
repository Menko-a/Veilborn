/**
 * Local debug ingest: listens on 0.0.0.0 (default port 17834) so phones/emulators on LAN can POST
 * the same payloads agentLog sends. Appends one NDJSON line per request to debug-8c6bc2.log.
 *
 * Default 17834 avoids clashing with Cursor's ingest on 7834; agentLog posts to both ports.
 *
 * Run (separate terminal): npm run debug:ingest
 * Override: set DEBUG_INGEST_PORT=7834
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG = path.join(__dirname, '..', 'debug-8c6bc2.log');
const PORT = Number(process.env.DEBUG_INGEST_PORT || 17834);

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Debug-Session-Id');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url && req.url.includes('/ingest/')) {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8').trim();
        if (body) {
          fs.appendFileSync(LOG, body + '\n', 'utf8');
        }
        res.writeHead(204);
        res.end();
      } catch (e) {
        res.writeHead(500);
        res.end(String(e));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[debug-ingest] http://0.0.0.0:${PORT}  ->  ${LOG}`);
});
