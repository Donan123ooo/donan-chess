# HANDOFF.md — Current Project State

- **Last Updated**: `2026-12-14`
- **Last Edited By**: Claude Code
- **Git Branch / HEAD**: `main` (claude worktree branch pushed as `HEAD:main`; latest commits: `eb45c98` UI polish, plus full Aurora redesign)
- **GitHub Remote**: `https://github.com/Donan123ooo/donan-chess`
- **Production URL**: `https://donan-chess-server.onrender.com` (Render Service `srv-dcbtjnsipgvc7388pj6g`)

---

## 1. Recently Completed Work

1. **Full UI redesign — "Donan Aurora" theme + new mobile home**:
   - New default app theme `aurora` (`src/data/themes.ts`, `AppThemeId` in `src/types/chess.ts`): deep ink backgrounds (`#0a0f16`…`#172834`) with mint/teal accents (`#34d399`, `#5eead4`, `#a7f3d0`). `src/utils/storage.ts` defaults to it and force-migrates existing saves (key `donan_aurora_default_v3`); board theme defaults to `tivoli`.
   - `src/index.css` (and inline colors across `App.tsx`, `Sidebar.tsx`, `MobileHomeScreen.tsx`, `MatchmakingOverlay.tsx`, `PlayerBar.tsx`, `SettingsModal.tsx`, `OnlinePanel.tsx`, `AnalysisPanel.tsx`): navy/light-blue palette replaced with ink + mint; desktop shell gets aurora glows, rounded/ported board stage, deeper panel shadows; sidebar brand stacked `DONAN / CHESS`; nav icons use `currentColor`.
   - Mobile home rebuilt (`mh2-*` block in `src/index.css`, JSX in `MobileHomeScreen.tsx`): profile chip + tool row, compact crest hero, single mint "Chơi Trực tuyến" CTA, 3-tile grid (bots / puzzles / friends), learning card, ghost bottom buttons pinned to the bottom edge, faint chessboard watermark filling the tall-screen gap. Sub-views and learning flow unchanged.
   - Verified in browser at `375x812` (mobile) and earlier at `1280x800` (desktop).
   - Post-verification fixes: `index.html` body inline style, `<meta name="theme-color">` and `public/manifest.webmanifest` splash colors changed from chess.com brown (`#302e2b`/`#262522`) to ink `#0a0f16`; remaining navy inline colors in `SettingsModal.tsx` recolored to ink/mint; learning-card owl mascot recolored mint.
2. **UI polish pass — mobile home + desktop shell**:
   - Mobile home (`src/index.css`): gold primary CTA tile ("Chơi trực tuyến"), icon chips on action tiles, pill-style stats strip, refined gradients/inner highlights on tiles, learning card and bottom buttons, ambient background glow.
   - Desktop: board gets rounded corners + depth shadow, right panel deeper shadow, sidebar brand stacked as `DONAN / CHESS` (no more ellipsis truncation), ambient glow behind the board stage.
   - Accessibility: `:focus-visible` accent outline on all buttons/links.
   - Verified in browser at `1280x800` (desktop) and `375x812` (mobile).
3. **Upgraded Analysis & Game Review to Official Stockfish 19 (`SFNNv16`)** (`5546ff6`, `724d1c1`):
   - Added `scripts/install-stockfish.mjs` (fetches official universal `sf_19` binary from `github.com/official-stockfish/Stockfish/releases/download/sf_19/`) and wired `install-stockfish.mjs --optional` into `npm run build` and `render.yaml` so Render Linux automatically installs Stockfish 19 during deploy.
   - Added `server/stockfish.mjs` + `/api/engine/status`, `/api/engine/analyze` (SSE/JSON), and `/api/engine/review` (SSE MultiPV=2) in `server/index.mjs`.
   - Updated offline browser fallback `public/engine/stockfish-19-lite-single.js` + `.wasm` to `v19.0.2`.
   - Upgraded `src/engine/stockfishClient.ts` (same-origin native SSE priority + automatic WASM fallback + client LRU cache), `src/engine/search.ts` (`estimateGameElo`, `secondBestWhiteCp` Great-move detection), `src/types/chess.ts`, `src/i18n/translations.ts`, `src/App.tsx`, and `src/components/panels/AnalysisPanel.tsx` (SF19 telemetry, Depth/MultiPV/Engine toggles, WDL bar, Move Coach + `Best` branching button, Est. Elo, ACPL, Key Moments, Advantage Graph turning-point dots).
4. **Prior Verified Milestones** (all on `main`):
   - Checkmate Mobile UI (`MobileHomeScreen.tsx`, `SettingsModal.tsx`, `MatchmakingOverlay.tsx`, `PlayerBar.tsx`, `GameOverModal.tsx`), 60fps GPU mobile animations (`src/index.css`).
   - 2-player real-time online matchmaking (`server/index.mjs`), optimistic `0ms` move rendering (`src/App.tsx`), EWMA ping telemetry (`src/online/client.ts`).
   - 200 unique, `chess.js`-verified puzzles (`src/data/puzzles.ts`).
   - App download endpoints (`/download/android`, `/download/windows`) + Admin panel (`AdminPanel.tsx`).

---

## 2. Verification Status

- `npm run build` (`tsc --noEmit && vite build`): **Passing** (exit 0) after the Aurora redesign (only the pre-existing >500 kB chunk warning).
- UI redesign verified in browser: new mobile home at `375x812`, desktop shell at `1280x800`, no layout regressions.
- Local `http://127.0.0.1:3001` API & Browser UI (desktop `1280x800`): **Verified passing** — `Stockfish 19 • SFNNv16` connects at `D20/33 • 3.10M n/s`, D16 Game Review completes cleanly, Key Moments & `Best Move` branching work with 0 console errors.
- Local Windows `server/bin/stockfish.exe` (98.3 MB, `Stockfish 19`) is installed locally and properly gitignored.
- **Pending Verification on Cloud**:
  - **Still not live (2026-12-14)**: after pushing the empty commit `e6866b9` to `main`, `/api/engine/status` kept returning the SPA HTML for ~20 minutes (health check `/api/health` was already OK on the old build). Render is either not auto-deploying or the build is failing — inspect **Events / Build Logs** on Render Dashboard (`srv-dcbtjnsipgvc7388pj6g`). Expected result once fixed: `{ ok: true, available: true, engineName: "Stockfish 19" }`.
  - Note: `install-stockfish.mjs` re-downloads the ~78 MB archive on every build (no cache check), which lengthens Render builds.

---

## 3. Recommended Next Steps (Optional / As Requested by User)

1. Verify `https://donan-chess-server.onrender.com/api/engine/status` returns live JSON `available: true`, `engineName: "Stockfish 19"` (watch Render memory stays within Free Tier 512 MB; currently capped at `Threads=1`, `Hash=32 MB` on Render).
2. *(If requested)* Rebuild Windows `DonanChess-Portable.exe` (`npm run build:app`) / Android `DonanChess-Android.apk` (`npm run build:apk`) and upload a new GitHub Release so downloadable apps include the upgraded Stockfish 19 Analysis UI + `server/bin/stockfish(.exe)`.
3. *(If requested)* Migrate Render Web Service + PostgreSQL from Oregon to Singapore for ~35–65ms latency in Vietnam.
