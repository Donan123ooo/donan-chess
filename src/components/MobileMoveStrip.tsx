import React, { useEffect, useRef } from 'react';
import { PanelBottomOpen, Sparkles } from 'lucide-react';
import type { Language, MoveRecord } from '../types/chess';
import { t } from '../i18n/translations';

interface MobileMoveStripProps {
  moves: MoveRecord[];
  viewPly: number;
  lang: Language;
  puzzlePrompt?: string | null;
  statusBanner?: string | null;
  onSelectPly?: (ply: number) => void;
  onOpenDrawer: () => void;
}

export const MobileMoveStrip: React.FC<MobileMoveStripProps> = ({
  moves,
  viewPly,
  lang,
  puzzlePrompt,
  statusBanner,
  onSelectPly,
  onOpenDrawer,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);
  const activeChipRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const chip = activeChipRef.current;
    if (!strip || !chip) return;
    // Adjust horizontal scrollLeft ONLY (never scrollIntoView so viewport never jumps).
    const sRect = strip.getBoundingClientRect();
    const cRect = chip.getBoundingClientRect();
    if (cRect.left < sRect.left) {
      strip.scrollLeft -= sRect.left - cRect.left + 8;
    } else if (cRect.right > sRect.right) {
      strip.scrollLeft += cRect.right - sRect.right + 8;
    }
  }, [viewPly, moves.length]);

  return (
    <div className="mobile-only mobile-move-strip">
      {puzzlePrompt ? (
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 8px',
            fontSize: 12.5,
            fontWeight: 700,
            color: 'var(--text-primary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          <Sparkles size={14} color="#ffd166" style={{ flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{puzzlePrompt}</span>
        </div>
      ) : (
        <div
          ref={stripRef}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '0 6px',
            scrollbarWidth: 'none',
          }}
        >
          {statusBanner ? (
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#ffd166',
                whiteSpace: 'nowrap',
                padding: '0 4px',
              }}
            >
              {statusBanner}
            </span>
          ) : moves.length === 0 ? (
            <span
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                padding: '0 4px',
              }}
            >
              {t(lang, 'startingPosition')}
            </span>
          ) : (
            moves.map((mv, idx) => {
              const isWhite = mv.color === 'w';
              const moveNum = Math.floor(idx / 2) + 1;
              const isActive = viewPly === mv.ply;
              return (
                <button
                  key={mv.ply}
                  ref={isActive ? activeChipRef : undefined}
                  type="button"
                  onClick={() => onSelectPly?.(mv.ply)}
                  style={{
                    flexShrink: 0,
                    border: 'none',
                    borderRadius: 5,
                    padding: '3px 7px',
                    fontSize: 12,
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    background: isActive ? 'var(--accent-soft)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isWhite ? `${moveNum}. ` : ''}
                  {mv.san}
                </button>
              );
            })
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label={t(lang, 'panel')}
        style={{
          flexShrink: 0,
          height: 28,
          padding: '0 9px',
          marginRight: 4,
          borderRadius: 6,
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          fontSize: 11.5,
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          cursor: 'pointer',
        }}
      >
        <PanelBottomOpen size={14} color="var(--accent-green)" />
        <span>{t(lang, 'panel')}</span>
      </button>
    </div>
  );
};
