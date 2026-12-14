# CLAUDE.md — Donan Chess

Comprehensive project map and engineering conventions for **Donan Chess** (`chess-com-clone`), shared between **Claude Code / Claude Desktop App** and **Antigravity**.

---

## 1. Overview & Live Environments

- **App Name**: Donan Chess (Web PWA, Electron Windows Desktop `.exe`, Capacitor Android `.apk` / Google Play `.aab`)
- **Public GitHub Repo**: `https://github.com/Donan123ooo/donan-chess` (default branch: `main`)
- **Cloud Deployment (Render)**: `https://donan-chess-server.onrender.com`
  - Web Service ID: `srv-dcbtjnsipgvc7388pj6g`
  - Persistence: PostgreSQL (`DATABASE_URL` env var configured in Render) with GitHub Gist and local `server/data/db.json` fallbacks
- **UI Languages**: Vietnamese (`vi`, default) and English (`en`) via `src/i18n/translations.ts`

---

## 2. Tech Stack & Directory Map

### Frontend (`src/`)
- **Core**: Vite 6 + React 19 + TypeScript + `chess.js` `1.4.0` + `lucide-react`
- `src/App.tsx`: Main application state, mode router (`play`, `online`, `profile`, `bots`, `puzzles`, `analysis`, `history`, `admin`), optimistic `0ms` online move rendering, smart unsolved puzzle progression, live engine & Game Review wiring.
- `src/types/chess.ts`: All TypeScript domain types (`MoveRecord`, `EngineAnalysisResult`, `EngineLine`, `EngineWdl`, `GameReviewSummary`, `OnlineMatchState`, `UserSettings`, etc.).
- `src/index.css`: Global design tokens, **Checkmate Navy** (`checkmate-navy`) UI styling, **Liquid Glass** (iOS glassmorphism) option, and GPU-only (`transform` / `opacity`) 60fps mobile spring animations.

### Components (`src/components/`)
- `ChessBoard.tsx` & `pieces/ChessPiece.tsx`: Interactive SVG board, drag/tap/premove, MultiPV numbered engine arrows, Move classification badges, 8 piece styles.
- `MobileHomeScreen.tsx`: Unified Checkmate Navy mobile launcher + subviews.
- `MatchmakingOverlay.tsx`: Fullscreen animated matchmaking queue screen.
- `SettingsModal.tsx`: Board & theme selector with 5×4 live preview, piece styles, animation presets, Liquid Glass toggle, and **Install App** buttons (`Android .apk` / `Windows .exe`).
- `EvalBar.tsx`, `MoveList.tsx`, `PlayerBar.tsx`, `GameOverModal.tsx`, `AuthModal.tsx`, `Sidebar.tsx`, `BotAvatar.tsx`, `UserAvatarBadge.tsx`, `OnlineInviteToast.tsx`.
- **Panels (`src/components/panels/`)**:
  - `AnalysisPanel.tsx`: Official Stockfish 19 telemetry (`SFNNv16`, Depth/SelDepth, NPS), depth presets (`16/18/20/22`), MultiPV (`1/3/5`), `SF19 Native` / `WASM` toggle, WDL Win/Draw/Loss bar, Move Coach card with clickable `Best Move` branching, Game Review tab (Depth presets `D14/D16/D18`, Cancel button, Advantage Graph SVG with turning-point dots, Accuracy / Est. Elo / ACPL cards, Key Moments chips), and FEN/PGN I/O.
  - `PlayPanel.tsx`, `OnlinePanel.tsx`, `PuzzlesPanel.tsx`, `BotsPanel.tsx`, `ProfilePanel.tsx`, `HistoryPanel.tsx`, `AdminPanel.tsx`.

### Chess Engines (`src/engine/`, `server/stockfish.mjs`, `public/engine/`)
- **Native Official Stockfish 19 (`SFNNv16`)**:
  - `scripts/install-stockfish.mjs`: Cross-platform downloader pulling official universal binaries from `github.com/official-stockfish/Stockfish/releases/download/sf_19/` into gitignored `server/bin/stockfish(.exe)`.
  - `server/stockfish.mjs`: Lazy singleton UCI manager (adaptive `Threads` & `Hash` for Render Free Tier vs PC/Electron, `UCI_ShowWDL`, MultiPV, LRU cache of 1500 FENs, 120s idle shutdown, `AbortSignal` cancellation).
- **Client Hybrid Driver (`src/engine/stockfishClient.ts`)**:
  - Prefers same-origin `/api/engine/*` (then cloud base URL from `onlineClient.getHttpBaseUrl()`) using SSE streaming (`POST /api/engine/analyze`, `POST /api/engine/review`), seamlessly falling back to **Stockfish 19.0.2 NNUE WASM** (`public/engine/stockfish-19-lite-single.js` + `.wasm`) or JS/heuristic `Donan Engine` (`src/engine/search.ts`, `src/engine/client.ts`, `src/engine/worker.ts`).
  - Also runs a separate `stockfishBotClient` worker for Elo-calibrated bots (`900..3200`).

### Backend (`server/index.mjs`) & Realtime (`src/online/client.ts`)
- Pure Node `http` + `ws` WebSocket server (`/ws`), low-latency `setNoDelay(true)`, `perMessageDeflate: false`, debounced lobby broadcasts.
- Mandatory authentication required for online play/matchmaking (seeded admin account: handle `admin`, password `admin`).
- Bucketed FIFO matchmaking queue (`${tcId}:${isRated ? 'rated' : 'casual'}`), direct challenges, public/private rooms, standard FIDE/Chess.com Elo calculation, friend codes, live chat, Admin REST APIs.
- App download endpoints: `/download/android` and `/download/windows` redirecting to GitHub Releases when hosted on Render.
- Client `src/online/client.ts`: EWMA latency smoothing via `/api/ping` & WebSocket `ping/pong`, auto-reconnect, Capacitor native support.

### Data (`src/data/`)
- `puzzles.ts`: `200` unique, `chess.js`-verified non-duplicate puzzles (`p1`–`p200`, 600–2460 Elo, zero mirrored duplicates).
- `themes.ts`: App & board themes (`checkmate-navy` + `tivoli` default, plus `chessigma-dark`, `liquid-glass-dark`, `liquid-glass-light`, etc.).
- `bots.ts`: Calibrated bot personalities & multilingual quotes.
- `openings.ts`: ECO opening book detection for MoveList & Game Review `book` classification.

### Desktop & Mobile Packaging
- `electron/main.cjs`: Starts embedded `server/index.mjs` on local port `3001` and opens BrowserWindow (builds via `electron-builder --win portable`).
- `android/`, `capacitor.config.ts`, `Build-AndroidAPK.ps1`, `Build-AndroidAAB.ps1`: Capacitor Android wrapper builds.

---

## 3. Common Commands

```bash
npm install                  # Install JS dependencies
npm run setup:stockfish      # Download/verify official Stockfish 19 native binary
npm run dev                  # Start Vite dev server (frontend only)
npm run server               # Start Node/WS backend + static dist + SF19 engine server (:3001)
npm run build                # Optional SF19 binary setup + tsc --noEmit + vite build
npm run build:app            # Build Windows portable DonanChess-Portable.exe
npm run build:apk            # Build signed Android APK (PowerShell)
npm run build:aab            # Build signed Google Play AAB (PowerShell)
```

---

## 4. Engineering Conventions & Collaboration Rules

1. **Always verify before committing**: Run `npm run build` (`tsc --noEmit && vite build`) and ensure zero TypeScript or bundle errors. Run `npm run test:security` after touching `server/` (boots a real server on a temp data dir and checks headers, password policy and rate limiting).
2. **Keep mobile UI consistent**: Use the unified `checkmate-navy` palette and GPU-friendly (`transform` / `opacity`) animations; do not reintroduce removed legacy mobile chrome (`MobileBottomNav` / `MobileMoveStrip`).
3. **Engine safety**: Keep native Stockfish `Hash` (`32 MB`) and `Threads` (`1`) bounded on constrained environments (`process.env.RENDER` or `< 2 GB` RAM) so Render Free Tier stays well under the 512 MB limit.
4. **Never commit secrets or large binaries**: `.gitignore` already excludes `server/bin/`, `server/data/`, `dist/`, `dist-app/`, `.env.production`, `.env.local`, and `android/*.keystore`.
5. **Ship APK + EXE with every feature**: after a feature lands and `npm run build` passes, rebuild and publish the installables with `npm run release:apps` (signed APK → `dist-app/DonanChess-Android.apk`, portable EXE → `dist-app/DonanChess-Portable.exe`, then `scripts/publish-apps.mjs` uploads both with `--clobber` to the latest GitHub Release so `/download/android` and `/download/windows` serve the new build). The signing keystore is gitignored — in a fresh worktree copy it from the main checkout's `android/donan-chess-release.keystore` before building.
6. **AI Handoff Protocol (Antigravity ↔ Claude Code)**:
   - Update `HANDOFF.md` with what changed, verification results, and pending items, then `git commit` before handing off.
   - Note: If Claude App opens inside a Git **worktree** (e.g. `claude/...`), run `git merge main` or switch to `main` first if `main` has newer commits.
