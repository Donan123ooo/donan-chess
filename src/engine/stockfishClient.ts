import { Chess, type Square } from 'chess.js';
import { isBookLine } from '../data/openings';
import type {
  EngineAnalysisResult,
  EngineLine,
  GameReviewSummary,
  MoveClassification,
  MoveRecord,
} from '../types/chess';
import { engineClient } from './client';
import { classifyMove, type SearchOutput } from './search';

const MATE_CP = 30000;

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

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

function terminalResult(fen: string, engineName: string): EngineAnalysisResult | null {
  try {
    const ch = new Chess(fen);
    if (ch.moves().length > 0) return null;
    const inCheck = ch.inCheck();
    const turn = ch.turn();
    const mate = inCheck ? (turn === 'w' ? -1 : 1) : undefined;
    const cp = inCheck ? (turn === 'w' ? -MATE_CP : MATE_CP) : 0;
    return {
      cp,
      mate,
      bestMove: '',
      pv: [],
      pvSan: [],
      depth: 0,
      nodes: 0,
      engineName,
      lines: [],
    };
  } catch {
    return null;
  }
}

interface ParsedUciInfo {
  depth: number;
  multipv: number;
  cp: number;
  mate?: number;
  nodes: number;
  pv: string[];
}

function parseUciInfoLine(line: string, turnSign: number): ParsedUciInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;
  const tokens = line.split(/\s+/);
  let depth = 0;
  let multipv = 1;
  let cp = 0;
  let mate: number | undefined;
  let nodes = 0;
  let hasScore = false;
  const pv: string[] = [];

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === 'depth' && i + 1 < tokens.length) {
      depth = parseInt(tokens[++i], 10) || 0;
    } else if (tok === 'multipv' && i + 1 < tokens.length) {
      multipv = parseInt(tokens[++i], 10) || 1;
    } else if (tok === 'nodes' && i + 1 < tokens.length) {
      nodes = parseInt(tokens[++i], 10) || 0;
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
  return { depth, multipv, cp, mate, nodes, pv };
}

interface ActiveJob {
  id: number;
  fen: string;
  turnSign: number;
  multiPv: number;
  lines: Map<number, EngineLine>;
  bestNodes: number;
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
              bestMove: bm || primary?.pv[0] || '',
              pv: primary?.pv ?? (bm ? [bm] : []),
              pvSan: primary?.pvSan ?? (bm ? uciPvToSan(job.fen, [bm]) : []),
              depth: primary?.depth ?? 1,
              nodes: job.bestNodes,
              engineName: this.engineName,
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
            const pvSan = uciPvToSan(job.fen, info.pv.slice(0, 8));
            job.lines.set(info.multipv, {
              multipv: info.multipv,
              cp: info.cp,
              mate: info.mate,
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
                bestMove: primary.pv[0] || job.bestMoveSeen,
                pv: primary.pv,
                pvSan: primary.pvSan,
                depth: primary.depth,
                nodes: job.bestNodes,
                engineName: this.engineName,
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
            { url: '/engine/stockfish-19-lite-single.js', label: 'Stockfish 19 NNUE', timeoutMs: 4500 },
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

  public bumpJob(): number {
    return ++this.latestJobId;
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
    const term = terminalResult(fen, this.engineName);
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
          this.activeJob = null;
          if (primary) {
            resolve({
              cp: primary.cp,
              mate: primary.mate,
              bestMove: primary.pv[0] || '',
              pv: primary.pv,
              pvSan: primary.pvSan,
              depth: primary.depth,
              nodes: primary.depth,
              engineName: this.engineName,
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

class StockfishAnalysisClient {
  private driver = new UciWorkerDriver();
  private reviewCancelled = false;

  public analyzePosition(
    fen: string,
    onUpdate: (result: EngineAnalysisResult, final: boolean) => void,
    options?: { depth?: number; multiPv?: number; movetimeMs?: number },
  ): () => void {
    const term = terminalResult(fen, this.driver.engineName);
    if (term) {
      onUpdate(term, true);
      return () => {};
    }

    let cancelled = false;
    let fallbackCancel: (() => void) | null = null;

    void this.driver
      .runSearch(fen, {
        depth: options?.depth ?? 18,
        multiPv: options?.multiPv ?? 3,
        movetimeMs: options?.movetimeMs ?? 2800,
        uciOptions: ['setoption name UCI_LimitStrength value false'],
        onUpdate: (partial) => {
          if (!cancelled) onUpdate(partial, false);
        },
      })
      .then((finalRes) => {
        if (!cancelled) onUpdate(finalRes, true);
      })
      .catch((err) => {
        if (cancelled || (err instanceof Error && err.message === 'cancelled')) return;
        fallbackCancel = engineClient.analyzePosition(
          fen,
          (res, final) => {
            if (!cancelled) onUpdate({ ...res, engineName: 'Donan Engine' }, final);
          },
          4,
          650,
        );
      });

    return () => {
      cancelled = true;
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
    this.driver.stopNow();
  }

  public async reviewGame(
    startFen: string,
    moves: MoveRecord[],
    onProgress: (done: number, total: number) => void,
  ): Promise<{
    summary: GameReviewSummary;
    classifications: MoveClassification[];
    evals: Array<{ cp: number; mate?: number }>;
  }> {
    this.reviewCancelled = false;
    const total = moves.length;

    const sfReady = await this.driver.initWorker();
    if (!sfReady) {
      return engineClient.reviewGame(startFen, moves, onProgress);
    }

    const evals: Array<{ cp: number; mate?: number }> = [];
    const bestMoves: string[] = [];

    const startRes = await this.driver.runSearch(startFen, {
      depth: 13,
      multiPv: 1,
      movetimeMs: 160,
      uciOptions: ['setoption name UCI_LimitStrength value false'],
    });
    evals.push({ cp: startRes.cp, mate: startRes.mate });
    bestMoves.push(startRes.bestMove);

    for (let i = 0; i < total; i++) {
      if (this.reviewCancelled) throw new Error('cancelled');
      const mv = moves[i];
      const posRes = await this.driver.runSearch(mv.fen, {
        depth: 13,
        multiPv: 1,
        movetimeMs: 160,
        uciOptions: ['setoption name UCI_LimitStrength value false'],
      });
      evals.push({ cp: posRes.cp, mate: posRes.mate });
      bestMoves.push(posRes.bestMove);

      if (i % 2 === 0 || i === total - 1) {
        onProgress(i + 1, total);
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
    const counts = { w: makeEmptyCounts(), b: makeEmptyCounts() };
    let wAccSum = 0;
    let wCount = 0;
    let bAccSum = 0;
    let bCount = 0;

    const sansSoFar: string[] = [];
    let stillInBook = true;

    for (let i = 0; i < total; i++) {
      const mv = moves[i];
      const fenBefore = i === 0 ? startFen : moves[i - 1].fen;
      sansSoFar.push(mv.san);
      const inBook = stillInBook && isBookLine(sansSoFar);
      if (!inBook) stillInBook = false;

      const prevCp = evals[i].cp;
      const nextCp = evals[i + 1].cp;
      const playedUci = mv.from + mv.to + (mv.promotion || '');
      const isBest = playedUci === bestMoves[i];
      const isSacrifice = !inBook && detectSacrifice(fenBefore, mv);

      const { classification, accuracy } = classifyMove(
        prevCp,
        nextCp,
        isBest,
        inBook,
        mv.color,
        isSacrifice,
      );
      classifications.push(classification);
      counts[mv.color][classification]++;

      if (mv.color === 'w') {
        wAccSum += accuracy;
        wCount++;
      } else {
        bAccSum += accuracy;
        bCount++;
      }
    }

    const summary: GameReviewSummary = {
      whiteAccuracy: wCount > 0 ? Math.round((wAccSum / wCount) * 10) / 10 : 100,
      blackAccuracy: bCount > 0 ? Math.round((bAccSum / bCount) * 10) / 10 : 100,
      evals: evals.map((e, idx) => ({ ply: idx, cp: e.cp, mate: e.mate })),
      counts,
    };

    return {
      summary,
      classifications,
      evals: evals.slice(1),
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
