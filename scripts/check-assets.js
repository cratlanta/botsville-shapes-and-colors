// Checks that every file the game points to actually exists.
// No dependencies. Run: npm run check:assets  (exit code 0 = all good)
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const problems = [];
const exists = (rel) => fs.existsSync(path.join(root, rel));

// 1. Local files named in index.html (src= and href=, not web links or in-page anchors)
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const ref = m[1];
  if (/^(https?:|mailto:|data:|#)/.test(ref)) continue;
  if (!exists(ref.split('#')[0].split('?')[0])) problems.push('index.html points to a missing file: ' + ref);
}

// 2. Local files named in game.css (url(...))
const css = fs.readFileSync(path.join(root, 'game.css'), 'utf8');
for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
  const ref = m[1];
  if (/^(https?:|data:|#)/.test(ref)) continue;
  if (!exists(ref)) problems.push('game.css points to a missing file: ' + ref);
}

// 3. Every voice clip in audio/present.json exists, and no clip is left out of the list
const listed = JSON.parse(fs.readFileSync(path.join(root, 'audio', 'present.json'), 'utf8'));
for (const name of listed) {
  if (!exists('audio/' + name + '.mp3')) problems.push('audio/present.json lists a missing clip: ' + name);
}
const onDisk = fs.readdirSync(path.join(root, 'audio')).filter((f) => f.endsWith('.mp3')).map((f) => f.replace(/\.mp3$/, ''));
for (const name of onDisk) {
  if (!listed.includes(name)) problems.push('audio/' + name + '.mp3 is not in audio/present.json');
}

// 4. The license files the README promises
for (const f of ['LICENSE', 'LICENSE-ASSETS.md', 'README.md']) {
  if (!exists(f)) problems.push('missing ' + f);
}

if (problems.length) {
  console.error('Asset check FAILED:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('Asset check passed: ' + listed.length + ' voice clips listed and present, index.html and game.css links all resolve.');
