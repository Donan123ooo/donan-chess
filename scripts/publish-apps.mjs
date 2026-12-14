// Upload freshly built APK/EXE to the latest GitHub Release so
// /download/android and /download/windows always serve the current build.
// Usage: node scripts/publish-apps.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const files = ['dist-app/DonanChess-Android.apk', 'dist-app/DonanChess-Portable.exe'];
const missing = files.filter((f) => !fs.existsSync(f));
if (missing.length) {
  console.error('[publish-apps] Missing build output:', missing.join(', '));
  process.exit(1);
}

const tag = execFileSync('gh', ['release', 'view', '--json', 'tagName', '-q', '.tagName'], {
  encoding: 'utf8',
}).trim();
if (!tag) {
  console.error('[publish-apps] No GitHub release found. Create one first.');
  process.exit(1);
}

console.log(`[publish-apps] Uploading ${files.join(', ')} to release ${tag}...`);
execFileSync('gh', ['release', 'upload', tag, ...files, '--clobber'], { stdio: 'inherit' });
console.log('[publish-apps] Done.');
