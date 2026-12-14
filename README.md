# Wake Up, Pip!

Build a little machine to wake a very sleepy mouse. A cuckoo, a clock face and a tray of wooden toys lead through twelve puzzles in the workshop, kitchen and clock tower. A tickle, sunshine, cinnamon, cool water or a breeze can do the trick.

**Playtest build for Omarchy 4.6+.** Tested on 4.6.1. Open `index.html` in Chromium with the adjacent `vendor` folder. The game runs offline. No build, account or local server is required.

## Try Challenge

Choose **Try Challenge** on the Classic title screen or open `challenge.html` beside `vendor`. Both files include both campaigns. Classic remains the default in the Omarchy launcher. Challenge starts with an empty clock and keeps its own pictures, drafts, Tinker creations, finale and backups. Choose **Classic** on the title screen to go back.

The quiet stage and contextual tray now run through all twelve Challenge mornings. Try **Swap weight** on 3, aim the second drum on 4 and choose a drum or toaster on 6. Look for different ways to steer the drops on 7. On 8, pick up the orange and choose a slot in either bank. Left and Right jump the gap. In the tower, check what the cord is already pulling.

The bulb gives two clues. After the second, run the machine once. Even a stopped attempt counts. **Example** then offers a ghost layout. Escape dismisses it without changing your invention. **Compare** on the Challenge title starts a temporary original or revised puzzle session with the same tray controls and clue policy. End practice from the pause menu. Neither session changes saved progress.

## Roomier stage prototype

Open `prototype.html` from the extracted trial ZIP or run `node tools/build.js --trial` in a checkout to create it. The **Stage trial** buttons on the title screen take you directly to Mornings 1, 6 and 8. The rest of the clock still uses the original layout. On a solved morning, choose **Fresh** to try a new machine.

The trial has a separate save. It copies regular progress once if the browser can see it. Some browsers isolate local files. Each edition accepts its own backups only. To try the variant at the same browser location as a regular save, open this revision’s `index.html#trial=room` and reload. Remove the fragment and reload to return to regular play.

## Classic controls

1. Choose **Play**. Run the first machine once with the rail still in the tray.
2. Select the rail, then click a peg between the ball and the drum. Press **Run** and watch the feather. The lightbulb offers a placement clue.
3. Pick **Next** or open the clock to jump to any morning. From Morning 3, check which way a piece points. From Morning 6, some toys can stay in the tray. On 6, 8 and 12, press the lightbulb again to see another approach.
4. Choose a completed hour to replay its saved picture, edit a copy, continue your last draft or open **Tinker**. Tinker has its own working copy and draws from toys seen in solved mornings.

| Action | Controls |
|---|---|
| Pick and place | Click twice or drag. Use Tab to switch areas, arrows or WASD to move, Enter to select. |
| Aim or remove | Use Turn or F. Click a mounted mirror or fan to turn it. Delete or Backspace returns a loose piece. |
| Pull a hook | Select Cord, then choose the glowing source and destination. Use the same controls for each end. |
| Change an edit | Esc cancels a held piece. Z undoes and Y redoes. |
| Test a machine | Space runs or stops. V cycles normal, double and half speed. |
| Pause and help | Esc or P pauses. Q from pause returns to Game Vibes. Use Home in the standalone pause menu. Press ? for help or M to mute. |

The pause menu has separate music and effects controls, reduced motion and JSON backup and restore. Progress belongs to the current browser profile and launch location. Make a backup before moving between hosts, changing profiles or uninstalling. If an older save cannot be read in full, the game keeps the original available under **Pause → Download original save** and recovers compatible machines. If it cannot keep a copy, it suspends automatic saving for the session. A seeded launch such as `index.html#seed=1` leaves real saves untouched.

## Omarchy launchers

The playtest lives on `feat/twelve-mornings` in [one draft PR](https://github.com/BVisagie/omarchy-wake-up-pip-game/pull/1). Use a checkout of this branch while the default branch is still empty. Keep the checkout named `omarchy-wake-up-pip-game` for the Game Vibes installer.

```sh
git clone --branch feat/twelve-mornings https://github.com/BVisagie/omarchy-wake-up-pip-game.git
cd omarchy-wake-up-pip-game
omarchy games vibes install "$PWD"
```

For the standalone Kids launcher, inspect the QML widget and install from the same checkout.

```sh
omarchy plugin validate "$PWD"
omarchy plugin add "$PWD"
omarchy plugin enable local.wake-up-pip
```

The optional widget opens the local game in a webapp window. It does not configure parental controls. To remove the widget, use `omarchy plugin remove local.wake-up-pip`. The ID is provisional. For the other edition, use Game Vibes to remove the installed game. The two hosts use separate copies of the game and may have separate saves.

## Build and verification

Node 22 or later builds the page and runs the simulation tests without dependencies.

```sh
node tools/build.js
node --test test/*.test.js
git diff --exit-code index.html
```

The real-browser suite uses Playwright Core. Supply `PIP_CHROMIUM` as a path to an installed Chromium executable or install the matching Playwright browser.

```sh
npm ci
npx playwright-core install chromium
node test/browser.js
node test/keyboard.js
node test/persistence.js
node test/review.js
node test/editor.js
node test/audio.js
node tools/build.js --challenge
node test/challenge.js
node test/challenge-controls.js
node tools/build.js --trial
node test/trial.js
node test/keyboard.js --trial
```

The browser test writes scene captures to `.artifacts`. Run `node tools/audio-render.js` for 48 kHz stereo WAV listening copies of the scores and wake sequences in a temporary directory. The instruments, music, character sounds and mechanical effects run from the same original Web Audio score in the game. There are no sampled recordings.

The game uses Omarchy's palette, seeded randomness, storage and fixed-step clock. The editor uses a custom input map. Three.js renders the clockwork behind an SVG puppet stage. The Kids launcher loads the pinned r180 runtime and Game Vibes supplies its own. See [third-party notices](THIRD_PARTY_NOTICES.md). An owner decision on the licence for original work is pending.

See [playtest notes](docs/playtest.md) for checkpoints, results and remaining reviews.
