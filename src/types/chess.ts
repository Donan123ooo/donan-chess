export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export type GameMode = 'play' | 'online' | 'profile' | 'bots' | 'puzzles' | 'analysis' | 'history' | 'admin';
export type PlaySubMode = 'quick' | 'bot' | 'local';
export type BotChallengeMode = 'challenge' | 'friendly';
export type ColorChoice = 'w' | 'b' | 'random';

export type AppThemeId =
  | 'aurora'
  | 'checkmate-navy'
  | 'chessigma-dark'
  | 'classic-dark'
  | 'midnight-blue'
  | 'emerald-forest'
  | 'royal-obsidian'
  | 'sakura-dusk'
  | 'cyber-neon'
  | 'warm-espresso'
  | 'nordic-light'
  | 'liquid-glass-dark'
  | 'liquid-glass-light';

export type BoardThemeId =
  | 'tivoli'
  | 'chessigma-blue'
  | 'green'
  | 'walnut'
  | 'icy'
  | 'tournament'
  | 'dark'
  | 'purple'
  | 'marble'
  | 'ocean'
  | 'sakura'
  | 'gold-obsidian'
  | 'neon-cyber'
  | 'coral-sunset'
  | 'liquid-glass'
  | 'mint-breeze'
  | 'amber-dunes'
  | 'rosewood'
  | 'olive-grove'
  | 'stone-marble';

export type PieceStyle =
  | 'neo'
  | 'classic'
  | 'minimal'
  | 'royal'
  | 'neon'
  | 'wood'
  | 'crystal'
  | 'pixel'
  | 'emerald'
  | 'onyx'
  | 'glacier'
  | 'sakura'
  | 'stone3d';
export type CoordMode = 'inside' | 'outside' | 'none';
export type AnimationStyle =
  | 'snappy'
  | 'smooth'
  | 'cinematic'
  | 'bouncy'
  | 'warp'
  | 'float'
  | 'ripple'
  | 'zoom'
  | 'off';
export type LiquidGlassIntensity = 'subtle' | 'vivid';
export type Language = 'vi' | 'en';

export type TimeCategory = 'bullet' | 'blitz' | 'rapid' | 'unlimited';

export interface TimeControl {
  id: string;
  label: string;
  category: TimeCategory;
  initialMs: number;
  incrementMs: number;
}

export interface AppTheme {
  id: AppThemeId;
  nameVi: string;
  nameEn: string;
  isLight: boolean;
  isGlass?: boolean;
  bgMain: string;
  bgSidebar: string;
  bgPanel: string;
  bgPanelHeader: string;
  bgPanelElevated: string;
  bgSurface: string;
  bgInput: string;
  bgHover: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentShadow: string;
  accentSoft: string;
  accentText?: string;
}

export interface BoardTheme {
  id: BoardThemeId;
  nameVi: string;
  nameEn: string;
  light: string;
  dark: string;
  lastMoveLight: string;
  lastMoveDark: string;
  coordLight: string;
  coordDark: string;
  textureLight?: string;
  textureDark?: string;
}

export type BotTier = 'beginner' | 'intermediate' | 'advanced' | 'master';

export interface BotQuotes {
  start: { vi: string; en: string };
  capture: { vi: string; en: string };
  check: { vi: string; en: string };
  blunder: { vi: string; en: string };
  win: { vi: string; en: string };
  lose: { vi: string; en: string };
}

export interface BotProfile {
  id: string;
  name: string;
  rating: number;
  tier: BotTier;
  avatarBg: string;
  avatarAccent: string;
  avatarKind:
    | 'martin'
    | 'elani'
    | 'aron'
    | 'emir'
    | 'sven'
    | 'nelson'
    | 'antonio'
    | 'isabel'
    | 'wally'
    | 'li'
    | 'hikaru'
    | 'max';
  flag: string;
  bioVi: string;
  bioEn: string;
  depth: number;
  maxTimeMs: number;
  skill: number; // 0..20
  randomness: number; // centipawn noise / blunder tendency
  aggressiveness: number; // queen/attack bias
  quotes: BotQuotes;
}

export interface PuzzleItem {
  id: string;
  titleVi: string;
  titleEn: string;
  rating: number;
  themes: string[];
  fen: string;
  setupMove: string;
  solution: string[];
}

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface EngineWdl {
  win: number;
  draw: number;
  loss: number;
}

export interface MoveRecord {
  ply: number;
  san: string;
  from: string;
  to: string;
  color: PieceColor;
  piece: PieceType;
  captured?: PieceType;
  promotion?: PieceType;
  flags: string;
  fen: string;
  evalCp?: number;
  evalMate?: number;
  classification?: MoveClassification;
  bestMoveUci?: string;
  bestMoveSan?: string;
  cpLoss?: number;
  wdl?: EngineWdl;
  bestPvSan?: string[];
}

export interface GameReviewEval {
  ply: number;
  cp: number;
  mate?: number;
  wdl?: EngineWdl;
}

export interface GameReviewSummary {
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteAcpl?: number;
  blackAcpl?: number;
  whiteEstElo?: number;
  blackEstElo?: number;
  engineName?: string;
  reviewDepth?: number;
  evals: GameReviewEval[];
  counts: {
    w: Record<MoveClassification, number>;
    b: Record<MoveClassification, number>;
  };
}

export type GameResultStatus = '1-0' | '0-1' | '1/2-1/2';

export type TerminationReason =
  | 'checkmate'
  | 'timeout'
  | 'resignation'
  | 'stalemate'
  | 'repetition'
  | 'insufficient'
  | 'fifty_moves'
  | 'agreement'
  | 'abandoned';

export interface SavedGame {
  id: string;
  dateIso: string;
  mode: PlaySubMode;
  timeControlLabel: string;
  category: TimeCategory;
  whiteName: string;
  whiteRating: number;
  blackName: string;
  blackRating: number;
  playerColor: PieceColor;
  result: GameResultStatus;
  reason: TerminationReason;
  ratingDelta?: number;
  pgn: string;
  startFen: string;
  moves: MoveRecord[];
  review?: GameReviewSummary;
}

export interface UserSettings {
  appTheme: AppThemeId;
  boardTheme: BoardThemeId;
  pieceStyle: PieceStyle;
  coordMode: CoordMode;
  animationStyle: AnimationStyle;
  soundEnabled: boolean;
  soundVolume: number;
  showLegalMoves: boolean;
  allowPremoves: boolean;
  autoQueen: boolean;
  showEvalBar: boolean;
  language: Language;
  sidebarWidth: number;
  sidebarCollapsed: boolean;
  rightPanelWidth: number;
  rightPanelCollapsed: boolean;
  liquidGlass: boolean;
  liquidGlassIntensity: LiquidGlassIntensity;
}

export interface UserAvatar {
  emoji: string;
  bg: string;
}

export type RatingCategory = 'bullet' | 'blitz' | 'rapid';

export interface RatingHistoryEntry {
  ts: number;
  category: RatingCategory;
  rating: number;
  delta: number;
  opponentName: string;
  opponentRating: number;
  result: 'win' | 'loss' | 'draw';
}

export interface CategoryStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  peak: number;
}

export interface OnlineMatchRecord {
  id: string;
  ts: number;
  category: TimeCategory;
  timeControlLabel: string;
  isRated: boolean;
  opponentId: string;
  opponentName: string;
  opponentRating: number;
  playerColor: PieceColor;
  result: 'win' | 'loss' | 'draw';
  reason: TerminationReason;
  delta: number;
  movesCount: number;
}

export interface UserProfile {
  username: string;
  flag?: string;
  bio?: string;
  avatar?: UserAvatar;
  ratings: {
    bullet: number;
    blitz: number;
    rapid: number;
    puzzle: number;
  };
  ratingHistory?: RatingHistoryEntry[];
  beatenBots: string[];
  solvedPuzzles: string[];
  puzzleStreak: number;
  winStreak?: number;
  bestWinStreak?: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

export type AnnotationColor = 'red' | 'green' | 'blue' | 'orange';

export interface AnnotationArrow {
  from: string;
  to: string;
  color: AnnotationColor;
}

export interface ArrowAnnotation {
  from: string;
  to: string;
  color: AnnotationColor;
}

export interface SquareHighlight {
  square: string;
  color: AnnotationColor;
}

export interface EngineLine {
  multipv: number;
  cp: number;
  mate?: number;
  wdl?: EngineWdl;
  seldepth?: number;
  nps?: number;
  pv: string[];
  pvSan: string[];
  depth: number;
}

export interface EngineAnalysisResult {
  cp: number;
  mate?: number;
  wdl?: EngineWdl;
  bestMove: string;
  pv: string[];
  pvSan: string[];
  depth: number;
  seldepth?: number;
  nodes: number;
  nps?: number;
  engineName?: string;
  source?: 'native' | 'wasm' | 'fallback';
  lines?: EngineLine[];
}

export type OnlinePresence = 'online' | 'in_game' | 'offline';

export interface OnlineUserSummary {
  id: string;
  handle?: string;
  isRegistered?: boolean;
  isAdmin?: boolean;
  banned?: boolean;
  banReason?: string;
  username: string;
  tag: string;
  friendCode: string;
  flag: string;
  avatar?: UserAvatar;
  bio?: string;
  joinedAt?: string;
  ratings: {
    bullet: number;
    blitz: number;
    rapid: number;
  };
  stats?: Record<RatingCategory, CategoryStats>;
  winStreak?: number;
  bestWinStreak?: number;
  status: OnlinePresence;
}

export interface FullOnlineProfile extends OnlineUserSummary {
  ratingHistory: RatingHistoryEntry[];
  recentMatches: OnlineMatchRecord[];
  rankPosition?: Partial<Record<RatingCategory, number>>;
}

export interface LeaderboardEntry {
  rank: number;
  user: OnlineUserSummary;
  rating: number;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  peak: number;
}

export interface IncomingFriendRequest {
  from: OnlineUserSummary;
  createdAt: number;
}

export interface OutgoingFriendRequest {
  to: OnlineUserSummary;
  createdAt: number;
}

export interface IncomingChallenge {
  id: string;
  from: OnlineUserSummary;
  timeControlId: string;
  timeControlLabel: string;
  colorChoice: ColorChoice;
  isRated?: boolean;
  createdAt: number;
}

export interface OpenRoomSummary {
  roomId: string;
  roomCode: string;
  host: OnlineUserSummary;
  timeControlId: string;
  timeControlLabel: string;
  colorChoice: ColorChoice;
  isRated?: boolean;
  createdAt: number;
}

export interface WaitingRoomInfo {
  roomId: string;
  roomCode: string;
  timeControlId: string;
  timeControlLabel: string;
  colorChoice: ColorChoice;
  isPublic: boolean;
  isRated?: boolean;
}

export interface OnlineChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface OnlineMatchState {
  roomId: string;
  roomCode: string;
  timeControlId: string;
  timeControlLabel: string;
  category: TimeCategory;
  incrementMs: number;
  isRated?: boolean;
  white: OnlineUserSummary;
  black: OnlineUserSummary;
  fen: string;
  turn: PieceColor;
  moves: MoveRecord[];
  whiteClockMs: number | null;
  blackClockMs: number | null;
  status: 'active' | 'finished';
  result: GameResultStatus | null;
  reason: TerminationReason | null;
  chat: OnlineChatMessage[];
}

export interface AdminServerSettings {
  maintenanceMode: boolean;
  allowRegistration: boolean;
  announcement: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  onlineUsers: number;
  activeMatches: number;
  waitingRooms: number;
  queueCount: number;
  bannedUsers: number;
  uptimeSec: number;
  memoryMb: number;
  persistenceMode?: 'postgres' | 'github-gist' | 'local-disk';
  lastCloudSyncAt?: number | null;
}

export interface AdminAuditLog {
  id: string;
  ts: number;
  actor: string;
  action: string;
  detail: string;
}

export interface AdminUserRecord extends OnlineUserSummary {
  friendsCount: number;
  totalGames: number;
}

export interface AdminRoomRecord {
  roomId: string;
  roomCode: string;
  status: 'waiting' | 'active' | 'finished';
  isPublic: boolean;
  isRated: boolean;
  timeControlLabel: string;
  movesCount: number;
  host: OnlineUserSummary | null;
  white: OnlineUserSummary | null;
  black: OnlineUserSummary | null;
  createdAt: number;
}
