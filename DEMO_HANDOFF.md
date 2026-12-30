# Responsive workshop · PR #8

The fictional replay opens on the complete room. The optional Follow camera
uses the same scene. Open Ready cabinet on the upper left or under the controls
to inspect three fictional tickets and two ready goals. Opening it pauses the
replay and closing it restores the prior playback state. No live data is used.

## Reproduce from the repository root

```sh
node tests/flexible-demo.test.mjs
node tests/workshop.test.mjs
node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Room.html
python tests/flexible-browser.py /tmp/room
python -m http.server 8111 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8111/flexible-demo.html for the source version.
The Python test uses Playwright and Chromium. It generates the standalone file,
viewport screenshots, cabinet.png, handoffs.png and gate-sequence.png in the
chosen directory. Task copies are under /workspace/scratch/Responsive/.

## Verified at 5f79ca2

Both Node suites passed, including six replay tests. Chromium verified the local
export with subsequent networking disabled at 320×640, 360×740, 384×690,
390×844, 740×360, 844×390, 768×1024 and 1360×1060. The test exercises both
cabinet buttons, the camera toggle, chapters, clips, replay and framing. A separate
continuous playback run checked cabinet pause and resume, switching between
portrait and landscape, both clip shortcuts and completion without page errors.

The shared 1224×1480 scene uses a single stroked perimeter. Foreground masks
use desk coordinates from flexible-motion.mjs. The gate is below the lower row,
so the second delivery faces left. Preserve the two open crossings and the
registration of the intake with its dock when changing the scenery.

Next check local opening and device font rendering on a physical Android phone.
The tests used emulated viewports. On very small displays, Follow enlarges the
active bench. Short vertical movements still use the original side-facing cels.
