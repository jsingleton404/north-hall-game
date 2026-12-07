// Builds the single-file game from src/.
//   node build.mjs          -> dist/ (website) and android/app/src/main/assets/NorthHall.html
// The JavaScript files in src/js are joined in name order into one classic script,
// so they share one global scope exactly as before the split.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { build as esbuild } from 'esbuild';

const src = 'src';
const asset = name => 'data:image/webp;base64,' + readFileSync(join(src, 'assets', name)).toString('base64');
const files = readdirSync(join(src, 'js')).filter(f => f.endsWith('.js')).sort();
let js = files.map(f => readFileSync(join(src, 'js', f), 'utf8')).join('');
js = js.replace(/%%ASSET:([\w.-]+)%%/g, (_, name) => asset(name));
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
js = js.replaceAll('%%VERSION%%', version);
const css = readFileSync(join(src, 'styles.css'), 'utf8');
// The 3D engine (Three.js) is bundled separately and placed before the game script.
const bundled = await esbuild({ entryPoints: [join(src, '3d', 'school3d.js')], bundle: true, minify: true, format: 'iife', write: false, target: ['es2020'], legalComments: 'eof' });
const engine = bundled.outputFiles[0].text.replaceAll('</script', '<\\/script');
const shell = readFileSync(join(src, 'index.html'), 'utf8');
// Use functions as replacements so "$" sequences in the code are kept literally.
const html = shell.replace('/*@STYLES@*/', () => css).replace('<script>/*@SCRIPTS@*/</script>', () => '<script>' + engine + '</script><script>' + js + '</script>').replaceAll('%%VERSION%%', version);

mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
if (existsSync('public')) cpSync('public', 'dist', { recursive: true });
const androidAsset = 'android/app/src/main/assets';
if (existsSync('android')) {
  mkdirSync(androidAsset, { recursive: true });
  writeFileSync(join(androidAsset, 'NorthHall.html'), html);
  for (const page of ['terms.html', 'privacy.html', '_page.css']) cpSync(join('public', page), join(androidAsset, page));
}
console.log(`Built North Hall ${version}: ${files.length} scripts, ${(html.length / 1024).toFixed(0)} KB`);
