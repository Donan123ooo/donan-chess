import type {
  AdminAuditLog,
  AdminOverviewStats,
  AdminRoomRecord,
  AdminServerSettings,
  AdminUserRecord,
  ColorChoice,
  FullOnlineProfile,
  IncomingChallenge,
  IncomingFriendRequest,
  LeaderboardEntry,
  MoveRecord,
  OnlineChatMessage,
  OnlineMatchState,
  OnlineUserSummary,
  OpenRoomSummary,
  OutgoingFriendRequest,
  PieceType,
  RatingCategory,
  UserAvatar,
  WaitingRoomInfo,
} from '../types/chess';

const ONLINE_UID_KEY = 'chessclone_online_uid_v1';
const ONLINE_TOKEN_KEY = 'chessclone_online_token_v1';
const ONLINE_SERVER_KEY = 'chessclone_online_server_v1';

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';

export interface ServerInfoResponse {
  ok: boolean;
  port: number;
  lanIps: string[];
  primaryLanIp: string | null;
  wsUrls: string[];
  webUrls: string[];
  publicUrl?: string | null;
  publicWsUrl?: string | null;
  tunnelStatus?: 'stopped' | 'starting' | 'active' | 'error';
  tunnelError?: string | null;
  onlineUsers: number;
  openRooms: number;
}

export type ServerEvent =
  | {
      type: 'auth_ok';
      user: OnlineUserSummary | null;
      friends: OnlineUserSummary[];
      incomingRequests: IncomingFriendRequest[];
      outgoingRequests: OutgoingFriendRequest[];
      onlinePlayers: OnlineUserSummary[];
      openRooms: OpenRoomSummary[];
      activeMatch: OnlineMatchState | null;
      announcement?: string;
    }
  | {
      type: 'social_update';
      user: OnlineUserSummary;
      friends: OnlineUserSummary[];
      incomingRequests: IncomingFriendRequest[];
      outgoingRequests: OutgoingFriendRequest[];
      onlinePlayers: OnlineUserSummary[];
      openRooms: OpenRoomSummary[];
    }
  | {
      type: 'lobby_update';
      onlinePlayers: OnlineUserSummary[];
      openRooms: OpenRoomSummary[];
    }
  | { type: 'search_results'; results: OnlineUserSummary[] }
  | { type: 'friend_request_received'; from: OnlineUserSummary }
  | { type: 'friend_request_sent'; to: OnlineUserSummary }
  | { type: 'friend_accepted'; friend: OnlineUserSummary }
  | { type: 'challenge_received'; challenge: IncomingChallenge }
  | { type: 'challenge_sent'; challengeId: string; to: OnlineUserSummary }
  | { type: 'challenge_declined'; by: OnlineUserSummary }
  | { type: 'room_created'; room: WaitingRoomInfo }
  | { type: 'room_cancelled' }
  | { type: 'queue_waiting'; timeControlId: string; isRated?: boolean; waitingCount?: number }
  | { type: 'queue_left' }
  | { type: 'match_started'; match: OnlineMatchState }
  | {
      type: 'game_move_applied';
      roomId: string;
      move: MoveRecord;
      fen: string;
      turn: 'w' | 'b';
      whiteClockMs: number | null;
      blackClockMs: number | null;
      inCheck: boolean;
    }
  | {
      type: 'game_over';
      roomId: string;
      result: '1-0' | '0-1' | '1/2-1/2';
      reason: string;
      isRated?: boolean;
      category?: RatingCategory;
      whiteDelta: number;
      blackDelta: number;
      whiteRating: number;
      blackRating: number;
    }
  | { type: 'draw_offered'; roomId: string; fromId: string }
  | { type: 'draw_declined'; roomId: string }
  | { type: 'game_chat_message'; roomId: string; message: OnlineChatMessage }
  | { type: 'rematch_requested'; roomId: string; from: OnlineUserSummary }
  | { type: 'rematch_declined'; roomId: string }
  | { type: 'opponent_presence'; roomId: string; userId: string; online: boolean }
  | { type: 'pong'; ts?: number; serverTime?: number }
  | { type: 'rpc_result'; reqId: string; ok: boolean; token?: string; user?: FullOnlineProfile; code?: string }
  | { type: 'server_announcement'; message: string; pinned?: boolean; silent?: boolean; ts?: number; from?: string }
  | { type: 'toast_error'; code: string };

export function isNativeCapacitorApp(): boolean {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap?.isNativePlatform?.()) return true;
  } catch {
    // ignore
  }
  return (
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'file:' ||
    (window.location.hostname === 'localhost' && window.location.port === '')
  );
}

/**
 * Normalize user input like:
 * - "192.168.1.4" -> "ws://192.168.1.4:3001/ws"
 * - "192.168.1.4:3001" -> "ws://192.168.1.4:3001/ws"
 * - "http://192.168.1.4:3001" -> "ws://192.168.1.4:3001/ws"
 * - "https://my-domain.com" -> "wss://my-domain.com/ws"
 * - "ws://192.168.1.4:3001/ws" -> "ws://192.168.1.4:3001/ws"
 */
export function normalizeWsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  let url = trimmed;
  if (url.startsWith('http://')) url = 'ws://' + url.slice('http://'.length);
  else if (url.startsWith('https://')) url = 'wss://' + url.slice('https://'.length);
  else if (!url.startsWith('ws://') && !url.startsWith('wss://')) {
    const hostOnly = url.split('/')[0].split(':')[0];
    const isIpv4 = /^\d+\.\d+\.\d+\.\d+$/.test(hostOnly);
    const isPublicDomain = !isIpv4 && hostOnly !== 'localhost' && hostOnly.includes('.');
    url = (isPublicDomain ? 'wss://' : 'ws://') + url;
  }

  try {
    const parsed = new URL(url);
    const isIpv4 = /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname);
    if (!parsed.port && parsed.protocol === 'ws:' && parsed.hostname !== 'localhost' && !parsed.hostname.includes('.')) {
      parsed.port = '3001';
    } else if (!parsed.port && parsed.protocol === 'ws:' && isIpv4) {
      parsed.port = '3001';
    }
    parsed.search = '';
    parsed.hash = '';
    if (!parsed.pathname || parsed.pathname === '/') {
      parsed.pathname = '/ws';
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

export function wsUrlToHttpBase(wsUrl: string): string {
  try {
    const u = new URL(wsUrl);
    const proto = u.protocol === 'wss:' ? 'https:' : 'http:';
    return `${proto}//${u.host}`;
  } catch {
    return window.location.origin;
  }
}

export function getEmbeddedLanCandidates(): string[] {
  const raw = (import.meta.env.VITE_DEFAULT_LAN_SERVERS as string | undefined) || '';
  return raw
    .split(',')
    .map((s) => normalizeWsUrl(s))
    .filter(Boolean);
}

export function getCloudServerUrl(): string | null {
  const raw = (import.meta.env.VITE_CLOUD_SERVER_URL as string | undefined) || '';
  const norm = normalizeWsUrl(raw);
  return norm || null;
}

export function getEmbeddedPublicServer(): string | null {
  const raw = (import.meta.env.VITE_DEFAULT_PUBLIC_SERVER as string | undefined) || '';
  const norm = normalizeWsUrl(raw);
  return norm || null;
}

export function getDefaultWsUrl(): string {
  const cloudUrl = getCloudServerUrl();
  const embedded = getEmbeddedLanCandidates();
  const embeddedPublic = getEmbeddedPublicServer();
  const onNative = isNativeCapacitorApp();
  try {
    const saved = localStorage.getItem(ONLINE_SERVER_KEY);
    if (saved && saved.trim()) {
      const normalized = normalizeWsUrl(saved);
      if (normalized) {
        let isLoopback = false;
        let isEphemeralTunnel = false;
        try {
          const u = new URL(normalized);
          isLoopback = u.hostname === '127.0.0.1' || u.hostname === 'localhost';
          isEphemeralTunnel = u.hostname.endsWith('.trycloudflare.com');
        } catch {
          // ignore
        }
        // When a permanent 24/7 Cloud URL is baked in, automatically upgrade any stale localhost/trycloudflare saved URL
        if (cloudUrl && (isLoopback || isEphemeralTunnel)) {
          return cloudUrl;
        }
        // On Android APK with embedded LAN/public servers, never stay stuck on stale localhost
        if (!(onNative && isLoopback && (embedded.length > 0 || embeddedPublic))) {
          return normalized;
        }
      }
    }
  } catch {
    // ignore
  }

  if (cloudUrl) return cloudUrl;

  if (onNative) {
    if (embedded.length > 0) return embedded[0];
    if (embeddedPublic) return embeddedPublic;
    return 'ws://127.0.0.1:3001/ws';
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export function saveCustomWsUrl(url: string): void {
  try {
    const normalized = normalizeWsUrl(url);
    if (!normalized) localStorage.removeItem(ONLINE_SERVER_KEY);
    else localStorage.setItem(ONLINE_SERVER_KEY, normalized);
  } catch {
    // ignore
  }
}

export function getSavedToken(): string | null {
  try {
    return localStorage.getItem(ONLINE_TOKEN_KEY);
  } catch {
    return null;
  }
}

class OnlineClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private warmupPingTimer: number | null = null;
  private pingSentPerf = new Map<number, number>();
  private lastPongAt = Date.now();
  private reconnectAttempt = 0;
  private manualClose = false;
  private discovering = false;
  private serverUrl = getDefaultWsUrl();
  private authInfo: { username: string; flag: string; avatar?: UserAvatar } = {
    username: 'Kỳ Thủ',
    flag: '🇻🇳',
  };

  private eventListeners = new Set<(ev: ServerEvent) => void>();
  private stateListeners = new Set<(st: ConnectionState) => void>();
  private latencyListeners = new Set<(ms: number | null) => void>();
  private pendingRpc = new Map<
    string,
    { resolve: (val: unknown) => void; reject: (err: unknown) => void; timer: number }
  >();
  public state: ConnectionState = 'disconnected';
  public latencyMs: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (!this.manualClose && this.state !== 'connected') {
          this.reconnectAttempt = 0;
          this.connect(this.authInfo.username, this.authInfo.flag, this.authInfo.avatar);
        }
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && !this.manualClose) {
          if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            this.reconnectAttempt = 0;
            this.connect(this.authInfo.username, this.authInfo.flag, this.authInfo.avatar);
          } else {
            this.send({ type: 'ping', ts: Date.now() });
          }
        }
      });
    }
  }

  private setState(next: ConnectionState): void {
    this.state = next;
    for (const cb of this.stateListeners) cb(next);
  }

  private setLatency(ms: number | null): void {
    this.latencyMs = ms;
    for (const cb of this.latencyListeners) cb(ms);
  }

  public onEvent(cb: (ev: ServerEvent) => void): () => void {
    this.eventListeners.add(cb);
    return () => this.eventListeners.delete(cb);
  }

  public onStateChange(cb: (st: ConnectionState) => void): () => void {
    this.stateListeners.add(cb);
    cb(this.state);
    return () => this.stateListeners.delete(cb);
  }

  public onLatencyChange(cb: (ms: number | null) => void): () => void {
    this.latencyListeners.add(cb);
    cb(this.latencyMs);
    return () => this.latencyListeners.delete(cb);
  }

  public getServerUrl(): string {
    return this.serverUrl;
  }

  public getHttpBaseUrl(): string {
    if (!isNativeCapacitorApp() && this.serverUrl === `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`) {
      return window.location.origin;
    }
    return wsUrlToHttpBase(this.serverUrl);
  }

  public setServerUrl(nextUrl: string, username: string, flag = '🇻🇳', avatar?: UserAvatar): void {
    saveCustomWsUrl(nextUrl);
    this.serverUrl = normalizeWsUrl(nextUrl) || getDefaultWsUrl();
    this.reconnectAttempt = 0;
    this.connect(username, flag, avatar);
  }

  public async probeServerHealth(wsUrl: string, timeoutMs = 1800): Promise<boolean> {
    const httpBase = wsUrlToHttpBase(wsUrl);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(`${httpBase}/api/health`, { signal: ctrl.signal });
      return res.ok;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  }

  public async autoDiscoverAndConnect(): Promise<string | null> {
    if (this.discovering) return null;
    this.discovering = true;
    try {
      const lanCandidates = new Set<string>();
      const publicCandidates = new Set<string>();
      const cloudUrl = getCloudServerUrl();
      const embeddedPublic = getEmbeddedPublicServer();

      if (cloudUrl) publicCandidates.add(cloudUrl);
      if (this.serverUrl) {
        if (this.serverUrl.startsWith('wss://')) publicCandidates.add(this.serverUrl);
        else lanCandidates.add(this.serverUrl);
      }
      if (!isNativeCapacitorApp()) {
        const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const originWs = `${proto}//${window.location.host}/ws`;
        if (proto === 'wss:') publicCandidates.add(originWs);
        else lanCandidates.add(originWs);
      }
      for (const c of getEmbeddedLanCandidates()) lanCandidates.add(c);
      lanCandidates.add('ws://127.0.0.1:3001/ws');
      if (embeddedPublic) publicCandidates.add(embeddedPublic);

      const lanList = Array.from(lanCandidates);
      const pubList = Array.from(publicCandidates);

      const [lanResults, pubResults] = await Promise.all([
        Promise.all(lanList.map(async (u) => ({ url: u, ok: await this.probeServerHealth(u, 1600) }))),
        Promise.all(
          pubList.map(async (u) => ({ url: u, ok: await this.probeServerHealth(u, cloudUrl ? 8000 : 2800) })),
        ),
      ]);

      // When a permanent 24/7 Cloud URL is configured, keep PC & Mobile synced on that shared database; otherwise prefer LAN then Public
      const hit = cloudUrl
        ? pubResults.find((r) => r.ok) || lanResults.find((r) => r.ok)
        : lanResults.find((r) => r.ok) || pubResults.find((r) => r.ok);
      if (hit) {
        this.serverUrl = hit.url;
        saveCustomWsUrl(hit.url);
        this.reconnectAttempt = 0;
        this.connect(this.authInfo.username, this.authInfo.flag, this.authInfo.avatar);
        return hit.url;
      }
      return null;
    } finally {
      this.discovering = false;
    }
  }

  private stopHeartbeat(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.warmupPingTimer !== null) {
      window.clearTimeout(this.warmupPingTimer);
      this.warmupPingTimer = null;
    }
    this.pingSentPerf.clear();
  }

  private sendPing(): void {
    const ts = Date.now();
    this.pingSentPerf.set(ts, performance.now());
    if (this.pingSentPerf.size > 16) {
      const oldest = this.pingSentPerf.keys().next().value;
      if (oldest !== undefined) this.pingSentPerf.delete(oldest);
    }
    this.send({ type: 'ping', ts });
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.lastPongAt = Date.now();
    this.sendPing();
    // Follow-up warm-up ping once TLS + WebSocket handshake settle
    this.warmupPingTimer = window.setTimeout(() => {
      this.warmupPingTimer = null;
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.sendPing();
      }
    }, 1500);
    this.pingTimer = window.setInterval(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      if (Date.now() - this.lastPongAt > 18_000) {
        // Stale connection — force fast reconnect
        try {
          this.ws.close();
        } catch {
          // ignore
        }
        return;
      }
      this.sendPing();
    }, 8_000);
  }

  public connect(username: string, flag = '🇻🇳', avatar?: UserAvatar): void {
    this.authInfo = { username, flag, avatar: avatar ?? this.authInfo.avatar };
    this.manualClose = false;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.stopHeartbeat();
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }

    // If on Capacitor native and initial candidate fails repeatedly, discover LAN candidates
    if (isNativeCapacitorApp() && this.reconnectAttempt === 0) {
      void this.probeServerHealth(this.serverUrl, 1200).then((ok) => {
        if (!ok && this.state !== 'connected') {
          void this.autoDiscoverAndConnect();
        }
      });
    }

    this.setState('connecting');
    try {
      const ws = new WebSocket(this.serverUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectAttempt = 0;
        this.setState('connected');
        this.startHeartbeat();

        let savedUid: string | undefined;
        let savedToken: string | undefined;
        try {
          savedUid = localStorage.getItem(ONLINE_UID_KEY) || undefined;
          savedToken = localStorage.getItem(ONLINE_TOKEN_KEY) || undefined;
        } catch {
          savedUid = undefined;
          savedToken = undefined;
        }
        this.send({
          type: 'auth',
          token: savedToken,
          userId: savedUid,
          username: this.authInfo.username,
          flag: this.authInfo.flag,
          avatar: this.authInfo.avatar,
        });
      };

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(String(e.data)) as ServerEvent;
          if (data.type === 'pong') {
            this.lastPongAt = Date.now();
            if (typeof data.ts === 'number') {
              const sentPerf = this.pingSentPerf.get(data.ts);
              this.pingSentPerf.delete(data.ts);
              const sample =
                sentPerf !== undefined
                  ? Math.max(1, Math.round(performance.now() - sentPerf))
                  : Math.max(1, Date.now() - data.ts);
              const smoothed =
                this.latencyMs === null
                  ? sample
                  : Math.max(1, Math.round(this.latencyMs * 0.65 + sample * 0.35));
              this.setLatency(smoothed);
            }
            return;
          }
          if (data.type === 'rpc_result' && data.reqId) {
            const pending = this.pendingRpc.get(data.reqId);
            if (pending) {
              this.pendingRpc.delete(data.reqId);
              window.clearTimeout(pending.timer);
              if (data.ok) {
                pending.resolve(data);
              } else {
                const err = new Error(data.code || 'request_failed') as Error & { code?: string };
                err.code = data.code || 'request_failed';
                pending.reject(err);
              }
            }
            return;
          }
          if (data.type === 'auth_ok' && data.user?.id) {
            try {
              localStorage.setItem(ONLINE_UID_KEY, data.user.id);
            } catch {
              // ignore
            }
          }
          for (const cb of this.eventListeners) cb(data);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        this.stopHeartbeat();
        this.setLatency(null);
        this.ws = null;
        this.setState('disconnected');
        if (!this.manualClose) {
          this.reconnectAttempt++;
          if (this.reconnectAttempt % 3 === 0) {
            void this.autoDiscoverAndConnect();
          }
          const delay = Math.min(5000, 500 * Math.pow(1.5, Math.min(5, this.reconnectAttempt)));
          this.reconnectTimer = window.setTimeout(() => {
            this.connect(this.authInfo.username, this.authInfo.flag, this.authInfo.avatar);
          }, delay);
        }
      };

      ws.onerror = () => {
        // onclose handles reconnect
      };
    } catch {
      this.setState('disconnected');
    }
  }

  public disconnect(): void {
    this.manualClose = true;
    this.stopHeartbeat();
    this.setLatency(null);
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
    this.setState('disconnected');
  }

  private send(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  // ---- REST Auth, Profile, Leaderboard & Server Discovery ----

  private wsRpc<T>(type: 'rpc_register' | 'rpc_login', payload: Record<string, unknown>, timeoutMs = 6000): Promise<T> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      const err = new Error('network_unreachable') as Error & { code?: string; serverUrl?: string };
      err.code = 'network_unreachable';
      err.serverUrl = this.getHttpBaseUrl();
      return Promise.reject(err);
    }
    const reqId = `rpc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return new Promise<T>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pendingRpc.delete(reqId);
        const err = new Error('network_unreachable') as Error & { code?: string; serverUrl?: string };
        err.code = 'network_unreachable';
        err.serverUrl = this.getHttpBaseUrl();
        reject(err);
      }, timeoutMs);
      this.pendingRpc.set(reqId, {
        resolve: resolve as (val: unknown) => void,
        reject,
        timer,
      });
      this.send({ type, reqId, payload });
    });
  }

  private async apiRequest<T>(path: string, init?: RequestInit, allowRetry = true): Promise<T> {
    const token = getSavedToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const httpBase = this.getHttpBaseUrl();
    const timeoutMs = httpBase.startsWith('https://') ? 28_000 : 6000;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(`${httpBase}${path}`, {
        ...init,
        headers,
        signal: ctrl.signal,
      });
    } catch {
      window.clearTimeout(timer);
      if (allowRetry) {
        const found = await this.autoDiscoverAndConnect();
        if (found) {
          return this.apiRequest<T>(path, init, false);
        }
      }
      const err = new Error('network_unreachable') as Error & { code?: string; serverUrl?: string };
      err.code = 'network_unreachable';
      err.serverUrl = this.getHttpBaseUrl();
      throw err;
    }
    window.clearTimeout(timer);

    let data: Record<string, unknown>;
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      const err = new Error('server_error') as Error & { code?: string; serverUrl?: string };
      err.code = 'server_error';
      err.serverUrl = this.getHttpBaseUrl();
      throw err;
    }

    if (!res.ok || data.ok === false) {
      const code = typeof data.code === 'string' && data.code ? data.code : 'request_failed';
      const err = new Error(code) as Error & { code?: string; serverUrl?: string };
      err.code = code;
      err.serverUrl = this.getHttpBaseUrl();
      throw err;
    }
    return data as T;
  }

  public async register(params: {
    handle: string;
    displayName: string;
    password: string;
    flag: string;
    avatar: UserAvatar;
  }): Promise<{ token: string; user: FullOnlineProfile }> {
    let guestUserId: string | undefined;
    try {
      guestUserId = localStorage.getItem(ONLINE_UID_KEY) || undefined;
    } catch {
      guestUserId = undefined;
    }
    const bodyPayload = { ...params, guestUserId };
    let res: { ok: true; token: string; user: FullOnlineProfile };
    try {
      res = await this.apiRequest<{ ok: true; token: string; user: FullOnlineProfile }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(bodyPayload),
        },
      );
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if ((code === 'network_unreachable' || code === 'server_error') && this.ws?.readyState === WebSocket.OPEN) {
        res = await this.wsRpc<{ ok: true; token: string; user: FullOnlineProfile }>('rpc_register', bodyPayload);
      } else {
        throw err;
      }
    }
    try {
      localStorage.setItem(ONLINE_TOKEN_KEY, res.token);
      localStorage.setItem(ONLINE_UID_KEY, res.user.id);
    } catch {
      // ignore
    }
    this.connect(res.user.username, res.user.flag, res.user.avatar);
    return res;
  }

  public async login(handle: string, password: string): Promise<{ token: string; user: FullOnlineProfile }> {
    const bodyPayload = { handle, password };
    let res: { ok: true; token: string; user: FullOnlineProfile };
    try {
      res = await this.apiRequest<{ ok: true; token: string; user: FullOnlineProfile }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(bodyPayload),
        },
      );
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if ((code === 'network_unreachable' || code === 'server_error') && this.ws?.readyState === WebSocket.OPEN) {
        res = await this.wsRpc<{ ok: true; token: string; user: FullOnlineProfile }>('rpc_login', bodyPayload);
      } else {
        throw err;
      }
    }
    try {
      localStorage.setItem(ONLINE_TOKEN_KEY, res.token);
      localStorage.setItem(ONLINE_UID_KEY, res.user.id);
    } catch {
      // ignore
    }
    this.connect(res.user.username, res.user.flag, res.user.avatar);
    return res;
  }

  public async logout(): Promise<void> {
    try {
      await this.apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error during logout
    }
    try {
      localStorage.removeItem(ONLINE_TOKEN_KEY);
      localStorage.removeItem(ONLINE_UID_KEY);
    } catch {
      // ignore
    }
    this.connect('Kỳ Thủ', '🇻🇳');
  }

  public async fetchMe(): Promise<FullOnlineProfile | null> {
    if (!getSavedToken()) return null;
    try {
      const res = await this.apiRequest<{ ok: true; user: FullOnlineProfile }>('/api/auth/me');
      return res.user;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'unauthorized') {
        try {
          localStorage.removeItem(ONLINE_TOKEN_KEY);
        } catch {
          // ignore
        }
      }
      return null;
    }
  }

  public async fetchProfile(userId: string): Promise<FullOnlineProfile | null> {
    try {
      const res = await this.apiRequest<{ ok: true; profile: FullOnlineProfile }>(
        `/api/profile/${encodeURIComponent(userId)}`,
      );
      return res.profile;
    } catch {
      return null;
    }
  }

  public async updateProfileRemote(payload: {
    username?: string;
    flag?: string;
    bio?: string;
    avatar?: UserAvatar;
  }): Promise<FullOnlineProfile | null> {
    if (getSavedToken()) {
      const res = await this.apiRequest<{ ok: true; user: FullOnlineProfile }>('/api/profile/update', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      this.authInfo = {
        username: res.user.username,
        flag: res.user.flag,
        avatar: res.user.avatar,
      };
      return res.user;
    }
    this.updateProfile(
      payload.username || this.authInfo.username,
      payload.flag,
      payload.bio,
      payload.avatar,
    );
    return null;
  }

  public async fetchLeaderboard(category: RatingCategory): Promise<LeaderboardEntry[]> {
    try {
      const res = await this.apiRequest<{ ok: true; entries: LeaderboardEntry[] }>(
        `/api/leaderboard?category=${category}`,
      );
      return res.entries || [];
    } catch {
      return [];
    }
  }

  public async fetchServerInfo(): Promise<ServerInfoResponse | null> {
    try {
      const res = await this.apiRequest<ServerInfoResponse>('/api/server-info');
      return res;
    } catch {
      return null;
    }
  }

  public async startPublicTunnel(): Promise<{
    publicUrl: string | null;
    publicWsUrl: string | null;
    tunnelStatus: 'stopped' | 'starting' | 'active' | 'error';
    tunnelError: string | null;
  } | null> {
    try {
      return await this.apiRequest('/api/tunnel/start', { method: 'POST' });
    } catch {
      return null;
    }
  }

  public async stopPublicTunnel(): Promise<boolean> {
    try {
      await this.apiRequest('/api/tunnel/stop', { method: 'POST' });
      return true;
    } catch {
      return false;
    }
  }

  public async adminResetAccounts(): Promise<{ ok: boolean; remainingUsers?: number }> {
    return this.apiRequest<{ ok: boolean; remainingUsers?: number }>('/api/admin/reset-accounts', {
      method: 'POST',
    });
  }

  public async adminFetchOverview(): Promise<{
    ok: boolean;
    stats: AdminOverviewStats;
    settings: AdminServerSettings;
    auditLogs: AdminAuditLog[];
  }> {
    return this.apiRequest('/api/admin/overview');
  }

  public async adminFetchUsers(): Promise<AdminUserRecord[]> {
    const res = await this.apiRequest<{ ok: true; users: AdminUserRecord[] }>('/api/admin/users');
    return res.users || [];
  }

  public async adminCreateUser(payload: {
    handle: string;
    displayName: string;
    password: string;
    rapidElo: number;
    isAdmin: boolean;
  }): Promise<OnlineUserSummary> {
    const res = await this.apiRequest<{ ok: true; user: OnlineUserSummary }>('/api/admin/users/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.user;
  }

  public async adminUpdateUserElo(
    userId: string,
    ratings: { bullet: number; blitz: number; rapid: number },
  ): Promise<OnlineUserSummary> {
    const res = await this.apiRequest<{ ok: true; user: OnlineUserSummary }>('/api/admin/users/update-elo', {
      method: 'POST',
      body: JSON.stringify({ userId, ...ratings }),
    });
    return res.user;
  }

  public async adminBanUser(userId: string, banned: boolean, reason = ''): Promise<OnlineUserSummary> {
    const res = await this.apiRequest<{ ok: true; user: OnlineUserSummary }>('/api/admin/users/ban', {
      method: 'POST',
      body: JSON.stringify({ userId, banned, reason }),
    });
    return res.user;
  }

  public async adminResetPassword(userId: string, newPassword: string): Promise<void> {
    await this.apiRequest('/api/admin/users/reset-password', {
      method: 'POST',
      body: JSON.stringify({ userId, newPassword }),
    });
  }

  public async adminToggleAdmin(userId: string, isAdmin: boolean): Promise<OnlineUserSummary> {
    const res = await this.apiRequest<{ ok: true; user: OnlineUserSummary }>('/api/admin/users/toggle-admin', {
      method: 'POST',
      body: JSON.stringify({ userId, isAdmin }),
    });
    return res.user;
  }

  public async adminDeleteUser(userId: string): Promise<void> {
    await this.apiRequest('/api/admin/users/delete', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  public async adminFetchRooms(): Promise<AdminRoomRecord[]> {
    const res = await this.apiRequest<{ ok: true; rooms: AdminRoomRecord[] }>('/api/admin/rooms');
    return res.rooms || [];
  }

  public async adminCloseRoom(roomId: string): Promise<void> {
    await this.apiRequest('/api/admin/rooms/close', {
      method: 'POST',
      body: JSON.stringify({ roomId }),
    });
  }

  public async adminBroadcast(message: string, pinBanner: boolean): Promise<AdminServerSettings> {
    const res = await this.apiRequest<{ ok: true; settings: AdminServerSettings }>('/api/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify({ message, pinBanner }),
    });
    return res.settings;
  }

  public async adminUpdateSettings(payload: Partial<AdminServerSettings>): Promise<AdminServerSettings> {
    const res = await this.apiRequest<{ ok: true; settings: AdminServerSettings }>('/api/admin/settings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.settings;
  }

  public async adminResetEloAll(): Promise<void> {
    await this.apiRequest('/api/admin/reset-elo-all', { method: 'POST' });
  }

  // ---- Real-time WebSocket Actions ----

  public updateProfile(username: string, flag?: string, bio?: string, avatar?: UserAvatar): void {
    this.authInfo = {
      username,
      flag: flag || this.authInfo.flag,
      avatar: avatar ?? this.authInfo.avatar,
    };
    this.send({ type: 'update_profile', username, flag, bio, avatar });
  }

  public searchUsers(query: string): void {
    this.send({ type: 'search_users', query });
  }

  public sendFriendRequest(target: string): void {
    this.send({ type: 'friend_request_send', target });
  }

  public respondFriendRequest(fromId: string, accept: boolean): void {
    this.send({ type: 'friend_request_respond', fromId, accept });
  }

  public removeFriend(friendId: string): void {
    this.send({ type: 'friend_remove', friendId });
  }

  public sendChallenge(
    toUserId: string,
    timeControlId: string,
    colorChoice: ColorChoice,
    isRated = true,
  ): void {
    this.send({ type: 'challenge_send', toUserId, timeControlId, colorChoice, isRated });
  }

  public respondChallenge(challengeId: string, accept: boolean): void {
    this.send({ type: 'challenge_respond', challengeId, accept });
  }

  public createRoom(
    timeControlId: string,
    colorChoice: ColorChoice,
    isPublic: boolean,
    isRated = true,
  ): void {
    this.send({ type: 'room_create', timeControlId, colorChoice, isPublic, isRated });
  }

  public joinRoom(roomCode: string): void {
    this.send({ type: 'room_join', roomCode });
  }

  public cancelRoom(roomCode?: string): void {
    this.send({ type: 'room_cancel', roomCode });
  }

  public joinQueue(timeControlId: string, isRated = true): void {
    this.send({ type: 'queue_join', timeControlId, isRated });
  }

  public leaveQueue(): void {
    this.send({ type: 'queue_leave' });
  }

  public sendMove(roomId: string, from: string, to: string, promotion?: PieceType): void {
    this.send({ type: 'game_move', roomId, from, to, promotion });
  }

  public resign(roomId: string): void {
    this.send({ type: 'game_resign', roomId });
  }

  public offerDraw(roomId: string): void {
    this.send({ type: 'game_offer_draw', roomId });
  }

  public respondDraw(roomId: string, accept: boolean): void {
    this.send({ type: 'game_respond_draw', roomId, accept });
  }

  public sendChat(roomId: string, text: string): void {
    this.send({ type: 'game_chat', roomId, text });
  }

  public requestRematch(roomId: string): void {
    this.send({ type: 'game_rematch_request', roomId });
  }

  public respondRematch(roomId: string, accept: boolean): void {
    this.send({ type: 'game_rematch_respond', roomId, accept });
  }
}

export const onlineClient = new OnlineClient();
