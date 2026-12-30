# Crux Workshop replay · draft PR #8

The fictional replay lives in site/flexible-demo.html. Keep the public
entry, deployment and real feed separate. All times, assignments, requested
models, readiness and outcomes are illustrative. No live activity is read
or written. Only the pinned ticket documents and PR #306 are real links.

## Work goes to available Crux

The replay opens with five builds and a planning assignment. Mauve keeps
T-0173 from the first frame to the last. No scene can suspend or resume
a build. T-0178 stays in the ready cabinet with five other tickets.

Select Review. T-0165 is queued on Cobalt's bench while Peach and Sand
finish T-0174 and T-0175. Their finished implementation folders go into
the Built racks. Built means that implementation is complete. It says
nothing about approval or merge. Each reviewer starts on receipt of the
corresponding copy. Tap a bench to inspect both the current and filed links.

Select Free Crux. After handing off the second copy, Cobalt walks to the
sofa. The spec rejection calls Cobalt back at 0:56. The first returned
copy reaches the worktop at 1:11 and the fix begins. Sand brings the rules
copy back and is free after delivery. Saffron and Mint finish T-0171 and
T-0176 before the second review. Both revised copies pass through the gate.
Only T-0165 has a simulated merge. The replay ends at 3:30 with Mauve
still working, Saffron planning and four free Crux.

The rack only opens or files work. The scenario schedules completions
separately from deliveries in site/flexible-motion.mjs. A delivery to an
occupied build bench or a seated recipient fails during timeline creation.
The physical copy locations, goal custody, work orders and seats are
snapshotted for deterministic seeking. Assignment labels and ticket links
come from the corresponding state in site/flexible-demo-model.mjs.

## Reproduce

Run from the repository root with Node, Python Playwright and Chromium.

    node tests/flexible-demo.test.mjs
    node tests/workshop.test.mjs
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Flow.html
    python tests/flexible-browser.py /tmp/workshop-qa
    python -m http.server 8111 --bind 127.0.0.1 --directory site

Use http://127.0.0.1:8111/flexible-demo.html or open the HTML export.
2× is the default speed. Tap the ticket number or a workbench to inspect
the assignment. Follow is optional. Goal pickup shows the first of three
dispenser trips. Gate intake shows both rollers and the reader.

## Checkpoint

All twelve demo tests and the workshop regressions pass. The tests cover
continuous assignments, receipt after completion, ticket links, paths,
free seats, physical handoffs, the three goals and both gate feeds.
Chromium at 390 × 844 passed the offline checks. Inspected queue, review
and recall frames. Other viewport checks and continuous playback are in
progress. Captures and the tested export are under /workspace/scratch/Flow/.
See /tmp/flowqa and /tmp/playflowlog. Physical Android remains untested.
