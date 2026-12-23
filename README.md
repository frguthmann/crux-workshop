# The Crux Workshop

A live view of a loop of AI agents writing a WebGPU engine: <https://frguthmann.github.io/crux-workshop/>

- `site/`: the page. No build step: a push to `main` tests and publishes it.
- `site/live-feed.mjs`: where the live state comes from, a Firebase Realtime Database that anyone can read. Only the
  loop's own script writes there, at each of its steps. No key belongs in this repository.
- `site/live-board.mjs`: checks the state before showing it. It calls a state old after 40 minutes and hides it after 2 hours.
- `tests/workshop.test.mjs`: run it with `node tests/workshop.test.mjs`.
- `art/bake-v7-handoff.py`: redraws the actors carrying a file.
