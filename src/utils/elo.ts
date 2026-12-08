import type { Language, UserAvatar } from '../types/chess';

export const AVATAR_EMOJIS: string[] = [
  '♔',
  '♕',
  '♘',
  '♖',
  '♗',
  '♟',
  '👑',
  '🦁',
  '🦅',
  '🐉',
  '⚡',
  '🔥',
  '💎',
  '🎯',
  '🛡️',
  '🦊',
];

export const AVATAR_GRADIENTS: string[] = [
  'linear-gradient(135deg, #6fa43c 0%, #3d6e22 100%)',
  'linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)',
  'linear-gradient(135deg, #d97706 0%, #92400e 100%)',
  'linear-gradient(135deg, #db2777 0%, #831843 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #0891b2 0%, #164e63 100%)',
  'linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
];

export const DEFAULT_USER_AVATAR: UserAvatar = {
  emoji: '♘',
  bg: AVATAR_GRADIENTS[0],
};

export const COUNTRY_FLAGS: string[] = [
  '🇻🇳',
  '🇺🇸',
  '🇯🇵',
  '🇰🇷',
  '🇬🇧',
  '🇫🇷',
  '🇩🇪',
  '🇨🇳',
  '🇷🇺',
  '🇮🇳',
  '🇧🇷',
  '🇺🇦',
  '🌍',
];

/**
 * Standard FIDE / Chess.com-style Elo calculation:
 * - Provisional (< 15 games in category): K = 40
 * - Established (< 2100 rating): K = 24
 * - Master (>= 2100 rating): K = 16
 */
export function computeStandardElo(
  playerRating: number,
  opponentRating: number,
  score: 1 | 0.5 | 0,
  gamesInCategory = 15,
): number {
  const k = gamesInCategory < 15 ? 40 : playerRating >= 2100 ? 16 : 24;
  const expected = 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
  return Math.round(k * (score - expected));
}

export interface RankTier {
  label: string;
  color: string;
  bg: string;
  badge: string;
}

export function getRankTier(rating: number, lang: Language): RankTier {
  if (rating >= 2200) {
    return {
      label: lang === 'vi' ? 'Đại Kiện Tướng' : 'Grandmaster',
      color: '#fbbf24',
      bg: 'rgba(251, 191, 36, 0.16)',
      badge: 'GM',
    };
  }
  if (rating >= 2000) {
    return {
      label: lang === 'vi' ? 'Kiện Tướng' : 'Master',
      color: '#f87171',
      bg: 'rgba(248, 113, 113, 0.16)',
      badge: 'FM',
    };
  }
  if (rating >= 1800) {
    return {
      label: lang === 'vi' ? 'Cao Thủ' : 'Candidate Master',
      color: '#fb923c',
      bg: 'rgba(251, 146, 60, 0.16)',
      badge: 'CM',
    };
  }
  if (rating >= 1600) {
    return {
      label: lang === 'vi' ? 'Kim Cương' : 'Diamond',
      color: '#c084fc',
      bg: 'rgba(192, 132, 252, 0.16)',
      badge: 'DM',
    };
  }
  if (rating >= 1400) {
    return {
      label: lang === 'vi' ? 'Bạch Kim' : 'Platinum',
      color: '#38bdf8',
      bg: 'rgba(56, 189, 248, 0.16)',
      badge: 'PT',
    };
  }
  if (rating >= 1200) {
    return {
      label: lang === 'vi' ? 'Vàng' : 'Gold',
      color: '#facc15',
      bg: 'rgba(250, 204, 21, 0.16)',
      badge: 'GD',
    };
  }
  if (rating >= 1000) {
    return {
      label: lang === 'vi' ? 'Bạc' : 'Silver',
      color: '#e2e8f0',
      bg: 'rgba(226, 232, 240, 0.14)',
      badge: 'SV',
    };
  }
  if (rating >= 800) {
    return {
      label: lang === 'vi' ? 'Đồng' : 'Bronze',
      color: '#d97706',
      bg: 'rgba(217, 119, 6, 0.16)',
      badge: 'BR',
    };
  }
  return {
    label: lang === 'vi' ? 'Tập Sự' : 'Novice',
    color: '#94a3b8',
    bg: 'rgba(148, 163, 184, 0.14)',
    badge: 'NV',
  };
}
