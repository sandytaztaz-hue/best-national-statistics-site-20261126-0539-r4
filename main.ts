// Korea in Numbers — the hand-in program for the make.fun bounty
// best-national-statistics-site-20261126-0539.
//
// Copies app/ and screenshots/ from beside this file into the output
// directory (MAKEFUN_OUTPUT_DIR when set, otherwise /output), then writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
//
// The output directory itself is never deleted: it is created when
// missing, and only its known children (app/, screenshots/, dossier.json)
// are cleared before copying. That keeps the program working when the
// output directory is a mounted volume. Running it twice writes
// byte-identical output.
import { buildDossier } from './vendor/makefun-frontend.ts';
import {
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function clearKnownChildren(dir: string): void {
  for (const child of ['app', 'screenshots', 'dossier.json']) {
    const target = join(dir, child);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
clearKnownChildren(outDir);
copyTree('app');
copyTree('screenshots');

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
