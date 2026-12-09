import React, { useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import type { Language, PieceColor, PieceStyle, PieceType } from '../types/chess';
import type { ConnectionState } from '../online/client';
import { TIME_CONTROLS } from '../data/themes';
import { t } from '../i18n/translations';
import { ChessPiece } from './pieces/ChessPiece';

interface MatchmakingOverlayProps {
  lang: Language;
  pieceStyle: PieceStyle;
  timeControlId: string;
  isRated: boolean;
  connectionState: ConnectionState;
  onlineCount: number;
  onCancel: () => void;
}

type SparseBoard = Record<string, { type: PieceType; color: PieceColor }>;

const CURATED_POSITIONS: SparseBoard[] = [
  // Frame 1: Sicilian / Open center middlegame
  {
    '0,2': { type: 'b', color: 'b' },
    '0,6': { type: 'k', color: 'b' },
    '1,0': { type: 'p', color: 'b' },
    '1,1': { type: 'p', color: 'b' },
    '1,5': { type: 'p', color: 'b' },
    '1,6': { type: 'p', color: 'b' },
    '2,2': { type: 'n', color: 'b' },
    '2,4': { type: 'p', color: 'b' },
    '3,3': { type: 'n', color: 'b' },
    '3,4': { type: 'p', color: 'w' },
    '4,2': { type: 'b', color: 'w' },
    '5,5': { type: 'n', color: 'w' },
    '6,0': { type: 'p', color: 'w' },
    '6,1': { type: 'p', color: 'w' },
    '6,5': { type: 'p', color: 'w' },
    '6,6': { type: 'p', color: 'w' },
    '6,7': { type: 'p', color: 'w' },
    '7,3': { type: 'q', color: 'w' },
    '7,6': { type: 'k', color: 'w' },
  },
  // Frame 2: Rook & Knight activity in center
  {
    '0,5': { type: 'r', color: 'b' },
    '1,2': { type: 'p', color: 'b' },
    '1,4': { type: 'b', color: 'b' },
    '2,5': { type: 'p', color: 'b' },
    '2,6': { type: 'k', color: 'b' },
    '3,3': { type: 'n', color: 'b' },
    '4,4': { type: 'p', color: 'w' },
    '5,2': { type: 'r', color: 'b' },
    '5,3': { type: 'r', color: 'w' },
    '6,0': { type: 'k', color: 'w' },
    '6,3': { type: 'n', color: 'b' },
    '6,5': { type: 'p', color: 'w' },
    '6,6': { type: 'p', color: 'w' },
    '7,6': { type: 'b', color: 'w' },
  },
  // Frame 3: King & Pawn endgame tension
  {
    '1,7': { type: 'r', color: 'w' },
    '2,2': { type: 'p', color: 'b' },
    '3,3': { type: 'k', color: 'w' },
    '4,2': { type: 'p', color: 'b' },
    '5,5': { type: 'b', color: 'w' },
    '5,6': { type: 'n', color: 'w' },
    '6,1': { type: 'p', color: 'w' },
    '7,4': { type: 'k', color: 'b' },
  },
  // Frame 4: Double Bishop & Queen attack
  {
    '0,5': { type: 'r', color: 'b' },
    '1,4': { type: 'n', color: 'w' },
    '1,6': { type: 'r', color: 'w' },
    '2,4': { type: 'n', color: 'w' },
    '3,6': { type: 'q', color: 'w' },
    '4,2': { type: 'b', color: 'b' },
    '4,3': { type: 'b', color: 'w' },
    '4,5': { type: 'r', color: 'b' },
    '5,2': { type: 'k', color: 'b' },
    '6,1': { type: 'b', color: 'w' },
  },
  // Frame 5: Central control setup
  {
    '0,3': { type: 'q', color: 'b' },
    '0,4': { type: 'k', color: 'b' },
    '1,4': { type: 'p', color: 'b' },
    '2,2': { type: 'n', color: 'b' },
    '2,5': { type: 'n', color: 'b' },
    '3,3': { type: 'b', color: 'b' },
    '4,3': { type: 'p', color: 'w' },
    '4,4': { type: 'p', color: 'w' },
    '5,2': { type: 'n', color: 'w' },
    '5,5': { type: 'n', color: 'w' },
    '6,6': { type: 'p', color: 'w' },
    '7,4': { type: 'k', color: 'w' },
  },
];

const CHESS_TIPS_VI = [
  'Kiểm soát trung tâm, nơi quân của bạn có nhiều chỗ hơn.',
  'Phát triển Mã và Tượng sớm trước khi mở cuộc tấn công.',
  'Nhập thành sớm để đưa Vua vào vị trí an toàn.',
  'Đặt Xe trên các cột mở hoặc nửa mở để tăng áp lực.',
  'Tránh di chuyển Hậu quá sớm khi các quân khác chưa ra trận.',
  'Luôn kiểm tra các đòn chiếu, ăn quân và đe dọa của đối thủ.',
  'Kết nối hai Xe trên hàng cuối để phối hợp phòng thủ và phản công.',
];

const CHESS_TIPS_EN = [
  'Control the center, where your pieces have more room to maneuver.',
  'Develop your Knights and Bishops early before launching an attack.',
  'Castle early to tuck your King away safely.',
  'Place your Rooks on open or half-open files to maximize pressure.',
  'Avoid bringing your Queen out too early in the opening.',
  'Always look for checks, captures, and threats on every move.',
  'Connect your Rooks on the back rank to coordinate offense and defense.',
];

export const MatchmakingOverlay: React.FC<MatchmakingOverlayProps> = ({
  lang,
  pieceStyle,
  timeControlId,
  isRated,
  connectionState,
  onlineCount,
  onCancel,
}) => {
  const [boardIdx, setBoardIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const boardTimer = window.setInterval(() => {
      setBoardIdx((prev) => (prev + 1) % CURATED_POSITIONS.length);
    }, 1800);
    const tipTimer = window.setInterval(() => {
      setTipIdx((prev) => prev + 1);
    }, 4500);
    return () => {
      window.clearInterval(boardTimer);
      window.clearInterval(tipTimer);
    };
  }, []);

  const tc = TIME_CONTROLS.find((item) => item.id === timeControlId);
  const tcDisplay = tc?.label || timeControlId || '10 min';
  const tips = lang === 'vi' ? CHESS_TIPS_VI : CHESS_TIPS_EN;
  const activeTip = tips[tipIdx % tips.length];
  const boardMap = CURATED_POSITIONS[boardIdx];

  return (
    <div
      className="cm-queue-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'modeOnline')}
    >
      <div className="cm-queue-card">
        {/* Top-center overlapping Knight crest */}
        <div className="cm-queue-crest" aria-hidden="true">
          <div style={{ width: 40, height: 40 }}>
            <ChessPiece type="n" color="w" style={pieceStyle} />
          </div>
        </div>

        {/* Animated misty 8x8 board */}
        <div key={boardIdx} className="cm-queue-board cm-preview-pop" aria-hidden="true">
          {Array.from({ length: 64 }).map((_, idx) => {
            const r = Math.floor(idx / 8);
            const c = idx % 8;
            const isLight = (r + c) % 2 === 0;
            const piece = boardMap[`${r},${c}`];
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  background: isLight ? '#d8c5a3' : '#9b8264',
                }}
              >
                {piece && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: '8%',
                      opacity: 0.72,
                      transition: 'opacity 0.35s ease',
                    }}
                  >
                    <ChessPiece type={piece.type} color={piece.color} style={pieceStyle} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mode & time control details */}
        <div className="cm-queue-meta">
          <span className="cm-queue-mode-label">{t(lang, 'gameModeLabel')}</span>
          <div className="cm-queue-time">{tcDisplay}</div>
          <div className="cm-queue-subpill">
            <span>{isRated ? t(lang, 'ratedMatchLabel') : t(lang, 'casualMatchLabel')}</span>
            <span>•</span>
            <span>{onlineCount} online</span>
          </div>
        </div>

        {/* Waiting status & sweeping bar */}
        <div className="cm-queue-status">
          {connectionState !== 'connected'
            ? t(lang, 'connectingServerQueue')
            : t(lang, 'pleaseWaitQueue')}
        </div>

        <div className="cm-queue-bar-track" aria-hidden="true">
          <div className="cm-queue-bar-fill" />
        </div>

        <button type="button" className="cm-queue-cancel-btn" onClick={onCancel}>
          {t(lang, 'cancelBtn')}
        </button>
      </div>

      {/* Bottom rotating Chess Tip card */}
      <div className="cm-queue-tip-card">
        <div className="cm-queue-tip-icon" aria-hidden="true">
          <Lightbulb size={22} color="#a8d2f8" />
        </div>
        <p key={tipIdx} className="cm-queue-tip-text cm-tip-fade">{activeTip}</p>
      </div>
    </div>
  );
};
