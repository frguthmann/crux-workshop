# Painted workshop · draft PR #8

The replay lives in site/flexible-demo.html. All assignments, model requests
and results are fictional. The demo has no feed dependency or production
writes. Keep it separate from the live entry.

## Current behavior

The full room opens at 2× playback. Follow is optional. Tap a workbench to
pause and inspect its Crux, ticket, job and requested model. Closing the
panel restores playback if it was running. The asterisk denotes a request.
The demo cannot confirm which model ran. Open the ready cabinet for five
tickets and the status of three fictional goals.

Goal pickup replays the opening trip. Mint collects G-11, Peach collects
G-12 after returning the spec copy and Saffron collects G-13 after serving
the gate. The dispenser above the benches also opens the cabinet. A goal
stays in stock until the lift ends. Each green folder is carried to the
planner's own bench before writing begins. The first two plans slide into
the filing slot before the next assignment. G-13 is still in progress at
the end. These goals have no external URL.

Watch Sofa break for Mauve's round trip. Sand and Mint head to the sofa
after delivery. Mauve and Cobalt also finish work later. Merge ends with
four seated and two still working. Recipients clear their worktops before
the courier sets out. Gate intake shows a physical reader taking
each copy after the second review. The rejection occurs in spec review.

## Reproduce

Run these commands from the repository root. The browser check needs
Python Playwright and a chromium executable on PATH.

    node tests/flexible-demo.test.mjs
    node tests/workshop.test.mjs
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Mauve.html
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
console ID to inspect a ticket. The cabinet lists five direct links.
Only the twelve files pinned in flexible-demo-model.mjs and T-0165's
verified PR #306 have links. Never infer a PR number from a ticket ID.
The public documents are real. Assignments, readiness and outcomes are
fictional. The demo needs no network until the user opens a GitHub link.

## Worktop and rack

Choose Review and watch the upper left bench. At 0:21 Peach starts raising
T-0174 into the rack. By 0:24 the bench is clear. The spec copy of T-0165
lands at 0:29. Tap Peach for separate links to the active and paused tickets.
After review and planning G-12, Peach lowers T-0174 at the start of Recheck
and resumes the same build at 1:57. Cobalt pauses T-0178 for the repair.
Mauve puts away T-0173 before taking a break and resumes it on return.
Completed builds remain visible as Built. Only T-0165 goes through the gate.
T-0172 and T-0179 stay in the cabinet throughout the fictional replay.

All work orders use one folder drawing, including both copies, the moving
hand grip, rack, goal tray and gate belt. The large front plate identifies
the assignment. The smaller physical folder moves. At a handoff, the
courier can briefly obscure the rack while walking in front of it.

## Mauve and T-0173

Sofa break now starts at 0:45.75 with the folder still on the lower
middle worktop. The cradle rises before Mauve walks away. The hardware,
ticket plate, rack and console stay with T-0173 throughout the break.
Tap the console ID or open the bench to find the original ticket.
The folder lowers at 1:09.86 and work resumes at 1:12.06.
The 3:24 export predates the rack and hid the folder while Mauve rested.
Use the 3:52 export named Crux-Workshop-Mauve.html.

Eleven demo tests and the workshop regressions pass. On Chromium at
390 x 844 the new test measures the folder edge at 37 points in each
direction and every quarter second while the worker is away. It travels
53 canvas pixels, stays in the rack and returns to the same position.
The test also checks the console link and the shortcut start.
All twelve Chromium viewport checks passed on the 81a198e HTML export.
No page errors or additional requests were observed. Offline 2× playback
kept T-0173 selected from pause through resume, including after opening
the stored ticket panel on the bench. The Library HTML is byte-identical
to the tested copies. Physical Android remains untested.

The task directory is
/workspace/scratch/Mauve/ with Mauve-T0173.mp4, Mauve-T0173.png and
Mauve-Sofa.png. See /tmp/mauvetest-390, /tmp/mauve-other-log and
/tmp/mauveplay-log. The silent video captures 316 frames from the
standalone replay at 2× with the current message below the canvas.

## Earlier verification at e89cf6a

All eleven demo tests and the workshop regression suite passed. The new
test follows each deposit, verifies a clear worktop before the first copy
arrives and checks the same paused ticket resumes. Both grips, the first
delivery, the two distinct links, the sofa and gate have been inspected.

Chromium passed all twelve viewport checks with no page errors or extra
requests. The 390 x 844 run also passed a new canvas regression test.
The solid band below the ID measured 103 pixels in hand, at initial build,
both reviews, repair, resume, recheck and gate. The upright rack measured
104 pixels. These are canvas pixels, independent of screen scaling.

The 2× offline replay reached merge after pausing for details and resizing
twice. The three shortcuts worked. Chromium policy blocks file URLs here,
so Playwright served the export locally and then disabled network access.
Opening the downloaded HTML directly on physical Android remains untested.

The Library copy matches both tested exports byte for byte. Task files
under /workspace/scratch/Racks/ include Crux-Workshop-Racks.html,
Crux-Bench-Sequence.png, Crux-Review.png, Crux-Links.png and Crux-Gate.png.
See handoffs.png for all eight trips, links-390.png for the two tickets
and feed-844.png for the landscape layout. The task logs are in
/tmp/testracks-final, /tmp/rackmeasured and /tmp/playrack-final.
