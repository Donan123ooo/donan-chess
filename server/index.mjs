import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { Chess } from 'chess.js';
import { Pool } from 'pg';
import {
  analyzeFenStream,
  getStockfishStatus,
  reviewFensStream,
  shutdownStockfish,
} from './stockfish.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_APP_DIR = path.join(ROOT_DIR, 'dist-app');
const DEFAULT_ANDROID_APK_URL =
  process.env.DOWNLOAD_APK_URL ||
  'https://github.com/Donan123ooo/donan-chess/releases/latest/download/DonanChess-Android.apk';
const DEFAULT_WINDOWS_EXE_URL =
  process.env.DOWNLOAD_EXE_URL ||
  'https://github.com/Donan123ooo/donan-chess/releases/latest/download/DonanChess-Portable.exe';

const TIME_CONTROLS_MAP = {
  '1+0': { id: '1+0', label: '1 min', category: 'bullet', initialMs: 60_000, incrementMs: 0 },
  '1+1': { id: '1+1', label: '1 | 1', category: 'bullet', initialMs: 60_000, incrementMs: 1_000 },
  '2+1': { id: '2+1', label: '2 | 1', category: 'bullet', initialMs: 120_000, incrementMs: 1_000 },
  '3+0': { id: '3+0', label: '3 min', category: 'blitz', initialMs: 180_000, incrementMs: 0 },
  '3+2': { id: '3+2', label: '3 | 2', category: 'blitz', initialMs: 180_000, incrementMs: 2_000 },
  '5+0': { id: '5+0', label: '5 min', category: 'blitz', initialMs: 300_000, incrementMs: 0 },
  '10+0': { id: '10+0', label: '10 min', category: 'rapid', initialMs: 600_000, incrementMs: 0 },
  '15+10': { id: '15+10', label: '15 | 10', category: 'rapid', initialMs: 900_000, incrementMs: 10_000 },
  '30+0': { id: '30+0', label: '30 min', category: 'rapid', initialMs: 1_800_000, incrementMs: 0 },
  unlimited: { id: 'unlimited', label: '∞', category: 'unlimited', initialMs: 0, incrementMs: 0 },
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function clientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return `${forwarded || req.socket?.remoteAddress || 'unknown'}|${req.socket?.remoteAddress || ''}`;
}

const rateBuckets = new Map();
function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  let bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.start > windowMs) {
    bucket = { start: now, count: 0 };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;
  if (rateBuckets.size > 5000) {
    for (const [k, b] of rateBuckets) if (now - b.start > windowMs) rateBuckets.delete(k);
  }
  return bucket.count > limit;
}

function applySecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  }
}

function isLoopbackRequest(req) {
  const addr = req.socket?.remoteAddress || '';
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

function randomCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getLanIps() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        ips.push(net.address);
      }
    }
  }
  // Prefer typical home/office Wi-Fi LAN IPs first (192.168.*, 10.*) over virtual adapters
  ips.sort((a, b) => {
    const score = (ip) =>
      ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : ip.startsWith('172.') ? 2 : 3;
    return score(a) - score(b);
  });
  return ips;
}

/**
 * Standard FIDE / Chess.com Elo:
 * - Provisional (< 15 games in category): K = 40
 * - Established (< 2100): K = 24
 * - Master (>= 2100): K = 16
 */
function computeStandardElo(playerRating, opponentRating, score, gamesInCategory = 15) {
  const k = gamesInCategory < 15 ? 40 : playerRating >= 2100 ? 16 : 24;
  const expected = 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
  return Math.round(k * (score - expected));
}

const DEFAULT_AVATAR = { emoji: '♘', bg: 'linear-gradient(135deg, #6fa43c 0%, #3d6e22 100%)' };

function defaultStatsForRatings(ratings = { bullet: 1000, blitz: 1000, rapid: 1000 }) {
  return {
    bullet: { games: 0, wins: 0, losses: 0, draws: 0, peak: ratings.bullet ?? 1000 },
    blitz: { games: 0, wins: 0, losses: 0, draws: 0, peak: ratings.blitz ?? 1000 },
    rapid: { games: 0, wins: 0, losses: 0, draws: 0, peak: ratings.rapid ?? 1000 },
  };
}

function normalizeHandle(raw) {
  const h = String(raw || '').trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(h)) return null;
  return h;
}

function hashPassword(password, existingSalt = null) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hex] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const target = Buffer.from(hex, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Private-Network': 'true',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

export async function startServer(port = Number(process.env.PORT || 3001)) {
  const dataDir = process.env.CHESS_DATA_DIR || path.join(__dirname, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'db.json');

  let db = {
    users: {},
    sessions: {},
    settings: { maintenanceMode: false, allowRegistration: true, announcement: '' },
    auditLogs: [],
  };

  function applyParsedDb(parsed) {
    if (parsed && typeof parsed.users === 'object') {
      db = {
        users: parsed.users || {},
        sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
        settings: {
          maintenanceMode: Boolean(parsed.settings?.maintenanceMode),
          allowRegistration:
            typeof parsed.settings?.allowRegistration === 'boolean'
              ? parsed.settings.allowRegistration
              : true,
          announcement: typeof parsed.settings?.announcement === 'string' ? parsed.settings.announcement : '',
        },
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs.slice(0, 100) : [],
      };
    }
  }

  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf8');
      applyParsedDb(JSON.parse(raw));
    }
  } catch {
    // start fresh if local db is corrupted
  }

  function hydrateUserShape(user) {
    if (!user.ratings) user.ratings = { bullet: 800, blitz: 950, rapid: 1050 };
    if (!user.avatar) user.avatar = { ...DEFAULT_AVATAR };
    if (typeof user.bio !== 'string') user.bio = '';
    if (!user.stats) user.stats = defaultStatsForRatings(user.ratings);
    for (const cat of ['bullet', 'blitz', 'rapid']) {
      if (!user.stats[cat]) {
        user.stats[cat] = { games: 0, wins: 0, losses: 0, draws: 0, peak: user.ratings[cat] ?? 1000 };
      }
      if (typeof user.stats[cat].peak !== 'number') {
        user.stats[cat].peak = user.ratings[cat] ?? 1000;
      }
    }
    if (!Array.isArray(user.ratingHistory)) user.ratingHistory = [];
    if (!Array.isArray(user.recentMatches)) user.recentMatches = [];
    if (!Array.isArray(user.friends)) user.friends = [];
    if (!Array.isArray(user.incomingRequests)) user.incomingRequests = [];
    if (!Array.isArray(user.outgoingRequests)) user.outgoingRequests = [];
    if (typeof user.winStreak !== 'number') user.winStreak = 0;
    if (typeof user.bestWinStreak !== 'number') user.bestWinStreak = 0;
    if (typeof user.banned !== 'boolean') user.banned = false;
    if (typeof user.banReason !== 'string') user.banReason = '';
    return user;
  }

  function isAdminUser(user) {
    return Boolean(user && (user.isAdmin || (user.handle && user.handle.toLowerCase() === 'admin')));
  }

  function isRootAdminUser(user) {
    return Boolean(user && user.handle && user.handle.toLowerCase() === 'admin');
  }

  let persistenceMode = 'local-disk';
  let lastCloudSyncAt = null;
  let pgPool = null;
  const gistId = (process.env.DONAN_DB_GIST_ID || '').trim();
  const gistToken = (process.env.DONAN_DB_GITHUB_TOKEN || '').trim();
  let cloudTimer = null;
  let cloudFlushChain = Promise.resolve();

  function writeLocalDiskNow() {
    try {
      const tmp = dbPath + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
      fs.renameSync(tmp, dbPath);
    } catch {
      // ignore local disk write errors
    }
  }

  async function writeCloudBackendOnce() {
    if (persistenceMode === 'postgres' && pgPool) {
      await pgPool.query(
        `INSERT INTO donan_kv (k, v, updated_at)
         VALUES ('db', $1::jsonb, NOW())
         ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated_at = NOW()`,
        [JSON.stringify(db)],
      );
      lastCloudSyncAt = Date.now();
    } else if (persistenceMode === 'github-gist' && gistId && gistToken) {
      const res = await fetch(`https://api.github.com/gists/${gistId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${gistToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'DonanChess-Server',
        },
        body: JSON.stringify({
          files: {
            'donan-db.json': { content: JSON.stringify(db) },
          },
        }),
      });
      if (!res.ok) {
        throw new Error(`Gist PATCH failed: ${res.status}`);
      }
      lastCloudSyncAt = Date.now();
    }
  }

  function flushCloudDbNow() {
    if (persistenceMode === 'local-disk') return Promise.resolve();
    cloudFlushChain = cloudFlushChain.then(async () => {
      try {
        await writeCloudBackendOnce();
      } catch (err) {
        try {
          await new Promise((r) => setTimeout(r, 350));
          await writeCloudBackendOnce();
        } catch (retryErr) {
          console.error('Cloud DB flush error:', retryErr?.message || err?.message);
        }
      }
    });
    return cloudFlushChain;
  }

  async function initCloudDb() {
    const databaseUrl = (process.env.DATABASE_URL || '').trim();
    if (databaseUrl) {
      try {
        const isLocalPg = /localhost|127\.0\.0\.1/i.test(databaseUrl);
        pgPool = new Pool({
          connectionString: databaseUrl,
          ssl: isLocalPg ? false : { rejectUnauthorized: false },
          max: 4,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 10_000,
        });
        await pgPool.query(
          `CREATE TABLE IF NOT EXISTS donan_kv (
            k TEXT PRIMARY KEY,
            v JSONB NOT NULL,
            updated_at TIMESTAMPTZ DEFAULT NOW()
          )`,
        );
        const res = await pgPool.query(`SELECT v FROM donan_kv WHERE k = 'db'`);
        if (res.rows[0]?.v && typeof res.rows[0].v === 'object') {
          applyParsedDb(res.rows[0].v);
          writeLocalDiskNow();
        }
        persistenceMode = 'postgres';
        console.log('Cloud DB persistence initialized: PostgreSQL');
        return;
      } catch (err) {
        console.error('PostgreSQL init error, falling back:', err?.message || err);
        pgPool = null;
      }
    }

    if (gistId && gistToken) {
      try {
        const res = await fetch(`https://api.github.com/gists/${gistId}`, {
          headers: {
            Authorization: `Bearer ${gistToken}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'DonanChess-Server',
          },
        });
        if (res.ok) {
          const data = await res.json();
          const rawContent = data?.files?.['donan-db.json']?.content;
          if (rawContent) {
            applyParsedDb(JSON.parse(rawContent));
            writeLocalDiskNow();
          }
          persistenceMode = 'github-gist';
          lastCloudSyncAt = Date.now();
          console.log('Cloud DB persistence initialized: Private GitHub Gist');
          return;
        }
      } catch (err) {
        console.error('GitHub Gist init error, falling back:', err?.message || err);
      }
    }
  }

  await initCloudDb();

  for (const u of Object.values(db.users)) {
    hydrateUserShape(u);
  }

  let saveTimer = null;
  function scheduleSave(immediateCloud = false) {
    if (!saveTimer) {
      saveTimer = setTimeout(() => {
        saveTimer = null;
        writeLocalDiskNow();
      }, 120);
    }
    if (persistenceMode !== 'local-disk') {
      if (immediateCloud) {
        if (cloudTimer) {
          clearTimeout(cloudTimer);
          cloudTimer = null;
        }
        void flushCloudDbNow();
      } else if (!cloudTimer) {
        cloudTimer = setTimeout(() => {
          cloudTimer = null;
          void flushCloudDbNow();
        }, 350);
      }
    }
  }

  function recordAudit(actor, action, detail = '') {
    db.auditLogs.unshift({
      id: 'log_' + crypto.randomBytes(4).toString('hex'),
      ts: Date.now(),
      actor: String(actor || 'admin'),
      action: String(action),
      detail: String(detail || ''),
    });
    if (db.auditLogs.length > 100) {
      db.auditLogs = db.auditLogs.slice(0, 100);
    }
    scheduleSave(true);
  }

  function ensureAdminAccount() {
    const existing = Object.values(db.users).find(
      (u) => u.handle && u.handle.toLowerCase() === 'admin',
    );
    if (existing) {
      hydrateUserShape(existing);
      if (!existing.isAdmin) {
        existing.isAdmin = true;
        scheduleSave();
      }
      const envPassword = (process.env.DONAN_ADMIN_PASSWORD || '').trim();
      if (envPassword) {
        // The env var is authoritative: admin always ends up with exactly this password.
        if (!existing.passwordHash || !verifyPassword(envPassword, existing.passwordHash)) {
          existing.passwordHash = hashPassword(envPassword);
          scheduleSave(true);
          console.log('[security] Admin password synced from DONAN_ADMIN_PASSWORD.');
        }
      } else if (existing.passwordHash && verifyPassword('admin', existing.passwordHash)) {
        console.warn(
          '[security] Admin account still uses the default password "admin". Set DONAN_ADMIN_PASSWORD and restart.',
        );
      }
      return existing;
    }
    const initialRatings = { bullet: 1500, blitz: 1500, rapid: 1500 };
    const adminUser = {
      id: 'u_admin',
      handle: 'admin',
      passwordHash: hashPassword((process.env.DONAN_ADMIN_PASSWORD || '').trim() || 'admin'),
      isAdmin: true,
      username: 'Admin Donan',
      tag: '0001',
      friendCode: 'ADMIN1',
      flag: '🇻🇳',
      avatar: { emoji: '👑', bg: 'linear-gradient(135deg, #f6c436 0%, #b8880e 100%)' },
      bio: 'Quản trị viên hệ thống Donan Chess',
      ratings: initialRatings,
      stats: defaultStatsForRatings(initialRatings),
      ratingHistory: [],
      recentMatches: [],
      winStreak: 0,
      bestWinStreak: 0,
      friends: [],
      incomingRequests: [],
      outgoingRequests: [],
      createdAt: new Date().toISOString(),
    };
    db.users[adminUser.id] = adminUser;
    scheduleSave();
    return adminUser;
  }

  ensureAdminAccount();
  if (persistenceMode !== 'local-disk') {
    await flushCloudDbNow();
  }

  /** @type {Map<string, Set<import('ws').WebSocket>>} */
  const connections = new Map();
  /** @type {Map<string, any>} */
  const rooms = new Map();
  /** @type {Map<string, any>} */
  const challenges = new Map();
  /** @type {Map<string, Array<{ userId: string, joinedAt: number, tcId: string, isRated: boolean }>>} */
  const matchQueue = new Map();

  function removeUserFromMatchQueue(userId) {
    for (const [k, arr] of matchQueue.entries()) {
      const next = Array.isArray(arr) ? arr.filter((entry) => entry && entry.userId !== userId) : [];
      if (next.length === 0) matchQueue.delete(k);
      else if (next.length !== arr.length) matchQueue.set(k, next);
    }
  }

  function getMatchQueueSize() {
    let total = 0;
    for (const arr of matchQueue.values()) {
      if (Array.isArray(arr)) total += arr.length;
    }
    return total;
  }

  function findActiveMatchForUser(userId) {
    for (const r of rooms.values()) {
      if (r.status === 'active' && (r.whiteId === userId || r.blackId === userId)) {
        return r;
      }
    }
    return null;
  }

  function getUserStatus(userId) {
    for (const room of rooms.values()) {
      if (room.status === 'active' && (room.whiteId === userId || room.blackId === userId)) {
        return 'in_game';
      }
    }
    const set = connections.get(userId);
    return set && set.size > 0 ? 'online' : 'offline';
  }

  function toUserSummary(user) {
    if (!user) return null;
    hydrateUserShape(user);
    return {
      id: user.id,
      handle: user.handle || undefined,
      isRegistered: Boolean(user.handle && user.passwordHash),
      isAdmin: isAdminUser(user),
      banned: Boolean(user.banned),
      banReason: user.banReason || '',
      username: user.username,
      tag: user.tag,
      friendCode: user.friendCode,
      flag: user.flag || '🇻🇳',
      avatar: user.avatar || DEFAULT_AVATAR,
      bio: user.bio || '',
      joinedAt: user.createdAt,
      ratings: user.ratings,
      stats: user.stats,
      winStreak: user.winStreak || 0,
      bestWinStreak: user.bestWinStreak || 0,
      status: getUserStatus(user.id),
    };
  }

  function computeCategoryRank(userId, category) {
    const eligible = Object.values(db.users)
      .filter((u) => Boolean(u.handle && u.passwordHash))
      .sort((a, b) => (b.ratings?.[category] ?? 1000) - (a.ratings?.[category] ?? 1000));
    const idx = eligible.findIndex((u) => u.id === userId);
    return idx >= 0 ? idx + 1 : undefined;
  }

  function toFullProfile(user) {
    if (!user) return null;
    const summary = toUserSummary(user);
    return {
      ...summary,
      ratingHistory: user.ratingHistory || [],
      recentMatches: user.recentMatches || [],
      rankPosition: {
        bullet: computeCategoryRank(user.id, 'bullet'),
        blitz: computeCategoryRank(user.id, 'blitz'),
        rapid: computeCategoryRank(user.id, 'rapid'),
      },
    };
  }

  function issueSession(userId) {
    const token = 'tk_' + crypto.randomBytes(24).toString('hex');
    db.sessions[token] = { userId, createdAt: Date.now() };
    scheduleSave(true);
    return token;
  }

  function pruneExpiredSessions() {
    const now = Date.now();
    let removed = 0;
    for (const [token, sess] of Object.entries(db.sessions || {})) {
      if (!sess || !sess.createdAt || now - sess.createdAt > SESSION_TTL_MS) {
        delete db.sessions[token];
        removed += 1;
      }
    }
    if (removed) scheduleSave();
    return removed;
  }

  function getAuthFromReq(req) {
    const authHeader = String(req.headers.authorization || '');
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    const sess = db.sessions[token];
    if (!sess) return null;
    if (!sess.createdAt || Date.now() - sess.createdAt > SESSION_TTL_MS) {
      delete db.sessions[token];
      scheduleSave();
      return null;
    }
    const user = db.users[sess.userId];
    if (!user) return null;
    if (!isAdminUser(user) && (user.banned || db.settings.maintenanceMode)) return null;
    return { token, user };
  }

  function findUserByHandle(handle) {
    const h = normalizeHandle(handle);
    if (!h) return null;
    for (const u of Object.values(db.users)) {
      if (u.handle && u.handle.toLowerCase() === h) return u;
    }
    return null;
  }

  function sendToSocket(ws, payload) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  }

  function sendToUser(userId, payload) {
    const set = connections.get(userId);
    if (!set) return;
    const json = JSON.stringify(payload);
    for (const ws of set) {
      if (ws.readyState === 1) ws.send(json);
    }
  }

  function broadcastAll(payload) {
    const json = JSON.stringify(payload);
    for (const set of connections.values()) {
      for (const ws of set) {
        if (ws.readyState === 1) ws.send(json);
      }
    }
  }

  function getOpenRoomsList() {
    const list = [];
    for (const r of rooms.values()) {
      if (r.status === 'waiting' && r.isPublic) {
        const host = db.users[r.hostId];
        if (host) {
          list.push({
            roomId: r.id,
            roomCode: r.roomCode,
            host: toUserSummary(host),
            timeControlId: r.timeControl.id,
            timeControlLabel: r.timeControl.label,
            colorChoice: r.colorChoice,
            isRated: r.isRated !== false,
            createdAt: r.createdAt,
          });
        }
      }
    }
    return list;
  }

  function getOnlinePlayersList() {
    const list = [];
    for (const uid of connections.keys()) {
      const set = connections.get(uid);
      if (!set || set.size === 0) continue;
      const u = db.users[uid];
      if (u && u.handle && u.passwordHash) list.push(toUserSummary(u));
    }
    return list;
  }

  function getSocialSnapshot(userId) {
    const user = db.users[userId];
    if (!user) return null;
    const friends = (user.friends || [])
      .map((fid) => db.users[fid])
      .filter(Boolean)
      .map(toUserSummary);
    const incomingRequests = (user.incomingRequests || [])
      .map((req) => ({
        from: toUserSummary(db.users[req.fromId]),
        createdAt: req.createdAt,
      }))
      .filter((r) => r.from);
    const outgoingRequests = (user.outgoingRequests || [])
      .map((req) => ({
        to: toUserSummary(db.users[req.toId]),
        createdAt: req.createdAt,
      }))
      .filter((r) => r.to);

    return {
      user: toUserSummary(user),
      friends,
      incomingRequests,
      outgoingRequests,
      onlinePlayers: getOnlinePlayersList(),
      openRooms: getOpenRoomsList(),
    };
  }

  function pushSocialUpdate(userId) {
    const snap = getSocialSnapshot(userId);
    if (snap) {
      sendToUser(userId, { type: 'social_update', ...snap });
    }
  }

  let lobbyBroadcastTimer = null;
  function broadcastLobbyUpdate() {
    if (lobbyBroadcastTimer) return;
    lobbyBroadcastTimer = setTimeout(() => {
      lobbyBroadcastTimer = null;
      broadcastAll({
        type: 'lobby_update',
        onlinePlayers: getOnlinePlayersList(),
        openRooms: getOpenRoomsList(),
      });
    }, 150);
  }

  function serializeRoomForMatch(room) {
    const white = toUserSummary(db.users[room.whiteId]);
    const black = toUserSummary(db.users[room.blackId]);
    let whiteClockMs = room.whiteClockMs;
    let blackClockMs = room.blackClockMs;
    if (
      room.status === 'active' &&
      room.moves.length > 0 &&
      whiteClockMs !== null &&
      blackClockMs !== null
    ) {
      const elapsed = Math.max(0, Date.now() - room.lastMoveAt);
      if (room.chess.turn() === 'w') whiteClockMs = Math.max(0, whiteClockMs - elapsed);
      else blackClockMs = Math.max(0, blackClockMs - elapsed);
    }
    return {
      roomId: room.id,
      roomCode: room.roomCode,
      timeControlId: room.timeControl.id,
      timeControlLabel: room.timeControl.label,
      category: room.timeControl.category,
      incrementMs: room.timeControl.incrementMs,
      isRated: room.isRated !== false,
      white,
      black,
      fen: room.chess.fen(),
      turn: room.chess.turn(),
      moves: room.moves,
      whiteClockMs,
      blackClockMs,
      status: room.status,
      result: room.result || null,
      reason: room.reason || null,
      chat: room.chat,
    };
  }

  function createUniqueFriendCode() {
    let code = randomCode(6);
    const existing = new Set(Object.values(db.users).map((u) => u.friendCode));
    while (existing.has(code)) {
      code = randomCode(6);
    }
    return code;
  }

  function createUniqueRoomCode() {
    let code = randomCode(6);
    const existing = new Set(Array.from(rooms.values()).map((r) => r.roomCode));
    while (existing.has(code)) {
      code = randomCode(6);
    }
    return code;
  }

  function startMatchBetween(
    playerAId,
    playerBId,
    timeControlId,
    colorChoice = 'random',
    existingRoom = null,
    isRated = true,
  ) {
    const tc = TIME_CONTROLS_MAP[timeControlId] || TIME_CONTROLS_MAP['10+0'];
    let whiteId;
    let blackId;
    if (colorChoice === 'w') {
      whiteId = playerAId;
      blackId = playerBId;
    } else if (colorChoice === 'b') {
      whiteId = playerBId;
      blackId = playerAId;
    } else if (Math.random() < 0.5) {
      whiteId = playerAId;
      blackId = playerBId;
    } else {
      whiteId = playerBId;
      blackId = playerAId;
    }

    const roomId = existingRoom ? existingRoom.id : 'room_' + crypto.randomBytes(6).toString('hex');
    const roomCode = existingRoom ? existingRoom.roomCode : createUniqueRoomCode();
    const initialClock = tc.initialMs > 0 ? tc.initialMs : null;

    const room = {
      id: roomId,
      roomCode,
      hostId: playerAId,
      whiteId,
      blackId,
      timeControl: tc,
      colorChoice,
      isPublic: false,
      isRated: isRated !== false,
      status: 'active',
      chess: new Chess(),
      moves: [],
      whiteClockMs: initialClock,
      blackClockMs: initialClock,
      lastMoveAt: Date.now(),
      chat: [],
      rematchFrom: null,
      createdAt: Date.now(),
    };

    rooms.set(roomId, room);
    const matchData = serializeRoomForMatch(room);
    sendToUser(whiteId, { type: 'match_started', match: matchData });
    sendToUser(blackId, { type: 'match_started', match: matchData });
    broadcastLobbyUpdate();
    return room;
  }

  function finishRoom(room, result, reason) {
    if (room.status !== 'active') return;
    room.status = 'finished';
    room.result = result;
    room.reason = reason;

    const cat = room.timeControl.category === 'unlimited' ? 'rapid' : room.timeControl.category;
    const whiteUser = db.users[room.whiteId] ? hydrateUserShape(db.users[room.whiteId]) : null;
    const blackUser = db.users[room.blackId] ? hydrateUserShape(db.users[room.blackId]) : null;
    const isRatedMatch = room.isRated !== false && room.moves.length >= 2;
    let whiteDelta = 0;
    let blackDelta = 0;

    if (whiteUser && blackUser) {
      const wScore = result === '1-0' ? 1 : result === '1/2-1/2' ? 0.5 : 0;
      const bScore = 1 - wScore;
      const wElo = whiteUser.ratings[cat] ?? 1000;
      const bElo = blackUser.ratings[cat] ?? 1000;
      const wGames = whiteUser.stats[cat]?.games ?? 0;
      const bGames = blackUser.stats[cat]?.games ?? 0;

      if (isRatedMatch) {
        whiteDelta = computeStandardElo(wElo, bElo, wScore, wGames);
        blackDelta = computeStandardElo(bElo, wElo, bScore, bGames);
        whiteUser.ratings[cat] = Math.max(100, wElo + whiteDelta);
        blackUser.ratings[cat] = Math.max(100, bElo + blackDelta);
      }

      const now = Date.now();
      const wResLabel = wScore === 1 ? 'win' : wScore === 0.5 ? 'draw' : 'loss';
      const bResLabel = bScore === 1 ? 'win' : bScore === 0.5 ? 'draw' : 'loss';

      const applyStats = (u, resLabel, newElo, delta, opp, oppPreElo, color) => {
        const st = u.stats[cat];
        st.games += 1;
        if (resLabel === 'win') {
          st.wins += 1;
          u.winStreak = (u.winStreak || 0) + 1;
          u.bestWinStreak = Math.max(u.bestWinStreak || 0, u.winStreak);
        } else if (resLabel === 'loss') {
          st.losses += 1;
          u.winStreak = 0;
        } else {
          st.draws += 1;
        }
        st.peak = Math.max(st.peak || 1000, newElo);

        if (isRatedMatch) {
          u.ratingHistory.push({
            ts: now,
            category: cat,
            rating: newElo,
            delta,
            opponentName: opp.username,
            opponentRating: oppPreElo,
            result: resLabel,
          });
          if (u.ratingHistory.length > 60) u.ratingHistory.shift();
        }

        u.recentMatches.unshift({
          id: room.id,
          ts: now,
          category: room.timeControl.category,
          timeControlLabel: room.timeControl.label,
          isRated: isRatedMatch,
          opponentId: opp.id,
          opponentName: opp.username,
          opponentRating: oppPreElo,
          playerColor: color,
          result: resLabel,
          reason,
          delta,
          movesCount: room.moves.length,
        });
        if (u.recentMatches.length > 40) u.recentMatches.pop();
      };

      if (room.moves.length >= 2 || reason === 'resignation' || reason === 'timeout') {
        applyStats(whiteUser, wResLabel, whiteUser.ratings[cat], whiteDelta, blackUser, bElo, 'w');
        applyStats(blackUser, bResLabel, blackUser.ratings[cat], blackDelta, whiteUser, wElo, 'b');
      }
      scheduleSave(true);
    }

    const payload = {
      type: 'game_over',
      roomId: room.id,
      result,
      reason,
      isRated: isRatedMatch,
      category: cat,
      whiteDelta,
      blackDelta,
      whiteRating: whiteUser?.ratings[cat] ?? 1000,
      blackRating: blackUser?.ratings[cat] ?? 1000,
    };
    sendToUser(room.whiteId, payload);
    sendToUser(room.blackId, payload);
    pushSocialUpdate(room.whiteId);
    pushSocialUpdate(room.blackId);
    broadcastLobbyUpdate();
  }

  function findUserByTarget(target) {
    if (!target) return null;
    const clean = String(target).trim();
    if (db.users[clean]) return db.users[clean];
    const cleanHandle = clean.startsWith('@') ? clean.slice(1) : clean;
    const byHandle = findUserByHandle(cleanHandle);
    if (byHandle) return byHandle;
    const upper = clean.toUpperCase();
    for (const u of Object.values(db.users)) {
      if (u.friendCode === upper) return u;
    }
    if (clean.includes('#')) {
      const [namePart, tagPart] = clean.split('#');
      for (const u of Object.values(db.users)) {
        if (u.username.toLowerCase() === namePart.toLowerCase() && u.tag === tagPart) {
          return u;
        }
      }
    }
    for (const u of Object.values(db.users)) {
      if (u.username.toLowerCase() === clean.toLowerCase()) return u;
    }
    return null;
  }

  function performRegister(body) {
    if (db.settings.maintenanceMode) {
      return { ok: false, status: 503, code: 'maintenance_mode' };
    }
    if (!db.settings.allowRegistration) {
      return { ok: false, status: 403, code: 'registration_closed' };
    }
    const b = body || {};
    const handle = normalizeHandle(b.handle);
    if (!handle) {
      return { ok: false, status: 400, code: 'invalid_handle' };
    }
    const password = String(b.password || '');
    if (password.length < 8) {
      return { ok: false, status: 400, code: 'weak_password' };
    }
    if (password.length > 128) {
      return { ok: false, status: 400, code: 'invalid_password' };
    }
    if (findUserByHandle(handle)) {
      return { ok: false, status: 409, code: 'handle_taken' };
    }

    const displayName = String(b.displayName || b.username || handle).trim().slice(0, 24) || handle;
    const flag = String(b.flag || '🇻🇳').slice(0, 8);
    const avatar =
      b.avatar && b.avatar.emoji && b.avatar.bg
        ? { emoji: String(b.avatar.emoji).slice(0, 4), bg: String(b.avatar.bg).slice(0, 120) }
        : { ...DEFAULT_AVATAR };

    let user;
    const guest = b.guestUserId ? db.users[b.guestUserId] : null;
    if (guest && !guest.handle && !guest.passwordHash) {
      user = hydrateUserShape(guest);
      user.handle = handle;
      user.passwordHash = hashPassword(password);
      user.username = displayName;
      user.flag = flag;
      user.avatar = avatar;
    } else {
      const newId = 'u_' + crypto.randomBytes(6).toString('hex');
      const initialRatings = { bullet: 1000, blitz: 1000, rapid: 1000 };
      user = {
        id: newId,
        handle,
        passwordHash: hashPassword(password),
        username: displayName,
        tag: String(1000 + Math.floor(Math.random() * 9000)),
        friendCode: createUniqueFriendCode(),
        flag,
        avatar,
        bio: '',
        ratings: initialRatings,
        stats: defaultStatsForRatings(initialRatings),
        ratingHistory: [],
        recentMatches: [],
        winStreak: 0,
        bestWinStreak: 0,
        friends: [],
        incomingRequests: [],
        outgoingRequests: [],
        createdAt: new Date().toISOString(),
      };
      db.users[newId] = user;
    }

    scheduleSave(true);
    const token = issueSession(user.id);
    broadcastLobbyUpdate();
    return { ok: true, token, user: toFullProfile(user) };
  }

  function performLogin(body) {
    const b = body || {};
    const handle = normalizeHandle(b.handle);
    const password = String(b.password || '');
    const user = handle ? findUserByHandle(handle) : null;
    if (password.length > 128) {
      return { ok: false, status: 401, code: 'invalid_credentials' };
    }
    if (!user || !user.passwordHash) {
      // Equalize timing so response speed does not reveal whether a handle exists.
      verifyPassword(password, `timing-equalizer:${'0'.repeat(128)}`);
      return { ok: false, status: 401, code: 'invalid_credentials' };
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return { ok: false, status: 401, code: 'invalid_credentials' };
    }
    hydrateUserShape(user);
    if (user.banned && !isAdminUser(user)) {
      return { ok: false, status: 403, code: 'account_banned' };
    }
    if (db.settings.maintenanceMode && !isAdminUser(user)) {
      return { ok: false, status: 503, code: 'maintenance_mode' };
    }
    const token = issueSession(user.id);
    return { ok: true, token, user: toFullProfile(user) };
  }

  function resolveCloudflaredBinary() {
    const unpackedPath = path.join(__dirname, 'bin', 'cloudflared.exe').replace('app.asar', 'app.asar.unpacked');
    if (fs.existsSync(unpackedPath)) return unpackedPath;
    const localPath = path.join(__dirname, 'bin', 'cloudflared.exe');
    if (fs.existsSync(localPath)) return localPath;
    return 'cloudflared';
  }

  let tunnelProc = null;
  let publicUrl = null;
  let tunnelStatus = 'stopped'; // 'stopped' | 'starting' | 'active' | 'error'
  let tunnelError = null;
  let tunnelWaiters = [];

  function getTunnelInfo() {
    return {
      publicUrl,
      publicWsUrl: publicUrl ? `${publicUrl.replace(/^https:/, 'wss:')}/ws` : null,
      tunnelStatus,
      tunnelError,
    };
  }

  function flushTunnelWaiters() {
    const info = getTunnelInfo();
    const list = tunnelWaiters;
    tunnelWaiters = [];
    for (const resolve of list) resolve(info);
  }

  function stopPublicTunnel() {
    if (tunnelProc) {
      try {
        tunnelProc.kill();
      } catch {
        // ignore
      }
      tunnelProc = null;
    }
    publicUrl = null;
    tunnelStatus = 'stopped';
    tunnelError = null;
    flushTunnelWaiters();
    return getTunnelInfo();
  }

  function startPublicTunnel() {
    if (tunnelStatus === 'active' && publicUrl) {
      return Promise.resolve(getTunnelInfo());
    }
    if (tunnelStatus === 'starting' && tunnelProc) {
      return new Promise((resolve) => {
        tunnelWaiters.push(resolve);
        setTimeout(() => resolve(getTunnelInfo()), 12_000);
      });
    }

    const bin = resolveCloudflaredBinary();
    tunnelStatus = 'starting';
    tunnelError = null;
    publicUrl = null;

    return new Promise((resolve) => {
      tunnelWaiters.push(resolve);
      const timeout = setTimeout(() => {
        resolve(getTunnelInfo());
      }, 12_000);

      try {
        const proc = spawn(
          bin,
          ['tunnel', '--url', `http://127.0.0.1:${port}`, '--no-autoupdate', '--protocol', 'http2'],
          { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
        );
        tunnelProc = proc;

        const handleOutput = (chunk) => {
          const txt = String(chunk);
          const match = txt.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
          if (match && !publicUrl) {
            publicUrl = match[0];
            tunnelStatus = 'active';
            tunnelError = null;
            clearTimeout(timeout);
            flushTunnelWaiters();
          }
        };

        proc.stdout?.on('data', handleOutput);
        proc.stderr?.on('data', handleOutput);
        proc.on('error', (err) => {
          tunnelProc = null;
          publicUrl = null;
          tunnelStatus = 'error';
          tunnelError = err?.message || 'tunnel_spawn_failed';
          clearTimeout(timeout);
          flushTunnelWaiters();
        });
        proc.on('exit', (code) => {
          if (tunnelProc === proc) {
            tunnelProc = null;
            const wasStarting = tunnelStatus === 'starting';
            publicUrl = null;
            tunnelStatus = wasStarting ? 'error' : 'stopped';
            if (wasStarting && !tunnelError) {
              tunnelError = `cloudflared exited with code ${code}`;
            }
            clearTimeout(timeout);
            flushTunnelWaiters();
          }
        });
      } catch (err) {
        tunnelProc = null;
        publicUrl = null;
        tunnelStatus = 'error';
        tunnelError = err?.message || 'tunnel_spawn_failed';
        clearTimeout(timeout);
        flushTunnelWaiters();
      }
    });
  }

  // Authoritative clock ticker for timed active rooms
  const clockInterval = setInterval(() => {
    const now = Date.now();
    for (const room of rooms.values()) {
      if (room.status !== 'active') continue;
      if (room.whiteClockMs === null || room.blackClockMs === null) continue;
      if (room.moves.length === 0) {
        room.lastMoveAt = now;
        continue;
      }
      const elapsed = now - room.lastMoveAt;
      const turn = room.chess.turn();
      if (turn === 'w' && room.whiteClockMs - elapsed <= 0) {
        room.whiteClockMs = 0;
        finishRoom(room, '0-1', 'timeout');
      } else if (turn === 'b' && room.blackClockMs - elapsed <= 0) {
        room.blackClockMs = 0;
        finishRoom(room, '1-0', 'timeout');
      }
    }
  }, 500);

  pruneExpiredSessions();
  setInterval(pruneExpiredSessions, 6 * 60 * 60 * 1000).unref?.();

  const server = http.createServer(async (req, res) => {
    applySecurityHeaders(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Private-Network': 'true',
      });
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url || '/', `http://localhost:${port}`);
    const urlPath = parsedUrl.pathname;

    const ip = clientIp(req);
    if (
      req.method === 'POST' &&
      (urlPath === '/api/auth/login' || urlPath === '/api/auth/register' || urlPath === '/api/auth/delete-account') &&
      rateLimit(`auth:${ip}`, 15, 5 * 60 * 1000)
    ) {
      sendJson(res, 429, { ok: false, code: 'rate_limited' });
      return;
    }
    if (
      req.method === 'POST' &&
      (urlPath === '/api/engine/analyze' || urlPath === '/api/engine/review') &&
      rateLimit(`engine:${ip}`, 90, 60 * 1000)
    ) {
      sendJson(res, 429, { ok: false, code: 'rate_limited' });
      return;
    }
    if (urlPath.startsWith('/api/tunnel/')) {
      const tunnelAuth = getAuthFromReq(req);
      if (!isLoopbackRequest(req) && !(tunnelAuth && isAdminUser(tunnelAuth.user))) {
        sendJson(res, 403, { ok: false, code: 'forbidden' });
        return;
      }
    }

    if (urlPath === '/api/ping') {
      sendJson(res, 200, { ok: true, t: Date.now() });
      return;
    }

    if (urlPath === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        serverTime: Date.now(),
        onlineUsers: getOnlinePlayersList().length,
        activeGames: Array.from(rooms.values()).filter((r) => r.status === 'active').length,
        commit: (process.env.RENDER_GIT_COMMIT || '').slice(0, 7) || 'local',
        lanIps: getLanIps(),
        persistenceMode,
        lastCloudSyncAt,
        stockfish: getStockfishStatus(),
      });
      return;
    }

    if (urlPath === '/api/engine/status' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, ...getStockfishStatus() });
      return;
    }

    if (urlPath === '/api/engine/analyze' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const fen = String(body.fen || '').trim();
        if (!fen) {
          sendJson(res, 400, { ok: false, code: 'missing_fen' });
          return;
        }
        try {
          new Chess(fen);
        } catch {
          sendJson(res, 400, { ok: false, code: 'invalid_fen' });
          return;
        }

        const sfStatus = getStockfishStatus();
        if (!sfStatus.available) {
          sendJson(res, 503, { ok: false, code: 'stockfish_unavailable' });
          return;
        }

        const depth = Math.min(24, Math.max(1, Number(body.depth) || 18));
        const multiPv = Math.min(5, Math.max(1, Number(body.multiPv) || 3));
        const movetimeMs = Math.min(6000, Math.max(100, Number(body.movetimeMs) || 2600));
        const stream = body.stream !== false;

        const ctrl = new AbortController();
        const onClose = () => ctrl.abort();
        req.on('close', onClose);
        res.on('close', onClose);

        if (!stream) {
          const result = await analyzeFenStream(fen, { depth, multiPv, movetimeMs }, undefined, ctrl.signal);
          sendJson(res, 200, { ok: true, result });
          return;
        }

        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Private-Network': 'true',
          'X-Accel-Buffering': 'no',
        });
        res.flushHeaders?.();
        res.write(': connected\n\n');

        const result = await analyzeFenStream(
          fen,
          { depth, multiPv, movetimeMs },
          (partial) => {
            if (!res.writableEnded && !ctrl.signal.aborted) {
              res.write(`data: ${JSON.stringify({ type: 'update', result: partial })}\n\n`);
            }
          },
          ctrl.signal,
        );

        if (!res.writableEnded && !ctrl.signal.aborted) {
          res.write(`data: ${JSON.stringify({ type: 'done', result })}\n\n`);
          res.end();
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          if (!res.writableEnded) res.end();
          return;
        }
        if (!res.headersSent) {
          sendJson(res, 500, { ok: false, code: 'analyze_failed' });
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ type: 'error', code: 'analyze_failed' })}\n\n`);
          res.end();
        }
      }
      return;
    }

    if (urlPath === '/api/engine/review' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req, 131072);
        const fens = Array.isArray(body.fens) ? body.fens.map((f) => String(f || '').trim()).filter(Boolean) : [];
        if (fens.length === 0 || fens.length > 300) {
          sendJson(res, 400, { ok: false, code: 'invalid_fens_count' });
          return;
        }
        for (const f of fens) {
          try {
            new Chess(f);
          } catch {
            sendJson(res, 400, { ok: false, code: 'invalid_fen' });
            return;
          }
        }

        const sfStatus = getStockfishStatus();
        if (!sfStatus.available) {
          sendJson(res, 503, { ok: false, code: 'stockfish_unavailable' });
          return;
        }

        const depth = Math.min(20, Math.max(10, Number(body.depth) || 16));
        const movetimeMs = Math.min(600, Math.max(100, Number(body.movetimeMs) || 260));

        const ctrl = new AbortController();
        const onClose = () => ctrl.abort();
        req.on('close', onClose);
        res.on('close', onClose);

        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Private-Network': 'true',
          'X-Accel-Buffering': 'no',
        });
        res.flushHeaders?.();
        res.write(': connected\n\n');

        await reviewFensStream(
          fens,
          { depth, movetimeMs },
          (evalEntry, idx, total) => {
            if (!res.writableEnded && !ctrl.signal.aborted) {
              res.write(`data: ${JSON.stringify({ type: 'progress', index: idx, total, eval: evalEntry })}\n\n`);
            }
          },
          ctrl.signal,
        );

        if (!res.writableEnded && !ctrl.signal.aborted) {
          res.write(
            `data: ${JSON.stringify({ type: 'done', engineName: sfStatus.engineName || 'Stockfish 19', depth })}\n\n`,
          );
          res.end();
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          if (!res.writableEnded) res.end();
          return;
        }
        if (!res.headersSent) {
          sendJson(res, 500, { ok: false, code: 'review_failed' });
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ type: 'error', code: 'review_failed' })}\n\n`);
          res.end();
        }
      }
      return;
    }

    if (urlPath === '/api/server-info') {
      const lanIps = getLanIps();
      sendJson(res, 200, {
        ok: true,
        port,
        lanIps,
        primaryLanIp: lanIps[0] || null,
        wsUrls: lanIps.map((ip) => `ws://${ip}:${port}/ws`),
        webUrls: lanIps.map((ip) => `http://${ip}:${port}`),
        ...getTunnelInfo(),
        onlineUsers: getOnlinePlayersList().length,
        openRooms: getOpenRoomsList().length,
      });
      return;
    }

    if (urlPath === '/api/tunnel/start' && req.method === 'POST') {
      const info = await startPublicTunnel();
      sendJson(res, 200, { ok: true, ...info });
      return;
    }

    if (urlPath === '/api/tunnel/stop' && req.method === 'POST') {
      const info = stopPublicTunnel();
      sendJson(res, 200, { ok: true, ...info });
      return;
    }

    if (urlPath === '/api/auth/register' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const result = performRegister(body);
        if (!result.ok) {
          sendJson(res, result.status || 400, { ok: false, code: result.code });
          return;
        }
        sendJson(res, 200, { ok: true, token: result.token, user: result.user });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/auth/login' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const result = performLogin(body);
        if (!result.ok) {
          sendJson(res, result.status || 401, { ok: false, code: result.code });
          return;
        }
        sendJson(res, 200, { ok: true, token: result.token, user: result.user });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/auth/logout' && req.method === 'POST') {
      const auth = getAuthFromReq(req);
      if (auth) {
        delete db.sessions[auth.token];
        scheduleSave();
      }
      sendJson(res, 200, { ok: true });
      return;
    }

    if (urlPath === '/api/auth/delete-account' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const handle = normalizeHandle(body.handle);
        const password = String(body.password || '');
        const target = handle ? findUserByHandle(handle) : null;
        if (password.length > 128) {
          sendJson(res, 401, { ok: false, code: 'invalid_credentials' });
          return;
        }
        if (!target || !target.passwordHash || !verifyPassword(password, target.passwordHash)) {
          sendJson(res, 401, { ok: false, code: 'invalid_credentials' });
          return;
        }
        if (isRootAdminUser(target)) {
          sendJson(res, 400, { ok: false, code: 'forbidden' });
          return;
        }
        const delHandle = target.handle || target.username;
        delete db.users[target.id];
        for (const u of Object.values(db.users)) {
          hydrateUserShape(u);
          u.friends = u.friends.filter((fid) => fid !== target.id);
          u.incomingRequests = u.incomingRequests.filter((r) => r.fromId !== target.id);
          u.outgoingRequests = u.outgoingRequests.filter((r) => r.toId !== target.id);
        }
        for (const [tok, sess] of Object.entries(db.sessions)) {
          if (sess && sess.userId === target.id) delete db.sessions[tok];
        }
        removeUserFromMatchQueue(target.id);
        for (const [rid, r] of rooms.entries()) {
          if (r.status === 'waiting' && r.hostId === target.id) rooms.delete(rid);
        }
        const socks = connections.get(target.id);
        if (socks) {
          for (const sock of socks) {
            sendToSocket(sock, {
              type: 'auth_ok',
              user: null,
              friends: [],
              incomingRequests: [],
              outgoingRequests: [],
              onlinePlayers: getOnlinePlayersList(),
              openRooms: getOpenRoomsList(),
              activeMatch: null,
              announcement: db.settings.announcement || '',
            });
          }
          connections.delete(target.id);
        }
        recordAudit(delHandle, 'self_delete_account', `@${delHandle}`);
        scheduleSave();
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    const serveAppDownload = (fileName, contentType, fallbackUrl) => {
      const localPath = path.join(DIST_APP_DIR, fileName);
      if (fs.existsSync(localPath)) {
        const stat = fs.statSync(localPath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Content-Length': stat.size,
          'Access-Control-Allow-Origin': '*',
        });
        if (req.method === 'HEAD') {
          res.end();
        } else {
          fs.createReadStream(localPath).pipe(res);
        }
        return;
      }
      res.writeHead(302, {
        Location: fallbackUrl,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
      });
      res.end();
    };

    if ((urlPath === '/download/android' || urlPath === '/download/android.apk') && (req.method === 'GET' || req.method === 'HEAD')) {
      serveAppDownload('DonanChess-Android.apk', 'application/vnd.android.package-archive', DEFAULT_ANDROID_APK_URL);
      return;
    }

    if ((urlPath === '/download/windows' || urlPath === '/download/windows.exe') && (req.method === 'GET' || req.method === 'HEAD')) {
      serveAppDownload('DonanChess-Portable.exe', 'application/vnd.microsoft.portable-executable', DEFAULT_WINDOWS_EXE_URL);
      return;
    }

    if (urlPath === '/privacy' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Privacy Policy — Donan Chess</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0d0f12; color: #e2e8f0; line-height: 1.65; }
  .wrap { max-width: 760px; margin: 0 auto; padding: 32px 20px 64px; }
  .card { background: #161920; border: 1px solid #262b36; border-radius: 14px; padding: 24px; margin-top: 16px; }
  h1 { color: #f6c436; margin-top: 0; font-size: 26px; }
  h2 { color: #f6c436; font-size: 18px; margin-top: 22px; }
  a { color: #f6c436; }
  .muted { color: #94a3b8; font-size: 14px; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>Chính sách Quyền riêng tư / Privacy Policy — Donan Chess</h1>
    <p class="muted">App ID: <code>com.donanchess.app</code> • Last updated: December 8, 2026</p>
    <div class="card">
      <h2>1. Dữ liệu chúng tôi thu thập / Data We Collect</h2>
      <p><strong>Tiếng Việt:</strong> Donan Chess chỉ thu thập dữ liệu tối thiểu để vận hành tính năng chơi cờ trực tuyến: tên đăng nhập (@handle), tên hiển thị, mật khẩu được mã hóa an toàn (scrypt + salt), điểm Elo, lịch sử ván đấu, danh sách bạn bè và tin nhắn chat trong trận đấu. Ứng dụng <strong>không</strong> thu thập vị trí GPS, danh bạ, camera, micro, hay chạy quảng cáo theo dõi bên thứ ba.</p>
      <p><strong>English:</strong> Donan Chess collects only the minimum information required for online chess multiplayer: username (@handle), display name, securely hashed passwords (salted scrypt), Elo ratings, match history, friend lists, and in-match chat messages. We collect <strong>no</strong> GPS location, contacts, camera/microphone data, or third-party advertising trackers.</p>

      <h2>2. Cách sử dụng dữ liệu / How Data Is Used</h2>
      <p>Dữ liệu được dùng để xác thực tài khoản đồng bộ giữa Web, PC và Android, ghép trận đấu, tính Elo chuẩn và hiển thị Bảng xếp hạng.</p>

      <h2>3. Xóa tài khoản &amp; Dữ liệu / Account &amp; Data Deletion</h2>
      <p>Bạn có thể tự xóa vĩnh viễn tài khoản và toàn bộ dữ liệu liên quan bất cứ lúc nào tại trang: <a href="/delete-account">https://donan-chess-server.onrender.com/delete-account</a>.</p>

      <h2>4. Liên hệ / Contact</h2>
      <p>Nhà phát triển / Developer: Donan Chess Team • <a href="https://github.com/Donan123ooo/donan-chess">github.com/Donan123ooo/donan-chess</a></p>
    </div>
  </div>
</body>
</html>`);
      return;
    }

    if (urlPath === '/delete-account' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Delete Account — Donan Chess</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0d0f12; color: #e2e8f0; line-height: 1.6; }
  .wrap { max-width: 520px; margin: 40px auto; padding: 20px; }
  .card { background: #161920; border: 1px solid #262b36; border-radius: 14px; padding: 24px; }
  h1 { color: #f6c436; margin-top: 0; font-size: 22px; }
  label { display: block; font-size: 13px; font-weight: 700; margin: 12px 0 4px; color: #cbd5e1; }
  input { width: 100%; box-sizing: border-box; height: 40px; border-radius: 8px; border: 1px solid #334155; background: #0b0d11; color: #fff; padding: 0 12px; font-size: 14px; }
  button { margin-top: 16px; width: 100%; height: 42px; border: none; border-radius: 8px; background: #dc2626; color: #fff; font-weight: 800; font-size: 14px; cursor: pointer; }
  #msg { margin-top: 14px; font-size: 13.5px; font-weight: 700; }
  a { color: #f6c436; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>Xóa tài khoản / Delete Donan Chess Account</h1>
      <p>Nhập tên đăng nhập và mật khẩu của bạn để xóa vĩnh viễn tài khoản, hồ sơ, Elo, bạn bè và lịch sử đấu trên máy chủ <strong>Donan Chess</strong> (<code>com.donanchess.app</code>).</p>
      <form id="f">
        <label for="h">Tên đăng nhập (@handle)</label>
        <input id="h" required placeholder="vd: player_name" />
        <label for="p">Mật khẩu (Password)</label>
        <input id="p" type="password" required />
        <button type="submit">Xác nhận xóa vĩnh viễn / Permanently Delete</button>
      </form>
      <div id="msg"></div>
      <p style="margin-top:18px;font-size:12.5px;color:#94a3b8;"><a href="/privacy">← Chính sách quyền riêng tư / Privacy Policy</a></p>
    </div>
  </div>
  <script>
    document.getElementById('f').addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('msg');
      msg.textContent = 'Đang xử lý...';
      msg.style.color = '#facc15';
      try {
        const res = await fetch('/api/auth/delete-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle: document.getElementById('h').value, password: document.getElementById('p').value })
        });
        const data = await res.json();
        if (data.ok) {
          msg.textContent = 'Đã xóa vĩnh viễn tài khoản và toàn bộ dữ liệu liên quan.';
          msg.style.color = '#4ade80';
          e.target.reset();
        } else {
          msg.textContent = 'Lỗi: ' + (data.code || 'invalid_credentials');
          msg.style.color = '#f87171';
        }
      } catch {
        msg.textContent = 'Không kết nối được máy chủ.';
        msg.style.color = '#f87171';
      }
    });
  </script>
</body>
</html>`);
      return;
    }

    if (urlPath === '/api/auth/me' && req.method === 'GET') {
      const auth = getAuthFromReq(req);
      if (!auth) {
        sendJson(res, 401, { ok: false, code: 'unauthorized' });
        return;
      }
      sendJson(res, 200, { ok: true, user: toFullProfile(auth.user) });
      return;
    }

    if (urlPath === '/api/profile/update' && req.method === 'POST') {
      const auth = getAuthFromReq(req);
      if (!auth) {
        sendJson(res, 401, { ok: false, code: 'unauthorized' });
        return;
      }
      try {
        const body = await readJsonBody(req);
        const user = hydrateUserShape(auth.user);
        if (body.username && String(body.username).trim()) {
          user.username = String(body.username).trim().slice(0, 24);
        }
        if (body.flag) user.flag = String(body.flag).slice(0, 8);
        if (typeof body.bio === 'string') user.bio = body.bio.trim().slice(0, 160);
        if (body.avatar && body.avatar.emoji && body.avatar.bg) {
          user.avatar = {
            emoji: String(body.avatar.emoji).slice(0, 4),
            bg: String(body.avatar.bg).slice(0, 120),
          };
        }
        scheduleSave();
        pushSocialUpdate(user.id);
        for (const fid of user.friends || []) pushSocialUpdate(fid);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true, user: toFullProfile(user) });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath.startsWith('/api/profile/') && req.method === 'GET') {
      const targetId = decodeURIComponent(urlPath.slice('/api/profile/'.length));
      const target = db.users[targetId];
      if (!target) {
        sendJson(res, 404, { ok: false, code: 'user_not_found' });
        return;
      }
      sendJson(res, 200, { ok: true, profile: toFullProfile(target) });
      return;
    }

    function requireAdmin() {
      const auth = getAuthFromReq(req);
      if (!auth || !isAdminUser(auth.user)) {
        sendJson(res, 403, { ok: false, code: 'forbidden' });
        return null;
      }
      return auth;
    }

    if (urlPath === '/api/admin/overview' && req.method === 'GET') {
      const auth = requireAdmin();
      if (!auth) return;
      const registeredUsers = Object.values(db.users).filter((u) => Boolean(u.handle && u.passwordHash));
      let activeMatches = 0;
      let waitingRooms = 0;
      for (const r of rooms.values()) {
        if (r.status === 'active') activeMatches += 1;
        else if (r.status === 'waiting') waitingRooms += 1;
      }
      sendJson(res, 200, {
        ok: true,
        stats: {
          totalUsers: registeredUsers.length,
          onlineUsers: getOnlinePlayersList().length,
          activeMatches,
          waitingRooms,
          queueCount: getMatchQueueSize(),
          bannedUsers: registeredUsers.filter((u) => u.banned).length,
          uptimeSec: Math.floor(process.uptime()),
          memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
          persistenceMode,
          lastCloudSyncAt,
        },
        settings: db.settings,
        auditLogs: db.auditLogs.slice(0, 50),
      });
      return;
    }

    if (urlPath === '/api/admin/users' && req.method === 'GET') {
      const auth = requireAdmin();
      if (!auth) return;
      const usersList = Object.values(db.users)
        .filter((u) => Boolean(u.handle && u.passwordHash))
        .map((u) => {
          hydrateUserShape(u);
          const totalGames =
            (u.stats?.bullet?.games || 0) +
            (u.stats?.blitz?.games || 0) +
            (u.stats?.rapid?.games || 0);
          return {
            ...toUserSummary(u),
            friendsCount: (u.friends || []).length,
            totalGames,
          };
        })
        .sort((a, b) => {
          if (Boolean(b.isAdmin) !== Boolean(a.isAdmin)) return b.isAdmin ? 1 : -1;
          const aOn = a.status !== 'offline' ? 1 : 0;
          const bOn = b.status !== 'offline' ? 1 : 0;
          if (bOn !== aOn) return bOn - aOn;
          return (b.ratings?.rapid ?? 1000) - (a.ratings?.rapid ?? 1000);
        });
      sendJson(res, 200, { ok: true, users: usersList });
      return;
    }

    if (urlPath === '/api/admin/users/create' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const handle = normalizeHandle(body.handle);
        if (!handle) {
          sendJson(res, 400, { ok: false, code: 'invalid_handle' });
          return;
        }
        const pw = String(body.password || '');
        if (pw.length < 4) {
          sendJson(res, 400, { ok: false, code: 'weak_password' });
          return;
        }
        if (findUserByHandle(handle)) {
          sendJson(res, 409, { ok: false, code: 'handle_taken' });
          return;
        }
        const rapidElo = Math.max(100, Math.min(3500, Math.round(Number(body.rapidElo) || 1000)));
        const initialRatings = { bullet: rapidElo, blitz: rapidElo, rapid: rapidElo };
        const newId = 'u_' + crypto.randomBytes(6).toString('hex');
        const user = {
          id: newId,
          handle,
          passwordHash: hashPassword(pw),
          isAdmin: Boolean(body.isAdmin),
          banned: false,
          banReason: '',
          username: String(body.displayName || handle).trim().slice(0, 24) || handle,
          tag: String(1000 + Math.floor(Math.random() * 9000)),
          friendCode: createUniqueFriendCode(),
          flag: String(body.flag || '🇻🇳').slice(0, 8),
          avatar: { ...DEFAULT_AVATAR },
          bio: '',
          ratings: initialRatings,
          stats: defaultStatsForRatings(initialRatings),
          ratingHistory: [],
          recentMatches: [],
          winStreak: 0,
          bestWinStreak: 0,
          friends: [],
          incomingRequests: [],
          outgoingRequests: [],
          createdAt: new Date().toISOString(),
        };
        db.users[newId] = user;
        recordAudit(auth.user.handle, 'create_user', `@${handle} (${rapidElo} Elo)`);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true, user: toUserSummary(user) });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/users/update-elo' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const target = db.users[body.userId];
        if (!target) {
          sendJson(res, 404, { ok: false, code: 'user_not_found' });
          return;
        }
        hydrateUserShape(target);
        const clampElo = (v, fb) => {
          const n = Number(v);
          return Number.isFinite(n) ? Math.max(100, Math.min(3500, Math.round(n))) : fb;
        };
        target.ratings.bullet = clampElo(body.bullet, target.ratings.bullet);
        target.ratings.blitz = clampElo(body.blitz, target.ratings.blitz);
        target.ratings.rapid = clampElo(body.rapid, target.ratings.rapid);
        for (const cat of ['bullet', 'blitz', 'rapid']) {
          target.stats[cat].peak = Math.max(target.stats[cat].peak || 1000, target.ratings[cat]);
        }
        recordAudit(
          auth.user.handle,
          'update_elo',
          `@${target.handle} -> R:${target.ratings.rapid} B:${target.ratings.blitz} Bu:${target.ratings.bullet}`,
        );
        pushSocialUpdate(target.id);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true, user: toUserSummary(target) });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/users/ban' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const target = db.users[body.userId];
        if (!target) {
          sendJson(res, 404, { ok: false, code: 'user_not_found' });
          return;
        }
        if (isRootAdminUser(target) || target.id === auth.user.id) {
          sendJson(res, 400, { ok: false, code: 'forbidden' });
          return;
        }
        hydrateUserShape(target);
        const banned = Boolean(body.banned);
        target.banned = banned;
        target.banReason = banned ? String(body.reason || 'Vi phạm quy định').trim().slice(0, 120) : '';
        if (banned) {
          for (const [tok, sess] of Object.entries(db.sessions)) {
            if (sess && sess.userId === target.id) delete db.sessions[tok];
          }
          removeUserFromMatchQueue(target.id);
          for (const [rid, r] of rooms.entries()) {
            if (r.status === 'waiting' && r.hostId === target.id) rooms.delete(rid);
          }
          const socks = connections.get(target.id);
          if (socks) {
            for (const sock of socks) {
              sendToSocket(sock, { type: 'toast_error', code: 'account_banned' });
              sendToSocket(sock, {
                type: 'auth_ok',
                user: null,
                friends: [],
                incomingRequests: [],
                outgoingRequests: [],
                onlinePlayers: getOnlinePlayersList(),
                openRooms: getOpenRoomsList(),
                activeMatch: null,
                announcement: db.settings.announcement || '',
              });
            }
            connections.delete(target.id);
          }
        }
        recordAudit(auth.user.handle, banned ? 'ban_user' : 'unban_user', `@${target.handle}`);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true, user: toUserSummary(target) });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/users/reset-password' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const target = db.users[body.userId];
        if (!target) {
          sendJson(res, 404, { ok: false, code: 'user_not_found' });
          return;
        }
        const pw = String(body.newPassword || '');
        if (pw.length < 4) {
          sendJson(res, 400, { ok: false, code: 'weak_password' });
          return;
        }
        target.passwordHash = hashPassword(pw);
        recordAudit(auth.user.handle, 'reset_password', `@${target.handle}`);
        sendJson(res, 200, { ok: true });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/users/toggle-admin' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const target = db.users[body.userId];
        if (!target) {
          sendJson(res, 404, { ok: false, code: 'user_not_found' });
          return;
        }
        if (isRootAdminUser(target) || target.id === auth.user.id) {
          sendJson(res, 400, { ok: false, code: 'forbidden' });
          return;
        }
        target.isAdmin = Boolean(body.isAdmin);
        recordAudit(
          auth.user.handle,
          target.isAdmin ? 'grant_admin' : 'revoke_admin',
          `@${target.handle}`,
        );
        pushSocialUpdate(target.id);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true, user: toUserSummary(target) });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/users/delete' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const target = db.users[body.userId];
        if (!target) {
          sendJson(res, 404, { ok: false, code: 'user_not_found' });
          return;
        }
        if (isRootAdminUser(target) || target.id === auth.user.id) {
          sendJson(res, 400, { ok: false, code: 'forbidden' });
          return;
        }
        const delHandle = target.handle || target.username;
        delete db.users[target.id];
        for (const u of Object.values(db.users)) {
          hydrateUserShape(u);
          u.friends = u.friends.filter((fid) => fid !== target.id);
          u.incomingRequests = u.incomingRequests.filter((r) => r.fromId !== target.id);
          u.outgoingRequests = u.outgoingRequests.filter((r) => r.toId !== target.id);
        }
        for (const [tok, sess] of Object.entries(db.sessions)) {
          if (sess && sess.userId === target.id) delete db.sessions[tok];
        }
        removeUserFromMatchQueue(target.id);
        for (const [rid, r] of rooms.entries()) {
          if (r.status === 'waiting' && r.hostId === target.id) rooms.delete(rid);
        }
        const socks = connections.get(target.id);
        if (socks) {
          for (const sock of socks) {
            sendToSocket(sock, {
              type: 'auth_ok',
              user: null,
              friends: [],
              incomingRequests: [],
              outgoingRequests: [],
              onlinePlayers: getOnlinePlayersList(),
              openRooms: getOpenRoomsList(),
              activeMatch: null,
              announcement: db.settings.announcement || '',
            });
          }
          connections.delete(target.id);
        }
        recordAudit(auth.user.handle, 'delete_user', `@${delHandle}`);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/rooms' && req.method === 'GET') {
      const auth = requireAdmin();
      if (!auth) return;
      const list = Array.from(rooms.values()).map((r) => ({
        roomId: r.id,
        roomCode: r.roomCode,
        status: r.status,
        isPublic: r.isPublic !== false,
        isRated: r.isRated !== false,
        timeControlLabel: r.timeControl?.label || '10+0',
        movesCount: r.moves?.length || 0,
        host: db.users[r.hostId] ? toUserSummary(db.users[r.hostId]) : null,
        white: db.users[r.whiteId] ? toUserSummary(db.users[r.whiteId]) : null,
        black: db.users[r.blackId] ? toUserSummary(db.users[r.blackId]) : null,
        createdAt: r.createdAt || Date.now(),
      }));
      sendJson(res, 200, { ok: true, rooms: list });
      return;
    }

    if (urlPath === '/api/admin/rooms/close' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const room = rooms.get(body.roomId);
        if (!room) {
          sendJson(res, 404, { ok: false, code: 'room_not_found' });
          return;
        }
        if (room.status === 'active') {
          finishRoom(room, '1/2-1/2', 'abandoned');
        } else if (room.hostId) {
          sendToUser(room.hostId, { type: 'room_cancelled' });
        }
        rooms.delete(room.id);
        recordAudit(auth.user.handle, 'close_room', `${room.roomCode} (${room.status})`);
        broadcastLobbyUpdate();
        sendJson(res, 200, { ok: true });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/broadcast' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        const cleanMsg = String(body.message || '').trim().slice(0, 240);
        if (body.pinBanner !== undefined) {
          db.settings.announcement = body.pinBanner ? cleanMsg : '';
          scheduleSave();
        }
        broadcastAllSockets({
          type: 'server_announcement',
          message: cleanMsg,
          pinned: Boolean(db.settings.announcement),
          silent: !cleanMsg,
          ts: Date.now(),
          from: auth.user.username,
        });
        recordAudit(auth.user.handle, 'broadcast', cleanMsg || '(cleared pinned banner)');
        sendJson(res, 200, { ok: true, settings: db.settings });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/settings' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      try {
        const body = await readJsonBody(req);
        if (typeof body.maintenanceMode === 'boolean') {
          db.settings.maintenanceMode = body.maintenanceMode;
        }
        if (typeof body.allowRegistration === 'boolean') {
          db.settings.allowRegistration = body.allowRegistration;
        }
        if (typeof body.announcement === 'string') {
          db.settings.announcement = body.announcement.trim().slice(0, 240);
          broadcastAllSockets({
            type: 'server_announcement',
            message: db.settings.announcement,
            pinned: Boolean(db.settings.announcement),
            silent: true,
            ts: Date.now(),
            from: auth.user.username,
          });
        }
        recordAudit(
          auth.user.handle,
          'update_settings',
          `maintenance=${db.settings.maintenanceMode}, register=${db.settings.allowRegistration}`,
        );
        sendJson(res, 200, { ok: true, settings: db.settings });
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad_request' });
      }
      return;
    }

    if (urlPath === '/api/admin/reset-elo-all' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      for (const u of Object.values(db.users)) {
        if (!u.handle || !u.passwordHash) continue;
        hydrateUserShape(u);
        const base = isRootAdminUser(u) ? 1500 : 1000;
        u.ratings = { bullet: base, blitz: base, rapid: base };
        u.stats = defaultStatsForRatings(u.ratings);
        u.ratingHistory = [];
        u.recentMatches = [];
        u.winStreak = 0;
        u.bestWinStreak = 0;
        pushSocialUpdate(u.id);
      }
      recordAudit(auth.user.handle, 'reset_elo_all', 'Reset all player ratings');
      broadcastLobbyUpdate();
      sendJson(res, 200, { ok: true });
      return;
    }

    if (urlPath === '/api/admin/reset-accounts' && req.method === 'POST') {
      const auth = requireAdmin();
      if (!auth) return;
      const adminId = auth.user.id;
      for (const uid of Object.keys(db.users)) {
        if (uid !== adminId) {
          delete db.users[uid];
        }
      }
      for (const [tok, sess] of Object.entries(db.sessions)) {
        if (!sess || sess.userId !== adminId) {
          delete db.sessions[tok];
        }
      }
      auth.user.friends = [];
      auth.user.incomingRequests = [];
      auth.user.outgoingRequests = [];
      rooms.clear();
      challenges.clear();
      matchQueue.clear();
      for (const [uid, set] of connections.entries()) {
        if (uid !== adminId) {
          for (const sock of set) {
            sendToSocket(sock, {
              type: 'auth_ok',
              user: null,
              friends: [],
              incomingRequests: [],
              outgoingRequests: [],
              onlinePlayers: getOnlinePlayersList(),
              openRooms: [],
              activeMatch: null,
            });
          }
          connections.delete(uid);
        }
      }
      ensureAdminAccount();
  if (persistenceMode !== 'local-disk') {
    await flushCloudDbNow();
  }
      recordAudit(auth.user.handle, 'reset_accounts', 'Deleted all non-admin accounts');
      pushSocialUpdate(adminId);
      broadcastLobbyUpdate();
      sendJson(res, 200, { ok: true, remainingUsers: Object.keys(db.users).length });
      return;
    }

    if (urlPath === '/api/leaderboard' && req.method === 'GET') {
      const catParam = parsedUrl.searchParams.get('category') || 'rapid';
      const cat = catParam === 'bullet' || catParam === 'blitz' ? catParam : 'rapid';
      const entries = Object.values(db.users)
        .map((u) => hydrateUserShape(u))
        .filter((u) => Boolean(u.handle && u.passwordHash))
        .sort((a, b) => {
          const rDiff = (b.ratings?.[cat] ?? 1000) - (a.ratings?.[cat] ?? 1000);
          if (rDiff !== 0) return rDiff;
          return (b.stats?.[cat]?.games || 0) - (a.stats?.[cat]?.games || 0);
        })
        .slice(0, 50)
        .map((u, idx) => {
          const st = u.stats?.[cat] || { games: 0, wins: 0, losses: 0, draws: 0, peak: u.ratings?.[cat] ?? 1000 };
          return {
            rank: idx + 1,
            user: toUserSummary(u),
            rating: u.ratings?.[cat] ?? 1000,
            games: st.games,
            wins: st.wins,
            losses: st.losses,
            draws: st.draws,
            peak: st.peak,
          };
        });
      sendJson(res, 200, { ok: true, category: cat, entries });
      return;
    }

    // Serve static build from dist/ when available (Electron & LAN share)
    if (fs.existsSync(DIST_DIR)) {
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const resolved = path.resolve(DIST_DIR, rel);
      let filePath =
        resolved === DIST_DIR || resolved.startsWith(DIST_DIR + path.sep)
          ? resolved
          : path.join(DIST_DIR, 'index.html');
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      if (fs.existsSync(filePath)) {
        const ext = path.extname(filePath).toLowerCase();
        const cacheHeader = urlPath.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache';
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': cacheHeader,
          'Access-Control-Allow-Origin': '*',
        });
        fs.createReadStream(filePath).pipe(res);
        return;
      }
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Donan Chess Multiplayer Server running');
  });

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.on('connection', (socket) => {
    socket.setNoDelay(true);
    socket.setKeepAlive(true, 15_000);
  });

  const wss = new WebSocketServer({
    server,
    path: '/ws',
    perMessageDeflate: false,
    maxPayload: 256 * 1024,
  });

  function broadcastAllSockets(payload) {
    const json = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(json);
      }
    }
  }

  const pingInterval = setInterval(() => {
    for (const client of wss.clients) {
      if (client.isAlive === false) {
        try {
          client.terminate();
        } catch {
          // ignore
        }
        continue;
      }
      client.isAlive = false;
      try {
        client.ping();
      } catch {
        // ignore
      }
    }
  }, 20_000);

  wss.on('connection', (ws, req) => {
    req?.socket?.setNoDelay?.(true);
    let authedUserId = null;
    let messageBudget = { start: Date.now(), count: 0 };
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (rawData) => {
      let msg;
      try {
        msg = JSON.parse(String(rawData));
      } catch {
        return;
      }

      const type = msg?.type;

      const nowTs = Date.now();
      if (nowTs - messageBudget.start > 10_000) messageBudget = { start: nowTs, count: 0 };
      messageBudget.count += 1;
      if (messageBudget.count > 120 && type !== 'ping') return;

      if (type === 'ping') {
        sendToSocket(ws, { type: 'pong', ts: msg.ts, serverTime: Date.now() });
        return;
      }

      if (type === 'auth') {
        let sess = msg.token ? db.sessions[msg.token] : null;
        if (sess && (!sess.createdAt || Date.now() - sess.createdAt > SESSION_TTL_MS)) {
          delete db.sessions[msg.token];
          scheduleSave();
          sess = null;
        }
        const candidate = sess ? db.users[sess.userId] : null;
        let user = candidate && candidate.handle && candidate.passwordHash ? hydrateUserShape(candidate) : null;

        if (user && ((user.banned && !isAdminUser(user)) || (db.settings.maintenanceMode && !isAdminUser(user)))) {
          sendToSocket(ws, {
            type: 'toast_error',
            code: user.banned ? 'account_banned' : 'maintenance_mode',
          });
          user = null;
        }

        if (!user) {
          if (authedUserId) {
            connections.get(authedUserId)?.delete(ws);
            if (connections.get(authedUserId)?.size === 0) {
              connections.delete(authedUserId);
            }
            authedUserId = null;
          }
          sendToSocket(ws, {
            type: 'auth_ok',
            user: null,
            friends: [],
            incomingRequests: [],
            outgoingRequests: [],
            onlinePlayers: getOnlinePlayersList(),
            openRooms: getOpenRoomsList(),
            activeMatch: null,
            announcement: db.settings.announcement || '',
          });
          broadcastLobbyUpdate();
          return;
        }

        if (authedUserId && authedUserId !== user.id) {
          connections.get(authedUserId)?.delete(ws);
        }
        authedUserId = user.id;
        if (!connections.has(user.id)) connections.set(user.id, new Set());
        connections.get(user.id).add(ws);

        // Check if user is in an active match to restore seamlessly
        let activeMatch = null;
        for (const r of rooms.values()) {
          if (r.status === 'active' && (r.whiteId === user.id || r.blackId === user.id)) {
            activeMatch = serializeRoomForMatch(r);
            const oppId = r.whiteId === user.id ? r.blackId : r.whiteId;
            sendToUser(oppId, {
              type: 'opponent_presence',
              roomId: r.id,
              userId: user.id,
              online: true,
            });
            break;
          }
        }

        const snap = getSocialSnapshot(user.id);
        sendToSocket(ws, {
          type: 'auth_ok',
          ...snap,
          activeMatch,
          announcement: db.settings.announcement || '',
        });

        for (const fid of user.friends || []) {
          pushSocialUpdate(fid);
        }
        broadcastLobbyUpdate();
        return;
      }

      if (type === 'rpc_register') {
        const result = performRegister(msg.payload);
        sendToSocket(ws, {
          type: 'rpc_result',
          reqId: msg.reqId,
          ok: result.ok,
          token: result.token,
          user: result.user,
          code: result.code,
        });
        return;
      }

      if (type === 'rpc_login') {
        const result = performLogin(msg.payload);
        sendToSocket(ws, {
          type: 'rpc_result',
          reqId: msg.reqId,
          ok: result.ok,
          token: result.token,
          user: result.user,
          code: result.code,
        });
        return;
      }

      const me = authedUserId ? db.users[authedUserId] : null;
      if (!me || !me.handle || !me.passwordHash) {
        sendToSocket(ws, { type: 'toast_error', code: 'login_required' });
        return;
      }

      if (type === 'update_profile') {
        if (msg.username && String(msg.username).trim()) {
          me.username = String(msg.username).trim().slice(0, 24);
        }
        if (msg.flag) {
          me.flag = String(msg.flag).slice(0, 8);
        }
        if (typeof msg.bio === 'string') {
          me.bio = msg.bio.trim().slice(0, 160);
        }
        if (msg.avatar && msg.avatar.emoji && msg.avatar.bg) {
          me.avatar = {
            emoji: String(msg.avatar.emoji).slice(0, 4),
            bg: String(msg.avatar.bg).slice(0, 120),
          };
        }
        scheduleSave();
        pushSocialUpdate(me.id);
        for (const fid of me.friends || []) {
          pushSocialUpdate(fid);
        }
        broadcastLobbyUpdate();
        return;
      }

      if (type === 'search_users') {
        const q = String(msg.query || '').trim().toLowerCase();
        const matches = Object.values(db.users)
          .filter((u) => {
            if (u.id === me.id) return false;
            if (!u.handle || !u.passwordHash) return false;
            if (!q) return getUserStatus(u.id) !== 'offline';
            return (
              u.friendCode.toLowerCase().includes(q) ||
              u.username.toLowerCase().includes(q) ||
              (u.handle && u.handle.toLowerCase().includes(q)) ||
              `${u.username}#${u.tag}`.toLowerCase().includes(q)
            );
          })
          .slice(0, 12)
          .map(toUserSummary);
        sendToSocket(ws, { type: 'search_results', results: matches });
        return;
      }

      if (type === 'friend_request_send') {
        const target = findUserByTarget(msg.target);
        if (!target) {
          sendToSocket(ws, { type: 'toast_error', code: 'user_not_found' });
          return;
        }
        if (target.id === me.id) {
          sendToSocket(ws, { type: 'toast_error', code: 'cannot_add_self' });
          return;
        }
        if ((me.friends || []).includes(target.id)) {
          sendToSocket(ws, { type: 'toast_error', code: 'already_friends' });
          return;
        }

        // If target already requested me, auto-accept!
        const reciprocalIdx = (me.incomingRequests || []).findIndex((r) => r.fromId === target.id);
        if (reciprocalIdx !== -1) {
          me.incomingRequests.splice(reciprocalIdx, 1);
          target.outgoingRequests = (target.outgoingRequests || []).filter((r) => r.toId !== me.id);
          me.friends.push(target.id);
          target.friends.push(me.id);
          scheduleSave();
          pushSocialUpdate(me.id);
          pushSocialUpdate(target.id);
          sendToUser(me.id, { type: 'friend_accepted', friend: toUserSummary(target) });
          sendToUser(target.id, { type: 'friend_accepted', friend: toUserSummary(me) });
          return;
        }

        const alreadyOut = (me.outgoingRequests || []).some((r) => r.toId === target.id);
        if (!alreadyOut) {
          const now = Date.now();
          me.outgoingRequests.push({ toId: target.id, createdAt: now });
          target.incomingRequests.push({ fromId: me.id, createdAt: now });
          scheduleSave();
        }
        pushSocialUpdate(me.id);
        pushSocialUpdate(target.id);
        sendToUser(target.id, {
          type: 'friend_request_received',
          from: toUserSummary(me),
        });
        sendToSocket(ws, { type: 'friend_request_sent', to: toUserSummary(target) });
        return;
      }

      if (type === 'friend_request_respond') {
        const fromId = msg.fromId;
        const accept = Boolean(msg.accept);
        const sender = db.users[fromId];

        me.incomingRequests = (me.incomingRequests || []).filter((r) => r.fromId !== fromId);
        if (sender) {
          sender.outgoingRequests = (sender.outgoingRequests || []).filter((r) => r.toId !== me.id);
          if (accept && !me.friends.includes(sender.id)) {
            me.friends.push(sender.id);
            if (!sender.friends.includes(me.id)) sender.friends.push(me.id);
            sendToUser(sender.id, { type: 'friend_accepted', friend: toUserSummary(me) });
            sendToUser(me.id, { type: 'friend_accepted', friend: toUserSummary(sender) });
          }
        }
        scheduleSave();
        pushSocialUpdate(me.id);
        if (sender) pushSocialUpdate(sender.id);
        return;
      }

      if (type === 'friend_remove') {
        const fid = msg.friendId;
        const other = db.users[fid];
        me.friends = (me.friends || []).filter((id) => id !== fid);
        if (other) {
          other.friends = (other.friends || []).filter((id) => id !== me.id);
        }
        scheduleSave();
        pushSocialUpdate(me.id);
        if (other) pushSocialUpdate(other.id);
        return;
      }

      if (type === 'challenge_send') {
        const { toUserId, timeControlId = '10+0', colorChoice = 'random', isRated = true } = msg;
        if (!toUserId || toUserId === me.id) return;
        const target = db.users[toUserId];
        if (!target || getUserStatus(target.id) === 'offline') {
          sendToSocket(ws, { type: 'toast_error', code: 'player_offline' });
          return;
        }
        const tc = TIME_CONTROLS_MAP[timeControlId] || TIME_CONTROLS_MAP['10+0'];
        const chId = 'ch_' + crypto.randomBytes(5).toString('hex');
        const ch = {
          id: chId,
          fromUserId: me.id,
          toUserId: target.id,
          timeControlId: tc.id,
          timeControlLabel: tc.label,
          colorChoice,
          isRated: isRated !== false,
          createdAt: Date.now(),
        };
        challenges.set(chId, ch);

        sendToUser(target.id, {
          type: 'challenge_received',
          challenge: {
            id: ch.id,
            from: toUserSummary(me),
            timeControlId: ch.timeControlId,
            timeControlLabel: ch.timeControlLabel,
            colorChoice: ch.colorChoice,
            isRated: ch.isRated,
            createdAt: ch.createdAt,
          },
        });
        sendToSocket(ws, {
          type: 'challenge_sent',
          challengeId: ch.id,
          to: toUserSummary(target),
        });
        return;
      }

      if (type === 'challenge_respond') {
        const ch = challenges.get(msg.challengeId);
        if (!ch || ch.toUserId !== me.id) return;
        challenges.delete(ch.id);

        if (msg.accept) {
          startMatchBetween(ch.fromUserId, ch.toUserId, ch.timeControlId, ch.colorChoice, null, ch.isRated !== false);
        } else {
          sendToUser(ch.fromUserId, {
            type: 'challenge_declined',
            by: toUserSummary(me),
          });
        }
        return;
      }

      if (type === 'room_create') {
        const tc = TIME_CONTROLS_MAP[msg.timeControlId] || TIME_CONTROLS_MAP['10+0'];
        const colorChoice = msg.colorChoice || 'random';
        const isPublic = msg.isPublic !== false;
        const isRated = msg.isRated !== false;

        // Cancel previous waiting room by same host
        for (const [rid, r] of rooms.entries()) {
          if (r.status === 'waiting' && r.hostId === me.id) {
            rooms.delete(rid);
          }
        }

        const roomId = 'room_' + crypto.randomBytes(6).toString('hex');
        const roomCode = createUniqueRoomCode();
        const room = {
          id: roomId,
          roomCode,
          hostId: me.id,
          timeControl: tc,
          colorChoice,
          isPublic,
          isRated,
          status: 'waiting',
          createdAt: Date.now(),
        };
        rooms.set(roomId, room);
        sendToSocket(ws, {
          type: 'room_created',
          room: {
            roomId,
            roomCode,
            timeControlId: tc.id,
            timeControlLabel: tc.label,
            colorChoice,
            isPublic,
            isRated,
          },
        });
        broadcastLobbyUpdate();
        return;
      }

      if (type === 'room_cancel') {
        for (const [rid, r] of rooms.entries()) {
          if (r.status === 'waiting' && r.hostId === me.id && (!msg.roomCode || r.roomCode === msg.roomCode)) {
            rooms.delete(rid);
          }
        }
        sendToSocket(ws, { type: 'room_cancelled' });
        broadcastLobbyUpdate();
        return;
      }

      if (type === 'room_join') {
        const code = String(msg.roomCode || '').trim().toUpperCase();
        let targetRoom = null;
        for (const r of rooms.values()) {
          if (r.status === 'waiting' && r.roomCode === code) {
            targetRoom = r;
            break;
          }
        }
        if (!targetRoom) {
          sendToSocket(ws, { type: 'toast_error', code: 'room_not_found' });
          return;
        }
        if (targetRoom.hostId === me.id) {
          sendToSocket(ws, { type: 'toast_error', code: 'cannot_join_own_room' });
          return;
        }
        startMatchBetween(
          targetRoom.hostId,
          me.id,
          targetRoom.timeControl.id,
          targetRoom.colorChoice,
          targetRoom,
          targetRoom.isRated !== false,
        );
        return;
      }

      if (type === 'queue_join') {
        const tcId = TIME_CONTROLS_MAP[msg.timeControlId] ? msg.timeControlId : '10+0';
        const isRated = msg.isRated !== false;

        // Rejoin active game if the player already has one in progress
        const activeRoom = findActiveMatchForUser(me.id);
        if (activeRoom) {
          sendToSocket(ws, { type: 'match_started', match: serializeRoomForMatch(activeRoom) });
          return;
        }

        removeUserFromMatchQueue(me.id);

        const bucketKey = `${tcId}:${isRated ? 'rated' : 'casual'}`;
        const existingBucket = Array.isArray(matchQueue.get(bucketKey)) ? matchQueue.get(bucketKey) : [];
        const cleanBucket = existingBucket.filter(
          (entry) => entry && entry.userId !== me.id && getUserStatus(entry.userId) === 'online',
        );

        if (cleanBucket.length > 0) {
          const waiting = cleanBucket.shift();
          if (cleanBucket.length === 0) matchQueue.delete(bucketKey);
          else matchQueue.set(bucketKey, cleanBucket);
          startMatchBetween(waiting.userId, me.id, tcId, 'random', null, isRated);
        } else {
          cleanBucket.push({ userId: me.id, joinedAt: Date.now(), tcId, isRated });
          matchQueue.set(bucketKey, cleanBucket);
          sendToSocket(ws, {
            type: 'queue_waiting',
            timeControlId: tcId,
            isRated,
            waitingCount: getMatchQueueSize(),
          });
        }
        return;
      }

      if (type === 'queue_leave') {
        removeUserFromMatchQueue(me.id);
        sendToSocket(ws, { type: 'queue_left' });
        return;
      }

      if (type === 'game_move') {
        const room = rooms.get(msg.roomId);
        if (!room || room.status !== 'active') return;
        const turn = room.chess.turn();
        const expectedUserId = turn === 'w' ? room.whiteId : room.blackId;
        if (me.id !== expectedUserId) return;

        let moveRes;
        try {
          moveRes = room.chess.move({
            from: msg.from,
            to: msg.to,
            promotion: msg.promotion,
          });
        } catch {
          return;
        }
        if (!moveRes) return;

        const now = Date.now();
        const ply = room.moves.length + 1;
        if (room.whiteClockMs !== null && room.blackClockMs !== null) {
          if (ply > 1) {
            const elapsed = Math.max(0, now - room.lastMoveAt);
            if (turn === 'w') {
              room.whiteClockMs = Math.max(0, room.whiteClockMs - elapsed) + room.timeControl.incrementMs;
            } else {
              room.blackClockMs = Math.max(0, room.blackClockMs - elapsed) + room.timeControl.incrementMs;
            }
          }
        }
        room.lastMoveAt = now;

        const record = {
          ply,
          san: moveRes.san,
          from: moveRes.from,
          to: moveRes.to,
          color: moveRes.color,
          piece: moveRes.piece,
          captured: moveRes.captured,
          promotion: moveRes.promotion,
          flags: moveRes.flags,
          fen: room.chess.fen(),
        };
        room.moves.push(record);

        const movePayload = {
          type: 'game_move_applied',
          roomId: room.id,
          move: record,
          fen: record.fen,
          turn: room.chess.turn(),
          whiteClockMs: room.whiteClockMs,
          blackClockMs: room.blackClockMs,
          inCheck: room.chess.inCheck(),
        };
        sendToUser(room.whiteId, movePayload);
        sendToUser(room.blackId, movePayload);

        if (room.chess.isGameOver()) {
          if (room.chess.isCheckmate()) {
            finishRoom(room, moveRes.color === 'w' ? '1-0' : '0-1', 'checkmate');
          } else if (room.chess.isStalemate()) {
            finishRoom(room, '1/2-1/2', 'stalemate');
          } else if (room.chess.isThreefoldRepetition()) {
            finishRoom(room, '1/2-1/2', 'repetition');
          } else if (room.chess.isInsufficientMaterial()) {
            finishRoom(room, '1/2-1/2', 'insufficient');
          } else {
            finishRoom(room, '1/2-1/2', 'fifty_moves');
          }
        }
        return;
      }

      if (type === 'game_resign') {
        const room = rooms.get(msg.roomId);
        if (!room || room.status !== 'active') return;
        if (me.id !== room.whiteId && me.id !== room.blackId) return;
        const result = me.id === room.whiteId ? '0-1' : '1-0';
        finishRoom(room, result, 'resignation');
        return;
      }

      if (type === 'game_offer_draw') {
        const room = rooms.get(msg.roomId);
        if (!room || room.status !== 'active') return;
        if (me.id !== room.whiteId && me.id !== room.blackId) return;
        const oppId = me.id === room.whiteId ? room.blackId : room.whiteId;
        room.drawOfferedBy = me.id;
        sendToUser(oppId, { type: 'draw_offered', roomId: room.id, fromId: me.id });
        return;
      }

      if (type === 'game_respond_draw') {
        const room = rooms.get(msg.roomId);
        if (!room || room.status !== 'active') return;
        if (!room.drawOfferedBy || room.drawOfferedBy === me.id) return;
        const offererId = room.drawOfferedBy;
        room.drawOfferedBy = null;
        if (msg.accept) {
          finishRoom(room, '1/2-1/2', 'agreement');
        } else {
          sendToUser(offererId, { type: 'draw_declined', roomId: room.id });
        }
        return;
      }

      if (type === 'game_chat') {
        const room = rooms.get(msg.roomId);
        if (!room) return;
        if (me.id !== room.whiteId && me.id !== room.blackId) return;
        const text = String(msg.text || '').trim().slice(0, 300);
        if (!text) return;
        const chatMsg = {
          id: 'c_' + crypto.randomBytes(4).toString('hex'),
          senderId: me.id,
          senderName: me.username,
          text,
          timestamp: Date.now(),
        };
        room.chat.push(chatMsg);
        if (room.chat.length > 100) room.chat.shift();
        sendToUser(room.whiteId, { type: 'game_chat_message', roomId: room.id, message: chatMsg });
        sendToUser(room.blackId, { type: 'game_chat_message', roomId: room.id, message: chatMsg });
        return;
      }

      if (type === 'game_rematch_request') {
        const room = rooms.get(msg.roomId);
        if (!room || room.status !== 'finished') return;
        if (me.id !== room.whiteId && me.id !== room.blackId) return;
        const oppId = me.id === room.whiteId ? room.blackId : room.whiteId;
        room.rematchFrom = me.id;
        sendToUser(oppId, {
          type: 'rematch_requested',
          roomId: room.id,
          from: toUserSummary(me),
        });
        return;
      }

      if (type === 'game_rematch_respond') {
        const room = rooms.get(msg.roomId);
        if (!room || !room.rematchFrom || room.rematchFrom === me.id) return;
        const requesterId = room.rematchFrom;
        room.rematchFrom = null;
        if (msg.accept) {
          // Swap colors from previous game
          const nextWhiteId = room.blackId;
          const nextBlackId = room.whiteId;
          startMatchBetween(nextWhiteId, nextBlackId, room.timeControl.id, 'w', null, room.isRated !== false);
        } else {
          sendToUser(requesterId, { type: 'rematch_declined', roomId: room.id });
        }
      }
    });

    ws.on('close', () => {
      if (authedUserId) {
        const set = connections.get(authedUserId);
        if (set) {
          set.delete(ws);
          if (set.size === 0) {
            connections.delete(authedUserId);
            removeUserFromMatchQueue(authedUserId);
            for (const [rid, r] of rooms.entries()) {
              if (r.status === 'waiting' && r.hostId === authedUserId) {
                rooms.delete(rid);
              }
              if (r.status === 'active' && (r.whiteId === authedUserId || r.blackId === authedUserId)) {
                const oppId = r.whiteId === authedUserId ? r.blackId : r.whiteId;
                sendToUser(oppId, {
                  type: 'opponent_presence',
                  roomId: r.id,
                  userId: authedUserId,
                  online: false,
                });
              }
            }
            const u = db.users[authedUserId];
            if (u) {
              for (const fid of u.friends || []) pushSocialUpdate(fid);
            }
            broadcastLobbyUpdate();
          }
        }
      }
    });
  });

  server.on('close', () => {
    if (lobbyBroadcastTimer) clearTimeout(lobbyBroadcastTimer);
    clearInterval(clockInterval);
    clearInterval(pingInterval);
    stopPublicTunnel();
    shutdownStockfish();
  });

  process.once('exit', () => {
    stopPublicTunnel();
    shutdownStockfish();
    writeLocalDiskNow();
  });

  const gracefulShutdown = async () => {
    if (lobbyBroadcastTimer) clearTimeout(lobbyBroadcastTimer);
    clearInterval(clockInterval);
    clearInterval(pingInterval);
    stopPublicTunnel();
    shutdownStockfish();
    writeLocalDiskNow();
    await flushCloudDbNow();
    if (pgPool) {
      try {
        await pgPool.end();
      } catch {
        // ignore
      }
    }
    process.exit(0);
  };
  process.once('SIGTERM', () => {
    void gracefulShutdown();
  });
  process.once('SIGINT', () => {
    void gracefulShutdown();
  });

  return new Promise((resolve, reject) => {
    server.once('error', (err) => reject(err));
    server.listen(port, '0.0.0.0', () => {
      if (process.env.DONAN_DISABLE_TUNNEL !== '1') {
        void startPublicTunnel();
      }
      resolve({ server, wss, port });
    });
  });
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const port = Number(process.env.PORT || 3001);
  startServer(port)
    .then(() => {
      console.log(`Donan Chess Multiplayer Server listening on http://0.0.0.0:${port}`);
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
