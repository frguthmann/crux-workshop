# Painted workshop · draft PR #8

The replay lives in site/flexible-demo.html. All assignments, model requests
and results are fictional. The demo has no feed dependency or production
writes. Keep it separate from the live entry.

## Current behavior

The full room opens at 2× playback. Follow is optional. Tap a workbench to
pause and inspect its Crux, ticket, job and requested model. Closing the
panel restores playback if it was running. The asterisk denotes a request.
The demo cannot confirm which model ran. Open the ready cabinet for three
tickets and two goals.

Watch Sofa break for Mauve's round trip. Sand and Mint head to the sofa
after delivery. Mauve and Cobalt also finish work later. Merge ends with
four seated and two still working. Pending deliveries preserve the previous
assignment until a copy arrives. Gate intake shows a physical reader taking
each copy after the second review. The rejection occurs in spec review.

## Reproduce

Run these commands from the repository root. The browser check needs
Python Playwright and a chromium executable on PATH.

    node tests/flexible-demo.test.mjs
    node tests/workshop.test.mjs
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Atelier.html
    python tests/flexible-browser.py /tmp/workshop-qa
    python -m http.server 8111 --bind 127.0.0.1 --directory site

Use http://127.0.0.1:8111/flexible-demo.html or open the HTML export.
The browser check exports its own copy and writes viewport, model, cabinet,
lounge, handoff and gate captures to the specified directory.

## Art checkpoint after 95dc980

Larger workers use separate working, walking and seated scales. New lamp
light, window reflections, a reading shelf, a steel press and articulated
drives share the original painting. The west aisle now turns above the shelf.
All eight replay checks passed, including shelf and press clearances.
Inspected delivery and gate frames with Chromium. The intermediate browser
captures in /workspace/scratch/dress predate the final west turn. Re-run
browser QA after the controls and desktop roster pass.

## Earlier verification at 95dc980

Seven demo checks and the workshop regression suite passed. Motion tests
sample at 60 Hz. Browser checks passed at 320×640, 360×740, 384×690,
390×844, 740×360, 844×390, 768×1024 and 1360×1060 with no page errors
or additional requests. A separate offline run completed at 2× through
portrait and landscape resizes, including panel pause and resume.

This task's output directory is /workspace/scratch/FinalAtelier/. Inspect
viewport-390.png, model.png, lounge-390.png, handoffs.png and gate-sequence.png.
The standalone Crux-Workshop-Atelier.html matches a fresh export byte for byte.
No blocking visual defects were seen in the sampled frames. Small phone
badges are abbreviated. The tap panels provide a larger view. The next check
is opening the downloaded file on physical Android hardware, including
browser chrome and changing orientation. Chromium emulation was used here.
