import type { SavedGame, UserProfile, UserSettings } from '../types/chess';

const SETTINGS_KEY = 'chessclone_settings_v1';
const PROFILE_KEY = 'chessclone_profile_v1';
const HISTORY_KEY = 'chessclone_history_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  appTheme: 'chessigma-dark',
  boardTheme: 'chessigma-blue',
  pieceStyle: 'neo',
  coordMode: 'inside',
  animationStyle: 'smooth',
  soundEnabled: true,
  soundVolume: 0.75,
  showLegalMoves: true,
  allowPremoves: true,
  autoQueen: false,
  showEvalBar: true,
  language: 'vi',
  sidebarWidth: 168,
  sidebarCollapsed: false,
  rightPanelWidth: 400,
  rightPanelCollapsed: false,
  liquidGlass: false,
  liquidGlassIntensity: 'vivid',
};

export const DEFAULT_PROFILE: UserProfile = {
  username: 'Kỳ Thủ (You)',
  ratings: {
    bullet: 800,
    blitz: 950,
    rapid: 1050,
    puzzle: 1100,
  },
  beatenBots: [],
  solvedPuzzles: [],
  puzzleStreak: 0,
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
};

const CHESSIGMA_MIGRATE_KEY = 'donan_chessigma_default_v1';

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    const parsed: UserSettings = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    if (!localStorage.getItem(CHESSIGMA_MIGRATE_KEY)) {
      localStorage.setItem(CHESSIGMA_MIGRATE_KEY, '1');
      if (!parsed.liquidGlass) {
        parsed.appTheme = 'chessigma-dark';
        parsed.boardTheme = 'chessigma-blue';
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(parsed));
      }
    }
    return parsed;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      ratings: { ...DEFAULT_PROFILE.ratings, ...(parsed.ratings || {}) },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadHistory(): SavedGame[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGameToHistory(game: SavedGame): SavedGame[] {
  const existing = loadHistory();
  const next = [game, ...existing.filter((g) => g.id !== game.id)].slice(0, 50);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function updateSavedGame(game: SavedGame): SavedGame[] {
  const existing = loadHistory();
  const next = existing.map((g) => (g.id === game.id ? game : g));
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearHistoryStorage(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}
