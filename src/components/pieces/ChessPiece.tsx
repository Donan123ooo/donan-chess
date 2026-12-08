import React from 'react';
import type { PieceColor, PieceStyle, PieceType } from '../../types/chess';

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  style?: PieceStyle;
  className?: string;
}

/**
 * Crisp inline SVG chess pieces modeled after Chess.com's Neo, Classic, and Minimal sets.
 */
export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  style = 'neo',
  className = '',
}) => {
  const isWhite = color === 'w';

  // Palette per piece style
  const fillMain =
    style === 'minimal'
      ? isWhite
        ? '#f4f4f0'
        : '#2b2926'
      : isWhite
        ? '#ffffff'
        : '#2f2d2a';

  const fillAccent =
    style === 'minimal'
      ? isWhite
        ? '#dcdad4'
        : '#1e1c1a'
      : isWhite
        ? '#e5e3de'
        : '#1b1a18';

  const strokeMain = isWhite ? '#23211e' : '#141311';
  const detailStroke = isWhite ? '#23211e' : '#d8d6d0';
  const strokeWidth = style === 'minimal' ? 1.8 : style === 'classic' ? 2.1 : 2.2;

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        filter:
          style === 'neo'
            ? 'drop-shadow(0 1.5px 1.2px rgba(0, 0, 0, 0.28))'
            : style === 'classic'
              ? 'drop-shadow(0 2px 1.5px rgba(0, 0, 0, 0.35))'
              : 'none',
      }}
      aria-hidden="true"
    >
      {type === 'p' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M22.5 9.2c-2.6 0-4.7 2.1-4.7 4.7 0 1.5.7 2.9 1.8 3.7-2.2 1.1-3.6 3.2-3.6 5.6 0 1.4.5 2.7 1.3 3.7-3.4 1.6-6.2 4.8-6.6 9.1h23.6c-.4-4.3-3.2-7.5-6.6-9.1.8-1 1.3-2.3 1.3-3.7 0-2.4-1.4-4.5-3.6-5.6 1.1-.8 1.8-2.2 1.8-3.7 0-2.6-2.1-4.7-4.7-4.7z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          {style !== 'minimal' && (
            <path
              d="M13 34.2h19c.4 1 .7 1.8.8 2.8H12.2c.1-1 .4-1.8.8-2.8z"
              fill={fillAccent}
              stroke={strokeMain}
              strokeWidth={1.6}
            />
          )}
        </g>
      )}

      {type === 'r' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M11 36.5h23v-3.2H11v3.2zm2.5-3.2l1.6-3.2h14.8l1.6 3.2H13.5zm1.8-3.2V17.4l-2.5-2.5V9.5h4.2v2.7h3.5V9.5h4v2.7h3.5V9.5h4.2v5.4l-2.5 2.5v12.7H15.3z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          {style !== 'minimal' && (
            <>
              <path d="M13.2 15h18.6" stroke={detailStroke} strokeWidth={1.5} />
              <path d="M15.3 17.6h14.4" stroke={detailStroke} strokeWidth={1.4} />
              <path d="M15.1 30.1h14.8" stroke={detailStroke} strokeWidth={1.4} />
            </>
          )}
        </g>
      )}

      {type === 'n' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M22 10c10.5 1 16.5 8 16 27H14c0-9 10-6.5 8-18"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <path
            d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <circle cx="15.2" cy="15.6" r="1.2" fill={detailStroke} />
          {style !== 'minimal' && (
            <path
              d="M14 37h24"
              stroke={strokeMain}
              strokeWidth={strokeWidth}
            />
          )}
        </g>
      )}

      {type === 'b' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"
            fill={fillAccent}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <path
            d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <circle cx="22.5" cy="8" r="2.4" fill={fillMain} stroke={strokeMain} strokeWidth={strokeWidth} />
          {style !== 'minimal' && (
            <>
              <path d="M17.5 26h10M15 30h15" stroke={detailStroke} strokeWidth={1.5} />
              <path d="M22.5 15.5v5M20 18h5" stroke={detailStroke} strokeWidth={1.6} />
            </>
          )}
        </g>
      )}

      {type === 'q' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <circle cx="6.5" cy="12" r="2.2" fill={fillMain} stroke={strokeMain} strokeWidth={1.8} />
          <circle cx="14" cy="9" r="2.2" fill={fillMain} stroke={strokeMain} strokeWidth={1.8} />
          <circle cx="22.5" cy="7.5" r="2.3" fill={fillMain} stroke={strokeMain} strokeWidth={1.8} />
          <circle cx="31" cy="9" r="2.2" fill={fillMain} stroke={strokeMain} strokeWidth={1.8} />
          <circle cx="38.5" cy="12" r="2.2" fill={fillMain} stroke={strokeMain} strokeWidth={1.8} />
          <path
            d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <path
            d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          {style !== 'minimal' && (
            <>
              <path d="M11.5 30c3.5-1 18.5-1 22 0" stroke={detailStroke} strokeWidth={1.4} />
              <path d="M12 33.5c6-1 15-1 21 0" stroke={detailStroke} strokeWidth={1.4} />
            </>
          )}
        </g>
      )}

      {type === 'k' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M22.5 11.63V6M20 8h5" stroke={strokeMain} strokeWidth={2.4} />
          <path
            d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          <path
            d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"
            fill={fillMain}
            stroke={strokeMain}
            strokeWidth={strokeWidth}
          />
          {style !== 'minimal' && (
            <>
              <path d="M11.5 30c5.5-3 15.5-3 21 0" stroke={detailStroke} strokeWidth={1.5} />
              <path d="M11.5 33.5c5.5-3 15.5-3 21 0" stroke={detailStroke} strokeWidth={1.5} />
              <path d="M11.5 37c5.5-3 15.5-3 21 0" stroke={detailStroke} strokeWidth={1.5} />
            </>
          )}
        </g>
      )}
    </svg>
  );
};
