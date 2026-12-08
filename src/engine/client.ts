import type { GameReviewSummary, MoveClassification, MoveRecord } from '../types/chess';
import type { BotSearchConfig, SearchOutput } from './search';
import type { WorkerRequest, WorkerResponse } from './worker';

interface PendingHandlers {
  onBestMove?: (result: SearchOutput) => void;
  onAnalyze?: (result: SearchOutput, final: boolean) => void;
  onReviewProgress?: (done: number, total: number) => void;
  onReviewComplete?: (data: {
    summary: GameReviewSummary;
    classifications: MoveClassification[];
    evals: Array<{ cp: number; mate?: number }>;
  }) => void;
  onError?: (err: Error) => void;
}

class EngineClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingHandlers>();

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const msg = event.data;
        const handlers = this.pending.get(msg.id);
        if (!handlers) return;

        if (msg.type === 'bestmoveResult') {
          this.pending.delete(msg.id);
          handlers.onBestMove?.(msg.result);
        } else if (msg.type === 'analyzeUpdate') {
          handlers.onAnalyze?.(msg.result, msg.final);
          if (msg.final) this.pending.delete(msg.id);
        } else if (msg.type === 'reviewProgress') {
          handlers.onReviewProgress?.(msg.done, msg.total);
        } else if (msg.type === 'reviewResult') {
          this.pending.delete(msg.id);
          handlers.onReviewComplete?.({
            summary: msg.summary,
            classifications: msg.classifications,
            evals: msg.evals,
          });
        } else if (msg.type === 'error') {
          this.pending.delete(msg.id);
          handlers.onError?.(new Error(msg.message));
        }
      };
      this.worker.onerror = (ev) => {
        const err = new Error(ev.message || 'Worker error');
        for (const h of this.pending.values()) {
          h.onError?.(err);
        }
        this.pending.clear();
        this.worker?.terminate();
        this.worker = null;
      };
      this.worker.onmessageerror = () => {
        const err = new Error('Worker message error');
        for (const h of this.pending.values()) {
          h.onError?.(err);
        }
        this.pending.clear();
        this.worker?.terminate();
        this.worker = null;
      };
    }
    return this.worker;
  }

  public cancelAll(): void {
    if (!this.worker) return;
    const cancelErr = new Error('cancelled');
    for (const [id, h] of this.pending.entries()) {
      this.worker.postMessage({ id, type: 'cancel' } satisfies WorkerRequest);
      h.onError?.(cancelErr);
    }
    this.pending.clear();
  }

  public requestBestMove(
    fen: string,
    options?: { botConfig?: BotSearchConfig; depth?: number; maxTimeMs?: number },
  ): Promise<SearchOutput> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    const timeoutMs = Math.max(2500, (options?.maxTimeMs ?? 550) + 1800);
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        this.pending.delete(id);
        // Recycle worker if it got stuck so later hints/moves always succeed
        this.worker?.terminate();
        this.worker = null;
        reject(new Error('timeout'));
      }, timeoutMs);

      this.pending.set(id, {
        onBestMove: (res) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve(res);
        },
        onError: (err) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          reject(err);
        },
      });
      worker.postMessage({
        id,
        type: 'bestmove',
        fen,
        botConfig: options?.botConfig,
        depth: options?.depth,
        maxTimeMs: options?.maxTimeMs,
      } satisfies WorkerRequest);
    });
  }

  public analyzePosition(
    fen: string,
    onUpdate: (result: SearchOutput, final: boolean) => void,
    depth = 4,
    maxTimeMs = 650,
  ): () => void {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    this.pending.set(id, {
      onAnalyze: onUpdate,
      onError: () => {},
    });
    worker.postMessage({
      id,
      type: 'analyze',
      fen,
      depth,
      maxTimeMs,
    } satisfies WorkerRequest);

    return () => {
      this.pending.delete(id);
      worker.postMessage({ id, type: 'cancel' } satisfies WorkerRequest);
    };
  }

  public reviewGame(
    startFen: string,
    moves: MoveRecord[],
    onProgress: (done: number, total: number) => void,
  ): Promise<{
    summary: GameReviewSummary;
    classifications: MoveClassification[];
    evals: Array<{ cp: number; mate?: number }>;
  }> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, {
        onReviewProgress: onProgress,
        onReviewComplete: resolve,
        onError: reject,
      });
      worker.postMessage({
        id,
        type: 'reviewGame',
        startFen,
        moves,
      } satisfies WorkerRequest);
    });
  }
}

export const engineClient = new EngineClient();
