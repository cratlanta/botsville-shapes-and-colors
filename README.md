# Botsville Shapes & Colors

[![Tests](https://github.com/cratlanta/botsville-shapes-and-colors/actions/workflows/test.yml/badge.svg)](https://github.com/cratlanta/botsville-shapes-and-colors/actions/workflows/test.yml)

*A free, gentle matching game for little kids, from Botsville USA (botsvilleusa.com).*

**Play it live:** https://botsvilleusa.com/games/shapes/ · **Play it from this repo:** https://cratlanta.github.io/botsville-shapes-and-colors/

## Run locally in 60 seconds

You need `git` and Python 3 (already on most Macs and Linux machines). No install step, no build step, no account.

```
git clone https://github.com/cratlanta/botsville-shapes-and-colors.git
cd botsville-shapes-and-colors
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. You should see the Botsville Shapes & Colors start screen. Press Ctrl+C in the terminal to stop.

Use the little server rather than double-clicking `index.html`: opening the file straight from disk can stop the voice clips from loading. (`npm start` runs the same server command if you already have Node.)

## Check it (about 30 more seconds)

You need [Node.js](https://nodejs.org/) 20 or newer.

```
npm ci
npm run check
```

`npm run check` runs three things, and it passes only if all three pass:

| Command | What it checks |
|---|---|
| `npm run lint` | Looks for code mistakes without running the game |
| `npm test` | 22 automatic tests: every question has exactly one right picture, wrong pictures never match, every voice clip exists, and whole rounds play in a pretend browser (jsdom) |
| `npm run check:assets` | Every file that `index.html` and `game.css` point to exists, and every clip in `audio/present.json` is on disk (and the other way round) |

The same checks, plus a quick "start the local server and fetch the page" test, run on GitHub for every push and pull request. The badge above shows whether they pass.

## What it does

The game asks a question like "Tap the red circle." The child taps the picture that matches.

- **Easy:** pick from 3 pictures. **Big Kid:** pick from 4 pictures.
- Each round has 6 questions.
- A friendly voice reads each question out loud. The "Hear it" button plays it again.
- Right answers get a kind cheer. Wrong answers get a gentle "Try again."
- At the end, confetti falls and the child can play again or try the other level.

There is no sign-up, no typing and no score saved anywhere. This copy of the game runs in the web browser and sends no game data to us or to any analytics service.

## How it was built (honestly)

Nana Carley started building with Grok Bot teams in October 2026, with no coding or AI experience. Her bot teams wrote the code and the tests. Nana approved the changes before they went on the website. This repo was first published on the evening of December 7, 2026 (ET), and the automatic tests and GitHub check were added in a later commit that same night, so the checks came after the game, not before it.

This is an independent project by Botsville USA. It is not affiliated with, endorsed by, or an official project of xAI or Grok.

This folder is a stand-alone copy of the live game. It is plain HTML, CSS and JavaScript, with no build step and no accounts. It can differ slightly from the copy on botsvilleusa.com (for example the live copy adds a version tag to its file names so browsers pick up updates).

## What's in this folder

| File or folder | What it is |
|---|---|
| `index.html` | The game page: start screen, play screen and finish screen |
| `game.css` | The colors, layout and animations |
| `game-logic.js` | The game rules, with no page code: how questions are made, what counts as right, the praise words |
| `game.js` | The page part: draws the pictures, handles taps and plays the voice clips |
| `test/` | Automatic tests for the rules and for playing a whole round |
| `scripts/check-assets.js` | The missing-file check |
| `.github/workflows/test.yml` | Runs the checks on GitHub for every change |
| `package.json`, `eslint.config.js` | Check setup (only needed to run the checks; the game itself needs no build) |
| `audio/` | 56 short voice clips of Nana, plus `present.json`, the list of clips |
| `img/logo-340.png`, `favicon.ico` | The Botsville USA logo and tab icon |
| `LICENSE`, `LICENSE-ASSETS.md` | MIT License for the code; all-rights-reserved notice for the logo, icon and voice clips |

## Privacy

This copy of the game has no typing boxes, no forms, no cookies, no analytics and no outside tracking scripts. It does not collect personal information from children. If you play it on GitHub Pages, GitHub handles hosting and server logs under GitHub's privacy statement. The live Botsville USA site is covered by its own privacy page: https://botsvilleusa.com/privacy/

## License

- **Code** (`index.html`, `game.css`, `game.js`, `game-logic.js`, the tests, the scripts and this README): MIT License, copyright 2026 Botsville USA. See [`LICENSE`](LICENSE).
- **Logo, browser-tab icon and voice clips** (`img/logo-340.png`, `favicon.ico`, `audio/`): © 2026 Botsville USA. All rights reserved. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md).

The Botsville and Botsville USA names and logos are trademarks of Botsville USA. No trademark rights are granted.
