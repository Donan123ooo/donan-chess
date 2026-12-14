import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Eye,
  Flag,
  Handshake,
  Lightbulb,
  Loader2,
  Megaphone,
  MessageSquare,
  PanelBottomOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppThemeId,
  BotChallengeMode,
  BotProfile,
  ColorChoice,
  EngineAnalysisResult,
  FullOnlineProfile,
  GameMode,
  GameResultStatus,
  GameReviewSummary,
  IncomingChallenge,
  IncomingFriendRequest,
  LeaderboardEntry,
  MoveRecord,
  OnlineChatMessage,
  OnlineMatchState,
  OnlineUserSummary,
  OpenRoomSummary,
  OutgoingFriendRequest,
  PieceColor,
  PieceType,
  PlaySubMode,
  RatingCategory,
  SavedGame,
  TerminationReason,
  UserAvatar,
  UserProfile,
  UserSettings,
  WaitingRoomInfo,
} from './types/chess';
import { BOTS } from './data/bots';
import { PUZZLES } from './data/puzzles';
import { APP_THEMES, BOARD_THEMES, TIME_CONTROLS } from './data/themes';
import { engineClient } from './engine/client';
import { chooseBotMove, evaluatePosition } from './engine/search';
import { stockfishBotClient, stockfishClient, type EngineModePreference } from './engine/stockfishClient';
import { onlineClient, type ConnectionState, type ServerInfoResponse } from './online/client';
import { t } from './i18n/translations';
import {
  computeCapturedAndMaterial,
  computeEloDelta,
  parseUci,
} from './utils/chessHelpers';
import { DEFAULT_USER_AVATAR } from './utils/elo';
import { soundManager } from './utils/sound';
import {
  clearHistoryStorage,
  loadHistory,
  loadProfile,
  loadSettings,
  saveGameToHistory,
  saveProfile,
  saveSettings,
  updateSavedGame,
} from './utils/storage';
import { AuthModal } from './components/AuthModal';
import { ChessBoard, type LastMoveMeta } from './components/ChessBoard';
import { EvalBar } from './components/EvalBar';
import { GameOverModal } from './components/GameOverModal';
import { MatchmakingOverlay } from './components/MatchmakingOverlay';
import { MobileHomeScreen } from './components/MobileHomeScreen';
import { OnlineInviteToast } from './components/OnlineInviteToast';
import { PlayerBar } from './components/PlayerBar';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { AnalysisPanel } from './components/panels/AnalysisPanel';
import { AdminPanel } from './components/panels/AdminPanel';
import { BotsPanel } from './components/panels/BotsPanel';
import { HistoryPanel } from './components/panels/HistoryPanel';
import { OnlinePanel } from './components/panels/OnlinePanel';
import { PlayPanel } from './components/panels/PlayPanel';
import { ProfilePanel } from './components/panels/ProfilePanel';
import { PuzzlesPanel, type PuzzleStatus } from './components/panels/PuzzlesPanel';

const START_FEN = new Chess().fen();

interface SimulatedOpponent {
  name: string;
  rating: number;
  flag: string;
}

const SIM_OPPONENTS: SimulatedOpponent[] = [
  { name: 'Alex_Chess99', rating: 0, flag: '🇺🇸' },
  { name: 'MinhQuan_VN', rating: 0, flag: '🇻🇳' },
  { name: 'Sofia_K', rating: 0, flag: '🇵🇱' },
  { name: 'Takumi_Tokyo', rating: 0, flag: '🇯🇵' },
  { name: 'LucasSilva', rating: 0, flag: '🇧🇷' },
  { name: 'Elena_GM', rating: 0, flag: '🇺🇦' },
];

function buildMoveRecord(moveResult: ReturnType<Chess['move']>, ply: number, fenAfter: string): MoveRecord {
  return {
    ply,
    san: moveResult.san,
    from: moveResult.from,
    to: moveResult.to,
    color: moveResult.color,
    piece: moveResult.piece,
    captured: moveResult.captured,
    promotion: moveResult.promotion,
    flags: moveResult.flags,
    fen: fenAfter,
  };
}

function playSoundForMove(moveResult: { flags: string; captured?: string; promotion?: string }, inCheck: boolean): void {
  if (inCheck) {
    soundManager.play('check');
  } else if (moveResult.promotion) {
    soundManager.play('promote');
  } else if (moveResult.flags.includes('k') || moveResult.flags.includes('q')) {
    soundManager.play('castle');
  } else if (moveResult.captured) {
    soundManager.play('capture');
  } else {
    soundManager.play('move');
  }
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [savedGames, setSavedGames] = useState<SavedGame[]>(() => loadHistory());

  const [mode, setMode] = useState<GameMode>('play');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Play setup state
  const [subMode, setSubMode] = useState<PlaySubMode>('bot');
  const [selectedTimeId, setSelectedTimeId] = useState<string>('10+0');
  const [selectedColor, setSelectedColor] = useState<ColorChoice>('w');
  const [selectedBotId, setSelectedBotId] = useState<string>('aron');
  const [challengeMode, setChallengeMode] = useState<BotChallengeMode>('friendly');
  const [usedAssistInGame, setUsedAssistInGame] = useState(false);
  const [isRightPanelResizing, setIsRightPanelResizing] = useState(false);

  // Active game state
  const [hasGameStarted, setHasGameStarted] = useState(false);
  const [isGameActive, setIsGameActive] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [gameStartFen, setGameStartFen] = useState(START_FEN);
  const [gameMoves, setGameMoves] = useState<MoveRecord[]>([]);
  const [gameViewPly, setGameViewPly] = useState(0);
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [boardOrientation, setBoardOrientation] = useState<PieceColor>('w');
  const [activeBot, setActiveBot] = useState<BotProfile | null>(BOTS[2]);
  const [simOpponent, setSimOpponent] = useState<SimulatedOpponent | null>(null);
  const [activeSubMode, setActiveSubMode] = useState<PlaySubMode>('bot');
  const [activeChallengeMode, setActiveChallengeMode] = useState<BotChallengeMode>('challenge');
  const [whiteClockMs, setWhiteClockMs] = useState<number | null>(600_000);
  const [blackClockMs, setBlackClockMs] = useState<number | null>(600_000);
  const [activeTimeControlId, setActiveTimeControlId] = useState<string>('10+0');
  const [botThinking, setBotThinking] = useState(false);
  const [botQuote, setBotQuote] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [premove, setPremove] = useState<{ from: string; to: string } | null>(null);
  const [playHintArrow, setPlayHintArrow] = useState<{ from: string; to: string } | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [gameOverModal, setGameOverModal] = useState<{
    result: GameResultStatus;
    reason: TerminationReason;
    ratingDelta?: number;
    gameId: string;
  } | null>(null);

  // Puzzle state
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [puzzleFen, setPuzzleFen] = useState(() => PUZZLES[0].fen);
  const [puzzleStep, setPuzzleStep] = useState(0);
  const [puzzleStatus, setPuzzleStatus] = useState<PuzzleStatus>('solving');
  const [puzzleLastMove, setPuzzleLastMove] = useState<LastMoveMeta | null>(null);
  const [puzzlePlayerColor, setPuzzlePlayerColor] = useState<PieceColor>('w');
  const [puzzleHintSquare, setPuzzleHintSquare] = useState<string | null>(null);
  const [puzzleHintArrow, setPuzzleHintArrow] = useState<{ from: string; to: string } | null>(null);
  const [puzzleRatingDelta, setPuzzleRatingDelta] = useState<number | null>(null);
  const [puzzleAttemptClean, setPuzzleAttemptClean] = useState(true);

  // Analysis state
  const [analysisStartFen, setAnalysisStartFen] = useState(START_FEN);
  const [analysisMoves, setAnalysisMoves] = useState<MoveRecord[]>([]);
  const [analysisViewPly, setAnalysisViewPly] = useState(0);
  const [analysisOrientation, setAnalysisOrientation] = useState<PieceColor>('w');
  const [engineEnabled, setEngineEnabled] = useState(true);
  const [engineResult, setEngineResult] = useState<EngineAnalysisResult | null>(null);
  const [nativeEngineAvailable, setNativeEngineAvailable] = useState(false);
  const [analysisDepth, setAnalysisDepth] = useState(20);
  const [analysisMultiPv, setAnalysisMultiPv] = useState(3);
  const [analysisEngineMode, setAnalysisEngineMode] = useState<EngineModePreference>('auto');
  const [reviewDepth, setReviewDepth] = useState(16);
  const [reviewSummary, setReviewSummary] = useState<GameReviewSummary | null>(null);
  const [reviewProgress, setReviewProgress] = useState<{ done: number; total: number } | null>(null);
  const [reviewingGameId, setReviewingGameId] = useState<string | null>(null);

  // Online Multiplayer & Friends state
  const [onlineConnState, setOnlineConnState] = useState<ConnectionState>('disconnected');
  const [onlineLatencyMs, setOnlineLatencyMs] = useState<number | null>(null);
  const [serverInfo, setServerInfo] = useState<ServerInfoResponse | null>(null);
  const [onlineUser, setOnlineUser] = useState<OnlineUserSummary | null>(null);
  const [fullOnlineProfile, setFullOnlineProfile] = useState<FullOnlineProfile | null>(null);
  const [inspectedProfile, setInspectedProfile] = useState<FullOnlineProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardCategory, setLeaderboardCategory] = useState<RatingCategory>('rapid');
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [onlineOpponentOffline, setOnlineOpponentOffline] = useState(false);
  const [friends, setFriends] = useState<OnlineUserSummary[]>([]);
  const [incomingFriendReqs, setIncomingFriendReqs] = useState<IncomingFriendRequest[]>([]);
  const [outgoingFriendReqs, setOutgoingFriendReqs] = useState<OutgoingFriendRequest[]>([]);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlineUserSummary[]>([]);
  const [onlineSearchResults, setOnlineSearchResults] = useState<OnlineUserSummary[]>([]);
  const [openRooms, setOpenRooms] = useState<OpenRoomSummary[]>([]);
  const [waitingRoom, setWaitingRoom] = useState<WaitingRoomInfo | null>(null);
  const [inQueueTimeId, setInQueueTimeId] = useState<string | null>(null);
  const [matchmakingQueue, setMatchmakingQueue] = useState<{
    timeControlId: string;
    isRated: boolean;
  } | null>(null);
  const [incomingChallenges, setIncomingChallenges] = useState<IncomingChallenge[]>([]);
  const [onlineMatch, setOnlineMatch] = useState<OnlineMatchState | null>(null);
  const [onlineMoves, setOnlineMoves] = useState<MoveRecord[]>([]);
  const [onlineViewPly, setOnlineViewPly] = useState(0);
  const [onlineOrientation, setOnlineOrientation] = useState<PieceColor>('w');
  const [onlineWhiteClockMs, setOnlineWhiteClockMs] = useState<number | null>(null);
  const [onlineBlackClockMs, setOnlineBlackClockMs] = useState<number | null>(null);
  const [onlineChat, setOnlineChat] = useState<OnlineChatMessage[]>([]);
  const [onlineDrawOffer, setOnlineDrawOffer] = useState(false);
  const [onlineRematchFrom, setOnlineRematchFrom] = useState<OnlineUserSummary | null>(null);
  const [onlineRematchSent, setOnlineRematchSent] = useState(false);
  const [onlineConfirmResign, setOnlineConfirmResign] = useState(false);
  const [onlinePremove, setOnlinePremove] = useState<{ from: string; to: string } | null>(null);
  const [onlineGameOverModal, setOnlineGameOverModal] = useState<{
    result: GameResultStatus;
    reason: TerminationReason;
    ratingDelta?: number;
  } | null>(null);
  const [onlineToastNotice, setOnlineToastNotice] = useState<string | null>(null);
  const [serverAnnouncement, setServerAnnouncement] = useState<string>('');
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState<string>('');
  const [mobileHomeOpen, setMobileHomeOpen] = useState(true);

  // PWA / App install state
  const [installPromptEvent, setInstallPromptEvent] = useState<Event & { prompt: () => Promise<void> } | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const lang = settings.language;
  const theme = BOARD_THEMES[settings.boardTheme] ?? BOARD_THEMES.green;
  const appTheme = APP_THEMES[settings.appTheme] ?? APP_THEMES['classic-dark'];
  const isLiquidGlassActive = Boolean(settings.liquidGlass || appTheme.isGlass);

  // Apply App UI theme, Liquid Glass tokens, & layout dimensions to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('liquid-glass', isLiquidGlassActive);
    root.dataset.glassTone = appTheme.isLight ? 'light' : 'dark';
    root.dataset.glassIntensity = settings.liquidGlassIntensity || 'vivid';

    const useFrostedOverlay = isLiquidGlassActive && !appTheme.isGlass;
    const isLight = appTheme.isLight;

    root.style.setProperty('--bg-main', appTheme.bgMain);
    root.style.setProperty(
      '--bg-sidebar',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.64)'
          : 'rgba(20, 26, 46, 0.56)'
        : appTheme.bgSidebar,
    );
    root.style.setProperty(
      '--bg-panel',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.66)'
          : 'rgba(18, 24, 42, 0.58)'
        : appTheme.bgPanel,
    );
    root.style.setProperty(
      '--bg-panel-header',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.45)'
          : 'rgba(255, 255, 255, 0.06)'
        : appTheme.bgPanelHeader,
    );
    root.style.setProperty(
      '--bg-panel-elevated',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.72)'
          : 'rgba(255, 255, 255, 0.09)'
        : appTheme.bgPanelElevated,
    );
    root.style.setProperty(
      '--bg-surface',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.56)'
          : 'rgba(255, 255, 255, 0.11)'
        : appTheme.bgSurface,
    );
    root.style.setProperty(
      '--bg-input',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.8)'
          : 'rgba(10, 14, 28, 0.55)'
        : appTheme.bgInput,
    );
    root.style.setProperty(
      '--bg-hover',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.88)'
          : 'rgba(255, 255, 255, 0.18)'
        : appTheme.bgHover,
    );
    root.style.setProperty(
      '--border-subtle',
      useFrostedOverlay
        ? isLight
          ? 'rgba(255, 255, 255, 0.68)'
          : 'rgba(255, 255, 255, 0.16)'
        : appTheme.borderSubtle,
    );
    root.style.setProperty(
      '--border-strong',
      useFrostedOverlay
        ? isLight
          ? 'rgba(15, 23, 42, 0.18)'
          : 'rgba(255, 255, 255, 0.3)'
        : appTheme.borderStrong,
    );
    root.style.setProperty('--text-primary', appTheme.textPrimary);
    root.style.setProperty('--text-secondary', appTheme.textSecondary);
    root.style.setProperty('--text-muted', appTheme.textMuted);
    root.style.setProperty('--accent-green', appTheme.accent);
    root.style.setProperty('--accent-green-hover', appTheme.accentHover);
    root.style.setProperty('--accent-green-shadow', appTheme.accentShadow);
    root.style.setProperty('--accent-soft', appTheme.accentSoft);
    root.style.setProperty('--accent-text', appTheme.accentText || '#ffffff');
    root.style.setProperty(
      '--sidebar-w',
      `${settings.sidebarCollapsed ? 64 : settings.sidebarWidth}px`,
    );
    root.style.setProperty(
      '--right-panel-w',
      `${settings.rightPanelCollapsed ? 0 : settings.rightPanelWidth}px`,
    );
  }, [
    appTheme,
    isLiquidGlassActive,
    settings.liquidGlassIntensity,
    settings.sidebarCollapsed,
    settings.sidebarWidth,
    settings.rightPanelCollapsed,
    settings.rightPanelWidth,
  ]);

  // Sync sound settings
  useEffect(() => {
    soundManager.configure(settings.soundEnabled, settings.soundVolume);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // Auto-dismiss bot speech bubble so it never lingers or crowds the board
  useEffect(() => {
    if (!botQuote) return;
    const timer = window.setTimeout(() => setBotQuote(null), 3200);
    return () => window.clearTimeout(timer);
  }, [botQuote]);

  // Ref mirrors for timers/async callbacks
  const gameMovesRef = useRef(gameMoves);
  gameMovesRef.current = gameMoves;
  const isGameActiveRef = useRef(isGameActive);
  isGameActiveRef.current = isGameActive;
  const botEpochRef = useRef(0);
  const botTimerRef = useRef<number | null>(null);

  const onlineUserRef = useRef(onlineUser);
  onlineUserRef.current = onlineUser;
  const onlineMatchRef = useRef(onlineMatch);
  onlineMatchRef.current = onlineMatch;
  const pendingJoinCodeRef = useRef<string | null>(null);
  const optimisticOnlineMoveRef = useRef<{
    roomId: string;
    ply: number;
    from: string;
    to: string;
  } | null>(null);
  const matchmakingQueueRef = useRef(matchmakingQueue);
  matchmakingQueueRef.current = matchmakingQueue;
  const pendingMatchmakingRef = useRef<{ timeControlId: string; isRated: boolean } | null>(null);

  const showToastNotice = useCallback((msg: string) => {
    setOnlineToastNotice(msg);
    window.setTimeout(() => {
      setOnlineToastNotice((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const startOnlineMatchmaking = (timeControlId = '10+0', isRated = true) => {
    setSelectedTimeId(timeControlId);
    if (!onlineUserRef.current?.isRegistered) {
      pendingMatchmakingRef.current = { timeControlId, isRated };
      showToastNotice(t(settings.language, 'loginToMatchmakeToast'));
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }
    setMatchmakingQueue({ timeControlId, isRated });
    if (onlineClient.state === 'connected') {
      onlineClient.joinQueue(timeControlId, isRated);
    } else {
      onlineClient.connect(
        profile.username,
        profile.flag || '🇻🇳',
        profile.avatar || DEFAULT_USER_AVATAR,
      );
    }
  };

  const cancelOnlineMatchmaking = () => {
    pendingMatchmakingRef.current = null;
    setMatchmakingQueue(null);
    setInQueueTimeId(null);
    onlineClient.leaveQueue();
  };

  const refreshFullProfile = useCallback(async (uid?: string) => {
    const targetId = uid || onlineUserRef.current?.id;
    if (!targetId) return;
    const full = await onlineClient.fetchProfile(targetId);
    if (full) setFullOnlineProfile(full);
  }, []);

  const refreshLeaderboard = useCallback(async (cat: RatingCategory) => {
    setLeaderboardLoading(true);
    try {
      const entries = await onlineClient.fetchLeaderboard(cat);
      setLeaderboard(entries);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  // Refresh profile / leaderboard whenever entering Profile mode
  useEffect(() => {
    if (mode === 'profile') {
      void refreshFullProfile();
      void refreshLeaderboard(leaderboardCategory);
    }
  }, [mode, leaderboardCategory, refreshFullProfile, refreshLeaderboard]);

  useEffect(() => {
    if (mode === 'admin' && !onlineUser?.isAdmin) {
      setMode('play');
    }
  }, [mode, onlineUser?.isAdmin]);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as Event & { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  // Connect WebSocket Online Client & subscribe to events
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serverParam = params.get('server');
    const joinParam = params.get('join');
    if (serverParam) {
      onlineClient.setServerUrl(
        serverParam,
        profile.username,
        profile.flag || '🇻🇳',
        profile.avatar || DEFAULT_USER_AVATAR,
      );
    }
    if (joinParam) {
      pendingJoinCodeRef.current = joinParam.trim().toUpperCase();
      setMode('online');
    }
    if (serverParam || joinParam) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    const unsubState = onlineClient.onStateChange((st) => {
      setOnlineConnState(st);
      if (st === 'connected') {
        void onlineClient.fetchServerInfo().then((info) => {
          if (info) {
            setServerInfo(info);
            if (info.tunnelStatus === 'starting') {
              window.setTimeout(() => {
                void onlineClient.fetchServerInfo().then((later) => {
                  if (later) setServerInfo(later);
                });
              }, 3500);
            }
          }
        });
      }
    });
    const unsubLatency = onlineClient.onLatencyChange(setOnlineLatencyMs);
    const unsubEvent = onlineClient.onEvent((ev) => {
      if (ev.type === 'auth_ok' || ev.type === 'social_update') {
        setOnlineUser(ev.user);
        setFriends(ev.friends);
        setIncomingFriendReqs(ev.incomingRequests);
        setOutgoingFriendReqs(ev.outgoingRequests);
        setOnlinePlayers(ev.onlinePlayers);
        setOpenRooms(ev.openRooms);

        // Sync registered/online user profile & Elo cleanly to local profile
        if (ev.user) {
          const authUser = ev.user;
          setProfile((prev) => ({
            ...prev,
            username: authUser.isRegistered ? authUser.username : prev.username,
            flag: authUser.flag || prev.flag,
            bio: authUser.bio ?? prev.bio,
            avatar: authUser.avatar ?? prev.avatar,
            winStreak: authUser.winStreak ?? prev.winStreak,
            bestWinStreak: authUser.bestWinStreak ?? prev.bestWinStreak,
            ratings: {
              ...prev.ratings,
              bullet: authUser.ratings.bullet,
              blitz: authUser.ratings.blitz,
              rapid: authUser.ratings.rapid,
            },
          }));
          void refreshFullProfile(authUser.id);
        } else {
          setFullOnlineProfile(null);
        }

        if (ev.type === 'auth_ok') {
          if (typeof ev.announcement === 'string') {
            setServerAnnouncement(ev.announcement);
          }
          if (ev.activeMatch && ev.user) {
            const m = ev.activeMatch;
            const myColor: PieceColor = m.white.id === ev.user.id ? 'w' : 'b';
            optimisticOnlineMoveRef.current = null;
            setMatchmakingQueue(null);
            pendingMatchmakingRef.current = null;
            setOnlineMatch(m);
            setOnlineMoves(m.moves);
            setOnlineViewPly(m.moves.length);
            setOnlineOrientation(myColor);
            setOnlineWhiteClockMs(m.whiteClockMs);
            setOnlineBlackClockMs(m.blackClockMs);
            setOnlineChat(m.chat || []);
            setOnlineDrawOffer(false);
            setOnlineRematchFrom(null);
            setOnlineRematchSent(false);
            setOnlineGameOverModal(null);
            setOnlineOpponentOffline(false);
          } else if (ev.user?.isRegistered) {
            if (pendingMatchmakingRef.current) {
              const queued = pendingMatchmakingRef.current;
              pendingMatchmakingRef.current = null;
              setMatchmakingQueue(queued);
              onlineClient.joinQueue(queued.timeControlId, queued.isRated);
            } else if (matchmakingQueueRef.current) {
              onlineClient.joinQueue(
                matchmakingQueueRef.current.timeControlId,
                matchmakingQueueRef.current.isRated,
              );
            }
          }
          if (pendingJoinCodeRef.current) {
            if (ev.user?.isRegistered) {
              const code = pendingJoinCodeRef.current;
              pendingJoinCodeRef.current = null;
              onlineClient.joinRoom(code);
              setMobileHomeOpen(false);
            } else {
              setMode('online');
              setMobileHomeOpen(false);
            }
          }
        }
      } else if (ev.type === 'lobby_update') {
        setOnlinePlayers(ev.onlinePlayers);
        setOpenRooms(ev.openRooms);
      } else if (ev.type === 'search_results') {
        setOnlineSearchResults(ev.results);
      } else if (ev.type === 'friend_request_received') {
        soundManager.play('notify');
      } else if (ev.type === 'friend_request_sent') {
        showToastNotice(t(settings.language, 'friendReqSentToast', { name: ev.to.username }));
      } else if (ev.type === 'friend_accepted') {
        soundManager.play('notify');
        showToastNotice(t(settings.language, 'friendAcceptedToast', { name: ev.friend.username }));
      } else if (ev.type === 'challenge_received') {
        soundManager.play('notify');
        setIncomingChallenges((prev) => [ev.challenge, ...prev.filter((c) => c.id !== ev.challenge.id)]);
      } else if (ev.type === 'challenge_sent') {
        showToastNotice(t(settings.language, 'challengeSentToast', { name: ev.to.username }));
      } else if (ev.type === 'challenge_declined') {
        showToastNotice(t(settings.language, 'challengeDeclinedToast', { name: ev.by.username }));
      } else if (ev.type === 'room_created') {
        setWaitingRoom(ev.room);
      } else if (ev.type === 'room_cancelled') {
        setWaitingRoom(null);
      } else if (ev.type === 'queue_waiting') {
        setInQueueTimeId(ev.timeControlId);
      } else if (ev.type === 'queue_left') {
        setInQueueTimeId(null);
      } else if (ev.type === 'match_started') {
        const m = ev.match;
        const uid = onlineUserRef.current?.id;
        const myColor: PieceColor = m.white.id === uid ? 'w' : 'b';
        setWaitingRoom(null);
        setInQueueTimeId(null);
        setMatchmakingQueue(null);
        pendingMatchmakingRef.current = null;
        optimisticOnlineMoveRef.current = null;
        setIncomingChallenges([]);
        setOnlineMatch(m);
        setOnlineMoves(m.moves);
        setOnlineViewPly(m.moves.length);
        setOnlineOrientation(myColor);
        setOnlineWhiteClockMs(m.whiteClockMs);
        setOnlineBlackClockMs(m.blackClockMs);
        setOnlineChat(m.chat || []);
        setOnlineDrawOffer(false);
        setOnlineRematchFrom(null);
        setOnlineRematchSent(false);
        setOnlineConfirmResign(false);
        setOnlinePremove(null);
        setOnlineGameOverModal(null);
        setOnlineOpponentOffline(false);
        setMobileDrawerOpen(false);
        setMobileHomeOpen(false);
        setMode('online');
        soundManager.play('gameStart');
      } else if (ev.type === 'game_move_applied') {
        const curr = onlineMatchRef.current;
        if (!curr || curr.roomId !== ev.roomId) return;
        const opt = optimisticOnlineMoveRef.current;
        const isEchoOfOptimistic =
          Boolean(opt) &&
          opt!.roomId === ev.roomId &&
          opt!.ply === ev.move.ply &&
          opt!.from === ev.move.from &&
          opt!.to === ev.move.to;
        if (opt && (isEchoOfOptimistic || ev.move.ply >= opt.ply)) {
          optimisticOnlineMoveRef.current = null;
        }
        setOnlineMatch((prev) =>
          prev
            ? {
                ...prev,
                fen: ev.fen,
                turn: ev.turn,
                whiteClockMs: ev.whiteClockMs,
                blackClockMs: ev.blackClockMs,
              }
            : null,
        );
        setOnlineMoves((prev) => {
          const idx = prev.findIndex((m) => m.ply === ev.move.ply);
          const next =
            idx >= 0
              ? prev.map((m, i) => (i === idx ? ev.move : m))
              : [...prev, ev.move];
          setOnlineViewPly(next.length);
          return next;
        });
        setOnlineWhiteClockMs(ev.whiteClockMs);
        setOnlineBlackClockMs(ev.blackClockMs);
        setOnlineDrawOffer(false);
        setOnlineConfirmResign(false);
        if (!isEchoOfOptimistic) {
          playSoundForMove(ev.move, ev.inCheck);
        }
      } else if (ev.type === 'game_over') {
        optimisticOnlineMoveRef.current = null;
        const curr = onlineMatchRef.current;
        if (!curr || curr.roomId !== ev.roomId) return;
        const uid = onlineUserRef.current?.id;
        const myColor: PieceColor = curr.white.id === uid ? 'w' : 'b';
        const isDraw = ev.result === '1/2-1/2';
        const iWon = (myColor === 'w' && ev.result === '1-0') || (myColor === 'b' && ev.result === '0-1');
        const delta = myColor === 'w' ? ev.whiteDelta : ev.blackDelta;

        if (isDraw) soundManager.play('gameEndDraw');
        else if (iWon) soundManager.play('gameEndWin');
        else soundManager.play('gameEndLose');

        setOnlinePremove(null);
        setOnlineMatch((prev) =>
          prev
            ? {
                ...prev,
                status: 'finished',
                result: ev.result,
                reason: ev.reason as TerminationReason,
              }
            : null,
        );
        setOnlineGameOverModal({
          result: ev.result,
          reason: ev.reason as TerminationReason,
          ratingDelta: delta,
        });

        setOnlineMoves((latestMoves) => {
          const ch = new Chess();
          for (const mv of latestMoves) {
            try {
              ch.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
            } catch {
              break;
            }
          }
          const saved = saveGameToHistory({
            id: `online_${ev.roomId}_${Date.now()}`,
            dateIso: new Date().toISOString(),
            mode: 'quick',
            timeControlLabel: curr.timeControlLabel,
            category: curr.category,
            whiteName: curr.white.username,
            whiteRating: ev.whiteRating,
            blackName: curr.black.username,
            blackRating: ev.blackRating,
            playerColor: myColor,
            result: ev.result,
            reason: ev.reason as TerminationReason,
            ratingDelta: delta,
            pgn: ch.pgn(),
            startFen: START_FEN,
            moves: latestMoves,
          });
          setSavedGames(saved);
          return latestMoves;
        });
        void refreshFullProfile();
      } else if (ev.type === 'opponent_presence') {
        const curr = onlineMatchRef.current;
        if (curr && curr.roomId === ev.roomId) {
          setOnlineOpponentOffline(!ev.online);
          if (ev.online) {
            showToastNotice(t(settings.language, 'opponentReconnected'));
          }
        }
      } else if (ev.type === 'draw_offered') {
        setOnlineDrawOffer(true);
        soundManager.play('notify');
      } else if (ev.type === 'draw_declined') {
        showToastNotice(t(settings.language, 'drawDeclined'));
      } else if (ev.type === 'game_chat_message') {
        setOnlineChat((prev) => [...prev, ev.message]);
      } else if (ev.type === 'rematch_requested') {
        setOnlineRematchFrom(ev.from);
        soundManager.play('notify');
      } else if (ev.type === 'rematch_declined') {
        setOnlineRematchSent(false);
        showToastNotice(t(settings.language, 'challengeDeclinedToast', { name: '' }));
      } else if (ev.type === 'server_announcement') {
        setServerAnnouncement(ev.pinned ? ev.message : '');
        setDismissedAnnouncement('');
        if (ev.message && !ev.silent) {
          showToastNotice(`📢 ${ev.message}`);
          soundManager.play('notify');
        }
      } else if (ev.type === 'toast_error') {
        if (ev.code === 'login_required' && matchmakingQueueRef.current) {
          pendingMatchmakingRef.current = matchmakingQueueRef.current;
          setMatchmakingQueue(null);
          setAuthInitialTab('login');
          setAuthModalOpen(true);
        }
        showToastNotice(t(settings.language, `err_${ev.code}`));
      }
    });

    if (!serverParam) {
      onlineClient.connect(
        profile.username,
        profile.flag || '🇻🇳',
        profile.avatar || DEFAULT_USER_AVATAR,
      );
    }

    return () => {
      unsubState();
      unsubLatency();
      unsubEvent();
      onlineClient.disconnect();
    };
  }, []);

  // Live clock countdown for active online match
  useEffect(() => {
    if (!onlineMatch || onlineMatch.status !== 'active') return;
    if (onlineWhiteClockMs === null || onlineBlackClockMs === null) return;
    if (onlineMoves.length === 0) return;

    let lastTick = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTick;
      lastTick = now;
      if (onlineMatch.turn === 'w') {
        setOnlineWhiteClockMs((p) => (p !== null ? Math.max(0, p - elapsed) : null));
      } else {
        setOnlineBlackClockMs((p) => (p !== null ? Math.max(0, p - elapsed) : null));
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [onlineMatch?.roomId, onlineMatch?.status, onlineMatch?.turn, onlineMoves.length, onlineWhiteClockMs !== null]);

  // Execute online premove when it becomes player's turn
  useEffect(() => {
    if (!onlineMatch || onlineMatch.status !== 'active' || !onlinePremove || !onlineUser) return;
    const myColor: PieceColor = onlineMatch.white.id === onlineUser.id ? 'w' : 'b';
    if (onlineMatch.turn !== myColor) return;

    const pm = onlinePremove;
    setOnlinePremove(null);
    const ch = new Chess(onlineMatch.fen);
    try {
      const res = ch.move({ from: pm.from, to: pm.to, promotion: 'q' });
      if (res) {
        onlineClient.sendMove(onlineMatch.roomId, pm.from, pm.to, res.promotion as PieceType | undefined);
      }
    } catch {
      // invalid premove ignored
    }
  }, [onlineMatch?.fen, onlineMatch?.turn, onlineMatch?.status, onlinePremove, onlineUser]);

  // Current displayed FEN per mode
  const onlineCurrentFen = useMemo(() => {
    if (!onlineMatch) return START_FEN;
    if (onlineViewPly <= 0) return START_FEN;
    return onlineMoves[onlineViewPly - 1]?.fen ?? onlineMatch.fen;
  }, [onlineMatch, onlineMoves, onlineViewPly]);

  const gameCurrentFen = useMemo(() => {
    if (gameViewPly <= 0) return gameStartFen;
    return gameMoves[gameViewPly - 1]?.fen ?? gameStartFen;
  }, [gameStartFen, gameMoves, gameViewPly]);

  const gameLiveFen = useMemo(() => {
    if (gameMoves.length === 0) return gameStartFen;
    return gameMoves[gameMoves.length - 1].fen;
  }, [gameStartFen, gameMoves]);

  const analysisCurrentFen = useMemo(() => {
    if (analysisViewPly <= 0) return analysisStartFen;
    return analysisMoves[analysisViewPly - 1]?.fen ?? analysisStartFen;
  }, [analysisStartFen, analysisMoves, analysisViewPly]);

  const activeDisplayFen =
    mode === 'puzzles'
      ? puzzleFen
      : mode === 'online'
        ? onlineCurrentFen
        : mode === 'analysis' || mode === 'history'
          ? analysisCurrentFen
          : gameCurrentFen;

  const activeLastMoveMeta = useMemo((): LastMoveMeta | null => {
    if (mode === 'puzzles') return puzzleLastMove;
    if (mode === 'online') {
      if (onlineViewPly <= 0) return null;
      const m = onlineMoves[onlineViewPly - 1];
      return m
        ? {
            key: `on-${m.ply}-${m.from}-${m.to}`,
            from: m.from,
            to: m.to,
            piece: m.piece,
            color: m.color,
            captured: m.captured,
            promotion: m.promotion,
            flags: m.flags,
          }
        : null;
    }
    if (mode === 'analysis' || mode === 'history') {
      if (analysisViewPly <= 0) return null;
      const m = analysisMoves[analysisViewPly - 1];
      return m
        ? {
            key: `an-${m.ply}-${m.from}-${m.to}`,
            from: m.from,
            to: m.to,
            piece: m.piece,
            color: m.color,
            captured: m.captured,
            promotion: m.promotion,
            flags: m.flags,
          }
        : null;
    }
    if (gameViewPly <= 0) return null;
    const m = gameMoves[gameViewPly - 1];
    return m
      ? {
          key: `gm-${m.ply}-${m.from}-${m.to}`,
          from: m.from,
          to: m.to,
          piece: m.piece,
          color: m.color,
          captured: m.captured,
          promotion: m.promotion,
          flags: m.flags,
        }
      : null;
  }, [mode, puzzleLastMove, onlineViewPly, onlineMoves, analysisViewPly, analysisMoves, gameViewPly, gameMoves]);

  const activeLastMove = activeLastMoveMeta
    ? { from: activeLastMoveMeta.from, to: activeLastMoveMeta.to }
    : null;

  // End game helper
  const finishGame = useCallback(
    (result: GameResultStatus, reason: TerminationReason, finalMoves: MoveRecord[]) => {
      if (!isGameActiveRef.current) return;
      setIsGameActive(false);
      isGameActiveRef.current = false;
      setBotThinking(false);
      setPremove(null);
      setPlayHintArrow(null);
      setConfirmResign(false);

      const tc = TIME_CONTROLS.find((x) => x.id === activeTimeControlId) ?? TIME_CONTROLS[6];
      const isDraw = result === '1/2-1/2';
      const playerWon =
        (playerColor === 'w' && result === '1-0') || (playerColor === 'b' && result === '0-1');

      if (isDraw) soundManager.play('gameEndDraw');
      else if (playerWon || activeSubMode === 'local') soundManager.play('gameEndWin');
      else soundManager.play('gameEndLose');

      // Quote for bot
      if (activeSubMode === 'bot' && activeBot) {
        if (playerWon) setBotQuote(activeBot.quotes.lose[lang]);
        else if (!isDraw) setBotQuote(activeBot.quotes.win[lang]);
      }

      // Rating delta for quick match
      let ratingDelta: number | undefined;
      const ratingCat = tc.category === 'unlimited' ? 'rapid' : tc.category;
      const currentElo = profile.ratings[ratingCat];
      const oppName =
        activeSubMode === 'bot' && activeBot
          ? activeBot.name
          : activeSubMode === 'quick' && simOpponent
            ? simOpponent.name
            : `${t(lang, 'white')} / ${t(lang, 'black')}`;
      const oppRating =
        activeSubMode === 'bot' && activeBot
          ? activeBot.rating
          : activeSubMode === 'quick' && simOpponent
            ? simOpponent.rating
            : currentElo;

      if (activeSubMode === 'quick') {
        const score = isDraw ? 0.5 : playerWon ? 1 : 0;
        ratingDelta = computeEloDelta(currentElo, oppRating, score);
      }

      // Update profile stats
      setProfile((prev) => {
        const eligibleForCrown =
          activeSubMode === 'bot' &&
          activeBot &&
          playerWon &&
          !(activeChallengeMode === 'challenge' && usedAssistInGame);
        const nextBeaten =
          eligibleForCrown && !prev.beatenBots.includes(activeBot.id)
            ? [...prev.beatenBots, activeBot.id]
            : prev.beatenBots;

        return {
          ...prev,
          ratings:
            ratingDelta !== undefined
              ? { ...prev.ratings, [ratingCat]: Math.max(100, prev.ratings[ratingCat] + ratingDelta) }
              : prev.ratings,
          beatenBots: nextBeaten,
          gamesPlayed: prev.gamesPlayed + 1,
          wins: prev.wins + (playerWon ? 1 : 0),
          losses: prev.losses + (!playerWon && !isDraw ? 1 : 0),
          draws: prev.draws + (isDraw ? 1 : 0),
        };
      });

      // Build PGN
      const chess = new Chess(gameStartFen);
      for (const mv of finalMoves) {
        try {
          chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
        } catch {
          break;
        }
      }

      const whiteName =
        activeSubMode === 'local'
          ? `${t(lang, 'white')}`
          : playerColor === 'w'
            ? profile.username
            : oppName;
      const blackName =
        activeSubMode === 'local'
          ? `${t(lang, 'black')}`
          : playerColor === 'b'
            ? profile.username
            : oppName;
      const whiteRating =
        activeSubMode === 'local' ? 1200 : playerColor === 'w' ? currentElo : oppRating;
      const blackRating =
        activeSubMode === 'local' ? 1200 : playerColor === 'b' ? currentElo : oppRating;

      const gameId = `game_${Date.now()}`;
      const saved: SavedGame = {
        id: gameId,
        dateIso: new Date().toISOString(),
        mode: activeSubMode,
        timeControlLabel: tc.label,
        category: tc.category,
        whiteName,
        whiteRating,
        blackName,
        blackRating,
        playerColor,
        result,
        reason,
        ratingDelta,
        pgn: chess.pgn(),
        startFen: gameStartFen,
        moves: finalMoves,
      };

      const updated = saveGameToHistory(saved);
      setSavedGames(updated);

      setGameOverModal({
        result,
        reason,
        ratingDelta,
        gameId,
      });
    },
    [
      activeTimeControlId,
      playerColor,
      activeSubMode,
      activeChallengeMode,
      usedAssistInGame,
      activeBot,
      simOpponent,
      lang,
      profile.ratings,
      profile.username,
      gameStartFen,
    ],
  );

  // Start a new Play game
  const launchGame = useCallback(
    (
      overrideSubMode?: PlaySubMode,
      overrideBotId?: string,
      overrideChallenge?: BotChallengeMode,
      overrideColor?: ColorChoice,
    ) => {
      botEpochRef.current += 1;
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
      engineClient.cancelAll();
      stockfishBotClient.cancelBotMove();
      const chosenSubMode = overrideSubMode ?? subMode;
      const chosenBot = BOTS.find((b) => b.id === (overrideBotId ?? selectedBotId)) ?? BOTS[2];
      const chosenChallenge = overrideChallenge ?? challengeMode;
      const chosenColorChoice = overrideColor ?? selectedColor;

      const resolvedColor: PieceColor =
        chosenSubMode === 'local'
          ? 'w'
          : chosenColorChoice === 'random'
            ? Math.random() < 0.5
              ? 'w'
              : 'b'
            : chosenColorChoice;

      const tc = TIME_CONTROLS.find((x) => x.id === selectedTimeId) ?? TIME_CONTROLS[6];
      const initialClock = tc.initialMs > 0 ? tc.initialMs : null;

      setActiveSubMode(chosenSubMode);
      setActiveChallengeMode(chosenChallenge);
      setUsedAssistInGame(false);
      setActiveTimeControlId(tc.id);
      setPlayerColor(resolvedColor);
      setBoardOrientation(resolvedColor);
      setGameStartFen(START_FEN);
      gameMovesRef.current = [];
      setGameMoves([]);
      setGameViewPly(0);
      setWhiteClockMs(initialClock);
      setBlackClockMs(initialClock);
      setHasGameStarted(true);
      setIsGameActive(true);
      isGameActiveRef.current = true;
      setBotThinking(false);
      setPremove(null);
      setPlayHintArrow(null);
      setConfirmResign(false);
      setStatusBanner(null);
      setGameOverModal(null);

      if (chosenSubMode === 'bot') {
        setActiveBot(chosenBot);
        setSimOpponent(null);
        setBotQuote(chosenBot.quotes.start[lang]);
      } else if (chosenSubMode === 'quick') {
        setActiveBot(null);
        setBotQuote(null);
        const cat = tc.category === 'unlimited' ? 'rapid' : tc.category;
        const userElo = profile.ratings[cat];
        const pick = SIM_OPPONENTS[Math.floor(Math.random() * SIM_OPPONENTS.length)];
        const oppElo = Math.max(250, userElo + Math.floor(Math.random() * 90 - 45));
        setSimOpponent({ ...pick, rating: oppElo });
      } else {
        setActiveBot(null);
        setSimOpponent(null);
        setBotQuote(null);
      }

      setMode('play');
      setMobileDrawerOpen(false);
      soundManager.play('gameStart');
    },
    [subMode, selectedBotId, challengeMode, selectedColor, selectedTimeId, lang, profile.ratings],
  );

  const handleStartFromPlayPanel = () => {
    if (subMode === 'quick') {
      setIsSearching(true);
      setTimeout(() => {
        setIsSearching((currentlySearching) => {
          if (currentlySearching) {
            launchGame('quick');
          }
          return false;
        });
      }, 950);
    } else {
      launchGame(subMode);
    }
  };

  // Clock ticker
  useEffect(() => {
    if (!isGameActive) return;
    if (whiteClockMs === null || blackClockMs === null) return;
    // Do not tick before White's first move (like Chess.com!)
    if (gameMoves.length === 0) return;

    const chess = new Chess(gameLiveFen);
    const turn = chess.turn();

    let lastTick = Date.now();
    let lowWarned = false;

    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTick;
      lastTick = now;

      if (turn === 'w') {
        setWhiteClockMs((prev) => {
          if (prev === null) return null;
          const next = Math.max(0, prev - elapsed);
          if (next > 0 && next < 10_000 && !lowWarned) {
            lowWarned = true;
            soundManager.play('lowTime');
          }
          if (next <= 0) {
            window.clearInterval(timer);
            finishGame('0-1', 'timeout', gameMovesRef.current);
          }
          return next;
        });
      } else {
        setBlackClockMs((prev) => {
          if (prev === null) return null;
          const next = Math.max(0, prev - elapsed);
          if (next > 0 && next < 10_000 && !lowWarned) {
            lowWarned = true;
            soundManager.play('lowTime');
          }
          if (next <= 0) {
            window.clearInterval(timer);
            finishGame('1-0', 'timeout', gameMovesRef.current);
          }
          return next;
        });
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [isGameActive, gameMoves.length, gameLiveFen, whiteClockMs !== null, blackClockMs !== null, finishGame]);

  // Execute a move in active Play game
  const applyGameMove = useCallback(
    (from: string, to: string, promotion?: PieceType, isOpponentMove = false): boolean => {
      if (!isGameActiveRef.current) return false;
      const chess = new Chess(gameLiveFen);
      let moveRes;
      try {
        moveRes = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      if (!moveRes) return false;

      const nextPly = gameMovesRef.current.length + 1;
      const nextFen = chess.fen();
      const record = buildMoveRecord(moveRes, nextPly, nextFen);
      const nextMoves = [...gameMovesRef.current, record];

      gameMovesRef.current = nextMoves;
      setGameMoves(nextMoves);
      setGameViewPly(nextPly);
      setPlayHintArrow(null);
      setConfirmResign(false);
      setStatusBanner(null);

      // Apply Fischer increment to mover after move 1
      const tc = TIME_CONTROLS.find((x) => x.id === activeTimeControlId);
      if (tc && tc.incrementMs > 0 && nextPly > 1) {
        if (moveRes.color === 'w') {
          setWhiteClockMs((p) => (p !== null ? p + tc.incrementMs : null));
        } else {
          setBlackClockMs((p) => (p !== null ? p + tc.incrementMs : null));
        }
      }

      playSoundForMove(moveRes, chess.inCheck());

      // Bot personality quote
      if (isOpponentMove && activeSubMode === 'bot' && activeBot) {
        if (chess.inCheck()) setBotQuote(activeBot.quotes.check[lang]);
        else if (moveRes.captured) setBotQuote(activeBot.quotes.capture[lang]);
      } else if (!isOpponentMove) {
        setBotQuote(null);
      }

      // Check game over conditions
      if (chess.isGameOver()) {
        if (chess.isCheckmate()) {
          const winner: GameResultStatus = moveRes.color === 'w' ? '1-0' : '0-1';
          finishGame(winner, 'checkmate', nextMoves);
        } else if (chess.isStalemate()) {
          finishGame('1/2-1/2', 'stalemate', nextMoves);
        } else if (chess.isThreefoldRepetition()) {
          finishGame('1/2-1/2', 'repetition', nextMoves);
        } else if (chess.isInsufficientMaterial()) {
          finishGame('1/2-1/2', 'insufficient', nextMoves);
        } else {
          finishGame('1/2-1/2', 'fifty_moves', nextMoves);
        }
        return true;
      }

      // Flip board in Pass & Play? Keep user choice, don't auto-flip abruptly unless desired
      return true;
    },
    [gameLiveFen, activeTimeControlId, activeSubMode, activeBot, lang, finishGame],
  );

  // Trigger Bot / Quick-Match Opponent move when it's opponent's turn
  useEffect(() => {
    if (!isGameActive) return;
    if (activeSubMode === 'local') return;

    const chess = new Chess(gameLiveFen);
    const turn = chess.turn();
    if (turn === playerColor) return;

    let cancelled = false;
    const myEpoch = botEpochRef.current;
    setBotThinking(true);

    // Derive bot config for either bot mode or simulated quick-match opponent
    const botCfg = (() => {
      if (activeSubMode === 'bot' && activeBot) {
        return {
          depth: activeBot.depth,
          maxTimeMs: activeBot.maxTimeMs,
          skill: activeBot.skill,
          randomness: activeBot.randomness,
          aggressiveness: activeBot.aggressiveness,
        };
      }
      const oppRating = simOpponent?.rating ?? 1000;
      const skill = Math.max(2, Math.min(18, Math.round((oppRating - 200) / 120)));
      return {
        depth: oppRating >= 1500 ? 3 : 2,
        maxTimeMs: 320,
        skill,
        randomness: Math.max(15, 240 - Math.round(oppRating / 10)),
        aggressiveness: 10,
      };
    })();

    const thinkDelayMs = activeSubMode === 'quick' ? 420 + Math.random() * 520 : 280 + Math.random() * 240;

    botTimerRef.current = window.setTimeout(async () => {
      botTimerRef.current = null;
      let bestMoveUci = '';
      const targetElo =
        activeSubMode === 'bot' && activeBot
          ? activeBot.rating
          : activeSubMode === 'quick' && simOpponent
            ? simOpponent.rating
            : 0;

      if (targetElo >= 900) {
        try {
          bestMoveUci = await stockfishBotClient.requestEloBotMove(gameLiveFen, targetElo, {
            maxTimeMs: botCfg.maxTimeMs,
            aggressiveness: botCfg.aggressiveness,
          });
        } catch {
          // Fallback to legacy engineClient / synchronous minimax below
        }
      }

      if (!bestMoveUci) {
        try {
          const res = await engineClient.requestBestMove(gameLiveFen, { botConfig: botCfg });
          bestMoveUci = res.bestMove;
        } catch {
          // Worker cancelled or timed out; fallback checked below if epoch is still live
        }
      }

      if (cancelled || !isGameActiveRef.current || botEpochRef.current !== myEpoch) {
        return;
      }

      if (!bestMoveUci) {
        try {
          bestMoveUci = chooseBotMove(gameLiveFen, botCfg).bestMove;
        } catch {
          // ignore
        }
      }
      if (!bestMoveUci) {
        try {
          const legal = new Chess(gameLiveFen).moves({ verbose: true });
          if (legal.length > 0) {
            bestMoveUci = legal[0].from + legal[0].to + (legal[0].promotion || '');
          }
        } catch {
          // ignore
        }
      }

      if (botEpochRef.current === myEpoch) {
        setBotThinking(false);
      }
      if (bestMoveUci && isGameActiveRef.current && botEpochRef.current === myEpoch) {
        const { from, to, promotion } = parseUci(bestMoveUci);
        applyGameMove(from, to, promotion, true);
      }
    }, thinkDelayMs);

    return () => {
      cancelled = true;
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [isGameActive, activeSubMode, gameLiveFen, playerColor, activeBot, simOpponent, applyGameMove]);

  // Takeback / Undo move cleanly (handles bot thinking, normal turns, and post-game-over)
  const handleTakeback = useCallback(() => {
    if (!hasGameStarted) return;
    if (activeSubMode !== 'bot' && activeSubMode !== 'local') return;

    const currentMoves = gameMovesRef.current;
    let trimmed: MoveRecord[];

    if (activeSubMode === 'local') {
      if (currentMoves.length === 0) return;
      trimmed = currentMoves.slice(0, -1);
    } else {
      let lastPlayerIdx = -1;
      for (let i = currentMoves.length - 1; i >= 0; i--) {
        if (currentMoves[i].color === playerColor) {
          lastPlayerIdx = i;
          break;
        }
      }
      if (lastPlayerIdx === -1) return;
      trimmed = currentMoves.slice(0, lastPlayerIdx);
    }

    // Cancel any in-flight bot calculation or timer immediately
    botEpochRef.current += 1;
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    engineClient.cancelAll();
    stockfishBotClient.cancelBotMove();
    setBotThinking(false);

    gameMovesRef.current = trimmed;
    setGameMoves(trimmed);
    setGameViewPly(trimmed.length);
    setPremove(null);
    setPlayHintArrow(null);
    setConfirmResign(false);
    setGameOverModal(null);

    if (!isGameActiveRef.current) {
      isGameActiveRef.current = true;
      setIsGameActive(true);
    }

    if (activeSubMode === 'bot' && activeChallengeMode === 'challenge') {
      setUsedAssistInGame(true);
      setStatusBanner(t(lang, 'assistUsedNote'));
    } else {
      setStatusBanner(null);
    }

    soundManager.play('notify');
  }, [hasGameStarted, activeSubMode, playerColor, activeChallengeMode, lang]);

  // Unified Hint handler (worker + sync fallback so hints work reliably in long games)
  const handleRequestHint = useCallback(async () => {
    if (!isGameActiveRef.current) return;
    if (activeSubMode !== 'bot' && activeSubMode !== 'local') return;
    if (hintLoading) return;

    const fenSnapshot = gameLiveFen;
    const plySnapshot = gameMovesRef.current.length;
    try {
      const liveChess = new Chess(fenSnapshot);
      if (activeSubMode === 'bot' && liveChess.turn() !== playerColor) {
        const msg = t(lang, 'waitBotTurn');
        setStatusBanner(msg);
        window.setTimeout(() => setStatusBanner((curr) => (curr === msg ? null : curr)), 2000);
        return;
      }
      if (liveChess.isGameOver()) return;
    } catch {
      return;
    }

    if (gameViewPly !== plySnapshot) {
      setGameViewPly(plySnapshot);
    }

    setHintLoading(true);
    try {
      let bestMoveUci = '';
      try {
        const res = await stockfishClient.requestHint(fenSnapshot, { depth: 13, movetimeMs: 450 });
        bestMoveUci = res.bestMove;
      } catch {
        // Fallback to synchronous search below
      }

      if (!bestMoveUci) {
        try {
          bestMoveUci = evaluatePosition(fenSnapshot, 2, 150).bestMove;
        } catch {
          // ignore
        }
      }

      if (!bestMoveUci) {
        try {
          const legal = new Chess(fenSnapshot).moves({ verbose: true });
          if (legal.length > 0) {
            bestMoveUci = legal[0].from + legal[0].to + (legal[0].promotion || '');
          }
        } catch {
          // ignore
        }
      }

      if (bestMoveUci && isGameActiveRef.current && gameMovesRef.current.length === plySnapshot) {
        const { from, to } = parseUci(bestMoveUci);
        setPlayHintArrow({ from, to });
        soundManager.play('notify');
        if (activeSubMode === 'bot' && activeChallengeMode === 'challenge') {
          setUsedAssistInGame(true);
          setStatusBanner(t(lang, 'assistUsedNote'));
        }
      }
    } finally {
      setHintLoading(false);
    }
  }, [activeSubMode, hintLoading, gameLiveFen, playerColor, gameViewPly, activeChallengeMode, lang]);

  // Execute queued premove when it becomes player's turn
  useEffect(() => {
    if (!isGameActive || !premove) return;
    if (activeSubMode === 'local') return;
    const chess = new Chess(gameLiveFen);
    if (chess.turn() !== playerColor) return;

    const pm = premove;
    setPremove(null);
    // Try executing premove (auto-promote to queen if pawn promotion)
    const ok = applyGameMove(pm.from, pm.to, 'q', false);
    if (!ok) {
      applyGameMove(pm.from, pm.to, undefined, false);
    }
  }, [isGameActive, premove, activeSubMode, gameLiveFen, playerColor, applyGameMove]);

  // Load a Puzzle
  const puzzleTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (puzzleTimerRef.current !== null) {
        window.clearTimeout(puzzleTimerRef.current);
        puzzleTimerRef.current = null;
      }
    };
  }, []);

  const loadPuzzle = useCallback((idx: number) => {
    if (puzzleTimerRef.current !== null) {
      window.clearTimeout(puzzleTimerRef.current);
      puzzleTimerRef.current = null;
    }
    const puz = PUZZLES[idx];
    setPuzzleIndex(idx);
    setPuzzleFen(puz.fen);
    setPuzzleStep(0);
    setPuzzleStatus('solving');
    setPuzzleLastMove(null);
    setPuzzleHintSquare(null);
    setPuzzleHintArrow(null);
    setPuzzleRatingDelta(null);
    setPuzzleAttemptClean(true);

    const beforeSetup = new Chess(puz.fen);
    const solverColor: PieceColor = beforeSetup.turn() === 'w' ? 'b' : 'w';
    setPuzzlePlayerColor(solverColor);

    // Animate opponent's setup move after short pause
    puzzleTimerRef.current = window.setTimeout(() => {
      puzzleTimerRef.current = null;
      const ch = new Chess(puz.fen);
      const { from, to, promotion } = parseUci(puz.setupMove);
      try {
        const res = ch.move({ from, to, promotion });
        if (res) {
          setPuzzleFen(ch.fen());
          setPuzzleLastMove({
            key: `puz-setup-${idx}-${from}-${to}`,
            from,
            to,
            piece: res.piece,
            color: res.color,
            captured: res.captured,
            promotion: res.promotion,
            flags: res.flags,
          });
          playSoundForMove(res, ch.inCheck());
        }
      } catch {
        // ignore
      }
    }, 320);
  }, []);

  const findNextUnsolvedPuzzleIndex = useCallback((startIdx: number, solvedIds: string[]) => {
    if (PUZZLES.length === 0) return 0;
    const solvedSet = new Set(solvedIds);
    for (let offset = 0; offset < PUZZLES.length; offset++) {
      const idx = (startIdx + offset) % PUZZLES.length;
      if (!solvedSet.has(PUZZLES[idx].id)) return idx;
    }
    return startIdx % PUZZLES.length;
  }, []);

  // Load first unsolved puzzle when entering puzzles for first time
  const puzzleLoadedOnce = useRef(false);
  useEffect(() => {
    if (mode === 'puzzles' && !puzzleLoadedOnce.current) {
      puzzleLoadedOnce.current = true;
      loadPuzzle(findNextUnsolvedPuzzleIndex(0, profile.solvedPuzzles));
    }
  }, [mode, loadPuzzle, findNextUnsolvedPuzzleIndex, profile.solvedPuzzles]);

  // Handle move in Puzzle mode
  const handlePuzzleMove = (from: string, to: string, promotion?: PieceType): boolean => {
    if (puzzleStatus === 'solved' || puzzleStatus === 'revealed') return false;

    const puzzle = PUZZLES[puzzleIndex];
    const expectedUci = puzzle.solution[puzzleStep];
    if (!expectedUci) return false;

    const chess = new Chess(puzzleFen);
    let moveRes;
    try {
      moveRes = chess.move({ from, to, promotion });
    } catch {
      return false;
    }
    if (!moveRes) return false;

    const playedUci = from + to + (moveRes.promotion || '');
    const isCorrect = playedUci === expectedUci || chess.isCheckmate();

    if (!isCorrect) {
      soundManager.play('puzzleFail');
      setPuzzleStatus('wrong');
      setPuzzleAttemptClean(false);
      setPuzzleHintSquare(null);
      setPuzzleHintArrow(null);
      return false;
    }

    // Correct move!
    setPuzzleFen(chess.fen());
    setPuzzleLastMove({
      key: `puz-step-${puzzleIndex}-${puzzleStep}-${from}-${to}`,
      from,
      to,
      piece: moveRes.piece,
      color: moveRes.color,
      captured: moveRes.captured,
      promotion: moveRes.promotion,
      flags: moveRes.flags,
    });
    setPuzzleHintSquare(null);
    setPuzzleHintArrow(null);
    playSoundForMove(moveRes, chess.inCheck());

    const nextStep = puzzleStep + 1;
    if (nextStep >= puzzle.solution.length || chess.isCheckmate()) {
      setPuzzleStatus('solved');
      soundManager.play('puzzleSuccess');
      const delta = puzzleAttemptClean ? Math.max(6, Math.round(16 + (puzzle.rating - profile.ratings.puzzle) / 40)) : 2;
      setPuzzleRatingDelta(delta);
      setProfile((prev) => ({
        ...prev,
        ratings: { ...prev.ratings, puzzle: prev.ratings.puzzle + delta },
        puzzleStreak: puzzleAttemptClean ? prev.puzzleStreak + 1 : prev.puzzleStreak,
        solvedPuzzles: prev.solvedPuzzles.includes(puzzle.id)
          ? prev.solvedPuzzles
          : [...prev.solvedPuzzles, puzzle.id],
      }));
      return true;
    }

    setPuzzleStep(nextStep);
    setPuzzleStatus('correct_step');

    // Play opponent's forced reply
    const replyUci = puzzle.solution[nextStep];
    if (puzzleTimerRef.current !== null) {
      window.clearTimeout(puzzleTimerRef.current);
      puzzleTimerRef.current = null;
    }
    puzzleTimerRef.current = window.setTimeout(() => {
      puzzleTimerRef.current = null;
      const ch2 = new Chess(chess.fen());
      const parsed = parseUci(replyUci);
      try {
        const res2 = ch2.move({ from: parsed.from, to: parsed.to, promotion: parsed.promotion });
        if (res2) {
          setPuzzleFen(ch2.fen());
          setPuzzleLastMove({
            key: `puz-reply-${puzzleIndex}-${nextStep}-${parsed.from}-${parsed.to}`,
            from: parsed.from,
            to: parsed.to,
            piece: res2.piece,
            color: res2.color,
            captured: res2.captured,
            promotion: res2.promotion,
            flags: res2.flags,
          });
          setPuzzleStep(nextStep + 1);
          playSoundForMove(res2, ch2.inCheck());
        }
      } catch {
        // ignore
      }
    }, 340);

    return true;
  };

  // Check Native Stockfish 19 capability when entering Analysis mode
  useEffect(() => {
    if (mode !== 'analysis') return;
    let alive = true;
    void stockfishClient.checkNativeEngine().then((caps) => {
      if (alive) setNativeEngineAvailable(caps.nativeAvailable);
    });
    return () => {
      alive = false;
    };
  }, [mode, onlineConnState]);

  // Analysis Live Stockfish Engine subscription
  useEffect(() => {
    if (mode !== 'analysis' || !engineEnabled || reviewProgress) {
      return;
    }
    const cancel = stockfishClient.analyzePosition(
      analysisCurrentFen,
      (res) => {
        setEngineResult(res);
        if (res.source === 'native') {
          setNativeEngineAvailable(true);
        }
      },
      {
        depth: analysisDepth,
        multiPv: analysisMultiPv,
        movetimeMs: analysisDepth >= 20 ? 3400 : 2500,
        engineMode: analysisEngineMode,
      },
    );
    return () => cancel();
  }, [
    mode,
    engineEnabled,
    analysisCurrentFen,
    Boolean(reviewProgress),
    analysisDepth,
    analysisMultiPv,
    analysisEngineMode,
  ]);

  // Trigger Game Review with Stockfish
  const runGameReview = useCallback(
    async (startFen: string, movesToReview: MoveRecord[], gameId?: string | null) => {
      if (movesToReview.length === 0) return;
      setReviewProgress({ done: 0, total: movesToReview.length });
      try {
        const res = await stockfishClient.reviewGame(
          startFen,
          movesToReview,
          (done, total) => {
            setReviewProgress({ done, total });
          },
          { depth: reviewDepth, engineMode: analysisEngineMode },
        );
        const annotatedMoves = movesToReview.map((m, idx) => ({
          ...m,
          classification: res.classifications[idx],
          evalCp: res.evals[idx]?.cp,
          evalMate: res.evals[idx]?.mate,
          wdl: res.moveMeta?.[idx]?.wdl ?? res.evals[idx]?.wdl,
          bestMoveUci: res.moveMeta?.[idx]?.bestMoveUci,
          bestMoveSan: res.moveMeta?.[idx]?.bestMoveSan,
          bestPvSan: res.moveMeta?.[idx]?.bestPvSan,
          cpLoss: res.moveMeta?.[idx]?.cpLoss,
        }));
        setAnalysisMoves(annotatedMoves);
        setReviewSummary(res.summary);
        setReviewProgress(null);

        if (gameId) {
          const target = savedGames.find((g) => g.id === gameId);
          if (target) {
            const updatedList = updateSavedGame({
              ...target,
              moves: annotatedMoves,
              review: res.summary,
            });
            setSavedGames(updatedList);
          }
        }
      } catch {
        setReviewProgress(null);
      }
    },
    [savedGames, reviewDepth, analysisEngineMode],
  );

  const openGameInAnalysis = useCallback(
    (startFen: string, moves: MoveRecord[], gameId: string | null, existingReview?: GameReviewSummary) => {
      setGameOverModal(null);
      setAnalysisStartFen(startFen);
      setAnalysisMoves(moves);
      setAnalysisViewPly(moves.length);
      setReviewSummary(existingReview ?? null);
      setReviewingGameId(gameId);
      setMobileDrawerOpen(false);
      setMode('analysis');
      if (!existingReview && moves.length > 0) {
        runGameReview(startFen, moves, gameId);
      }
    },
    [runGameReview],
  );

  // Handle Analysis Board Move (branches from specified ply or current analysisViewPly)
  const applyAnalysisMoveAtPly = (
    plyBefore: number,
    from: string,
    to: string,
    promotion?: PieceType,
  ): boolean => {
    const baseFen = plyBefore <= 0 ? analysisStartFen : analysisMoves[plyBefore - 1]?.fen ?? analysisStartFen;
    const chess = new Chess(baseFen);
    let res;
    try {
      res = chess.move({ from, to, promotion });
    } catch {
      return false;
    }
    if (!res) return false;

    const prefix = analysisMoves.slice(0, plyBefore);
    const nextPly = prefix.length + 1;
    const record = buildMoveRecord(res, nextPly, chess.fen());
    setAnalysisMoves([...prefix, record]);
    setAnalysisViewPly(nextPly);
    setReviewSummary(null);
    playSoundForMove(res, chess.inCheck());
    return true;
  };

  const handleAnalysisMove = (from: string, to: string, promotion?: PieceType): boolean => {
    return applyAnalysisMoveAtPly(analysisViewPly, from, to, promotion);
  };

  // Handle Play Board Move
  const handlePlayBoardMove = (from: string, to: string, promotion?: PieceType): boolean => {
    if (!isGameActive) return false;
    // Snap back to live position if inspecting history
    if (gameViewPly !== gameMoves.length) {
      setGameViewPly(gameMoves.length);
      return false;
    }
    return applyGameMove(from, to, promotion, false);
  };

  // Global keyboard arrow navigation + Ctrl+Z Undo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && mode === 'play' && hasGameStarted) {
        e.preventDefault();
        handleTakeback();
        return;
      }

      if (mode === 'play' && hasGameStarted) {
        if (e.key === 'ArrowLeft') setGameViewPly((p) => Math.max(0, p - 1));
        else if (e.key === 'ArrowRight') setGameViewPly((p) => Math.min(gameMoves.length, p + 1));
        else if (e.key === 'ArrowUp') setGameViewPly(0);
        else if (e.key === 'ArrowDown') setGameViewPly(gameMoves.length);
      } else if (mode === 'analysis') {
        if (e.key === 'ArrowLeft') setAnalysisViewPly((p) => Math.max(0, p - 1));
        else if (e.key === 'ArrowRight') setAnalysisViewPly((p) => Math.min(analysisMoves.length, p + 1));
        else if (e.key === 'ArrowUp') setAnalysisViewPly(0);
        else if (e.key === 'ArrowDown') setAnalysisViewPly(analysisMoves.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, hasGameStarted, gameMoves.length, analysisMoves.length, handleTakeback]);

  const onlinePlayerColor: PieceColor =
    onlineMatch && onlineUser
      ? onlineMatch.white.id === onlineUser.id
        ? 'w'
        : 'b'
      : 'w';

  // Compute orientation, board interactivity, players & captured material
  const boardFlippedOrientation: PieceColor =
    mode === 'puzzles'
      ? puzzlePlayerColor
      : mode === 'online'
        ? onlineOrientation
        : mode === 'analysis' || mode === 'history'
          ? analysisOrientation
          : boardOrientation;

  const canMoveColor: PieceColor | 'both' | 'none' = (() => {
    if (mode === 'puzzles') {
      return puzzleStatus === 'solving' || puzzleStatus === 'correct_step' || puzzleStatus === 'wrong'
        ? puzzlePlayerColor
        : 'none';
    }
    if (mode === 'online') {
      if (!onlineMatch || onlineMatch.status !== 'active') return 'none';
      return onlinePlayerColor;
    }
    if (mode === 'analysis') return 'both';
    if (mode === 'history' || mode === 'bots') return 'none';
    if (!isGameActive) return 'none';
    return activeSubMode === 'local' ? 'both' : playerColor;
  })();

  const capturedInfo = useMemo(() => computeCapturedAndMaterial(activeDisplayFen), [activeDisplayFen]);
  const liveTurn = useMemo(() => {
    try {
      return new Chess(gameLiveFen).turn();
    } catch {
      return 'w' as PieceColor;
    }
  }, [gameLiveFen]);

  // Eval bar data
  const evalBarData = useMemo(() => {
    if (mode === 'analysis') {
      const mv = analysisViewPly > 0 ? analysisMoves[analysisViewPly - 1] : null;
      if (reviewSummary && mv?.evalCp !== undefined) {
        return { cp: mv.evalCp, mate: mv.evalMate };
      }
      if (engineResult) return { cp: engineResult.cp, mate: engineResult.mate };
    }
    return { cp: 0, mate: undefined };
  }, [mode, analysisViewPly, analysisMoves, reviewSummary, engineResult]);

  // Player bars metadata
  const tcForDisplay = TIME_CONTROLS.find((x) => x.id === activeTimeControlId);
  const topColor: PieceColor = boardFlippedOrientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = boardFlippedOrientation;

  const getPlayerMeta = (color: PieceColor) => {
    const myAvatar = onlineUser?.avatar ?? profile.avatar ?? DEFAULT_USER_AVATAR;
    const myFlag = onlineUser?.flag ?? profile.flag;
    if (mode === 'puzzles') {
      return {
        name: color === puzzlePlayerColor ? profile.username : t(lang, 'opponent'),
        rating: color === puzzlePlayerColor ? profile.ratings.puzzle : PUZZLES[puzzleIndex].rating,
        flag: color === puzzlePlayerColor ? myFlag : undefined,
        avatar: color === puzzlePlayerColor ? myAvatar : undefined,
        isBot: false,
        clockMs: null,
        activeTurn: false,
      };
    }
    if (mode === 'online') {
      if (!onlineMatch) {
        return {
          name: color === 'w' ? onlineUser?.username ?? profile.username : t(lang, 'opponent'),
          rating: color === 'w' ? onlineUser?.ratings.rapid : undefined,
          flag: color === 'w' ? myFlag : undefined,
          avatar: color === 'w' ? myAvatar : undefined,
          isBot: false,
          clockMs: null,
          activeTurn: false,
        };
      }
      const u = color === 'w' ? onlineMatch.white : onlineMatch.black;
      const cat = onlineMatch.category === 'unlimited' ? 'rapid' : onlineMatch.category;
      return {
        name: u.username,
        rating: u.ratings[cat],
        flag: u.flag,
        avatar: u.avatar,
        isBot: false,
        clockMs: color === 'w' ? onlineWhiteClockMs : onlineBlackClockMs,
        activeTurn: onlineMatch.status === 'active' && onlineMoves.length > 0 && onlineMatch.turn === color,
      };
    }
    if (mode === 'analysis' || mode === 'history' || mode === 'profile') {
      return {
        name: color === 'w' ? t(lang, 'white') : t(lang, 'black'),
        rating: undefined,
        isBot: false,
        clockMs: null,
        activeTurn: false,
      };
    }
    if (!hasGameStarted) {
      const previewBot = BOTS.find((b) => b.id === selectedBotId) ?? BOTS[2];
      const isHuman = color === 'w';
      return {
        name: isHuman ? profile.username : subMode === 'bot' ? previewBot.name : t(lang, 'opponent'),
        rating: isHuman ? profile.ratings.rapid : subMode === 'bot' ? previewBot.rating : profile.ratings.rapid,
        flag: isHuman ? myFlag : subMode === 'bot' ? previewBot.flag : undefined,
        avatar: isHuman ? myAvatar : undefined,
        isBot: !isHuman && subMode === 'bot',
        bot: !isHuman && subMode === 'bot' ? previewBot : undefined,
        clockMs: tcForDisplay && tcForDisplay.initialMs > 0 ? tcForDisplay.initialMs : null,
        activeTurn: false,
      };
    }

    const isHuman = activeSubMode === 'local' || color === playerColor;
    const cat = tcForDisplay?.category === 'unlimited' ? 'rapid' : tcForDisplay?.category ?? 'rapid';
    const userElo = profile.ratings[cat];

    return {
      name:
        activeSubMode === 'local'
          ? color === 'w'
            ? t(lang, 'white')
            : t(lang, 'black')
          : isHuman
            ? profile.username
            : activeSubMode === 'bot' && activeBot
              ? activeBot.name
              : simOpponent?.name ?? t(lang, 'opponent'),
      rating:
        activeSubMode === 'local'
          ? undefined
          : isHuman
            ? userElo
            : activeSubMode === 'bot' && activeBot
              ? activeBot.rating
              : simOpponent?.rating,
      flag:
        activeSubMode === 'local'
          ? undefined
          : isHuman
            ? myFlag
            : activeSubMode === 'bot' && activeBot
              ? activeBot.flag
              : simOpponent?.flag,
      avatar: isHuman && activeSubMode !== 'local' ? myAvatar : undefined,
      isBot: !isHuman && activeSubMode === 'bot',
      bot: !isHuman && activeSubMode === 'bot' ? activeBot ?? undefined : undefined,
      clockMs: color === 'w' ? whiteClockMs : blackClockMs,
      activeTurn: isGameActive && gameMoves.length > 0 && liveTurn === color,
    };
  };

  const topMeta = getPlayerMeta(topColor);
  const bottomMeta = getPlayerMeta(bottomColor);

  // Active review classification badge on board
  const activeClassificationBadge = useMemo(() => {
    if (mode !== 'analysis' || analysisViewPly <= 0) return null;
    const mv = analysisMoves[analysisViewPly - 1];
    if (!mv?.classification) return null;
    return { square: mv.to, type: mv.classification };
  }, [mode, analysisViewPly, analysisMoves]);

  // Active hint arrow
  const activeHintArrow =
    mode === 'puzzles'
      ? puzzleHintArrow
      : mode === 'play'
        ? playHintArrow
        : null;

  // Chessigma-style numbered green MultiPV engine arrows in Analysis mode
  const analysisEngineArrows = useMemo(() => {
    if (mode !== 'analysis' || !engineEnabled || !engineResult?.lines?.length) return undefined;
    return engineResult.lines
      .slice(0, analysisMultiPv)
      .filter((l) => Boolean(l.pv?.[0]))
      .map((l) => {
        const { from, to } = parseUci(l.pv[0]);
        return { from, to, rank: l.multipv };
      });
  }, [mode, engineEnabled, engineResult, analysisMultiPv]);

  const canTakebackMode = activeSubMode === 'bot' || activeSubMode === 'local';
  const hasPlayerMoved =
    activeSubMode === 'local'
      ? gameMoves.length > 0
      : gameMoves.some((m) => m.color === playerColor);
  const takebackDisabled = !hasPlayerMoved;
  const isActiveCheckmate = useMemo(() => {
    try {
      return new Chess(activeDisplayFen).isCheckmate();
    } catch {
      return false;
    }
  }, [activeDisplayFen]);

  const handleRightPanelResizerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startW = settings.rightPanelCollapsed ? 340 : settings.rightPanelWidth;
    setIsRightPanelResizing(true);

    const onMove = (ev: PointerEvent) => {
      const next = Math.max(300, Math.min(540, startW - (ev.clientX - startX)));
      setSettings((s) => ({ ...s, rightPanelWidth: next, rightPanelCollapsed: false }));
    };

    const onUp = () => {
      setIsRightPanelResizing(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const mobileBoardFocused =
    (mode === 'play' && hasGameStarted) ||
    (mode === 'online' && Boolean(onlineMatch)) ||
    mode === 'puzzles' ||
    mode === 'analysis';

  return (
    <div
      className={`app-shell ${
        mobileBoardFocused ? 'mobile-board-focused' : 'mobile-panel-focused'
      } ${mobileDrawerOpen && mobileBoardFocused ? 'mobile-drawer-open' : ''} ${
        isLiquidGlassActive ? 'liquid-glass' : ''
      }`}
    >
      <Sidebar
        mode={mode}
        lang={lang}
        width={settings.sidebarWidth}
        collapsed={settings.sidebarCollapsed}
        onlineBadgeCount={incomingChallenges.length + incomingFriendReqs.length}
        onlineCount={onlinePlayers.length}
        onlineUser={onlineUser}
        fallbackAvatar={profile.avatar || DEFAULT_USER_AVATAR}
        fallbackName={profile.username}
        onSelectMode={(m) => {
          setMode(m);
          setMobileDrawerOpen(false);
          setMobileHomeOpen(false);
        }}
        onOpenMobileHome={() => setMobileHomeOpen(true)}
        onOpenAuth={() => {
          setAuthInitialTab('login');
          setAuthModalOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenInstallApp={async () => {
          if (installPromptEvent) {
            try {
              await installPromptEvent.prompt();
              setInstallPromptEvent(null);
              return;
            } catch {
              // fallback to modal
            }
          }
          setInstallModalOpen(true);
        }}
        onToggleLanguage={() =>
          setSettings((s) => ({ ...s, language: s.language === 'vi' ? 'en' : 'vi' }))
        }
        onCycleTheme={() => {
          const ids = Object.keys(APP_THEMES) as AppThemeId[];
          const idx = ids.indexOf(settings.appTheme);
          const next = ids[(idx + 1) % ids.length];
          setSettings((s) => ({
            ...s,
            appTheme: next,
            liquidGlass: APP_THEMES[next].isGlass ? true : s.liquidGlass,
          }));
        }}
        onResizeWidth={(w) =>
          setSettings((s) => ({
            ...s,
            sidebarWidth: w < 112 ? s.sidebarWidth : w,
            sidebarCollapsed: w < 112,
          }))
        }
        onToggleCollapse={() =>
          setSettings((s) => ({ ...s, sidebarCollapsed: !s.sidebarCollapsed }))
        }
      />

      <main className="app-main">
        {/* Checkmate Mobile Subpage Top Header when browsing Online/Bots/Profile/Admin/Archive */}
        {!mobileBoardFocused && (
          <div className="mobile-only mobile-cm-subpage-header">
            <button
              type="button"
              onClick={() => setMobileHomeOpen(true)}
              aria-label={t(lang, 'mobileHomeBtn')}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={21} />
            </button>
            <span style={{ fontSize: 17, fontWeight: 800, color: '#ffffff', flex: 1 }}>
              {t(
                lang,
                mode === 'online'
                  ? 'navOnline'
                  : mode === 'profile'
                    ? 'navProfile'
                    : mode === 'bots'
                      ? 'navBots'
                      : mode === 'admin'
                        ? 'navAdmin'
                        : mode === 'history'
                          ? 'navHistory'
                          : 'navPlay',
              )}
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t(lang, 'navSettings')}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'transparent',
                border: 'none',
                color: '#a8d2f8',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <SettingsIcon size={18} />
            </button>
          </div>
        )}

        {/* Center Board Stage */}
        <section className="board-stage">
          {settings.showEvalBar && (mode === 'analysis' || mode === 'history') && (
            <EvalBar
              cp={evalBarData.cp}
              mate={evalBarData.mate}
              flipped={boardFlippedOrientation === 'b'}
            />
          )}

          <div className="board-column">
            {serverAnnouncement && serverAnnouncement !== dismissedAnnouncement && (
              <div
                style={{
                  width: '100%',
                  background: 'linear-gradient(90deg, rgba(246,196,54,0.2), rgba(217,155,16,0.12))',
                  border: '1px solid rgba(246, 196, 54, 0.55)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  fontSize: 12,
                  color: 'var(--text-primary)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <Megaphone size={14} color="#f6c436" style={{ flexShrink: 0 }} />
                  <span style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <strong style={{ color: '#f6c436' }}>{t(lang, 'serverNoticePrefix')}:</strong>{' '}
                    {serverAnnouncement}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setDismissedAnnouncement(serverAnnouncement)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: 2,
                    flexShrink: 0,
                  }}
                >
                  <X size={13} />
                </button>
              </div>
            )}
            {mobileBoardFocused && (
              <>
                {/* Checkmate In-Game Mobile Header */}
                <div className="mobile-only mobile-cm-game-header">
                  <button
                    type="button"
                    onClick={() => setMobileHomeOpen(true)}
                    aria-label={t(lang, 'mobileHomeBtn')}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: 'transparent',
                      border: 'none',
                      color: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ArrowLeft size={21} />
                  </button>
                  <span className="mobile-cm-game-title">
                    {mode === 'puzzles' ? t(lang, 'navPuzzles') : 'DONAN CHESS!'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(true)}
                    aria-label={t(lang, 'panel')}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: 'transparent',
                      border: 'none',
                      color: '#a8d2f8',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <PanelBottomOpen size={19} />
                  </button>
                </div>

                {/* Checkmate Move Pill + Circular Restart Row */}
                {(() => {
                  const activeMovesList =
                    mode === 'online'
                      ? onlineMoves
                      : mode === 'analysis'
                        ? analysisMoves
                        : gameMoves;
                  const activePlyVal =
                    mode === 'online'
                      ? onlineViewPly
                      : mode === 'analysis'
                        ? analysisViewPly
                        : gameViewPly;
                  const setPlyFn = (p: number) => {
                    if (mode === 'online') setOnlineViewPly(p);
                    else if (mode === 'analysis') setAnalysisViewPly(p);
                    else if (mode === 'play') setGameViewPly(p);
                  };

                  return (
                    <div className="mobile-only mobile-cm-move-row">
                      <div className="mobile-cm-move-pill">
                        <button
                          type="button"
                          className="mobile-cm-pill-btn"
                          onClick={() =>
                            setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))
                          }
                          aria-label={t(lang, 'soundEffects')}
                        >
                          {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                        </button>

                        <div
                          style={{
                            flex: 1,
                            minWidth: 0,
                            overflowX: 'auto',
                            whiteSpace: 'nowrap',
                            fontSize: 12.5,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            scrollbarWidth: 'none',
                          }}
                        >
                          {mode === 'puzzles' ? (
                            <span style={{ color: '#ffd166' }}>
                              {puzzleStatus === 'solved'
                                ? t(lang, 'puzzleSolved')
                                : puzzleStatus === 'wrong'
                                  ? t(lang, 'puzzleWrong')
                                  : t(lang, 'findBestMove', {
                                      color: puzzlePlayerColor === 'w' ? t(lang, 'white') : t(lang, 'black'),
                                    })}
                            </span>
                          ) : statusBanner && mode === 'play' ? (
                            <span style={{ color: '#ffd166' }}>{statusBanner}</span>
                          ) : activeMovesList.length === 0 ? (
                            <span>{t(lang, 'waitingFirstMove')}</span>
                          ) : (
                            activeMovesList.map((mv, idx) => (
                              <button
                                key={mv.ply}
                                type="button"
                                className="mobile-cm-move-chip"
                                onClick={() => setPlyFn(mv.ply)}
                                style={{
                                  border: 'none',
                                  borderRadius: 6,
                                  padding: '2px 5px',
                                  fontSize: 12,
                                  fontWeight: activePlyVal === mv.ply ? 800 : 600,
                                  background:
                                    activePlyVal === mv.ply ? 'rgba(168,210,248,0.24)' : 'transparent',
                                  color: activePlyVal === mv.ply ? '#ffffff' : '#cbd5e1',
                                  cursor: 'pointer',
                                }}
                              >
                                {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                                {mv.san}
                              </button>
                            ))
                          )}
                        </div>

                        <button
                          type="button"
                          className="mobile-cm-pill-btn"
                          disabled={activePlyVal <= 0}
                          onClick={() => setPlyFn(Math.max(0, activePlyVal - 1))}
                          aria-label="Previous move"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          className="mobile-cm-pill-btn"
                          disabled={activePlyVal >= activeMovesList.length}
                          onClick={() => setPlyFn(Math.min(activeMovesList.length, activePlyVal + 1))}
                          aria-label="Next move"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="mobile-cm-restart-btn"
                        aria-label={t(lang, 'newGame')}
                        onClick={() => {
                          if (mode === 'puzzles') {
                            loadPuzzle(puzzleIndex);
                          } else if (mode === 'analysis') {
                            setAnalysisOrientation((o) => (o === 'w' ? 'b' : 'w'));
                          } else if (mode === 'online') {
                            setOnlineOrientation((o) => (o === 'w' ? 'b' : 'w'));
                          } else {
                            launchGame(activeSubMode, activeBot?.id, activeChallengeMode);
                          }
                        }}
                      >
                        <RotateCcw size={18} />
                      </button>
                    </div>
                  );
                })()}
              </>
            )}

            <PlayerBar
              name={topMeta.name}
              rating={topMeta.rating}
              flag={topMeta.flag}
              avatar={topMeta.avatar}
              isBot={topMeta.isBot}
              bot={topMeta.bot}
              color={topColor}
              pieceStyle={settings.pieceStyle}
              capturedPieces={topColor === 'w' ? capturedInfo.capturedByWhite : capturedInfo.capturedByBlack}
              materialAdvantage={topColor === 'w' ? capturedInfo.whiteAdvantage : capturedInfo.blackAdvantage}
              clockMs={topMeta.clockMs}
              isActiveTurn={topMeta.activeTurn}
              isThinking={topMeta.isBot && botThinking}
              quote={topMeta.isBot ? botQuote : null}
              onDismissQuote={() => setBotQuote(null)}
            />

            <div className="board-stage-slot" style={{ position: 'relative' }}>
              <ChessBoard
                fen={activeDisplayFen}
                orientation={boardFlippedOrientation}
                theme={theme}
                pieceStyle={settings.pieceStyle}
                coordMode={settings.coordMode}
                animationStyle={settings.animationStyle}
                interactive={canMoveColor !== 'none'}
                canMoveColor={canMoveColor}
                showLegalMoves={settings.showLegalMoves}
                allowPremoves={
                  (mode === 'play' && settings.allowPremoves && activeSubMode !== 'local') ||
                  (mode === 'online' && settings.allowPremoves)
                }
                autoQueen={settings.autoQueen}
                lastMove={activeLastMove}
                lastMoveMeta={activeLastMoveMeta}
                isCheckmate={isActiveCheckmate}
                premove={mode === 'play' ? premove : mode === 'online' ? onlinePremove : null}
                hintArrow={activeHintArrow}
                engineArrows={mode === 'analysis' ? analysisEngineArrows : undefined}
                hintSquare={mode === 'puzzles' ? puzzleHintSquare : null}
                classificationBadge={activeClassificationBadge}
                onMove={(from, to, promo) => {
                  if (mode === 'puzzles') return handlePuzzleMove(from, to, promo);
                  if (mode === 'analysis') return handleAnalysisMove(from, to, promo);
                  if (mode === 'online') {
                    if (!onlineMatch || onlineMatch.status !== 'active') return false;
                    if (onlineViewPly !== onlineMoves.length) {
                      setOnlineViewPly(onlineMoves.length);
                      return false;
                    }
                    const ch = new Chess(onlineMatch.fen);
                    try {
                      const res = ch.move({ from, to, promotion: promo });
                      if (!res) return false;
                      const nextPly = onlineMoves.length + 1;
                      const optMove: MoveRecord = {
                        ply: nextPly,
                        san: res.san,
                        from: res.from,
                        to: res.to,
                        fen: ch.fen(),
                        color: res.color,
                        piece: res.piece,
                        captured: res.captured,
                        promotion: res.promotion as PieceType | undefined,
                        flags: res.flags,
                      };
                      optimisticOnlineMoveRef.current = {
                        roomId: onlineMatch.roomId,
                        ply: nextPly,
                        from: res.from,
                        to: res.to,
                      };
                      setOnlineMatch((prev) =>
                        prev
                          ? {
                              ...prev,
                              fen: ch.fen(),
                              turn: ch.turn(),
                            }
                          : null,
                      );
                      setOnlineMoves((prev) => {
                        const next = [...prev, optMove];
                        setOnlineViewPly(next.length);
                        return next;
                      });
                      playSoundForMove(optMove, ch.inCheck());
                      onlineClient.sendMove(onlineMatch.roomId, from, to, promo);
                      return true;
                    } catch {
                      return false;
                    }
                  }
                  return handlePlayBoardMove(from, to, promo);
                }}
                onSetPremove={(from, to) => {
                  soundManager.play('premove');
                  if (mode === 'online') setOnlinePremove({ from, to });
                  else setPremove({ from, to });
                }}
                onClearPremove={() => {
                  if (mode === 'online') setOnlinePremove(null);
                  else setPremove(null);
                }}
              />

              {mode === 'online' && onlineMatch && onlineGameOverModal && (
                <GameOverModal
                  lang={lang}
                  result={onlineGameOverModal.result}
                  reason={onlineGameOverModal.reason}
                  whiteName={onlineMatch.white.username}
                  whiteRating={onlineMatch.white.ratings[onlineMatch.category === 'unlimited' ? 'rapid' : onlineMatch.category]}
                  blackName={onlineMatch.black.username}
                  blackRating={onlineMatch.black.ratings[onlineMatch.category === 'unlimited' ? 'rapid' : onlineMatch.category]}
                  playerColor={onlinePlayerColor}
                  ratingDelta={onlineGameOverModal.ratingDelta}
                  moveCount={onlineMoves.length}
                  onGameReview={() => {
                    setOnlineGameOverModal(null);
                    openGameInAnalysis(START_FEN, onlineMoves, null);
                  }}
                  onRematch={() => {
                    setOnlineRematchSent(true);
                    onlineClient.requestRematch(onlineMatch.roomId);
                    setOnlineGameOverModal(null);
                  }}
                  onNewGame={() => {
                    setOnlineGameOverModal(null);
                    setOnlineMatch(null);
                  }}
                  onClose={() => setOnlineGameOverModal(null)}
                />
              )}

              {mode === 'play' && gameOverModal && (
                <GameOverModal
                  lang={lang}
                  result={gameOverModal.result}
                  reason={gameOverModal.reason}
                  whiteName={playerColor === 'w' ? profile.username : topMeta.name}
                  whiteRating={playerColor === 'w' ? bottomMeta.rating : topMeta.rating}
                  blackName={playerColor === 'b' ? profile.username : topMeta.name}
                  blackRating={playerColor === 'b' ? bottomMeta.rating : topMeta.rating}
                  playerColor={playerColor}
                  bot={activeBot}
                  ratingDelta={gameOverModal.ratingDelta}
                  moveCount={gameMoves.length}
                  canTakeback={canTakebackMode && !takebackDisabled}
                  onTakeback={handleTakeback}
                  onGameReview={() => {
                    openGameInAnalysis(gameStartFen, gameMoves, gameOverModal.gameId);
                  }}
                  onRematch={() => launchGame(activeSubMode, activeBot?.id, activeChallengeMode)}
                  onNewGame={() => {
                    setGameOverModal(null);
                    setHasGameStarted(false);
                  }}
                  onClose={() => setGameOverModal(null)}
                />
              )}
            </div>

            <PlayerBar
              className="mobile-cm-player-card"
              name={bottomMeta.name}
              rating={bottomMeta.rating}
              flag={bottomMeta.flag}
              avatar={bottomMeta.avatar}
              isBot={bottomMeta.isBot}
              bot={bottomMeta.bot}
              color={bottomColor}
              pieceStyle={settings.pieceStyle}
              capturedPieces={bottomColor === 'w' ? capturedInfo.capturedByWhite : capturedInfo.capturedByBlack}
              materialAdvantage={bottomColor === 'w' ? capturedInfo.whiteAdvantage : capturedInfo.blackAdvantage}
              clockMs={bottomMeta.clockMs}
              isActiveTurn={bottomMeta.activeTurn}
              isThinking={bottomMeta.isBot && botThinking}
              quote={bottomMeta.isBot ? botQuote : null}
              onDismissQuote={() => setBotQuote(null)}
              rightActions={
                mobileBoardFocused ? (
                  <div className="mobile-only mobile-cm-inline-actions">
                    {mode === 'play' && (
                      <>
                        {canTakebackMode && (
                          <button
                            type="button"
                            className="mobile-cm-mini-btn"
                            disabled={takebackDisabled || gameMoves.length === 0}
                            onClick={handleTakeback}
                            title={t(lang, 'takeback')}
                          >
                            <Undo2 size={14} />
                          </button>
                        )}
                        {isGameActive && canTakebackMode && (
                          <button
                            type="button"
                            className="mobile-cm-mini-btn"
                            disabled={hintLoading}
                            onClick={handleRequestHint}
                            title={t(lang, 'hint')}
                          >
                            {hintLoading ? (
                              <Loader2 size={14} className="animate-spin" color="#ffd166" />
                            ) : (
                              <Lightbulb size={14} color="#ffd166" />
                            )}
                          </button>
                        )}
                        {isGameActive && (
                          <button
                            type="button"
                            className="mobile-cm-mini-btn"
                            style={{
                              background: confirmResign ? '#b83232' : undefined,
                              color: confirmResign ? '#ffffff' : undefined,
                            }}
                            onClick={() => {
                              if (!confirmResign) {
                                setConfirmResign(true);
                                return;
                              }
                              const winner: GameResultStatus =
                                activeSubMode === 'local'
                                  ? liveTurn === 'w'
                                    ? '0-1'
                                    : '1-0'
                                  : playerColor === 'w'
                                    ? '0-1'
                                    : '1-0';
                              finishGame(winner, 'resignation', gameMoves);
                            }}
                            title={t(lang, 'resign')}
                          >
                            <Flag size={14} />
                          </button>
                        )}
                      </>
                    )}

                    {mode === 'online' && onlineMatch && (
                      <>
                        {onlineMatch.status === 'active' && (
                          <>
                            <button
                              type="button"
                              className="mobile-cm-mini-btn"
                              onClick={() => onlineClient.offerDraw(onlineMatch.roomId)}
                              title={t(lang, 'offerDraw')}
                            >
                              <Handshake size={14} />
                            </button>
                            <button
                              type="button"
                              className="mobile-cm-mini-btn"
                              style={{
                                background: onlineConfirmResign ? '#b83232' : undefined,
                                color: onlineConfirmResign ? '#ffffff' : undefined,
                              }}
                              onClick={() => {
                                if (!onlineConfirmResign) {
                                  setOnlineConfirmResign(true);
                                  return;
                                }
                                onlineClient.resign(onlineMatch.roomId);
                                setOnlineConfirmResign(false);
                              }}
                              title={t(lang, 'resign')}
                            >
                              <Flag size={14} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          onClick={() => setMobileDrawerOpen(true)}
                          title={t(lang, 'chatShort')}
                        >
                          <MessageSquare size={14} />
                        </button>
                      </>
                    )}

                    {mode === 'puzzles' && (
                      <>
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          disabled={puzzleStatus === 'solved' || puzzleStatus === 'revealed'}
                          onClick={() => {
                            const nextUci = PUZZLES[puzzleIndex].solution[puzzleStep];
                            if (!nextUci) return;
                            const { from, to } = parseUci(nextUci);
                            if (!puzzleHintSquare) setPuzzleHintSquare(from);
                            else setPuzzleHintArrow({ from, to });
                            setPuzzleAttemptClean(false);
                          }}
                          title={t(lang, 'hint')}
                        >
                          <Lightbulb size={14} color="#ffd166" />
                        </button>
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          disabled={puzzleStatus === 'solved' || puzzleStatus === 'revealed'}
                          onClick={() => {
                            const nextUci = PUZZLES[puzzleIndex].solution[puzzleStep];
                            if (nextUci) {
                              const { from, to } = parseUci(nextUci);
                              setPuzzleHintArrow({ from, to });
                            }
                            setPuzzleStatus('revealed');
                            setPuzzleAttemptClean(false);
                          }}
                          title={t(lang, 'showSolution')}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          onClick={() =>
                            loadPuzzle(findNextUnsolvedPuzzleIndex((puzzleIndex + 1) % PUZZLES.length, profile.solvedPuzzles))
                          }
                          title={t(lang, 'nextPuzzle')}
                        >
                          <ChevronRight size={15} />
                        </button>
                      </>
                    )}

                    {mode === 'analysis' && (
                      <>
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          onClick={() => setEngineEnabled((v) => !v)}
                          title="Engine"
                        >
                          <Cpu size={14} color={engineEnabled ? '#a8d2f8' : undefined} />
                        </button>
                        <button
                          type="button"
                          className="mobile-cm-mini-btn"
                          disabled={analysisMoves.length === 0 || Boolean(reviewProgress)}
                          onClick={() => runGameReview(analysisStartFen, analysisMoves, reviewingGameId)}
                          title={t(lang, 'reviewShort')}
                        >
                          <Sparkles size={14} color="#ffd166" />
                        </button>
                      </>
                    )}
                  </div>
                ) : undefined
              }
            />
          </div>
        </section>

        {/* Floating Expand Tab when Right Panel is Collapsed */}
        {settings.rightPanelCollapsed && (
          <button
            type="button"
            className="btn-chess-secondary desktop-only"
            onClick={() => setSettings((s) => ({ ...s, rightPanelCollapsed: false }))}
            title={t(lang, 'expandPanel')}
            aria-label={t(lang, 'expandPanel')}
            style={{
              position: 'fixed',
              right: 12,
              top: 16,
              height: 36,
              padding: '0 10px',
              zIndex: 50,
            }}
          >
            <PanelRightOpen size={17} />
          </button>
        )}

        {/* Mobile Drawer Backdrop */}
        {mobileDrawerOpen && mobileBoardFocused && (
          <div
            className="mobile-only mobile-drawer-backdrop"
            onClick={() => setMobileDrawerOpen(false)}
          />
        )}

        {/* Right Mode Panel (Resizable & Collapsible) */}
        <aside
          className={`right-panel ${settings.rightPanelCollapsed ? 'is-collapsed' : ''} ${
            isRightPanelResizing ? 'is-resizing' : ''
          }`}
        >
          <div
            className={`right-panel-resizer ${isRightPanelResizing ? 'active' : ''}`}
            onPointerDown={handleRightPanelResizerPointerDown}
            onDoubleClick={() =>
              setSettings((s) => ({ ...s, rightPanelCollapsed: !s.rightPanelCollapsed }))
            }
            title={t(lang, 'dragToResize')}
            role="separator"
            aria-orientation="vertical"
          />

          <button
            type="button"
            className="right-panel-collapse-btn"
            onClick={() => setSettings((s) => ({ ...s, rightPanelCollapsed: true }))}
            title={t(lang, 'collapsePanel')}
            aria-label={t(lang, 'collapsePanel')}
            style={{
              position: 'absolute',
              left: -14,
              top: 14,
              width: 26,
              height: 28,
              borderRadius: 6,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 45,
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            }}
          >
            <PanelRightClose size={14} />
          </button>

          <div className="right-panel-inner">
            {mobileBoardFocused && (
              <div className="mobile-only mobile-drawer-header">
                <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-primary)' }}>
                  {mode === 'play'
                    ? t(lang, 'navPlay')
                    : mode === 'online'
                      ? t(lang, 'navOnline')
                      : mode === 'puzzles'
                        ? t(lang, 'navPuzzles')
                        : t(lang, 'navAnalysis')}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  <X size={14} />
                  <span>{t(lang, 'closePanel')}</span>
                </button>
              </div>
            )}
          {mode === 'online' && (
            <OnlinePanel
              lang={lang}
              connectionState={onlineConnState}
              latencyMs={onlineLatencyMs}
              serverUrl={onlineClient.getServerUrl()}
              serverInfo={serverInfo}
              user={onlineUser}
              friends={friends}
              incomingRequests={incomingFriendReqs}
              outgoingRequests={outgoingFriendReqs}
              onlinePlayers={onlinePlayers}
              searchResults={onlineSearchResults}
              openRooms={openRooms}
              waitingRoom={waitingRoom}
              inQueueTimeId={inQueueTimeId}
              activeMatch={onlineMatch}
              matchMoves={onlineMoves}
              viewPly={onlineViewPly}
              chatMessages={onlineChat}
              incomingDrawOffer={onlineDrawOffer}
              incomingRematchFrom={onlineRematchFrom}
              rematchSent={onlineRematchSent}
              confirmResign={onlineConfirmResign}
              opponentOffline={onlineOpponentOffline}
              onChangeServerUrl={(url) =>
                onlineClient.setServerUrl(
                  url,
                  onlineUser?.username || profile.username,
                  onlineUser?.flag || profile.flag || '🇻🇳',
                  onlineUser?.avatar || profile.avatar || DEFAULT_USER_AVATAR,
                )
              }
              onAutoDetectServer={async () => {
                const hit = await onlineClient.autoDiscoverAndConnect();
                if (!hit) {
                  showToastNotice(t(lang, 'serverNotFoundToast'));
                  return false;
                }
                return true;
              }}
              onReconnect={() =>
                onlineClient.connect(
                  onlineUser?.username || profile.username,
                  onlineUser?.flag || profile.flag || '🇻🇳',
                  onlineUser?.avatar || profile.avatar || DEFAULT_USER_AVATAR,
                )
              }
              onTogglePublicTunnel={async (enable) => {
                if (enable) {
                  await onlineClient.startPublicTunnel();
                } else {
                  await onlineClient.stopPublicTunnel();
                }
                const refreshed = await onlineClient.fetchServerInfo();
                if (refreshed) setServerInfo(refreshed);
              }}
              onOpenAuth={(tab) => {
                setAuthInitialTab(tab);
                setAuthModalOpen(true);
              }}
              onOpenProfile={() => setMode('profile')}
              onInspectPlayer={async (uid) => {
                const prof = await onlineClient.fetchProfile(uid);
                if (prof) {
                  setInspectedProfile(prof);
                  setMode('profile');
                }
              }}
              onUpdateProfile={(name) => {
                setProfile((p) => ({ ...p, username: name }));
                onlineClient.updateProfile(name);
              }}
              onSearchUsers={(q) => onlineClient.searchUsers(q)}
              onSendFriendRequest={(target) => onlineClient.sendFriendRequest(target)}
              onRespondFriendRequest={(fromId, accept) =>
                onlineClient.respondFriendRequest(fromId, accept)
              }
              onRemoveFriend={(fid) => onlineClient.removeFriend(fid)}
              onChallengeUser={(uid, tcId, col, isRated) =>
                onlineClient.sendChallenge(uid, tcId, col, isRated)
              }
              onCreateRoom={(tcId, col, pub, isRated) =>
                onlineClient.createRoom(tcId, col, pub, isRated)
              }
              onJoinRoom={(code) => onlineClient.joinRoom(code)}
              onCancelRoom={() => onlineClient.cancelRoom(waitingRoom?.roomCode)}
              onJoinQueue={(tcId, rated) => startOnlineMatchmaking(tcId, rated !== false)}
              onLeaveQueue={cancelOnlineMatchmaking}
              onSelectPly={setOnlineViewPly}
              onFlipBoard={() => setOnlineOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              onOfferDraw={() => {
                if (onlineMatch) onlineClient.offerDraw(onlineMatch.roomId);
              }}
              onRespondDraw={(accept) => {
                if (onlineMatch) onlineClient.respondDraw(onlineMatch.roomId, accept);
                setOnlineDrawOffer(false);
              }}
              onResign={() => {
                if (!onlineMatch) return;
                if (!onlineConfirmResign) {
                  setOnlineConfirmResign(true);
                  return;
                }
                onlineClient.resign(onlineMatch.roomId);
                setOnlineConfirmResign(false);
              }}
              onSendChat={(text) => {
                if (onlineMatch) onlineClient.sendChat(onlineMatch.roomId, text);
              }}
              onRequestRematch={() => {
                if (!onlineMatch) return;
                setOnlineRematchSent(true);
                onlineClient.requestRematch(onlineMatch.roomId);
              }}
              onRespondRematch={(accept) => {
                if (!onlineMatch) return;
                onlineClient.respondRematch(onlineMatch.roomId, accept);
                setOnlineRematchFrom(null);
              }}
              onLeaveFinishedMatch={() => {
                setOnlineMatch(null);
                setOnlineGameOverModal(null);
                setOnlineOpponentOffline(false);
              }}
            />
          )}

          {mode === 'profile' && (
            <ProfilePanel
              lang={lang}
              localProfile={profile}
              onlineUser={onlineUser}
              fullOnlineProfile={fullOnlineProfile}
              leaderboard={leaderboard}
              leaderboardCategory={leaderboardCategory}
              leaderboardLoading={leaderboardLoading}
              savedGames={savedGames}
              inspectedProfile={inspectedProfile}
              onChangeLeaderboardCategory={(cat) => {
                setLeaderboardCategory(cat);
                void refreshLeaderboard(cat);
              }}
              onRefreshLeaderboard={(cat) => void refreshLeaderboard(cat)}
              onRefreshProfile={() => void refreshFullProfile()}
              onOpenAuth={(tab) => {
                setAuthInitialTab(tab);
                setAuthModalOpen(true);
              }}
              onLogout={async () => {
                await onlineClient.logout();
                setOnlineUser(null);
                setFullOnlineProfile(null);
              }}
              onAdminResetAccounts={async () => {
                if (!window.confirm(t(lang, 'adminResetConfirm'))) return;
                try {
                  await onlineClient.adminResetAccounts();
                  showToastNotice(t(lang, 'adminResetDone'));
                  void refreshFullProfile();
                  void refreshLeaderboard(leaderboardCategory);
                } catch {
                  showToastNotice(t(lang, 'err_request_failed'));
                }
              }}
              onOpenAdmin={() => setMode('admin')}
              onSaveProfileEdit={async (payload: {
                username: string;
                flag: string;
                bio: string;
                avatar: UserAvatar;
              }) => {
                setProfile((p) => ({
                  ...p,
                  username: payload.username,
                  flag: payload.flag,
                  bio: payload.bio,
                  avatar: payload.avatar,
                }));
                try {
                  const updated = await onlineClient.updateProfileRemote(payload);
                  if (updated) setFullOnlineProfile(updated);
                } catch {
                  // Ignore if offline; local saved
                }
              }}
              onInspectPlayer={async (uid) => {
                const prof = await onlineClient.fetchProfile(uid);
                if (prof) setInspectedProfile(prof);
              }}
              onCloseInspected={() => setInspectedProfile(null)}
              onSendFriendRequest={(uid) => onlineClient.sendFriendRequest(uid)}
              onChallengeUser={(uid) => {
                onlineClient.sendChallenge(uid, '10+0', 'random', true);
                setMode('online');
              }}
              onReviewGame={(g) => openGameInAnalysis(g.startFen, g.moves, g.id, g.review)}
              onClearHistory={() => {
                clearHistoryStorage();
                setSavedGames([]);
              }}
              isFriendIds={new Set(friends.map((f) => f.id))}
            />
          )}

          {mode === 'admin' && onlineUser?.isAdmin && (
            <AdminPanel
              lang={lang}
              currentUser={onlineUser}
              onRefreshLeaderboard={() => void refreshLeaderboard(leaderboardCategory)}
              onRefreshProfile={() => void refreshFullProfile()}
              onShowToast={showToastNotice}
            />
          )}

          {mode === 'play' && (
            <PlayPanel
              lang={lang}
              subMode={subMode}
              selectedTimeId={selectedTimeId}
              selectedColor={selectedColor}
              selectedBotId={selectedBotId}
              isGameActive={isGameActive}
              hasGameStarted={hasGameStarted}
              isSearching={isSearching}
              moves={gameMoves}
              viewPly={gameViewPly}
              confirmResign={confirmResign}
              canHint={canTakebackMode}
              hintLoading={hintLoading}
              canTakeback={canTakebackMode}
              takebackDisabled={takebackDisabled}
              statusBanner={statusBanner}
              onChangeSubMode={setSubMode}
              onSelectTime={setSelectedTimeId}
              onSelectColor={setSelectedColor}
              onSelectBot={setSelectedBotId}
              onStartGame={handleStartFromPlayPanel}
              onCancelSearch={() => setIsSearching(false)}
              onSelectPly={setGameViewPly}
              onFlipBoard={() => setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              onHint={handleRequestHint}
              onTakeback={handleTakeback}
              onOfferDraw={() => {
                if (activeSubMode === 'local') {
                  finishGame('1/2-1/2', 'agreement', gameMoves);
                } else {
                  setStatusBanner(t(lang, 'drawDeclined'));
                  setTimeout(() => setStatusBanner(null), 3000);
                }
              }}
              onResign={() => {
                if (!confirmResign) {
                  setConfirmResign(true);
                  return;
                }
                const winner: GameResultStatus =
                  activeSubMode === 'local'
                    ? liveTurn === 'w'
                      ? '0-1'
                      : '1-0'
                    : playerColor === 'w'
                      ? '0-1'
                      : '1-0';
                finishGame(winner, 'resignation', gameMoves);
              }}
              onNewGameSetup={() => {
                botEpochRef.current += 1;
                if (botTimerRef.current !== null) {
                  window.clearTimeout(botTimerRef.current);
                  botTimerRef.current = null;
                }
                engineClient.cancelAll();
                stockfishBotClient.cancelBotMove();
                setBotThinking(false);
                setIsGameActive(false);
                isGameActiveRef.current = false;
                setHasGameStarted(false);
                setGameOverModal(null);
              }}
            />
          )}

          {mode === 'bots' && (
            <BotsPanel
              lang={lang}
              selectedBotId={selectedBotId}
              challengeMode={challengeMode}
              selectedColor={selectedColor}
              beatenBots={profile.beatenBots}
              onSelectBot={setSelectedBotId}
              onChangeChallengeMode={setChallengeMode}
              onChangeColor={setSelectedColor}
              onStartBotMatch={() => {
                setSubMode('bot');
                launchGame('bot', selectedBotId, challengeMode);
              }}
            />
          )}

          {mode === 'puzzles' && (
            <PuzzlesPanel
              lang={lang}
              puzzleIndex={puzzleIndex}
              puzzle={PUZZLES[puzzleIndex]}
              playerColor={puzzlePlayerColor}
              status={puzzleStatus}
              puzzleRating={profile.ratings.puzzle}
              streak={profile.puzzleStreak}
              solvedIds={profile.solvedPuzzles}
              ratingDelta={puzzleRatingDelta}
              onHint={() => {
                const nextUci = PUZZLES[puzzleIndex].solution[puzzleStep];
                if (!nextUci) return;
                const { from, to } = parseUci(nextUci);
                if (!puzzleHintSquare) {
                  setPuzzleHintSquare(from);
                } else {
                  setPuzzleHintArrow({ from, to });
                }
                setPuzzleAttemptClean(false);
              }}
              onShowSolution={() => {
                const nextUci = PUZZLES[puzzleIndex].solution[puzzleStep];
                if (nextUci) {
                  const { from, to } = parseUci(nextUci);
                  setPuzzleHintArrow({ from, to });
                }
                setPuzzleStatus('revealed');
                setPuzzleAttemptClean(false);
              }}
              onRetry={() => loadPuzzle(puzzleIndex)}
              onNextPuzzle={() =>
                loadPuzzle(findNextUnsolvedPuzzleIndex((puzzleIndex + 1) % PUZZLES.length, profile.solvedPuzzles))
              }
              onSelectPuzzle={(idx) => loadPuzzle(idx)}
            />
          )}

          {mode === 'analysis' && (
            <AnalysisPanel
              lang={lang}
              fen={analysisCurrentFen}
              pgn={(() => {
                const ch = new Chess(analysisStartFen);
                for (const mv of analysisMoves) {
                  try {
                    ch.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
                  } catch {
                    break;
                  }
                }
                return ch.pgn();
              })()}
              moves={analysisMoves}
              viewPly={analysisViewPly}
              engineEnabled={engineEnabled}
              engineResult={engineResult}
              nativeAvailable={nativeEngineAvailable}
              analysisDepth={analysisDepth}
              analysisMultiPv={analysisMultiPv}
              analysisEngineMode={analysisEngineMode}
              reviewDepth={reviewDepth}
              reviewSummary={reviewSummary}
              reviewProgress={reviewProgress}
              onToggleEngine={() => setEngineEnabled((v) => !v)}
              onChangeAnalysisDepth={setAnalysisDepth}
              onChangeAnalysisMultiPv={setAnalysisMultiPv}
              onChangeEngineMode={setAnalysisEngineMode}
              onChangeReviewDepth={setReviewDepth}
              onRunReview={() => runGameReview(analysisStartFen, analysisMoves, reviewingGameId)}
              onCancelReview={() => {
                stockfishClient.cancelReview();
                setReviewProgress(null);
              }}
              onSelectPly={setAnalysisViewPly}
              onFlipBoard={() => setAnalysisOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              onPlayEngineMove={(uci) => {
                const { from, to, promotion } = parseUci(uci);
                handleAnalysisMove(from, to, promotion);
              }}
              onTryBestMove={(plyBefore, uci) => {
                const { from, to, promotion } = parseUci(uci);
                applyAnalysisMoveAtPly(plyBefore, from, to, promotion);
              }}
              onResetBoard={() => {
                setAnalysisStartFen(START_FEN);
                setAnalysisMoves([]);
                setAnalysisViewPly(0);
                setReviewSummary(null);
                setReviewingGameId(null);
              }}
              onLoadFen={(fenStr) => {
                try {
                  const ch = new Chess(fenStr);
                  setAnalysisStartFen(ch.fen());
                  setAnalysisMoves([]);
                  setAnalysisViewPly(0);
                  setReviewSummary(null);
                  setReviewingGameId(null);
                  return true;
                } catch {
                  return false;
                }
              }}
              onLoadPgn={(pgnStr) => {
                try {
                  const ch = new Chess();
                  ch.loadPgn(pgnStr);
                  const verbose = ch.history({ verbose: true });
                  const replay = new Chess();
                  const startF = replay.fen();
                  const recs: MoveRecord[] = [];
                  for (let i = 0; i < verbose.length; i++) {
                    const res = replay.move(verbose[i].san);
                    recs.push(buildMoveRecord(res, i + 1, replay.fen()));
                  }
                  setAnalysisStartFen(startF);
                  setAnalysisMoves(recs);
                  setAnalysisViewPly(recs.length);
                  setReviewSummary(null);
                  setReviewingGameId(null);
                  return true;
                } catch {
                  return false;
                }
              }}
            />
          )}

          {mode === 'history' && (
            <HistoryPanel
              lang={lang}
              games={savedGames}
              onReviewGame={(g) => openGameInAnalysis(g.startFen, g.moves, g.id, g.review)}
              onClearHistory={() => {
                clearHistoryStorage();
                setSavedGames([]);
              }}
            />
          )}
          </div>
        </aside>
      </main>

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onlineUser={onlineUser}
          onChange={setSettings}
          onOpenProfile={() => {
            setMode('profile');
            setMobileHomeOpen(false);
          }}
          onOpenAuth={(tab) => {
            setAuthInitialTab(tab);
            setAuthModalOpen(true);
          }}
          onLogout={async () => {
            await onlineClient.logout();
            setOnlineUser(null);
            setFullOnlineProfile(null);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {authModalOpen && (
        <AuthModal
          lang={lang}
          initialTab={authInitialTab}
          defaultDisplayName={onlineUser?.username || profile.username}
          defaultFlag={onlineUser?.flag || profile.flag || '🇻🇳'}
          defaultAvatar={onlineUser?.avatar || profile.avatar || DEFAULT_USER_AVATAR}
          connectionState={onlineConnState}
          serverUrl={onlineClient.getServerUrl()}
          onChangeServerUrl={(url) =>
            onlineClient.setServerUrl(
              url,
              onlineUser?.username || profile.username,
              onlineUser?.flag || profile.flag || '🇻🇳',
              onlineUser?.avatar || profile.avatar || DEFAULT_USER_AVATAR,
            )
          }
          onAutoDetectServer={async () => {
            const hit = await onlineClient.autoDiscoverAndConnect();
            return Boolean(hit);
          }}
          onLogin={async (handle, password) => {
            const res = await onlineClient.login(handle, password);
            setFullOnlineProfile(res.user);
            setProfile((p) => ({
              ...p,
              username: res.user.username,
              flag: res.user.flag,
              bio: res.user.bio,
              avatar: res.user.avatar,
              ratings: {
                ...p.ratings,
                bullet: res.user.ratings.bullet,
                blitz: res.user.ratings.blitz,
                rapid: res.user.ratings.rapid,
              },
            }));
          }}
          onRegister={async (params) => {
            const res = await onlineClient.register(params);
            setFullOnlineProfile(res.user);
            setProfile((p) => ({
              ...p,
              username: res.user.username,
              flag: res.user.flag,
              bio: res.user.bio,
              avatar: res.user.avatar,
              ratings: {
                ...p.ratings,
                bullet: res.user.ratings.bullet,
                blitz: res.user.ratings.blitz,
                rapid: res.user.ratings.rapid,
              },
            }));
          }}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {mobileHomeOpen && (
        <MobileHomeScreen
          lang={lang}
          pieceStyle={settings.pieceStyle}
          soundEnabled={settings.soundEnabled}
          onlineCount={onlinePlayers.length}
          gamesCount={
            savedGames.length +
            (onlineUser?.stats
              ? (onlineUser.stats.rapid?.games || 0) +
                (onlineUser.stats.blitz?.games || 0) +
                (onlineUser.stats.bullet?.games || 0)
              : 0)
          }
          solvedCount={profile.solvedPuzzles.length}
          totalPuzzles={PUZZLES.length}
          onlineUser={onlineUser}
          friends={friends}
          searchResults={onlineSearchResults}
          leaderboard={leaderboard}
          leaderboardCategory={leaderboardCategory}
          leaderboardLoading={leaderboardLoading}
          onClose={() => setMobileHomeOpen(false)}
          onOpenOnline={(timeControlId, rated) => {
            startOnlineMatchmaking(timeControlId || '10+0', rated !== false);
          }}
          onLaunchBotMatch={(botId, col, chMode) => {
            setSelectedBotId(botId);
            setSelectedColor(col);
            setChallengeMode(chMode);
            setSubMode('bot');
            setMode('play');
            setMobileHomeOpen(false);
            launchGame('bot', botId, chMode, col);
          }}
          onOpenLocalTwoPlayer={() => {
            setSubMode('local');
            setMode('play');
            setMobileHomeOpen(false);
            launchGame('local');
          }}
          onOpenPuzzleAt={(idx) => {
            setMode('puzzles');
            if (idx >= 0) loadPuzzle(idx);
            setMobileHomeOpen(false);
          }}
          onOpenLearn={() => {
            setMode('analysis');
            setMobileHomeOpen(false);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenProfile={() => {
            setMode('profile');
            setMobileHomeOpen(false);
          }}
          onOpenAdmin={() => {
            setMode('admin');
            setMobileHomeOpen(false);
          }}
          onOpenAuth={(tab = 'login') => {
            setAuthInitialTab(tab);
            setAuthModalOpen(true);
          }}
          onSearchUsers={(q) => onlineClient.searchUsers(q)}
          onSendFriendRequest={(target) => onlineClient.sendFriendRequest(target)}
          onChallengeUser={(uid) => {
            onlineClient.sendChallenge(uid, '10+0', 'random', true);
          }}
          onChangeLeaderboardCategory={(cat) => {
            setLeaderboardCategory(cat);
            void refreshLeaderboard(cat);
          }}
          onRefreshLeaderboard={(cat) => void refreshLeaderboard(cat)}
          onToggleSound={() => setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))}
          onCycleTheme={() => {
            const ids = Object.keys(APP_THEMES) as AppThemeId[];
            const idx = ids.indexOf(settings.appTheme);
            const next = ids[(idx + 1) % ids.length];
            setSettings((s) => ({
              ...s,
              appTheme: next,
              liquidGlass: APP_THEMES[next].isGlass ? true : s.liquidGlass,
            }));
          }}
        />
      )}

      {matchmakingQueue && (
        <MatchmakingOverlay
          lang={lang}
          pieceStyle={settings.pieceStyle}
          timeControlId={matchmakingQueue.timeControlId}
          isRated={matchmakingQueue.isRated}
          connectionState={onlineConnState}
          onlineCount={Math.max(1, onlinePlayers.length)}
          onCancel={cancelOnlineMatchmaking}
        />
      )}

      <OnlineInviteToast
        lang={lang}
        challenges={incomingChallenges}
        friendRequests={incomingFriendReqs}
        notice={onlineToastNotice}
        onRespondChallenge={(id, accept) => {
          setIncomingChallenges((prev) => prev.filter((c) => c.id !== id));
          onlineClient.respondChallenge(id, accept);
        }}
        onRespondFriendRequest={(fromId, accept) => {
          onlineClient.respondFriendRequest(fromId, accept);
        }}
      />

      {installModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.68)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 110,
            padding: 16,
          }}
          onClick={() => setInstallModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 440,
              background: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              borderRadius: 10,
              overflow: 'hidden',
              border: '1px solid var(--border-strong)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
            }}
          >
            <div
              style={{
                padding: '14px 18px',
                background: 'var(--bg-panel-header)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 16.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Download size={18} color="var(--accent-green)" />
                {t(lang, 'installAppTitle')}
              </span>
              <button
                type="button"
                onClick={() => setInstallModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={19} />
              </button>
            </div>
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5, lineHeight: 1.5 }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t(lang, 'installPwaDesc')}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <a
                  href={`${onlineClient.getHttpBaseUrl()}/download/android`}
                  download="DonanChess-Android.apk"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#132c44',
                    border: '1px solid rgba(74, 222, 128, 0.4)',
                    borderRadius: 10,
                    padding: '12px 12px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{t(lang, 'downloadAndroidLabel')} (.apk)</span>
                    <Download size={15} color="#4ade80" />
                  </div>
                  <span style={{ fontSize: 11.5, color: '#cbd5e1' }}>{t(lang, 'downloadAndroidDesc')}</span>
                </a>

                <a
                  href={`${onlineClient.getHttpBaseUrl()}/download/windows`}
                  download="DonanChess-Portable.exe"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#132c44',
                    border: '1px solid rgba(96, 165, 250, 0.4)',
                    borderRadius: 10,
                    padding: '12px 12px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{t(lang, 'downloadWindowsLabel')} (.exe)</span>
                    <Download size={15} color="#60a5fa" />
                  </div>
                  <span style={{ fontSize: 11.5, color: '#cbd5e1' }}>{t(lang, 'downloadWindowsDesc')}</span>
                </a>
              </div>
              {installPromptEvent && (
                <button
                  type="button"
                  className="btn-chess-primary"
                  style={{ height: 42, fontSize: 14 }}
                  onClick={async () => {
                    await installPromptEvent.prompt();
                    setInstallPromptEvent(null);
                    setInstallModalOpen(false);
                  }}
                >
                  <Download size={16} />
                  <span>{t(lang, 'installPwaBtn')}</span>
                </button>
              )}
              <button
                type="button"
                className="btn-chess-secondary"
                style={{ height: 38, fontSize: 13 }}
                onClick={() => setInstallModalOpen(false)}
              >
                {t(lang, 'close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
