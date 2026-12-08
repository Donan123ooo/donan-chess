import { Chess } from 'chess.js';
import type { PieceColor, PieceType } from '../types/chess';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const START_COUNTS: Record<PieceType, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

export interface CapturedMaterialInfo {
  capturedByWhite: PieceType[]; // black pieces captured by white
  capturedByBlack: PieceType[]; // white pieces captured by black
  whiteAdvantage: number; // positive if white is up material
  blackAdvantage: number; // positive if black is up material
}

const ORDER: PieceType[] = ['q', 'r', 'b', 'n', 'p'];

export function computeCapturedAndMaterial(fen: string): CapturedMaterialInfo {
  const chess = new Chess(fen);
  const board = chess.board();
  const current: Record<PieceColor, Record<PieceType, number>> = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
  };

  let whiteMat = 0;
  let blackMat = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      current[sq.color][sq.type]++;
      if (sq.color === 'w') whiteMat += PIECE_VALUES[sq.type];
      else blackMat += PIECE_VALUES[sq.type];
    }
  }

  const capturedByWhite: PieceType[] = [];
  const capturedByBlack: PieceType[] = [];

  for (const pt of ORDER) {
    const missingBlack = Math.max(0, START_COUNTS[pt] - current.b[pt]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(pt);

    const missingWhite = Math.max(0, START_COUNTS[pt] - current.w[pt]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(pt);
  }

  const diff = whiteMat - blackMat;
  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: diff > 0 ? diff : 0,
    blackAdvantage: diff < 0 ? -diff : 0,
  };
}

export function formatClock(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  if (clamped < 20_000) {
    const tenths = Math.floor((clamped % 1000) / 100);
    const sec = totalSec.toString().padStart(2, '0');
    return `0:${sec}.${tenths}`;
  }
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export function computeEloDelta(playerRating: number, opponentRating: number, score: number): number {
  const k = 32;
  const expected = 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
  return Math.round(k * (score - expected));
}

export function parseUci(uci: string): { from: string; to: string; promotion?: PieceType } {
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promoChar = uci.length >= 5 ? uci[4].toLowerCase() : undefined;
  const promotion =
    promoChar === 'q' || promoChar === 'r' || promoChar === 'b' || promoChar === 'n'
      ? promoChar
      : undefined;
  return { from, to, promotion };
}

export function squareToCoords(sq: string, flipped: boolean): { col: number; row: number } {
  const file = sq.charCodeAt(0) - 97; // 0..7
  const rank = 8 - parseInt(sq[1], 10); // 0..7 (top=8)
  if (!flipped) return { col: file, row: rank };
  return { col: 7 - file, row: 7 - rank };
}

export function coordsToSquare(col: number, row: number, flipped: boolean): string {
  const file = flipped ? 7 - col : col;
  const rank = flipped ? row + 1 : 8 - row;
  return String.fromCharCode(97 + file) + String(rank);
}

export function formatEvalDisplay(cp: number, mate?: number): string {
  if (mate !== undefined) {
    return mate > 0 ? `M${mate}` : `-M${Math.abs(mate)}`;
  }
  const pawns = cp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return (pawns > 0 ? '+' : '') + pawns.toFixed(1);
}

/**
 * Converts centipawn score (from White's perspective) to White's bar percentage [5..95].
 */
export function evalToWhitePercent(cp: number, mate?: number): number {
  if (mate !== undefined) {
    return mate > 0 ? 97 : 3;
  }
  const clamped = Math.max(-1000, Math.min(1000, cp));
  const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1);
  return Math.max(4, Math.min(96, winProb));
}
