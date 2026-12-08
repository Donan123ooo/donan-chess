import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, LogIn, RefreshCw, ShieldCheck, UserPlus, Wifi, WifiOff, X } from 'lucide-react';
import type { Language, UserAvatar } from '../types/chess';
import type { ConnectionState } from '../online/client';
import { t } from '../i18n/translations';
import { AVATAR_EMOJIS, AVATAR_GRADIENTS, COUNTRY_FLAGS, DEFAULT_USER_AVATAR } from '../utils/elo';
import { UserAvatarBadge } from './UserAvatarBadge';

interface AuthModalProps {
  lang: Language;
  initialTab?: 'login' | 'register';
  defaultDisplayName?: string;
  defaultFlag?: string;
  defaultAvatar?: UserAvatar;
  connectionState?: ConnectionState;
  serverUrl?: string;
  onChangeServerUrl?: (url: string) => void;
  onAutoDetectServer?: () => Promise<boolean>;
  onLogin: (handle: string, password: string) => Promise<void>;
  onRegister: (params: {
    handle: string;
    displayName: string;
    password: string;
    flag: string;
    avatar: UserAvatar;
  }) => Promise<void>;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  lang,
  initialTab = 'login',
  defaultDisplayName = '',
  defaultFlag = '🇻🇳',
  defaultAvatar = DEFAULT_USER_AVATAR,
  connectionState = 'connected',
  serverUrl = '',
  onChangeServerUrl,
  onAutoDetectServer,
  onLogin,
  onRegister,
  onClose,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState(
    defaultDisplayName && defaultDisplayName !== 'Kỳ Thủ (You)' ? defaultDisplayName : '',
  );
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [flag, setFlag] = useState(defaultFlag);
  const [avatar, setAvatar] = useState<UserAvatar>(defaultAvatar);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showServerFixer, setShowServerFixer] = useState(connectionState !== 'connected');
  const [serverInput, setServerInput] = useState(serverUrl);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    setServerInput(serverUrl);
  }, [serverUrl]);

  useEffect(() => {
    if (connectionState === 'disconnected') {
      setShowServerFixer(true);
    }
  }, [connectionState]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanHandle = handle.trim().toLowerCase().replace(/^@/, '');
    if (!/^[a-z0-9_.]{3,20}$/.test(cleanHandle)) {
      setErrorMsg(t(lang, 'err_invalid_handle'));
      return;
    }
    if (tab === 'register' && password.length < 6) {
      setErrorMsg(t(lang, 'err_weak_password'));
      return;
    }
    if (tab === 'login' && password.length < 1) {
      setErrorMsg(t(lang, 'err_invalid_credentials'));
      return;
    }

    if (tab === 'register' && password !== confirmPw) {
      setErrorMsg(t(lang, 'passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        await onLogin(cleanHandle, password);
      } else {
        await onRegister({
          handle: cleanHandle,
          displayName: displayName.trim() || cleanHandle,
          password,
          flag,
          avatar,
        });
      }
      onClose();
    } catch (err) {
      const typedErr = err as { code?: string; serverUrl?: string };
      const code = typedErr?.code || 'request_failed';
      if (code === 'network_unreachable' || code === 'request_failed') {
        setShowServerFixer(true);
      }
      const targetUrl = typedErr?.serverUrl || serverUrl || '';
      const translated = t(lang, `err_${code}`, { url: targetUrl });
      setErrorMsg(translated === `err_${code}` ? t(lang, 'err_request_failed') : translated);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 120,
        padding: 14,
      }}
      onClick={onClose}
    >
      <div
        className="glass-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          maxHeight: '90dvh',
          background: 'var(--bg-panel)',
          color: 'var(--text-primary)',
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid var(--border-strong)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '13px 16px',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color="var(--accent-green)" />
            {t(lang, 'accountTitle')}
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
          >
            <X size={19} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg(null);
            }}
            style={{
              height: 40,
              border: 'none',
              background: tab === 'login' ? 'var(--bg-panel)' : 'transparent',
              color: tab === 'login' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
              borderBottom: tab === 'login' ? '2px solid var(--accent-green)' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <LogIn size={15} />
            <span>{t(lang, 'login')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg(null);
            }}
            style={{
              height: 40,
              border: 'none',
              background: tab === 'register' ? 'var(--bg-panel)' : 'transparent',
              color: tab === 'register' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
              borderBottom: tab === 'register' ? '2px solid var(--accent-green)' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <UserPlus size={15} />
            <span>{t(lang, 'register')}</span>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              padding: '8px 10px',
              borderRadius: 7,
              background: 'var(--accent-soft)',
              border: '1px solid var(--border-subtle)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
            }}
          >
            {tab === 'register' ? t(lang, 'upgradeGuestHint') : t(lang, 'authBannerDesc')}
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 7,
                background: 'rgba(239, 68, 68, 0.16)',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                color: '#fca5a5',
                fontSize: 12.5,
                fontWeight: 600,
                lineHeight: 1.4,
              }}
            >
              {errorMsg}
            </div>
          )}

          {showServerFixer && onChangeServerUrl && (
            <div
              style={{
                padding: '9px 10px',
                borderRadius: 8,
                background: 'var(--bg-panel-elevated)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: connectionState === 'connected' ? '#22c55e' : '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  {connectionState === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
                  <span>
                    {t(lang, 'authServerStatus')}:{' '}
                    {connectionState === 'connected'
                      ? t(lang, 'connected')
                      : connectionState === 'connecting'
                        ? t(lang, 'connecting')
                        : t(lang, 'disconnected')}
                  </span>
                </span>
                {onAutoDetectServer && (
                  <button
                    type="button"
                    className="btn-chess-secondary"
                    style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                    disabled={detecting}
                    onClick={async () => {
                      setDetecting(true);
                      setErrorMsg(null);
                      try {
                        const ok = await onAutoDetectServer();
                        if (!ok) setErrorMsg(t(lang, 'serverNotFoundToast'));
                      } finally {
                        setDetecting(false);
                      }
                    }}
                  >
                    {detecting ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
                    <span>{detecting ? t(lang, 'detectingServer') : t(lang, 'autoDetectServer')}</span>
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  value={serverInput}
                  onChange={(e) => setServerInput(e.target.value)}
                  placeholder="192.168.1.4:3001"
                  style={{
                    flex: 1,
                    height: 30,
                    borderRadius: 6,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    padding: '0 8px',
                    fontSize: 12,
                  }}
                />
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 30, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() => {
                    setErrorMsg(null);
                    onChangeServerUrl(serverInput);
                  }}
                >
                  {t(lang, 'reconnectNow')}
                </button>
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
              {t(lang, 'handleLabel')}
            </label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder={t(lang, 'handlePlaceholder')}
              autoComplete="username"
              required
              style={{
                width: '100%',
                height: 38,
                borderRadius: 7,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                padding: '0 10px',
                fontSize: 13.5,
              }}
            />
          </div>

          {tab === 'register' && (
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
                {t(lang, 'displayNameLabel')}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t(lang, 'displayNamePlaceholder')}
                maxLength={24}
                style={{
                  width: '100%',
                  height: 38,
                  borderRadius: 7,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  padding: '0 10px',
                  fontSize: 13.5,
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
              {t(lang, 'passwordLabel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={tab === 'login' ? 1 : 6}
                style={{
                  width: '100%',
                  height: 38,
                  borderRadius: 7,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  padding: '0 38px 0 10px',
                  fontSize: 13.5,
                }}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {tab === 'register' && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  {t(lang, 'confirmPasswordLabel')}
                </label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  style={{
                    width: '100%',
                    height: 38,
                    borderRadius: 7,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    padding: '0 10px',
                    fontSize: 13.5,
                  }}
                />
              </div>

              {/* Avatar & Flag Picker */}
              <div
                style={{
                  background: 'var(--bg-panel-elevated)',
                  borderRadius: 8,
                  padding: 10,
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <UserAvatarBadge avatar={avatar} size={42} rounded={9} />
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t(lang, 'avatarLabel')}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {t(lang, 'flagLabel')}: {flag}
                      </div>
                    </div>
                  </div>
                  <select
                    value={flag}
                    onChange={(e) => setFlag(e.target.value)}
                    style={{
                      height: 30,
                      borderRadius: 6,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      padding: '0 6px',
                      fontSize: 14,
                    }}
                  >
                    {COUNTRY_FLAGS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {AVATAR_EMOJIS.slice(0, 12).map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, emoji: em }))}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        border: avatar.emoji === em ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                        background: avatar.emoji === em ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontSize: 15,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {AVATAR_GRADIENTS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, bg }))}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        background: bg,
                        border: avatar.bg === bg ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn-chess-primary"
            style={{ height: 42, fontSize: 14.5, marginTop: 4 }}
            disabled={loading}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            <span>{tab === 'login' ? t(lang, 'login') : t(lang, 'register')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
