import React from 'react';
import { Clock, Cpu, Shield, User } from 'lucide-react';
import type { BotProfile, PieceColor, PieceStyle, PieceType, UserAvatar } from '../types/chess';
import { formatClock } from '../utils/chessHelpers';
import { BotAvatar } from './BotAvatar';
import { UserAvatarBadge } from './UserAvatarBadge';
import { ChessPiece } from './pieces/ChessPiece';

interface PlayerBarProps {
  name: string;
  rating?: number;
  flag?: string;
  avatar?: UserAvatar;
  isBot?: boolean;
  bot?: BotProfile;
  color: PieceColor;
  pieceStyle: PieceStyle;
  capturedPieces: PieceType[];
  materialAdvantage: number;
  clockMs: number | null; // null for unlimited
  isActiveTurn: boolean;
  isThinking?: boolean;
  quote?: string | null;
  onDismissQuote?: () => void;
  className?: string;
  rightActions?: React.ReactNode;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  name,
  rating,
  flag,
  avatar,
  isBot,
  bot,
  color,
  pieceStyle,
  capturedPieces,
  materialAdvantage,
  clockMs,
  isActiveTurn,
  isThinking,
  quote,
  onDismissQuote,
  className = '',
  rightActions,
}) => {
  const isLowTime = clockMs !== null && clockMs > 0 && clockMs < 20_000;
  const capturedPieceColor: PieceColor = color === 'w' ? 'b' : 'w';

  return (
    <div
      className={`player-bar ${isActiveTurn ? 'is-active-turn' : ''} ${isThinking ? 'is-thinking' : ''} ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        minHeight: 44,
        padding: '2px 0',
        position: 'relative',
      }}
    >
      {/* Left: Avatar + Name + Captured */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <div className="player-bar-avatar" style={{ flexShrink: 0, display: 'flex', position: 'relative' }}>
          {isBot && bot ? (
            <>
              <span className="desktop-only">
                <BotAvatar bot={bot} size={38} rounded={6} />
              </span>
              <span className={`mobile-only mobile-cm-bot-crest ${isThinking ? 'is-thinking' : ''}`}>
                <Cpu size={24} color="#0e2235" />
              </span>
            </>
          ) : avatar ? (
            <>
              <UserAvatarBadge avatar={avatar} size={38} rounded={6} />
              {flag && (
                <span className="mobile-only mobile-cm-avatar-flag" aria-hidden="true">
                  {flag}
                </span>
              )}
            </>
          ) : (
            <div
              className="mobile-cm-fallback-avatar"
              style={{
                width: 38,
                height: 38,
                borderRadius: 6,
                background: color === 'w' ? 'var(--bg-surface)' : 'var(--bg-panel-header)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <User size={20} color={color === 'w' ? 'var(--text-primary)' : 'var(--text-muted)'} />
              {flag && (
                <span className="mobile-only mobile-cm-avatar-flag" aria-hidden="true">
                  {flag}
                </span>
              )}
            </div>
          )}
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="player-bar-name-row" style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'nowrap', minWidth: 0 }}>
            <span
              style={{
                fontWeight: 700,
                fontSize: 14,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {name}
            </span>
            {rating !== undefined && (
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 700, flexShrink: 0 }}>
                ({rating})
              </span>
            )}
            {rating !== undefined && !isBot && (
              <Shield size={13} color="#a8d2f8" className="mobile-only" style={{ flexShrink: 0 }} />
            )}
            {flag && <span className="desktop-only" style={{ fontSize: 13.5, lineHeight: 1, flexShrink: 0 }}>{flag}</span>}
            {isThinking && (
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--accent-green-hover)',
                  background: 'var(--accent-soft)',
                  padding: '1px 6px',
                  borderRadius: 4,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                ...
              </span>
            )}
          </div>

          {/* Captured pieces + material lead (strictly single horizontal line) */}
          <div
            className="player-bar-captured-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              minHeight: 17,
              marginTop: 1,
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
            {capturedPieces.length > 0 && (
              <div
                className="player-bar-captured-list"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'nowrap',
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                {capturedPieces.slice(0, 14).map((pt, idx) => (
                  <div
                    key={`${pt}-${idx}`}
                    style={{
                      width: 15,
                      height: 15,
                      flexShrink: 0,
                      marginLeft: idx === 0 ? 0 : -5,
                    }}
                  >
                    <ChessPiece type={pt} color={capturedPieceColor} style={pieceStyle} />
                  </div>
                ))}
              </div>
            )}
            {materialAdvantage > 0 && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  flexShrink: 0,
                }}
              >
                +{materialAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Speech Bubble for Bot */}
      {quote && (
        <div
          className="player-bar-quote"
          onClick={onDismissQuote}
          role={onDismissQuote ? 'button' : undefined}
          style={{
            position: 'relative',
            maxWidth: 210,
            flexShrink: 1,
            background: '#ffffff',
            color: '#262522',
            fontSize: 11.5,
            fontWeight: 600,
            padding: '5px 10px',
            borderRadius: 8,
            boxShadow: '0 4px 14px rgba(0,0,0,0.34)',
            lineHeight: 1.25,
            cursor: onDismissQuote ? 'pointer' : 'default',
          }}
        >
          {quote}
        </div>
      )}

      {/* Right: Mobile Quick Controls & Chess Clock */}
      {rightActions}
      {clockMs !== null && (
        <div
          className="player-bar-clock"
          style={{
            minWidth: 92,
            height: 36,
            padding: '0 10px',
            borderRadius: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: '0.02em',
            flexShrink: 0,
            transition: 'background-color 0.15s ease, color 0.15s ease',
            backgroundColor: isLowTime
              ? isActiveTurn
                ? '#c43333'
                : '#5c2626'
              : isActiveTurn
                ? color === 'w'
                  ? '#ffffff'
                  : '#21201d'
                : 'var(--bg-panel-header)',
            color: isLowTime
              ? '#ffffff'
              : isActiveTurn
                ? color === 'w'
                  ? '#262522'
                  : '#ffffff'
                : 'var(--text-muted)',
            boxShadow: isActiveTurn
              ? '0 2px 8px rgba(0,0,0,0.35)'
              : 'inset 0 0 0 1px var(--border-subtle)',
          }}
        >
          {isActiveTurn && <Clock size={14} strokeWidth={2.5} style={{ opacity: 0.75 }} />}
          <span>{formatClock(clockMs)}</span>
        </div>
      )}
    </div>
  );
};
