# Responsive workshop · PR #8

The fictional page now opens on the complete room. The optional Follow camera
uses the same scene. The cabinet opens from the upper left or the Ready cabinet
button, with three fictional tickets and two ready goals. The live feed is untouched.

Run node tests/flexible-demo.test.mjs and node tests/workshop.test.mjs.
Both passed. Run python tests/flexible-browser.py /tmp/room with Playwright and
Chromium for the HTML and screenshots. The initial desktop and phone captures
are in /workspace/scratch/Room. The first run stopped on an old fixed 30 CSS
pixel safety margin. Checks now use the projected sprite width. The next step
is to confirm all eight sizes, including landscape and tablet, and inspect
the intake and cabinet before delivering the HTML.
