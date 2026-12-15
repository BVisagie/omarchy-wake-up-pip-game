# Wake Up, Pip!

Build a little machine to wake a very sleepy mouse. A cuckoo, a clock face and a tray of wooden toys lead through twelve puzzles in the workshop, kitchen and clock tower. A tickle, sunshine, cinnamon, cool water or a breeze can do the trick.

![The title screen, with Pip holding a drawing on his cushion](preview.png)

For Omarchy 4.6 or later, tested on 4.6.1. The game runs offline, with no account and no data collection. It needs a Chromium-based browser, such as Chrome, Chromium or Brave.

## Install

There are two ways to play. Both open the same game, and you can have both.

**In Game Vibes**, alongside Omarchy's other games:

```sh
omarchy games vibes install https://github.com/BVisagie/omarchy-wake-up-pip-game.git
```

Open Game Vibes from the app launcher and pick **Wake Up, Pip!** Run `omarchy games vibes update` to update it, and `omarchy games vibes remove wake-up-pip` to remove it.

**As a button in the Omarchy bar**, which opens the game in its own window, or returns to it if it is already open:

```sh
omarchy plugin add https://github.com/BVisagie/omarchy-wake-up-pip-game.git --enable
```

Run `omarchy plugin update io.github.bvisagie.wake-up-pip` and then `omarchy restart shell` to update it. Until the shell restarts, the bar can keep using the old button. Run `omarchy plugin remove io.github.bvisagie.wake-up-pip` to remove it. The plugin changes no other settings and does not set up parental controls.

Each way keeps its own saves. Use **Save backup** and **Load backup** in the pause menu to move progress between them, and make a backup before you uninstall.

## How to play

1. Choose **Play**. Run the first machine once with the rail still in the tray.
2. Pick a toy, then tap a peg. Tap a placed toy to move it, and use **Turn** to aim it. Press **Run** and watch what happens.
3. When Pip wakes, watch the celebration or pick **Skip** to see your choices. Pick **Next** or open the clock to jump to any morning. From Morning 6, some toys can stay in the tray.
4. Choose a completed morning to replay its saved picture, edit a copy, continue your last draft or open **Tinker**. Tinker has its own working copy and draws from toys seen in solved mornings.

Stopping a saved replay takes you back to your draft. If you have no draft, the picture stays on the board until you edit it. After a replay, **Edit a copy** lets you build on the picture. Undo brings back your previous draft.

Try **Swap weight** on 3, aim the second drum on 4 and choose a drum or toaster on 6. Look for different ways to steer the drops on 7. On 8, pick up the orange and choose a slot in either bank. Left and Right jump the gap. In the tower, check what the cord is already pulling.

The bulb gives two clues. After the second, run the machine once. Even a stopped attempt counts. **Example** then offers a ghost layout. It stays in view while you carry a toy to its place. Escape dismisses it, and puts back a toy you are holding, without changing your invention.

| Action | Controls |
|---|---|
| Pick and place | Click twice or drag. Use Tab to switch areas, arrows or WASD to move, Enter to select. |
| Aim or remove | Use Turn or F. Click a mounted mirror or fan to turn it. Delete or Backspace returns a loose piece. |
| Pull a hook | Select Cord, then choose the glowing source and destination. Use the same controls for each end. |
| Change an edit | Esc cancels a held piece. Z undoes and Y redoes. |
| Test a machine | Space runs or stops. V cycles normal, double and half speed. |
| Pause and help | Esc or P pauses. Q from pause returns to Game Vibes. Use Home in the standalone pause menu. Press ? for help or M to mute. |

The pause menu has separate music and effects controls, reduced motion and JSON backup and restore. Progress belongs to the current browser profile and launch location. Make a backup before moving between hosts, changing profiles or uninstalling. If an older save cannot be read in full, the game keeps the original available under **Pause → Download original save** and recovers compatible machines. If it cannot keep a copy, it suspends automatic saving for the session. A seeded launch such as `index.html#seed=1` leaves real saves untouched.

Progress from the retired Classic campaign and the stage trial does not carry over. It stays untouched in the browser profile, and backups from either are refused. Progress and backups from the Challenge edition carry over as they are.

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
node test/controls.js
node test/persistence.js
node test/review.js
node test/editor.js
node test/audio.js
```

The suites load Three.js from Omarchy's own files, so run them on Omarchy 4.6 or later. The browser test writes scene captures to `.artifacts`. Run `node tools/audio-render.js` for 48 kHz stereo WAV listening copies of the scores and wake sequences in a temporary directory, or pass a folder to choose where they go. The instruments, music, character sounds and mechanical effects run from the same original Web Audio score in the game. There are no sampled recordings.

The game uses Omarchy's palette, seeded randomness, storage and fixed-step clock. The editor uses a custom input map. Three.js renders the clockwork behind an SVG puppet stage. Nothing is bundled: the game loads the Three.js r180 copy that Omarchy installs, and plays with a plain background if that file is missing. See [third-party notices](THIRD_PARTY_NOTICES.md). The game, including its art and music, is released under the [MIT licence](LICENSE).
