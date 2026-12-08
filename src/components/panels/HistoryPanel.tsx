import React, { useState } from 'react';
import { BarChart3, Check, Copy, MinusSquare, PlusSquare, Trash2, XSquare } from 'lucide-react';
import type { Language, SavedGame } from '../../types/chess';
import { t } from '../../i18n/translations';

interface HistoryPanelProps {
  lang: Language;
  games: SavedGame[];
  onReviewGame: (game: SavedGame) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  lang,
  games,
  onReviewGame,
  onClearHistory,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
        <span style={{ fontSize: 18, fontWeight: 800 }}>{t(lang, 'historyTitle')}</span>
        {games.length > 0 && (
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
            onClick={onClearHistory}
          >
            <Trash2 size={13} />
            <span>{t(lang, 'clearHistory')}</span>
          </button>
        )}
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {games.length === 0 ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: 13.5,
              padding: 24,
              lineHeight: 1.5,
            }}
          >
            {t(lang, 'noGamesYet')}
          </div>
        ) : (
          games.map((g) => {
            const isDraw = g.result === '1/2-1/2';
            const playerWon =
              (g.playerColor === 'w' && g.result === '1-0') ||
              (g.playerColor === 'b' && g.result === '0-1');

            const ResultIcon = isDraw ? MinusSquare : playerWon ? PlusSquare : XSquare;
            const iconColor = isDraw ? '#9e9b95' : playerWon ? '#81b64c' : '#e04f4f';

            return (
              <div
                key={g.id}
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 8,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ResultIcon size={20} color={iconColor} style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {g.whiteName} ({g.whiteRating}) vs {g.blackName} ({g.blackRating})
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {g.timeControlLabel} • {Math.ceil(g.moves.length / 2)} {t(lang, 'moves').toLowerCase()} •{' '}
                      {new Date(g.dateIso).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn-chess-primary"
                    style={{ flex: 1, height: 32, fontSize: 12.5 }}
                    onClick={() => onReviewGame(g)}
                  >
                    <BarChart3 size={14} />
                    <span>{t(lang, 'reviewBtn')}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-chess-secondary"
                    style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                    onClick={() => {
                      navigator.clipboard?.writeText(g.pgn).catch(() => {});
                      setCopiedId(g.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    title={t(lang, 'copyPgn')}
                  >
                    {copiedId === g.id ? <Check size={14} color="#81b64c" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
