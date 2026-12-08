'use strict';
// Tests for the game rules in game-logic.js. No browser needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../game-logic.js');

// A small repeatable "random" number maker, so a failing test can be replayed.
function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('there are 6 shapes and 6 colors, none repeated', () => {
  assert.equal(L.SHAPES.length, 6);
  assert.equal(L.COLORS.length, 6);
  assert.equal(new Set(L.SHAPES).size, 6);
  assert.equal(new Set(L.COLORS).size, 6);
});

test('a round has 6 questions and each level has the right number of pictures', () => {
  for (const [mode, pictures] of [['easy', 3], ['big', 4]]) {
    const qs = L.makeQuestions(mode, seeded(1));
    assert.equal(qs.length, L.ROUND);
    for (const q of qs) assert.equal(q.opts.length, pictures, mode);
  }
});

test('each level asks its questions in the planned order', () => {
  for (const mode of ['easy', 'big']) {
    const kinds = L.makeQuestions(mode, seeded(7)).map((q) => q.kind);
    assert.deepEqual(kinds, L.KINDS[mode]);
  }
});

test('every question has exactly one right picture, and it matches what was asked', () => {
  for (let seed = 1; seed <= 300; seed++) {
    for (const mode of ['easy', 'big']) {
      for (const q of L.makeQuestions(mode, seeded(seed))) {
        const right = q.opts.filter((o) => o.ok);
        assert.equal(right.length, 1, `seed ${seed} ${mode} ${q.prompt}`);
        assert.equal(right[0].shape, q.ansShape);
        assert.equal(right[0].color, q.ansColor);
      }
    }
  }
});

test('wrong pictures never match the question, and pictures are never repeated', () => {
  for (let seed = 1; seed <= 300; seed++) {
    for (const mode of ['easy', 'big']) {
      for (const q of L.makeQuestions(mode, seeded(seed))) {
        const seen = new Set();
        for (const o of q.opts) {
          const key = o.color + ' ' + o.shape;
          assert.ok(!seen.has(key), `repeat ${key} in ${q.prompt}`);
          seen.add(key);
          if (o.ok) continue;
          if (q.kind === 'both') assert.ok(!(o.shape === q.ansShape && o.color === q.ansColor));
          if (q.kind === 'shape') assert.notEqual(o.shape, q.ansShape);
          if (q.kind === 'color') assert.notEqual(o.color, q.ansColor);
        }
      }
    }
  }
});

test('the same random numbers give the same round', () => {
  assert.deepEqual(L.makeQuestions('easy', seeded(42)), L.makeQuestions('easy', seeded(42)));
});

test('question wording reads naturally', () => {
  assert.equal(L.promptText('both', 'circle', 'red'), 'Tap the red circle.');
  assert.equal(L.promptText('shape', 'star', 'blue'), 'Tap the star.');
  assert.equal(L.promptText('color', 'star', 'blue'), 'Tap the blue shape.');
});

test('praise repeats what the child found', () => {
  assert.equal(L.praiseText(1, 'Tap the red circle.'), 'You found it! Red circle!');
  assert.equal(L.praiseText(0, 'Tap the star.'), 'Yes! Star!');
  assert.equal(L.praiseText(3, 'Tap the blue shape.'), 'Great job! Blue shape!');
});

test('cap handles empty text', () => {
  assert.equal(L.cap(''), '');
  assert.equal(L.cap('red'), 'Red');
});

test('shuffle keeps every item and does not change the original', () => {
  const original = [1, 2, 3, 4, 5, 6];
  const mixed = L.shuffle(original, seeded(3));
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...mixed].sort(), original);
});

test('every question has a voice clip, and every clip file exists', () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'audio', 'present.json'), 'utf8'));
  const listed = new Set(clips);
  for (const name of clips) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'audio', name + '.mp3')), `missing audio/${name}.mp3`);
  }
  // Every question that can be asked has its clip.
  for (const shape of L.SHAPES) {
    assert.ok(listed.has('tap-' + shape), 'tap-' + shape);
    for (const color of L.COLORS) {
      assert.ok(listed.has('tap-' + color), 'tap-' + color);
      for (const kind of ['both', 'shape', 'color']) {
        const name = L.promptClip({ kind, ansShape: shape, ansColor: color });
        assert.ok(listed.has(name), 'missing clip ' + name);
      }
    }
  }
  // The cheers, try-again lines, welcome and finish clips.
  for (let i = 1; i <= L.PRAISE.length; i++) assert.ok(listed.has('good' + i), 'good' + i);
  for (let i = 1; i <= L.TRY.length; i++) assert.ok(listed.has('try' + i), 'try' + i);
  assert.ok(listed.has('intro') && listed.has('done'));
});
