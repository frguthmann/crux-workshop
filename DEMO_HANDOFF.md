# Two-row fictional replay · PR #8

This branch follows 5c4afb4 and f1af357. Keep the production entry, feed and
workflow unchanged. The scene uses local art and the fictional T-0165 timeline.

## Reproduce from the repository root

```sh
node tests/workshop.test.mjs
node tests/flexible-demo.test.mjs
node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Two-Rows.html
python tests/flexible-browser.py /tmp/workshop-qa
python -m http.server 8111 --bind 127.0.0.1 --directory site
```

Use http://127.0.0.1:8111/flexible-demo.html for the source version. The browser
test uses Python Playwright and Chromium. It exports the standalone HTML and
captures handoffs.png, gate-sequence.png and viewport, rest, sit, rise and feed
screenshots in the chosen directory. Task copies are in /workspace/scratch/Workshop/.

## Visual review

Playback starts at 2× unless reduced motion is enabled. Use Room for the whole map,
Follow to resume tracking, and Sofa break or Gate intake to watch those sequences.
The clock displays scene time. The desktop camera keeps both rows in view when
height permits. The fixed message strip repeats the active ticket and verdict.

- A2 carries two copies to A1 and A3. During review, B2 walks between the desks,
  circles the sofa arm and sits at about 00:26. B2 returns by the same path.
- Spec fails while rules passes. Both copies go back to A2. After the fix, B1
  and B3 recheck the work. The gate stays blocked during correction.
- Around 01:34 and 01:47 the intake moves each copy behind the reader. The two
  lights count accepted copies. Tests begin only after both arrive.
- Motion coordinates, seat path and custody are in site/flexible-motion.mjs.
  The art manifest derives carrying directions from the timeline. The renderer
  masks legs at each worktop and the gate housing covers the moving folders.

Both Node suites passed, including six replay tests for identity, review order,
grip, 60 Hz foot continuity, clearances and gate custody. Browser checks cover
1360×1060, 390×844, 360×740, 320×640, 844×390 and 740×360, including the
status strip, tracking and controls. The export uses a local test response
with all subsequent network access disabled.

Phone sizes are emulated. The next manual check is opening the downloaded file
on physical Android hardware. Room is a compact overview on phones, so use
Follow for readable desk text. Short vertical steps retain the original side
poses. This scenario shows a failed spec review and a successful final gate.
