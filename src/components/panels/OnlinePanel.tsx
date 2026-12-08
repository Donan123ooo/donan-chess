import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogIn,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Settings2,
  ShieldCheck,
  Smartphone,
  Swords,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  ColorChoice,
  IncomingFriendRequest,
  Language,
  MoveRecord,
  OnlineChatMessage,
  OnlineMatchState,
  OnlineUserSummary,
  OpenRoomSummary,
  OutgoingFriendRequest,
  WaitingRoomInfo,
} from '../../types/chess';
import { wsUrlToHttpBase, type ConnectionState, type ServerInfoResponse } from '../../online/client';
import { TIME_CONTROLS } from '../../data/themes';
import { t } from '../../i18n/translations';
import { getRankTier } from '../../utils/elo';
import { MoveList } from '../MoveList';
import { UserAvatarBadge } from '../UserAvatarBadge';

interface OnlinePanelProps {
  lang: Language;
  connectionState: ConnectionState;
  latencyMs?: number | null;
  serverUrl: string;
  serverInfo?: ServerInfoResponse | null;
  user: OnlineUserSummary | null;
  friends: OnlineUserSummary[];
  incomingRequests: IncomingFriendRequest[];
  outgoingRequests: OutgoingFriendRequest[];
  onlinePlayers: OnlineUserSummary[];
  searchResults: OnlineUserSummary[];
  openRooms: OpenRoomSummary[];
  waitingRoom: WaitingRoomInfo | null;
  inQueueTimeId: string | null;
  activeMatch: OnlineMatchState | null;
  matchMoves: MoveRecord[];
  viewPly: number;
  chatMessages: OnlineChatMessage[];
  incomingDrawOffer: boolean;
  incomingRematchFrom: OnlineUserSummary | null;
  rematchSent: boolean;
  confirmResign: boolean;
  opponentOffline?: boolean;
  onChangeServerUrl: (url: string) => void;
  onAutoDetectServer: () => Promise<boolean>;
  onReconnect: () => void;
  onTogglePublicTunnel?: (enable: boolean) => Promise<void>;
  onOpenAuth: (tab: 'login' | 'register') => void;
  onOpenProfile: () => void;
  onInspectPlayer: (userId: string) => void;
  onUpdateProfile: (username: string) => void;
  onSearchUsers: (query: string) => void;
  onSendFriendRequest: (target: string) => void;
  onRespondFriendRequest: (fromId: string, accept: boolean) => void;
  onRemoveFriend: (friendId: string) => void;
  onChallengeUser: (userId: string, timeControlId: string, colorChoice: ColorChoice, isRated: boolean) => void;
  onCreateRoom: (timeControlId: string, colorChoice: ColorChoice, isPublic: boolean, isRated: boolean) => void;
  onJoinRoom: (code: string) => void;
  onCancelRoom: () => void;
  onJoinQueue: (timeControlId: string) => void;
  onLeaveQueue: () => void;
  onSelectPly: (ply: number) => void;
  onFlipBoard: () => void;
  onOfferDraw: () => void;
  onRespondDraw: (accept: boolean) => void;
  onResign: () => void;
  onSendChat: (text: string) => void;
  onRequestRematch: () => void;
  onRespondRematch: (accept: boolean) => void;
  onLeaveFinishedMatch: () => void;
}

const STATUS_DOT: Record<OnlineUserSummary['status'], string> = {
  online: '#22c55e',
  in_game: '#f59e0b',
  offline: '#6b7280',
};

export const OnlinePanel: React.FC<OnlinePanelProps> = ({
  lang,
  connectionState,
  latencyMs = null,
  serverUrl,
  serverInfo = null,
  user,
  friends,
  incomingRequests,
  outgoingRequests,
  onlinePlayers,
  searchResults,
  openRooms,
  waitingRoom,
  inQueueTimeId,
  activeMatch,
  matchMoves,
  viewPly,
  chatMessages,
  incomingDrawOffer,
  incomingRematchFrom,
  rematchSent,
  confirmResign,
  opponentOffline = false,
  onChangeServerUrl,
  onAutoDetectServer,
  onReconnect,
  onTogglePublicTunnel,
  onOpenAuth,
  onOpenProfile,
  onInspectPlayer,
  onUpdateProfile,
  onSearchUsers,
  onSendFriendRequest,
  onRespondFriendRequest,
  onRemoveFriend,
  onChallengeUser,
  onCreateRoom,
  onJoinRoom,
  onCancelRoom,
  onJoinQueue,
  onLeaveQueue,
  onSelectPly,
  onFlipBoard,
  onOfferDraw,
  onRespondDraw,
  onResign,
  onSendChat,
  onRequestRematch,
  onRespondRematch,
  onLeaveFinishedMatch,
}) => {
  const [tab, setTab] = useState<'friends' | 'rooms' | 'match'>('friends');
  const [showServerBox, setShowServerBox] = useState(connectionState !== 'connected');
  const prevConnRef = useRef<ConnectionState>(connectionState);
  useEffect(() => {
    if (prevConnRef.current !== connectionState) {
      if (connectionState === 'connected') setShowServerBox(false);
      else if (connectionState === 'disconnected') setShowServerBox(true);
      prevConnRef.current = connectionState;
    }
  }, [connectionState]);
  const [serverInput, setServerInput] = useState(serverUrl);
  const [detecting, setDetecting] = useState(false);
  const [tunnelBusy, setTunnelBusy] = useState(false);
  const [nameInput, setNameInput] = useState(user?.username || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [friendInput, setFriendInput] = useState('');
  const [challengingId, setChallengingId] = useState<string | null>(null);
  const [challengeTimeId, setChallengeTimeId] = useState('10+0');
  const [challengeColor, setChallengeColor] = useState<ColorChoice>('random');
  const [challengeRated, setChallengeRated] = useState(true);

  const [roomTimeId, setRoomTimeId] = useState('10+0');
  const [roomColor, setRoomColor] = useState<ColorChoice>('random');
  const [roomPublic, setRoomPublic] = useState(true);
  const [roomRated, setRoomRated] = useState(true);
  const [joinCodeInput, setJoinCodeInput] = useState('');

  const [chatText, setChatText] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setServerInput(serverUrl);
  }, [serverUrl]);

  useEffect(() => {
    if (user?.username) {
      setNameInput(user.username);
    }
  }, [user?.username]);

  // Auto-switch to match tab when a match becomes active
  useEffect(() => {
    if (activeMatch) {
      setTab('match');
    }
  }, [activeMatch?.roomId]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chatMessages.length]);

  const copyText = (txt: string, key: string) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const statusColor =
    connectionState === 'connected'
      ? '#22c55e'
      : connectionState === 'connecting'
        ? '#f59e0b'
        : '#ef4444';

  const statusLabel =
    connectionState === 'connected'
      ? t(lang, 'connected')
      : connectionState === 'connecting'
        ? t(lang, 'connecting')
        : t(lang, 'disconnected');

  const friendIds = new Set(friends.map((f) => f.id));
  const otherOnlinePlayers = onlinePlayers.filter((p) => p.id !== user?.id);
  const permanentCloudUrl =
    serverUrl.startsWith('wss://') && !serverUrl.includes('trycloudflare.com')
      ? wsUrlToHttpBase(serverUrl)
      : null;
  const activePublicShareUrl = permanentCloudUrl || serverInfo?.publicUrl || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header + Connection Status */}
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
          <Globe size={18} color="var(--accent-green)" />
          <span style={{ fontSize: 16.5, fontWeight: 800 }}>{t(lang, 'onlineTitle')}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              fontWeight: 700,
              color: statusColor,
              background: 'var(--bg-surface)',
              padding: '3px 8px',
              borderRadius: 999,
              border: '1px solid var(--border-subtle)',
            }}
          >
            {connectionState === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span>
              {statusLabel}
              {connectionState === 'connected' && latencyMs !== null ? ` • ${latencyMs}ms` : ''}
            </span>
          </span>
          {connectionState !== 'connected' && (
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 26, padding: '0 7px', fontSize: 11 }}
              onClick={onReconnect}
              title={t(lang, 'reconnectNow')}
            >
              <RefreshCw size={12} />
            </button>
          )}
          <button
            type="button"
            className="btn-chess-secondary"
            style={{
              height: 26,
              width: 26,
              padding: 0,
              borderColor: showServerBox ? 'var(--accent-green)' : undefined,
            }}
            onClick={() => setShowServerBox((v) => !v)}
            title={t(lang, 'lanConnectTitle')}
          >
            <Settings2 size={13} />
          </button>
        </div>
      </div>

      {/* Collapsible Cross-Device LAN Server Config */}
      {showServerBox && (
        <div
          style={{
            padding: '10px 12px',
            background: 'var(--bg-input)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Smartphone size={13} color="var(--accent-green)" />
              {t(lang, 'lanConnectTitle')}
            </span>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 24, padding: '0 8px', fontSize: 11 }}
              disabled={detecting}
              onClick={async () => {
                setDetecting(true);
                try {
                  await onAutoDetectServer();
                } finally {
                  setDetecting(false);
                }
              }}
            >
              {detecting ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
              <span>{detecting ? t(lang, 'detectingServer') : t(lang, 'autoDetectServer')}</span>
            </button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.35 }}>
            {t(lang, 'lanConnectDesc')}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={serverInput}
              onChange={(e) => setServerInput(e.target.value)}
              placeholder="192.168.1.4:3001"
              style={{
                flex: 1,
                height: 32,
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
                borderRadius: 6,
                padding: '0 8px',
                fontSize: 12,
              }}
            />
            <button
              type="button"
              className="btn-chess-primary"
              style={{ height: 32, padding: '0 11px', fontSize: 12 }}
              onClick={() => {
                onChangeServerUrl(serverInput);
              }}
            >
              {t(lang, 'reconnectNow')}
            </button>
          </div>

          {serverInfo && serverInfo.wsUrls.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {serverInfo.wsUrls.map((u, i) => (
                  <button
                    key={u}
                    type="button"
                    className="lan-chip"
                    onClick={() => {
                      navigator.clipboard?.writeText(u).catch(() => {});
                      setCopiedKey(`ws-${i}`);
                      setTimeout(() => setCopiedKey(null), 1500);
                    }}
                  >
                    {copiedKey === `ws-${i}` ? <Check size={11} color="var(--accent-green)" /> : <Copy size={11} />}
                    <span>{u.replace('ws://', '').replace('/ws', '')}</span>
                  </button>
                ))}
                {serverInfo.webUrls[0] && (
                  <button
                    type="button"
                    className="lan-chip"
                    onClick={() => {
                      const webUrl = `${serverInfo.webUrls[0]}/?server=${encodeURIComponent(serverInfo.wsUrls[0] || '')}`;
                      navigator.clipboard?.writeText(webUrl).catch(() => {});
                      setCopiedKey('web');
                      setTimeout(() => setCopiedKey(null), 1500);
                    }}
                  >
                    {copiedKey === 'web' ? <Check size={11} color="var(--accent-green)" /> : <Link2 size={11} />}
                    <span>{t(lang, 'copyWebLink')}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Cross-Network Public Internet Tunnel Section */}
          <div
            style={{
              marginTop: 2,
              padding: '8px 9px',
              borderRadius: 7,
              background: serverInfo?.publicUrl ? 'var(--accent-soft)' : 'var(--bg-surface)',
              border: serverInfo?.publicUrl
                ? '1px solid var(--accent-green)'
                : '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Globe size={13} color="var(--accent-green)" />
                <span>{t(lang, 'internetPlayTitle')}</span>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: serverInfo?.publicUrl
                      ? '#22c55e'
                      : serverInfo?.tunnelStatus === 'starting'
                        ? '#f59e0b'
                        : 'var(--text-muted)',
                  }}
                >
                  {serverInfo?.publicUrl
                    ? t(lang, 'internetPlayActive')
                    : serverInfo?.tunnelStatus === 'starting'
                      ? t(lang, 'internetPlayStarting')
                      : t(lang, 'internetPlayOff')}
                </span>
                {onTogglePublicTunnel && (
                  <button
                    type="button"
                    className="btn-chess-secondary"
                    style={{ height: 22, padding: '0 8px', fontSize: 10.5 }}
                    disabled={tunnelBusy || serverInfo?.tunnelStatus === 'starting'}
                    onClick={async () => {
                      setTunnelBusy(true);
                      try {
                        await onTogglePublicTunnel(!serverInfo?.publicUrl);
                      } finally {
                        setTunnelBusy(false);
                      }
                    }}
                  >
                    {(tunnelBusy || serverInfo?.tunnelStatus === 'starting') && (
                      <Loader2 size={10} className="animate-spin" />
                    )}
                    <span>
                      {serverInfo?.publicUrl ? t(lang, 'disableInternetBtn') : t(lang, 'enableInternetBtn')}
                    </span>
                  </button>
                )}
              </div>
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', lineHeight: 1.35 }}>
              {t(lang, 'internetPlayHint')}
            </div>
            {serverInfo?.publicUrl && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                <button
                  type="button"
                  className="lan-chip"
                  style={{ borderColor: 'var(--accent-green)' }}
                  onClick={() => {
                    copyText(serverInfo.publicUrl || '', 'internet-web');
                  }}
                >
                  {copiedKey === 'internet-web' ? (
                    <Check size={11} color="var(--accent-green)" />
                  ) : (
                    <Link2 size={11} color="var(--accent-green)" />
                  )}
                  <span>{t(lang, 'copyInternetLink')}</span>
                </button>
                {serverInfo.publicWsUrl && (
                  <button
                    type="button"
                    className="lan-chip"
                    onClick={() => copyText(serverInfo.publicWsUrl || '', 'internet-ws')}
                  >
                    {copiedKey === 'internet-ws' ? (
                      <Check size={11} color="var(--accent-green)" />
                    ) : (
                      <Copy size={11} />
                    )}
                    <span>{serverInfo.publicUrl.replace(/^https?:\/\//, '')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick 1-Tap Cross-Network Internet Share Strip when Connected & Collapsed */}
      {connectionState === 'connected' && !showServerBox && activePublicShareUrl && !activeMatch && (
        <div
          style={{
            padding: '6px 12px',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#4ade80',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <Globe size={12} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activePublicShareUrl.replace(/^https?:\/\//, '')}
            </span>
          </span>
          <button
            type="button"
            className="btn-chess-secondary"
            style={{ height: 24, padding: '0 8px', fontSize: 11, flexShrink: 0 }}
            onClick={() => copyText(activePublicShareUrl, 'internet-strip')}
          >
            {copiedKey === 'internet-strip' ? <Check size={11} color="#4ade80" /> : <Link2 size={11} />}
            <span>{copiedKey === 'internet-strip' ? t(lang, 'inviteLinkCopied') : t(lang, 'copyInternetLink')}</span>
          </button>
        </div>
      )}

      {/* Mandatory Login Gate for Online Play */}
      {!user?.isRegistered && !activeMatch ? (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 360,
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-strong)',
              borderRadius: 14,
              padding: '22px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(246, 196, 54, 0.24), rgba(217, 155, 16, 0.08))',
                border: '1.5px solid var(--accent-green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-green)',
              }}
            >
              <Lock size={26} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: 'var(--text-primary)' }}>
                {t(lang, 'onlineLoginGateTitle')}
              </h3>
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.48, color: 'var(--text-secondary)' }}>
                {t(lang, 'onlineLoginGateDesc')}
              </p>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 11px',
                borderRadius: 999,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                fontSize: 11.5,
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: connectionState === 'connected' ? '#22c55e' : '#f59e0b',
                }}
              />
              <span>{t(lang, 'onlineCount', { n: onlinePlayers.length })}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', marginTop: 2 }}>
              <button
                type="button"
                className="btn-chess-primary"
                style={{ width: '100%', height: 40, fontSize: 13.5 }}
                onClick={() => onOpenAuth('login')}
              >
                <LogIn size={16} />
                <span>{t(lang, 'login')}</span>
              </button>
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ width: '100%', height: 38, fontSize: 13 }}
                onClick={() => onOpenAuth('register')}
              >
                <ShieldCheck size={15} />
                <span>{t(lang, 'register')}</span>
              </button>
            </div>

            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {t(lang, 'onlineLoginGateHint')}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* User Identity + Friend Code Strip */}
          {user && (
            <div
              style={{
                padding: '9px 12px',
                background: 'var(--bg-panel-elevated)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', display: 'flex' }}
                  title={t(lang, 'profileTitle')}
                >
                  <UserAvatarBadge avatar={user.avatar} size={34} rounded={8} onlineDot={user.status} />
                </button>
                {user.isRegistered ? (
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.flag} {user.username}
                      </span>
                      {user.isAdmin && (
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
                            flexShrink: 0,
                          }}
                        >
                          <Crown size={10} />
                          {t(lang, 'adminBadge')}
                        </span>
                      )}
                      <span
                        className="rank-pill"
                        style={{
                          color: getRankTier(user.ratings.rapid, lang).color,
                          background: getRankTier(user.ratings.rapid, lang).bg,
                          borderColor: getRankTier(user.ratings.rapid, lang).color,
                        }}
                      >
                        {user.ratings.rapid}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      @{user.handle} • {getRankTier(user.ratings.rapid, lang).label}
                    </div>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={24}
                      style={{
                        flex: 1,
                        height: 30,
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 5,
                        padding: '0 8px',
                        fontSize: 12.5,
                        fontWeight: 700,
                      }}
                    />
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
                      #{user.tag}
                    </span>
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ height: 30, padding: '0 9px', fontSize: 11.5 }}
                      onClick={() => {
                        if (nameInput.trim()) onUpdateProfile(nameInput.trim());
                      }}
                    >
                      {t(lang, 'saveProfile')}
                    </button>
                  </>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{t(lang, 'friendCode')}:</span>
                  <code
                    style={{
                      background: 'var(--bg-input)',
                      color: 'var(--accent-green)',
                      padding: '2px 7px',
                      borderRadius: 4,
                      fontWeight: 800,
                      fontSize: 12.5,
                      letterSpacing: '0.06em',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {user.friendCode}
                  </code>
                  <button
                    type="button"
                    className="btn-chess-secondary"
                    style={{ height: 24, padding: '0 7px', fontSize: 11 }}
                    onClick={() => copyText(user.friendCode, 'fc')}
                    title={t(lang, 'friendCode')}
                  >
                    {copiedKey === 'fc' ? <Check size={12} color="var(--accent-green)" /> : <Copy size={12} />}
                  </button>
                </div>

                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
                  {t(lang, 'onlineCount', { n: onlinePlayers.length })}
                </span>
              </div>
            </div>
          )}

      {/* Sub-tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: activeMatch ? '1fr 1fr 1fr' : '1fr 1fr',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={() => setTab('friends')}
          style={{
            height: 36,
            border: 'none',
            background: tab === 'friends' ? 'var(--bg-panel)' : 'transparent',
            color: tab === 'friends' ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
            borderBottom: tab === 'friends' ? '2px solid var(--accent-green)' : '2px solid transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Users size={14} />
          <span>{t(lang, 'tabFriends')}</span>
          {incomingRequests.length > 0 && (
            <span
              style={{
                background: '#ef4444',
                color: '#ffffff',
                borderRadius: 999,
                padding: '0 6px',
                fontSize: 10.5,
                fontWeight: 800,
              }}
            >
              {incomingRequests.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('rooms')}
          style={{
            height: 36,
            border: 'none',
            background: tab === 'rooms' ? 'var(--bg-panel)' : 'transparent',
            color: tab === 'rooms' ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
            borderBottom: tab === 'rooms' ? '2px solid var(--accent-green)' : '2px solid transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Swords size={14} />
          <span>{t(lang, 'tabRooms')}</span>
        </button>

        {activeMatch && (
          <button
            type="button"
            onClick={() => setTab('match')}
            style={{
              height: 36,
              border: 'none',
              background: tab === 'match' ? 'var(--bg-panel)' : 'transparent',
              color: tab === 'match' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 12.5,
              cursor: 'pointer',
              borderBottom: tab === 'match' ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}
          >
            {t(lang, 'tabMatch')}
          </button>
        )}
      </div>

      {/* FRIENDS TAB */}
      {tab === 'friends' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Add Friend Box */}
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={friendInput}
              onChange={(e) => {
                setFriendInput(e.target.value);
                onSearchUsers(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && friendInput.trim()) {
                  onSendFriendRequest(friendInput.trim());
                  setFriendInput('');
                }
              }}
              placeholder={t(lang, 'addFriendPlaceholder')}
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
              style={{ height: 34, padding: '0 11px', fontSize: 12.5 }}
              disabled={!friendInput.trim() || connectionState !== 'connected'}
              onClick={() => {
                onSendFriendRequest(friendInput.trim());
                setFriendInput('');
              }}
            >
              <UserPlus size={14} />
              <span>{t(lang, 'addFriendBtn')}</span>
            </button>
          </div>

          {/* Live Search Matches when typing */}
          {friendInput.trim() && searchResults.length > 0 && (
            <div
              style={{
                background: 'var(--bg-panel-elevated)',
                borderRadius: 7,
                padding: 8,
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {searchResults.map((u) => (
                <div
                  key={u.id}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: STATUS_DOT[u.status],
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: 12.5, fontWeight: 700, truncate: 'ellipsis' } as React.CSSProperties}>
                      {u.username} <span style={{ color: 'var(--text-muted)' }}>({u.friendCode})</span>
                    </span>
                  </div>
                  {!friendIds.has(u.id) && (
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
                      onClick={() => {
                        onSendFriendRequest(u.id);
                        setFriendInput('');
                      }}
                    >
                      <UserPlus size={12} />
                      <span>{t(lang, 'addFriendBtn')}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Incoming Friend Requests */}
          {incomingRequests.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase' }}>
                {t(lang, 'pendingRequests')} ({incomingRequests.length})
              </div>
              {incomingRequests.map((req) => (
                <div
                  key={req.from.id}
                  style={{
                    background: 'var(--bg-panel-elevated)',
                    borderRadius: 7,
                    padding: '8px 10px',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      {req.from.flag} {req.from.username}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {req.from.friendCode} • Elo {req.from.ratings.rapid}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button
                      type="button"
                      className="btn-chess-primary"
                      style={{ height: 28, padding: '0 9px', fontSize: 11.5 }}
                      onClick={() => onRespondFriendRequest(req.from.id, true)}
                    >
                      <Check size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-chess-secondary"
                      style={{ height: 28, padding: '0 9px', fontSize: 11.5 }}
                      onClick={() => onRespondFriendRequest(req.from.id, false)}
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Outgoing Friend Requests */}
          {outgoingRequests.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                {t(lang, 'sentRequests')} ({outgoingRequests.length})
              </div>
              {outgoingRequests.map((req) => (
                <div
                  key={req.to.id}
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-surface)',
                    padding: '5px 9px',
                    borderRadius: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>
                    {req.to.username} ({req.to.friendCode})
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>...</span>
                </div>
              ))}
            </div>
          )}

          {/* Friends List */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>
              {t(lang, 'friendsList')} ({friends.length})
            </div>
            {friends.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 7,
                  padding: '14px 12px',
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                }}
              >
                {t(lang, 'noFriendsYet')}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {friends.map((fr) => {
                  const isOpen = challengingId === fr.id;
                  return (
                    <div
                      key={fr.id}
                      style={{
                        background: 'var(--bg-panel-elevated)',
                        borderRadius: 8,
                        padding: '8px 10px',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => onInspectPlayer(fr.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            minWidth: 0,
                            background: 'transparent',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: 'inherit',
                          }}
                        >
                          <UserAvatarBadge avatar={fr.avatar} size={32} rounded={7} onlineDot={fr.status} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {fr.flag} {fr.username}{' '}
                              <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 500 }}>
                                ({fr.ratings.rapid})
                              </span>
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {t(lang, `status_${fr.status}`)} • {fr.friendCode}
                            </div>
                          </div>
                        </button>

                        <div style={{ display: 'flex', gap: 5 }}>
                          <button
                            type="button"
                            className="btn-chess-primary"
                            style={{ height: 28, padding: '0 9px', fontSize: 11.5 }}
                            disabled={fr.status === 'offline'}
                            onClick={() => setChallengingId(isOpen ? null : fr.id)}
                          >
                            <Swords size={13} />
                            <span>{t(lang, 'challengeBtn')}</span>
                          </button>
                          <button
                            type="button"
                            className="btn-chess-secondary"
                            style={{ height: 28, padding: '0 7px' }}
                            onClick={() => onRemoveFriend(fr.id)}
                            title={t(lang, 'removeFriend')}
                          >
                            <UserMinus size={13} />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div
                          style={{
                            paddingTop: 7,
                            borderTop: '1px solid var(--border-subtle)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <select
                              value={challengeTimeId}
                              onChange={(e) => setChallengeTimeId(e.target.value)}
                              style={{
                                flex: 1,
                                height: 28,
                                background: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 5,
                                fontSize: 12,
                                padding: '0 6px',
                              }}
                            >
                              {TIME_CONTROLS.map((tc) => (
                                <option key={tc.id} value={tc.id}>
                                  {tc.label} ({tc.category})
                                </option>
                              ))}
                            </select>
                            <select
                              value={challengeColor}
                              onChange={(e) => setChallengeColor(e.target.value as ColorChoice)}
                              style={{
                                height: 28,
                                background: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 5,
                                fontSize: 12,
                                padding: '0 6px',
                              }}
                            >
                              <option value="random">{t(lang, 'random')}</option>
                              <option value="w">{t(lang, 'white')}</option>
                              <option value="b">{t(lang, 'black')}</option>
                            </select>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={challengeRated}
                                onChange={(e) => setChallengeRated(e.target.checked)}
                                style={{ accentColor: 'var(--accent-green)' }}
                              />
                              <span>{challengeRated ? t(lang, 'ratedGame') : t(lang, 'casualGame')}</span>
                            </label>
                            <button
                              type="button"
                              className="btn-chess-primary"
                              style={{ height: 28, padding: '0 12px', fontSize: 11.5 }}
                              onClick={() => {
                                onChallengeUser(fr.id, challengeTimeId, challengeColor, challengeRated);
                                setChallengingId(null);
                              }}
                            >
                              {t(lang, 'sendChallenge')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Online Players Lobby */}
          {otherOnlinePlayers.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>
                {t(lang, 'onlinePlayersTitle')} ({otherOnlinePlayers.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {otherOnlinePlayers.map((p) => {
                  const isFr = friendIds.has(p.id);
                  return (
                    <div
                      key={p.id}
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
                      <button
                        type="button"
                        onClick={() => onInspectPlayer(p.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                          minWidth: 0,
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          color: 'inherit',
                          textAlign: 'left',
                          flex: 1,
                        }}
                      >
                        <UserAvatarBadge avatar={p.avatar} size={28} rounded={6} onlineDot={p.status} />
                        <span style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.flag} {p.username} ({p.ratings.rapid})
                        </span>
                        {p.isAdmin && (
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
                      </button>
                      <div style={{ display: 'flex', gap: 5 }}>
                        {!isFr ? (
                          <button
                            type="button"
                            className="btn-chess-secondary"
                            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
                            onClick={() => onSendFriendRequest(p.id)}
                          >
                            <UserPlus size={12} />
                            <span>{t(lang, 'addFriendBtn')}</span>
                          </button>
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--accent-green)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <UserCheck size={12} />
                          </span>
                        )}
                        <button
                          type="button"
                          className="btn-chess-primary"
                          style={{ height: 26, padding: '0 8px', fontSize: 11 }}
                          onClick={() => onChallengeUser(p.id, '10+0', 'random', true)}
                        >
                          <Swords size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ROOMS TAB */}
      {tab === 'rooms' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Quick Online Matchmaking */}
          {inQueueTimeId ? (
            <div
              style={{
                background: 'var(--bg-panel-elevated)',
                borderRadius: 8,
                padding: 12,
                border: '1px solid var(--accent-green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>
                <Loader2 size={16} className="animate-spin" />
                <span>{t(lang, 'searchingRealOpponent')}</span>
              </div>
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                onClick={onLeaveQueue}
              >
                {t(lang, 'cancelSearch')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-chess-primary"
              style={{ width: '100%', height: 42, fontSize: 14 }}
              disabled={connectionState !== 'connected'}
              onClick={() => onJoinQueue(roomTimeId)}
            >
              <Globe size={16} />
              <span>{t(lang, 'quickMatchOnline')} ({TIME_CONTROLS.find((x) => x.id === roomTimeId)?.label})</span>
            </button>
          )}

          {/* Create Room / Waiting Room */}
          {waitingRoom ? (
            <div
              style={{
                background: 'var(--bg-panel-elevated)',
                borderRadius: 8,
                padding: 14,
                border: '1px solid var(--accent-green)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700 }}>
                <Loader2 size={16} className="animate-spin" color="var(--accent-green)" />
                <span>{t(lang, 'waitingRoomTitle')}</span>
              </div>

              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  letterSpacing: '0.18em',
                  color: 'var(--accent-green)',
                  background: 'var(--bg-input)',
                  padding: '8px 18px',
                  borderRadius: 8,
                  border: '1px solid var(--border-strong)',
                }}
              >
                {waitingRoom.roomCode}
              </div>

              <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                <button
                  type="button"
                  className="btn-chess-primary"
                  style={{ flex: 1, height: 36, fontSize: 12.5 }}
                  onClick={() => {
                    const shareBase = activePublicShareUrl || serverInfo?.webUrls?.[0] || window.location.origin;
                    const lanWs = activePublicShareUrl ? null : serverInfo?.wsUrls?.[0];
                    const url = lanWs
                      ? `${shareBase}/?server=${encodeURIComponent(lanWs)}&join=${waitingRoom.roomCode}`
                      : `${shareBase}/?join=${waitingRoom.roomCode}`;
                    copyText(url, 'invite');
                  }}
                >
                  {copiedKey === 'invite' ? <Check size={14} /> : <Link2 size={14} />}
                  <span>{copiedKey === 'invite' ? t(lang, 'inviteLinkCopied') : t(lang, 'copyInviteLink')}</span>
                </button>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 36, padding: '0 12px', fontSize: 12.5 }}
                  onClick={onCancelRoom}
                >
                  {t(lang, 'cancelSearch')}
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'var(--bg-panel-elevated)',
                borderRadius: 8,
                padding: 12,
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800 }}>{t(lang, 'createRoom')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <select
                  value={roomTimeId}
                  onChange={(e) => setRoomTimeId(e.target.value)}
                  style={{
                    height: 32,
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 5,
                    fontSize: 12.5,
                    padding: '0 7px',
                  }}
                >
                  {TIME_CONTROLS.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.label} ({tc.category})
                    </option>
                  ))}
                </select>
                <select
                  value={roomColor}
                  onChange={(e) => setRoomColor(e.target.value as ColorChoice)}
                  style={{
                    height: 32,
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 5,
                    fontSize: 12.5,
                    padding: '0 7px',
                  }}
                >
                  <option value="random">{t(lang, 'random')}</option>
                  <option value="w">{t(lang, 'white')}</option>
                  <option value="b">{t(lang, 'black')}</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={roomPublic}
                    onChange={(e) => setRoomPublic(e.target.checked)}
                    style={{ accentColor: 'var(--accent-green)' }}
                  />
                  <span>{t(lang, 'publicRoom')}</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={roomRated}
                    onChange={(e) => setRoomRated(e.target.checked)}
                    style={{ accentColor: 'var(--accent-green)' }}
                  />
                  <span>{roomRated ? t(lang, 'ratedGame') : t(lang, 'casualGame')}</span>
                </label>
              </div>
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 36, fontSize: 13 }}
                disabled={connectionState !== 'connected'}
                onClick={() => onCreateRoom(roomTimeId, roomColor, roomPublic, roomRated)}
              >
                <Plus size={15} />
                <span>{t(lang, 'createRoomBtn')}</span>
              </button>
            </div>
          )}

          {/* Join Room by Code */}
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && joinCodeInput.trim()) {
                  onJoinRoom(joinCodeInput.trim());
                  setJoinCodeInput('');
                }
              }}
              maxLength={8}
              placeholder={t(lang, 'joinRoomPlaceholder')}
              style={{
                flex: 1,
                height: 34,
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
                borderRadius: 6,
                padding: '0 9px',
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            />
            <button
              type="button"
              className="btn-chess-primary"
              style={{ height: 34, padding: '0 14px', fontSize: 12.5 }}
              disabled={!joinCodeInput.trim() || connectionState !== 'connected'}
              onClick={() => {
                onJoinRoom(joinCodeInput.trim());
                setJoinCodeInput('');
              }}
            >
              {t(lang, 'joinRoomBtn')}
            </button>
          </div>

          {/* Open Public Rooms */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>
              {t(lang, 'openRoomsTitle')} ({openRooms.length})
            </div>
            {openRooms.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 7,
                  padding: 12,
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                }}
              >
                {t(lang, 'noOpenRooms')}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {openRooms.map((rm) => (
                  <div
                    key={rm.roomId}
                    style={{
                      background: 'var(--bg-surface)',
                      borderRadius: 7,
                      padding: '8px 10px',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {rm.host.flag} {rm.host.username} ({rm.host.ratings.rapid})
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {rm.timeControlLabel} • {rm.isRated === false ? t(lang, 'casualBadge') : t(lang, 'ratedBadge')} •{' '}
                        {t(lang, 'roomCodeLabel')}: {rm.roomCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-chess-primary"
                      style={{ height: 30, padding: '0 12px', fontSize: 12 }}
                      disabled={rm.host.id === user?.id}
                      onClick={() => onJoinRoom(rm.roomCode)}
                    >
                      {t(lang, 'joinRoomBtn')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVE MATCH TAB */}
      {tab === 'match' && activeMatch && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {opponentOffline && activeMatch.status === 'active' && (
            <div
              style={{
                padding: '7px 12px',
                background: 'rgba(245, 158, 11, 0.16)',
                borderBottom: '1px solid rgba(245, 158, 11, 0.35)',
                fontSize: 12,
                fontWeight: 700,
                color: '#fbbf24',
              }}
            >
              {t(lang, 'opponentReconnecting')}
            </div>
          )}
          {/* Incoming Draw Offer */}
          {incomingDrawOffer && activeMatch.status === 'active' && (
            <div
              style={{
                padding: '8px 12px',
                background: 'rgba(245, 158, 11, 0.16)',
                borderBottom: '1px solid rgba(245, 158, 11, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              <span>{t(lang, 'drawOfferReceived')}</span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button
                  type="button"
                  className="btn-chess-primary"
                  style={{ height: 26, padding: '0 9px', fontSize: 11.5 }}
                  onClick={() => onRespondDraw(true)}
                >
                  {t(lang, 'accept')}
                </button>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 26, padding: '0 9px', fontSize: 11.5 }}
                  onClick={() => onRespondDraw(false)}
                >
                  {t(lang, 'decline')}
                </button>
              </div>
            </div>
          )}

          {/* Incoming Rematch Offer */}
          {incomingRematchFrom && activeMatch.status === 'finished' && (
            <div
              style={{
                padding: '8px 12px',
                background: 'var(--accent-soft)',
                borderBottom: '1px solid var(--accent-green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              <span>
                {incomingRematchFrom.username}: {t(lang, 'rematchReceived')}
              </span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button
                  type="button"
                  className="btn-chess-primary"
                  style={{ height: 26, padding: '0 9px', fontSize: 11.5 }}
                  onClick={() => onRespondRematch(true)}
                >
                  {t(lang, 'accept')}
                </button>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 26, padding: '0 9px', fontSize: 11.5 }}
                  onClick={() => onRespondRematch(false)}
                >
                  {t(lang, 'decline')}
                </button>
              </div>
            </div>
          )}

          <MoveList
            moves={matchMoves}
            viewPly={viewPly}
            lang={lang}
            onSelectPly={onSelectPly}
            onFlipBoard={onFlipBoard}
            isGameActive={activeMatch.status === 'active'}
            confirmResign={confirmResign}
            onOfferDraw={onOfferDraw}
            onResign={onResign}
            onNewGame={
              activeMatch.status === 'finished'
                ? () => {
                    onLeaveFinishedMatch();
                    setTab('rooms');
                  }
                : undefined
            }
          />

          {activeMatch.status === 'finished' && (
            <div style={{ padding: '6px 10px', background: 'var(--bg-panel-header)', display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn-chess-primary"
                style={{ flex: 1, height: 34, fontSize: 13 }}
                disabled={rematchSent}
                onClick={onRequestRematch}
              >
                {rematchSent ? t(lang, 'rematchSent') : t(lang, 'rematch')}
              </button>
            </div>
          )}

          {/* Real-time In-Game Chat */}
          <div
            style={{
              height: 155,
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-panel-elevated)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                padding: '5px 10px',
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--text-muted)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <MessageSquare size={12} />
              <span>{t(lang, 'liveChat')}</span>
            </div>
            <div
              ref={chatScrollRef}
              style={{ flex: 1, overflowY: 'auto', padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              {chatMessages.map((m) => (
                <div key={m.id} style={{ fontSize: 12, lineHeight: 1.35 }}>
                  <span style={{ fontWeight: 700, color: m.senderId === user?.id ? 'var(--accent-green)' : '#f59e0b' }}>
                    {m.senderName}:{' '}
                  </span>
                  <span style={{ color: 'var(--text-primary)' }}>{m.text}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 5, padding: 6, borderTop: '1px solid var(--border-subtle)' }}>
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && chatText.trim()) {
                    onSendChat(chatText.trim());
                    setChatText('');
                  }
                }}
                placeholder={t(lang, 'chatPlaceholder')}
                style={{
                  flex: 1,
                  height: 28,
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 5,
                  padding: '0 8px',
                  fontSize: 12,
                }}
              />
              <button
                type="button"
                className="btn-chess-primary"
                style={{ height: 28, padding: '0 10px', fontSize: 12 }}
                onClick={() => {
                  if (chatText.trim()) {
                    onSendChat(chatText.trim());
                    setChatText('');
                  }
                }}
              >
                <Send size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
