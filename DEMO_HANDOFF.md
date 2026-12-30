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
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Tickets.html
    python tests/flexible-browser.py /tmp/workshop-qa
    python -m http.server 8111 --bind 127.0.0.1 --directory site

Use http://127.0.0.1:8111/flexible-demo.html or open the HTML export.
The browser check exports its own copy and writes viewport, model, cabinet,
lounge, handoff and gate captures to the specified directory.

## Lamplight · ticket links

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

Each build now shows a numbered work order, and the crew panel includes
the current ID. Tap a bench, crew member, carried copy, gate ticket or the
console ID to inspect a ticket. The cabinet lists three direct links.
Only the twelve files pinned in flexible-demo-model.mjs and T-0165's
verified PR #306 have links. Never infer a PR number from a ticket ID.
The public documents are real. Assignments, readiness and outcomes are
fictional. The demo needs no network until the user opens a GitHub link.

Nine replay tests and workshop regressions passed. Browser checks cover
twelve viewports, cabinet links, bench changes, the two review copies,
gate inspection and clearing stale links. A separate touch test intercepted
six new tabs and checked the URLs against the public repository tree and
PR metadata. All twelve linked paths matched the revision in the source.
The final link icons use inline graphics to avoid missing font glyphs.
The final dialogs were checked for horizontal overflow at all twelve sizes.

The tested export matches the Library copy. See /workspace/scratch/LinkedTickets/
for Crux-Workshop-Tickets.html, Crux-Tickets.png, Crux-Links.png and
Crux-Ready.png. /workspace/scratch/TicketLinks/ holds the browser suite
captures before the icon polish. Chromium emulated touch and rotation.
The remaining device check is to open the downloaded file on physical
Android and follow a link to GitHub with browser chrome visible.
