# Twelve Mornings playtest

The draft stays open for hands-on review. The game is in English. The launcher includes 50 translation catalogs.

| Commit | What to try |
|---|---|
| `91d7a10` | First playable campaign. Place the rail, wake Pip, try the wheel, then jump between rooms. |
| `6fb1cfa` | Revised timing, spacing, opening duet and keyboard cord navigation. |
| `8380dae` | Playtest build. Try the second clues, a loose mirror in the tower and an unexpected kitchen tickle. |
| `81d4f04` | Reattach the feather and move a basket near a second one. Check both after a reload. |
| `f222a6c` | Resume an unfinished design on a solved morning, undo a fresh start and try each saved route. |
| `1f3915d` | Neon signed off for draft playtesting after checking Turn, crowded hooks, focused unhooking and the moving feather. |
| `cd0b336` | Click a cord source and press Enter for the destination. Check the names of the two copy buttons on a solved Morning 8 or 12. |
| `288648d` | Start fresh on 3 and 5. Watch where the ball and cinnamon go before turning the rail and fan. On 6, try leaving one toy behind. |

Open the root game page at the selected revision. The test scripts use the same editor and controls as players. Rebuilding the page is optional at these checkpoints.

## Challenge playtest

Start with **Try Challenge** or open [challenge.html](../challenge.html). Choose any hour. For the family comparison, use **Compare** and alternate which puzzle set goes first. Start each session at the same window size and volume. Both practice clocks start empty. Pause and choose **End practice** to return to the saved Challenge clock.

Switching puzzles or reloading clears the practice clock. Compare the puzzle changes on 7 and 8 first. On 1–3, 5, 6 and 12 the two practice versions share the same starting machine. Use those mornings to judge the revised feedback and wind behaviour separately.

- **1–4**. Can a player see what powers the wheel, swap a ball without moving the rail and predict which way the drum will bounce?
- **5–6**. Try the cord and fan separately. On 6, test a ball strike and a toast strike. Both should lift the same latch.
- **7–8**. Can a player predict the path of a drop? Watch whether they move the orange, find the two banks of slots and discover the short fan solution. Compare how much thinking the two mornings take.
- **9–11**. Try leaving the wheel on its cord, then making the connection yourself. Watch the cloud from both sides. Test the wrong end of the lever before sending the cuckoo for a ride.
- **12**. Try both sources with both covers. After the first finale, **Try the other way** starts a fresh machine if just one wake picture is filled.
- **Clues**. Check the first two highlights. Request an example before trying the machine, then run, stop and request it again. Choose a route, dismiss it with Escape, edit, and check that the choice remains highlighted.

Fable 5.2 High and Gemini Neon xHigh independently signed off on `71eb5e4` for draft playtesting. Their reviews suggest a few things to watch during play.

- Can players recognise the cord along the blind on 2? On 6 and 12 a straight bounce can repeat for ten seconds. Do players find **Stop**?
- Picking up a toy hides the example. Can players still place the gutter on 7? Returning through the clock resets the clues for that morning.
- Does the rail crossing the basket supports on 8 suggest a collision? Does the green arrow on the loose mirror on 9 make players expect a tap to turn it? A tap picks it up and **Turn** changes its angle.
- Miss poses last 1.3 seconds. Can players spot the slack cord on 11 and the blocked sunshine or cinnamon on 12 before the scene resets?
- After a drag, focus can shift to the tray. When reopening the example picker, keyboard focus starts on the first idea, even if a different one is highlighted. Check both when switching input devices.

The [difficulty plan](../DIFFICULTY.md) gives the comparison protocol. The automated sweep found no single-change wins after Morning 4. All 19 suggested Challenge designs have at least three winning nearby positions for each movable piece when varied individually. The separate orange track and the lever support row each allow three adjacent working stops in the relevant examples. The production Morning 7 sweep found 2,271 winning pairs among 2,539,408 legal combinations. The two example routes have four to six working positions per piece in their immediate neighbourhood. These are engineering checks. Difficulty for ages 6–10 still needs observation.

## Roomier stage trial

Compare the trial and regular builds in the same window size. Keep the camera, toy sizes and Pip fixed. The tower is a visual comparison only.

- **1 · Achoo!** Place the rail. Check that the drum is visible while turning. Done, Escape and an empty tap keep the placement. Return puts the rail back. Pick up a placed rail, turn it and cancel to check that the original angle survives.
- **6 · Pop Goes the Toast.** Move the toaster up and down under the latch. The ball should press the top of the paddle and stay on it. A glancing pass beside it should let the ball reach the drum below. With the example rail, seven positions at five heights wake Pip. Earlier saved wins still replay with the old trigger if needed. Editing a copy uses the new contact rule.
- **6 · Drum alternative in both builds.** Start fresh and tap the lightbulb twice. Leave the toaster in the tray. Bounce the ball into the underside of the latch and watch for a sparkle, a click and the vent lifting. Both solutions earn Breeze. The first saved picture stays available for replay.
- **8 · A Recipe for Disaster.** Try both the jug and the cinnamon. Check that hints, hooks and the tray remain usable with a trackpad and with only the keyboard. Switch input devices halfway through attaching a cord.
- **Saves.** Solve 6 at a new height. Reopen regular play, then return to the trial. Check the original profile, the trial replay, a trial backup round trip and an older toaster position. Trial changes stay separate.

## Measured checks

- The simulation runs 120 steps per second of machine time. 72 Node tests cover 23 Challenge routes, 14 Classic stamp routes and the extra drum solution, 100 repeated event sequences per stamp route, early placement tolerance, varied breath phases, starting angles, spare toys, misses, Tinker, invalid saves and trial compatibility.
- Offline Chromium ran all 23 Challenge routes by clicking. Keyboard checks include the orange track, weight swap, example choices, the tower sequence, a connected wheel in Tinker, and both Classic choices on 8 and 12. Separate checks cover invalid drops, moving a corded lever, deleting and undoing, restoring a backup, restarting the browser and replacing the page at the same path. Undo history is session-only.
- Editor checks cover the Turn button, picking the wheel beside the basket on Morning 12, unhooking a cord with the keyboard while the cursor is over another toy, and picking up a swinging feather by its plume.
- The full-volume audio render covered 114 performances across 23 Challenge and 15 Classic routes at normal, double and half speed. The largest absolute sample was 0.637 or less on a scale where 1 is full scale. Each room passed four consecutive loop-boundary tests. The tests also check mute, zero mix and stopping a queued sneeze.
- Omarchy 4.6.1 accepted the plugin and Game Vibes installers in an isolated test home. Studio loaded Three.js r180 and returned to the launcher from pause. The Kids page loaded offline from the installed path. The QML button was checked offscreen with its launch command intercepted. A live click on an enabled desktop bar remains to be checked.
- A headless Chromium sample on this computer at `6fb1cfa` reached the title in about 140–150 ms. Over 120 frames during the opening machine, median and 95th-percentile animation frame intervals were both approximately 16.7 ms. The browser reported approximately 10 MB of JS heap. This excludes GPU and native audio memory. Timing on a low-power device needs a separate run.

## Human review sheet

Mark each column after watching and listening on real equipment. Record the build, device, what stood out and whether the moment still works after several retries. Use the picture on the clock to replay a saved machine. The tests can verify when a sound starts and how high it peaks. A listener still needs to judge its character and balance.

Try a fresh machine to hear and see the new progression. Saved designs keep their angles. Watch whether a child finds Turn independently on 3, predicts the fan direction on 5 and feels free to leave a toy in the tray on 6. Listen for the repeated tune in the workshop, kitchen and tower. Can the player still hear all three clicks on 2 and the sniff on 5? Does the tune stay welcome through several retries?

| Scene | Watch and listen for | Art | Acting | Mix | Together |
|---|---|---|---|---|---|
| Opening and dial | The little drawing, cuckoo call and answering snore | Pending | Pending | Pending | Pending |
| 1 · Achoo! | The shrinking gap and pause before the sneeze | Pending | Pending | Pending | Pending |
| 2 · Three Snores | Three visible clicks and a paw shading an eye | Pending | Pending | Pending | Pending |
| 3 · A Little Leverage | Difference between a light and heavy landing | Pending | Pending | Pending | Pending |
| 4 · Double Trouble | Two distinguishable impacts and a blanket kick | Pending | Pending | Pending | Pending |
| 5 · Breakfast in Bed | Lid lift, ribbon of cinnamon and sniff | Pending | Pending | Pending | Pending |
| 6 · Pop Goes the Toast | Paddle contact followed by a sudden draught | Pending | Pending | Pending | Pending |
| 7 · The Great Tea Party | Two small tastes before a cold surprise | Pending | Pending | Pending | Pending |
| 8 · Cold water | Lever, jug and late napkin | Pending | Pending | Pending | Pending |
| 8 · Cinnamon | Orange catch and hungry reach | Pending | Pending | Pending | Pending |
| 9 · Rise and Shine | Faint preview, bright ray and squint | Pending | Pending | Pending | Pending |
| 10 · A Patch of Blue | The breeze reaches two things at once | Pending | Pending | Pending | Pending |
| 11 · All Aboard! | The cuckoo’s weight and the returning door | Pending | Pending | Pending | Pending |
| 12 · Sunshine | The mask lifts and the quilt stays up | Pending | Pending | Pending | Pending |
| 12 · Cinnamon | The quilt moves while the mask stays on | Pending | Pending | Pending | Pending |
| Tinker and retries | Clear feedback even during repeated edits | Pending | Pending | Pending | Pending |
| Finale | The bird finally sleeps | Pending | Pending | Pending | Pending |
| Full game | Pacing and listening fatigue across all rooms | Pending | Pending | Pending | Pending |

Before merge, resolve feedback and choose the final owner-qualified plugin ID and licence. Before publication, test Omarchy 4.6.0 directly, a low-power integrated GPU, and supervised family sessions with guardian permission. Check whether a child can point to the missing height on 1, predict where a snore will go on 2 and follow the cinnamon on 5 without an adult explaining the mechanism.
