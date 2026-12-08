import React from 'react';
import type { UserAvatar } from '../types/chess';
import { DEFAULT_USER_AVATAR } from '../utils/elo';

interface UserAvatarBadgeProps {
  avatar?: UserAvatar;
  size?: number;
  rounded?: number;
  onlineDot?: 'online' | 'in_game' | 'offline';
}

const DOT_COLORS = {
  online: '#22c55e',
  in_game: '#f59e0b',
  offline: '#6b7280',
};

export const UserAvatarBadge: React.FC<UserAvatarBadgeProps> = ({
  avatar,
  size = 38,
  rounded = 8,
  onlineDot,
}) => {
  const resolved = avatar?.emoji && avatar?.bg ? avatar : DEFAULT_USER_AVATAR;
  const fontSize = Math.max(13, Math.round(size * 0.56));
  const dotSize = Math.max(8, Math.round(size * 0.25));

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: rounded,
        background: resolved.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize,
        lineHeight: 1,
        flexShrink: 0,
        position: 'relative',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
      }}
    >
      <span style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.35))' }}>{resolved.emoji}</span>
      {onlineDot && (
        <span
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            background: DOT_COLORS[onlineDot],
            border: '2px solid var(--bg-panel)',
          }}
        />
      )}
    </div>
  );
};
