import { Chess, type Square } from 'chess.js';
import { isBookLine } from '../data/openings';
import { onlineClient } from '../online/client';
import type {
  EngineAnalysisResult,
  EngineLine,
  EngineWdl,
  GameReviewSummary,
  MoveClassification,
  MoveRecord,
} from '../types/chess';
import { engineClient } from './client';
import { classifyMove, estimateGameElo, type SearchOutput } from './search';

const MATE_CP = 30000;
const STATUS_CACHE_TTL_MS = 60_000;
const CLIENT_CACHE_MAX = 400;

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export type EngineModePreference = 'auto' | 'native' | 'wasm';

export interface EngineCapabilities {
  nativeAvailable: boolean;
  baseUrl: string | null;
  engineName: string | null;
  threads: number;
  hashMb: number;
  checkedAt: number;
}

export interface ReviewMoveMeta {
  bestMoveUci?: string;
  bestMoveSan?: string;
  bestPvSan?: string[];
  cpLoss: number;
  wdl?: EngineWdl;
}

function supportsWasm(): boolean {
  try {
    return (
      typeof WebAssembly === 'object' &&
      WebAssembly.validate(Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00))
    );
  } catch {
    return false;
  }
}

function uciPvToSan(fen: string, pv: string[]): string[] {
  const ch = new Chess(fen);
  const sans: string[] = [];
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

function detectSacrifice(fenBefore: string, mv: MoveRecord): boolean {
  if (mv.piece === 'p' || mv.piece === 'k') return false;
  try {
    const ch = new Chess(fenBefore);
    const res = ch.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
    if (!res) return false;
    const oppColor = mv.color === 'w' ? 'b' : 'w';
    const movedVal = PIECE_VALUES[mv.piece] ?? 0;
    const capVal = mv.captured ? PIECE_VALUES[mv.captured] ?? 0 : 0;
    // Sacrifice candidate: piece lands on a square attacked by opponent and loses material immediately
    if (ch.isAttacked(mv.to as Square, oppColor) && movedVal > capVal + 1) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

function terminalResult(
  fen: string,
  engineName: string,
  source: 'native' | 'wasm' | 'fallback' = 'wasm',
): EngineAnalysisResult | null {
  try {
    const ch = new Chess(fen);
    if (ch.moves().length > 0) return null;
    const inCheck = ch.inCheck();
    const turn = ch.turn();
    const mate = inCheck ? (turn === 'w' ? -1 : 1) : undefined;
    const cp = inCheck ? (turn === 'w' ? -MATE_CP : MATE_CP) : 0;
    const wdl: EngineWdl = inCheck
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
      source,
      lines: [],
    };
  } catch {
    return null;
  }
}

interface ParsedUciInfo {
  depth: number;
  seldepth: number;
  multipv: number;
  cp: number;
  mate?: number;
  wdl?: EngineWdl;
  nodes: number;
  nps: number;
  pv: string[];
}

function parseUciInfoLine(line: string, turnSign: number): ParsedUciInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;
  const tokens = line.split(/\s+/);
  let depth = 0;
  let seldepth = 0;
  let multipv = 1;
  let cp = 0;
  let mate: number | undefined;
  let wdl: EngineWdl | undefined;
  let nodes = 0;
  let nps = 0;
  let hasScore = false;
  const pv: string[] = [];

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
  return { depth, seldepth, multipv, cp, mate, wdl, nodes, nps, pv };
}

async function consumeSseStream<T>(
  response: Response,
  onEvent: (event: T) => void,
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No readable SSE stream');
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const rawBlock = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const lines = rawBlock.split(/\r?\n/);
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          onEvent(JSON.parse(payload) as T);
        } catch {
          // ignore malformed event chunks
        }
      }
    }
  }
}

interface ActiveJob {
  id: number;
  fen: string;
  turnSign: number;
  multiPv: number;
  lines: Map<number, EngineLine>;
  bestNodes: number;
  bestNps: number;
  bestMoveSeen: string;
  onUpdate?: (res: EngineAnalysisResult) => void;
  onDone?: (res: EngineAnalysisResult) => void;
}

/**
 * Reusable single-worker UCI Stockfish driver.
 * Prefers Stockfish 19 NNUE (`stockfish-19-lite-single.js`) and falls back seamlessly
 * to Stockfish 10 WASM (`stockfish.wasm.js`) or JS (`stockfish.js`).
 */
class UciWorkerDriver {
  private worker: Worker | null = null;
  private bootPromise: Promise<boolean> | null = null;
  private readyOkWaiters: Array<() => void> = [];
  private bestMoveWaiters: Array<() => void> = [];
  private isSearching = false;
  private currentMultiPv = 1;
  private activeJob: ActiveJob | null = null;
  private latestJobId = 0;
  private unavailable = false;
  public engineName = 'Stockfish 19 NNUE';

  private tryBootScript(scriptUrl: string, label: string, timeoutMs = 4200): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const worker = new Worker(scriptUrl);
        let settled = false;
        let sawUciOk = false;

        const failTimer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            worker.terminate();
            resolve(false);
          }
        }, timeoutMs);

        worker.onerror = () => {
          if (!settled) {
            settled = true;
            window.clearTimeout(failTimer);
            worker.terminate();
            resolve(false);
          } else {
            this.isSearching = false;
            this.activeJob = null;
          }
        };

        worker.onmessage = (ev: MessageEvent) => {
          const line = String(ev.data || '').trim();
          if (!line) return;

          if (!settled) {
            if (line === 'uciok' && !sawUciOk) {
              sawUciOk = true;
              worker.postMessage('setoption name Hash value 32');
              worker.postMessage('setoption name UCI_ShowWDL value true');
              worker.postMessage('isready');
            } else if (line === 'readyok' && sawUciOk) {
              settled = true;
              window.clearTimeout(failTimer);
              this.worker = worker;
              this.engineName = label;
              resolve(true);
            }
            return;
          }

          if (line === 'readyok') {
            const ws = this.readyOkWaiters.splice(0);
            for (const fn of ws) fn();
            return;
          }

          if (line.startsWith('bestmove ')) {
            this.isSearching = false;
            const bmWaiters = this.bestMoveWaiters.splice(0);
            for (const fn of bmWaiters) fn();

            const job = this.activeJob;
            if (!job) return;

            const parts = line.split(/\s+/);
            const bm = parts[1] && parts[1] !== '(none)' ? parts[1] : job.bestMoveSeen;
            const sortedLines = Array.from(job.lines.values()).sort((a, b) => a.multipv - b.multipv);
            const primary = sortedLines[0];
            const finalRes: EngineAnalysisResult = {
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
              engineName: this.engineName,
              source: 'wasm',
              lines: sortedLines,
            };
            this.activeJob = null;
            job.onDone?.(finalRes);
            return;
          }

          const job = this.activeJob;
          if (!job) return;

          if (line.startsWith('info ')) {
            const info = parseUciInfoLine(line, job.turnSign);
            if (!info || info.multipv > job.multiPv) return;
            job.bestNodes = Math.max(job.bestNodes, info.nodes);
            if (info.nps > 0) job.bestNps = info.nps;
            const pvSan = uciPvToSan(job.fen, info.pv.slice(0, 8));
            job.lines.set(info.multipv, {
              multipv: info.multipv,
              cp: info.cp,
              mate: info.mate,
              wdl: info.wdl,
              seldepth: info.seldepth,
              nps: info.nps,
              pv: info.pv.slice(0, 8),
              pvSan,
              depth: info.depth,
            });
            if (info.multipv === 1 && info.pv[0]) {
              job.bestMoveSeen = info.pv[0];
            }
            const sortedLines = Array.from(job.lines.values()).sort((a, b) => a.multipv - b.multipv);
            const primary = sortedLines[0];
            if (primary && job.onUpdate) {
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
                engineName: this.engineName,
                source: 'wasm',
                lines: sortedLines,
              });
            }
          }
        };

        worker.postMessage('uci');
      } catch {
        resolve(false);
      }
    });
  }

  public initWorker(): Promise<boolean> {
    if (this.unavailable) return Promise.resolve(false);
    if (this.worker) return Promise.resolve(true);
    if (this.bootPromise) return this.bootPromise;

    this.bootPromise = (async () => {
      const candidates: Array<{ url: string; label: string; timeoutMs: number }> = supportsWasm()
        ? [
            { url: '/engine/stockfish-19-lite-single.js', label: 'Stockfish 19.0.2 NNUE (WASM)', timeoutMs: 4500 },
            { url: '/engine/stockfish.wasm.js', label: 'Stockfish 10 WASM', timeoutMs: 3500 },
            { url: '/engine/stockfish.js', label: 'Stockfish 10 JS', timeoutMs: 3500 },
          ]
        : [{ url: '/engine/stockfish.js', label: 'Stockfish 10 JS', timeoutMs: 4000 }];

      for (const c of candidates) {
        const ok = await this.tryBootScript(c.url, c.label, c.timeoutMs);
        if (ok) return true;
      }
      this.unavailable = true;
      this.bootPromise = null;
      return false;
    })();

    return this.bootPromise;
  }

  private waitReady(timeoutMs = 1500): Promise<void> {
    if (!this.worker) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const timer = window.setTimeout(() => {
        if (!done) {
          done = true;
          resolve();
        }
      }, timeoutMs);
      this.readyOkWaiters.push(() => {
        if (!done) {
          done = true;
          window.clearTimeout(timer);
          resolve();
        }
      });
      this.worker!.postMessage('isready');
    });
  }

  private stopAndWait(timeoutMs = 800): Promise<void> {
    if (!this.isSearching || !this.worker) return Promise.resolve();
    this.activeJob = null;
    return new Promise((resolve) => {
      let done = false;
      const timer = window.setTimeout(() => {
        if (!done) {
          done = true;
          this.isSearching = false;
          resolve();
        }
      }, timeoutMs);
      this.bestMoveWaiters.push(() => {
        if (!done) {
          done = true;
          window.clearTimeout(timer);
          resolve();
        }
      });
      this.worker!.postMessage('stop');
    });
  }

  public stopNow(): void {
    this.latestJobId++;
    if (this.isSearching && this.worker) {
      this.activeJob = null;
      this.worker.postMessage('stop');
    }
  }

  public async runSearch(
    fen: string,
    opts: {
      depth: number;
      multiPv: number;
      movetimeMs?: number;
      uciOptions?: string[];
      onUpdate?: (res: EngineAnalysisResult) => void;
    },
  ): Promise<EngineAnalysisResult> {
    const term = terminalResult(fen, this.engineName, 'wasm');
    if (term) {
      opts.onUpdate?.(term);
      return term;
    }

    const jobId = ++this.latestJobId;
    const ready = await this.initWorker();
    if (!ready || !this.worker || jobId !== this.latestJobId) {
      throw new Error(ready ? 'cancelled' : 'Stockfish unavailable');
    }

    await this.stopAndWait();
    await this.waitReady(1200);
    if (jobId !== this.latestJobId || !this.worker) {
      throw new Error('cancelled');
    }

    const turnSign = fen.split(' ')[1] === 'b' ? -1 : 1;

    return new Promise<EngineAnalysisResult>((resolve, reject) => {
      const capMs = opts.movetimeMs ? opts.movetimeMs + 1800 : 12_000;
      const timer = window.setTimeout(() => {
        if (this.activeJob?.id === jobId) {
          this.worker?.postMessage('stop');
          this.isSearching = false;
          const sorted = Array.from(this.activeJob.lines.values()).sort((a, b) => a.multipv - b.multipv);
          const primary = sorted[0];
          const nodes = this.activeJob.bestNodes;
          const nps = this.activeJob.bestNps;
          this.activeJob = null;
          if (primary) {
            resolve({
              cp: primary.cp,
              mate: primary.mate,
              wdl: primary.wdl,
              bestMove: primary.pv[0] || '',
              pv: primary.pv,
              pvSan: primary.pvSan,
              depth: primary.depth,
              seldepth: primary.seldepth,
              nodes,
              nps,
              engineName: this.engineName,
              source: 'wasm',
              lines: sorted,
            });
          } else {
            reject(new Error('timeout'));
          }
        }
      }, capMs);

      this.activeJob = {
        id: jobId,
        fen,
        turnSign,
        multiPv: opts.multiPv,
        lines: new Map(),
        bestNodes: 0,
        bestNps: 0,
        bestMoveSeen: '',
        onUpdate: opts.onUpdate,
        onDone: (res) => {
          window.clearTimeout(timer);
          resolve(res);
        },
      };

      if (opts.uciOptions) {
        for (const cmd of opts.uciOptions) {
          this.worker!.postMessage(cmd);
        }
      }
      if (this.currentMultiPv !== opts.multiPv) {
        this.currentMultiPv = opts.multiPv;
        this.worker!.postMessage(`setoption name MultiPV value ${opts.multiPv}`);
      }
      this.worker!.postMessage(`position fen ${fen}`);
      this.isSearching = true;
      if (opts.movetimeMs) {
        this.worker!.postMessage(`go depth ${opts.depth} movetime ${opts.movetimeMs}`);
      } else {
        this.worker!.postMessage(`go depth ${opts.depth}`);
      }
    });
  }
}

interface RawReviewPlyEval {
  cp: number;
  mate?: number;
  wdl?: EngineWdl;
  bestMove: string;
  bestMoveSan: string;
  pvSan: string[];
  secondBestCp?: number;
  depth?: number;
}

class StockfishAnalysisClient {
  private driver = new UciWorkerDriver();
  private reviewCancelled = false;
  private reviewAbortCtrl: AbortController | null = null;
  private capabilities: EngineCapabilities = {
    nativeAvailable: false,
    baseUrl: null,
    engineName: null,
    threads: 1,
    hashMb: 32,
    checkedAt: 0,
  };
  private statusPromise: Promise<EngineCapabilities> | null = null;
  private analysisCache = new Map<string, EngineAnalysisResult>();

  public getEngineCapabilities(): EngineCapabilities {
    return this.capabilities;
  }

  private getCandidateEngineBaseUrls(): string[] {
    const out: string[] = [];
    try {
      if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
        out.push(window.location.origin);
      }
    } catch {
      // ignore
    }
    const onlineBase = onlineClient.getHttpBaseUrl();
    if (onlineBase && !out.includes(onlineBase)) {
      out.push(onlineBase);
    }
    return out;
  }

  public async checkNativeEngine(force = false): Promise<EngineCapabilities> {
    const now = Date.now();
    if (!force && now - this.capabilities.checkedAt < STATUS_CACHE_TTL_MS) {
      return this.capabilities;
    }
    if (!force && this.statusPromise) {
      return this.statusPromise;
    }

    this.statusPromise = (async () => {
      const candidates = this.getCandidateEngineBaseUrls();
      for (const httpBase of candidates) {
        try {
          const ctrl = new AbortController();
          const timeoutMs = httpBase.startsWith('https://') ? 5500 : 2500;
          const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
          const res = await fetch(`${httpBase}/api/engine/status`, { signal: ctrl.signal });
          window.clearTimeout(timer);
          if (res.ok) {
            const data = (await res.json()) as {
              ok?: boolean;
              available?: boolean;
              engineName?: string | null;
              threads?: number;
              hashMb?: number;
            };
            if (data.available) {
              this.capabilities = {
                nativeAvailable: true,
                baseUrl: httpBase,
                engineName: data.engineName || null,
                threads: data.threads || 1,
                hashMb: data.hashMb || 32,
                checkedAt: Date.now(),
              };
              return this.capabilities;
            }
          }
        } catch {
          // Try next candidate
        }
      }
      this.capabilities = {
        ...this.capabilities,
        nativeAvailable: false,
        baseUrl: null,
        checkedAt: Date.now(),
      };
      return this.capabilities;
    })().finally(() => {
      this.statusPromise = null;
    });

    return this.statusPromise;
  }

  private getCached(key: string): EngineAnalysisResult | null {
    if (!this.analysisCache.has(key)) return null;
    const val = this.analysisCache.get(key)!;
    this.analysisCache.delete(key);
    this.analysisCache.set(key, val);
    return val;
  }

  private setCached(key: string, val: EngineAnalysisResult): void {
    if (this.analysisCache.has(key)) this.analysisCache.delete(key);
    this.analysisCache.set(key, val);
    if (this.analysisCache.size > CLIENT_CACHE_MAX) {
      const oldest = this.analysisCache.keys().next().value;
      if (oldest !== undefined) this.analysisCache.delete(oldest);
    }
  }

  private async runNativeAnalyzeStream(
    baseUrl: string,
    fen: string,
    depth: number,
    multiPv: number,
    movetimeMs: number,
    signal: AbortSignal,
    onUpdate: (result: EngineAnalysisResult, final: boolean) => void,
  ): Promise<EngineAnalysisResult> {
    const res = await fetch(`${baseUrl}/api/engine/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fen, depth, multiPv, movetimeMs, stream: true }),
      signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    let finalResult: EngineAnalysisResult | null = null;
    let lastResult: EngineAnalysisResult | null = null;

    await consumeSseStream<{
      type: 'update' | 'done' | 'error';
      result?: EngineAnalysisResult;
      code?: string;
    }>(res, (ev) => {
      if (signal.aborted) return;
      if (ev.type === 'error') {
        throw new Error(ev.code || 'analyze_error');
      }
      if (ev.result) {
        const enriched: EngineAnalysisResult = {
          ...ev.result,
          source: 'native',
        };
        lastResult = enriched;
        if (ev.type === 'done') {
          finalResult = enriched;
          onUpdate(enriched, true);
        } else {
          onUpdate(enriched, false);
        }
      }
    });

    const resolved = finalResult ?? lastResult;
    if (!resolved) {
      throw new Error('empty_sse_stream');
    }
    if (!finalResult && !signal.aborted) {
      onUpdate(resolved, true);
    }
    return resolved;
  }

  public analyzePosition(
    fen: string,
    onUpdate: (result: EngineAnalysisResult, final: boolean) => void,
    options?: {
      depth?: number;
      multiPv?: number;
      movetimeMs?: number;
      engineMode?: EngineModePreference;
    },
  ): () => void {
    const depth = options?.depth ?? 20;
    const multiPv = options?.multiPv ?? 3;
    const movetimeMs = options?.movetimeMs ?? 2800;
    const engineMode = options?.engineMode ?? 'auto';

    const term = terminalResult(
      fen,
      this.capabilities.engineName || this.driver.engineName,
      this.capabilities.nativeAvailable && engineMode !== 'wasm' ? 'native' : 'wasm',
    );
    if (term) {
      onUpdate(term, true);
      return () => {};
    }

    const cacheKey = `${fen.trim()}|d${depth}|m${multiPv}|${engineMode}`;
    const cached = this.getCached(cacheKey);
    if (cached) {
      onUpdate(cached, true);
      return () => {};
    }

    let cancelled = false;
    let fallbackCancel: (() => void) | null = null;
    const abortCtrl = new AbortController();

    const runWasmOrFallback = () => {
      if (cancelled) return;
      void this.driver
        .runSearch(fen, {
          depth: Math.min(18, depth),
          multiPv,
          movetimeMs,
          uciOptions: ['setoption name UCI_LimitStrength value false'],
          onUpdate: (partial) => {
            if (!cancelled) onUpdate(partial, false);
          },
        })
        .then((finalRes) => {
          if (!cancelled) {
            this.setCached(cacheKey, finalRes);
            onUpdate(finalRes, true);
          }
        })
        .catch((err) => {
          if (cancelled || (err instanceof Error && err.message === 'cancelled')) return;
          fallbackCancel = engineClient.analyzePosition(
            fen,
            (res, final) => {
              if (!cancelled) {
                onUpdate({ ...res, engineName: 'Donan Engine', source: 'fallback' }, final);
              }
            },
            4,
            650,
          );
        });
    };

    void (async () => {
      if (engineMode !== 'wasm') {
        const caps = await this.checkNativeEngine();
        if (cancelled) return;
        if (caps.nativeAvailable && caps.baseUrl) {
          try {
            const finalRes = await this.runNativeAnalyzeStream(
              caps.baseUrl,
              fen,
              depth,
              multiPv,
              movetimeMs,
              abortCtrl.signal,
              (partial, final) => {
                if (!cancelled) onUpdate(partial, final);
              },
            );
            if (!cancelled) {
              this.setCached(cacheKey, finalRes);
            }
            return;
          } catch {
            if (cancelled) return;
            // Native endpoint failed or timed out — fall back transparently to WASM
          }
        }
      }
      runWasmOrFallback();
    })();

    return () => {
      cancelled = true;
      abortCtrl.abort();
      this.driver.stopNow();
      fallbackCancel?.();
    };
  }

  public async requestHint(
    fen: string,
    options?: { depth?: number; movetimeMs?: number },
  ): Promise<SearchOutput> {
    try {
      const res = await this.driver.runSearch(fen, {
        depth: options?.depth ?? 15,
        multiPv: 1,
        movetimeMs: options?.movetimeMs ?? 550,
        uciOptions: ['setoption name UCI_LimitStrength value false'],
      });
      if (res.bestMove) {
        return {
          cp: res.cp,
          mate: res.mate,
          bestMove: res.bestMove,
          pv: res.pv,
          pvSan: res.pvSan,
          depth: res.depth,
          nodes: res.nodes,
        };
      }
    } catch {
      // Fallback below
    }
    return engineClient.requestBestMove(fen, { depth: 3, maxTimeMs: 400 });
  }

  public cancelReview(): void {
    this.reviewCancelled = true;
    if (this.reviewAbortCtrl) {
      this.reviewAbortCtrl.abort();
      this.reviewAbortCtrl = null;
    }
    this.driver.stopNow();
  }

  public async reviewGame(
    startFen: string,
    moves: MoveRecord[],
    onProgress: (done: number, total: number) => void,
    options?: { depth?: number; engineMode?: EngineModePreference },
  ): Promise<{
    summary: GameReviewSummary;
    classifications: MoveClassification[];
    evals: Array<{ cp: number; mate?: number; wdl?: EngineWdl }>;
    moveMeta: ReviewMoveMeta[];
  }> {
    this.reviewCancelled = false;
    this.reviewAbortCtrl?.abort();
    this.reviewAbortCtrl = null;

    const total = moves.length;
    const fens = [startFen, ...moves.map((m) => m.fen)];
    const engineMode = options?.engineMode ?? 'auto';
    let usedEngineName = this.driver.engineName;
    let usedDepth = options?.depth ?? 16;

    let rawEvals: RawReviewPlyEval[] | null = null;

    // 1. Prefer Official Native Stockfish 19 SSE Game Review when online/desktop server is ready
    if (engineMode !== 'wasm') {
      const caps = await this.checkNativeEngine();
      if (this.reviewCancelled) throw new Error('cancelled');
      if (caps.nativeAvailable && caps.baseUrl) {
        const ctrl = new AbortController();
        this.reviewAbortCtrl = ctrl;
        try {
          const res = await fetch(`${caps.baseUrl}/api/engine/review`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fens,
              depth: usedDepth,
              movetimeMs: usedDepth >= 18 ? 320 : usedDepth <= 14 ? 180 : 250,
            }),
            signal: ctrl.signal,
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const collected: Array<RawReviewPlyEval | undefined> = new Array(fens.length);
          await consumeSseStream<{
            type: 'progress' | 'done' | 'error';
            index?: number;
            total?: number;
            eval?: RawReviewPlyEval;
            engineName?: string;
            depth?: number;
            code?: string;
          }>(res, (ev) => {
            if (this.reviewCancelled) return;
            if (ev.type === 'error') throw new Error(ev.code || 'review_error');
            if (ev.type === 'progress' && typeof ev.index === 'number' && ev.eval) {
              collected[ev.index] = ev.eval;
              if (ev.index > 0) {
                onProgress(ev.index, total);
              }
            } else if (ev.type === 'done') {
              if (ev.engineName) usedEngineName = ev.engineName;
              if (ev.depth) usedDepth = ev.depth;
            }
          });

          if (!this.reviewCancelled && collected.every(Boolean)) {
            rawEvals = collected as RawReviewPlyEval[];
          }
        } catch (err) {
          if (this.reviewCancelled || (err instanceof Error && err.name === 'AbortError')) {
            throw new Error('cancelled');
          }
          rawEvals = null;
        } finally {
          if (this.reviewAbortCtrl === ctrl) {
            this.reviewAbortCtrl = null;
          }
        }
      }
    }

    // 2. Fallback to WASM Stockfish MultiPV=2 (still uses upgraded classification + Est. Elo + ACPL)
    if (!rawEvals) {
      const sfReady = await this.driver.initWorker();
      if (!sfReady) {
        const legacy = await engineClient.reviewGame(startFen, moves, onProgress);
        return {
          ...legacy,
          moveMeta: moves.map(() => ({ cpLoss: 0 })),
        };
      }

      usedEngineName = this.driver.engineName;
      const wasmDepth = Math.min(15, options?.depth ?? 13);
      usedDepth = wasmDepth;
      rawEvals = [];

      for (let i = 0; i < fens.length; i++) {
        if (this.reviewCancelled) throw new Error('cancelled');
        const posRes = await this.driver.runSearch(fens[i], {
          depth: wasmDepth,
          multiPv: 2,
          movetimeMs: 180,
          uciOptions: ['setoption name UCI_LimitStrength value false'],
        });
        const top = posRes.lines?.[0];
        const second = posRes.lines?.[1];
        rawEvals.push({
          cp: posRes.cp,
          mate: posRes.mate,
          wdl: posRes.wdl,
          bestMove: posRes.bestMove,
          bestMoveSan: top?.pvSan?.[0] || posRes.pvSan?.[0] || '',
          pvSan: top?.pvSan || posRes.pvSan || [],
          secondBestCp: second?.cp,
          depth: posRes.depth,
        });
        if (i > 0 && (i % 2 === 1 || i === total)) {
          onProgress(i, total);
        }
      }
    }

    const makeEmptyCounts = (): Record<MoveClassification, number> => ({
      brilliant: 0,
      great: 0,
      best: 0,
      good: 0,
      book: 0,
      inaccuracy: 0,
      mistake: 0,
      blunder: 0,
    });

    const classifications: MoveClassification[] = [];
    const moveMeta: ReviewMoveMeta[] = [];
    const counts = { w: makeEmptyCounts(), b: makeEmptyCounts() };
    let wAccSum = 0;
    let wCount = 0;
    let wCpLossSum = 0;
    let bAccSum = 0;
    let bCount = 0;
    let bCpLossSum = 0;

    const sansSoFar: string[] = [];
    let stillInBook = true;

    for (let i = 0; i < total; i++) {
      const mv = moves[i];
      const fenBefore = i === 0 ? startFen : moves[i - 1].fen;
      sansSoFar.push(mv.san);
      const inBook = stillInBook && isBookLine(sansSoFar);
      if (!inBook) stillInBook = false;

      const beforeEval = rawEvals[i];
      const afterEval = rawEvals[i + 1];
      const prevCp = beforeEval.cp;
      const nextCp = afterEval.cp;
      const playedUci = mv.from + mv.to + (mv.promotion || '');
      const isBest = playedUci === beforeEval.bestMove;
      const isSacrifice = !inBook && detectSacrifice(fenBefore, mv);

      const { classification, accuracy, cpLoss } = classifyMove(
        prevCp,
        nextCp,
        isBest,
        inBook,
        mv.color,
        isSacrifice,
        beforeEval.secondBestCp,
      );
      classifications.push(classification);
      counts[mv.color][classification]++;

      const bestMoveSan =
        beforeEval.bestMoveSan ||
        (beforeEval.bestMove ? uciPvToSan(fenBefore, [beforeEval.bestMove])[0] || '' : '');

      moveMeta.push({
        bestMoveUci: beforeEval.bestMove || undefined,
        bestMoveSan: bestMoveSan || undefined,
        bestPvSan: beforeEval.pvSan?.length ? beforeEval.pvSan : undefined,
        cpLoss,
        wdl: afterEval.wdl,
      });

      if (mv.color === 'w') {
        wAccSum += accuracy;
        wCpLossSum += Math.min(600, cpLoss);
        wCount++;
      } else {
        bAccSum += accuracy;
        bCpLossSum += Math.min(600, cpLoss);
        bCount++;
      }
    }

    const whiteAccuracy = wCount > 0 ? Math.round((wAccSum / wCount) * 10) / 10 : 100;
    const blackAccuracy = bCount > 0 ? Math.round((bAccSum / bCount) * 10) / 10 : 100;
    const whiteAcpl = wCount > 0 ? Math.round(wCpLossSum / wCount) : 0;
    const blackAcpl = bCount > 0 ? Math.round(bCpLossSum / bCount) : 0;

    const evals = rawEvals.map((e) => ({ cp: e.cp, mate: e.mate, wdl: e.wdl }));

    const summary: GameReviewSummary = {
      whiteAccuracy,
      blackAccuracy,
      whiteAcpl,
      blackAcpl,
      whiteEstElo: estimateGameElo(whiteAccuracy, whiteAcpl),
      blackEstElo: estimateGameElo(blackAccuracy, blackAcpl),
      engineName: usedEngineName,
      reviewDepth: usedDepth,
      evals: evals.map((e, idx) => ({ ply: idx, cp: e.cp, mate: e.mate, wdl: e.wdl })),
      counts,
    };

    return {
      summary,
      classifications,
      evals: evals.slice(1),
      moveMeta,
    };
  }
}

/**
 * Dedicated Stockfish 19 NNUE Bot worker so Elo-calibrated bots (900..3200)
 * run completely independently from Analysis/Hint searches.
 */
class StockfishBotClient {
  private driver = new UciWorkerDriver();

  public cancelBotMove(): void {
    this.driver.stopNow();
  }

  public async requestEloBotMove(
    fen: string,
    targetElo: number,
    opts?: { maxTimeMs?: number; aggressiveness?: number },
  ): Promise<string> {
    const ready = await this.driver.initWorker();
    if (!ready) return '';

    const sideTurn = fen.split(' ')[1] === 'b' ? 'b' : 'w';
    const maxTimeMs = opts?.maxTimeMs ?? 500;

    // 1. Maximum / Grandmaster full NNUE strength (>= 3000)
    if (targetElo >= 3000) {
      const res = await this.driver.runSearch(fen, {
        depth: 16,
        multiPv: 1,
        movetimeMs: Math.max(700, maxTimeMs),
        uciOptions: ['setoption name UCI_LimitStrength value false', 'setoption name Skill Level value 20'],
      });
      return res.bestMove;
    }

    // 2. Official Stockfish UCI_LimitStrength + UCI_Elo (1320..2999)
    if (targetElo >= 1320) {
      const clampedElo = Math.min(3190, Math.max(1320, Math.round(targetElo)));
      const res = await this.driver.runSearch(fen, {
        depth: 14,
        multiPv: 1,
        movetimeMs: Math.max(380, Math.min(750, maxTimeMs)),
        uciOptions: [
          'setoption name UCI_LimitStrength value true',
          `setoption name UCI_Elo value ${clampedElo}`,
        ],
      });
      return res.bestMove;
    }

    // 3. Sub-1320 Intermediate band (900..1319): sample calibrated MultiPV inaccuracies around 1320 base
    const res = await this.driver.runSearch(fen, {
      depth: 7,
      multiPv: 4,
      movetimeMs: 320,
      uciOptions: ['setoption name UCI_LimitStrength value true', 'setoption name UCI_Elo value 1320'],
    });
    const lines = res.lines || [];
    if (lines.length === 0) return res.bestMove;

    const sign = sideTurn === 'w' ? 1 : -1;
    const scored = lines
      .filter((l) => l.pv[0])
      .map((l) => ({
        uci: l.pv[0],
        cpSide: l.cp * sign,
      }));
    if (scored.length === 0) return res.bestMove;

    const bestCp = scored[0].cpSide;
    const tolerance = targetElo < 1080 ? 135 : 80;
    const pool = scored.filter((s) => bestCp - s.cpSide <= tolerance);
    const chosenPool = pool.length > 0 ? pool : [scored[0]];

    // Weighted pick favoring top candidate while injecting natural human-like club variance
    const weights = chosenPool.map((_, i) =>
      i === 0 ? 0.55 : i === 1 ? 0.28 : i === 2 ? 0.12 : 0.05,
    );
    const totalW = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalW;
    for (let i = 0; i < chosenPool.length; i++) {
      r -= weights[i];
      if (r <= 0) return chosenPool[i].uci;
    }
    return chosenPool[0].uci;
  }
}

export const stockfishClient = new StockfishAnalysisClient();
export const stockfishBotClient = new StockfishBotClient();
