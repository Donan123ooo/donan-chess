import { Chess } from 'chess.js';
import type { MoveClassification, PieceColor } from '../types/chess';

// Piece encoding: 0 = empty, 1..6 = White P,N,B,R,Q,K, -1..-6 = Black P,N,B,R,Q,K
const EMPTY = 0;
const WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6;
const BP = -1, BN = -2, BB = -3, BR = -4, BQ = -5, BK = -6;

const MATE_SCORE = 30000;
const INF = 32000;

// PeSTO Midgame and Endgame values + Piece-Square Tables (from White's perspective, index 0 = a8, 63 = h1)
const MG_VAL = [0, 82, 337, 365, 477, 1025, 0];
const EG_VAL = [0, 94, 281, 297, 512, 936, 0];
const PHASE_WEIGHT = [0, 0, 1, 1, 2, 4, 0];

const MG_PAWN_PST = [
    0,   0,   0,   0,   0,   0,   0,   0,
   98, 134,  61,  95,  68, 126,  34, -11,
   -6,   7,  26,  31,  65,  56,  25, -20,
  -14,  13,   6,  21,  23,  12,  17, -23,
  -27,  -2,  -5,  12,  17,   6,  10, -25,
  -26,  -4,  -4, -10,   3,   3,  33, -12,
  -35,  -1, -20, -23, -15,  24,  38, -22,
    0,   0,   0,   0,   0,   0,   0,   0,
];

const EG_PAWN_PST = [
    0,   0,   0,   0,   0,   0,   0,   0,
  178, 173, 158, 134, 147, 132, 165, 187,
   94, 100,  85,  67,  56,  53,  82,  84,
   32,  24,  13,   5,  -2,   4,  17,  17,
   13,   9,  -3,  -7,  -7,  -8,   3,  -1,
    4,   7,  -6,   1,   0,  -5,  -1,  -8,
   13,   8,   8,  10,  13,   0,   2,  -7,
    0,   0,   0,   0,   0,   0,   0,   0,
];

const MG_KNIGHT_PST = [
  -167, -89, -34, -49,  61, -97, -15, -107,
   -73, -41,  72,  36,  23,  62,   7,  -17,
   -47,  60,  37,  65,  84, 129,  73,   44,
    -9,  17,  19,  53,  37,  69,  18,   22,
   -13,   4,  16,  13,  28,  19,  21,   -8,
   -23,  -9,  12,  10,  19,  17,  25,  -16,
   -29, -53, -12,  -3,  -1,  18, -14,  -19,
  -105, -21, -58, -33, -17, -28, -19,  -23,
];

const EG_KNIGHT_PST = [
  -58, -38, -13, -28, -31, -27, -63, -99,
  -25,  -8, -25,  -2,  -9, -25, -24, -52,
  -24, -20,  10,   9,  -1,  -9, -19, -41,
  -17,   3,  22,  22,  22,  11,   8, -18,
  -18,  -6,  16,  25,  16,  17,   4, -18,
  -23,  -3,  -1,  15,  10,  -3, -20, -22,
  -42, -20, -10,  -5,  -2, -20, -23, -44,
  -29, -51, -23, -15, -22, -18, -50, -64,
];

const MG_BISHOP_PST = [
  -29,   4, -82, -37, -25, -42,   7,  -8,
  -26,  16, -18, -13,  30,  59,  18, -47,
  -16,  37,  43,  40,  35,  50,  37,  -2,
   -4,   5,  19,  50,  37,  37,   7,  -2,
   -6,  13,  13,  26,  34,  12,  10,   4,
    0,  15,  15,  15,  14,  27,  18,  10,
    4,  15,  16,   0,   7,  21,  33,   1,
  -33,  -3, -14, -21, -13, -12, -39, -21,
];

const EG_BISHOP_PST = [
  -14, -21, -11,  -8, -7,  -9, -17, -24,
   -8,  -4,   7, -12, -3, -13,  -4, -14,
    2,  -8,   0,  -1, -2,   6,   0,   4,
   -3,   9,  12,   9, 14,  10,   3,   2,
   -6,   3,  13,  19,  7,  10,  -3,  -9,
  -12,  -3,   8,  10, 13,   3,  -7, -15,
  -14, -18,  -7,  -1,  4,  -9, -15, -27,
  -23,  -9, -23,  -5, -9, -16,  -5, -17,
];

const MG_ROOK_PST = [
   32,  42,  32,  51, 63,  9,  31,  43,
   27,  32,  58,  62, 80, 67,  26,  44,
   -5,  19,  26,  36, 17, 45,  61,  16,
  -24, -11,   7,  26, 24, 35,  -8, -20,
  -36, -26, -12,  -1,  9, -7,   6, -23,
  -45, -25, -16, -17,  3,  0,  -5, -33,
  -44, -16, -20,  -9, -1, 11,  -6, -71,
  -19, -13,   1,  17, 16,  7, -37, -26,
];

const EG_ROOK_PST = [
  13, 10, 18, 15, 12,  12,   8,   5,
  11, 13, 13, 11, -3,   3,   8,   3,
   7,  7,  7,  5,  4,  -3,  -5,  -3,
   4,  3, 13,  1,  2,   1,  -1,   2,
   3,  5,  8,  4, -5,  -6,  -8, -11,
  -4,  0, -5, -1, -7, -12,  -8, -16,
  -6, -6,  0,  2, -9,  -9, -11,  -3,
  -9,  2,  3, -1, -5, -13,   4, -20,
];

const MG_QUEEN_PST = [
  -28,   0,  29,  12,  59,  44,  43,  45,
  -24, -39,  -5,   1, -16,  57,  28,  54,
  -13, -17,   7,   8,  29,  56,  47,  57,
  -27, -27, -16, -16,  -1,  17,  -2,   1,
   -9, -26,  -9, -10,  -2,  -4,   3,  -3,
  -14,   2, -11,  -2,  -5,   2,  14,   5,
  -35,  -8,  11,   2,   8,  15,  -3,   1,
   -1, -18,  -9,  10, -15, -25, -31, -50,
];

const EG_QUEEN_PST = [
   -9,  22,  22,  27,  27,  19,  10,  20,
  -17,  20,  32,  41,  58,  25,  30,   0,
  -20,   6,   9,  49,  47,  35,  19,   9,
    3,  22,  24,  45,  57,  40,  57,  36,
  -18,  28,  19,  47,  31,  34,  39,  23,
  -16, -27,  15,   6,   9,  17,  10,   5,
  -22, -23, -30, -16, -16, -23, -36, -32,
  -33, -28, -22, -43,  -5, -32, -20, -41,
];

const MG_KING_PST = [
  -65,  23,  16, -15, -56, -34,   2,  13,
   29,  -1, -20,  -7,  -8,  -4, -38, -29,
   -9,  24,   2, -16, -20,   6,  22, -22,
  -17, -20, -12, -27, -30, -25, -14, -36,
  -49,  -1, -27, -39, -46, -44, -33, -51,
  -14, -14, -22, -46, -44, -30, -15, -27,
    1,   7,  -8, -64, -43, -16,   9,   8,
  -15,  36,  12, -54,   8, -28,  24,  14,
];

const EG_KING_PST = [
  -74, -35, -18, -18, -11,  15,   4, -17,
  -12,  17,  14,  17,  17,  38,  23,  11,
   10,  17,  23,  15,  20,  45,  44,  13,
   -8,  22,  24,  27,  26,  33,  26,   3,
  -18,  -4,  21,  24,  27,  23,   9, -11,
  -19,  -3,  11,  21,  23,  16,   7,  -9,
  -27, -11,   4,  13,  14,   4,  -5, -17,
  -53, -33, -21, -11, -28, -14, -24, -43,
];

const MG_PST: number[][] = [[], MG_PAWN_PST, MG_KNIGHT_PST, MG_BISHOP_PST, MG_ROOK_PST, MG_QUEEN_PST, MG_KING_PST];
const EG_PST: number[][] = [[], EG_PAWN_PST, EG_KNIGHT_PST, EG_BISHOP_PST, EG_ROOK_PST, EG_QUEEN_PST, EG_KING_PST];

// Flip square index vertically for Black PST lookup (0..63)
function flipSq(sq: number): number {
  return sq ^ 56;
}

// Fast 0..63 board state for search
interface SearchBoard {
  pieces: Int8Array; // 64
  turn: number; // 1 for white, -1 for black
  castling: number; // bitmask: 1=K, 2=Q, 4=k, 8=q
  ep: number; // -1 or 0..63
  halfmove: number;
  wkSq: number;
  bkSq: number;
  hash: number; // 32-bit Zobrist-like hash (two 32-bit parts combined or single float/int)
  hashHi: number;
}

// Deterministic PRNG for Zobrist keys
function makeRand(): () => number {
  let s = 0x9e3779b9;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return s >>> 0;
  };
}

const rng = makeRand();
// 13 piece states (-6..+6 mapped to 0..12) x 64 squares
const ZOBRIST_LO = new Uint32Array(13 * 64);
const ZOBRIST_HI = new Uint32Array(13 * 64);
for (let i = 0; i < ZOBRIST_LO.length; i++) {
  ZOBRIST_LO[i] = rng();
  ZOBRIST_HI[i] = rng();
}
const Z_SIDE_LO = rng();
const Z_SIDE_HI = rng();
const Z_CASTLE_LO = new Uint32Array(16);
const Z_CASTLE_HI = new Uint32Array(16);
for (let i = 0; i < 16; i++) {
  Z_CASTLE_LO[i] = rng();
  Z_CASTLE_HI[i] = rng();
}
const Z_EP_LO = new Uint32Array(65);
const Z_EP_HI = new Uint32Array(65);
for (let i = 0; i < 65; i++) {
  Z_EP_LO[i] = rng();
  Z_EP_HI[i] = rng();
}

function charToPiece(ch: string): number {
  switch (ch) {
    case 'P': return WP;
    case 'N': return WN;
    case 'B': return WB;
    case 'R': return WR;
    case 'Q': return WQ;
    case 'K': return WK;
    case 'p': return BP;
    case 'n': return BN;
    case 'b': return BB;
    case 'r': return BR;
    case 'q': return BQ;
    case 'k': return BK;
    default: return EMPTY;
  }
}

function sqToName(sq: number): string {
  const file = sq & 7;
  const rank = 8 - (sq >> 3);
  return String.fromCharCode(97 + file) + rank;
}

function nameToSq(name: string): number {
  const file = name.charCodeAt(0) - 97;
  const rank = 8 - parseInt(name[1], 10);
  return (rank << 3) | file;
}

function parseFenToBoard(fen: string): SearchBoard {
  const parts = fen.trim().split(/\s+/);
  const placement = parts[0];
  const turnStr = parts[1] || 'w';
  const castleStr = parts[2] || '-';
  const epStr = parts[3] || '-';
  const halfmove = parseInt(parts[4] || '0', 10) || 0;

  const pieces = new Int8Array(64);
  let sq = 0;
  let wkSq = -1;
  let bkSq = -1;

  for (let i = 0; i < placement.length; i++) {
    const ch = placement[i];
    if (ch === '/') continue;
    if (ch >= '1' && ch <= '8') {
      sq += ch.charCodeAt(0) - 48;
    } else {
      const p = charToPiece(ch);
      pieces[sq] = p;
      if (p === WK) wkSq = sq;
      else if (p === BK) bkSq = sq;
      sq++;
    }
  }

  let castling = 0;
  if (castleStr.includes('K')) castling |= 1;
  if (castleStr.includes('Q')) castling |= 2;
  if (castleStr.includes('k')) castling |= 4;
  if (castleStr.includes('q')) castling |= 8;

  const ep = epStr !== '-' && epStr.length === 2 ? nameToSq(epStr) : -1;
  const turn = turnStr === 'w' ? 1 : -1;

  const board: SearchBoard = {
    pieces,
    turn,
    castling,
    ep,
    halfmove,
    wkSq,
    bkSq,
    hash: 0,
    hashHi: 0,
  };
  computeHash(board);
  return board;
}

function computeHash(b: SearchBoard): void {
  let lo = 0;
  let hi = 0;
  for (let sq = 0; sq < 64; sq++) {
    const p = b.pieces[sq];
    if (p !== 0) {
      const idx = (p + 6) * 64 + sq;
      lo ^= ZOBRIST_LO[idx];
      hi ^= ZOBRIST_HI[idx];
    }
  }
  if (b.turn === -1) {
    lo ^= Z_SIDE_LO;
    hi ^= Z_SIDE_HI;
  }
  lo ^= Z_CASTLE_LO[b.castling];
  hi ^= Z_CASTLE_HI[b.castling];
  const epIdx = b.ep >= 0 ? b.ep : 64;
  lo ^= Z_EP_LO[epIdx];
  hi ^= Z_EP_HI[epIdx];
  b.hash = lo >>> 0;
  b.hashHi = hi >>> 0;
}

// Move encoding in 32-bit int:
// bits 0..5: from (0..63)
// bits 6..11: to (0..63)
// bits 12..14: promo piece type (0=none, 2=N, 3=B, 4=R, 5=Q)
// bit 15: capture flag
// bit 16: ep flag
// bit 17: castle flag
function encodeMove(from: number, to: number, promo = 0, isCap = false, isEp = false, isCastle = false): number {
  return (
    (from & 63) |
    ((to & 63) << 6) |
    ((promo & 7) << 12) |
    (isCap ? 1 << 15 : 0) |
    (isEp ? 1 << 16 : 0) |
    (isCastle ? 1 << 17 : 0)
  );
}

function moveFrom(m: number): number { return m & 63; }
function moveTo(m: number): number { return (m >>> 6) & 63; }
function movePromo(m: number): number { return (m >>> 12) & 7; }
function moveIsCap(m: number): boolean { return (m & (1 << 15)) !== 0; }
function moveIsEp(m: number): boolean { return (m & (1 << 16)) !== 0; }
function moveIsCastle(m: number): boolean { return (m & (1 << 17)) !== 0; }

function moveToUci(m: number): string {
  const f = sqToName(moveFrom(m));
  const t = sqToName(moveTo(m));
  const pr = movePromo(m);
  const prChar = pr === 5 ? 'q' : pr === 4 ? 'r' : pr === 3 ? 'b' : pr === 2 ? 'n' : '';
  return f + t + prChar;
}

// Attack detection: is square `sq` attacked by side `bySide` (1 or -1)?
const KNIGHT_DR = [-2, -2, -1, -1, 1, 1, 2, 2];
const KNIGHT_DF = [-1, 1, -2, 2, -2, 2, -1, 1];
const KING_DR = [-1, -1, -1, 0, 0, 1, 1, 1];
const KING_DF = [-1, 0, 1, -1, 1, -1, 0, 1];
const DIAG_DR = [-1, -1, 1, 1];
const DIAG_DF = [-1, 1, -1, 1];
const ORTHO_DR = [-1, 1, 0, 0];
const ORTHO_DF = [0, 0, -1, 1];

function isSquareAttacked(b: SearchBoard, sq: number, bySide: number): boolean {
  const r = sq >> 3;
  const f = sq & 7;
  const pieces = b.pieces;

  // Pawns
  if (bySide === 1) {
    // White pawns attack upwards (from rank r+1)
    if (r + 1 < 8) {
      if (f - 1 >= 0 && pieces[((r + 1) << 3) | (f - 1)] === WP) return true;
      if (f + 1 < 8 && pieces[((r + 1) << 3) | (f + 1)] === WP) return true;
    }
  } else {
    // Black pawns attack downwards (from rank r-1)
    if (r - 1 >= 0) {
      if (f - 1 >= 0 && pieces[((r - 1) << 3) | (f - 1)] === BP) return true;
      if (f + 1 < 8 && pieces[((r - 1) << 3) | (f + 1)] === BP) return true;
    }
  }

  // Knights
  const enemyKnight = bySide * WN;
  for (let i = 0; i < 8; i++) {
    const nr = r + KNIGHT_DR[i];
    const nf = f + KNIGHT_DF[i];
    if (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      if (pieces[(nr << 3) | nf] === enemyKnight) return true;
    }
  }

  // Kings
  const enemyKing = bySide * WK;
  for (let i = 0; i < 8; i++) {
    const kr = r + KING_DR[i];
    const kf = f + KING_DF[i];
    if (kr >= 0 && kr < 8 && kf >= 0 && kf < 8) {
      if (pieces[(kr << 3) | kf] === enemyKing) return true;
    }
  }

  // Diagonal sliders (Bishop / Queen)
  const enemyBishop = bySide * WB;
  const enemyQueen = bySide * WQ;
  for (let d = 0; d < 4; d++) {
    let nr = r + DIAG_DR[d];
    let nf = f + DIAG_DF[d];
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const p = pieces[(nr << 3) | nf];
      if (p !== 0) {
        if (p === enemyBishop || p === enemyQueen) return true;
        break;
      }
      nr += DIAG_DR[d];
      nf += DIAG_DF[d];
    }
  }

  // Orthogonal sliders (Rook / Queen)
  const enemyRook = bySide * WR;
  for (let d = 0; d < 4; d++) {
    let nr = r + ORTHO_DR[d];
    let nf = f + ORTHO_DF[d];
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const p = pieces[(nr << 3) | nf];
      if (p !== 0) {
        if (p === enemyRook || p === enemyQueen) return true;
        break;
      }
      nr += ORTHO_DR[d];
      nf += ORTHO_DF[d];
    }
  }

  return false;
}

function generatePseudoMoves(b: SearchBoard, capturesOnly = false): number[] {
  const moves: number[] = [];
  const side = b.turn;
  const pieces = b.pieces;

  for (let sq = 0; sq < 64; sq++) {
    const p = pieces[sq];
    if (p === 0 || (side === 1 ? p < 0 : p > 0)) continue;

    const absP = p > 0 ? p : -p;
    const r = sq >> 3;
    const f = sq & 7;

    if (absP === 1) {
      // Pawn
      const dir = side === 1 ? -1 : 1;
      const startRank = side === 1 ? 6 : 1;
      const promoRank = side === 1 ? 0 : 7;
      const oneStepR = r + dir;

      if (oneStepR >= 0 && oneStepR < 8) {
        const oneSq = (oneStepR << 3) | f;
        if (pieces[oneSq] === 0) {
          if (oneStepR === promoRank) {
            moves.push(encodeMove(sq, oneSq, 5, false));
            if (!capturesOnly) {
              moves.push(encodeMove(sq, oneSq, 4, false));
              moves.push(encodeMove(sq, oneSq, 3, false));
              moves.push(encodeMove(sq, oneSq, 2, false));
            }
          } else if (!capturesOnly) {
            moves.push(encodeMove(sq, oneSq));
            if (r === startRank) {
              const twoSq = ((r + dir * 2) << 3) | f;
              if (pieces[twoSq] === 0) {
                moves.push(encodeMove(sq, twoSq));
              }
            }
          }
        }

        // Captures
        for (const df of [-1, 1]) {
          const cf = f + df;
          if (cf < 0 || cf >= 8) continue;
          const capSq = (oneStepR << 3) | cf;
          const target = pieces[capSq];
          if (target !== 0 && (side === 1 ? target < 0 : target > 0)) {
            if (oneStepR === promoRank) {
              moves.push(encodeMove(sq, capSq, 5, true));
              moves.push(encodeMove(sq, capSq, 4, true));
              moves.push(encodeMove(sq, capSq, 3, true));
              moves.push(encodeMove(sq, capSq, 2, true));
            } else {
              moves.push(encodeMove(sq, capSq, 0, true));
            }
          } else if (capSq === b.ep) {
            moves.push(encodeMove(sq, capSq, 0, true, true));
          }
        }
      }
    } else if (absP === 2) {
      // Knight
      for (let i = 0; i < 8; i++) {
        const nr = r + KNIGHT_DR[i];
        const nf = f + KNIGHT_DF[i];
        if (nr < 0 || nr >= 8 || nf < 0 || nf >= 8) continue;
        const to = (nr << 3) | nf;
        const t = pieces[to];
        if (t === 0) {
          if (!capturesOnly) moves.push(encodeMove(sq, to));
        } else if (side === 1 ? t < 0 : t > 0) {
          moves.push(encodeMove(sq, to, 0, true));
        }
      }
    } else if (absP === 6) {
      // King
      for (let i = 0; i < 8; i++) {
        const nr = r + KING_DR[i];
        const nf = f + KING_DF[i];
        if (nr < 0 || nr >= 8 || nf < 0 || nf >= 8) continue;
        const to = (nr << 3) | nf;
        const t = pieces[to];
        if (t === 0) {
          if (!capturesOnly) moves.push(encodeMove(sq, to));
        } else if (side === 1 ? t < 0 : t > 0) {
          moves.push(encodeMove(sq, to, 0, true));
        }
      }
      // Castling
      if (!capturesOnly) {
        if (side === 1 && sq === 60) {
          if ((b.castling & 1) && pieces[61] === 0 && pieces[62] === 0 && pieces[63] === WR) {
            if (!isSquareAttacked(b, 60, -1) && !isSquareAttacked(b, 61, -1) && !isSquareAttacked(b, 62, -1)) {
              moves.push(encodeMove(60, 62, 0, false, false, true));
            }
          }
          if ((b.castling & 2) && pieces[59] === 0 && pieces[58] === 0 && pieces[57] === 0 && pieces[56] === WR) {
            if (!isSquareAttacked(b, 60, -1) && !isSquareAttacked(b, 59, -1) && !isSquareAttacked(b, 58, -1)) {
              moves.push(encodeMove(60, 58, 0, false, false, true));
            }
          }
        } else if (side === -1 && sq === 4) {
          if ((b.castling & 4) && pieces[5] === 0 && pieces[6] === 0 && pieces[7] === BR) {
            if (!isSquareAttacked(b, 4, 1) && !isSquareAttacked(b, 5, 1) && !isSquareAttacked(b, 6, 1)) {
              moves.push(encodeMove(4, 6, 0, false, false, true));
            }
          }
          if ((b.castling & 8) && pieces[3] === 0 && pieces[2] === 0 && pieces[1] === 0 && pieces[0] === BR) {
            if (!isSquareAttacked(b, 4, 1) && !isSquareAttacked(b, 3, 1) && !isSquareAttacked(b, 2, 1)) {
              moves.push(encodeMove(4, 2, 0, false, false, true));
            }
          }
        }
      }
    } else {
      // Sliders: B (3), R (4), Q (5)
      if (absP === 3 || absP === 5) {
        for (let d = 0; d < 4; d++) {
          let nr = r + DIAG_DR[d];
          let nf = f + DIAG_DF[d];
          while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
            const to = (nr << 3) | nf;
            const t = pieces[to];
            if (t === 0) {
              if (!capturesOnly) moves.push(encodeMove(sq, to));
            } else {
              if (side === 1 ? t < 0 : t > 0) moves.push(encodeMove(sq, to, 0, true));
              break;
            }
            nr += DIAG_DR[d];
            nf += DIAG_DF[d];
          }
        }
      }
      if (absP === 4 || absP === 5) {
        for (let d = 0; d < 4; d++) {
          let nr = r + ORTHO_DR[d];
          let nf = f + ORTHO_DF[d];
          while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
            const to = (nr << 3) | nf;
            const t = pieces[to];
            if (t === 0) {
              if (!capturesOnly) moves.push(encodeMove(sq, to));
            } else {
              if (side === 1 ? t < 0 : t > 0) moves.push(encodeMove(sq, to, 0, true));
              break;
            }
            nr += ORTHO_DR[d];
            nf += ORTHO_DF[d];
          }
        }
      }
    }
  }
  return moves;
}

// Undo record
interface UndoState {
  captured: number;
  castling: number;
  ep: number;
  halfmove: number;
  wkSq: number;
  bkSq: number;
  hash: number;
  hashHi: number;
}

const CASTLE_MASK = new Uint8Array(64).fill(15);
CASTLE_MASK[0] = 15 ^ 8;
CASTLE_MASK[4] = 15 ^ (4 | 8);
CASTLE_MASK[7] = 15 ^ 4;
CASTLE_MASK[56] = 15 ^ 2;
CASTLE_MASK[60] = 15 ^ (1 | 2);
CASTLE_MASK[63] = 15 ^ 1;

function makeMove(b: SearchBoard, m: number): UndoState | null {
  const from = moveFrom(m);
  const to = moveTo(m);
  const promo = movePromo(m);
  const isEp = moveIsEp(m);
  const isCastle = moveIsCastle(m);
  const side = b.turn;

  const undo: UndoState = {
    captured: b.pieces[to],
    castling: b.castling,
    ep: b.ep,
    halfmove: b.halfmove,
    wkSq: b.wkSq,
    bkSq: b.bkSq,
    hash: b.hash,
    hashHi: b.hashHi,
  };

  const moved = b.pieces[from];
  b.pieces[from] = 0;
  b.pieces[to] = promo !== 0 ? side * promo : moved;

  if (moved === WK) b.wkSq = to;
  else if (moved === BK) b.bkSq = to;

  if (isEp) {
    const capSq = side === 1 ? to + 8 : to - 8;
    undo.captured = b.pieces[capSq];
    b.pieces[capSq] = 0;
  } else if (isCastle) {
    if (to === 62) { b.pieces[63] = 0; b.pieces[61] = WR; }
    else if (to === 58) { b.pieces[56] = 0; b.pieces[59] = WR; }
    else if (to === 6) { b.pieces[7] = 0; b.pieces[5] = BR; }
    else if (to === 2) { b.pieces[0] = 0; b.pieces[3] = BR; }
  }

  // Legality check: our king must not be attacked by opponent
  const kingSq = side === 1 ? b.wkSq : b.bkSq;
  if (isSquareAttacked(b, kingSq, -side)) {
    // Revert immediately
    b.pieces[from] = moved;
    b.pieces[to] = isEp ? 0 : undo.captured;
    if (isEp) {
      const capSq = side === 1 ? to + 8 : to - 8;
      b.pieces[capSq] = undo.captured;
    } else if (isCastle) {
      if (to === 62) { b.pieces[63] = WR; b.pieces[61] = 0; }
      else if (to === 58) { b.pieces[56] = WR; b.pieces[59] = 0; }
      else if (to === 6) { b.pieces[7] = BR; b.pieces[5] = 0; }
      else if (to === 2) { b.pieces[0] = BR; b.pieces[3] = 0; }
    }
    b.wkSq = undo.wkSq;
    b.bkSq = undo.bkSq;
    return null;
  }

  b.castling &= CASTLE_MASK[from] & CASTLE_MASK[to];
  if ((moved === WP || moved === BP) && Math.abs(to - from) === 16) {
    b.ep = (from + to) >> 1;
  } else {
    b.ep = -1;
  }
  b.halfmove = (moved === WP || moved === BP || undo.captured !== 0) ? 0 : b.halfmove + 1;
  b.turn = -side;
  computeHash(b);
  return undo;
}

function unmakeMove(b: SearchBoard, m: number, undo: UndoState): void {
  const from = moveFrom(m);
  const to = moveTo(m);
  const isEp = moveIsEp(m);
  const isCastle = moveIsCastle(m);
  const promo = movePromo(m);
  const side = -b.turn; // side that made the move

  b.turn = side;
  const moved = promo !== 0 ? side * WP : b.pieces[to];
  b.pieces[from] = moved;
  b.pieces[to] = isEp ? 0 : undo.captured;

  if (isEp) {
    const capSq = side === 1 ? to + 8 : to - 8;
    b.pieces[capSq] = undo.captured;
  } else if (isCastle) {
    if (to === 62) { b.pieces[63] = WR; b.pieces[61] = 0; }
    else if (to === 58) { b.pieces[56] = WR; b.pieces[59] = 0; }
    else if (to === 6) { b.pieces[7] = BR; b.pieces[5] = 0; }
    else if (to === 2) { b.pieces[0] = BR; b.pieces[3] = 0; }
  }

  b.castling = undo.castling;
  b.ep = undo.ep;
  b.halfmove = undo.halfmove;
  b.wkSq = undo.wkSq;
  b.bkSq = undo.bkSq;
  b.hash = undo.hash;
  b.hashHi = undo.hashHi;
}

// PeSTO evaluation from side-to-move's perspective (centipawns)
function evaluateBoard(b: SearchBoard): number {
  let mgW = 0, mgB = 0, egW = 0, egB = 0;
  let phase = 0;
  let wBishops = 0;
  let bBishops = 0;
  const pieces = b.pieces;

  for (let sq = 0; sq < 64; sq++) {
    const p = pieces[sq];
    if (p === 0) continue;
    if (p > 0) {
      mgW += MG_VAL[p] + MG_PST[p][sq];
      egW += EG_VAL[p] + EG_PST[p][sq];
      phase += PHASE_WEIGHT[p];
      if (p === WB) wBishops++;
    } else {
      const ap = -p;
      const fsq = flipSq(sq);
      mgB += MG_VAL[ap] + MG_PST[ap][fsq];
      egB += EG_VAL[ap] + EG_PST[ap][fsq];
      phase += PHASE_WEIGHT[ap];
      if (ap === WB) bBishops++;
    }
  }

  // Bishop pair bonus
  if (wBishops >= 2) { mgW += 28; egW += 42; }
  if (bBishops >= 2) { mgB += 28; egB += 42; }

  const clampedPhase = Math.min(24, phase);
  const mgScore = mgW - mgB;
  const egScore = egW - egB;
  const score = Math.trunc((mgScore * clampedPhase + egScore * (24 - clampedPhase)) / 24);
  return b.turn === 1 ? score : -score;
}

// Transposition Table
const TT_EXACT = 0;
const TT_LOWER = 1;
const TT_UPPER = 2;

interface TTEntry {
  hashHi: number;
  depth: number;
  score: number;
  flag: number;
  bestMove: number;
}

const TT_SIZE = 1 << 16; // 65536 slots
const TT_MASK = TT_SIZE - 1;

class SearchContext {
  public tt: Array<TTEntry | undefined> = new Array(TT_SIZE);
  public killers = new Int32Array(64 * 2);
  public nodes = 0;
  public stopTime = 0;
  public aborted = false;
  public rootBestMove = 0;

  public resetLimits(maxTimeMs: number): void {
    this.nodes = 0;
    this.aborted = false;
    this.rootBestMove = 0;
    this.stopTime = Date.now() + maxTimeMs;
  }

  public checkTime(): boolean {
    if ((this.nodes & 1023) === 0 && Date.now() >= this.stopTime) {
      this.aborted = true;
    }
    return this.aborted;
  }
}

const sharedCtx = new SearchContext();

function scoreMoveOrder(b: SearchBoard, m: number, ttMove: number, ply: number, ctx: SearchContext): number {
  if (m === ttMove) return 10_000_000;
  const promo = movePromo(m);
  if (moveIsCap(m)) {
    const victim = moveIsEp(m) ? 1 : Math.abs(b.pieces[moveTo(m)]);
    const attacker = Math.abs(b.pieces[moveFrom(m)]);
    return 1_000_000 + victim * 100 - attacker + (promo ? promo * 50 : 0);
  }
  if (promo) return 900_000 + promo * 100;
  if (ply < 64) {
    if (ctx.killers[ply * 2] === m) return 800_000;
    if (ctx.killers[ply * 2 + 1] === m) return 790_000;
  }
  return 0;
}

function sortMoves(b: SearchBoard, moves: number[], ttMove: number, ply: number, ctx: SearchContext): void {
  const scores = new Int32Array(moves.length);
  for (let i = 0; i < moves.length; i++) {
    scores[i] = scoreMoveOrder(b, moves[i], ttMove, ply, ctx);
  }
  // Simple insertion sort (fast for <= 50 moves)
  for (let i = 1; i < moves.length; i++) {
    const m = moves[i];
    const s = scores[i];
    let j = i - 1;
    while (j >= 0 && scores[j] < s) {
      moves[j + 1] = moves[j];
      scores[j + 1] = scores[j];
      j--;
    }
    moves[j + 1] = m;
    scores[j + 1] = s;
  }
}

function quiescence(b: SearchBoard, alpha: number, beta: number, ply: number, ctx: SearchContext): number {
  ctx.nodes++;
  if (ctx.checkTime()) return 0;

  const standPat = evaluateBoard(b);
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;

  if (ply >= 16) return alpha;

  const caps = generatePseudoMoves(b, true);
  sortMoves(b, caps, 0, ply, ctx);

  for (let i = 0; i < caps.length; i++) {
    const m = caps[i];
    const undo = makeMove(b, m);
    if (!undo) continue;
    const score = -quiescence(b, -beta, -alpha, ply + 1, ctx);
    unmakeMove(b, m, undo);
    if (ctx.aborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(
  b: SearchBoard,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  if (ctx.checkTime()) return 0;

  if (ply >= 32) return evaluateBoard(b);

  if (b.halfmove >= 100 && ply > 0) return 0;

  const origAlpha = alpha;
  const ttIdx = b.hash & TT_MASK;
  const entry = ctx.tt[ttIdx];
  let ttMove = 0;

  if (entry && entry.hashHi === b.hashHi) {
    ttMove = entry.bestMove;
    if (entry.depth >= depth && ply > 0) {
      let ttScore = entry.score;
      if (ttScore > MATE_SCORE - 200) ttScore -= ply;
      else if (ttScore < -MATE_SCORE + 200) ttScore += ply;

      if (entry.flag === TT_EXACT) return ttScore;
      if (entry.flag === TT_LOWER && ttScore >= beta) return ttScore;
      if (entry.flag === TT_UPPER && ttScore <= alpha) return ttScore;
    }
  }

  const ourKingSq = b.turn === 1 ? b.wkSq : b.bkSq;
  const inCheck = isSquareAttacked(b, ourKingSq, -b.turn);

  if (depth <= 0 && !inCheck) {
    return quiescence(b, alpha, beta, ply, ctx);
  }

  const nextDepth = inCheck && ply < 12 ? depth : depth - 1;
  const moves = generatePseudoMoves(b, false);
  sortMoves(b, moves, ttMove, ply, ctx);

  let legalCount = 0;
  let bestScore = -INF;
  let bestMove = 0;

  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    const undo = makeMove(b, m);
    if (!undo) continue;
    legalCount++;

    const score = -negamax(b, nextDepth, -beta, -alpha, ply + 1, ctx);
    unmakeMove(b, m, undo);
    if (ctx.aborted) return 0;

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
      if (ply === 0) ctx.rootBestMove = m;
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      if (!moveIsCap(m) && ply < 64) {
        ctx.killers[ply * 2 + 1] = ctx.killers[ply * 2];
        ctx.killers[ply * 2] = m;
      }
      break;
    }
  }

  if (legalCount === 0) {
    return inCheck ? -MATE_SCORE + ply : 0;
  }

  let storedScore = bestScore;
  if (storedScore > MATE_SCORE - 200) storedScore += ply;
  else if (storedScore < -MATE_SCORE + 200) storedScore -= ply;

  const flag = bestScore <= origAlpha ? TT_UPPER : bestScore >= beta ? TT_LOWER : TT_EXACT;
  ctx.tt[ttIdx] = {
    hashHi: b.hashHi,
    depth,
    score: storedScore,
    flag,
    bestMove,
  };

  return bestScore;
}

function extractPv(b: SearchBoard, maxLen: number, ctx: SearchContext): string[] {
  const pv: string[] = [];
  const undos: Array<{ m: number; u: UndoState }> = [];
  const seen = new Set<string>();

  for (let i = 0; i < maxLen; i++) {
    const key = `${b.hash}_${b.hashHi}`;
    if (seen.has(key)) break;
    seen.add(key);

    const entry = ctx.tt[b.hash & TT_MASK];
    if (!entry || entry.hashHi !== b.hashHi || !entry.bestMove) break;

    const m = entry.bestMove;
    const undo = makeMove(b, m);
    if (!undo) break;
    pv.push(moveToUci(m));
    undos.push({ m, u: undo });
  }

  for (let i = undos.length - 1; i >= 0; i--) {
    unmakeMove(b, undos[i].m, undos[i].u);
  }
  return pv;
}

export interface SearchOutput {
  cp: number; // Always from White's perspective
  mate?: number; // Positive = White mates, Negative = Black mates
  bestMove: string; // UCI
  pv: string[];
  pvSan: string[];
  depth: number;
  nodes: number;
}

function uciPvToSan(fen: string, pv: string[]): string[] {
  const chess = new Chess(fen);
  const sans: string[] = [];
  for (const uci of pv) {
    try {
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const res = chess.move({ from, to, promotion });
      if (!res) break;
      sans.push(res.san);
    } catch {
      break;
    }
  }
  return sans;
}

export function evaluatePosition(
  fen: string,
  maxDepth = 4,
  maxTimeMs = 600,
  onDepthUpdate?: (info: SearchOutput) => void,
): SearchOutput {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) {
    const inCheck = chess.inCheck();
    const turn = chess.turn();
    const mateVal = inCheck ? (turn === 'w' ? -1 : 1) : undefined;
    return {
      cp: inCheck ? (turn === 'w' ? -MATE_SCORE : MATE_SCORE) : 0,
      mate: mateVal,
      bestMove: '',
      pv: [],
      pvSan: [],
      depth: 0,
      nodes: 0,
    };
  }

  const board = parseFenToBoard(fen);
  const ctx = sharedCtx;
  ctx.killers.fill(0);
  ctx.resetLimits(maxTimeMs);

  let bestMoveUci = legalMoves[0].from + legalMoves[0].to + (legalMoves[0].promotion || '');
  let bestScoreSide = evaluateBoard(board);
  let bestDepth = 0;
  let bestPv: string[] = [bestMoveUci];

  for (let d = 1; d <= maxDepth; d++) {
    ctx.rootBestMove = 0;
    const score = negamax(board, d, -INF, INF, 0, ctx);
    if (ctx.aborted && d > 1) break;

    const entry = ctx.tt[board.hash & TT_MASK];
    const rootCandidate =
      ctx.rootBestMove || (entry && entry.hashHi === board.hashHi ? entry.bestMove : 0);
    if (rootCandidate) {
      const candidateUci = moveToUci(rootCandidate);
      // Verify candidate move against chess.js legal list
      const isValid = legalMoves.some(
        (lm) => lm.from + lm.to + (lm.promotion || '') === candidateUci,
      );
      if (isValid) {
        bestMoveUci = candidateUci;
        bestScoreSide = score;
        bestDepth = d;
        bestPv = extractPv(board, 6, ctx);
        if (bestPv.length === 0) bestPv = [bestMoveUci];

        if (onDepthUpdate) {
          const whiteCp = board.turn === 1 ? bestScoreSide : -bestScoreSide;
          let mate: number | undefined;
          if (Math.abs(whiteCp) > MATE_SCORE - 200) {
            const pliesToMate = MATE_SCORE - Math.abs(whiteCp);
            const movesToMate = Math.max(1, Math.ceil(pliesToMate / 2));
            mate = whiteCp > 0 ? movesToMate : -movesToMate;
          }
          onDepthUpdate({
            cp: whiteCp,
            mate,
            bestMove: bestMoveUci,
            pv: bestPv,
            pvSan: uciPvToSan(fen, bestPv),
            depth: bestDepth,
            nodes: ctx.nodes,
          });
        }
      }
    }

    if (Math.abs(bestScoreSide) > MATE_SCORE - 200) break;
  }

  const whiteCp = board.turn === 1 ? bestScoreSide : -bestScoreSide;
  let mate: number | undefined;
  if (Math.abs(whiteCp) > MATE_SCORE - 200) {
    const pliesToMate = MATE_SCORE - Math.abs(whiteCp);
    const movesToMate = Math.max(1, Math.ceil(pliesToMate / 2));
    mate = whiteCp > 0 ? movesToMate : -movesToMate;
  }

  return {
    cp: whiteCp,
    mate,
    bestMove: bestMoveUci,
    pv: bestPv,
    pvSan: uciPvToSan(fen, bestPv),
    depth: bestDepth || 1,
    nodes: ctx.nodes,
  };
}

// Small opening book for varied natural play (keyed by first 4 fields of FEN)
const MINI_BOOK: Record<string, string[]> = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': ['e7e5', 'c7c5', 'e7e6', 'c7c6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -': ['d7d5', 'g8f6', 'e7e6'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['g1f3', 'f1c4', 'b1c3'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['b8c6', 'g8f6'],
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f1b5', 'f1c4', 'd2d4'],
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['g1f3', 'b1c3', 'c2c3'],
  'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c2c4', 'g1f3', 'c1f4'],
};

export interface BotSearchConfig {
  depth: number;
  maxTimeMs: number;
  skill: number; // 0..20
  randomness: number; // cp noise
  aggressiveness: number;
}

export function chooseBotMove(fen: string, config: BotSearchConfig): SearchOutput {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) {
    return evaluatePosition(fen, 1, 50);
  }

  // Opening book check for stronger bots (skill >= 8)
  if (config.skill >= 8) {
    const fenKey = fen.split(' ').slice(0, 4).join(' ');
    const bookChoices = MINI_BOOK[fenKey];
    if (bookChoices && bookChoices.length > 0 && Math.random() < 0.75) {
      const pick = bookChoices[Math.floor(Math.random() * bookChoices.length)];
      if (legalMoves.some((m) => m.from + m.to + (m.promotion || '') === pick)) {
        return {
          cp: chess.turn() === 'w' ? 20 : -20,
          bestMove: pick,
          pv: [pick],
          pvSan: uciPvToSan(fen, [pick]),
          depth: 1,
          nodes: 1,
        };
      }
    }
  }

  // For high-skill bots (skill >= 17), use direct iterative deepening search
  if (config.skill >= 17 && config.randomness <= 15) {
    return evaluatePosition(fen, config.depth, config.maxTimeMs);
  }

  // Score each root legal move with a shallow search + calibrated noise/personality
  const board = parseFenToBoard(fen);
  const ctx = sharedCtx;
  ctx.killers.fill(0);
  ctx.resetLimits(config.maxTimeMs);

  const rootDepth = Math.max(0, config.depth - 1);
  const candidates: Array<{ uci: string; score: number }> = [];

  for (const lm of legalMoves) {
    const uci = lm.from + lm.to + (lm.promotion || '');
    const promo = lm.promotion === 'q' ? 5 : lm.promotion === 'r' ? 4 : lm.promotion === 'b' ? 3 : lm.promotion === 'n' ? 2 : 0;
    const isCap = Boolean(lm.captured);
    const isEp = lm.flags.includes('e');
    const isCastle = lm.flags.includes('k') || lm.flags.includes('q');
    const m = encodeMove(nameToSq(lm.from), nameToSq(lm.to), promo, isCap, isEp, isCastle);

    const undo = makeMove(board, m);
    if (!undo) continue;

    let score = -negamax(board, rootDepth, -INF, INF, 1, ctx);
    unmakeMove(board, m, undo);

    // Aggressiveness personality (e.g. Nelson likes queen moves & checks)
    if (config.aggressiveness > 0) {
      if (lm.piece === 'q') score += config.aggressiveness * 1.2;
      if (lm.san.includes('+')) score += config.aggressiveness * 1.5;
    }

    // Add Gaussian-like noise proportional to bot randomness
    if (config.randomness > 0) {
      const noise = ((Math.random() + Math.random() - 1) * config.randomness);
      score += noise;
    }

    candidates.push({ uci, score });
    if (ctx.aborted) break;
  }

  if (candidates.length === 0) {
    return evaluatePosition(fen, 1, 100);
  }

  candidates.sort((a, b) => b.score - a.score);

  // Occasional blunder for beginner bots (skill <= 7)
  let chosen = candidates[0];
  if (config.skill <= 7 && candidates.length > 2 && Math.random() < (8 - config.skill) * 0.045) {
    const idx = Math.min(candidates.length - 1, 1 + Math.floor(Math.random() * Math.min(4, candidates.length - 1)));
    chosen = candidates[idx];
  }

  const whiteCp = board.turn === 1 ? Math.round(chosen.score) : -Math.round(chosen.score);
  return {
    cp: whiteCp,
    bestMove: chosen.uci,
    pv: [chosen.uci],
    pvSan: uciPvToSan(fen, [chosen.uci]),
    depth: config.depth,
    nodes: ctx.nodes,
  };
}

export function cpToWinPct(cp: number): number {
  const clamped = Math.max(-1500, Math.min(1500, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function moveAccuracy(winPctLoss: number): number {
  const loss = Math.max(0, winPctLoss);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, acc));
}

export function estimateGameElo(accuracy: number, acpl: number): number {
  const accScore = Math.max(0, Math.min(100, accuracy));
  const clampedAcpl = Math.max(5, Math.min(220, acpl));
  // Blend Chess.com-style accuracy curve with ACPL logarithmic curve
  const fromAcc = 350 + Math.pow(accScore / 100, 1.85) * 2450;
  const fromAcpl = 2950 - Math.log2(clampedAcpl / 5) * 390;
  return Math.max(400, Math.min(2900, Math.round((fromAcc * 0.65 + fromAcpl * 0.35) / 10) * 10));
}

export function classifyMove(
  prevWhiteCp: number,
  nextWhiteCp: number,
  isBestMove: boolean,
  isBook: boolean,
  moverColor: PieceColor,
  isSacrifice = false,
  secondBestWhiteCp?: number,
): { classification: MoveClassification; accuracy: number; cpLoss: number } {
  if (isBook) {
    return { classification: 'book', accuracy: 100, cpLoss: 0 };
  }

  const prevWin = moverColor === 'w' ? cpToWinPct(prevWhiteCp) : 100 - cpToWinPct(prevWhiteCp);
  const nextWin = moverColor === 'w' ? cpToWinPct(nextWhiteCp) : 100 - cpToWinPct(nextWhiteCp);
  const winLoss = Math.max(0, prevWin - nextWin);
  const prevSideCp = moverColor === 'w' ? prevWhiteCp : -prevWhiteCp;
  const nextSideCp = moverColor === 'w' ? nextWhiteCp : -nextWhiteCp;
  const cpLoss = Math.max(0, Math.round(prevSideCp - nextSideCp));
  const acc = moveAccuracy(winLoss);

  if (isBestMove && isSacrifice && winLoss <= 2.5 && nextWin >= 45) {
    return { classification: 'brilliant', accuracy: 100, cpLoss };
  }
  if (isBestMove && secondBestWhiteCp !== undefined && nextWin >= 42) {
    const secondWin = moverColor === 'w' ? cpToWinPct(secondBestWhiteCp) : 100 - cpToWinPct(secondBestWhiteCp);
    const secondSideCp = moverColor === 'w' ? secondBestWhiteCp : -secondBestWhiteCp;
    const cpGap = prevSideCp - secondSideCp;
    const winGap = prevWin - secondWin;
    if (cpGap >= 120 || winGap >= 15) {
      return { classification: 'great', accuracy: 100, cpLoss };
    }
  }
  if (isBestMove && winLoss <= 1.5) {
    return { classification: 'best', accuracy: 100, cpLoss };
  }
  if (winLoss <= 2.5) {
    return { classification: isBestMove ? 'best' : 'great', accuracy: acc, cpLoss };
  }
  if (winLoss <= 6) {
    return { classification: 'good', accuracy: acc, cpLoss };
  }
  if (winLoss <= 12) {
    return { classification: 'inaccuracy', accuracy: acc, cpLoss };
  }
  if (winLoss <= 22) {
    return { classification: 'mistake', accuracy: acc, cpLoss };
  }
  return { classification: 'blunder', accuracy: acc, cpLoss };
}
