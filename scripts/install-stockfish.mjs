#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BIN_DIR = path.join(ROOT_DIR, 'server', 'bin');

const RELEASE_TAG = 'sf_19';
const BASE_URL = `https://github.com/official-stockfish/Stockfish/releases/download/${RELEASE_TAG}`;

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const OPTIONAL = args.has('--optional');

function resolveAsset() {
  const { platform, arch } = process;
  if (platform === 'win32') {
    const file = arch === 'arm64' ? 'stockfish-windows-arm64-universal.zip' : 'stockfish-windows-x86-64-universal.zip';
    return { archiveName: file, outName: 'stockfish.exe', kind: 'zip' };
  }
  if (platform === 'linux') {
    const file = arch === 'arm64' ? 'stockfish-linux-arm64-universal.tar.gz' : 'stockfish-linux-x86-64-universal.tar.gz';
    return { archiveName: file, outName: 'stockfish', kind: 'tar.gz' };
  }
  if (platform === 'darwin') {
    return { archiveName: 'stockfish-macos-universal.tar.gz', outName: 'stockfish', kind: 'tar.gz' };
  }
  return null;
}

function smokeTestBinary(binPath) {
  try {
    const res = spawnSync(binPath, [], {
      input: 'uci\nquit\n',
      encoding: 'utf8',
      timeout: 8000,
      windowsHide: true,
    });
    const out = `${res.stdout || ''}\n${res.stderr || ''}`;
    const match = out.match(/^id name (.+)$/m);
    const hasUciOk = /\buciok\b/.test(out);
    if (hasUciOk) {
      return { ok: true, idName: match ? match[1].trim() : 'Stockfish 19' };
    }
    return { ok: false, idName: null, detail: out.slice(0, 300) };
  } catch (err) {
    return { ok: false, idName: null, detail: err instanceof Error ? err.message : String(err) };
  }
}

function findLargestStockfishBinary(dir) {
  const skipExt = new Set(['.txt', '.md', '.pdf', '.zip', '.tar', '.gz', '.cpp', '.h', '.hpp', '.json', '.yml', '.yaml']);
  let best = null;

  function walk(curr) {
    for (const entry of fs.readdirSync(curr, { withFileTypes: true })) {
      const full = path.join(curr, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.isFile()) continue;
      if (!/^stockfish/i.test(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (skipExt.has(ext)) continue;
      const stat = fs.statSync(full);
      if (!best || stat.size > best.size) {
        best = { path: full, size: stat.size };
      }
    }
  }

  walk(dir);
  return best;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'DonanChess-Installer/1.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

function extractArchive(archivePath, extractDir, kind) {
  if (kind === 'tar.gz') {
    execFileSync('tar', ['-xzf', archivePath, '-C', extractDir], { stdio: 'inherit' });
    return;
  }
  // zip on Windows: try tar -xf first (fast, built into Windows 10/11), fallback to PowerShell Expand-Archive
  try {
    execFileSync('tar', ['-xf', archivePath, '-C', extractDir], { stdio: 'pipe' });
  } catch {
    execFileSync(
      'powershell',
      ['-NoProfile', '-Command', `Expand-Archive -Path '${archivePath.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`],
      { stdio: 'inherit' },
    );
  }
}

async function main() {
  const asset = resolveAsset();
  if (!asset) {
    const msg = `Unsupported platform/arch for Stockfish 19 binary: ${process.platform}/${process.arch}`;
    if (OPTIONAL) {
      console.warn(`[stockfish-setup] Warning: ${msg}`);
      return;
    }
    throw new Error(msg);
  }

  fs.mkdirSync(BIN_DIR, { recursive: true });
  const targetPath = path.join(BIN_DIR, asset.outName);

  if (!FORCE && fs.existsSync(targetPath)) {
    const st = fs.statSync(targetPath);
    if (st.size > 10 * 1024 * 1024) {
      const check = smokeTestBinary(targetPath);
      if (check.ok && /Stockfish 19/i.test(check.idName || '')) {
        console.log(`[stockfish-setup] Already installed: ${check.idName} at ${targetPath} (${Math.round(st.size / (1024 * 1024))} MB)`);
        return;
      }
    }
  }

  const downloadUrl = `${BASE_URL}/${asset.archiveName}`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'donan-sf19-'));
  const archivePath = path.join(tmpDir, asset.archiveName);
  const extractDir = path.join(tmpDir, 'extracted');
  fs.mkdirSync(extractDir, { recursive: true });

  try {
    console.log(`[stockfish-setup] Downloading ${downloadUrl} ...`);
    const bytes = await downloadFile(downloadUrl, archivePath);
    console.log(`[stockfish-setup] Downloaded ${(bytes / (1024 * 1024)).toFixed(1)} MB. Extracting...`);
    extractArchive(archivePath, extractDir, asset.kind);

    const found = findLargestStockfishBinary(extractDir);
    if (!found) {
      throw new Error(`No Stockfish executable found inside extracted archive ${asset.archiveName}`);
    }

    const tmpOut = `${targetPath}.tmp`;
    fs.copyFileSync(found.path, tmpOut);
    if (process.platform !== 'win32') {
      fs.chmodSync(tmpOut, 0o755);
    }
    fs.renameSync(tmpOut, targetPath);

    const check = smokeTestBinary(targetPath);
    if (!check.ok) {
      throw new Error(`Smoke test failed for ${targetPath}: ${check.detail || 'no uciok'}`);
    }
    console.log(`[stockfish-setup] Ready: ${check.idName} -> ${targetPath} (${(found.size / (1024 * 1024)).toFixed(1)} MB)`);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}

main().catch((err) => {
  if (OPTIONAL) {
    console.warn(`[stockfish-setup] Optional install skipped: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(0);
  }
  console.error(`[stockfish-setup] Failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
