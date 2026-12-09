import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Clock,
  Contrast,
  Cpu,
  Crown,
  Globe,
  GraduationCap,
  Info,
  LogIn,
  Puzzle,
  RefreshCw,
  Search,
  Settings,
  Sprout,
  Swords,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  BotChallengeMode,
  ColorChoice,
  Language,
  LeaderboardEntry,
  OnlineUserSummary,
  PieceColor,
  PieceStyle,
  PieceType,
  RatingCategory,
} from '../types/chess';
import { BOTS } from '../data/bots';
import { TIME_CONTROLS } from '../data/themes';
import { t } from '../i18n/translations';
import { ChessPiece } from './pieces/ChessPiece';
import { UserAvatarBadge } from './UserAvatarBadge';

interface MobileHomeScreenProps {
  lang: Language;
  pieceStyle: PieceStyle;
  soundEnabled: boolean;
  onlineCount: number;
  gamesCount: number;
  solvedCount: number;
  totalPuzzles: number;
  onlineUser: OnlineUserSummary | null;
  friends: OnlineUserSummary[];
  searchResults: OnlineUserSummary[];
  leaderboard: LeaderboardEntry[];
  leaderboardCategory: RatingCategory;
  leaderboardLoading?: boolean;
  onClose: () => void;
  onOpenOnline: (timeControlId?: string, rated?: boolean) => void;
  onLaunchBotMatch: (botId: string, color: ColorChoice, mode: BotChallengeMode) => void;
  onOpenLocalTwoPlayer: () => void;
  onOpenPuzzleAt: (index: number) => void;
  onOpenLearn: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onSearchUsers: (q: string) => void;
  onSendFriendRequest: (target: string) => void;
  onChallengeUser: (userId: string) => void;
  onChangeLeaderboardCategory: (cat: RatingCategory) => void;
  onRefreshLeaderboard: (cat: RatingCategory) => void;
  onToggleSound: () => void;
  onCycleTheme: () => void;
}

type HomeSubView = 'none' | 'online-setup' | 'bot-setup' | 'lessons' | 'friends' | 'leaderboard';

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
  <svg viewBox="0 0 64 64" width={46} height={46} className="mobile-home-owl" style={{ flexShrink: 0 }} aria-hidden="true">
    <polygon points="15,20 20,8 28,17" fill="#4f94d4" />
    <polygon points="49,20 44,8 36,17" fill="#4f94d4" />
    <ellipse cx="32" cy="36" rx="20" ry="22" fill="#4f94d4" />
    <ellipse cx="14" cy="38" rx="5.5" ry="12" transform="rotate(14 14 38)" fill="#3b7bb8" />
    <ellipse cx="50" cy="38" rx="5.5" ry="12" transform="rotate(-14 50 38)" fill="#3b7bb8" />
    <ellipse cx="32" cy="42" rx="12.5" ry="13.5" fill="#f1f5f9" />
    <path d="M27 38 Q32 41 37 38 M26 44 Q32 47 38 44" stroke="#cbd5e1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="24.5" cy="24" r="8.2" fill="#f8fafc" />
    <circle cx="39.5" cy="24" r="8.2" fill="#f8fafc" />
    <circle cx="25.5" cy="24" r="4" fill="#0f172a" />
    <circle cx="38.5" cy="24" r="4" fill="#0f172a" />
    <circle cx="26.8" cy="22.5" r="1.4" fill="#ffffff" />
    <circle cx="39.8" cy="22.5" r="1.4" fill="#ffffff" />
    <polygon points="29,28 35,28 32,34" fill="#fbbf24" />
    <ellipse cx="25" cy="57" rx="4.2" ry="2.2" fill="#f59e0b" />
    <ellipse cx="39" cy="57" rx="4.2" ry="2.2" fill="#f59e0b" />
  </svg>
);

const PillSwitch: React.FC<{ checked: boolean; onChange: (val: boolean) => void }> = ({
  checked,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`cm-switch ${checked ? 'is-on' : ''}`}
  >
    <span className="cm-switch-thumb" />
  </button>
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
  friends,
  searchResults,
  leaderboard,
  leaderboardCategory,
  leaderboardLoading = false,
  onClose,
  onOpenOnline,
  onLaunchBotMatch,
  onOpenLocalTwoPlayer,
  onOpenPuzzleAt,
  onOpenLearn,
  onOpenSettings,
  onOpenProfile,
  onOpenAdmin,
  onOpenAuth,
  onSearchUsers,
  onSendFriendRequest,
  onChallengeUser,
  onChangeLeaderboardCategory,
  onRefreshLeaderboard,
  onToggleSound,
  onCycleTheme,
}) => {
  const [subView, setSubView] = useState<HomeSubView>('none');

  // Online modal state
  const [onlineTimeId, setOnlineTimeId] = useState('10+0');
  const [onlineRated, setOnlineRated] = useState(true);

  // Bot modal state
  const [botIdx, setBotIdx] = useState(3);
  const [botColor, setBotColor] = useState<ColorChoice>('random');
  const [botTakeback, setBotTakeback] = useState(true);
  const [botHints, setBotHints] = useState(false);

  // Friends sub-view state
  const [friendQuery, setFriendQuery] = useState('');

  // Leaderboard sub-view state
  const [lbScope, setLbScope] = useState<'vn' | 'world'>('vn');

  useEffect(() => {
    if (subView === 'leaderboard') {
      onRefreshLeaderboard(leaderboardCategory);
    }
  }, [subView, leaderboardCategory, onRefreshLeaderboard]);

  const progressPct = totalPuzzles > 0 ? Math.min(100, Math.round((solvedCount / totalPuzzles) * 100)) : 0;
  const selectedBot = BOTS[botIdx] ?? BOTS[3];
  const crownCount =
    selectedBot.tier === 'master'
      ? 5
      : selectedBot.tier === 'advanced'
        ? 4
        : selectedBot.tier === 'intermediate'
          ? 2
          : 1;

  const friendIds = new Set(friends.map((f) => f.id));

  const LESSONS = [
    { id: 1, titleVi: 'Bàn cờ & Khai cuộc nhanh', titleEn: 'Board & Opening Traps', puzzleStart: 0, threshold: 5 },
    { id: 2, titleVi: 'Chiếu hết 1–2 nước', titleEn: 'Mates in 1–2 Moves', puzzleStart: 10, threshold: 15 },
    { id: 3, titleVi: 'Đòn đôi (Fork) & Tấn công kép', titleEn: 'Forks & Double Attacks', puzzleStart: 25, threshold: 30 },
    { id: 4, titleVi: 'Đòn ghim (Pin) & Xiên (Skewer)', titleEn: 'Pins & Skewers', puzzleStart: 45, threshold: 50 },
    { id: 5, titleVi: 'Chiến thuật Trung cấp', titleEn: 'Intermediate Tactics', puzzleStart: 65, threshold: 70 },
    { id: 6, titleVi: 'Phối hợp Đại kiện tướng', titleEn: 'Master Combinations', puzzleStart: 85, threshold: 95 },
    { id: 7, titleVi: 'Phân tích Stockfish 19 NNUE', titleEn: 'Stockfish 19 NNUE Lab', puzzleStart: -1, threshold: 100 },
  ];

  // Leaderboard computed stats
  const myLbIdx = onlineUser ? leaderboard.findIndex((e) => e.user.id === onlineUser.id) : -1;
  const myElo =
    onlineUser?.ratings?.[leaderboardCategory] ??
    (myLbIdx >= 0 ? leaderboard[myLbIdx].rating : 1000);
  const myRank = myLbIdx >= 0 ? leaderboard[myLbIdx].rank : leaderboard.length > 0 ? leaderboard.length : 1;
  const totalRanked = Math.max(1, leaderboard.length);
  const betterPct =
    leaderboard.length > 1
      ? Math.max(1, Math.min(99, Math.round(((totalRanked - myRank) / (totalRanked - 1)) * 100)))
      : 100;

  return (
    <div className="mobile-home-overlay" role="dialog" aria-label="Donan Chess Mobile Home">
      {/* Top Row */}
      <div className="mobile-home-topbar">
        <button
          type="button"
          className="mobile-home-badge-pill"
          onClick={onlineUser?.isRegistered ? onOpenProfile : () => onOpenAuth('login')}
        >
          <Sprout size={15} color="#f6c436" />
          <span>{onlineUser?.isRegistered ? onlineUser.ratings.rapid : solvedCount}</span>
        </button>

        <div className="mobile-home-knight-crest">
          <div style={{ width: 42, height: 42 }}>
            <ChessPiece type="n" color="w" style={pieceStyle} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
          <button
            type="button"
            className="mobile-home-close-btn"
            onClick={onClose}
            aria-label={t(lang, 'close')}
          >
            <X size={21} />
          </button>
        </div>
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
        <button type="button" className="mobile-home-tile" onClick={() => setSubView('online-setup')}>
          <Globe size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileOnlineLine1')}</span>
            <span>{t(lang, 'mobileTileOnlineLine2')}</span>
          </span>
        </button>

        <button type="button" className="mobile-home-tile" onClick={() => setSubView('bot-setup')}>
          <Cpu size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileBotLine1')}</span>
            <span>{t(lang, 'mobileTileBotLine2')}</span>
          </span>
        </button>

        <button type="button" className="mobile-home-tile" onClick={() => setSubView('friends')}>
          <Users size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTileFriendLine1')}</span>
            <span>{t(lang, 'mobileTileFriendLine2')}</span>
          </span>
        </button>

        <button
          type="button"
          className="mobile-home-tile"
          onClick={() => onOpenPuzzleAt(-1)}
          style={{ position: 'relative' }}
        >
          <Puzzle size={23} className="mobile-home-tile-icon" />
          <span className="mobile-home-tile-text">
            <span>{t(lang, 'mobileTilePuzzleLine1')}</span>
            <span>{t(lang, 'mobileTilePuzzleLine2')}</span>
          </span>
          <Info size={14} style={{ position: 'absolute', top: 8, right: 8, opacity: 0.48 }} />
        </button>
      </div>

      {/* Centered Learning Card */}
      <button type="button" className="mobile-home-learn-card" onClick={() => setSubView('lessons')}>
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
              className="mobile-home-progress-fill"
              style={{
                width: `${Math.max(8, progressPct)}%`,
                height: '100%',
                borderRadius: 999,
                background: 'linear-gradient(90deg, #60a5fa 0%, #bae6fd 50%, #60a5fa 100%)',
              }}
            />
          </div>
        </div>
        <OwlMascot />
      </button>

      {/* Bottom 2 Soft Sky-Blue Buttons */}
      <div className="mobile-home-bottom-row">
        <button type="button" className="mobile-home-bottom-btn" onClick={() => setSubView('leaderboard')}>
          <BarChart3 size={20} />
          <span>{t(lang, 'mobileLeaderboardBtn')}</span>
        </button>
        <button type="button" className="mobile-home-bottom-btn" onClick={onOpenSettings}>
          <Settings size={20} />
          <span>{t(lang, 'navSettings')}</span>
        </button>
      </div>

      {/* =====================================================
          SUB-VIEW 1: ONLINE GAME MODE POPUP ("Chọn chế độ chơi")
          ===================================================== */}
      {subView === 'online-setup' && (
        <div className="cm-modal-backdrop" onClick={() => setSubView('none')}>
          <div className="cm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="cm-modal-header">
              <span>{t(lang, 'chooseGameModeTitle')}</span>
              <button type="button" className="cm-icon-btn" onClick={() => setSubView('none')}>
                <X size={20} />
              </button>
            </div>

            <div className="cm-select-box">
              <div className="cm-clock-icon">
                <Clock size={18} color="#111827" />
              </div>
              <select
                value={onlineTimeId}
                onChange={(e) => setOnlineTimeId(e.target.value)}
                className="cm-select"
              >
                {TIME_CONTROLS.filter((tc) => tc.category !== 'unlimited').map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {t(lang, tc.category)} {tc.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="cm-hint-row">
              <Info size={14} />
              <span>{t(lang, 'timePerPlayerHint')}</span>
            </div>

            <div className="cm-toggle-card">
              <span>{t(lang, 'ratedMatchLabel')}</span>
              <PillSwitch checked={onlineRated} onChange={setOnlineRated} />
            </div>

            <button
              type="button"
              className="cm-primary-sky-btn"
              onClick={() => {
                setSubView('none');
                onOpenOnline(onlineTimeId, onlineRated);
              }}
            >
              {t(lang, 'continueBtn')}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          SUB-VIEW 2: BOT OPTIONS POPUP ("Chọn tùy chọn")
          ===================================================== */}
      {subView === 'bot-setup' && (
        <div className="cm-modal-backdrop" onClick={() => setSubView('none')}>
          <div className="cm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="cm-modal-header">
              <span>{t(lang, 'chooseOptionsTitle')}</span>
              <button type="button" className="cm-icon-btn" onClick={() => setSubView('none')}>
                <X size={20} />
              </button>
            </div>

            {/* 3-Way Color Choice */}
            <div className="cm-color-segmented">
              {(
                [
                  { id: 'w', label: t(lang, 'white'), pieceColor: 'w' as PieceColor },
                  { id: 'random', label: t(lang, 'random'), pieceColor: null },
                  { id: 'b', label: t(lang, 'black'), pieceColor: 'b' as PieceColor },
                ] as const
              ).map((opt) => {
                const active = botColor === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cm-color-opt ${active ? 'is-active' : ''}`}
                    onClick={() => setBotColor(opt.id)}
                  >
                    {opt.pieceColor ? (
                      <div style={{ width: 22, height: 22 }}>
                        <ChessPiece type="p" color={opt.pieceColor} style="minimal" />
                      </div>
                    ) : (
                      <div style={{ display: 'flex', width: 24, height: 22 }}>
                        <ChessPiece type="p" color="w" style="minimal" />
                      </div>
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Bot Tier + Crowns + ELO */}
            <div style={{ textAlign: 'center', marginTop: 4 }}>
              <div style={{ fontSize: 16, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>{t(lang, `tier_${selectedBot.tier}`)}</span>
                <span style={{ display: 'inline-flex', gap: 2 }}>
                  {Array.from({ length: crownCount }).map((_, idx) => (
                    <Crown key={idx} size={14} color="#a8d2f8" />
                  ))}
                </span>
              </div>
              <div style={{ fontSize: 13.5, color: '#cbd5e1', marginTop: 3 }}>
                {t(lang, 'eloLevelLabel')}: <strong style={{ color: '#ffffff' }}>{selectedBot.rating}</strong> ({selectedBot.name})
              </div>
            </div>

            {/* Interactive Stepped ELO Slider */}
            <div className="cm-slider-wrap">
              <input
                type="range"
                min={0}
                max={BOTS.length - 1}
                step={1}
                value={botIdx}
                onChange={(e) => setBotIdx(Number(e.target.value))}
                className="cm-range"
              />
              <div className="cm-slider-dots" aria-hidden="true">
                {BOTS.map((b, i) => (
                  <span
                    key={b.id}
                    className={`cm-slider-dot ${i <= botIdx ? 'is-filled' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Assist Toggles */}
            <div className="cm-toggle-card">
              <span>{t(lang, 'allowTakebacksToggle')}</span>
              <PillSwitch checked={botTakeback} onChange={setBotTakeback} />
            </div>

            <div className="cm-toggle-card">
              <span>{t(lang, 'showHintsToggle')}</span>
              <PillSwitch checked={botHints} onChange={setBotHints} />
            </div>

            <button
              type="button"
              className="cm-primary-sky-btn"
              onClick={() => {
                setSubView('none');
                onLaunchBotMatch(
                  selectedBot.id,
                  botColor,
                  botTakeback || botHints ? 'friendly' : 'challenge',
                );
              }}
            >
              {t(lang, 'playBtn')}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          SUB-VIEW 3: LESSONS POPUP ("Chọn bài học")
          ===================================================== */}
      {subView === 'lessons' && (
        <div className="cm-modal-backdrop" onClick={() => setSubView('none')}>
          <div className="cm-modal-card is-tall" onClick={(e) => e.stopPropagation()}>
            <div className="cm-modal-header">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <GraduationCap size={20} />
                <span>{t(lang, 'chooseLessonTitle')}</span>
              </span>
              <button type="button" className="cm-icon-btn" onClick={() => setSubView('none')}>
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#cbd5e1' }}>
              {t(lang, 'lessonBasicsTitle')}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, overflowY: 'auto', maxHeight: '56dvh', paddingRight: 2 }}>
              {LESSONS.map((ls) => {
                const done = solvedCount >= ls.threshold;
                return (
                  <button
                    key={ls.id}
                    type="button"
                    className="cm-lesson-row"
                    onClick={() => {
                      setSubView('none');
                      if (ls.puzzleStart === -1) {
                        onOpenLearn();
                      } else {
                        onOpenPuzzleAt(ls.puzzleStart);
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontWeight: 800, color: '#94a3b8', fontSize: 14, width: 16 }}>
                          {ls.id}
                        </span>
                        <span style={{ fontWeight: 700, fontSize: 14.5, color: '#ffffff', textAlign: 'left' }}>
                          {lang === 'vi' ? ls.titleVi : ls.titleEn}
                        </span>
                      </div>
                      <span className={`cm-check-circle ${done ? 'is-done' : ''}`}>
                        <Check size={13} strokeWidth={3} />
                      </span>
                    </div>
                    <div className={`cm-lesson-bar ${done ? 'is-done' : ''}`} />
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSubView('none')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#cbd5e1',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '6px 10px',
                }}
              >
                {t(lang, 'cancelBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          SUB-VIEW 4: PLAY WITH FRIENDS FULLSCREEN ("Chơi với bạn bè")
          ===================================================== */}
      {subView === 'friends' && (
        <div className="cm-subscreen">
          <div className="cm-subscreen-header">
            <button type="button" className="cm-icon-btn" onClick={() => setSubView('none')}>
              <ArrowLeft size={21} />
            </button>
            <Users size={19} />
            <span style={{ fontSize: 17, fontWeight: 800, flex: 1 }}>
              {t(lang, 'mobileTileFriendLine1')} {t(lang, 'mobileTileFriendLine2').toLowerCase()}
            </span>
          </div>

          <div className="cm-subscreen-body">
            {/* Search Box */}
            <div style={{ fontSize: 14.5, fontWeight: 700 }}>{t(lang, 'friendsSearchTitle')}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="cm-search-input-wrap">
                <Search size={16} color="#94a3b8" />
                <input
                  type="text"
                  value={friendQuery}
                  onChange={(e) => {
                    setFriendQuery(e.target.value);
                    if (onlineUser?.isRegistered) onSearchUsers(e.target.value);
                  }}
                  placeholder={t(lang, 'addFriendPlaceholder')}
                />
              </div>
              <button
                type="button"
                className="cm-primary-sky-btn"
                style={{ width: 'auto', padding: '0 16px', height: 42 }}
                onClick={() => {
                  if (!onlineUser?.isRegistered) {
                    onOpenAuth('login');
                  } else if (friendQuery.trim()) {
                    onSearchUsers(friendQuery.trim());
                  }
                }}
              >
                {t(lang, 'searchBtn')}
              </button>
            </div>

            {/* Pass & Play 2P Shortcut */}
            <button
              type="button"
              className="cm-friend-card"
              onClick={() => {
                setSubView('none');
                onOpenLocalTwoPlayer();
              }}
              style={{ borderColor: 'rgba(126, 196, 248, 0.35)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Swords size={20} color="#a8d2f8" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{t(lang, 'playLocal2pBtn')}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{t(lang, 'passAndPlayDesc')}</div>
                </div>
              </div>
            </button>

            {!onlineUser?.isRegistered ? (
              <div
                style={{
                  background: '#163552',
                  borderRadius: 14,
                  padding: 16,
                  border: '1px solid rgba(147, 197, 253, 0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 13.5, color: '#dbeafe' }}>{t(lang, 'authBannerDesc')}</div>
                <button
                  type="button"
                  className="cm-primary-sky-btn"
                  onClick={() => onOpenAuth('login')}
                >
                  <LogIn size={16} />
                  <span>{t(lang, 'login')}</span>
                </button>
              </div>
            ) : (
              <>
                {friendQuery.trim() && searchResults.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {searchResults.map((u) => (
                      <div key={u.id} className="cm-friend-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <UserAvatarBadge avatar={u.avatar} size={36} rounded={9} onlineDot={u.status} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: 14 }}>
                              {u.flag} {u.username} ({u.ratings.rapid})
                            </div>
                            <div style={{ fontSize: 11.5, color: '#94a3b8' }}>@{u.handle} • {u.friendCode}</div>
                          </div>
                        </div>
                        {!friendIds.has(u.id) && (
                          <button
                            type="button"
                            className="cm-primary-sky-btn"
                            style={{ width: 'auto', height: 32, padding: '0 10px', fontSize: 12 }}
                            onClick={() => onSendFriendRequest(u.id)}
                          >
                            <UserPlus size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 4 }}>
                  {t(lang, 'friendsList')} ({friends.length})
                </div>

                {friends.length === 0 ? (
                  <div style={{ color: '#94a3b8', fontSize: 13 }}>{t(lang, 'noFriendsYet')}</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {friends.map((fr) => (
                      <div key={fr.id} className="cm-friend-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <UserAvatarBadge avatar={fr.avatar} size={38} rounded={10} onlineDot={fr.status} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                              {fr.flag} {fr.username} ({fr.ratings.rapid})
                            </div>
                            <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                              {t(lang, `status_${fr.status}`)} • {fr.friendCode}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="cm-primary-sky-btn"
                          style={{ width: 'auto', height: 34, padding: '0 12px', fontSize: 12 }}
                          onClick={() => {
                            onChallengeUser(fr.id);
                            setSubView('none');
                            onOpenOnline('10+0', true);
                          }}
                        >
                          <Swords size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Floating Send Invite Button */}
          <button
            type="button"
            className="cm-fab-btn"
            onClick={() => {
              setSubView('none');
              onOpenOnline('10+0', true);
            }}
          >
            <UserPlus size={17} />
            <span>{t(lang, 'inviteFriendFab')}</span>
          </button>
        </div>
      )}

      {/* =====================================================
          SUB-VIEW 5: LEADERBOARD FULLSCREEN ("Bảng xếp hạng")
          ===================================================== */}
      {subView === 'leaderboard' && (
        <div className="cm-subscreen">
          <div className="cm-subscreen-header">
            <button type="button" className="cm-icon-btn" onClick={() => setSubView('none')}>
              <ArrowLeft size={21} />
            </button>
            <BarChart3 size={19} />
            <span style={{ fontSize: 17, fontWeight: 800, flex: 1 }}>
              {t(lang, 'mobileLeaderboardBtn')}
            </span>
            <button
              type="button"
              className="cm-icon-btn"
              onClick={() => onRefreshLeaderboard(leaderboardCategory)}
            >
              <RefreshCw size={17} className={leaderboardLoading ? 'animate-spin' : undefined} />
            </button>
          </div>

          <div className="cm-subscreen-body">
            {/* Scope + Category Filter Pills */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className={`cm-filter-pill ${lbScope === 'vn' ? 'is-active' : ''}`}
                onClick={() => setLbScope('vn')}
              >
                <span>🇻🇳 {t(lang, 'scopeVietnam')}</span>
              </button>
              <button
                type="button"
                className={`cm-filter-pill ${lbScope === 'world' ? 'is-active' : ''}`}
                onClick={() => setLbScope('world')}
              >
                <span>🌐 {t(lang, 'scopeWorld')}</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(
                [
                  { id: 'rapid', label: t(lang, 'rapid') },
                  { id: 'blitz', label: t(lang, 'blitz') },
                  { id: 'bullet', label: t(lang, 'bullet') },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cm-filter-pill ${leaderboardCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => onChangeLeaderboardCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Hero ELO & Rank Summary */}
            <div style={{ textAlign: 'center', padding: '10px 4px 6px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.06em' }}>
                {t(lang, 'yourRankSummary')}
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>
                {myElo}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1', marginTop: 4 }}>
                {t(lang, 'rankOfTotal', { rank: myRank, total: totalRanked })}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#4ade80', marginTop: 3 }}>
                {t(lang, 'betterThanPct', { pct: betterPct })}
              </div>
            </div>

            {/* Leaderboard Table */}
            <div style={{ borderTop: '1px solid rgba(147, 197, 253, 0.14)', paddingTop: 8 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 64px 56px',
                  padding: '6px 10px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#94a3b8',
                }}
              >
                <span>{t(lang, 'colPlayer')}</span>
                <span style={{ textAlign: 'right' }}>ELO</span>
                <span style={{ textAlign: 'right' }}>{t(lang, 'colWins')}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {leaderboard.map((entry) => {
                  const isMe = onlineUser && entry.user.id === onlineUser.id;
                  return (
                    <div
                      key={entry.user.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 64px 56px',
                        alignItems: 'center',
                        padding: '9px 10px',
                        borderRadius: 10,
                        background: isMe ? '#1d4d77' : 'rgba(255,255,255,0.03)',
                        border: isMe ? '1px solid rgba(126, 196, 248, 0.45)' : '1px solid transparent',
                        fontSize: 13.5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                        <span style={{ fontWeight: 800, color: '#94a3b8', minWidth: 24 }}>
                          #{entry.rank}
                        </span>
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 700 }}>
                          {entry.user.flag} {entry.user.username}
                        </span>
                        {entry.user.isAdmin && (
                          <span
                            style={{
                              background: 'linear-gradient(135deg, #f6c436, #d99b10)',
                              color: '#111318',
                              fontSize: 9,
                              fontWeight: 900,
                              padding: '1px 5px',
                              borderRadius: 999,
                              flexShrink: 0,
                            }}
                          >
                            ADMIN
                          </span>
                        )}
                      </div>
                      <span style={{ textAlign: 'right', fontWeight: 800, color: '#a8d2f8' }}>
                        {entry.rating}
                      </span>
                      <span style={{ textAlign: 'right', color: '#cbd5e1', fontWeight: 600 }}>
                        {entry.wins}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
