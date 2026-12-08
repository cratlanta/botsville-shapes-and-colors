'use strict';
// Plays the real game page (index.html + game.js) inside jsdom, a pretend browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function openGame(opts) {
  const reduceMotion = !opts || opts.reduceMotion !== false;
  // Load the page without running its <script> tags, then run them ourselves
  // with a few browser features that jsdom lacks (sound, scrolling) faked.
  const dom = new JSDOM(read('index.html').replace(/<script[^>]*><\/script>/g, ''), {
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  const w = dom.window;
  w.scrollTo = () => {};
  w.matchMedia = () => ({ matches: reduceMotion });
  const played = [];
  w.Audio = function () {
    this.pause = () => {};
    this.play = () => { played.push(this.src); return Promise.resolve(); };
  };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(read('audio/present.json'))) });
  w.eval(read('game-logic.js'));
  w.eval(read('game.js'));
  return { w, d: w.document, played };
}

const visible = (d) => ['start', 'play', 'done'].filter((id) => !d.getElementById(id).hidden);

// Works out the right picture from the question and the picture names,
// the same way a child would, without peeking at any hidden answer.
function rightButton(d) {
  const prompt = d.getElementById('promptText').textContent;
  const m = prompt.match(/^Tap the (\w+)(?: (\w+))?\.$/);
  const buttons = [...d.querySelectorAll('#choices .choice')];
  const matches = (label) => {
    if (m[2] === 'shape') return label.startsWith(m[1] + ' ');
    if (m[2]) return label === m[1] + ' ' + m[2];
    return label.endsWith(' ' + m[1]);
  };
  const found = buttons.filter((b) => matches(b.getAttribute('aria-label')));
  assert.equal(found.length, 1, `exactly one picture should match "${prompt}"`);
  return found[0];
}

test('the game starts on the start screen', () => {
  const { d } = openGame();
  assert.deepEqual(visible(d), ['start']);
  assert.equal(d.querySelectorAll('.mode').length, 2);
});

test('Easy shows 3 pictures and Big Kid shows 4', () => {
  for (const [mode, count] of [['easy', 3], ['big', 4]]) {
    const { d } = openGame();
    d.querySelector(`[data-mode="${mode}"]`).click();
    assert.deepEqual(visible(d), ['play']);
    assert.equal(d.querySelectorAll('#choices .choice').length, count);
    assert.equal(d.getElementById('count').textContent, '1 / 6');
  }
});

test('the play screen has a main heading', () => {
  const { d } = openGame();
  const h1 = d.querySelector('#play h1');
  assert.ok(h1, 'play screen needs an h1');
  assert.ok(h1.textContent.trim().length > 0);
  assert.equal(d.getElementById('play').getAttribute('aria-labelledby'), h1.id);
});

test('no debug hook and no answer left on the page', () => {
  const { w, d } = openGame();
  d.querySelector('[data-mode="easy"]').click();
  assert.equal(w.__shapesGame, undefined);
  assert.equal(d.querySelectorAll('[data-answer], [data-ok]').length, 0);
});

test('a wrong tap says try again, disables that picture, and keeps the question', () => {
  const { d } = openGame();
  d.querySelector('[data-mode="easy"]').click();
  const right = rightButton(d);
  const wrong = [...d.querySelectorAll('#choices .choice')].find((b) => b !== right);
  const prompt = d.getElementById('promptText').textContent;
  wrong.click();
  assert.ok(wrong.disabled);
  assert.match(d.getElementById('oops').textContent, /Try again|Look one more time/);
  assert.equal(d.getElementById('after').hidden, true);
  assert.equal(d.getElementById('promptText').textContent, prompt);
});

test('a right tap cheers, locks the others and shows Next', () => {
  const { d } = openGame();
  d.querySelector('[data-mode="easy"]').click();
  const right = rightButton(d);
  right.click();
  assert.match(d.getElementById('praise').textContent, /!$/);
  assert.equal(d.getElementById('after').hidden, false);
  const others = [...d.querySelectorAll('#choices .choice')].filter((b) => b !== right);
  assert.ok(others.every((b) => b.disabled));
  assert.equal(d.getElementById('next').textContent.trim().startsWith('Next'), true);
});

for (const mode of ['easy', 'big']) {
  test(`a full ${mode} round ends on the prize screen, and play again starts fresh`, async () => {
    const { d, played } = openGame();
    d.querySelector(`[data-mode="${mode}"]`).click();
    for (let q = 1; q <= 6; q++) {
      assert.equal(d.getElementById('count').textContent, `${q} / 6`);
      rightButton(d).click();
      if (q === 6) assert.match(d.getElementById('next').textContent, /See my prize/);
      d.getElementById('next').click();
    }
    assert.deepEqual(visible(d), ['done']);
    assert.equal(d.querySelectorAll('#confetti i').length, 0, 'no confetti when the device asks for less motion');
    d.getElementById('again').click();
    assert.deepEqual(visible(d), ['play']);
    assert.equal(d.getElementById('count').textContent, '1 / 6');
    await new Promise((resolve) => setTimeout(resolve, 20)); // clips start after the clip list loads
    assert.ok(played.length > 0, 'voice clips were asked to play');
    assert.ok(played.every((src) => /^audio\/[\w-]+\.mp3$/.test(src)), 'only the game\'s own clips play: ' + played[0]);
  });
}

test('confetti falls on the prize screen unless the device asks for less motion', () => {
  const { d } = openGame({ reduceMotion: false });
  d.querySelector('[data-mode="easy"]').click();
  for (let q = 0; q < 6; q++) { rightButton(d).click(); d.getElementById('next').click(); }
  assert.equal(d.querySelectorAll('#confetti i').length, 40);
});

test('the home button goes back to the start screen', () => {
  const { d } = openGame();
  d.querySelector('[data-mode="big"]').click();
  d.getElementById('home').click();
  assert.deepEqual(visible(d), ['start']);
});

test('the page only uses its own files (no outside scripts, fonts or trackers)', () => {
  const html = read('index.html') + read('game.css') + read('game.js') + read('game-logic.js');
  const { d } = openGame();
  for (const el of d.querySelectorAll('script[src], link[href], img[src]')) {
    const ref = el.getAttribute('src') || el.getAttribute('href');
    assert.ok(!/^(https?:)?\/\//.test(ref), `outside file loaded: ${ref}`);
    assert.ok(fs.existsSync(path.join(root, ref)), `missing file: ${ref}`);
  }
  assert.ok(!/localStorage|sessionStorage|document\.cookie|XMLHttpRequest|gtag|analytics/i.test(html.replace(/no analytics/gi, '')),
    'no storage, cookies or tracking code');
});
