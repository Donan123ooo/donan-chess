import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MATE_CP = 30000;
const IDLE_SHUTDOWN_MS = 120_000;
const MAX_CACHE_ENTRIES = 1500;

function resolveBinaryPath() {
  const binName = process.platform === 'win32' ? 'stockfish.exe' : 'stockfish';
  const candidates = [
    process.env.STOCKFISH_PATH ? path.resolve(process.env.STOCKFISH_PATH) : null,
    path.join(__dirname, 'bin', binName),
    path.join(__dirname.replace('app.asar', 'app.asar.unpacked'), 'bin', binName),
  ].filter(Boolean);

  for (const p of candidates) {
    try {
      if (fs.existsSync(p) && fs.statSync(p).isFile()) {
        return p;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

const isConstrainedEnv =
  Boolean(process.env.RENDER) ||
  Boolean(process.env.RENDER_SERVICE_ID) ||
  os.totalmem() < 2 * 1024 * 1024 * 1024;

const ENGINE_THREADS = isConstrainedEnv ? 1 : Math.min(4, Math.max(1, Math.floor(os.cpus().length / 2)));
const ENGINE_HASH_MB = isConstrainedEnv ? 32 : 128;

let cachedBinaryPath = resolveBinaryPath();
let detectedEngineName = 'Stockfish 19';
let cachedAvailability = null;

function probeAvailability() {
  cachedBinaryPath = resolveBinaryPath();
  if (!cachedBinaryPath) {
    cachedAvailability = false;
    return false;
  }
  try {
    const res = spawnSync(cachedBinaryPath, [], {
      input: 'uci\nquit\n',
      encoding: 'utf8',
      timeout: 5000,
      windowsHide: true,
    });
    const out = `${res.stdout || ''}\n${res.stderr || ''}`;
    const m = out.match(/^id name (.+)$/m);
    if (m?.[1]) detectedEngineName = m[1].trim();
    cachedAvailability = /\buciok\b/.test(out);
    return cachedAvailability;
  } catch {
    cachedAvailability = false;
    return false;
  }
}

export function getStockfishStatus() {
  if (cachedAvailability === null || !cachedBinaryPath) {
    probeAvailability();
  }
  return {
    available: Boolean(cachedAvailability),
    engineName: cachedAvailability ? detectedEngineName : null,
    binaryPath: cachedBinaryPath,
    threads: ENGINE_THREADS,
    hashMb: ENGINE_HASH_MB,
    mode: 'native-sf19',
  };
}

function uciPvToSan(fen, pv) {
  const ch = new Chess(fen);
  const sans = [];
  for (const uci of pv) {
    if (!uci || uci.length < 4) break;
    try {
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const res = ch.move({ from, to, promotion });
      if (!res) break;
      sans.push(res.san);
    } catch {
      break;
    }
  }
  return sans;
}

function normalizeFenKey(fen) {
  return String(fen || '').trim().replace(/\s+/g, ' ');
}

function terminalResult(fen, engineName) {
  const ch = new Chess(fen);
  if (ch.moves().length > 0) return null;
  const inCheck = ch.inCheck();
  const turn = ch.turn();
  const mate = inCheck ? (turn === 'w' ? -1 : 1) : undefined;
  const cp = inCheck ? (turn === 'w' ? -MATE_CP : MATE_CP) : 0;
  const wdl = inCheck
    ? turn === 'w'
      ? { win: 0, draw: 0, loss: 1000 }
      : { win: 1000, draw: 0, loss: 0 }
    : { win: 0, draw: 1000, loss: 0 };
  return {
    cp,
    mate,
    wdl,
    bestMove: '',
    pv: [],
    pvSan: [],
    depth: 0,
    seldepth: 0,
    nodes: 0,
    nps: 0,
    engineName,
    source: 'native',
    lines: [],
  };
}

function parseUciInfoLine(line, turnSign) {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;
  const tokens = line.split(/\s+/);
  let depth = 0;
  let seldepth = 0;
  let multipv = 1;
  let cp = 0;
  let mate;
  let nodes = 0;
  let nps = 0;
  let wdl;
  let hasScore = false;
  const pv = [];

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === 'depth' && i + 1 < tokens.length) {
      depth = parseInt(tokens[++i], 10) || 0;
    } else if (tok === 'seldepth' && i + 1 < tokens.length) {
      seldepth = parseInt(tokens[++i], 10) || 0;
    } else if (tok === 'multipv' && i + 1 < tokens.length) {
      multipv = parseInt(tokens[++i], 10) || 1;
    } else if (tok === 'nodes' && i + 1 < tokens.length) {
      nodes = parseInt(tokens[++i], 10) || 0;
    } else if (tok === 'nps' && i + 1 < tokens.length) {
      nps = parseInt(tokens[++i], 10) || 0;
    } else if (tok === 'wdl' && i + 3 < tokens.length) {
      const w = parseInt(tokens[++i], 10);
      const d = parseInt(tokens[++i], 10);
      const l = parseInt(tokens[++i], 10);
      if (!Number.isNaN(w) && !Number.isNaN(d) && !Number.isNaN(l)) {
        wdl = turnSign === 1 ? { win: w, draw: d, loss: l } : { win: l, draw: d, loss: w };
      }
    } else if (tok === 'score' && i + 2 < tokens.length) {
      const kind = tokens[++i];
      const val = parseInt(tokens[++i], 10);
      if (!Number.isNaN(val)) {
        hasScore = true;
        if (kind === 'cp') {
          cp = val * turnSign;
          mate = undefined;
        } else if (kind === 'mate') {
          const m = val * turnSign;
          mate = m === 0 ? 1 : m;
          cp = (m > 0 ? 1 : -1) * (MATE_CP - Math.abs(val) * 10);
        }
      }
    } else if (tok === 'pv') {
      for (let j = i + 1; j < tokens.length; j++) {
        pv.push(tokens[j]);
      }
      break;
    }
  }

  if (!hasScore || pv.length === 0) return null;
  return { depth, seldepth, multipv, cp, mate, nodes, nps, wdl, pv };
}

// LRU Position Cache
const positionCache = new Map();

function getCachedPosition(key) {
  if (!positionCache.has(key)) return null;
  const val = positionCache.get(key);
  positionCache.delete(key);
  positionCache.set(key, val);
  return val;
}

function setCachedPosition(key, value) {
  if (positionCache.has(key)) positionCache.delete(key);
  positionCache.set(key, value);
  if (positionCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = positionCache.keys().next().value;
    if (oldestKey !== undefined) positionCache.delete(oldestKey);
  }
}

class NativeStockfishManager {
  constructor() {
    this.proc = null;
    this.rl = null;
    this.bootPromise = null;
    this.queue = Promise.resolve();
    this.idleTimer = null;
    this.currentMultiPv = 1;
    this.readyWaiters = [];
    this.activeSearch = null;
  }

  touchIdle() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (!this.activeSearch) {
        this.shutdown();
      }
    }, IDLE_SHUTDOWN_MS);
    this.idleTimer.unref?.();
  }

  send(cmd) {
    if (this.proc && this.proc.stdin.writable) {
      this.proc.stdin.write(cmd + '\n');
    }
  }

  async ensureProcess() {
    if (this.proc && !this.proc.killed) {
      this.touchIdle();
      return true;
    }
    if (this.bootPromise) return this.bootPromise;

    const status = getStockfishStatus();
    if (!status.available || !status.binaryPath) {
      return false;
    }

    this.bootPromise = new Promise((resolve) => {
      try {
        const proc = spawn(status.binaryPath, [], {
          stdio: ['pipe', 'pipe', 'pipe'],
          windowsHide: true,
        });
        const rl = readline.createInterface({ input: proc.stdout, crlfDelay: Infinity });

        let settled = false;
        let sawUciOk = false;

        const failTimer = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.bootPromise = null;
            try {
              proc.kill('SIGKILL');
            } catch {
              // ignore
            }
            resolve(false);
          }
        }, 8000);

        const cleanup = () => {
          this.proc = null;
          this.rl = null;
          this.bootPromise = null;
          const ws = this.readyWaiters.splice(0);
          for (const w of ws) w.resolve();
          if (this.activeSearch) {
            const job = this.activeSearch;
            this.activeSearch = null;
            job.reject(new Error('Stockfish process exited'));
          }
        };

        proc.on('exit', cleanup);
        proc.on('error', () => {
          if (!settled) {
            settled = true;
            clearTimeout(failTimer);
            cleanup();
            resolve(false);
          }
        });

        rl.on('line', (raw) => {
          const line = raw.trim();
          if (!line) return;

          if (!settled) {
            if (line.startsWith('id name ')) {
              detectedEngineName = line.slice('id name '.length).trim() || detectedEngineName;
            } else if (line === 'uciok' && !sawUciOk) {
              sawUciOk = true;
              proc.stdin.write(`setoption name Threads value ${ENGINE_THREADS}\n`);
              proc.stdin.write(`setoption name Hash value ${ENGINE_HASH_MB}\n`);
              proc.stdin.write('setoption name UCI_ShowWDL value true\n');
              proc.stdin.write('setoption name MultiPV value 1\n');
              proc.stdin.write('isready\n');
            } else if (line === 'readyok' && sawUciOk) {
              settled = true;
              clearTimeout(failTimer);
              this.proc = proc;
              this.rl = rl;
              this.currentMultiPv = 1;
              this.bootPromise = null;
              this.touchIdle();
              resolve(true);
            }
            return;
          }

          if (line === 'readyok') {
            const ws = this.readyWaiters.splice(0);
            for (const w of ws) w.resolve();
            return;
          }

          this.handleSearchLine(line);
        });

        proc.stdin.write('uci\n');
      } catch {
        this.bootPromise = null;
        resolve(false);
      }
    });

    return this.bootPromise;
  }

  waitReady(timeoutMs = 2500) {
    if (!this.proc) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const timer = setTimeout(() => {
        if (!done) {
          done = true;
          resolve();
        }
      }, timeoutMs);
      this.readyWaiters.push({
        resolve: () => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            resolve();
          }
        },
      });
      this.send('isready');
    });
  }

  handleSearchLine(line) {
    const job = this.activeSearch;
    if (!job) return;

    if (line.startsWith('bestmove ')) {
      const parts = line.split(/\s+/);
      const bm = parts[1] && parts[1] !== '(none)' ? parts[1] : job.bestMoveSeen;
      const sortedLines = Array.from(job.lines.values()).sort((a, b) => a.multipv - b.multipv);
      const primary = sortedLines[0];
      const finalRes = {
        cp: primary?.cp ?? 0,
        mate: primary?.mate,
        wdl: primary?.wdl,
        bestMove: bm || primary?.pv[0] || '',
        pv: primary?.pv ?? (bm ? [bm] : []),
        pvSan: primary?.pvSan ?? (bm ? uciPvToSan(job.fen, [bm]) : []),
        depth: primary?.depth ?? 1,
        seldepth: primary?.seldepth ?? primary?.depth ?? 1,
        nodes: job.bestNodes,
        nps: job.bestNps,
        engineName: detectedEngineName,
        source: 'native',
        lines: sortedLines,
      };
      clearTimeout(job.timer);
      this.activeSearch = null;
      this.touchIdle();
      job.resolve(finalRes);
      return;
    }

    if (line.startsWith('info ')) {
      const info = parseUciInfoLine(line, job.turnSign);
      if (!info || info.multipv > job.multiPv) return;
      job.bestNodes = Math.max(job.bestNodes, info.nodes);
      if (info.nps > 0) job.bestNps = info.nps;
      const pvSan = uciPvToSan(job.fen, info.pv.slice(0, 10));
      job.lines.set(info.multipv, {
        multipv: info.multipv,
        cp: info.cp,
        mate: info.mate,
        wdl: info.wdl,
        seldepth: info.seldepth,
        nps: info.nps,
        pv: info.pv.slice(0, 10),
        pvSan,
        depth: info.depth,
      });
      if (info.multipv === 1 && info.pv[0]) {
        job.bestMoveSeen = info.pv[0];
      }

      if (job.onUpdate) {
        const now = Date.now();
        if (now - job.lastEmitAt >= 90 || info.multipv === job.multiPv) {
          job.lastEmitAt = now;
          const sortedLines = Array.from(job.lines.values()).sort((a, b) => a.multipv - b.multipv);
          const primary = sortedLines[0];
          if (primary) {
            job.onUpdate({
              cp: primary.cp,
              mate: primary.mate,
              wdl: primary.wdl,
              bestMove: primary.pv[0] || job.bestMoveSeen,
              pv: primary.pv,
              pvSan: primary.pvSan,
              depth: primary.depth,
              seldepth: primary.seldepth,
              nodes: job.bestNodes,
              nps: job.bestNps,
              engineName: detectedEngineName,
              source: 'native',
              lines: sortedLines,
            });
          }
        }
      }
    }
  }

  enqueue(taskFn) {
    const run = this.queue.then(taskFn, taskFn);
    this.queue = run.catch(() => {});
    return run;
  }

  async runSearch(fen, opts, onUpdate, signal) {
    if (signal?.aborted) {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    }

    const term = terminalResult(fen, detectedEngineName);
    if (term) {
      onUpdate?.(term);
      return term;
    }

    const depth = Math.min(24, Math.max(1, Math.round(opts.depth ?? 18)));
    const multiPv = Math.min(5, Math.max(1, Math.round(opts.multiPv ?? 3)));
    const movetimeMs = Math.min(6000, Math.max(100, Math.round(opts.movetimeMs ?? 2600)));

    const cacheKey = `${normalizeFenKey(fen)}|d${depth}|m${multiPv}`;
    const cached = getCachedPosition(cacheKey);
    if (cached) {
      onUpdate?.(cached);
      return cached;
    }

    const res = await this.enqueue(async () => {
      if (signal?.aborted) {
        const err = new Error('aborted');
        err.name = 'AbortError';
        throw err;
      }

      const cachedInside = getCachedPosition(cacheKey);
      if (cachedInside) {
        onUpdate?.(cachedInside);
        return cachedInside;
      }

      const ready = await this.ensureProcess();
      if (!ready || !this.proc) {
        throw new Error('Stockfish unavailable');
      }

      await this.waitReady(2000);
      if (signal?.aborted) {
        const err = new Error('aborted');
        err.name = 'AbortError';
        throw err;
      }

      const turnSign = fen.split(/\s+/)[1] === 'b' ? -1 : 1;

      if (this.currentMultiPv !== multiPv) {
        this.currentMultiPv = multiPv;
        this.send(`setoption name MultiPV value ${multiPv}`);
      }
      this.send(`position fen ${fen}`);

      return new Promise((resolve, reject) => {
        let onAbort = null;
        const finishReject = (err) => {
          if (signal && onAbort) signal.removeEventListener('abort', onAbort);
          reject(err);
        };
        const finishResolve = (val) => {
          if (signal && onAbort) signal.removeEventListener('abort', onAbort);
          resolve(val);
        };

        const timer = setTimeout(() => {
          if (this.activeSearch) {
            this.send('stop');
          }
        }, movetimeMs + 1500);

        const job = {
          fen,
          turnSign,
          multiPv,
          lines: new Map(),
          bestNodes: 0,
          bestNps: 0,
          bestMoveSeen: '',
          lastEmitAt: 0,
          onUpdate,
          timer,
          resolve: finishResolve,
          reject: finishReject,
        };

        this.activeSearch = job;

        if (signal) {
          onAbort = () => {
            if (this.activeSearch === job) {
              clearTimeout(job.timer);
              this.send('stop');
              // Wait briefly for bestmove so next queued search doesn't mix lines
              const abortWait = setTimeout(() => {
                if (this.activeSearch === job) {
                  this.activeSearch = null;
                  const err = new Error('aborted');
                  err.name = 'AbortError';
                  finishReject(err);
                }
              }, 350);
              job.resolve = () => {
                clearTimeout(abortWait);
                const err = new Error('aborted');
                err.name = 'AbortError';
                finishReject(err);
              };
            }
          };
          signal.addEventListener('abort', onAbort, { once: true });
        }

        this.send(`go depth ${depth} movetime ${movetimeMs}`);
      });
    });

    if (res && res.bestMove !== undefined) {
      setCachedPosition(cacheKey, res);
    }
    return res;
  }

  shutdown() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (this.proc) {
      try {
        this.proc.stdin.write('quit\n');
      } catch {
        // ignore
      }
      const p = this.proc;
      setTimeout(() => {
        try {
          if (!p.killed) p.kill('SIGKILL');
        } catch {
          // ignore
        }
      }, 300).unref?.();
      this.proc = null;
      this.rl = null;
    }
  }
}

const manager = new NativeStockfishManager();

export async function analyzeFenStream(fen, opts, onUpdate, signal) {
  return manager.runSearch(fen, opts, onUpdate, signal);
}

export async function reviewFensStream(fens, opts, onPly, signal) {
  const depth = Math.min(20, Math.max(10, Math.round(opts?.depth ?? 16)));
  const movetimeMs = Math.min(600, Math.max(100, Math.round(opts?.movetimeMs ?? 250)));

  for (let i = 0; i < fens.length; i++) {
    if (signal?.aborted) {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    }
    const fen = fens[i];
    const res = await manager.runSearch(
      fen,
      { depth, multiPv: 2, movetimeMs },
      undefined,
      signal,
    );
    const lines = res.lines || [];
    const top = lines[0];
    const second = lines[1];
    const evalEntry = {
      index: i,
      cp: res.cp,
      mate: res.mate,
      wdl: res.wdl,
      bestMove: res.bestMove,
      bestMoveSan: top?.pvSan?.[0] || res.pvSan?.[0] || '',
      pvSan: top?.pvSan || res.pvSan || [],
      secondBestCp: second?.cp,
      depth: res.depth,
    };
    onPly(evalEntry, i, fens.length);
  }
}

export function shutdownStockfish() {
  manager.shutdown();
}
