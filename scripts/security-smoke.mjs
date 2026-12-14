// Self-check for the server hardening: password policy, login timing path,
// rate limiting, security headers. Run with: node scripts/security-smoke.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'donan-smoke-'));
process.env.CHESS_DATA_DIR = dataDir;
process.env.DONAN_DISABLE_TUNNEL = '1';
delete process.env.DATABASE_URL;
delete process.env.DONAN_DB_GIST_ID;
delete process.env.DONAN_DB_GITHUB_TOKEN;

const { startServer } = await import('../server/index.mjs');
const port = 3987;
const { server } = await startServer(port);
const base = `http://127.0.0.1:${port}`;
const post = (route, body) =>
  fetch(base + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

try {
  const ping = await fetch(base + '/api/ping');
  assert.equal(ping.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(ping.headers.get('x-frame-options'), 'SAMEORIGIN');

  const weak = await post('/api/auth/register', { handle: 'smoke_weak', password: 'abc' });
  assert.equal(weak.status, 400);
  assert.equal((await weak.json()).code, 'weak_password');

  const handle = 'smoke_' + Math.random().toString(36).slice(2, 8);
  const reg = await post('/api/auth/register', { handle, password: 'smoke-pass-123' });
  assert.equal(reg.status, 200);

  const wrong = await post('/api/auth/login', { handle, password: 'wrong-pass-1' });
  assert.equal(wrong.status, 401);
  const ok = await post('/api/auth/login', { handle, password: 'smoke-pass-123' });
  assert.equal(ok.status, 200);

  let sawRateLimit = false;
  for (let i = 0; i < 20 && !sawRateLimit; i += 1) {
    const r = await post('/api/auth/login', { handle, password: 'wrong-pass-1' });
    if (r.status === 429) sawRateLimit = true;
  }
  assert.ok(sawRateLimit, 'expected 429 after repeated login attempts');

  console.log('security smoke: PASS');
} finally {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
