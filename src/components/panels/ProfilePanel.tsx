import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Crown,
  Flame,
  History as HistoryIcon,
  LogIn,
  LogOut,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Swords,
  TrendingUp,
  Trophy,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  FullOnlineProfile,
  Language,
  LeaderboardEntry,
  OnlineUserSummary,
  RatingCategory,
  RatingHistoryEntry,
  SavedGame,
  UserAvatar,
  UserProfile,
} from '../../types/chess';
import { t } from '../../i18n/translations';
import {
  AVATAR_EMOJIS,
  AVATAR_GRADIENTS,
  COUNTRY_FLAGS,
  DEFAULT_USER_AVATAR,
  getRankTier,
} from '../../utils/elo';
import { UserAvatarBadge } from '../UserAvatarBadge';
import { HistoryPanel } from './HistoryPanel';

interface ProfilePanelProps {
  lang: Language;
  localProfile: UserProfile;
  onlineUser: OnlineUserSummary | null;
  fullOnlineProfile: FullOnlineProfile | null;
  leaderboard: LeaderboardEntry[];
  leaderboardCategory: RatingCategory;
  leaderboardLoading?: boolean;
  savedGames: SavedGame[];
  inspectedProfile: FullOnlineProfile | null;
  onChangeLeaderboardCategory: (cat: RatingCategory) => void;
  onRefreshLeaderboard: (cat: RatingCategory) => void;
  onRefreshProfile: () => void;
  onOpenAuth: (tab: 'login' | 'register') => void;
  onLogout: () => Promise<void>;
  onAdminResetAccounts?: () => Promise<void>;
  onOpenAdmin?: () => void;
  onSaveProfileEdit: (payload: {
    username: string;
    flag: string;
    bio: string;
    avatar: UserAvatar;
  }) => Promise<void>;
  onInspectPlayer: (userId: string) => void;
  onCloseInspected: () => void;
  onSendFriendRequest: (userId: string) => void;
  onChallengeUser: (userId: string) => void;
  onReviewGame: (game: SavedGame) => void;
  onClearHistory: () => void;
  isFriendIds: Set<string>;
}

const EloChart: React.FC<{
  entries: RatingHistoryEntry[];
  currentRating: number;
  lang: Language;
}> = ({ entries, currentRating, lang }) => {
  const points =
    entries.length >= 2
      ? entries.map((e) => e.rating)
      : entries.length === 1
        ? [entries[0].rating - entries[0].delta, entries[0].rating]
        : [currentRating, currentRating];

  const minR = Math.min(...points) - 25;
  const maxR = Math.max(...points) + 25;
  const range = Math.max(40, maxR - minR);
  const w = 320;
  const h = 110;
  const padX = 10;
  const padY = 14;

  const coords = points.map((val, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (w - padX * 2);
    const y = h - padY - ((val - minR) / range) * (h - padY * 2);
    return { x, y, val };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${coords[0].x.toFixed(1)},${h - padY} ${polyline} ${coords[coords.length - 1].x.toFixed(1)},${h - padY}`;

  return (
    <div
      style={{
        background: 'var(--bg-panel-elevated)',
        borderRadius: 9,
        padding: '10px 12px',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
          <TrendingUp size={14} color="var(--accent-green)" />
          {t(lang, 'eloProgression')}
        </span>
        <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent-green)' }}>
          {currentRating} Elo
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 108, display: 'block' }}>
        <defs>
          <linearGradient id="eloFillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-green)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--accent-green)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((pct) => (
          <line
            key={pct}
            x1={padX}
            y1={padY + pct * (h - padY * 2)}
            x2={w - padX}
            y2={padY + pct * (h - padY * 2)}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="3 3"
          />
        ))}
        <polygon points={area} fill="url(#eloFillGrad)" />
        <polyline
          points={polyline}
          fill="none"
          stroke="var(--accent-green)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 4 : 2.3}
            fill={idx === coords.length - 1 ? '#ffffff' : 'var(--accent-green)'}
            stroke="var(--accent-green)"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
};

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  lang,
  localProfile,
  onlineUser,
  fullOnlineProfile,
  leaderboard,
  leaderboardCategory,
  leaderboardLoading = false,
  savedGames,
  inspectedProfile,
  onChangeLeaderboardCategory,
  onRefreshLeaderboard,
  onRefreshProfile,
  onOpenAuth,
  onLogout,
  onAdminResetAccounts,
  onOpenAdmin,
  onSaveProfileEdit,
  onInspectPlayer,
  onCloseInspected,
  onSendFriendRequest,
  onChallengeUser,
  onReviewGame,
  onClearHistory,
  isFriendIds,
}) => {
  const [subTab, setSubTab] = useState<'overview' | 'leaderboard' | 'edit' | 'archive'>('overview');
  const [chartCategory, setChartCategory] = useState<RatingCategory>('rapid');
  const [copiedCode, setCopiedCode] = useState(false);

  const activeUser = onlineUser;
  const activeRatings = activeUser?.ratings ?? localProfile.ratings;
  const activeAvatar = activeUser?.avatar ?? localProfile.avatar ?? DEFAULT_USER_AVATAR;
  const activeFlag = activeUser?.flag ?? localProfile.flag ?? '🇻🇳';
  const activeName = activeUser?.username ?? localProfile.username;
  const activeBio = activeUser?.bio ?? localProfile.bio ?? '';

  const [editName, setEditName] = useState(activeName);
  const [editBio, setEditBio] = useState(activeBio);
  const [editFlag, setEditFlag] = useState(activeFlag);
  const [editAvatar, setEditAvatar] = useState<UserAvatar>(activeAvatar);
  const [saveNotice, setSaveNotice] = useState(false);

  useEffect(() => {
    setEditName(activeName);
    setEditBio(activeBio);
    setEditFlag(activeFlag);
    setEditAvatar(activeAvatar);
  }, [activeUser?.id, activeName, activeBio, activeFlag]);

  const stats = activeUser?.stats;
  const totalOnlineGames = stats
    ? stats.rapid.games + stats.blitz.games + stats.bullet.games
    : 0;
  const totalGames = totalOnlineGames + localProfile.gamesPlayed;
  const totalWins = (stats ? stats.rapid.wins + stats.blitz.wins + stats.bullet.wins : 0) + localProfile.wins;
  const totalDraws = (stats ? stats.rapid.draws + stats.blitz.draws + stats.bullet.draws : 0) + localProfile.draws;
  const totalLosses = (stats ? stats.rapid.losses + stats.blitz.losses + stats.bullet.losses : 0) + localProfile.losses;
  const winRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0;

  const rapidTier = getRankTier(activeRatings.rapid, lang);
  const chartEntries = (fullOnlineProfile?.ratingHistory || []).filter((e) => e.category === chartCategory);
  const recentMatches = fullOnlineProfile?.recentMatches || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Header */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={18} color="#facc15" />
          <span style={{ fontSize: 16, fontWeight: 800 }}>{t(lang, 'profileTitle')}</span>
        </div>
        <button
          type="button"
          className="btn-chess-secondary"
          style={{ height: 28, padding: '0 9px', fontSize: 11.5 }}
          onClick={() => {
            onRefreshProfile();
            if (subTab === 'leaderboard') onRefreshLeaderboard(leaderboardCategory);
          }}
        >
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Sub Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        {(
          [
            { id: 'overview', label: t(lang, 'tabOverview'), icon: <User size={13} /> },
            { id: 'leaderboard', label: t(lang, 'tabLeaderboard'), icon: <Crown size={13} /> },
            { id: 'archive', label: t(lang, 'tabArchive'), icon: <HistoryIcon size={13} /> },
            { id: 'edit', label: t(lang, 'tabEditProfile'), icon: <Pencil size={13} /> },
          ] as const
        ).map((tb) => {
          const active = subTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => {
                setSubTab(tb.id);
                if (tb.id === 'leaderboard') onRefreshLeaderboard(leaderboardCategory);
              }}
              style={{
                height: 36,
                border: 'none',
                background: active ? 'var(--bg-panel)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: 700,
                fontSize: 11.5,
                cursor: 'pointer',
                borderBottom: active ? '2px solid var(--accent-green)' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {tb.icon}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {subTab === 'archive' ? (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <HistoryPanel
            lang={lang}
            games={savedGames}
            onReviewGame={onReviewGame}
            onClearHistory={onClearHistory}
          />
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {subTab === 'overview' && (
            <>
              {/* Hero Card */}
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 10,
                  padding: 12,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <UserAvatarBadge avatar={activeAvatar} size={52} rounded={12} onlineDot={activeUser?.status} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 16, fontWeight: 800 }}>
                        {activeFlag} {activeName}
                      </span>
                      {activeUser?.isAdmin && (
                        <span
                          style={{
                            background: 'linear-gradient(135deg, #f6c436, #d99b10)',
                            color: '#111318',
                            fontSize: 10,
                            fontWeight: 900,
                            padding: '2px 7px',
                            borderRadius: 999,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          <Crown size={11} />
                          {t(lang, 'adminBadge')}
                        </span>
                      )}
                      <span
                        className="rank-pill"
                        style={{ color: rapidTier.color, background: rapidTier.bg, borderColor: rapidTier.color }}
                      >
                        {rapidTier.badge} • {rapidTier.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {activeUser?.isRegistered && activeUser.handle
                        ? `@${activeUser.handle} • ${t(lang, 'registeredAccount')}`
                        : `${t(lang, 'guestAccount')} • #${activeUser?.tag || '0000'}`}
                    </div>
                    {activeBio && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.35 }}>
                        {activeBio}
                      </div>
                    )}
                  </div>
                </div>

                {/* Friend code & Auth actions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  {activeUser && (
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                      onClick={() => {
                        navigator.clipboard?.writeText(activeUser.friendCode).catch(() => {});
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 1600);
                      }}
                    >
                      {copiedCode ? <Check size={13} color="var(--accent-green)" /> : <Copy size={13} />}
                      <span>
                        {t(lang, 'friendCode')}: <strong style={{ color: 'var(--accent-green)' }}>{activeUser.friendCode}</strong>
                      </span>
                    </button>
                  )}

                  {activeUser?.isRegistered ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {activeUser.isAdmin && onOpenAdmin && (
                        <button
                          type="button"
                          className="btn-chess-primary"
                          style={{ height: 30, padding: '0 11px', fontSize: 11.5 }}
                          onClick={onOpenAdmin}
                        >
                          <Crown size={12} />
                          <span>{t(lang, 'openAdminTool')}</span>
                        </button>
                      )}
                      {activeUser.isAdmin && onAdminResetAccounts && (
                        <button
                          type="button"
                          className="btn-chess-secondary"
                          style={{
                            height: 30,
                            padding: '0 10px',
                            fontSize: 11.5,
                            borderColor: 'rgba(239, 68, 68, 0.5)',
                            color: '#fca5a5',
                          }}
                          onClick={onAdminResetAccounts}
                        >
                          <RefreshCw size={12} />
                          <span>{t(lang, 'adminResetBtn')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-chess-secondary"
                        style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                        onClick={onLogout}
                      >
                        <LogOut size={13} />
                        <span>{t(lang, 'logout')}</span>
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-chess-secondary"
                        style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                        onClick={() => onOpenAuth('login')}
                      >
                        <LogIn size={13} />
                        <span>{t(lang, 'login')}</span>
                      </button>
                      <button
                        type="button"
                        className="btn-chess-primary"
                        style={{ height: 30, padding: '0 11px', fontSize: 12 }}
                        onClick={() => onOpenAuth('register')}
                      >
                        <ShieldCheck size={13} />
                        <span>{t(lang, 'register')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 4 Rating Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                {(
                  [
                    { key: 'rapid', label: t(lang, 'rapid'), rating: activeRatings.rapid, color: '#81b64c', peak: stats?.rapid?.peak },
                    { key: 'blitz', label: t(lang, 'blitz'), rating: activeRatings.blitz, color: '#f59e0b', peak: stats?.blitz?.peak },
                    { key: 'bullet', label: t(lang, 'bullet'), rating: activeRatings.bullet, color: '#ef4444', peak: stats?.bullet?.peak },
                    { key: 'puzzle', label: t(lang, 'navPuzzles'), rating: localProfile.ratings.puzzle, color: '#38bdf8', peak: localProfile.ratings.puzzle },
                  ] as const
                ).map((item) => {
                  const tier = getRankTier(item.rating, lang);
                  const catStats = item.key !== 'puzzle' ? stats?.[item.key] : undefined;
                  return (
                    <div
                      key={item.key}
                      onClick={() => {
                        if (item.key !== 'puzzle') setChartCategory(item.key);
                      }}
                      style={{
                        background: 'var(--bg-surface)',
                        borderRadius: 9,
                        padding: '10px 11px',
                        border:
                          chartCategory === item.key
                            ? `1.5px solid ${item.color}`
                            : '1px solid var(--border-subtle)',
                        cursor: item.key !== 'puzzle' ? 'pointer' : 'default',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)' }}>{item.label}</span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            color: tier.color,
                            background: tier.bg,
                            padding: '1px 5px',
                            borderRadius: 4,
                          }}
                        >
                          {tier.badge}
                        </span>
                      </div>
                      <div style={{ fontSize: 21, fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                        {item.rating}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>
                        {item.peak ? `${t(lang, 'peakRating')}: ${item.peak}` : ''}
                        {catStats && catStats.games > 0 ? ` • ${catStats.wins}W/${catStats.losses}L` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stats Summary + Win/Draw/Loss Bar */}
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t(lang, 'winRate')}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-green)' }}>{winRate}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t(lang, 'winStreak')}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Flame size={14} />
                      {activeUser?.bestWinStreak || 0}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t(lang, 'botsBeatenLabel')}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Award size={14} />
                      {localProfile.beatenBots.length}/12
                    </div>
                  </div>
                </div>

                <div style={{ height: 7, borderRadius: 99, overflow: 'hidden', display: 'flex', background: 'var(--bg-input)' }}>
                  {totalGames > 0 && (
                    <>
                      <div style={{ width: `${(totalWins / totalGames) * 100}%`, background: '#81b64c' }} />
                      <div style={{ width: `${(totalDraws / totalGames) * 100}%`, background: '#94a3b8' }} />
                      <div style={{ width: `${(totalLosses / totalGames) * 100}%`, background: '#ef4444' }} />
                    </>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                  <span style={{ color: '#81b64c' }}>{totalWins} {t(lang, 'resultWin')}</span>
                  <span>{totalDraws} {t(lang, 'resultDraw')}</span>
                  <span style={{ color: '#ef4444' }}>{totalLosses} {t(lang, 'resultLoss')}</span>
                </div>
              </div>

              {/* Elo Progression Chart */}
              <EloChart entries={chartEntries} currentRating={activeRatings[chartCategory]} lang={lang} />

              {/* Recent Online Rated Matches */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>
                  {t(lang, 'recentMatches')} ({recentMatches.length})
                </div>
                {recentMatches.length === 0 ? (
                  <div
                    style={{
                      background: 'var(--bg-panel-elevated)',
                      borderRadius: 8,
                      padding: 12,
                      fontSize: 12,
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                    }}
                  >
                    {t(lang, 'noMatchesYet')}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {recentMatches.slice(0, 10).map((m) => {
                      const resColor =
                        m.result === 'win' ? '#81b64c' : m.result === 'loss' ? '#ef4444' : '#94a3b8';
                      return (
                        <div
                          key={m.id}
                          style={{
                            background: 'var(--bg-surface)',
                            borderRadius: 7,
                            padding: '7px 10px',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              vs {m.opponentName}{' '}
                              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({m.opponentRating})</span>
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {m.timeControlLabel} • {m.isRated ? t(lang, 'ratedBadge') : t(lang, 'casualBadge')} •{' '}
                              {t(lang, `reason_${m.reason}`)}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <span style={{ fontSize: 12, fontWeight: 800, color: resColor }}>
                              {m.result === 'win' ? t(lang, 'resultWin') : m.result === 'loss' ? t(lang, 'resultLoss') : t(lang, 'resultDraw')}
                            </span>
                            {m.isRated && (
                              <div style={{ fontSize: 11, fontWeight: 800, color: m.delta >= 0 ? '#81b64c' : '#ef4444' }}>
                                {m.delta >= 0 ? `+${m.delta}` : m.delta}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {subTab === 'leaderboard' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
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
                    onClick={() => onChangeLeaderboardCategory(cat.id)}
                    style={{
                      height: 32,
                      borderRadius: 6,
                      border:
                        leaderboardCategory === cat.id
                          ? '1.5px solid var(--accent-green)'
                          : '1px solid var(--border-subtle)',
                      background: leaderboardCategory === cat.id ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {leaderboardLoading ? (
                <div style={{ textAlign: 'center', padding: 24, fontSize: 13, color: 'var(--text-muted)' }}>
                  ...
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {leaderboard.map((entry) => {
                    const tier = getRankTier(entry.rating, lang);
                    const medalColor =
                      entry.rank === 1
                        ? '#facc15'
                        : entry.rank === 2
                          ? '#e2e8f0'
                          : entry.rank === 3
                            ? '#d97706'
                            : 'var(--text-muted)';
                    const isMe = entry.user.id === activeUser?.id;
                    return (
                      <button
                        key={entry.user.id}
                        type="button"
                        onClick={() => onInspectPlayer(entry.user.id)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          background: isMe ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          borderRadius: 8,
                          padding: '8px 10px',
                          border: isMe ? '1px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9,
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span style={{ width: 24, textAlign: 'center', fontWeight: 900, fontSize: 13.5, color: medalColor, flexShrink: 0 }}>
                          #{entry.rank}
                        </span>
                        <UserAvatarBadge avatar={entry.user.avatar} size={32} rounded={7} onlineDot={entry.user.status} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                            <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                                {t(lang, 'adminBadge')}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                            <span style={{ color: tier.color, fontWeight: 700 }}>{tier.label}</span> • {entry.games}{' '}
                            {t(lang, 'gamesShort')} ({entry.wins}W)
                          </div>
                        </div>
                        <span style={{ fontSize: 15, fontWeight: 900, color: 'var(--accent-green)', flexShrink: 0 }}>
                          {entry.rating}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {subTab === 'edit' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: 12,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <UserAvatarBadge avatar={editAvatar} size={50} rounded={10} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>
                    {editFlag} {editName || activeName}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {editBio || t(lang, 'bioPlaceholder')}
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  {t(lang, 'displayNameLabel')}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={24}
                  style={{
                    width: '100%',
                    height: 36,
                    borderRadius: 6,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    padding: '0 10px',
                    fontSize: 13.5,
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  {t(lang, 'bioLabel')}
                </label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder={t(lang, 'bioPlaceholder')}
                  maxLength={160}
                  rows={2}
                  style={{
                    width: '100%',
                    borderRadius: 6,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    padding: '8px 10px',
                    fontSize: 13,
                    resize: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  {t(lang, 'avatarLabel')} & {t(lang, 'flagLabel')}
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                  {AVATAR_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setEditAvatar((a) => ({ ...a, emoji: em }))}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 6,
                        border: editAvatar.emoji === em ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                        background: editAvatar.emoji === em ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        fontSize: 16,
                        cursor: 'pointer',
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {AVATAR_GRADIENTS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setEditAvatar((a) => ({ ...a, bg }))}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          background: bg,
                          border: editAvatar.bg === bg ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                  <select
                    value={editFlag}
                    onChange={(e) => setEditFlag(e.target.value)}
                    style={{
                      height: 32,
                      borderRadius: 6,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      padding: '0 8px',
                      fontSize: 15,
                    }}
                  >
                    {COUNTRY_FLAGS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="btn-chess-primary"
                style={{ height: 40, fontSize: 14 }}
                onClick={async () => {
                  await onSaveProfileEdit({
                    username: editName.trim() || activeName,
                    flag: editFlag,
                    bio: editBio.trim(),
                    avatar: editAvatar,
                  });
                  setSaveNotice(true);
                  setTimeout(() => setSaveNotice(false), 2000);
                }}
              >
                {saveNotice ? <Check size={16} /> : null}
                <span>{saveNotice ? t(lang, 'savedSuccess') : t(lang, 'saveChanges')}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Inspected Player Public Profile Overlay */}
      {inspectedProfile && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.68)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: 12,
          }}
          onClick={onCloseInspected}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 360,
              maxHeight: '85%',
              background: 'var(--bg-panel)',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 48px rgba(0,0,0,0.65)',
            }}
          >
            <div
              style={{
                padding: '10px 14px',
                background: 'var(--bg-panel-header)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 800 }}>{t(lang, 'viewProfile')}</span>
              <button
                type="button"
                onClick={onCloseInspected}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserAvatarBadge avatar={inspectedProfile.avatar} size={48} rounded={10} onlineDot={inspectedProfile.status} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>
                    {inspectedProfile.flag} {inspectedProfile.username}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {inspectedProfile.handle ? `@${inspectedProfile.handle} • ` : ''}
                    {inspectedProfile.friendCode}
                  </div>
                  {inspectedProfile.bio && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                      {inspectedProfile.bio}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' }}>
                {(['rapid', 'blitz', 'bullet'] as const).map((cat) => (
                  <div
                    key={cat}
                    style={{
                      background: 'var(--bg-surface)',
                      borderRadius: 7,
                      padding: '7px 6px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{t(lang, cat)}</div>
                    <div style={{ fontSize: 15.5, fontWeight: 900 }}>{inspectedProfile.ratings[cat]}</div>
                  </div>
                ))}
              </div>

              {inspectedProfile.id !== activeUser?.id && (
                <div style={{ display: 'flex', gap: 8 }}>
                  {!isFriendIds.has(inspectedProfile.id) && (
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ flex: 1, height: 34, fontSize: 12.5 }}
                      onClick={() => onSendFriendRequest(inspectedProfile.id)}
                    >
                      <UserPlus size={14} />
                      <span>{t(lang, 'addFriendBtn')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-chess-primary"
                    style={{ flex: 1, height: 34, fontSize: 12.5 }}
                    disabled={inspectedProfile.status === 'offline'}
                    onClick={() => {
                      onChallengeUser(inspectedProfile.id);
                      onCloseInspected();
                    }}
                  >
                    <Swords size={14} />
                    <span>{t(lang, 'challengeBtn')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
