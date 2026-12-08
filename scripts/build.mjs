// `npm run build`: builds the static site into dist/ (or --out <dir>) from the
// project at --root <dir> (default: this repository). Exit 0 on success, 1 on error.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, BuildFailure } from '../src/build.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = { root: repoRoot, outDir: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') opts.root = path.resolve(argv[(i += 1)]);
    else if (argv[i] === '--out') opts.outDir = path.resolve(argv[(i += 1)]);
  }
  opts.outDir ??= path.join(opts.root, 'dist');
  return opts;
}

const { root, outDir } = parseArgs(process.argv.slice(2));
try {
  const result = build({ root, outDir });
  const rel = path.relative(root, result.outDir);
  const shown = !rel ? '.' : rel.startsWith('..') ? result.outDir : rel;
  console.log(`Built ${shown}/ for ${result.baseUrl}: ${result.pageCount} pages, sitemap.xml, robots.txt, _headers.`);
  console.log(`Published URLs: ${result.publishedCount} of ${result.publishedCount} generated.`);
  for (const note of result.notes) console.log(note);
  process.exitCode = 0;
} catch (err) {
  console.error('Build failed:');
  if (err instanceof BuildFailure) for (const e of err.errors) console.error(e.format());
  else console.error(err && err.message ? err.message : String(err));
  console.error('dist/ was left unchanged.');
  process.exitCode = 1;
}
