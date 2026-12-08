/*
 * Shapes & Colors: the game rules, with no page code in it.
 * Everything here is plain data in, plain data out, so it can be tested
 * without a browser. game.js uses it to draw the game.
 * Works in the browser (window.ShapesLogic) and in Node (require).
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ShapesLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
  var COLORS = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];
  var ROUND = 6;
  var PRAISE = ['Yes!', 'You found it!', 'Wonderful!', 'Great job!'];
  var TRY = ['Oops, not that one. Try again.', 'Almost! Look one more time.'];

  // Which kind of question each of the 6 turns asks, per level.
  var KINDS = {
    easy: ['both', 'both', 'color', 'shape', 'both', 'color'],
    big: ['both', 'shape', 'color', 'both', 'shape', 'both']
  };
  // How many pictures the child picks from, per level.
  var CHOICES = { easy: 3, big: 4 };

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // Each helper takes an optional random function (0 up to, not including, 1)
  // so tests can pass a repeatable one. The game uses Math.random.
  function rnd(n, rand) { return Math.floor((rand || Math.random)() * n); }

  function shuffle(a, rand) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = rnd(i + 1, rand);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function promptText(kind, shape, color) {
    if (kind === 'both') return 'Tap the ' + color + ' ' + shape + '.';
    if (kind === 'shape') return 'Tap the ' + shape + '.';
    return 'Tap the ' + color + ' shape.';
  }

  // Name of the voice clip that reads the question out loud.
  function promptClip(q) {
    if (q.kind === 'both') return 'tap-' + q.ansColor + '-' + q.ansShape;
    if (q.kind === 'shape') return 'tap-' + q.ansShape;
    return 'tap-' + q.ansColor;
  }

  // "Yes! Red circle!" from a praise index and the question text.
  function praiseText(index, prompt) {
    return PRAISE[index] + ' ' + cap(prompt.replace(/^Tap the /, '').replace(/\.$/, '')) + '!';
  }

  // Build one round of questions. Each question has exactly one correct
  // picture (ok: true) among the choices, and the wrong ones never match
  // what was asked.
  function makeQuestions(mode, rand) {
    var qs = [], used = [];
    var kinds = KINDS[mode === 'easy' ? 'easy' : 'big'];
    var how = mode === 'easy' ? CHOICES.easy : CHOICES.big;
    for (var i = 0; i < ROUND; i++) {
      var kind = kinds[i];
      var ansShape = SHAPES[rnd(SHAPES.length, rand)];
      var ansColor = COLORS[rnd(COLORS.length, rand)];
      var token = kind + '|' + ansShape + '|' + ansColor;
      var guard = 0;
      while (used.indexOf(token) >= 0 && guard++ < 20) {
        ansShape = SHAPES[rnd(SHAPES.length, rand)];
        ansColor = COLORS[rnd(COLORS.length, rand)];
        token = kind + '|' + ansShape + '|' + ansColor;
      }
      used.push(token);
      var opts = [{ shape: ansShape, color: ansColor, ok: true }];
      var guard2 = 0;
      while (opts.length < how && guard2++ < 80) {
        var sh = SHAPES[rnd(SHAPES.length, rand)], co = COLORS[rnd(COLORS.length, rand)];
        if (kind === 'both' && sh === ansShape && co === ansColor) continue;
        if (kind === 'shape' && sh === ansShape) continue;
        if (kind === 'color' && co === ansColor) continue;
        var dup = opts.some(function (o) { return o.shape === sh && o.color === co; });
        if (dup) continue;
        opts.push({ shape: sh, color: co, ok: false });
      }
      qs.push({
        kind: kind, ansShape: ansShape, ansColor: ansColor,
        opts: shuffle(opts, rand), prompt: promptText(kind, ansShape, ansColor)
      });
    }
    return qs;
  }

  return {
    SHAPES: SHAPES, COLORS: COLORS, ROUND: ROUND, PRAISE: PRAISE, TRY: TRY,
    KINDS: KINDS, CHOICES: CHOICES,
    cap: cap, rnd: rnd, shuffle: shuffle, promptText: promptText,
    promptClip: promptClip, praiseText: praiseText, makeQuestions: makeQuestions
  };
});
