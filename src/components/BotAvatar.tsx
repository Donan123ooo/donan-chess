import React from 'react';
import type { BotProfile } from '../types/chess';

interface BotAvatarProps {
  bot: Pick<BotProfile, 'avatarBg' | 'avatarAccent' | 'avatarKind' | 'name'>;
  size?: number;
  rounded?: number;
}

export const BotAvatar: React.FC<BotAvatarProps> = ({ bot, size = 40, rounded = 6 }) => {
  const initial = bot.name.charAt(0).toUpperCase();
  const isRobot = bot.avatarKind === 'max' || bot.avatarKind === 'wally';
  const isCrown = bot.avatarKind === 'hikaru' || bot.avatarKind === 'li' || bot.avatarKind === 'nelson';

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: rounded,
        background: `linear-gradient(145deg, ${bot.avatarBg}, #1b1a18)`,
        border: `1.5px solid ${bot.avatarAccent}55`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <circle cx="20" cy="37" r="14" fill={bot.avatarAccent} opacity="0.22" />
        {isRobot ? (
          <>
            <rect x="11" y="12" width="18" height="16" rx="4" fill={bot.avatarAccent} />
            <rect x="14" y="17" width="4" height="4" rx="1" fill="#181715" />
            <rect x="22" y="17" width="4" height="4" rx="1" fill="#181715" />
            <line x1="20" y1="6" x2="20" y2="12" stroke={bot.avatarAccent} strokeWidth="2.5" />
            <circle cx="20" cy="6" r="2.2" fill="#ffffff" />
            <rect x="15" y="23" width="10" height="2.2" rx="1" fill="#181715" />
          </>
        ) : (
          <>
            <circle cx="20" cy="17" r="7.5" fill={bot.avatarAccent} />
            <path d="M9 36c1-7 5-10 11-10s10 3 11 10" fill={bot.avatarAccent} opacity="0.9" />
            {isCrown && (
              <path
                d="M13 10l3-4 4 3 4-3 3 4z"
                fill="#ffd166"
                stroke="#181715"
                strokeWidth="0.8"
              />
            )}
            <text
              x="20"
              y="20.5"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#181715"
              fontFamily="Inter, sans-serif"
            >
              {initial}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};
