# HANDOFF.md — Current Project State

- **Last Updated**: `2026-12-14`
- **Last Edited By**: Antigravity
- **Git Branch / HEAD**: `main` (includes commits up to `724d1c1`, plus `CLAUDE.md` & `HANDOFF.md`)
- **GitHub Remote**: `https://github.com/Donan123ooo/donan-chess`
- **Production URL**: `https://donan-chess-server.onrender.com` (Render Service `srv-dcbtjnsipgvc7388pj6g`)

---

## 1. Recently Completed Work

1. **Upgraded Analysis & Game Review to Official Stockfish 19 (`SFNNv16`)** (`5546ff6`, `724d1c1`):
   - Added `scripts/install-stockfish.mjs` (fetches official universal `sf_19` binary from `github.com/official-stockfish/Stockfish/releases/download/sf_19/`) and wired `install-stockfish.mjs --optional` into `npm run build` and `render.yaml` so Render Linux automatically installs Stockfish 19 during deploy.
   - Added `server/stockfish.mjs` + `/api/engine/status`, `/api/engine/analyze` (SSE/JSON), and `/api/engine/review` (SSE MultiPV=2) in `server/index.mjs`.
   - Updated offline browser fallback `public/engine/stockfish-19-lite-single.js` + `.wasm` to `v19.0.2`.
   - Upgraded `src/engine/stockfishClient.ts` (same-origin native SSE priority + automatic WASM fallback + client LRU cache), `src/engine/search.ts` (`estimateGameElo`, `secondBestWhiteCp` Great-move detection), `src/types/chess.ts`, `src/i18n/translations.ts`, `src/App.tsx`, and `src/components/panels/AnalysisPanel.tsx` (SF19 telemetry, Depth/MultiPV/Engine toggles, WDL bar, Move Coach + `Best` branching button, Est. Elo, ACPL, Key Moments, Advantage Graph turning-point dots).
2. **Prior Verified Milestones** (all on `main`):
   - Checkmate Mobile UI (`MobileHomeScreen.tsx`, `SettingsModal.tsx`, `MatchmakingOverlay.tsx`, `PlayerBar.tsx`, `GameOverModal.tsx`), 60fps GPU mobile animations (`src/index.css`).
   - 2-player real-time online matchmaking (`server/index.mjs`), optimistic `0ms` move rendering (`src/App.tsx`), EWMA ping telemetry (`src/online/client.ts`).
   - 200 unique, `chess.js`-verified puzzles (`src/data/puzzles.ts`).
   - App download endpoints (`/download/android`, `/download/windows`) + Admin panel (`AdminPanel.tsx`).

---

## 2. Verification Status

- `npm run build` (`tsc --noEmit && vite build`): **Passing** (exit 0).
- Local `http://127.0.0.1:3001` API & Browser UI (desktop `1280x800`): **Verified passing** — `Stockfish 19 • SFNNv16` connects at `D20/33 • 3.10M n/s`, D16 Game Review completes cleanly, Key Moments & `Best Move` branching work with 0 console errors.
- Local Windows `server/bin/stockfish.exe` (98.3 MB, `Stockfish 19`) is installed locally and properly gitignored.
- **Pending Verification on Cloud**:
  - Check whether Render (`https://donan-chess-server.onrender.com/api/engine/status`) has finished building commit `724d1c1` and returns `{ ok: true, available: true, engineName: "Stockfish 19" }`. If Render is still serving the pre-`5546ff6` HTML fallback, trigger **Manual Deploy → Deploy latest commit** on Render Dashboard (`srv-dcbtjnsipgvc7388pj6g`) and inspect the build logs.

---

## 3. Recommended Next Steps (Optional / As Requested by User)

1. Verify `https://donan-chess-server.onrender.com/api/engine/status` returns live JSON `available: true`, `engineName: "Stockfish 19"` (watch Render memory stays within Free Tier 512 MB; currently capped at `Threads=1`, `Hash=32 MB` on Render).
2. *(If requested)* Rebuild Windows `DonanChess-Portable.exe` (`npm run build:app`) / Android `DonanChess-Android.apk` (`npm run build:apk`) and upload a new GitHub Release so downloadable apps include the upgraded Stockfish 19 Analysis UI + `server/bin/stockfish(.exe)`.
3. *(If requested)* Migrate Render Web Service + PostgreSQL from Oregon to Singapore for ~35–65ms latency in Vietnam.
