import React from 'react';
import { BarChart3, Crown, Plus, RotateCw, Undo2, User, X } from 'lucide-react';
import type {
  BotProfile,
  GameResultStatus,
  Language,
  PieceColor,
  TerminationReason,
} from '../types/chess';
import { t } from '../i18n/translations';
import { BotAvatar } from './BotAvatar';

interface GameOverModalProps {
  lang: Language;
  result: GameResultStatus;
  reason: TerminationReason;
  whiteName: string;
  whiteRating?: number;
  blackName: string;
  blackRating?: number;
  playerColor: PieceColor;
  bot?: BotProfile | null;
  ratingDelta?: number;
  moveCount: number;
  canTakeback?: boolean;
  onTakeback?: () => void;
  onGameReview: () => void;
  onRematch: () => void;
  onNewGame: () => void;
  onClose: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  lang,
  result,
  reason,
  whiteName,
  whiteRating,
  blackName,
  blackRating,
  playerColor,
  bot,
  ratingDelta,
  moveCount,
  canTakeback = false,
  onTakeback,
  onGameReview,
  onRematch,
  onNewGame,
  onClose,
}) => {
  const isDraw = result === '1/2-1/2';
  const whiteWon = result === '1-0';
  const blackWon = result === '0-1';

  const playerWon =
    (playerColor === 'w' && whiteWon) || (playerColor === 'b' && blackWon);

  const headerTitle = isDraw
    ? t(lang, 'draw')
    : whiteWon
      ? t(lang, 'whiteWins')
      : t(lang, 'blackWins');

  const headerColor = isDraw ? '#b0ada8' : playerWon ? '#81b64c' : '#e04f4f';

  return (
    <div
      className="cm-modal-backdrop"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(18, 17, 15, 0.72)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 40,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="cm-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 360,
          background: 'var(--bg-panel)',
          color: 'var(--text-primary)',
          borderRadius: 10,
          padding: 0,
          overflow: 'hidden',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.65)',
          border: '1px solid var(--border-strong)',
        }}
      >
        {/* Top Banner */}
        <div
          style={{
            background: 'var(--bg-panel-header)',
            padding: '18px 20px 14px',
            textAlign: 'center',
            position: 'relative',
            borderBottom: `3px solid ${headerColor}`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>

          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>{headerTitle}</div>
          <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 3 }}>
            {t(lang, `reason_${reason}`)} • {Math.ceil(moveCount / 2)} {t(lang, 'moves').toLowerCase()}
          </div>
        </div>

        {/* Players Comparison */}
        <div style={{ padding: '20px 20px 16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              gap: 12,
              marginBottom: 18,
            }}
          >
            {/* White */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    padding: 3,
                    borderRadius: 10,
                    border: whiteWon ? '3px solid #81b64c' : '3px solid transparent',
                    background: '#383633',
                  }}
                >
                  {bot && playerColor === 'b' ? (
                    <BotAvatar bot={bot} size={52} rounded={7} />
                  ) : (
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 7,
                        background: '#e5e3de',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={28} color="#262522" />
                    </div>
                  )}
                </div>
                {whiteWon && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -10,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#81b64c',
                      borderRadius: '50%',
                      padding: 3,
                      display: 'flex',
                    }}
                  >
                    <Crown size={13} color="#ffffff" />
                  </div>
                )}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, textAlign: 'center' }}>{whiteName}</div>
              {whiteRating !== undefined && (
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                  ({whiteRating})
                  {playerColor === 'w' && ratingDelta !== undefined && ratingDelta !== 0 && (
                    <span
                      style={{
                        marginLeft: 4,
                        fontWeight: 800,
                        color: ratingDelta > 0 ? '#81b64c' : '#e04f4f',
                      }}
                    >
                      {ratingDelta > 0 ? `+${ratingDelta}` : ratingDelta}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div style={{ fontSize: 16, fontWeight: 800, color: 'rgba(255,255,255,0.4)' }}>vs</div>

            {/* Black */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    padding: 3,
                    borderRadius: 10,
                    border: blackWon ? '3px solid #81b64c' : '3px solid transparent',
                    background: '#1e1d1b',
                  }}
                >
                  {bot && playerColor === 'w' ? (
                    <BotAvatar bot={bot} size={52} rounded={7} />
                  ) : (
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 7,
                        background: '#2c2a27',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={28} color="#d6d4d0" />
                    </div>
                  )}
                </div>
                {blackWon && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -10,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#81b64c',
                      borderRadius: '50%',
                      padding: 3,
                      display: 'flex',
                    }}
                  >
                    <Crown size={13} color="#ffffff" />
                  </div>
                )}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, textAlign: 'center' }}>{blackName}</div>
              {blackRating !== undefined && (
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
                  ({blackRating})
                  {playerColor === 'b' && ratingDelta !== undefined && ratingDelta !== 0 && (
                    <span
                      style={{
                        marginLeft: 4,
                        fontWeight: 800,
                        color: ratingDelta > 0 ? '#81b64c' : '#e04f4f',
                      }}
                    >
                      {ratingDelta > 0 ? `+${ratingDelta}` : ratingDelta}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Primary Review Button */}
          <button
            type="button"
            className="btn-chess-primary"
            style={{ width: '100%', height: 46, fontSize: 15.5, marginBottom: 10 }}
            onClick={onGameReview}
          >
            <BarChart3 size={18} />
            <span>{t(lang, 'gameReview')}</span>
          </button>

          {/* Secondary Row */}
          <div style={{ display: 'grid', gridTemplateColumns: canTakeback && onTakeback ? '1fr 1fr 1fr' : '1fr 1fr', gap: 8 }}>
            {canTakeback && onTakeback && (
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 40, fontSize: 13 }}
                onClick={onTakeback}
              >
                <Undo2 size={15} />
                <span>{t(lang, 'takeback')}</span>
              </button>
            )}
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 40, fontSize: 13.5 }}
              onClick={onRematch}
            >
              <RotateCw size={15} />
              <span>{t(lang, 'rematch')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 40, fontSize: 13.5 }}
              onClick={onNewGame}
            >
              <Plus size={16} />
              <span>{t(lang, 'newGame')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
