# Crux Workshop replay · draft PR #8

The fictional replay lives in site/flexible-demo.html. Keep the public
entry, deployment and real feed separate. All times, assignments, requested
models, readiness and outcomes are illustrative. No live activity is read
or written. Only the pinned ticket documents and PR #306 are real links.

## Follow a goal into the ready cabinet

Times below are on the replay clock. Playback defaults to 2×.

- **G-11 pickup** opens with four existing builds, Mint heading to the
  dispenser and Cobalt on the sofa. Mint brings G-11 to the bench, plans,
  files the goal and prints T-0165. All six rack slots are occupied, so
  the first overflow drawer opens. Mint deposits T-0165 at 0:32.
- **G-12 pickup** follows Mint back to the dispenser for a second goal.
  Mint deposits T-0176 beside T-0165 at 1:08. Pause at 1:13 and tap the
  cabinet to inspect all eight ticket links and their storage addresses.
  Cobalt collects T-0165 at 1:24 and starts work after placement at 1:29.
  Mint goes to the sofa while five writers are busy. T-0176 stays in
  drawer 1, slot 2 even though slot 1 is now empty.
- **Review** starts with two copies queued on Cobalt's bench. Peach and
  Sand file T-0174 and T-0175 in their Built racks. Mint leaves the sofa,
  collects T-0176 at 2:02 and places it at 2:10. The drawer closes. The
  six original tickets, including T-0178, remain available on the rack.
  Peach and Sand each receive a review copy. Tap a bench to inspect both
  current and filed links. **Free Crux** follows Cobalt to the sofa.
- **Repair** starts at 2:42. The spec rejection calls Cobalt back. The
  first returned copy lands at 2:57 and the fix begins. Sand brings the
  rules copy back while Mint continues implementing T-0176.
- **Recheck** waits for Saffron and Mint to file T-0171 and T-0176.
  **Gate intake** follows the two approved copies through the rollers.
  Saffron collects G-13 and files that reporting plan during gate testing.
  Only T-0165 has a simulated merge. At 5:05 Saffron records the result,
  four Crux are free and Mauve is still working on T-0173.

## How custody works

site/flexible-motion.mjs schedules trips, draws from the dispenser and
snapshots goal states, ready inventory, transfers, work orders, review
copies and seats. A print follows filing. The new folder moves from the
printer to the planner's grip, a slot, the implementer's grip and finally
the worktop. The cabinet count changes at the ends of deposit and pickup.
Only worktop delivery activates a new job. Copying keeps the delivered
original in place and prints a second sheet behind it.

Deposits and collections run independently. Each deposit fills the first
vacancy, adding three-slot drawers as needed. Collection looks up a
specific ticket ID and clears only its slot. Each scene saves the slot
array including vacancies and the active drawer number. Only the count
and list omit vacancies. Rewinding restores the original arrangement.

site/flexible-demo-model.mjs derives assignments from the current snapshot.
The chapter descriptions and pinned ticket documents never seed a future
rack. site/flexible-demo.mjs renders the room, counters, links and inspector
from the same snapshot. Follow is optional.

## Reproduce

Run from the repository root with Node, Python Playwright and Chromium.

    node tests/flexible-demo.test.mjs
    node tests/workshop.test.mjs
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Flow.html
    python tests/flexible-browser.py /tmp/workshop-qa
    python -m http.server 8111 --bind 127.0.0.1 --directory site

Use http://127.0.0.1:8111/flexible-demo.html or open the HTML export.
The browser suite intercepts a local test URL with the exported HTML and
blocks other requests. Screenshots include both transfers at 390, 844 and
1360 pixels wide, plus the eight review trips and gate intake.

## Verification at 97975ff

All 18 demo tests and the workshop regressions passed. The browser suite
checked 12 viewports from 320 to 1360 pixels wide with no page errors or
additional requests. It measured all eight ready folders together at
103 canvas pixels across the gold strip. The cabinet inspector kept the
second folder in slot 2 after pickup of the first. The model tests cover
reuse of empty slots and storage across additional drawers. The replay
itself uses one overflow drawer.

A separate offline playback at the default 2× speed ran from the opening
through the simulated merge, resizing twice. The count was 6 → 7 → 8 → 7 → 6.
Managed Chromium blocks direct file navigation, so this run used a local
Playwright route. Direct device file opening remains unverified.

The standalone Crux-Shared-Cabinet.html matches the browser test export.
Crux-Shared-Cabinet.mp4 shows both deposits and pickups in 59.5 seconds.
Both review artifacts are outside the repository.
