import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Cpu,
  FileText,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type {
  EngineAnalysisResult,
  GameReviewSummary,
  Language,
  MoveClassification,
  MoveRecord,
} from '../../types/chess';
import { t } from '../../i18n/translations';
import { formatEvalDisplay } from '../../utils/chessHelpers';
import { MoveList } from '../MoveList';

interface AnalysisPanelProps {
  lang: Language;
  fen: string;
  pgn: string;
  moves: MoveRecord[];
  viewPly: number;
  engineEnabled: boolean;
  engineResult: EngineAnalysisResult | null;
  reviewSummary: GameReviewSummary | null;
  reviewProgress: { done: number; total: number } | null;
  onToggleEngine: () => void;
  onRunReview: () => void;
  onSelectPly: (ply: number) => void;
  onFlipBoard: () => void;
  onResetBoard: () => void;
  onPlayEngineMove?: (uci: string) => void;
  onLoadFen: (fen: string) => boolean;
  onLoadPgn: (pgn: string) => boolean;
}

const SUMMARY_TYPES: Array<{ key: MoveClassification; badge: string; color: string }> = [
  { key: 'brilliant', badge: '!!', color: '#1baca6' },
  { key: 'great', badge: '!', color: '#5c8bb0' },
  { key: 'best', badge: '★', color: '#81b64c' },
  { key: 'book', badge: '📖', color: '#a88865' },
  { key: 'inaccuracy', badge: '?!', color: '#f0c15c' },
  { key: 'mistake', badge: '?', color: '#e6912c' },
  { key: 'blunder', badge: '??', color: '#ca3431' },
];

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  lang,
  fen,
  pgn,
  moves,
  viewPly,
  engineEnabled,
  engineResult,
  reviewSummary,
  reviewProgress,
  onToggleEngine,
  onRunReview,
  onSelectPly,
  onFlipBoard,
  onResetBoard,
  onPlayEngineMove,
  onLoadFen,
  onLoadPgn,
}) => {
  const [tab, setTab] = useState<'moves' | 'review' | 'io'>('moves');
  const [fenInput, setFenInput] = useState('');
  const [pgnInput, setPgnInput] = useState('');
  const [ioError, setIoError] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(null), 1500);
  };

  // Build SVG points for Advantage Graph
  const renderEvalGraph = () => {
    if (!reviewSummary || reviewSummary.evals.length < 2) return null;
    const pts = reviewSummary.evals;
    const width = 340;
    const height = 74;
    const midY = height / 2;

    const toY = (cp: number, mate?: number) => {
      const eff = mate !== undefined ? (mate > 0 ? 1000 : -1000) : Math.max(-800, Math.min(800, cp));
      const norm = eff / 800; // -1..+1
      return midY - norm * (midY - 4);
    };

    const coords = pts.map((pt, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * width;
      const y = toY(pt.cp, pt.mate);
      return { x, y, ply: pt.ply };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${width},${midY} L0,${midY} Z`;
    const activeCoord = coords.find((c) => c.ply === viewPly);

    return (
      <div
        style={{
          background: '#1e1d1b',
          borderRadius: 6,
          padding: '8px 10px',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
          {t(lang, 'evalGraph')}
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 74, cursor: 'pointer', display: 'block', background: '#262421', borderRadius: 4 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const idx = Math.round(ratio * (pts.length - 1));
            onSelectPly(pts[idx].ply);
          }}
        >
          <line x1={0} y1={midY} x2={width} y2={midY} stroke="rgba(255,255,255,0.16)" strokeWidth={1} />
          <path d={areaPath} fill="rgba(255,255,255,0.22)" />
          <path d={linePath} fill="none" stroke="#81b64c" strokeWidth={2} />
          {activeCoord && (
            <>
              <line
                x1={activeCoord.x}
                y1={0}
                x2={activeCoord.x}
                y2={height}
                stroke="#ffd166"
                strokeWidth={1.5}
                strokeDasharray="3 2"
              />
              <circle cx={activeCoord.x} cy={activeCoord.y} r={3.5} fill="#ffd166" />
            </>
          )}
        </svg>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header + Engine Toggle */}
      <div
        style={{
          padding: '10px 14px',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span style={{ fontSize: 16.5, fontWeight: 800 }}>{t(lang, 'analysisTitle')}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{
              height: 30,
              padding: '0 10px',
              fontSize: 12,
              background: engineEnabled ? 'var(--accent-green-shadow)' : 'var(--bg-surface)',
              color: engineEnabled ? '#ffffff' : 'var(--text-primary)',
            }}
            onClick={onToggleEngine}
          >
            <Cpu size={14} />
            <span>{engineEnabled ? t(lang, 'engineOn') : t(lang, 'engineOff')}</span>
          </button>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 30, padding: '0 8px' }}
            onClick={onResetBoard}
            title={t(lang, 'resetBoard')}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Live Engine MultiPV Lines */}
      {engineEnabled && (
        <div
          style={{
            padding: '8px 12px',
            background: 'var(--bg-input)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: 'var(--accent-green)',
                background: 'var(--accent-soft)',
                padding: '2px 7px',
                borderRadius: 999,
                letterSpacing: '0.02em',
              }}
            >
              {engineResult?.engineName || 'Stockfish 10 WASM'}
            </span>
            <span style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>
              {t(lang, 'depthLabel')} {engineResult?.depth ?? 0}
              {engineResult?.nodes ? ` • ${Math.round(engineResult.nodes / 1000)}k nodes` : ''}
            </span>
          </div>

          {engineResult?.lines && engineResult.lines.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {engineResult.lines.slice(0, 3).map((line) => {
                const whiteWinning = line.mate !== undefined ? line.mate > 0 : line.cp >= 0;
                const firstUci = line.pv[0];
                return (
                  <button
                    key={line.multipv}
                    type="button"
                    onClick={() => firstUci && onPlayEngineMove?.(firstUci)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: line.multipv === 1 ? 'var(--bg-panel-elevated)' : 'transparent',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 5,
                      padding: '4px 6px',
                      cursor: firstUci && onPlayEngineMove ? 'pointer' : 'default',
                      textAlign: 'left',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      style={{
                        minWidth: 44,
                        textAlign: 'center',
                        padding: '2px 5px',
                        borderRadius: 4,
                        fontWeight: 800,
                        fontSize: 11.5,
                        flexShrink: 0,
                        background: whiteWinning ? '#ffffff' : '#383633',
                        color: whiteWinning ? '#1e1d1b' : '#ffffff',
                      }}
                    >
                      {formatEvalDisplay(line.cp, line.mate)}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        minWidth: 0,
                        fontSize: 12,
                        fontWeight: line.multipv === 1 ? 700 : 500,
                        color: line.multipv === 1 ? 'var(--text-primary)' : 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {line.pvSan.length ? line.pvSan.join(' ') : '...'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  minWidth: 44,
                  textAlign: 'center',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontWeight: 800,
                  fontSize: 12,
                  background:
                    engineResult && (engineResult.mate ? engineResult.mate > 0 : engineResult.cp >= 0)
                      ? '#ffffff'
                      : '#383633',
                  color:
                    engineResult && (engineResult.mate ? engineResult.mate > 0 : engineResult.cp >= 0)
                      ? '#1e1d1b'
                      : '#ffffff',
                }}
              >
                {engineResult ? formatEvalDisplay(engineResult.cp, engineResult.mate) : '0.0'}
              </span>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {engineResult?.pvSan.length ? engineResult.pvSan.join(' ') : '...'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Sub-tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        {(
          [
            { id: 'moves', label: t(lang, 'moves') },
            { id: 'review', label: t(lang, 'gameReview') },
            { id: 'io', label: 'FEN / PGN' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            style={{
              height: 36,
              border: 'none',
              background: tab === item.id ? 'var(--bg-panel)' : 'transparent',
              color: tab === item.id ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 12.5,
              cursor: 'pointer',
              borderBottom: tab === item.id ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      {tab === 'moves' && (
        <MoveList
          moves={moves}
          viewPly={viewPly}
          lang={lang}
          onSelectPly={onSelectPly}
          onFlipBoard={onFlipBoard}
        />
      )}

      {tab === 'review' && (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <button
            type="button"
            className="btn-chess-primary"
            style={{ width: '100%', height: 42, fontSize: 14 }}
            disabled={moves.length === 0 || Boolean(reviewProgress)}
            onClick={onRunReview}
          >
            {reviewProgress ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>
                  {t(lang, 'reviewRunning', {
                    done: reviewProgress.done,
                    total: reviewProgress.total,
                  })}
                </span>
              </>
            ) : (
              <>
                <BarChart3 size={17} />
                <span>{t(lang, 'runReview')}</span>
              </>
            )}
          </button>

          {renderEvalGraph()}

          {reviewSummary && (
            <>
              {/* Accuracy Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div
                  style={{
                    background: '#f0efe9',
                    color: '#262522',
                    borderRadius: 7,
                    padding: '10px 12px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.7 }}>{t(lang, 'white')}</div>
                  <div style={{ fontSize: 22, fontWeight: 900 }}>{reviewSummary.whiteAccuracy}%</div>
                  <div style={{ fontSize: 11, fontWeight: 600 }}>{t(lang, 'accuracy')}</div>
                </div>
                <div
                  style={{
                    background: '#1e1d1b',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 7,
                    padding: '10px 12px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.65 }}>{t(lang, 'black')}</div>
                  <div style={{ fontSize: 22, fontWeight: 900 }}>{reviewSummary.blackAccuracy}%</div>
                  <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.65 }}>{t(lang, 'accuracy')}</div>
                </div>
              </div>

              {/* Classification Breakdown */}
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 7,
                  padding: 10,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 2 }}>
                  {t(lang, 'moveSummary')}
                </div>
                {SUMMARY_TYPES.map((item) => (
                  <div
                    key={item.key}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '36px 1fr 36px',
                      alignItems: 'center',
                      fontSize: 12.5,
                      padding: '3px 4px',
                    }}
                  >
                    <span style={{ fontWeight: 800, textAlign: 'center' }}>
                      {reviewSummary.counts.w[item.key]}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: item.color,
                          color: item.key === 'inaccuracy' ? '#262522' : '#ffffff',
                          fontSize: 10.5,
                          fontWeight: 900,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.badge}
                      </span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {t(lang, `cls_${item.key}`)}
                      </span>
                    </div>
                    <span style={{ fontWeight: 800, textAlign: 'center' }}>
                      {reviewSummary.counts.b[item.key]}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'io' && (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {copiedMsg && (
            <div
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                background: 'rgba(129, 182, 76, 0.2)',
                color: '#a3d160',
                fontSize: 12.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Check size={14} />
              <span>{copiedMsg}</span>
            </div>
          )}

          {ioError && (
            <div
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                background: 'rgba(202, 52, 49, 0.2)',
                color: '#ffb3b1',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              {ioError}
            </div>
          )}

          {/* FEN Section */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
              FEN
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <input
                type="text"
                readOnly
                value={fen}
                style={{
                  flex: 1,
                  height: 32,
                  background: 'var(--bg-input)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 5,
                  padding: '0 8px',
                  fontSize: 11.5,
                }}
              />
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                onClick={() => handleCopy(fen, t(lang, 'copied'))}
              >
                <Copy size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                placeholder="rnbqkbnr/pppppppp/..."
                style={{
                  flex: 1,
                  height: 32,
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 5,
                  padding: '0 8px',
                  fontSize: 12,
                }}
              />
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                onClick={() => {
                  const ok = onLoadFen(fenInput.trim());
                  setIoError(ok ? null : t(lang, 'invalidFen'));
                  if (ok) setFenInput('');
                }}
              >
                <Upload size={13} />
                <span>{t(lang, 'loadFen')}</span>
              </button>
            </div>
          </div>

          {/* PGN Section */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 4,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                PGN
              </span>
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
                onClick={() => handleCopy(pgn, t(lang, 'copied'))}
              >
                <FileText size={12} />
                <span>{t(lang, 'copyPgn')}</span>
              </button>
            </div>
            <textarea
              value={pgnInput}
              onChange={(e) => setPgnInput(e.target.value)}
              placeholder={t(lang, 'pastePgnPlaceholder')}
              rows={5}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
                borderRadius: 6,
                padding: 8,
                fontSize: 12,
                resize: 'vertical',
              }}
            />
            <button
              type="button"
              className="btn-chess-primary"
              style={{ width: '100%', height: 36, fontSize: 13, marginTop: 6 }}
              onClick={() => {
                const ok = onLoadPgn(pgnInput.trim());
                setIoError(ok ? null : t(lang, 'invalidPgn'));
                if (ok) {
                  setPgnInput('');
                  setTab('moves');
                }
              }}
            >
              {t(lang, 'loadPgn')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
