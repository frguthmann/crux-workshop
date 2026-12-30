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

## Lamplight · verified build 6d86b80

Working, walking and seated poses have different scales. Lamp light, window
reflections, a reading shelf, a steel press and its drive use the original
painting. The west aisle turns above the shelf. The console follows the
current courier. Open any of the six crew cards or benches to inspect a
request. The arrow keys change chapters and Space toggles playback when
focus is outside a control.

Sand's break now begins on the first step away from the recipient.
The gate operator stays on duty until the folder enters the press.
Chapter and clip buttons reset the page scroll so a sticky scene cannot
move the status off the top of a short desktop window.

Eight replay tests and the workshop regression suite passed. Chromium
verified all twelve viewports from 320×640 to 1360×1060, including
568×320, 540×560 and 1280×720. The export requested no other resources.
The browser suite checks the cabinet, six benches, roster, chapter keys,
Sand's departure and both clip shortcuts. The full offline replay also
completed at 2× with a pause for inspection and two orientation changes.

The tested export matches the Library copy byte for byte. The task files
are in /workspace/scratch/Lamplight/ with Crux-Workshop-Lamplight.html
and Crux-Mobile.png, Crux-Desktop.png, Crux-Review.png, Crux-Intake.png,
Crux-Landscape.png and Crux-Sofa.png. See /workspace/scratch/LamplightQA/
for the generated handoffs.png and gate-sequence.png contact sheets.
The test logs are /tmp/checked and /tmp/lastlog2 in this workspace.

On small screens the model badges are short. Tap a bench for a larger
view. The remaining device check is to open the downloaded file on a
physical Android phone and rotate it with browser chrome visible.
