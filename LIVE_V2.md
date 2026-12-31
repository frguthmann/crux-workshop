# Crux Workshop · Live V2

Open `/v2.html` on a server serving the `site` directory. The V1 entry
point is still `/index.html`. The fictional replay remains available at
`/flexible-demo.html`, including its offline export.

    python -m http.server 8111 --bind 127.0.0.1 --directory site

Visit http://127.0.0.1:8111/v2.html. Tap any workbench, crew card, the
cabinet, Jarvis or the final gate for details. An asterisk marks a
requested model. A dash means no model was confirmed or requested in
the available data. The interface uses English labels. Unrecognised
producer text is preserved as supplied.

## Read-only data

The page imports V1's public reader, snapshot validation, expiry rules,
slot allocation, model evidence, link validation and automatic consoles.
It subscribes to Firebase while visible, with GET refreshes if the stream
is quiet. No changes to the publisher, Firebase configuration or V1 are
required. V2 uses a separate renderer entry point and shares artwork
and coordinates with the standalone replay. The live page does not load
the fictional scenario.

Missing inventory is distinct from an empty list. A stale snapshot
(after 40 minutes) or a failed read pauses movement and marks the last
known state. After two hours the old assignments and inventory are
removed. A refresh ignores older observations. The first state on load
or reconnection is drawn directly.

## What movement means

The feed records snapshots. A walk illustrates a change between fresh
observations. The path and timing are local to the viewer. The roster
shows the latest reported state immediately. Each Crux has a fixed
workbench and a seat, with independent routes and delays at shared
crossings. Waiting agents retain their benches. Reduced motion skips
transitions.

A physical pickup needs a previously free Crux, a ticket leaving its
visible ready slot, and a single new active implementation of that ID.
If the slot was reused immediately or attribution is ambiguous, the
latest assignment is shown directly. An in-transit ticket is already
excluded from the available count. The cabinet inspector lists all
drawers and blocked tickets.

The feed does not establish a complete chain of events for goal printing,
review handoffs or consumption at the gate. V2 displays reported roles,
tickets and gate activity without reconstructing those missing steps.
The maintenance summary is abbreviated. The classic view remains
available for full reports.

## Local checks

    node tests/v2.test.mjs
    python tests/v2-browser.py /tmp/crux-v2-qa
    node tests/workshop.test.mjs
    node tests/flexible-demo.test.mjs
    node tools/export-flexible-demo.mjs /tmp/Crux-Workshop-Flow.html
    python tests/flexible-browser.py /tmp/workshop-qa

The V2 browser test uses local assets, an intercepted GET and controlled
EventSource messages. It does not depend on the public feed. It checks
the rendered pickup, six seats, ticket links, 12 viewport sizes, missing
and old snapshots, recovery and reduced motion.
