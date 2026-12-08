import React from 'react';
import { evalToWhitePercent, formatEvalDisplay } from '../utils/chessHelpers';

interface EvalBarProps {
  cp: number;
  mate?: number;
  flipped: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({ cp, mate, flipped }) => {
  const whitePct = evalToWhitePercent(cp, mate);
  const label = formatEvalDisplay(cp, mate);
  const whiteWinning = mate !== undefined ? mate > 0 : cp >= 0;

  return (
    <div
      className="eval-bar-wrap"
      style={{
        width: 28,
        height: 'var(--board-size)',
        background: '#403d39',
        borderRadius: 4,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.35)',
      }}
      title={`Eval: ${label}`}
    >
      {/* Top fill: if not flipped, top is black; if flipped, top is white */}
      <div
        style={{
          height: `${flipped ? whitePct : 100 - whitePct}%`,
          backgroundColor: flipped ? '#f0efe9' : '#262421',
          transition: 'height 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          width: '100%',
        }}
      />
      {/* Bottom fill */}
      <div
        style={{
          flex: 1,
          backgroundColor: flipped ? '#262421' : '#f0efe9',
          width: '100%',
        }}
      />

      {/* Score text placed in winning side */}
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          pointerEvents: 'none',
          ...(whiteWinning
            ? flipped
              ? { top: 5, color: '#262421' }
              : { bottom: 5, color: '#262421' }
            : flipped
              ? { bottom: 5, color: '#f0efe9' }
              : { top: 5, color: '#f0efe9' }),
        }}
      >
        {label}
      </span>
    </div>
  );
};
