# Crux Workshop replay · draft PR #8

The fictional replay lives in site/flexible-demo.html. Keep the public
entry, deployment and real feed separate. All times, assignments, requested
models, readiness and outcomes are illustrative. No live activity is read
or written. Only the pinned ticket documents and PR #306 are real links.

## Follow a goal into the ready cabinet

Times below are on the replay clock. Playback defaults to 2×.

- **G-11 pickup** starts with four existing builds, Mint heading to the
  dispenser and Cobalt on the sofa. Mint brings G-11 to the bench, plans,
  files the goal and prints T-0165. The ready count rises from six to seven
  at 0:30. Cobalt collects the folder at 0:45 and the count returns to six.
  Implementation starts after placement at 0:48. Mint walks to the sofa.
- **Review** starts with two copies queued on Cobalt's bench. Peach and
  Sand file T-0174 and T-0175 in their Built racks before receiving the
  spec and rules copies. Built means implementation is complete. Tap a
  bench to inspect the current and filed links. **Free Crux** follows
  Cobalt to the sofa after the second handoff.
- **Repair** starts at 1:42. The spec rejection calls Cobalt back. The
  first returned copy lands at 1:57 and the fix begins. Sand continues
  the independent rules check while Peach takes a planning assignment.
- **G-12 pickup** jumps to Peach's dispenser trip at 2:01. Peach files
  G-12, prints T-0176 and deposits the folder at 2:22. Mint leaves the
  sofa, collects it at 2:34 and places it at 2:41. The same six original
  tickets remain available, including T-0178. Sand returns the rules copy.
- **Recheck** waits for Saffron and Mint to file T-0171 and T-0176.
  **Gate intake** follows the two approved copies through the rollers.
  Saffron collects G-13 and files that reporting plan during gate testing.
  Only T-0165 has a simulated merge. At 4:50 Saffron records the result,
  four Crux are free and Mauve is still working on T-0173.

## How custody works

site/flexible-motion.mjs schedules trips, draws from the dispenser and
snapshots goal states, ready inventory, transfers, work orders, review
copies and seats. A print follows filing. The new folder moves from the
printer to the planner's grip, the tray, the implementer's grip and finally
the worktop. The cabinet count changes at the ends of deposit and pickup.
Only worktop delivery activates a new job. Copying keeps the delivered
original in place and prints a second sheet behind it.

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

## Verification at 556baab

All 16 demo tests and the workshop regressions passed. The browser suite
checked 12 viewports from 320 to 1360 pixels wide with no page errors or
additional requests. It measured both folders on the printer, both trips,
the cabinet tray and the receiving worktop. Each measured 103 canvas pixels
across the gold strip. The two exports matched byte for byte.

A separate offline playback at the default 2× speed ran from the opening
through the simulated merge, resizing twice. The count was 6 → 7 → 6 → 7 → 6.
Managed Chromium blocked direct file navigation, so this run also used a
local Playwright route. Direct device file opening remains unverified.

The standalone Crux-Workshop-Flow.html and the two 2× excerpts in
Crux-Cabinet-Flow.mp4 are review artifacts outside the repository.
