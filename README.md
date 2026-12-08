# Botsville Shapes & Colors

[![Tests](https://github.com/cratlanta/botsville-shapes-and-colors/actions/workflows/test.yml/badge.svg)](https://github.com/cratlanta/botsville-shapes-and-colors/actions/workflows/test.yml)

*A free, gentle matching game for little kids, from Botsville USA (botsvilleusa.com).*

## What it does

The game asks a question like "Tap the red circle." The child taps the picture that matches.

- **Easy:** pick from 3 pictures.
- **Big Kid:** pick from 4 pictures.
- Each round has 6 questions.
- A friendly voice reads each question out loud. The "Hear it" button plays it again.
- Right answers get a kind cheer. Wrong answers get a gentle "Try again."
- At the end, confetti falls and the child can play again or try the other level.

There is no sign-up, no typing and no score saved anywhere. This copy of the game runs fully in the web browser and sends nothing to anyone.

**Play it live:** https://botsvilleusa.com/games/shapes/

**Play it here:** https://cratlanta.github.io/botsville-shapes-and-colors/

## How it was built

Nana started building with Grok Bot teams in October 2026, with no coding experience. Her bot teams wrote the code and tested the game. Nana approved the changes before they went on the website.

This is an independent project by Botsville USA. It is not affiliated with, endorsed by, or an official project of xAI or Grok.

This folder is a stand-alone copy of the live game. It is plain HTML, CSS and JavaScript, with no build step and no accounts. It can differ slightly from the copy on botsvilleusa.com (for example the live copy adds a version tag to its file names so browsers pick up updates).

## Run it on your computer

1. Open a terminal in this folder.
2. Run:

   ```
   python3 -m http.server 8000
   ```

3. Open http://localhost:8000 in your web browser.

(Opening `index.html` straight from the file system may stop the voice clips from loading, so use the small local server above.)

## Run the tests

The game has automatic tests. They check the game rules (every question has exactly one right picture, wrong pictures never match, every voice clip exists) and play whole rounds in a pretend browser (jsdom). They run by themselves on GitHub every time something changes; the badge at the top shows if they pass.

To run them on your computer you need [Node.js](https://nodejs.org/) 20 or newer:

```
npm install
npm test
npm run lint
```

`npm run lint` is a spell-checker for code: it looks for mistakes without running anything.

## What's in this folder

| File or folder | What it is |
|---|---|
| `index.html` | The game page: start screen, play screen and finish screen |
| `game.css` | The colors, layout and animations |
| `game-logic.js` | The game rules, with no page code: how questions are made, what counts as right, the praise words |
| `game.js` | The page part: draws the pictures, handles taps and plays the voice clips |
| `test/` | Automatic tests for the rules and for playing a whole round |
| `.github/workflows/test.yml` | Runs the checks and tests on GitHub for every change |
| `package.json`, `eslint.config.js` | Test and code-check setup (only needed to run the tests; the game itself needs no build) |
| `audio/` | 56 short voice clips of Nana, plus `present.json`, the list of clips |
| `img/logo-340.png` | The Botsville USA logo |
| `favicon.ico` | The small Botsville icon in the browser tab |
| `LICENSE` | MIT License for the code |
| `LICENSE-ASSETS.md` | All-rights-reserved notice for the logo, browser-tab icon and voice clips |

## Privacy

This copy of the game has no typing boxes, no forms, no cookies, no analytics and no outside services. It does not collect anything from children. The live Botsville USA site is covered by its own privacy page: https://botsvilleusa.com/privacy/

## License

- **Code** (`index.html`, `game.css`, `game.js`, `game-logic.js`, the tests and this README): MIT License, copyright 2026 Botsville USA. See [`LICENSE`](LICENSE).
- **Logo, browser-tab icon and voice clips** (`img/logo-340.png`, `favicon.ico`, `audio/`): © 2026 Botsville USA. All rights reserved. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md).

The Botsville and Botsville USA names and logos are trademarks of Botsville USA. No trademark rights are granted.
