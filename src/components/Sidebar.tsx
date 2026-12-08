import React, { useState } from 'react';
import {
  Bot,
  Download,
  Globe,
  History,
  Microscope,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Puzzle,
  Settings,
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
  onlineUser?: OnlineUserSummary | null;
  fallbackAvatar?: UserAvatar;
  fallbackName?: string;
  onSelectMode: (mode: GameMode) => void;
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
  onlineUser = null,
  fallbackAvatar,
  fallbackName = 'Kỳ Thủ',
  onSelectMode,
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
    { id: 'play', labelKey: 'navPlay', icon: <Swords size={20} />, color: 'var(--accent-green)' },
    { id: 'online', labelKey: 'navOnline', icon: <Users size={20} />, color: '#38bdf8', badge: onlineBadgeCount },
    { id: 'profile', labelKey: 'navProfile', icon: <Trophy size={20} />, color: '#facc15' },
    { id: 'puzzles', labelKey: 'navPuzzles', icon: <Puzzle size={20} />, color: '#e6912c' },
    { id: 'analysis', labelKey: 'navAnalysis', icon: <Microscope size={20} />, color: '#5c8bb0' },
    { id: 'bots', labelKey: 'navBots', icon: <Bot size={20} />, color: '#a3d160' },
    { id: 'history', labelKey: 'navHistory', icon: <History size={20} />, color: 'var(--text-secondary)' },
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
            onClick={() => onSelectMode('play')}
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
            <svg viewBox="0 0 36 36" width={26} height={26} style={{ flexShrink: 0 }}>
              <path
                d="M18 4c-4 0-7.2 3.2-7.2 7.2 0 2.6 1.4 4.9 3.6 6.2-1.8 1.7-2.9 4.2-3.2 7.1-3.2 1.4-5.4 4-5.4 7.5h24.4c0-3.5-2.2-6.1-5.4-7.5-.3-2.9-1.4-5.4-3.2-7.1 2.2-1.3 3.6-3.6 3.6-6.2C25.2 7.2 22 4 18 4z"
                fill="var(--accent-green)"
              />
            </svg>
            {!collapsed && (
              <span
                className="sidebar-brand-text"
                style={{
                  fontFamily: 'Montserrat, Inter, sans-serif',
                  fontWeight: 800,
                  fontSize: 15.5,
                  letterSpacing: '-0.03em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Donan<span style={{ color: 'var(--accent-green)' }}> Chess</span>
              </span>
            )}
            {collapsed && (
              <span
                className="mobile-brand-fallback"
                style={{
                  fontFamily: 'Montserrat, Inter, sans-serif',
                  fontWeight: 800,
                  fontSize: 15.5,
                  letterSpacing: '-0.03em',
                  whiteSpace: 'nowrap',
                }}
              >
                Donan<span style={{ color: 'var(--accent-green)' }}> Chess</span>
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
                  background: active ? 'var(--bg-hover)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: active ? 700 : 600,
                  fontSize: 14,
                  borderLeft: collapsed
                    ? 'none'
                    : active
                      ? `3px solid ${item.color}`
                      : '3px solid transparent',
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
        <button
          type="button"
          className="sidebar-account-pill"
          onClick={() => {
            if (onlineUser?.isRegistered) onSelectMode('profile');
            else onOpenAuth();
          }}
          title={onlineUser?.isRegistered ? onlineUser.username : t(lang, 'login')}
        >
          <UserAvatarBadge
            avatar={onlineUser?.avatar ?? fallbackAvatar}
            size={26}
            rounded={6}
            onlineDot={onlineUser?.status}
          />
          {!collapsed && (
            <div className="sidebar-label" style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {onlineUser?.username || fallbackName}
              </div>
              <div style={{ fontSize: 10.5, color: 'var(--accent-green)', fontWeight: 700 }}>
                {onlineUser?.isRegistered
                  ? `${onlineUser.ratings.rapid} Elo`
                  : t(lang, 'login')}
              </div>
            </div>
          )}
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
