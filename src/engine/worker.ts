import { isBookLine } from '../data/openings';
import type { GameReviewSummary, MoveClassification, MoveRecord } from '../types/chess';
import {
  chooseBotMove,
  classifyMove,
  evaluatePosition,
  type BotSearchConfig,
  type SearchOutput,
} from './search';

export type WorkerRequest =
  | {
      id: number;
      type: 'bestmove';
      fen: string;
      botConfig?: BotSearchConfig;
      depth?: number;
      maxTimeMs?: number;
    }
  | {
      id: number;
      type: 'analyze';
      fen: string;
      depth?: number;
      maxTimeMs?: number;
    }
  | {
      id: number;
      type: 'reviewGame';
      startFen: string;
      moves: MoveRecord[];
    }
  | {
      id: number;
      type: 'cancel';
    };

export type WorkerResponse =
  | { id: number; type: 'bestmoveResult'; result: SearchOutput }
  | { id: number; type: 'analyzeUpdate'; result: SearchOutput; final: boolean }
  | { id: number; type: 'reviewProgress'; done: number; total: number }
  | {
      id: number;
      type: 'reviewResult';
      summary: GameReviewSummary;
      classifications: MoveClassification[];
      evals: Array<{ cp: number; mate?: number }>;
    }
  | { id: number; type: 'error'; message: string };

let cancelledId = -1;

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (req.type === 'cancel') {
    cancelledId = req.id;
    return;
  }

  try {
    if (req.type === 'bestmove') {
      const result = req.botConfig
        ? chooseBotMove(req.fen, req.botConfig)
        : evaluatePosition(req.fen, req.depth ?? 4, req.maxTimeMs ?? 550);
      self.postMessage({ id: req.id, type: 'bestmoveResult', result } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'analyze') {
      const result = evaluatePosition(
        req.fen,
        req.depth ?? 4,
        req.maxTimeMs ?? 700,
        (partial) => {
          if (cancelledId === req.id) return;
          self.postMessage({
            id: req.id,
            type: 'analyzeUpdate',
            result: partial,
            final: false,
          } satisfies WorkerResponse);
        },
      );
      if (cancelledId !== req.id) {
        self.postMessage({
          id: req.id,
          type: 'analyzeUpdate',
          result,
          final: true,
        } satisfies WorkerResponse);
      }
      return;
    }

    if (req.type === 'reviewGame') {
      const total = req.moves.length;
      const evals: Array<{ ply: number; cp: number; mate?: number }> = [];
      const bestMoves: string[] = [];

      // Evaluate starting position
      const startEval = evaluatePosition(req.startFen, 3, 120);
      evals.push({ ply: 0, cp: startEval.cp, mate: startEval.mate });
      bestMoves.push(startEval.bestMove);

      for (let i = 0; i < total; i++) {
        if (cancelledId === req.id) return;
        const mv = req.moves[i];
        const res = evaluatePosition(mv.fen, 3, 140);
        evals.push({ ply: mv.ply, cp: res.cp, mate: res.mate });
        bestMoves.push(res.bestMove);

        if (i % 2 === 0 || i === total - 1) {
          self.postMessage({
            id: req.id,
            type: 'reviewProgress',
            done: i + 1,
            total,
          } satisfies WorkerResponse);
        }
      }

      const emptyCounts = (): Record<MoveClassification, number> => ({
        brilliant: 0,
        great: 0,
        best: 0,
        good: 0,
        book: 0,
        inaccuracy: 0,
        mistake: 0,
        blunder: 0,
      });

      const counts = { w: emptyCounts(), b: emptyCounts() };
      const classifications: MoveClassification[] = [];
      const sanPrefix: string[] = [];
      let wAccSum = 0;
      let wAccCount = 0;
      let bAccSum = 0;
      let bAccCount = 0;

      for (let i = 0; i < total; i++) {
        const mv = req.moves[i];
        sanPrefix.push(mv.san);
        const prevEval = evals[i];
        const nextEval = evals[i + 1];
        const playedUci = mv.from + mv.to + (mv.promotion || '');
        const isBest = playedUci === bestMoves[i];
        const inBook = isBookLine(sanPrefix);
        const isSac = !mv.captured && (mv.piece === 'q' || mv.piece === 'r' || mv.piece === 'b' || mv.piece === 'n') && mv.san.includes('+');

        const prevCp = prevEval.mate !== undefined ? (prevEval.mate > 0 ? 1500 : -1500) : prevEval.cp;
        const nextCp = nextEval.mate !== undefined ? (nextEval.mate > 0 ? 1500 : -1500) : nextEval.cp;

        const { classification, accuracy } = classifyMove(
          prevCp,
          nextCp,
          isBest,
          inBook,
          mv.color,
          isSac,
        );

        classifications.push(classification);
        counts[mv.color][classification]++;
        if (mv.color === 'w') {
          wAccSum += accuracy;
          wAccCount++;
        } else {
          bAccSum += accuracy;
          bAccCount++;
        }
      }

      const summary: GameReviewSummary = {
        whiteAccuracy: wAccCount > 0 ? Math.round((wAccSum / wAccCount) * 10) / 10 : 100,
        blackAccuracy: bAccCount > 0 ? Math.round((bAccSum / bAccCount) * 10) / 10 : 100,
        evals,
        counts,
      };

      self.postMessage({
        id: req.id,
        type: 'reviewResult',
        summary,
        classifications,
        evals: evals.slice(1).map((e) => ({ cp: e.cp, mate: e.mate })),
      } satisfies WorkerResponse);
    }
  } catch (err) {
    self.postMessage({
      id: req.id,
      type: 'error',
      message: err instanceof Error ? err.message : 'Engine error',
    } satisfies WorkerResponse);
  }
};
