import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Ban,
  Check,
  Crown,
  KeyRound,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  ScrollText,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Swords,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminAuditLog,
  AdminOverviewStats,
  AdminRoomRecord,
  AdminServerSettings,
  AdminUserRecord,
  Language,
  OnlineUserSummary,
} from '../../types/chess';
import { onlineClient } from '../../online/client';
import { t } from '../../i18n/translations';
import { UserAvatarBadge } from '../UserAvatarBadge';

interface AdminPanelProps {
  lang: Language;
  currentUser: OnlineUserSummary | null;
  onRefreshLeaderboard?: () => void;
  onRefreshProfile?: () => void;
  onShowToast?: (msg: string) => void;
}

type AdminTab = 'overview' | 'users' | 'rooms' | 'logs';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  lang,
  currentUser,
  onRefreshLeaderboard,
  onRefreshProfile,
  onShowToast,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [settings, setSettings] = useState<AdminServerSettings>({
    maintenanceMode: false,
    allowRegistration: true,
    announcement: '',
  });
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [rooms, setRooms] = useState<AdminRoomRecord[]>([]);

  // Broadcast state
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [pinBanner, setPinBanner] = useState(true);

  // User search + create form
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newHandle, setNewHandle] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newElo, setNewElo] = useState('1200');
  const [newIsAdmin, setNewIsAdmin] = useState(false);

  // Inline editors per user
  const [editingEloId, setEditingEloId] = useState<string | null>(null);
  const [eloDraft, setEloDraft] = useState({ rapid: '1000', blitz: '1000', bullet: '1000' });
  const [resetPwId, setResetPwId] = useState<string | null>(null);
  const [pwDraft, setPwDraft] = useState('');

  const notify = useCallback(
    (ok: boolean, msg: string) => {
      setFeedback({ ok, msg });
      if (ok) onShowToast?.(msg);
      window.setTimeout(() => {
        setFeedback((curr) => (curr?.msg === msg ? null : curr));
      }, 3600);
    },
    [onShowToast],
  );

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, us, rm] = await Promise.all([
        onlineClient.adminFetchOverview(),
        onlineClient.adminFetchUsers(),
        onlineClient.adminFetchRooms(),
      ]);
      setStats(ov.stats);
      setSettings(ov.settings);
      setAuditLogs(ov.auditLogs || []);
      setUsers(us);
      setRooms(rm);
    } catch (err) {
      const code = (err as { code?: string })?.code || 'request_failed';
      notify(false, t(lang, `err_${code}`));
    } finally {
      setLoading(false);
    }
  }, [lang, notify]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username.toLowerCase().includes(q) ||
      (u.handle && u.handle.toLowerCase().includes(q)) ||
      u.friendCode.toLowerCase().includes(q)
    );
  });

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;
    try {
      const nextSettings = await onlineClient.adminBroadcast(broadcastMsg.trim(), pinBanner);
      setSettings(nextSettings);
      setBroadcastMsg('');
      notify(true, t(lang, 'adminActionSuccess'));
      void refreshAll();
    } catch (err) {
      const code = (err as { code?: string })?.code || 'request_failed';
      notify(false, t(lang, `err_${code}`));
    }
  };

  const handleClearBanner = async () => {
    try {
      const nextSettings = await onlineClient.adminBroadcast('', false);
      setSettings(nextSettings);
      notify(true, t(lang, 'adminActionSuccess'));
      void refreshAll();
    } catch {
      notify(false, t(lang, 'err_request_failed'));
    }
  };

  const handleToggleSetting = async (key: 'maintenanceMode' | 'allowRegistration', value: boolean) => {
    try {
      const next = await onlineClient.adminUpdateSettings({ [key]: value });
      setSettings(next);
      notify(true, t(lang, 'adminActionSuccess'));
      void refreshAll();
    } catch {
      notify(false, t(lang, 'err_request_failed'));
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onlineClient.adminCreateUser({
        handle: newHandle.trim().toLowerCase().replace(/^@/, ''),
        displayName: newDisplayName.trim() || newHandle.trim(),
        password: newPassword,
        rapidElo: Number(newElo) || 1000,
        isAdmin: newIsAdmin,
      });
      setNewHandle('');
      setNewDisplayName('');
      setNewPassword('');
      setNewElo('1200');
      setNewIsAdmin(false);
      setShowCreateForm(false);
      notify(true, t(lang, 'adminActionSuccess'));
      onRefreshLeaderboard?.();
      void refreshAll();
    } catch (err) {
      const code = (err as { code?: string })?.code || 'request_failed';
      notify(false, t(lang, `err_${code}`));
    }
  };

  const handleSaveElo = async (userId: string) => {
    try {
      await onlineClient.adminUpdateUserElo(userId, {
        rapid: Number(eloDraft.rapid) || 1000,
        blitz: Number(eloDraft.blitz) || 1000,
        bullet: Number(eloDraft.bullet) || 1000,
      });
      setEditingEloId(null);
      notify(true, t(lang, 'adminActionSuccess'));
      onRefreshLeaderboard?.();
      onRefreshProfile?.();
      void refreshAll();
    } catch {
      notify(false, t(lang, 'err_request_failed'));
    }
  };

  const handleSavePassword = async (userId: string) => {
    if (pwDraft.length < 4) {
      notify(false, t(lang, 'adminNewPassword'));
      return;
    }
    try {
      await onlineClient.adminResetPassword(userId, pwDraft);
      setResetPwId(null);
      setPwDraft('');
      notify(true, t(lang, 'adminActionSuccess'));
      void refreshAll();
    } catch {
      notify(false, t(lang, 'err_request_failed'));
    }
  };

  const formatUptime = (sec: number) => {
    if (sec < 60) return `${sec}s`;
    if (sec < 3600) return `${Math.floor(sec / 60)}m`;
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: 'linear-gradient(135deg, #f6c436, #b8880e)',
              color: '#111318',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Shield size={16} />
          </div>
          <span
            style={{
              fontSize: 15,
              fontWeight: 900,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {t(lang, 'adminToolTitle')}
          </span>
        </div>

        <button
          type="button"
          className="btn-chess-secondary"
          style={{ height: 28, padding: '0 9px', fontSize: 11.5, flexShrink: 0 }}
          onClick={() => void refreshAll()}
          disabled={loading}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : undefined} />
        </button>
      </div>

      {/* Sub-Tabs */}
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
            { id: 'overview', label: t(lang, 'adminTabOverview'), icon: <Activity size={13} /> },
            { id: 'users', label: t(lang, 'adminTabUsers'), icon: <Users size={13} /> },
            { id: 'rooms', label: t(lang, 'adminTabRooms'), icon: <Swords size={13} /> },
            { id: 'logs', label: t(lang, 'adminTabLogs'), icon: <ScrollText size={13} /> },
          ] as const
        ).map((tb) => {
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              style={{
                height: 36,
                border: 'none',
                background: active ? 'var(--bg-panel)' : 'transparent',
                color: active ? '#f6c436' : 'var(--text-muted)',
                fontWeight: 800,
                fontSize: 11.5,
                cursor: 'pointer',
                borderBottom: active ? '2px solid #f6c436' : '2px solid transparent',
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

      {/* Feedback Banner */}
      {feedback && (
        <div
          style={{
            margin: '8px 12px 0',
            padding: '7px 10px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 700,
            background: feedback.ok ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.16)',
            border: feedback.ok ? '1px solid rgba(34, 197, 94, 0.45)' : '1px solid rgba(239, 68, 68, 0.45)',
            color: feedback.ok ? '#86efac' : '#fca5a5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span>{feedback.msg}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <>
            {/* 4 KPI Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t(lang, 'adminStatUsers')}
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#f6c436', marginTop: 2 }}>
                  {stats?.totalUsers ?? 0}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  {stats?.bannedUsers ? `${stats.bannedUsers} banned` : 'Clean'}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t(lang, 'adminStatOnline')}
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#4ade80', marginTop: 2 }}>
                  {stats?.onlineUsers ?? 0}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Queue: {stats?.queueCount ?? 0}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t(lang, 'adminStatMatches')}
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#38bdf8', marginTop: 2 }}>
                  {stats?.activeMatches ?? 0} / {stats?.waitingRooms ?? 0}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Live / Waiting
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: '10px 12px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t(lang, 'adminStatSystem')}
                </div>
                <div style={{ fontSize: 19, fontWeight: 900, color: 'var(--text-primary)', marginTop: 3 }}>
                  {formatUptime(stats?.uptimeSec ?? 0)}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  {stats?.memoryMb ?? 0} MB •{' '}
                  <strong style={{ color: stats?.persistenceMode && stats.persistenceMode !== 'local-disk' ? '#4ade80' : '#f59e0b' }}>
                    {stats?.persistenceMode === 'postgres'
                      ? 'PostgreSQL'
                      : stats?.persistenceMode === 'github-gist'
                        ? 'Cloud Gist'
                        : 'Local Disk'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Live Server Broadcast */}
            <form
              onSubmit={handleBroadcast}
              style={{
                background: 'var(--bg-panel-elevated)',
                borderRadius: 10,
                padding: 12,
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Megaphone size={15} color="#f6c436" />
                <span>{t(lang, 'adminBroadcastTitle')}</span>
              </div>
              <input
                type="text"
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                maxLength={220}
                placeholder={t(lang, 'adminBroadcastPlaceholder')}
                style={{
                  width: '100%',
                  height: 36,
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 7,
                  padding: '0 10px',
                  fontSize: 12.5,
                }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={pinBanner}
                  onChange={(e) => setPinBanner(e.target.checked)}
                  style={{ accentColor: 'var(--accent-green)' }}
                />
                <span>{t(lang, 'adminPinBannerLabel')}</span>
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn-chess-primary"
                  style={{ height: 34, padding: '0 14px', fontSize: 12.5, flex: 1 }}
                  disabled={!broadcastMsg.trim()}
                >
                  <Megaphone size={13} />
                  <span>{t(lang, 'adminSendBroadcastBtn')}</span>
                </button>
                {settings.announcement && (
                  <button
                    type="button"
                    className="btn-chess-secondary"
                    style={{ height: 34, padding: '0 12px', fontSize: 12 }}
                    onClick={() => void handleClearBanner()}
                  >
                    <X size={13} />
                    <span>{t(lang, 'adminClearBannerBtn')}</span>
                  </button>
                )}
              </div>
            </form>

            {/* System Access Controls */}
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
              <div style={{ fontSize: 12.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Server size={15} color="#38bdf8" />
                <span>{t(lang, 'adminSystemSettings')}</span>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                <span>{t(lang, 'adminMaintenanceLabel')}</span>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => void handleToggleSetting('maintenanceMode', e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: '#ef4444' }}
                />
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                <span>{t(lang, 'adminAllowRegisterLabel')}</span>
                <input
                  type="checkbox"
                  checked={settings.allowRegistration}
                  onChange={(e) => void handleToggleSetting('allowRegistration', e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-green)' }}
                />
              </label>
            </div>

            {/* Danger Zone */}
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.08)',
                borderRadius: 10,
                padding: 12,
                border: '1px solid rgba(239, 68, 68, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#fca5a5', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldAlert size={15} />
                <span>{t(lang, 'adminDangerZone')}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 34, fontSize: 11.5 }}
                  onClick={async () => {
                    if (!window.confirm(t(lang, 'adminResetEloConfirm'))) return;
                    try {
                      await onlineClient.adminResetEloAll();
                      notify(true, t(lang, 'adminActionSuccess'));
                      onRefreshLeaderboard?.();
                      onRefreshProfile?.();
                      void refreshAll();
                    } catch {
                      notify(false, t(lang, 'err_request_failed'));
                    }
                  }}
                >
                  <RefreshCw size={12} />
                  <span>{t(lang, 'adminResetEloBtn')}</span>
                </button>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{
                    height: 34,
                    fontSize: 11.5,
                    borderColor: 'rgba(239, 68, 68, 0.5)',
                    color: '#fca5a5',
                  }}
                  onClick={async () => {
                    if (!window.confirm(t(lang, 'adminResetConfirm'))) return;
                    try {
                      await onlineClient.adminResetAccounts();
                      notify(true, t(lang, 'adminResetDone'));
                      onRefreshLeaderboard?.();
                      onRefreshProfile?.();
                      void refreshAll();
                    } catch {
                      notify(false, t(lang, 'err_request_failed'));
                    }
                  }}
                >
                  <Trash2 size={12} />
                  <span>{t(lang, 'adminResetBtn')}</span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: USERS */}
        {tab === 'users' && (
          <>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(lang, 'adminSearchUsersPlaceholder')}
                style={{
                  flex: 1,
                  height: 34,
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 6,
                  padding: '0 9px',
                  fontSize: 12.5,
                }}
              />
              <button
                type="button"
                className="btn-chess-primary"
                style={{ height: 34, padding: '0 11px', fontSize: 12, flexShrink: 0 }}
                onClick={() => setShowCreateForm((v) => !v)}
              >
                <Plus size={14} />
                <span>{t(lang, 'adminCreateUserBtn')}</span>
              </button>
            </div>

            {showCreateForm && (
              <form
                onSubmit={handleCreateUser}
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: 11,
                  border: '1px solid var(--accent-green)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <input
                    type="text"
                    required
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    placeholder={t(lang, 'adminNewHandle')}
                    style={{
                      height: 32,
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: '0 8px',
                      fontSize: 12,
                    }}
                  />
                  <input
                    type="text"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                    placeholder={t(lang, 'adminNewDisplayName')}
                    style={{
                      height: 32,
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: '0 8px',
                      fontSize: 12,
                    }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 6 }}>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t(lang, 'adminNewPassword')}
                    style={{
                      height: 32,
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: '0 8px',
                      fontSize: 12,
                    }}
                  />
                  <input
                    type="number"
                    min={100}
                    max={3500}
                    value={newElo}
                    onChange={(e) => setNewElo(e.target.value)}
                    placeholder={t(lang, 'adminNewElo')}
                    style={{
                      height: 32,
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: '0 8px',
                      fontSize: 12,
                    }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={newIsAdmin}
                      onChange={(e) => setNewIsAdmin(e.target.checked)}
                      style={{ accentColor: '#f6c436' }}
                    />
                    <span>{t(lang, 'adminGrantAdminLabel')}</span>
                  </label>
                  <button type="submit" className="btn-chess-primary" style={{ height: 30, padding: '0 12px', fontSize: 12 }}>
                    <Check size={13} />
                    <span>{t(lang, 'adminCreateSubmitBtn')}</span>
                  </button>
                </div>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredUsers.map((u) => {
                const isRoot = u.handle?.toLowerCase() === 'admin';
                const isSelf = u.id === currentUser?.id;
                const isEloOpen = editingEloId === u.id;
                const isPwOpen = resetPwId === u.id;

                return (
                  <div
                    key={u.id}
                    style={{
                      background: 'var(--bg-panel-elevated)',
                      borderRadius: 9,
                      padding: 10,
                      border: u.banned
                        ? '1px solid rgba(239, 68, 68, 0.55)'
                        : '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <UserAvatarBadge avatar={u.avatar} size={34} rounded={8} onlineDot={u.status} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 13.5, fontWeight: 800 }}>
                            {u.flag} {u.username}
                          </span>
                          {u.isAdmin && (
                            <span
                              style={{
                                background: 'linear-gradient(135deg, #f6c436, #d99b10)',
                                color: '#111318',
                                fontSize: 9.5,
                                fontWeight: 900,
                                padding: '1px 6px',
                                borderRadius: 999,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                              }}
                            >
                              <Crown size={9} />
                              {t(lang, 'adminBadge')}
                            </span>
                          )}
                          {u.banned && (
                            <span
                              style={{
                                background: '#ef4444',
                                color: '#ffffff',
                                fontSize: 9.5,
                                fontWeight: 900,
                                padding: '1px 6px',
                                borderRadius: 999,
                              }}
                            >
                              {t(lang, 'adminBannedBadge')}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                          @{u.handle} • {u.friendCode} • {u.totalGames} {t(lang, 'gamesShort')}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 900, color: '#f6c436' }}>
                          {u.ratings.rapid}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          B:{u.ratings.blitz} / Bu:{u.ratings.bullet}
                        </div>
                      </div>
                    </div>

                    {/* Action bar */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      <button
                        type="button"
                        className="btn-chess-secondary"
                        style={{ height: 26, padding: '0 8px', fontSize: 11 }}
                        onClick={() => {
                          if (isEloOpen) {
                            setEditingEloId(null);
                          } else {
                            setEditingEloId(u.id);
                            setEloDraft({
                              rapid: String(u.ratings.rapid),
                              blitz: String(u.ratings.blitz),
                              bullet: String(u.ratings.bullet),
                            });
                          }
                        }}
                      >
                        <Pencil size={11} />
                        <span>{t(lang, 'adminEditEloBtn')}</span>
                      </button>

                      <button
                        type="button"
                        className="btn-chess-secondary"
                        style={{ height: 26, padding: '0 8px', fontSize: 11 }}
                        onClick={() => {
                          setResetPwId(isPwOpen ? null : u.id);
                          setPwDraft('');
                        }}
                      >
                        <KeyRound size={11} />
                        <span>{t(lang, 'adminResetPwBtn')}</span>
                      </button>

                      {!isRoot && !isSelf && (
                        <>
                          <button
                            type="button"
                            className="btn-chess-secondary"
                            style={{
                              height: 26,
                              padding: '0 8px',
                              fontSize: 11,
                              color: u.banned ? '#4ade80' : '#f59e0b',
                            }}
                            onClick={async () => {
                              try {
                                await onlineClient.adminBanUser(u.id, !u.banned);
                                notify(true, t(lang, 'adminActionSuccess'));
                                void refreshAll();
                              } catch {
                                notify(false, t(lang, 'err_request_failed'));
                              }
                            }}
                          >
                            {u.banned ? <Unlock size={11} /> : <Ban size={11} />}
                            <span>{u.banned ? t(lang, 'adminUnbanBtn') : t(lang, 'adminBanBtn')}</span>
                          </button>

                          <button
                            type="button"
                            className="btn-chess-secondary"
                            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
                            onClick={async () => {
                              try {
                                await onlineClient.adminToggleAdmin(u.id, !u.isAdmin);
                                notify(true, t(lang, 'adminActionSuccess'));
                                void refreshAll();
                              } catch {
                                notify(false, t(lang, 'err_request_failed'));
                              }
                            }}
                          >
                            <ShieldCheck size={11} />
                            <span>{u.isAdmin ? '-Admin' : '+Admin'}</span>
                          </button>

                          <button
                            type="button"
                            className="btn-chess-secondary"
                            style={{ height: 26, padding: '0 8px', fontSize: 11, color: '#fca5a5' }}
                            onClick={async () => {
                              if (!window.confirm(t(lang, 'adminDeleteUserConfirm', { handle: u.handle || u.username }))) {
                                return;
                              }
                              try {
                                await onlineClient.adminDeleteUser(u.id);
                                notify(true, t(lang, 'adminActionSuccess'));
                                onRefreshLeaderboard?.();
                                void refreshAll();
                              } catch {
                                notify(false, t(lang, 'err_request_failed'));
                              }
                            }}
                          >
                            <Trash2 size={11} />
                            <span>{t(lang, 'adminDeleteUserBtn')}</span>
                          </button>
                        </>
                      )}
                    </div>

                    {isEloOpen && (
                      <div
                        style={{
                          paddingTop: 6,
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, minmax(0, 1fr)) auto',
                          gap: 5,
                          alignItems: 'center',
                        }}
                      >
                        <input
                          type="number"
                          value={eloDraft.rapid}
                          onChange={(e) => setEloDraft((d) => ({ ...d, rapid: e.target.value }))}
                          title="Rapid"
                          style={{
                            height: 28,
                            background: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 5,
                            padding: '0 6px',
                            fontSize: 11.5,
                          }}
                        />
                        <input
                          type="number"
                          value={eloDraft.blitz}
                          onChange={(e) => setEloDraft((d) => ({ ...d, blitz: e.target.value }))}
                          title="Blitz"
                          style={{
                            height: 28,
                            background: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 5,
                            padding: '0 6px',
                            fontSize: 11.5,
                          }}
                        />
                        <input
                          type="number"
                          value={eloDraft.bullet}
                          onChange={(e) => setEloDraft((d) => ({ ...d, bullet: e.target.value }))}
                          title="Bullet"
                          style={{
                            height: 28,
                            background: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 5,
                            padding: '0 6px',
                            fontSize: 11.5,
                          }}
                        />
                        <button
                          type="button"
                          className="btn-chess-primary"
                          style={{ height: 28, padding: '0 10px', fontSize: 11.5 }}
                          onClick={() => void handleSaveElo(u.id)}
                        >
                          <Check size={12} />
                        </button>
                      </div>
                    )}

                    {isPwOpen && (
                      <div
                        style={{
                          paddingTop: 6,
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          gap: 6,
                        }}
                      >
                        <input
                          type="password"
                          value={pwDraft}
                          onChange={(e) => setPwDraft(e.target.value)}
                          placeholder={t(lang, 'adminNewPassword')}
                          style={{
                            flex: 1,
                            height: 28,
                            background: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 5,
                            padding: '0 8px',
                            fontSize: 11.5,
                          }}
                        />
                        <button
                          type="button"
                          className="btn-chess-primary"
                          style={{ height: 28, padding: '0 10px', fontSize: 11.5 }}
                          onClick={() => void handleSavePassword(u.id)}
                        >
                          <Check size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* TAB 3: ROOMS */}
        {tab === 'rooms' && (
          <>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>
              {t(lang, 'adminActiveRoomsCount', { n: rooms.length })}
            </div>
            {rooms.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: 16,
                  textAlign: 'center',
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                }}
              >
                {t(lang, 'adminNoRooms')}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {rooms.map((rm) => (
                  <div
                    key={rm.roomId}
                    style={{
                      background: 'var(--bg-panel-elevated)',
                      borderRadius: 8,
                      padding: 10,
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <code style={{ color: '#f6c436', fontWeight: 900, fontSize: 13 }}>{rm.roomCode}</code>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background:
                              rm.status === 'active' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(250, 204, 21, 0.2)',
                            color: rm.status === 'active' ? '#38bdf8' : '#facc15',
                          }}
                        >
                          {rm.status.toUpperCase()}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {rm.timeControlLabel} • {rm.movesCount} ply
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {rm.status === 'active'
                          ? `${rm.white?.username || '?'} vs ${rm.black?.username || '?'}`
                          : `Host: ${rm.host?.username || '?'}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ height: 28, padding: '0 10px', fontSize: 11.5, color: '#fca5a5', flexShrink: 0 }}
                      onClick={async () => {
                        try {
                          await onlineClient.adminCloseRoom(rm.roomId);
                          notify(true, t(lang, 'adminActionSuccess'));
                          void refreshAll();
                        } catch {
                          notify(false, t(lang, 'err_request_failed'));
                        }
                      }}
                    >
                      <X size={12} />
                      <span>{t(lang, 'adminCloseRoomBtn')}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 4: AUDIT LOGS */}
        {tab === 'logs' && (
          <>
            {auditLogs.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 9,
                  padding: 16,
                  textAlign: 'center',
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                }}
              >
                {t(lang, 'adminNoLogs')}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    style={{
                      background: 'var(--bg-panel-elevated)',
                      borderRadius: 7,
                      padding: '7px 10px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: 11.5,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span style={{ fontWeight: 800, color: '#f6c436' }}>
                        @{log.actor} • {log.action}
                      </span>
                      <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                        {new Date(log.ts).toLocaleTimeString()}
                      </span>
                    </div>
                    {log.detail && (
                      <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{log.detail}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
