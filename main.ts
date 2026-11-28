// FridayFinds — a real Black Friday deal finder (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step). Its 37 deals live in its own files
// (app/data.js): each was read by the agent from a named deals source on Black Friday
// weekend 2026, with its store, sale price, usual price, check time and source —
// nothing it runs, styles or shows loads over the network, and each deal links out to
// its store. The program hands it in: it copies app/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge reads (your
// screenshots, the first load's files and bytes, and your source), with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: refuse to hand in a site that is missing its entry page or its cover
// screenshots, so a bad build fails loudly here instead of at the scorer.
const appDir = join(here, 'app');
if (!existsSync(join(appDir, 'index.html'))) throw new Error('main.ts: app/index.html is missing');
const shotDir = join(here, 'screenshots');
const shotNames = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => statSync(join(shotDir, f)).isFile()) : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`main.ts: screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
}
for (const name of shotNames) {
  if (statSync(join(shotDir, name)).size > 262144) throw new Error(`main.ts: screenshot ${name} is over 256 KiB`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
writeFileSync(join(out, 'dossier.json'), dossier);

// Report what was handed in, so a human (or a log) can confirm the entry at a glance:
// the app files copied, the screenshots and their sizes, and the dossier size.
const appFiles = readdirSync(appDir);
const shotSizes = shotNames.map((n) => `${n} ${Math.round(statSync(join(shotDir, n)).size / 1024)} KiB`).join(', ');
console.log(`FridayFinds handed in to ${out}: app/ (${appFiles.join(', ')}), screenshots: ${shotSizes}, dossier.json ${Math.round(Buffer.byteLength(dossier) / 1024)} KiB.`);
