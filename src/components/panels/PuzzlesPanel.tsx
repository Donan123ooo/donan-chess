import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { Language, PieceColor, PuzzleItem } from '../../types/chess';
import { PUZZLES } from '../../data/puzzles';
import { t } from '../../i18n/translations';

export type PuzzleStatus = 'solving' | 'correct_step' | 'wrong' | 'solved' | 'revealed';

interface PuzzlesPanelProps {
  lang: Language;
  puzzleIndex: number;
  puzzle: PuzzleItem;
  playerColor: PieceColor;
  status: PuzzleStatus;
  puzzleRating: number;
  streak: number;
  solvedIds: string[];
  ratingDelta: number | null;
  onHint: () => void;
  onShowSolution: () => void;
  onRetry: () => void;
  onNextPuzzle: () => void;
  onSelectPuzzle: (index: number) => void;
}

export const PuzzlesPanel: React.FC<PuzzlesPanelProps> = ({
  lang,
  puzzleIndex,
  puzzle,
  playerColor,
  status,
  puzzleRating,
  streak,
  solvedIds,
  ratingDelta,
  onHint,
  onShowSolution,
  onRetry,
  onNextPuzzle,
  onSelectPuzzle,
}) => {
  const [showList, setShowList] = useState(false);
  const [tierFilter, setTierFilter] = useState<'all' | 'easy' | 'mid' | 'hard' | 'master'>('all');

  const filteredPuzzles = PUZZLES.map((p, idx) => ({ p, idx })).filter(({ p }) => {
    if (tierFilter === 'easy') return p.rating < 1000;
    if (tierFilter === 'mid') return p.rating >= 1000 && p.rating < 1500;
    if (tierFilter === 'hard') return p.rating >= 1500 && p.rating < 1900;
    if (tierFilter === 'master') return p.rating >= 1900;
    return true;
  });
  const solvedPercent = PUZZLES.length > 0 ? Math.round((solvedIds.length / PUZZLES.length) * 100) : 0;

  const colorLabel = playerColor === 'w' ? t(lang, 'white') : t(lang, 'black');

  const bannerConfig = (() => {
    if (status === 'solved') {
      return {
        bg: 'rgba(129, 182, 76, 0.2)',
        border: '#81b64c',
        color: '#b7e887',
        icon: <CheckCircle2 size={20} color="#81b64c" />,
        text: t(lang, 'puzzleSolved'),
      };
    }
    if (status === 'wrong') {
      return {
        bg: 'rgba(202, 52, 49, 0.2)',
        border: '#ca3431',
        color: '#ffb3b1',
        icon: <XCircle size={20} color="#e04f4f" />,
        text: t(lang, 'puzzleWrong'),
      };
    }
    if (status === 'correct_step') {
      return {
        bg: 'rgba(129, 182, 76, 0.16)',
        border: '#81b64c',
        color: '#d4f2b3',
        icon: <CheckCircle2 size={20} color="#81b64c" />,
        text: t(lang, 'puzzleCorrect'),
      };
    }
    if (status === 'revealed') {
      return {
        bg: 'rgba(240, 193, 92, 0.15)',
        border: '#f0c15c',
        color: '#ffe099',
        icon: <Eye size={20} color="#f0c15c" />,
        text: t(lang, 'puzzleFailedHint'),
      };
    }
    return {
      bg: 'var(--bg-surface)',
      border: 'var(--border-subtle)',
      color: 'var(--text-primary)',
      icon: (
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: 4,
            background: playerColor === 'w' ? '#ffffff' : '#1b1a18',
            border: '2px solid rgba(255,255,255,0.4)',
            display: 'inline-block',
          }}
        />
      ),
      text: t(lang, 'findBestMove', { color: colorLabel }),
    };
  })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div
        style={{
          padding: '14px 16px',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 800 }}>{t(lang, 'puzzlesTitle')}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              background: 'var(--bg-surface)',
              padding: '4px 9px',
              borderRadius: 5,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
            title={t(lang, 'puzzleStreak')}
          >
            <Flame size={14} />
            <span>{streak}</span>
          </div>
          <div
            style={{
              background: 'var(--bg-surface)',
              padding: '4px 9px',
              borderRadius: 5,
              fontSize: 12.5,
              fontWeight: 800,
              color: 'var(--accent-green)',
            }}
          >
            {puzzleRating}
            {ratingDelta !== null && ratingDelta !== 0 && (
              <span style={{ marginLeft: 4, color: ratingDelta > 0 ? '#81b64c' : '#e04f4f' }}>
                ({ratingDelta > 0 ? `+${ratingDelta}` : ratingDelta})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Puzzle Details */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Status Banner */}
        <div
          style={{
            background: bannerConfig.bg,
            border: `1px solid ${bannerConfig.border}`,
            borderRadius: 8,
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: bannerConfig.color,
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          {bannerConfig.icon}
          <span>{bannerConfig.text}</span>
        </div>

        {/* Puzzle Metadata */}
        <div
          style={{
            background: 'var(--bg-panel-elevated)',
            borderRadius: 8,
            padding: 12,
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
              {t(lang, 'puzzleNum', { n: puzzleIndex + 1 })} / {PUZZLES.length}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                background: 'var(--bg-input)',
                padding: '2px 8px',
                borderRadius: 4,
                color: '#e6912c',
              }}
            >
              Elo {puzzle.rating}
            </span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>
            {lang === 'vi' ? puzzle.titleVi : puzzle.titleEn}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {puzzle.themes.map((th) => (
              <span
                key={th}
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  background: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  padding: '3px 8px',
                  borderRadius: 4,
                }}
              >
                {th}
              </span>
            ))}
          </div>
        </div>

        {/* Solved Progress Bar */}
        <div
          style={{
            background: 'var(--bg-panel-elevated)',
            borderRadius: 8,
            border: '1px solid var(--border-subtle)',
            padding: '8px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 700 }}>
            <span style={{ color: 'var(--text-secondary)' }}>
              {t(lang, 'solvedProgress', { done: solvedIds.length, total: PUZZLES.length })}
            </span>
            <span style={{ color: 'var(--accent-green)' }}>{solvedPercent}%</span>
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 99,
              background: 'rgba(255,255,255,0.08)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${solvedPercent}%`,
                height: '100%',
                background: 'var(--accent-green)',
                borderRadius: 99,
                transition: 'width 240ms ease',
              }}
            />
          </div>
        </div>

        {/* Collapsible Puzzle Library */}
        <div
          style={{
            background: 'var(--bg-panel-elevated)',
            borderRadius: 8,
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span>
              {t(lang, 'puzzleList')} ({solvedIds.length}/{PUZZLES.length})
            </span>
            {showList ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showList && (
            <div style={{ borderTop: '1px solid var(--border-subtle)', padding: 6 }}>
              {/* Difficulty filter chips */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 4,
                  marginBottom: 8,
                }}
              >
                {(
                  [
                    { id: 'all', label: t(lang, 'puzzleAll') },
                    { id: 'easy', label: '<1000' },
                    { id: 'mid', label: '1000-1499' },
                    { id: 'hard', label: '1500-1899' },
                    { id: 'master', label: '1900+' },
                  ] as const
                ).map((chip) => {
                  const active = tierFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setTierFilter(chip.id)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 999,
                        border: active ? '1px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                        background: active ? 'var(--accent-soft)' : 'var(--bg-panel-header)',
                        color: active ? '#fff' : 'var(--text-secondary)',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  maxHeight: 220,
                  overflowY: 'auto',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 6,
                }}
              >
                {filteredPuzzles.map(({ p, idx }) => {
                  const isSolved = solvedIds.includes(p.id);
                  const isCurrent = idx === puzzleIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      title={`${lang === 'vi' ? p.titleVi : p.titleEn} (${p.rating})`}
                      onClick={() => onSelectPuzzle(idx)}
                      style={{
                        height: 34,
                        borderRadius: 5,
                        border: isCurrent
                          ? '2px solid var(--accent-green)'
                          : '1px solid var(--border-subtle)',
                        background: isSolved
                          ? 'var(--accent-soft)'
                          : isCurrent
                            ? 'var(--bg-hover)'
                            : 'var(--bg-panel-header)',
                        color: 'var(--text-primary)',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      #{idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div
        style={{
          padding: 12,
          background: 'var(--bg-panel-header)',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {status === 'solved' || status === 'revealed' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 44, fontSize: 13.5 }}
              onClick={onRetry}
            >
              <RotateCcw size={15} />
              <span>{t(lang, 'retryPuzzle')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-primary"
              style={{ height: 44, fontSize: 15 }}
              onClick={onNextPuzzle}
            >
              <span>{t(lang, 'nextPuzzle')}</span>
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 40, fontSize: 13 }}
              onClick={onHint}
            >
              <Lightbulb size={15} color="#ffd166" />
              <span>{t(lang, 'hint')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 40, fontSize: 12, whiteSpace: 'nowrap', padding: '0 8px' }}
              onClick={onShowSolution}
            >
              <Eye size={15} />
              <span>{t(lang, 'showSolution')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 40, fontSize: 13 }}
              onClick={onRetry}
            >
              <RotateCcw size={15} />
              <span>{t(lang, 'retryPuzzle')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
