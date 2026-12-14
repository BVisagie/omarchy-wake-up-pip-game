# Wake Up, Pip! · Twelve mornings worth figuring out

Design proposal against draft 233a898. Keep the existing game, stage trial and saves unchanged pending owner sign-off. The two versions of Morning 7 in the standalone study (see [rebuild instructions](#reproduce-the-evidence)) are playable now. The other changes below are proposals. This document takes precedence over older puzzle and clue descriptions only if approved.

**Review status.** Fable 5.2 High requested revisions to wind, timing and the playtest comparison. All three are addressed below using the resolutions it specified as needing no further review. This remains a proposal for the owner. No game changes have been shipped.

## Decision for the next playtest

Try the changes in a separate **Challenge** build. Keep the existing campaign available as **Classic**. The first comparison should focus on 7 and 8 together. If children can predict where the water will go but struggle to place the fan, widen the working area. If they succeed before they have a chance to think, change what the machine starts with.

| Mornings | What children figure out | Proposed change |
|---|---|---|
| 1–2 | What makes the machine move? | Keep easy wins. Let acting and motion lead. |
| 3–4 | What changes with weight or direction? | Swap weights in place. Aim the drum. |
| 5–6 | What has to happen before the breeze can help? | Make partial successes clearer. Keep the drum and toaster routes. |
| 7–8 | Where should the water and orange go? | Combine wind and a gutter. Give the player control of the fruit. |
| 9–11 | How can I power and aim different parts of the same machine? | Place the mirror, open the sky and put the bird to work. |
| 12 | Which power source and which cover? | Protect all four combinations. Let the child choose another after the ending. |

## The experience

A child should be able to point at what happened, predict a change, and test it immediately. Put the challenge in choosing what powers what. Preserve generous snaps, instant retry, a fixed view, silent play and the five funny wake-ups. Pip asked for this help. Noise still cannot wake him.

Keep twelve mornings open on the dial. Let the first two be easy. By the kitchen a child should have to combine discoveries, and by the tower explain how the pieces depend on each other. A short inventive solution counts. If the obvious setup plays itself, change the starting scene. Never check for a particular inventory, minimum moves, elapsed time or prescribed chain.

## What the current machines do

I ran [the audit](planning/campaign-audit.mjs) with Node on the regular game. At the saved starting breath phase, every untouched morning missed. I tried every distinct legal layout that changed one piece, including all its orientations, a movable fixture, a pivot or a cord where available. Positions are counted after snapping. These numbers measure shortcuts. Actual difficulty needs observation with children.

| Morning | One changed piece can win | What matters |
|---|---|---|
| 1 | 26 rail layouts | Good first discovery. All nine nearby positions for the reference rail work. |
| 2 | 90 wheel positions | A broad breath stream supports experimentation. |
| 3 | None | Mass and direction both matter. |
| 4 | 56 right, 19 neutral, zero left | The current neutral start can work. |
| 5–6 | None | Two different mechanisms already release the vent on 6. |
| 7 | None | Both blue rail targets each collect 13 grid inputs into one exact position. The tray gives away the rest. |
| 8 | One rail layout | The orange tips the jug for free. A halo hides how exact the rail must be. |
| 9 | None | One rotatable mirror is already mounted in the beam. |
| 10 | 50 fan layouts | Pre-aligned wheel, cord and mirror do most of the thinking. |
| 11–12 | None | On 11 the breeze is already aimed. On 12 the two sources and two covers really can be mixed and matched. |

I also replayed the fourteen reference stamp routes and the drum alternative, tried deleting each listed operation individually and checked nearby legal snaps. No single deletion left a valid winning reference layout. This is not an exhaustive search over combinations. Hidden gems include lever-to-lid on 8, basket-to-mask and wheel-to-quilt on 12. Preserve these alongside the advertised answers.

## Proposed campaign

### Workshop · learn to predict

#### 1 · Achoo!

**Keep.** First win with one downhill rail. Let the opening feather miss by a whisker. On a failed run leave the ball trail and let the bird look where it landed. The drum kick and the basket settling should explain the sneeze. No spare toys here.

#### 2 · Three Snores

**Keep the big target.** A pre-connected wheel hangs outside the breath. Replace the immediate instruction to move it with a fluttering paper tail at the stream edge. Three ratchet teeth hold through inhales. Show a still wheel on a miss and allow stopping immediately. Ask who powered the machine.

#### 3 · A Little Leverage

**Sharpen the contrast.** Keep the uphill rail and choice of light or heavy ball. Give them recognisably different materials and weight marks. A light hit makes the cap twitch and settle with a soft creak, a heavy one lifts it. Let a child swap weights in place without rebuilding the rail. Give the selected ball a **Swap weight** action in its toolbar. One click or Enter swaps the weight on the same release peg. Another swaps it back. Undo restores the previous ball in one step.

#### 4 · Double Trouble

**Keep as a short trick shot.** The first bounce is fixed. Start the loose drum pointing left and show its direction arrow and spring recoil. The left start deliberately requires a turn here. The first turn brings it to neutral. A second points it right. Do not lose those 19 neutral answers. On a miss show the arc past the basket lip. Distinguish the two drum sounds. If children keep moving the left-facing drum without spotting Turn, animate its arrow on the first miss and compare against a neutral start.

### Kitchen · combine effects

#### 5 · Breakfast in Bed

**Teach two independent effects.** Keep the falling ball, basket, cord, covered bun and misdirected fan. With just the cord the scent rises past Pip. With just the fan show the ribbon on the lid fluttering while the bun stays sealed. A little sniff follows the first curl that approaches him. Keep this brief introduction to connections before the open puzzles.

#### 6 · Pop Goes the Toast

**Keep both inventions.** Use the trial's freely placed toaster, rail and aimable drum. The child sees the fan stopped by the vent. Accept a rising strike by ball or toast, even if the other toy stays in the tray. Check the visible paddle, the latch flash, and near misses in both build orders. Keep the two mechanisms under the same Breeze stamp. Play the click exactly once.

#### 7 · A Breezy Tea Party

**Replace the guided pair.** One initially uphill gutter, one diagonal fan, three drops, no answer rings. Wind bends drops only in free flight. Either catch a rolling drop in the breeze or blow it onto a gutter. Use the existing study's spout (260,216), 0.84 rail scale and 2200 stage units/s² wind acceleration as the starting point. Show tails only on blown drops. Keep the two tongue taps and third nose plip. Treat those two orders as examples. Uphill rails and unturned combinations can also succeed. Never imply that a specific slope or a turn is mandatory. Keep the two-piece tray. Test against the original before adoption.

#### 8 · A Recipe for Disaster

**Give the child the orange.** Put the orange on a visible horizontal release track at y=160 starting at x=96, clear of the lever. Use two visibly separated banks of release pegs, x=96–256 and x=608–736 in steps of 32. Bridge the space over the pivot, jug and linkage with a solid strip without slots. The carriage slides across it but cannot release there. Show a ghost at the nearest allowed stop before placing. Left and Right step directly between usable stops. Click a stop or press Enter to confirm and Escape to cancel. Undo restores the last stop. Check all eleven drop paths for clearance.

Keep the lever, basket and bun. Move the spout from (492,336) to (508,304) and redraw the jug linkage to match. Tray of rail, fan and cord. Start the rail downhill and the fan diagonally up. The orange choice is the point here. Avoid making a turn the automatic first move. Remove answer rings and forced rail snaps. Apply the same airborne water rule as on 7.
- Release over the lever's left end to tip the jug. Route the drop with the gutter or the fan. A single cold drop wakes Pip here. Keep the short fan solution. Watch whether choosing the orange path gives enough to think about after 7. If it feels automatic, try starting the orange on a short feeder rail that children must turn toward the lever or basket, then recheck both wake events. Show one droplet on the picture card, compared with three on 7.
- Release into the basket, connect it to the lid and blow cinnamon to Pip. Also accept the lever pulling the lid while it tips the jug. An earlier valid wake wins. On the same simulation tick, resolve contact before scent, award the first event once and keep the other stamp available on replay from an edited copy. Make water and scent visually distinct, including in silence.
- Keep the current indirect orange-to-basket rail trick feasible if possible. Check paths past the jug and lever, the orange missing the lever pivot, airborne drops drifting offscreen and the mix when both routes fire. If a toy looks solid and intercepts the intended path, move the fixture or draw its depth clearly. Only the marked release slots should accept drops.

### Tower · make the parts depend on each other

#### 9 · Rise and Shine

**Teach reflection.** Replace the mounted mirror with a loose mirror, initially flat. As on Morning 2, the wheel starts with a cord attached. Here it hangs at (448,320) and pulls the shutter. It can move with the cord attached. Offer a fan alongside the mirror. Show the difference between this ready-made link and the two empty hooks on 10. Let the child find both the height and angle for the mirror with a faint live ray. Show the difference between an aimed ray behind a shut blind and light actually reaching Pip. The child can move the wheel into a snore or aim the fan at it.

**Let the first click happen.** Give a fan-driven wheel enough time to start. The current 1.55 s idle deadline precedes the first 1.76 s click. While the drive is advancing towards that first tooth, allow up to 2.3 s from Run. Then use the usual ratchet and winding deadlines. A missed fan still ends promptly. Apply this only to the new edition. If free placement becomes pixel hunting, use a visible vertical mirror track with broad height steps, keeping the angle choice.

#### 10 · A Patch of Blue

**Clear the sky and lift the shutter.** Keep yesterday's mirror correctly mounted and the cloud on its runner. Give the player a loose wheel, a fan initially pointing up and a cord. There is no installed wheel or automatic wiring. Show the bare hooks on both ends. Make connecting this one pair quick. The choice is how to supply power. One stream can pass through the wheel and move the cloud. Alternatively, Pip can drive the wheel while a separate breeze clears the cloud. Accept both solutions equally. The shared stream is an optional discovery.

Extend the horizontal runner on both sides. A breeze striking the cloud pushes it along the runner in the direction of its horizontal component. Vertical wind can ruffle the fabric but leaves the beam blocked. Mirror the animation for leftward travel. Check that the runner clears both ends without covering the bird. Make the cloud slide and the shutter ratchet independently so either unfinished task is obvious. Retain the 2.3 s first-click allowance on 10.

#### 11 · All Aboard!

**Make the bird part of the machine.** Replace the pre-aimed fixed fan and inert basket with a loose fan initially pointing up. Keep the loose lever and cord. The door must press the pulling arm, the cord must lift the quilt and a breeze must reach the exposed ear. Give the perch a visible support band with several good pegs either side of the door. Make the wrong arm visibly slacken the cord. Aim the hook highlight at the actual quilt corner in both edit and run. The bird bows and the feathered tail fluffs in the wind. No timed input.

#### 12 · Five More Minutes

**Let the player choose the whole chain.** Retain one cord, both covers, a turnable mounted mirror, pivot fan, falling ball and basket. Keep rail, wheel and spare drum. Let the player pick a power source, choose which defence to lift and aim the corresponding effect. Either the wheel or a loaded basket can lift either cover. Preserve all four combinations and any legitimate drum shortcut. A wrong pairing shows sunshine on the mask or scent curling round the quilt. Earn the ending with either stamp. Offer the other route after the celebration without requiring it.

Check whether choosing both source and cover makes the finale feel richer than 10–11. If children simply repeat 9, try a visible story beat showing the second cover and offer a second invention after the first win. Keep the ending available immediately.

## Rules across the twelve

### Help in layers

No recipe in Help or on entry. Start with a visible goal. The first lightbulb press highlights the failed effect or moving object. The next shows one related cause, such as a spinning but disconnected wheel.

After that second clue, ask the child to run the machine once before offering a ghost layout. Let Stop count and keep the last clue accessible while waiting. A third press before Run highlights Run without advancing. Give a clear, labelled button for requesting the example after the attempt. On multiple routes offer distinct icon choices at that last step. Keep the chosen route until changed. Provide text labels for screen readers. A tap outside, Escape or another edit hides the overlay and keeps the clue stage and route. Fresh resets both. Do not lose the attempt when the player edits after running. Never place pieces for the child.

### Legible misses

Keep normal peg snapping and broad hit areas. Show the last useful contact and save exact placement guides for requested examples. Use a short arc or airflow trace and one reaction. A fan blowing the wrong way should still turn and rustle something. Keep rotation meaningful. Vary the starting angles so children need to look before turning. A spare should visibly do something or offer another route. Keep campaign trays to four distinct kinds, including alternate choices, without adding new menus.

### Pacing

Use the same quiet wall, conditional pegs, clock badge and contextual tray on all twelve Challenge boards. Keep the separate stage trial intact. No camera movement, toy shrinkage or additional clutter. Preserve 48 CSS pixel targets at 1280 × 720, keyboard and drag-free operation, reduced motion, speed controls and the existing retry loop. Never time out a viable fan or snore. Replay both quiet and busy boards muted. Use original per-material sounds, sustain the score across retries and check rapid repeats on real speakers.

### Wind in Challenge

Air passes through ordinary toys including rails, wheels, levers and the perch. Show it continuing behind them. Clip the stream at the closed vent on 6 and at Pip. The drawn stream and affected objects must agree. Keep the existing snore rules.

Only airborne drops receive fan acceleration, including in Challenge Tinker. Retain the study’s first matching stream in stable saved order for overlapping fans. Use a speed ceiling of 1,600 stage units/s before tuning, above the observed peak of about 1,535. At 120 Hz a drop then moves at most 13⅓ units per tick. Test swept contact at rail edges, the nose and the roof. Rerun the solution sweep after tuning. Classic, the stage trial and their Tinker runs keep their original physics.

### Accessible feedback

Pair each animation with a readable held pose. Use a bent streamer, a raised cap edge with weight marks, a hanging slack loop and the bird facing the last contact. In reduced motion give blown drops a still directional notch and a short static path after the run. Use bead silhouettes for cold water and a curling ribbon with a bun symbol for cinnamon. Keep all cues usable in monochrome and silence. Test keyboard and click-only operation for the weight swap, orange stops, wheel attachment, tiered clues, route selection and their undo or dismissal.

## Evidence and outstanding tests

### Kitchen

These are solver probes, separate from a child playtest. On 7 neither toy alone worked across 676 rail and 3,856 fan layouts. The first study checked 3,792 fan layouts. Extending the sweep through the last legal column added 64 more misses. Around the two examples each piece kept 4–6 wins in its local 3×3 square including centre. Offline clicks worked for both orders in the study. Two independent sweeps found 2,139 winning pairs in 2,539,408 legal combinations. Of those wins, 350 used both starting angles. Fable also found 289 where air crossed the gutter line. Neither the number of winning positions nor a successful simulation establishes child comprehension.

For 8 I used the study's wind solver with the proposed spout, free peg placement and the fixed orange relocated per run. At x=192, five rail and 24 fan placements delivered cold water in the sampled grid. At x=192,224,256 the lever could pull the lid. At x=608,640,672,704,736 the basket could power scent. From x=96 a rail, fan or drum alone never won in the sample. This checks physics only. Geometry, editor, art and release track controls are unbuilt. The [kitchen audit](planning/kitchen-audit.mjs) uses a clean export of the exact study solver and reproduced these numbers. It also found rail-fed baskets from the initial orange position. Check clearance in the art before choosing those examples.

### Tower

On 9, Classic misses with a fan at (192,320) driving the wheel at (448,320) in all 20 breath phases. In an isolated test of the proposed tether and timing, temporarily suppressing the premature idle check for a driven wheel let it click three times and wake Pip at 5.44 s at phase zero. It worked for all 20 phases. Both an absent and a misplaced fan, with the wheel away from Pip’s breath, still missed at 1.56 s. This test models the fix. The regular game still ends that run early.

The proposed samples on 9–11 passed layout validation and solved across 20 starting phases. The Morning 10 tests use a rightward fan. The new directional cloud still needs explicit left, right and vertical checks. The following counts vary one piece at a time at phase zero. The denominator counts distinct legal positions within one peg of the example, including the example. No new board is signed off for shipping.

| Candidate | Sample coordinates in stage units | Successful positions |
|---|---|---|
| 9 · reflection | Mirror (704,512) at 45°, wheel (448,544) | Mirror 5/9, wheel 9/9 |
| 9 · fan | Same mirror, tethered wheel (448,320), rightward fan (192,320) | Timing probe only |
| 10 · one stream | Fan (192,320) facing right, wheel (448,320), cord to shutter | Fan 9/9, wheel 9/9 |
| 10 · two sources | Same fan, wheel (448,544), cord to shutter | Fan 9/9, wheel 9/9 |
| 11 · door | Fan (320,480) facing right, lever (992,320), cord to quilt | Fan 9/9, lever 3/3 on the existing support row |

### Reproduce the evidence

Use a checkout containing 233a898 and the planning files. Run `node planning/campaign-audit.mjs` against the 233a898 game sources for the baseline, contact counts, tower examples and the timing regression. Run `node planning/kitchen-audit.mjs` for the two kitchen probes. Add `--all` for the full rail × fan sweep. These checks do not touch player storage.

The study is a local artifact. Use `node planning/tea-study.mjs` to recreate it from a temporary export of 233a898 using [the study patch](planning/tea-study.patch). Add `--check` to compare with the existing study instead of writing it. Both example positions match the reviewed build. Carry this document and the planning sources into the single draft PR with the first approved implementation checkpoint. Keep generated studies and scratch files out of the PR.

## Delivery after approval

### One draft PR

- **Opt in.** Build `challenge.html` beside `index.html`. Label Challenge clearly. Use the same roomier stage on all twelve mornings, including the free toaster on 6. Keep `index.html` as Classic and `prototype.html` as the existing stage trial. Existing profiles open on Classic with a visible way to try Challenge. Keep Classic as the default for new installs until the owner decides to promote Challenge.
- **Checkpoint 1.** Capture current machines, input paths, art and audio. Establish isolated saves and layered clues. Recheck the workshop, 5 and 6.
- **Checkpoint 2.** Compare 7 and 8 together. Check both orders of the fan and gutter, both orange destinations and the quickest cold-water solution.
- **Checkpoint 3.** Test 9–11 as a sequence. Check when children notice an attached cord, a missing one and the wrong end of a lever.
- **Checkpoint 4.** Verify all four combinations on 12 and play the full campaign. Refresh builds at each checkpoint on the existing branch.

### Protect pictures before changing fixtures

Use distinct storage and recovery keys per edition. Tag new saves and backups with their edition. Keep the finale flag, stamps, drafts and inventions separate. Reject mismatched imports before writing. Retain the reader for untagged Classic saves and old trial envelopes in their respective editions. Preserve the existing prototype’s once-only copy from Classic.

Challenge starts empty. Keep the old board definitions, trays and physics for Classic and the stage trial. Never silently convert pictures or Tinker saves. Verify upgrade, downgrade, reload, failed writes, corrupt saves, isolated seeds and backup round trips.

### Audit each checkpoint

- Test empty runs, every single change including rotations and wires, each intended solution with each operation removed, nearby pegs, plausible shortcuts and all supported source and hook pairs.
- Check 20 breath phases, 100 identical replays at a fixed phase, three speeds and both keyboard and pointer paths. Recheck all 14 original stamp examples and the drum alternative in the old editions.
- Seek three distinct successful nearby positions per freely placed reference piece, varying one at a time. Test track detents separately. Fix fragile examples by widening visible catches or repositioning fixtures. Preserve alternative wins.
- Check clearance under the orange stops, the Morning 9 fan timeout, directional cloud motion and rays passing wheel and fan positions.

### Judge the result with people

**Compare the puzzles fairly.** Run the original and revised puzzles in temporary sessions within Challenge. Reverse the order across families. Hold the roomier stage, hint policy, controls, free toaster, window size and sound settings constant. Hide the blue answer rings in both versions until the final requested clue. Keep the old rail snapping as part of the old puzzles. Test stage and clue changes separately on identical machines. The existing standalone comparison varies several factors and is for exploration only.

Invite five children aged 6–10 with guardian permission. Include a beginning reader, a trackpad user and older independent players. Use brief sessions. Keep anonymous notes with permission and no recordings or telemetry. Let children play without clues first. Ask what will move next and why they changed a piece. Record attempts, first clue requested, unprompted alternate attempts and whether a miss suggests a sensible next move.

| Watch for | How to respond |
|---|---|
| A child predicts correctly but repeatedly misses the drop | Improve tolerance before changing the puzzle. |
| Children immediately turn every piece | Vary the starting angles and preserve working alternatives. |
| Younger players stall on 7 | Strengthen the first visible cause and the feedback after a miss. |
| The fastest solution on 8 feels like a step back | Test the feeder variation against the movable orange. |
| Nobody tries a second route | Offer a wordless invitation to try another machine after the first win. |
| 12 feels like a repeat of 9 | Emphasise the second cover and give both inventions a distinct finale reaction. |

Carry over the first-minute targets and all art, acting, audio, combined playback, hardware and publication gates in the earlier release plan. Human checks stay pending until actually done.
