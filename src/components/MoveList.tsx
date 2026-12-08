import React, { useEffect, useRef } from 'react';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Flag,
  Handshake,
  Lightbulb,
  Loader2,
  Plus,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import type { Language, MoveClassification, MoveRecord } from '../types/chess';
import { detectOpening } from '../data/openings';
import { t } from '../i18n/translations';

interface MoveListProps {
  moves: MoveRecord[];
  viewPly: number;
  lang: Language;
  onSelectPly: (ply: number) => void;
  onFlipBoard: () => void;
  // Optional active-game controls
  isGameActive?: boolean;
  canHint?: boolean;
  hintLoading?: boolean;
  canTakeback?: boolean;
  takebackDisabled?: boolean;
  confirmResign?: boolean;
  onHint?: () => void;
  onTakeback?: () => void;
  onOfferDraw?: () => void;
  onResign?: () => void;
  onNewGame?: () => void;
}

const CLS_DOT: Record<MoveClassification, { color: string; symbol: string }> = {
  brilliant: { color: '#1baca6', symbol: '!!' },
  great: { color: '#5c8bb0', symbol: '!' },
  best: { color: '#81b64c', symbol: '★' },
  good: { color: '#96bc4b', symbol: '' },
  book: { color: '#a88865', symbol: '📖' },
  inaccuracy: { color: '#f0c15c', symbol: '?!' },
  mistake: { color: '#e6912c', symbol: '?' },
  blunder: { color: '#ca3431', symbol: '??' },
};

const FIGURINE: Record<string, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
};

function formatSanWithFigurine(san: string): string {
  const first = san[0];
  if (FIGURINE[first]) {
    return FIGURINE[first] + san.slice(1);
  }
  return san;
}

export const MoveList: React.FC<MoveListProps> = ({
  moves,
  viewPly,
  lang,
  onSelectPly,
  onFlipBoard,
  isGameActive = false,
  canHint = false,
  hintLoading = false,
  canTakeback = false,
  takebackDisabled = false,
  confirmResign = false,
  onHint,
  onTakeback,
  onOfferDraw,
  onResign,
  onNewGame,
}) => {
  const listContainerRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLDivElement>(null);
  const opening = detectOpening(moves.map((m) => m.san));

  useEffect(() => {
    const container = listContainerRef.current;
    const row = activeRowRef.current;
    if (!container || !row) return;
    // Scroll only the move-list container, never the outer viewport/page.
    const cRect = container.getBoundingClientRect();
    const rRect = row.getBoundingClientRect();
    if (rRect.top < cRect.top) {
      container.scrollTop -= cRect.top - rRect.top + 4;
    } else if (rRect.bottom > cRect.bottom) {
      container.scrollTop += rRect.bottom - cRect.bottom + 4;
    }
  }, [viewPly, moves.length]);

  // Group moves into pairs (White, Black)
  const rows: Array<{ moveNumber: number; white?: MoveRecord; black?: MoveRecord }> = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Opening Header */}
      <div
        style={{
          padding: '8px 12px',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
          fontSize: 12,
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontWeight: 600,
          }}
        >
          {opening ? (
            <>
              <span style={{ color: 'var(--accent-green)', marginRight: 6 }}>{opening.eco}</span>
              {opening.name}
            </>
          ) : (
            t(lang, 'startingPosition')
          )}
        </span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
          {moves.length} {t(lang, 'moves').toLowerCase()}
        </span>
      </div>

      {/* Scrollable 2-Column Move Table */}
      <div
        ref={listContainerRef}
        style={{
          flex: 1,
          minHeight: 140,
          overflowY: 'auto',
          padding: '6px 0',
          background: 'var(--bg-panel)',
        }}
      >
        {rows.length === 0 ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              fontSize: 13,
              padding: 20,
              textAlign: 'center',
            }}
          >
            {t(lang, 'startingPosition')}
          </div>
        ) : (
          rows.map((row, idx) => {
            const isRowHighlighted =
              viewPly === row.white?.ply || viewPly === row.black?.ply;

            return (
              <div
                key={row.moveNumber}
                ref={isRowHighlighted ? activeRowRef : undefined}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '42px 1fr 1fr',
                  alignItems: 'center',
                  padding: '2px 10px',
                  fontSize: 13.5,
                  background: idx % 2 === 1 ? 'var(--border-subtle)' : 'transparent',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }}>
                  {row.moveNumber}.
                </span>

                {/* White Move */}
                {row.white && (
                  <button
                    type="button"
                    onClick={() => onSelectPly(row.white!.ply)}
                    style={{
                      textAlign: 'left',
                      border: 'none',
                      borderRadius: 4,
                      padding: '4px 7px',
                      cursor: 'pointer',
                      fontWeight: viewPly === row.white.ply ? 700 : 600,
                      fontSize: 13.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background:
                        viewPly === row.white.ply ? 'var(--accent-soft)' : 'transparent',
                      color: viewPly === row.white.ply ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span>{formatSanWithFigurine(row.white.san)}</span>
                    {row.white.classification && CLS_DOT[row.white.classification].symbol && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: CLS_DOT[row.white.classification].color,
                        }}
                      >
                        {CLS_DOT[row.white.classification].symbol}
                      </span>
                    )}
                  </button>
                )}

                {/* Black Move */}
                {row.black ? (
                  <button
                    type="button"
                    onClick={() => onSelectPly(row.black!.ply)}
                    style={{
                      textAlign: 'left',
                      border: 'none',
                      borderRadius: 4,
                      padding: '4px 7px',
                      cursor: 'pointer',
                      fontWeight: viewPly === row.black.ply ? 700 : 600,
                      fontSize: 13.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background:
                        viewPly === row.black.ply ? 'var(--accent-soft)' : 'transparent',
                      color: viewPly === row.black.ply ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span>{formatSanWithFigurine(row.black.san)}</span>
                    {row.black.classification && CLS_DOT[row.black.classification].symbol && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: CLS_DOT[row.black.classification].color,
                        }}
                      >
                        {CLS_DOT[row.black.classification].symbol}
                      </span>
                    )}
                  </button>
                ) : (
                  <div />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Navigation & Action Controls */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-panel-header)',
          padding: '8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {/* Ply Navigation Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 34 }}
            onClick={onFlipBoard}
            title={t(lang, 'flipBoard')}
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 34 }}
            disabled={viewPly <= 0}
            onClick={() => onSelectPly(0)}
          >
            <ChevronFirst size={18} />
          </button>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 34 }}
            disabled={viewPly <= 0}
            onClick={() => onSelectPly(Math.max(0, viewPly - 1))}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 34 }}
            disabled={viewPly >= moves.length}
            onClick={() => onSelectPly(Math.min(moves.length, viewPly + 1))}
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 34 }}
            disabled={viewPly >= moves.length}
            onClick={() => onSelectPly(moves.length)}
          >
            <ChevronLast size={18} />
          </button>
        </div>

        {/* Active Game Action Buttons */}
        {(isGameActive || onNewGame) && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {isGameActive && canHint && onHint && (
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ flex: 1, height: 34, fontSize: 12.5 }}
                disabled={hintLoading}
                onClick={onHint}
              >
                {hintLoading ? (
                  <Loader2 size={15} className="animate-spin" color="#ffd166" />
                ) : (
                  <Lightbulb size={15} color="#ffd166" />
                )}
                <span>{t(lang, 'hint')}</span>
              </button>
            )}
            {canTakeback && onTakeback && (
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ flex: 1, height: 34, fontSize: 12.5, whiteSpace: 'nowrap' }}
                disabled={takebackDisabled || moves.length === 0}
                onClick={onTakeback}
                title={`${t(lang, 'takeback')} (Ctrl+Z)`}
              >
                <Undo2 size={15} />
                <span>{t(lang, 'takeback')}</span>
              </button>
            )}
            {isGameActive && onOfferDraw && (
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ flex: 1, height: 34, fontSize: 12.5 }}
                onClick={onOfferDraw}
              >
                <Handshake size={15} />
                <span>{t(lang, 'offerDraw')}</span>
              </button>
            )}
            {isGameActive && onResign && (
              <button
                type="button"
                className="btn-chess-secondary"
                style={{
                  flex: 1,
                  height: 34,
                  fontSize: 12.5,
                  background: confirmResign ? '#b83232' : undefined,
                  color: confirmResign ? '#ffffff' : undefined,
                }}
                onClick={onResign}
              >
                <Flag size={15} />
                <span>{confirmResign ? t(lang, 'confirmResign') : t(lang, 'resign')}</span>
              </button>
            )}
            {!isGameActive && onNewGame && (
              <button
                type="button"
                className="btn-chess-primary"
                style={{ width: '100%', height: 38, fontSize: 14 }}
                onClick={onNewGame}
              >
                <Plus size={17} />
                <span>{t(lang, 'newGame')}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
