import React, { useState } from 'react';
import {
  Bot,
  Download,
  Globe,
  History,
  Home,
  Microscope,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Puzzle,
  Settings,
  Shield,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import type { GameMode, Language, OnlineUserSummary, UserAvatar } from '../types/chess';
import { t } from '../i18n/translations';
import { UserAvatarBadge } from './UserAvatarBadge';

interface SidebarProps {
  mode: GameMode;
  lang: Language;
  width: number;
  collapsed: boolean;
  onlineBadgeCount?: number;
  onlineCount?: number;
  onlineUser?: OnlineUserSummary | null;
  fallbackAvatar?: UserAvatar;
  fallbackName?: string;
  onSelectMode: (mode: GameMode) => void;
  onOpenMobileHome?: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenInstallApp: () => void;
  onToggleLanguage: () => void;
  onCycleTheme: () => void;
  onResizeWidth: (width: number) => void;
  onToggleCollapse: () => void;
  onResizingChange?: (resizing: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mode,
  lang,
  width,
  collapsed,
  onlineBadgeCount = 0,
  onlineCount = 0,
  onlineUser = null,
  fallbackAvatar,
  fallbackName = 'Kỳ Thủ',
  onSelectMode,
  onOpenMobileHome,
  onOpenAuth,
  onOpenSettings,
  onOpenInstallApp,
  onToggleLanguage,
  onCycleTheme,
  onResizeWidth,
  onToggleCollapse,
  onResizingChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const navItems: Array<{ id: GameMode; labelKey: string; icon: React.ReactNode; color: string; badge?: number }> = [
    { id: 'play', labelKey: 'navPlay', icon: <Swords size={20} />, color: 'currentColor' },
    { id: 'online', labelKey: 'navOnline', icon: <Users size={20} />, color: 'currentColor', badge: onlineBadgeCount },
    { id: 'profile', labelKey: 'navProfile', icon: <Trophy size={20} />, color: 'currentColor' },
    { id: 'puzzles', labelKey: 'navPuzzles', icon: <Puzzle size={20} />, color: 'currentColor' },
    { id: 'analysis', labelKey: 'navAnalysis', icon: <Microscope size={20} />, color: 'currentColor' },
    { id: 'bots', labelKey: 'navBots', icon: <Bot size={20} />, color: 'currentColor' },
    { id: 'history', labelKey: 'navHistory', icon: <History size={20} />, color: 'currentColor' },
    ...(onlineUser?.isAdmin
      ? [{ id: 'admin' as GameMode, labelKey: 'navAdmin', icon: <Shield size={20} />, color: 'currentColor' }]
      : []),
  ];

  const handleResizerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = collapsed ? 64 : width;
    setIsDragging(true);
    onResizingChange?.(true);

    const onMove = (ev: PointerEvent) => {
      const next = Math.max(64, Math.min(260, startWidth + (ev.clientX - startX)));
      onResizeWidth(next);
    };

    const onUp = () => {
      setIsDragging(false);
      onResizingChange?.(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <aside className={`app-sidebar ${isDragging ? 'is-resizing' : ''}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden' }}>
        {/* Header: Chess.com Brand Logo + Collapse Toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: collapsed ? '4px 6px 10px' : '4px 10px 10px 12px',
            gap: 4,
          }}
        >
          <button
            type="button"
            onClick={() => {
              if (onOpenMobileHome && window.innerWidth <= 860) {
                onOpenMobileHome();
              } else {
                onSelectMode('play');
              }
            }}
            style={{
              background: 'transparent',
              border: 'none',
              padding: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              color: 'var(--text-primary)',
              minWidth: 0,
            }}
            title="Donan Chess"
          >
            <svg viewBox="0 0 36 36" width={24} height={24} style={{ flexShrink: 0 }}>
              <path
                d="M11 7h3v3h2V7h4v3h2V7h3v6l-2.5 2.5v10l2.5 3.5H11l2.5-3.5v-10L11 13V7zm-2 23h18v2.5H9V30z"
                fill="#f8fafc"
              />
            </svg>
            {!collapsed && (
              <span
                className="sidebar-brand-text"
                style={{
                  fontFamily: 'Montserrat, Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 13,
                  letterSpacing: '0.07em',
                  lineHeight: 1.05,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                }}
              >
                DONAN <span style={{ color: 'var(--accent-green)' }}>CHESS</span>
              </span>
            )}
            {collapsed && (
              <span
                className="mobile-brand-fallback"
                style={{
                  fontFamily: 'Montserrat, Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: 14.5,
                  letterSpacing: '0.04em',
                  whiteSpace: 'nowrap',
                }}
              >
                DONAN <span style={{ color: 'var(--accent-green)' }}>CHESS</span>
              </span>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={t(lang, 'collapseSidebar')}
              aria-label={t(lang, 'collapseSidebar')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 4,
                borderRadius: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={t(lang, 'expandSidebar')}
              aria-label={t(lang, 'expandSidebar')}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '6px 10px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PanelLeftOpen size={16} />
            </button>
          </div>
        )}

        {/* Main Navigation */}
        <nav
          className="sidebar-nav-list"
          style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 6px' }}
        >
          {navItems.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className="sidebar-nav-btn"
                onClick={() => onSelectMode(item.id)}
                title={t(lang, item.labelKey)}
                style={{
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  background: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: active ? 800 : 600,
                  fontSize: 13.5,
                  borderRadius: 12,
                  border: active ? '1.5px solid var(--accent-green)' : '1.5px solid transparent',
                }}
              >
                <span style={{ color: active ? item.color : 'var(--text-muted)', display: 'flex', flexShrink: 0 }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span
                    className="sidebar-label"
                    style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {t(lang, item.labelKey)}
                  </span>
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      background: '#ef4444',
                      color: '#ffffff',
                      borderRadius: 999,
                      padding: '0 5px',
                      fontSize: 10,
                      fontWeight: 800,
                      lineHeight: '16px',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utilities */}
      <div
        className="sidebar-bottom"
        style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '0 6px' }}
      >
        {!collapsed && onlineCount > 0 && (
          <div
            className="desktop-only"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px 2px',
              fontSize: 11.5,
              fontWeight: 700,
              color: 'var(--text-muted)',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#22c55e',
                boxShadow: '0 0 8px rgba(34,197,94,0.8)',
                flexShrink: 0,
              }}
            />
            <span>{t(lang, 'onlineCounter', { count: onlineCount })}</span>
          </div>
        )}

        {onlineUser?.isRegistered ? (
          <button
            type="button"
            className="sidebar-account-pill"
            onClick={() => onSelectMode('profile')}
            title={onlineUser.username}
          >
            <UserAvatarBadge
              avatar={onlineUser.avatar ?? fallbackAvatar}
              size={26}
              rounded={6}
              onlineDot={onlineUser.status}
            />
            {!collapsed && (
              <div className="sidebar-label" style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {onlineUser.username}
                  </span>
                  {onlineUser.isAdmin && (
                    <span
                      style={{
                        background: 'linear-gradient(135deg, #f6c436, #d99b10)',
                        color: '#111318',
                        fontSize: 9,
                        fontWeight: 900,
                        padding: '1px 5px',
                        borderRadius: 999,
                        letterSpacing: '0.04em',
                        flexShrink: 0,
                      }}
                    >
                      ADMIN
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--accent-green)', fontWeight: 800 }}>
                  {onlineUser.ratings.rapid} Elo
                </div>
              </div>
            )}
          </button>
        ) : (
          <button
            type="button"
            className="sidebar-account-pill is-guest-cta"
            onClick={onOpenAuth}
            title={`${t(lang, 'login')} (${fallbackName})`}
            style={{ position: 'relative' }}
          >
            <UserAvatarBadge
              avatar={onlineUser?.avatar ?? fallbackAvatar}
              size={24}
              rounded={6}
              onlineDot={onlineUser?.status}
            />
            {!collapsed && (
              <span
                className="sidebar-label"
                style={{
                  fontSize: 12.5,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}
              >
                {t(lang, 'login')}
              </span>
            )}
            <span className="sidebar-free-badge">{t(lang, 'freeBadge')}</span>
          </button>
        )}
        <button
          type="button"
          className="sidebar-nav-btn mobile-only"
          onClick={() => onOpenMobileHome?.()}
          title={t(lang, 'mobileHomeBtn')}
          aria-label={t(lang, 'mobileHomeBtn')}
          style={{
            justifyContent: 'center',
            background: 'transparent',
            color: 'var(--accent-green)',
            fontWeight: 700,
          }}
        >
          <Home size={18} style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          className="sidebar-nav-btn"
          onClick={onOpenInstallApp}
          title={t(lang, 'installApp')}
          style={{
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <Download size={18} color="var(--accent-green)" style={{ flexShrink: 0 }} />
          {!collapsed && (
            <span className="sidebar-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t(lang, 'installApp')}
            </span>
          )}
        </button>

        <button
          type="button"
          className="sidebar-nav-btn"
          onClick={onCycleTheme}
          title={t(lang, 'quickTheme')}
          style={{
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <Palette size={18} color="var(--accent-green)" style={{ flexShrink: 0 }} />
          {!collapsed && (
            <span className="sidebar-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t(lang, 'quickTheme')}
            </span>
          )}
        </button>

        <button
          type="button"
          className="sidebar-nav-btn"
          onClick={onToggleLanguage}
          title="Switch Language"
          style={{
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <Globe size={18} style={{ flexShrink: 0 }} />
          {!collapsed && (
            <span className="sidebar-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t(lang, 'langSwitch')}
            </span>
          )}
        </button>

        <button
          type="button"
          className="sidebar-nav-btn"
          onClick={onOpenSettings}
          title={t(lang, 'navSettings')}
          style={{
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          <Settings size={18} style={{ flexShrink: 0 }} />
          {!collapsed && (
            <span className="sidebar-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t(lang, 'navSettings')}
            </span>
          )}
        </button>
      </div>

      {/* Draggable Resizer Handle */}
      <div
        className={`sidebar-resizer ${isDragging ? 'active' : ''}`}
        onPointerDown={handleResizerPointerDown}
        onDoubleClick={onToggleCollapse}
        title={t(lang, 'dragToResize')}
        role="separator"
        aria-orientation="vertical"
      />
    </aside>
  );
};
