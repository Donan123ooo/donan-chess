import React, { useId } from 'react';
import type { PieceColor, PieceStyle, PieceType } from '../../types/chess';

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  style?: PieceStyle;
  className?: string;
}

/**
 * Crisp inline SVG chess pieces supporting 8 distinct visual themes:
 * Neo, Classic, Minimal, Royal 3D, Cyber Neon, Carved Wood, Crystal, and 8-Bit Retro Pixel.
 */
export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  style = 'neo',
  className = '',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const isWhite = color === 'w';
  const mainGradId = `pc-main-${uid}`;
  const accentGradId = `pc-acc-${uid}`;

  // Palette per piece style
  let fillMain = isWhite ? '#ffffff' : '#2f2d2a';
  let fillAccent = isWhite ? '#e5e3de' : '#1b1a18';
  let strokeMain = isWhite ? '#23211e' : '#141311';
  let detailStroke = isWhite ? '#23211e' : '#d8d6d0';
  let strokeWidth = 2.2;
  let svgFilter: string | undefined = 'drop-shadow(0 1.5px 1.2px rgba(0, 0, 0, 0.28))';

  if (style === 'minimal') {
    fillMain = isWhite ? '#f4f4f0' : '#2b2926';
    fillAccent = isWhite ? '#dcdad4' : '#1e1c1a';
    strokeWidth = 1.8;
    svgFilter = undefined;
  } else if (style === 'classic') {
    fillMain = isWhite ? '#fbf6e9' : '#35312c';
    fillAccent = isWhite ? '#e8dcc0' : '#1e1b18';
    strokeMain = isWhite ? '#2c241b' : '#120f0c';
    detailStroke = isWhite ? '#2c241b' : '#e0d3b8';
    strokeWidth = 2.1;
    svgFilter = 'drop-shadow(0 2px 1.5px rgba(0, 0, 0, 0.35))';
  } else if (style === 'royal') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#7c5310' : '#f6c436';
    detailStroke = isWhite ? '#9c6c18' : '#fde68a';
    strokeWidth = 2.05;
    svgFilter = isWhite
      ? 'drop-shadow(0 2px 2.5px rgba(124, 83, 16, 0.42))'
      : 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.65))';
  } else if (style === 'neon') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#38f8ff' : '#ff4db8';
    detailStroke = isWhite ? '#a5faff' : '#ff9ee0';
    strokeWidth = 2.15;
    svgFilter = isWhite
      ? 'drop-shadow(0 0 3.5px rgba(56, 248, 255, 0.72))'
      : 'drop-shadow(0 0 3.5px rgba(255, 77, 184, 0.72))';
  } else if (style === 'wood') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#4b2a10' : '#1b0b03';
    detailStroke = isWhite ? '#78461c' : '#dba265';
    strokeWidth = 2.1;
    svgFilter = 'drop-shadow(0 2px 2px rgba(28, 12, 4, 0.45))';
  } else if (style === 'crystal') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#0284c7' : '#c4b5fd';
    detailStroke = isWhite ? '#0369a1' : '#a5b4fc';
    strokeWidth = 1.9;
    svgFilter = isWhite
      ? 'drop-shadow(0 2px 3px rgba(14, 165, 233, 0.35))'
      : 'drop-shadow(0 2px 4px rgba(129, 140, 248, 0.5))';
  } else if (style === 'pixel') {
    fillMain = isWhite ? '#f8fafc' : '#1e293b';
    fillAccent = isWhite ? '#cbd5e1' : '#0f172a';
    strokeMain = isWhite ? '#0f172a' : '#f8fafc';
    detailStroke = isWhite ? '#64748b' : '#94a3b8';
    strokeWidth = 2;
    svgFilter = 'drop-shadow(2px 2px 0px rgba(0, 0, 0, 0.38))';
  } else if (style === 'emerald') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#0f5132' : '#6ee7b7';
    detailStroke = isWhite ? '#15803d' : '#a7f3d0';
    strokeWidth = 2.05;
    svgFilter = isWhite
      ? 'drop-shadow(0 2px 2.5px rgba(6, 95, 70, 0.4))'
      : 'drop-shadow(0 0 5px rgba(52, 211, 153, 0.55))';
  } else if (style === 'onyx') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#3a3d46' : '#c9ced8';
    detailStroke = isWhite ? '#8a7a45' : '#f6c436';
    strokeWidth = 2.05;
    svgFilter = 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.55))';
  } else if (style === 'glacier') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#0e7490' : '#67e8f9';
    detailStroke = isWhite ? '#0891b2' : '#a5f3fc';
    strokeWidth = 1.95;
    svgFilter = isWhite
      ? 'drop-shadow(0 2px 3px rgba(14, 116, 144, 0.3))'
      : 'drop-shadow(0 0 5px rgba(103, 232, 249, 0.5))';
  } else if (style === 'sakura') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#9d3c62' : '#f9a8c8';
    detailStroke = isWhite ? '#be185d' : '#fbcfe8';
    strokeWidth = 2;
    svgFilter = isWhite
      ? 'drop-shadow(0 2px 2.5px rgba(157, 60, 98, 0.35))'
      : 'drop-shadow(0 0 5px rgba(244, 114, 182, 0.5))';
  } else if (style === 'stone3d') {
    fillMain = `url(#${mainGradId})`;
    fillAccent = `url(#${accentGradId})`;
    strokeMain = isWhite ? '#6d6252' : '#0e0e0d';
    detailStroke = isWhite ? '#8a7c66' : '#75756f';
    strokeWidth = 2.2;
    svgFilter = isWhite
      ? 'drop-shadow(0 3px 2.6px rgba(56, 46, 32, 0.5))'
      : 'drop-shadow(0 3px 3px rgba(0, 0, 0, 0.62))';
  }

  const renderPixelPiece = () => {
    const pxOutline = isWhite ? '#111827' : '#020617';
    const pxFill = isWhite ? '#f8fafc' : '#262b38';
    const pxShade = isWhite ? '#cbd5e1' : '#111520';
    const pxHi = isWhite ? '#ffffff' : '#64748b';
    const pxEye = isWhite ? '#111827' : '#f8fafc';

    // Crisp block silhouettes on 45x45 grid (stepped pixels)
    if (type === 'p') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="17" y="9" width="11" height="9" fill={pxOutline} />
          <rect x="19" y="11" width="7" height="5" fill={pxFill} />
          <rect x="19" y="11" width="3" height="2" fill={pxHi} />
          <rect x="15" y="18" width="15" height="4" fill={pxOutline} />
          <rect x="17" y="19" width="11" height="2" fill={pxShade} />
          <rect x="16" y="22" width="13" height="7" fill={pxOutline} />
          <rect x="18" y="22" width="9" height="6" fill={pxFill} />
          <rect x="12" y="29" width="21" height="4" fill={pxOutline} />
          <rect x="14" y="30" width="17" height="2" fill={pxFill} />
          <rect x="9" y="33" width="27" height="6" fill={pxOutline} />
          <rect x="11" y="35" width="23" height="2" fill={pxShade} />
        </g>
      );
    }

    if (type === 'r') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="10" y="8" width="6" height="5" fill={pxOutline} />
          <rect x="19" y="8" width="7" height="5" fill={pxOutline} />
          <rect x="29" y="8" width="6" height="5" fill={pxOutline} />
          <rect x="10" y="13" width="25" height="6" fill={pxOutline} />
          <rect x="12" y="10" width="2" height="5" fill={pxFill} />
          <rect x="21" y="10" width="3" height="5" fill={pxFill} />
          <rect x="31" y="10" width="2" height="5" fill={pxFill} />
          <rect x="12" y="15" width="21" height="2" fill={pxHi} />
          <rect x="13" y="19" width="19" height="12" fill={pxOutline} />
          <rect x="15" y="19" width="15" height="11" fill={pxFill} />
          <rect x="15" y="20" width="4" height="9" fill={pxHi} />
          <rect x="26" y="20" width="4" height="9" fill={pxShade} />
          <rect x="9" y="31" width="27" height="8" fill={pxOutline} />
          <rect x="11" y="33" width="23" height="4" fill={pxShade} />
        </g>
      );
    }

    if (type === 'n') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="17" y="7" width="8" height="4" fill={pxOutline} />
          <rect x="14" y="10" width="15" height="5" fill={pxOutline} />
          <rect x="10" y="14" width="22" height="7" fill={pxOutline} />
          <rect x="7" y="18" width="12" height="6" fill={pxOutline} />
          <rect x="16" y="19" width="17" height="12" fill={pxOutline} />
          <rect x="19" y="9" width="4" height="3" fill={pxFill} />
          <rect x="16" y="12" width="11" height="4" fill={pxFill} />
          <rect x="9" y="16" width="21" height="5" fill={pxFill} />
          <rect x="9" y="20" width="8" height="2" fill={pxShade} />
          <rect x="18" y="21" width="13" height="10" fill={pxFill} />
          <rect x="27" y="17" width="4" height="14" fill={pxShade} />
          <rect x="13" y="15" width="3" height="3" fill={pxEye} />
          <rect x="10" y="31" width="26" height="8" fill={pxOutline} />
          <rect x="12" y="33" width="22" height="4" fill={pxShade} />
        </g>
      );
    }

    if (type === 'b') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="20" y="6" width="5" height="4" fill={pxOutline} />
          <rect x="21" y="7" width="3" height="2" fill={pxHi} />
          <rect x="16" y="10" width="13" height="5" fill={pxOutline} />
          <rect x="13" y="15" width="19" height="12" fill={pxOutline} />
          <rect x="18" y="12" width="9" height="4" fill={pxFill} />
          <rect x="15" y="16" width="15" height="10" fill={pxFill} />
          <rect x="21" y="17" width="3" height="7" fill={pxEye} />
          <rect x="19" y="19" width="7" height="2" fill={pxEye} />
          <rect x="14" y="27" width="17" height="5" fill={pxOutline} />
          <rect x="16" y="28" width="13" height="3" fill={pxShade} />
          <rect x="9" y="32" width="27" height="7" fill={pxOutline} />
          <rect x="11" y="34" width="23" height="3" fill={pxFill} />
        </g>
      );
    }

    if (type === 'q') {
      return (
        <g shapeRendering="crispEdges">
          <rect x="7" y="9" width="4" height="4" fill={pxOutline} />
          <rect x="14" y="7" width="4" height="4" fill={pxOutline} />
          <rect x="21" y="6" width="4" height="4" fill={pxOutline} />
          <rect x="28" y="7" width="4" height="4" fill={pxOutline} />
          <rect x="34" y="9" width="4" height="4" fill={pxOutline} />
          <rect x="9" y="13" width="27" height="15" fill={pxOutline} />
          <rect x="11" y="14" width="3" height="12" fill={pxFill} />
          <rect x="16" y="14" width="4" height="12" fill={pxHi} />
          <rect x="22" y="14" width="4" height="12" fill={pxFill} />
          <rect x="28" y="14" width="5" height="12" fill={pxShade} />
          <rect x="12" y="28" width="21" height="4" fill={pxOutline} />
          <rect x="14" y="29" width="17" height="2" fill={pxShade} />
          <rect x="9" y="32" width="27" height="7" fill={pxOutline} />
          <rect x="11" y="34" width="23" height="3" fill={pxFill} />
        </g>
      );
    }

    // King
    return (
      <g shapeRendering="crispEdges">
        <rect x="21" y="5" width="3" height="7" fill={pxOutline} />
        <rect x="18" y="7" width="9" height="3" fill={pxOutline} />
        <rect x="22" y="6" width="1" height="5" fill={pxHi} />
        <rect x="15" y="12" width="15" height="5" fill={pxOutline} />
        <rect x="17" y="14" width="11" height="2" fill={pxFill} />
        <rect x="8" y="17" width="29" height="14" fill={pxOutline} />
        <rect x="10" y="19" width="10" height="10" fill={pxFill} />
        <rect x="21" y="19" width="4" height="10" fill={pxHi} />
        <rect x="26" y="19" width="9" height="10" fill={pxShade} />
        <rect x="10" y="31" width="25" height="8" fill={pxOutline} />
        <rect x="12" y="33" width="21" height="4" fill={pxFill} />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        filter: svgFilter,
      }}
      aria-hidden="true"
    >
      <defs>
        {style === 'royal' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#fffbec' : '#414658'} />
              <stop offset="52%" stopColor={isWhite ? '#f5db8c' : '#212533'} />
              <stop offset="100%" stopColor={isWhite ? '#cfa034' : '#0d0f17'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#f3d177' : '#2a2f40'} />
              <stop offset="100%" stopColor={isWhite ? '#b9831a' : '#090b12'} />
            </linearGradient>
          </>
        )}
        {style === 'neon' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#14334d' : '#3d0e37'} />
              <stop offset="100%" stopColor={isWhite ? '#071422' : '#140415'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#164e63' : '#581c87'} />
              <stop offset="100%" stopColor={isWhite ? '#082032' : '#2e0830'} />
            </linearGradient>
          </>
        )}
        {style === 'wood' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#fcefd6' : '#7b4120'} />
              <stop offset="55%" stopColor={isWhite ? '#e2ba80' : '#532710'} />
              <stop offset="100%" stopColor={isWhite ? '#be8b48' : '#2e1206'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#d7aa6c' : '#5e2f16'} />
              <stop offset="100%" stopColor={isWhite ? '#a57234' : '#240d04'} />
            </linearGradient>
          </>
        )}
        {style === 'crystal' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#ffffff' : '#818cf8'} />
              <stop offset="50%" stopColor={isWhite ? '#e0f2fe' : '#4338ca'} />
              <stop offset="100%" stopColor={isWhite ? '#7dd3fc' : '#1e1b4b'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#bae6fd' : '#6366f1'} />
              <stop offset="100%" stopColor={isWhite ? '#38bdf8' : '#312e81'} />
            </linearGradient>
          </>
        )}
        {style === 'emerald' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#ffffff' : '#0b3b2e'} />
              <stop offset="52%" stopColor={isWhite ? '#d1fae5' : '#052e24'} />
              <stop offset="100%" stopColor={isWhite ? '#6ee7b7' : '#021a14'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#a7f3d0' : '#0f5c47'} />
              <stop offset="100%" stopColor={isWhite ? '#34d399' : '#062b21'} />
            </linearGradient>
          </>
        )}
        {style === 'onyx' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#ffffff' : '#34373f'} />
              <stop offset="52%" stopColor={isWhite ? '#e6e8ec' : '#191b21'} />
              <stop offset="100%" stopColor={isWhite ? '#b9bdc6' : '#07080b'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#d5d8de' : '#23252b'} />
              <stop offset="100%" stopColor={isWhite ? '#a9adb6' : '#0a0b0e'} />
            </linearGradient>
          </>
        )}
        {style === 'glacier' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#ffffff' : '#1b3b4d'} />
              <stop offset="50%" stopColor={isWhite ? '#e0f7ff' : '#0b2533'} />
              <stop offset="100%" stopColor={isWhite ? '#9ee7ff' : '#04121b'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#cffafe' : '#0e4d63'} />
              <stop offset="100%" stopColor={isWhite ? '#67e8f9' : '#082c3c'} />
            </linearGradient>
          </>
        )}
        {style === 'stone3d' && (
          <>
            <linearGradient id={mainGradId} x1="0.15" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#fffdf6' : '#555552'} />
              <stop offset="48%" stopColor={isWhite ? '#efe8d9' : '#363634'} />
              <stop offset="100%" stopColor={isWhite ? '#c9bfab' : '#171716'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#f7f1e4' : '#434341'} />
              <stop offset="100%" stopColor={isWhite ? '#b7ab94' : '#101010'} />
            </linearGradient>
          </>
        )}
        {style === 'sakura' && (
          <>
            <linearGradient id={mainGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#ffffff' : '#3d1f2b'} />
              <stop offset="50%" stopColor={isWhite ? '#ffe4ef' : '#24101a'} />
              <stop offset="100%" stopColor={isWhite ? '#f9a8c8' : '#12070d'} />
            </linearGradient>
            <linearGradient id={accentGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWhite ? '#fbcfe8' : '#5c2436'} />
              <stop offset="100%" stopColor={isWhite ? '#f472b6' : '#2a0f18'} />
            </linearGradient>
          </>
        )}
      </defs>

      {style === 'pixel' ? (
        renderPixelPiece()
      ) : (
        <>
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
              <circle cx="15.2" cy="15.6" r="1.25" fill={detailStroke} />
              {style !== 'minimal' && (
                <path d="M14 37h24" stroke={strokeMain} strokeWidth={strokeWidth} />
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
        </>
      )}
    </svg>
  );
};
