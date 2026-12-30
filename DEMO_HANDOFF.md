# Crux Workshop fictional replay

PR #8 builds on c4c3e15, 80748e3 (motion) and 4e092e2 (scene).
The replay uses local artwork and scripted roles only. Leave the live entry, feed and deployment alone.

## Reproduce

From the repository root, run the following commands.

```sh
node tests/flexible-demo.test.mjs
node tests/workshop.test.mjs
node tools/export-flexible-demo.mjs /tmp/Crux-Workshop.html
python tests/flexible-browser.py /tmp/crux-qa
python -m http.server 8111 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8111/flexible-demo.html for the source version.
The optional browser test needs Python Playwright and Chromium. It exports the same
standalone HTML and creates handoffs.png and viewport-*.png in its output folder.
The task copies are in /workspace/scratch/Crux/. For a phone, download the HTML
and open in a browser with JavaScript enabled. Tap Room for the wide view or
Follow to resume tracking after a swipe. Scrub or use the six chapter buttons.

## Checks and limitations

Both Node suites passed. Motion tests check foot continuity at 60 Hz, actor
spacing, the rear aisle, custody of both copies and registration with the
original grip. The projected worktop overlaps legs by design. Chromium checked
the standalone page with no subrequests, all chapters, replay controls, and
24 transfer keyframes at 1360×1060, 390×844, 360×740 and 844×390.
The screenshot sheet shows eight trips in order, from lift through placement.
The phone sizes were emulated. Direct file navigation was blocked by the managed
browser. HTML was tested as a local response with subsequent networking disabled.

The original side views also serve for short depth movements. Neighboring tail
tips can overlap on left-facing deliveries. If refining these, adjust the tail
mask instead of moving a dock independently of the baked hand. Portrait follow
mode crops the monitors. The Room button restores the full scene. Next verify
the download and local opening behavior on a physical Android device.
