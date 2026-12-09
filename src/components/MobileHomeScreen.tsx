import React from 'react';
import {
  BarChart3,
  Contrast,
  Cpu,
  Crown,
  Globe,
  GraduationCap,
  Info,
  Puzzle,
  Settings,
  Sprout,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Language, OnlineUserSummary, PieceColor, PieceStyle, PieceType } from '../types/chess';
import { t } from '../i18n/translations';
import { ChessPiece } from './pieces/ChessPiece';

interface MobileHomeScreenProps {
  lang: Language;
  pieceStyle: PieceStyle;
  soundEnabled: boolean;
  onlineCount: number;
  gamesCount: number;
  solvedCount: number;
  totalPuzzles: number;
  onlineUser: OnlineUserSummary | null;
  onClose: () => void;
  onOpenOnline: () => void;
  onOpenBots: () => void;
  onOpenFriends: () => void;
  onOpenPuzzles: () => void;
  onOpenLearn: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: () => void;
  onToggleSound: () => void;
  onCycleTheme: () => void;
}

const BACKDROP_PIECES: Record<string, { type: PieceType; color: PieceColor }> = {
  '0,0': { type: 'r', color: 'b' },
  '0,1': { type: 'n', color: 'b' },
  '0,2': { type: 'b', color: 'b' },
  '0,3': { type: 'q', color: 'b' },
  '0,4': { type: 'k', color: 'b' },
  '0,5': { type: 'b', color: 'b' },
  '0,7': { type: 'r', color: 'b' },
  '1,0': { type: 'p', color: 'b' },
  '1,1': { type: 'p', color: 'b' },
  '1,2': { type: 'p', color: 'b' },
  '1,3': { type: 'p', color: 'b' },
  '1,5': { type: 'p', color: 'b' },
  '1,6': { type: 'p', color: 'b' },
  '1,7': { type: 'p', color: 'b' },
  '2,5': { type: 'n', color: 'b' },
  '3,4': { type: 'p', color: 'b' },
  '4,4': { type: 'p', color: 'w' },
  '5,2': { type: 'n', color: 'w' },
  '6,0': { type: 'p', color: 'w' },
  '6,1': { type: 'p', color: 'w' },
  '6,2': { type: 'p', color: 'w' },
  '6,3': { type: 'p', color: 'w' },
  '6,5': { type: 'p', color: 'w' },
  '6,6': { type: 'p', color: 'w' },
  '6,7': { type: 'p', color: 'w' },
  '7,0': { type: 'r', color: 'w' },
  '7,1': { type: 'n', color: 'w' },
  '7,2': { type: 'b', color: 'w' },
  '7,3': { type: 'q', color: 'w' },
  '7,4': { type: 'k', color: 'w' },
  '7,5': { type: 'b', color: 'w' },
  '7,7': { type: 'r', color: 'w' },
};

const OwlMascot: React.FC = () => (
  <svg viewBox="0 0 64 64" width={46} height={46} style={{ flexShrink: 0 }} aria-hidden="true">
    {/* Ears */}
    <polygon points="15,20 20,8 28,17" fill="#4f94d4" />
    <polygon points="49,20 44,8 36,17" fill="#4f94d4" />
    {/* Outer body */}
    <ellipse cx="32" cy="36" rx="20" ry="22" fill="#4f94d4" />
    {/* Wings */}
    <ellipse cx="14" cy="38" rx="5.5" ry="12" transform="rotate(14 14 38)" fill="#3b7bb8" />
    <ellipse cx="50" cy="38" rx="5.5" ry="12" transform="rotate(-14 50 38)" fill="#3b7bb8" />
    {/* White belly */}
    <ellipse cx="32" cy="42" rx="12.5" ry="13.5" fill="#f1f5f9" />
    {/* Subtle chest feathers */}
    <path d="M27 38 Q32 41 37 38 M26 44 Q32 47 38 44" stroke="#cbd5e1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Eye masks */}
    <circle cx="24.5" cy="24" r="8.2" fill="#f8fafc" />
    <circle cx="39.5" cy="24" r="8.2" fill="#f8fafc" />
    {/* Pupils */}
    <circle cx="25.5" cy="24" r="4" fill="#0f172a" />
    <circle cx="38.5" cy="24" r="4" fill="#0f172a" />
    <circle cx="26.8" cy="22.5" r="1.4" fill="#ffffff" />
    <circle cx="39.8" cy="22.5" r="1.4" fill="#ffffff" />
    {/* Beak */}
    <polygon points="29,28 35,28 32,34" fill="#fbbf24" />
    {/* Feet */}
    <ellipse cx="25" cy="57" rx="4.2" ry="2.2" fill="#f59e0b" />
    <ellipse cx="39" cy="57" rx="4.2" ry="2.2" fill="#f59e0b" />
  </svg>
);

export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  lang,
  pieceStyle,
  soundEnabled,
  onlineCount,
  gamesCount,
  solvedCount,
  totalPuzzles,
  onlineUser,
  onClose,
  onOpenOnline,
  onOpenBots,
  onOpenFriends,
  onOpenPuzzles,
  onOpenLearn,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenProfile,
  onOpenAdmin,
  onOpenAuth,
  onToggleSound,
  onCycleTheme,
}) => {
  const progressPct = totalPuzzles > 0 ? Math.min(100, Math.round((solvedCount / totalPuzzles) * 100)) : 0;

  return (
    <div className="mobile-home-overlay" role="dialog" aria-label="Donan Chess Mobile Home">
      {/* Top Row: Elo/Streak Pill (+ Admin pill) | Center Knight Circle | Close X */}
      <div className="mobile-home-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="mobile-home-badge-pill"
            onClick={onlineUser?.isRegistered ? onOpenProfile : onOpenAuth}
          >
            <Sprout size={15} color="#f6c436" />
            <span>{onlineUser?.isRegistered ? onlineUser.ratings.rapid : solvedCount}</span>
          </button>

          {onlineUser?.isAdmin && (
            <button
              type="button"
              className="mobile-home-admin-pill"
              onClick={onOpenAdmin}
              title={t(lang, 'navAdmin')}
            >
              <Crown size={11} />
              <span>ADMIN</span>
            </button>
          )}
        </div>

        <div className="mobile-home-knight-crest">
          <div style={{ width: 42, height: 42 }}>
            <ChessPiece type="n" color="w" style={pieceStyle} />
          </div>
        </div>

        <button
          type="button"
          className="mobile-home-close-btn"
          onClick={onClose}
          aria-label={t(lang, 'close')}
        >
          <X size={21} />
        </button>
      </div>

      {/* Hero Title */}
      <div className="mobile-home-hero-text">
        <h1 className="mobile-home-title">DONAN CHESS!</h1>
        <p className="mobile-home-subtitle">{t(lang, 'mobileHeroSubtitle')}</p>
      </div>

      {/* Atmospheric Center Chessboard Backdrop */}
      <div className="mobile-home-board-stage" onClick={onClose} role="button" tabIndex={0}>
        <div className="mobile-home-board-bg" aria-hidden="true">
          {Array.from({ length: 64 }).map((_, idx) => {
            const r = Math.floor(idx / 8);
            const c = idx % 8;
            const isLight = (r + c) % 2 === 0;
            const piece = BACKDROP_PIECES[`${r},${c}`];
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  background: isLight ? 'rgba(130, 152, 174, 0.34)' : 'rgba(42, 61, 80, 0.56)',
                }}
              >
                {piece && (
                  <div style={{ position: 'absolute', inset: '8%', opacity: 0.42 }}>
                    <ChessPiece type={piece.type} color={piece.color} style="minimal" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="mobile-home-stats-strip">
        <button
          type="button"
          className="mobile-home-util-btn"
          onClick={onCycleTheme}
          title={t(lang, 'quickTheme')}
        >
          <Contrast size={17} />
        </button>

        <div className="mobile-home-stats-numbers">
          <span>
            <strong>{gamesCount.toLocaleString()}</strong> {t(lang, 'mobileGamesStat')}
          </span>
          <span>
            <strong>{onlineCount.toLocaleString()}</strong> {t(lang, 'mobileOnlineStat')}
          </span>
        </div>

        <button
          type="button"
          className="mobile-home-util-btn"
          onClick={onToggleSound}
          title={t(lang, 'soundEffects')}
        >
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>

      {/* 2x2 Action Grid */}
      <div className="mobile-home-grid">
        <button type="button" className="mobile-home-tile" onClick={onOpenOnline}>
          <Globe size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileOnlineLine1')}</span>
            <span>{t(lang, 'mobileTileOnlineLine2')}</span>
          </span>
        </button>

        <button type="button" className="mobile-home-tile" onClick={onOpenBots}>
          <Cpu size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileBotLine1')}</span>
            <span>{t(lang, 'mobileTileBotLine2')}</span>
          </span>
        </button>

        <button type="button" className="mobile-home-tile" onClick={onOpenFriends}>
          <Users size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileFriendLine1')}</span>
            <span>{t(lang, 'mobileTileFriendLine2')}</span>
          </span>
        </button>

        <button type="button" className="mobile-home-tile" onClick={onOpenPuzzles} style={{ position: 'relative' }}>
          <Puzzle size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTilePuzzleLine1')}</span>
            <span>{t(lang, 'mobileTilePuzzleLine2')}</span>
          </span>
          <Info
            size={14}
            style={{ position: 'absolute', top: 8, right: 8, opacity: 0.48 }}
          />
        </button>
      </div>

      {/* Centered Learning Card with Owl Mascot */}
      <button type="button" className="mobile-home-learn-card" onClick={onOpenLearn}>
        <GraduationCap size={24} style={{ flexShrink: 0, color: '#cbd5e1' }} />
        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#ffffff' }}>
            {t(lang, 'mobileLearnTitle')}
          </div>
          <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
            {t(lang, 'mobileLearnProgress', { done: solvedCount, total: totalPuzzles })}
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 999,
              background: '#0e2840',
              overflow: 'hidden',
              marginTop: 7,
            }}
          >
            <div
              style={{
                width: `${Math.max(8, progressPct)}%`,
                height: '100%',
                borderRadius: 999,
                background: 'linear-gradient(90deg, #60a5fa, #93c5fd)',
              }}
            />
          </div>
        </div>
        <OwlMascot />
      </button>

      {/* Bottom 2 Soft Blue Buttons */}
      <div className="mobile-home-bottom-row">
        <button type="button" className="mobile-home-bottom-btn" onClick={onOpenLeaderboard}>
          <BarChart3 size={20} />
          <span>{t(lang, 'mobileLeaderboardBtn')}</span>
        </button>
        <button type="button" className="mobile-home-bottom-btn" onClick={onOpenSettings}>
          <Settings size={20} />
          <span>{t(lang, 'navSettings')}</span>
        </button>
      </div>
    </div>
  );
};
