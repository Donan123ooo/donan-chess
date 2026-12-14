import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type {
  AnimationStyle,
  AnnotationColor,
  ArrowAnnotation,
  BoardTheme,
  CoordMode,
  MoveClassification,
  PieceColor,
  PieceStyle,
  PieceType,
  SquareHighlight,
} from '../types/chess';
import { coordsToSquare, squareToCoords } from '../utils/chessHelpers';
import { ChessPiece } from './pieces/ChessPiece';

interface PendingPromotion {
  from: string;
  to: string;
  color: PieceColor;
}

export interface LastMoveMeta {
  key: string;
  from: string;
  to: string;
  piece?: PieceType;
  color?: PieceColor;
  captured?: PieceType;
  promotion?: PieceType;
  flags?: string;
}

interface ChessBoardProps {
  fen: string;
  orientation: PieceColor;
  theme: BoardTheme;
  pieceStyle: PieceStyle;
  coordMode: CoordMode;
  animationStyle?: AnimationStyle;
  interactive: boolean;
  canMoveColor?: PieceColor | 'both' | 'none';
  showLegalMoves: boolean;
  allowPremoves: boolean;
  autoQueen: boolean;
  lastMove?: { from: string; to: string } | null;
  lastMoveMeta?: LastMoveMeta | null;
  isCheckmate?: boolean;
  premove?: { from: string; to: string } | null;
  hintArrow?: { from: string; to: string } | null;
  engineArrows?: Array<{ from: string; to: string; rank: number }>;
  hintSquare?: string | null;
  classificationBadge?: { square: string; type: MoveClassification } | null;
  onMove: (from: string, to: string, promotion?: PieceType) => boolean;
  onSetPremove?: (from: string, to: string) => void;
  onClearPremove?: () => void;
}

const ANNOTATION_COLORS: Record<AnnotationColor, string> = {
  red: 'rgba(235, 97, 80, 0.8)',
  green: 'rgba(129, 182, 76, 0.85)',
  blue: 'rgba(82, 168, 232, 0.85)',
  orange: 'rgba(255, 170, 0, 0.85)',
};

const BADGE_STYLE: Record<MoveClassification, { text: string; bg: string; fg: string }> = {
  brilliant: { text: '!!', bg: '#1baca6', fg: '#ffffff' },
  great: { text: '!', bg: '#5c8bb0', fg: '#ffffff' },
  best: { text: '★', bg: '#81b64c', fg: '#ffffff' },
  good: { text: '✓', bg: '#96bc4b', fg: '#ffffff' },
  book: { text: '📖', bg: '#a88865', fg: '#ffffff' },
  inaccuracy: { text: '?!', bg: '#f0c15c', fg: '#262522' },
  mistake: { text: '?', bg: '#e6912c', fg: '#ffffff' },
  blunder: { text: '??', bg: '#ca3431', fg: '#ffffff' },
};

const ANIM_DURATION_MS: Record<AnimationStyle, number> = {
  snappy: 140,
  smooth: 240,
  cinematic: 380,
  bouncy: 360,
  warp: 280,
  float: 320,
  ripple: 300,
  zoom: 220,
  off: 0,
};

function getAnnotationColor(e: React.PointerEvent | React.MouseEvent): AnnotationColor {
  if (e.shiftKey) return 'green';
  if (e.altKey) return 'blue';
  if (e.ctrlKey || e.metaKey) return 'orange';
  return 'red';
}

function isDarkHex(hex: string): boolean {
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  if (full.length !== 6) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  return 0.299 * r + 0.587 * g + 0.114 * b < 132;
}

function getCastlingRookEndpoints(kingFrom: string, kingTo: string): { from: string; to: string } | null {
  if (kingFrom === 'e1' && kingTo === 'g1') return { from: 'h1', to: 'f1' };
  if (kingFrom === 'e1' && kingTo === 'c1') return { from: 'a1', to: 'd1' };
  if (kingFrom === 'e8' && kingTo === 'g8') return { from: 'h8', to: 'f8' };
  if (kingFrom === 'e8' && kingTo === 'c8') return { from: 'a8', to: 'd8' };
  return null;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation,
  theme,
  pieceStyle,
  coordMode,
  animationStyle = 'smooth',
  interactive,
  canMoveColor = 'both',
  showLegalMoves,
  allowPremoves,
  autoQueen,
  lastMove,
  lastMoveMeta,
  isCheckmate = false,
  premove,
  hintArrow,
  engineArrows,
  hintSquare,
  classificationBadge,
  onMove,
  onSetPremove,
  onClearPremove,
}) => {
  const flipped = orientation === 'b';
  const boardRef = useRef<HTMLDivElement>(null);

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [pendingPromo, setPendingPromo] = useState<PendingPromotion | null>(null);
  const [userArrows, setUserArrows] = useState<ArrowAnnotation[]>([]);
  const [userHighlights, setUserHighlights] = useState<SquareHighlight[]>([]);

  // Transient animation states
  const lastDraggedMoveRef = useRef<{ from: string; to: string; time: number } | null>(null);
  const [activeMoveAnim, setActiveMoveAnim] = useState<{
    key: string;
    from: string;
    to: string;
    isKnight: boolean;
    isPromo: boolean;
    rookMove: { from: string; to: string } | null;
  } | null>(null);
  const [captureFx, setCaptureFx] = useState<{
    key: string;
    square: string;
    piece: PieceType;
    color: PieceColor;
  } | null>(null);

  // Dragging state (left-click piece drag)
  const [dragState, setDragState] = useState<{
    from: string;
    piece: { type: PieceType; color: PieceColor };
    startX: number;
    startY: number;
    curX: number;
    curY: number;
    active: boolean;
  } | null>(null);

  // Right-click arrow draw state
  const rightDragStart = useRef<{ square: string; color: AnnotationColor } | null>(null);

  // Clear selection/annotations when FEN changes
  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromo(null);
    setUserArrows([]);
    setUserHighlights([]);
  }, [fen]);

  // Trigger multi-layered piece animations when lastMoveMeta changes
  useEffect(() => {
    if (!lastMoveMeta || animationStyle === 'off') {
      setActiveMoveAnim(null);
      setCaptureFx(null);
      return;
    }

    const dur = ANIM_DURATION_MS[animationStyle];
    const dragged = lastDraggedMoveRef.current;
    const wasJustDragged =
      dragged &&
      dragged.from === lastMoveMeta.from &&
      dragged.to === lastMoveMeta.to &&
      Date.now() - dragged.time < 320;

    if (wasJustDragged) {
      lastDraggedMoveRef.current = null;
    }

    const isCastle =
      Boolean(lastMoveMeta.flags?.includes('k') || lastMoveMeta.flags?.includes('q')) ||
      (lastMoveMeta.piece === 'k' && Math.abs(lastMoveMeta.from.charCodeAt(0) - lastMoveMeta.to.charCodeAt(0)) === 2);

    if (!wasJustDragged) {
      setActiveMoveAnim({
        key: lastMoveMeta.key,
        from: lastMoveMeta.from,
        to: lastMoveMeta.to,
        isKnight: lastMoveMeta.piece === 'n',
        isPromo: Boolean(lastMoveMeta.promotion),
        rookMove: isCastle ? getCastlingRookEndpoints(lastMoveMeta.from, lastMoveMeta.to) : null,
      });
    } else if (isCastle) {
      // Still animate the castling rook even if user dragged the king!
      setActiveMoveAnim({
        key: lastMoveMeta.key,
        from: lastMoveMeta.from,
        to: lastMoveMeta.to,
        isKnight: false,
        isPromo: Boolean(lastMoveMeta.promotion),
        rookMove: getCastlingRookEndpoints(lastMoveMeta.from, lastMoveMeta.to),
      });
    }

    if (lastMoveMeta.captured) {
      const moverColor: PieceColor = lastMoveMeta.color ?? 'w';
      const capturedColor: PieceColor = moverColor === 'w' ? 'b' : 'w';
      const isEp = Boolean(lastMoveMeta.flags?.includes('e'));
      const capSquare = isEp ? `${lastMoveMeta.to[0]}${lastMoveMeta.from[1]}` : lastMoveMeta.to;
      setCaptureFx({
        key: lastMoveMeta.key,
        square: capSquare,
        piece: lastMoveMeta.captured,
        color: capturedColor,
      });
      const fxTimer = window.setTimeout(() => setCaptureFx(null), 350);
      const animTimer = window.setTimeout(() => setActiveMoveAnim(null), dur + 60);
      return () => {
        window.clearTimeout(fxTimer);
        window.clearTimeout(animTimer);
      };
    }

    const animTimer = window.setTimeout(() => setActiveMoveAnim(null), dur + 180);
    return () => window.clearTimeout(animTimer);
  }, [lastMoveMeta?.key, animationStyle]);

  const parsedChess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const turn = parsedChess.turn();
  const isCheck = parsedChess.inCheck();

  // Locate checked king square
  const checkedKingSquare = useMemo(() => {
    if (!isCheck) return null;
    const board = parsedChess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return String.fromCharCode(97 + c) + (8 - r);
        }
      }
    }
    return null;
  }, [parsedChess, isCheck, turn]);

  // Build map of square -> piece
  const pieceMap = useMemo(() => {
    const map = new Map<string, { type: PieceType; color: PieceColor }>();
    const board = parsedChess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p) {
          const sq = String.fromCharCode(97 + c) + (8 - r);
          map.set(sq, { type: p.type, color: p.color });
        }
      }
    }
    return map;
  }, [parsedChess]);

  // Legal destinations for currently selected square
  const legalTargets = useMemo(() => {
    const map = new Map<string, { isCapture: boolean; isPromotion: boolean }>();
    if (!selectedSquare) return map;
    const piece = pieceMap.get(selectedSquare);
    if (!piece) return map;

    if (piece.color === turn) {
      try {
        const moves = parsedChess.moves({ square: selectedSquare as Square, verbose: true });
        for (const m of moves) {
          map.set(m.to, {
            isCapture: Boolean(m.captured),
            isPromotion: Boolean(m.promotion),
          });
        }
      } catch {
        // ignore invalid square
      }
    }
    return map;
  }, [selectedSquare, pieceMap, parsedChess, turn]);

  const canControlPiece = useCallback(
    (pieceColor: PieceColor) => {
      if (!interactive || canMoveColor === 'none') return false;
      if (canMoveColor === 'both') return pieceColor === turn;
      if (pieceColor !== canMoveColor) return false;
      return pieceColor === turn || allowPremoves;
    },
    [interactive, canMoveColor, turn, allowPremoves],
  );

  const clientPointToSquare = useCallback(
    (clientX: number, clientY: number): string | null => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      const col = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
      const row = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
      return coordsToSquare(col, row, flipped);
    },
    [flipped],
  );

  const attemptMove = useCallback(
    (from: string, to: string, wasDragged = false) => {
      if (from === to) return false;
      const movingPiece = pieceMap.get(from);
      if (!movingPiece) return false;

      if (movingPiece.color !== turn) {
        if (allowPremoves && canMoveColor === movingPiece.color && onSetPremove) {
          onSetPremove(from, to);
          setSelectedSquare(null);
          return true;
        }
        return false;
      }

      const legalMoves = parsedChess.moves({ square: from as Square, verbose: true });
      const matching = legalMoves.filter((m) => m.to === to);
      if (matching.length === 0) return false;

      if (wasDragged) {
        lastDraggedMoveRef.current = { from, to, time: Date.now() };
      }

      const isPromo = matching.some((m) => Boolean(m.promotion));
      if (isPromo) {
        if (autoQueen) {
          const ok = onMove(from, to, 'q');
          setSelectedSquare(null);
          return ok;
        }
        setPendingPromo({ from, to, color: movingPiece.color });
        setSelectedSquare(null);
        return true;
      }

      const ok = onMove(from, to);
      setSelectedSquare(null);
      return ok;
    },
    [pieceMap, turn, allowPremoves, canMoveColor, onSetPremove, parsedChess, autoQueen, onMove],
  );

  const handleSquarePointerDown = (e: React.PointerEvent, sq: string) => {
    if (pendingPromo) {
      setPendingPromo(null);
      return;
    }

    if (e.button === 2) {
      e.preventDefault();
      if (premove && onClearPremove) onClearPremove();
      rightDragStart.current = { square: sq, color: getAnnotationColor(e) };
      return;
    }

    if (e.button !== 0) return;

    if (userArrows.length > 0 || userHighlights.length > 0) {
      setUserArrows([]);
      setUserHighlights([]);
    }

    const clickedPiece = pieceMap.get(sq);

    if (selectedSquare && selectedSquare !== sq) {
      const selPiece = pieceMap.get(selectedSquare);
      if (selPiece) {
        if (selPiece.color === turn) {
          const isLegalDest = legalTargets.has(sq);
          if (isLegalDest) {
            attemptMove(selectedSquare, sq, false);
            return;
          }
        } else if (allowPremoves && canMoveColor === selPiece.color) {
          if (!clickedPiece || clickedPiece.color !== selPiece.color) {
            attemptMove(selectedSquare, sq, false);
            return;
          }
        }
      }
    }

    if (clickedPiece && canControlPiece(clickedPiece.color)) {
      if (premove && onClearPremove) onClearPremove();
      setSelectedSquare(sq);
      setDragState({
        from: sq,
        piece: clickedPiece,
        startX: e.clientX,
        startY: e.clientY,
        curX: e.clientX,
        curY: e.clientY,
        active: false,
      });
    } else {
      setSelectedSquare(null);
    }
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const movedEnough = dragState.active || dx * dx + dy * dy > 16;
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              curX: e.clientX,
              curY: e.clientY,
              active: movedEnough,
            }
          : null,
      );
    };

    const handleUp = (e: PointerEvent) => {
      if (dragState.active) {
        const dropSq = clientPointToSquare(e.clientX, e.clientY);
        if (dropSq && dropSq !== dragState.from) {
          attemptMove(dragState.from, dropSq, true);
        }
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragState, clientPointToSquare, attemptMove]);

  const handleBoardPointerUp = (e: React.PointerEvent) => {
    if (e.button === 2 && rightDragStart.current) {
      const start = rightDragStart.current;
      rightDragStart.current = null;
      const endSq = clientPointToSquare(e.clientX, e.clientY);
      if (!endSq) return;

      if (endSq === start.square) {
        setUserHighlights((prev) => {
          const exists = prev.find((h) => h.square === endSq && h.color === start.color);
          if (exists) return prev.filter((h) => !(h.square === endSq && h.color === start.color));
          return [...prev.filter((h) => h.square !== endSq), { square: endSq, color: start.color }];
        });
      } else {
        setUserArrows((prev) => {
          const exists = prev.find(
            (a) => a.from === start.square && a.to === endSq && a.color === start.color,
          );
          if (exists) {
            return prev.filter(
              (a) => !(a.from === start.square && a.to === endSq && a.color === start.color),
            );
          }
          return [
            ...prev.filter((a) => !(a.from === start.square && a.to === endSq)),
            { from: start.square, to: endSq, color: start.color },
          ];
        });
      }
    }
  };

  const renderArrowSvg = (
    from: string,
    to: string,
    color: string,
    key: string,
    opacity = 0.85,
  ) => {
    const c1 = squareToCoords(from, flipped);
    const c2 = squareToCoords(to, flipped);
    const x1 = c1.col * 100 + 50;
    const y1 = c1.row * 100 + 50;
    const x2 = c2.col * 100 + 50;
    const y2 = c2.row * 100 + 50;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const adx = Math.abs(Math.round(dx / 100));
    const ady = Math.abs(Math.round(dy / 100));

    const isKnight = (adx === 1 && ady === 2) || (adx === 2 && ady === 1);
    if (isKnight) {
      const midX = adx === 2 ? x2 : x1;
      const midY = ady === 2 ? y2 : y1;
      const ux = Math.sign(x2 - midX);
      const uy = Math.sign(y2 - midY);
      const endX = x2 - ux * 20;
      const endY = y2 - uy * 20;

      const angle = Math.atan2(y2 - midY, x2 - midX);
      const headLen = 28;
      const headW = 20;
      const p1x = x2;
      const p1y = y2;
      const p2x = x2 - headLen * Math.cos(angle) + headW * Math.sin(angle);
      const p2y = y2 - headLen * Math.sin(angle) - headW * Math.cos(angle);
      const p3x = x2 - headLen * Math.cos(angle) - headW * Math.sin(angle);
      const p3y = y2 - headLen * Math.sin(angle) + headW * Math.cos(angle);

      return (
        <g key={key} opacity={opacity}>
          <polyline
            points={`${x1},${y1} ${midX},${midY} ${endX},${endY}`}
            fill="none"
            stroke={color}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points={`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`} fill={color} />
        </g>
      );
    }

    const len = Math.hypot(dx, dy);
    if (len < 1) return null;
    const ux = dx / len;
    const uy = dy / len;
    const startX = x1 + ux * 14;
    const startY = y1 + uy * 14;
    const lineEndX = x2 - ux * 24;
    const lineEndY = y2 - uy * 24;

    const headLen = 28;
    const headW = 20;
    const p1x = x2;
    const p1y = y2;
    const p2x = x2 - ux * headLen + uy * headW;
    const p2y = y2 - uy * headLen - ux * headW;
    const p3x = x2 - ux * headLen - uy * headW;
    const p3y = y2 - uy * headLen + ux * headW;

    return (
      <g key={key} opacity={opacity}>
        <line
          x1={startX}
          y1={startY}
          x2={lineEndX}
          y2={lineEndY}
          stroke={color}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <polygon points={`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`} fill={color} />
      </g>
    );
  };

  const squares = useMemo(() => {
    const list: Array<{ sq: string; row: number; col: number; isLight: boolean; fileChar: string; rankChar: string }> = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = coordsToSquare(col, row, flipped);
        const fileIdx = sq.charCodeAt(0) - 97;
        const rankNum = parseInt(sq[1], 10);
        const isLight = (fileIdx + rankNum) % 2 === 1;
        list.push({
          sq,
          row,
          col,
          isLight,
          fileChar: sq[0],
          rankChar: sq[1],
        });
      }
    }
    return list;
  }, [flipped]);

  const promoCoords = pendingPromo ? squareToCoords(pendingPromo.to, flipped) : null;
  const outsideFileLabels = flipped
    ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
    : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const outsideRankLabels = flipped
    ? ['1', '2', '3', '4', '5', '6', '7', '8']
    : ['8', '7', '6', '5', '4', '3', '2', '1'];

  const animDurationMs = ANIM_DURATION_MS[animationStyle];

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: coordMode === 'outside' ? '16px 1fr' : '1fr',
          gap: 4,
          alignItems: 'center',
        }}
      >
        {coordMode === 'outside' && (
          <div
            style={{
              display: 'grid',
              gridTemplateRows: 'repeat(8, 1fr)',
              height: 'var(--board-size)',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--text-muted)',
              textAlign: 'center',
            }}
          >
            {outsideRankLabels.map((r) => (
              <div key={r} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {r}
              </div>
            ))}
          </div>
        )}

        {/* 8x8 Board Container */}
        <div
          ref={boardRef}
          onContextMenu={(e) => e.preventDefault()}
          onPointerUp={handleBoardPointerUp}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '1 / 1',
            borderRadius: 5,
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.42)',
            touchAction: 'none',
          }}
        >
          {/* 64 Squares Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gridTemplateRows: 'repeat(8, 1fr)',
              width: '100%',
              height: '100%',
            }}
          >
            {squares.map(({ sq, row, col, isLight, fileChar, rankChar }) => {
              const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
              const isSelected = selectedSquare === sq;
              const isPremoveSq = premove && (premove.from === sq || premove.to === sq);
              const isHintSq = hintSquare === sq;
              const userHl = userHighlights.find((h) => h.square === sq);
              const legalInfo = showLegalMoves ? legalTargets.get(sq) : undefined;
              const piece = pieceMap.get(sq);
              const isBeingDragged = dragState?.active && dragState.from === sq;
              const controllable = piece ? canControlPiece(piece.color) : false;

              let bg = isLight ? theme.light : theme.dark;
              if (isLastMove || isSelected) {
                bg = isLight ? theme.lastMoveLight : theme.lastMoveDark;
              }
              if (isPremoveSq) {
                bg = isLight ? '#d87066' : '#b84c44';
              }
              const bgTexture =
                !isLastMove && !isSelected && !isPremoveSq
                  ? isLight
                    ? theme.textureLight
                    : theme.textureDark
                  : undefined;

              const showRankCoord = coordMode === 'inside' && col === 0;
              const showFileCoord = coordMode === 'inside' && row === 7;
              const coordColor = isLight ? theme.coordLight : theme.coordDark;
              const squareIsDark = isDarkHex(bg);
              const isHintEndpoint =
                Boolean(hintArrow) && (hintArrow!.from === sq || hintArrow!.to === sq);

              // Check if this square's piece should play a slide animation
              let slideStyle: React.CSSProperties | undefined;
              let animClass = '';
              let animKey = '';
              if (activeMoveAnim && animationStyle !== 'off') {
                const isMainDest = activeMoveAnim.to === sq;
                const isRookDest = activeMoveAnim.rookMove?.to === sq;
                if (isMainDest || isRookDest) {
                  const fromSq = isMainDest ? activeMoveAnim.from : activeMoveAnim.rookMove!.from;
                  const cFrom = squareToCoords(fromSq, flipped);
                  const cTo = squareToCoords(sq, flipped);
                  const dxPct = (cFrom.col - cTo.col) * 100;
                  const dyPct = (cFrom.row - cTo.row) * 100;
                  const isKnight = isMainDest && activeMoveAnim.isKnight;

                  slideStyle = {
                    '--dx': `${dxPct}%`,
                    '--dy': `${dyPct}%`,
                    '--arc-scale': isKnight ? '1.18' : '1.05',
                    '--arc-lift': isKnight ? '14px' : '4px',
                    '--anim-ms': `${animDurationMs}ms`,
                  } as React.CSSProperties;
                  animClass =
                    activeMoveAnim.isPromo && isMainDest
                      ? 'piece-promo-anim'
                      : animationStyle === 'bouncy'
                        ? 'piece-bouncy-anim'
                        : animationStyle === 'warp'
                          ? 'piece-warp-anim'
                          : animationStyle === 'cinematic'
                            ? 'piece-cinematic-anim'
                            : animationStyle === 'float'
                              ? 'piece-float-anim'
                              : animationStyle === 'ripple'
                                ? 'piece-ripple-anim'
                                : animationStyle === 'zoom'
                                  ? 'piece-zoom-anim'
                                  : 'piece-slide-anim';
                  animKey = `${activeMoveAnim.key}-${sq}`;
                }
              }

              const isCheckedKingHere = checkedKingSquare === sq;
              const checkAnimClass =
                isCheckedKingHere && isCheckmate
                  ? 'piece-checkmated'
                  : isCheckedKingHere && animationStyle !== 'off'
                    ? 'piece-check-shake'
                    : '';

              return (
                <div
                  key={sq}
                  data-square={sq}
                  onPointerDown={(e) => handleSquarePointerDown(e, sq)}
                  className={controllable ? 'square-controllable' : undefined}
                  style={{
                    position: 'relative',
                    backgroundColor: bg,
                    backgroundImage: bgTexture,
                    cursor: controllable ? 'grab' : 'default',
                  }}
                >
                  {/* User right-click highlight */}
                  {userHl && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: ANNOTATION_COLORS[userHl.color],
                        opacity: 0.65,
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Puzzle hint pulse highlight */}
                  {isHintSq && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        boxShadow: 'inset 0 0 0 4px #ffd166',
                        backgroundColor: 'rgba(255, 209, 102, 0.28)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Hint Arrow endpoint glow */}
                  {isHintEndpoint && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        boxShadow: 'inset 0 0 0 3.5px rgba(250, 204, 21, 0.92)',
                        backgroundColor: 'rgba(250, 204, 21, 0.2)',
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}
                    />
                  )}

                  {/* Checked King radial glow & pulse ring */}
                  {isCheckedKingHere && (
                    <>
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'radial-gradient(circle, rgba(255, 0, 0, 0.9) 0%, rgba(231, 0, 0, 0.55) 45%, rgba(169, 0, 0, 0) 76%)',
                          pointerEvents: 'none',
                        }}
                      />
                      {animationStyle !== 'off' && <div className="check-pulse-ring" />}
                    </>
                  )}

                  {/* Transient landing wave for smooth / cinematic / bouncy / warp moves */}
                  {activeMoveAnim &&
                    activeMoveAnim.to === sq &&
                    animationStyle !== 'off' &&
                    animationStyle !== 'snappy' && (
                      <div
                        key={`land-${activeMoveAnim.key}`}
                        className={`move-land-ring-fx is-${animationStyle}`}
                      />
                    )}

                  {/* Transient capture ghost + radial impact ring */}
                  {captureFx && captureFx.square === sq && (
                    <>
                      <div key={`cap-${captureFx.key}`} className="capture-ghost-fx">
                        <ChessPiece
                          type={captureFx.piece}
                          color={captureFx.color}
                          style={pieceStyle}
                        />
                      </div>
                      <div key={`ring-${captureFx.key}`} className="capture-ring-fx" />
                      <div key={`spark-${captureFx.key}`} className="capture-spark-fx" />
                    </>
                  )}

                  {/* Inside Coordinates */}
                  {showRankCoord && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 2,
                        left: 3,
                        fontSize: 'clamp(9px, 1.3vw, 12px)',
                        fontWeight: 700,
                        color: coordColor,
                        lineHeight: 1,
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}
                    >
                      {rankChar}
                    </span>
                  )}
                  {showFileCoord && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 2,
                        right: 3,
                        fontSize: 'clamp(9px, 1.3vw, 12px)',
                        fontWeight: 700,
                        color: coordColor,
                        lineHeight: 1,
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}
                    >
                      {fileChar}
                    </span>
                  )}

                  {/* Legal Move Marker */}
                  {legalInfo && !legalInfo.isCapture && (
                    <div
                      className="legal-dot"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: '32%',
                        height: '32%',
                        borderRadius: '50%',
                        backgroundColor: squareIsDark
                          ? 'rgba(255, 255, 255, 0.46)'
                          : 'rgba(0, 0, 0, 0.22)',
                        boxShadow: squareIsDark
                          ? '0 0 0 1.5px rgba(0, 0, 0, 0.35)'
                          : 'none',
                        pointerEvents: 'none',
                        zIndex: 3,
                      }}
                    />
                  )}
                  {legalInfo && legalInfo.isCapture && (
                    <div
                      className="legal-capture-ring"
                      style={{
                        position: 'absolute',
                        inset: '5%',
                        borderRadius: '50%',
                        border: squareIsDark
                          ? '5px solid rgba(255, 255, 255, 0.48)'
                          : '5px solid rgba(0, 0, 0, 0.22)',
                        boxShadow: squareIsDark
                          ? 'inset 0 0 0 1px rgba(0, 0, 0, 0.28)'
                          : 'none',
                        pointerEvents: 'none',
                        zIndex: 3,
                      }}
                    />
                  )}

                  {/* Piece */}
                  {piece && (
                    <div
                      key={animKey || `${sq}-${piece.color}${piece.type}`}
                      className={`piece-wrapper ${isSelected ? 'piece-selected' : ''} ${animClass} ${checkAnimClass}`}
                      style={{
                        opacity: isBeingDragged ? 0.24 : 1,
                        ...slideStyle,
                      }}
                    >
                      <ChessPiece type={piece.type} color={piece.color} style={pieceStyle} />
                    </div>
                  )}

                  {/* Review Move Classification Badge */}
                  {classificationBadge && classificationBadge.square === sq && (
                    <div
                      style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: '30%',
                        height: '30%',
                        minWidth: 18,
                        minHeight: 18,
                        borderRadius: '50%',
                        backgroundColor: BADGE_STYLE[classificationBadge.type].bg,
                        color: BADGE_STYLE[classificationBadge.type].fg,
                        fontSize: 'clamp(9px, 1.2vw, 12px)',
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.45)',
                        border: '1.5px solid #262522',
                        zIndex: 12,
                        pointerEvents: 'none',
                      }}
                    >
                      {BADGE_STYLE[classificationBadge.type].text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* SVG Arrow Overlay */}
          {(userArrows.length > 0 || hintArrow || (engineArrows && engineArrows.length > 0)) && (
            <svg
              viewBox="0 0 800 800"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              {engineArrows &&
                engineArrows.map((ea) => {
                  const color =
                    ea.rank === 1
                      ? 'rgba(116, 185, 58, 0.88)'
                      : ea.rank === 2
                        ? 'rgba(116, 185, 58, 0.62)'
                        : 'rgba(116, 185, 58, 0.44)';
                  const c1 = squareToCoords(ea.from, flipped);
                  const c2 = squareToCoords(ea.to, flipped);
                  const x1 = c1.col * 100 + 50;
                  const y1 = c1.row * 100 + 50;
                  const x2 = c2.col * 100 + 50;
                  const y2 = c2.row * 100 + 50;
                  const bx = x1 + (x2 - x1) * 0.54;
                  const by = y1 + (y2 - y1) * 0.54;
                  return (
                    <g key={`eng-${ea.rank}-${ea.from}-${ea.to}`}>
                      {renderArrowSvg(ea.from, ea.to, color, `eng-arr-${ea.rank}`, 1)}
                      <circle
                        cx={bx}
                        cy={by}
                        r={16}
                        fill="#74b93a"
                        stroke="#0d1208"
                        strokeWidth={2.5}
                      />
                      <text
                        x={bx}
                        y={by + 5.5}
                        textAnchor="middle"
                        fontSize={17}
                        fontWeight={900}
                        fill="#0d1208"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {ea.rank}
                      </text>
                    </g>
                  );
                })}
              {hintArrow && (
                <g style={{ filter: 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.65))' }}>
                  {renderArrowSvg(hintArrow.from, hintArrow.to, 'rgba(250, 204, 21, 0.94)', 'hint-arrow', 0.96)}
                </g>
              )}
              {userArrows.map((a, idx) =>
                renderArrowSvg(a.from, a.to, ANNOTATION_COLORS[a.color], `ua-${idx}-${a.from}-${a.to}`),
              )}
            </svg>
          )}

          {/* Promotion Picker Overlay */}
          {pendingPromo && promoCoords && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.35)',
                zIndex: 25,
              }}
              onClick={() => setPendingPromo(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  left: `${promoCoords.col * 12.5}%`,
                  top: promoCoords.row === 0 ? 0 : 'auto',
                  bottom: promoCoords.row === 7 ? 0 : 'auto',
                  width: '12.5%',
                  backgroundColor: '#ffffff',
                  borderRadius: 6,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
                  display: 'flex',
                  flexDirection: promoCoords.row === 0 ? 'column' : 'column-reverse',
                  overflow: 'hidden',
                }}
              >
                {(['q', 'n', 'r', 'b'] as PieceType[]).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => {
                      onMove(pendingPromo.from, pendingPromo.to, pt);
                      setPendingPromo(null);
                    }}
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      border: 'none',
                      background: 'transparent',
                      padding: '8%',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#ebecd0';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <ChessPiece type={pt} color={pendingPromo.color} style={pieceStyle} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {coordMode === 'outside' && <div />}
        {coordMode === 'outside' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--text-muted)',
              textAlign: 'center',
            }}
          >
            {outsideFileLabels.map((f) => (
              <div key={f}>{f}</div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Dragged Piece */}
      {dragState?.active && boardRef.current && (
        <div
          style={{
            position: 'fixed',
            left: dragState.curX,
            top: dragState.curY,
            width: boardRef.current.getBoundingClientRect().width / 8,
            height: boardRef.current.getBoundingClientRect().height / 8,
            transform: 'translate(-50%, -50%) scale(1.14)',
            pointerEvents: 'none',
            zIndex: 9999,
            cursor: 'grabbing',
            filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
          }}
        >
          <ChessPiece
            type={dragState.piece.type}
            color={dragState.piece.color}
            style={pieceStyle}
          />
        </div>
      )}
    </div>
  );
};
