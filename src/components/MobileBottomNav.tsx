import React from 'react';
import { Bot, Microscope, Puzzle, Swords, Trophy, Users } from 'lucide-react';
import type { GameMode, Language } from '../types/chess';
import { t } from '../i18n/translations';

interface MobileBottomNavProps {
  mode: GameMode;
  lang: Language;
  onlineBadgeCount?: number;
  onSelectMode: (mode: GameMode) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  mode,
  lang,
  onlineBadgeCount = 0,
  onSelectMode,
}) => {
  const items: Array<{ id: GameMode; labelKey: string; icon: React.ReactNode; color: string; badge?: number }> = [
    { id: 'play', labelKey: 'navPlay', icon: <Swords size={18} />, color: 'var(--accent-green)' },
    { id: 'online', labelKey: 'navOnline', icon: <Users size={18} />, color: '#38bdf8', badge: onlineBadgeCount },
    { id: 'bots', labelKey: 'navBots', icon: <Bot size={18} />, color: '#a3d160' },
    { id: 'puzzles', labelKey: 'navPuzzles', icon: <Puzzle size={18} />, color: '#e6912c' },
    { id: 'analysis', labelKey: 'navAnalysis', icon: <Microscope size={18} />, color: '#5c8bb0' },
    { id: 'profile', labelKey: 'navProfile', icon: <Trophy size={18} />, color: '#facc15' },
  ];

  return (
    <nav className="mobile-only mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => {
        const active = mode === item.id || (item.id === 'profile' && mode === 'history');
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-bottom-nav-btn ${active ? 'is-active' : ''}`}
            onClick={() => onSelectMode(item.id)}
            style={{
              color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              borderTop: active ? `2.5px solid ${item.color}` : '2.5px solid transparent',
            }}
          >
            <span
              style={{
                position: 'relative',
                display: 'inline-flex',
                color: active ? item.color : 'var(--text-muted)',
              }}
            >
              {item.icon}
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -7,
                    background: '#ef4444',
                    color: '#ffffff',
                    borderRadius: 999,
                    padding: '0 4px',
                    fontSize: 9,
                    fontWeight: 800,
                    lineHeight: '14px',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </span>
            <span className="mobile-bottom-nav-label">{t(lang, item.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
};
