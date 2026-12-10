# Test: FILTERS rack

The M464, M404, M462, M462A, M462B (and M402B) filters and equalisers as inserts on router inputs.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs Filters.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- browser: the XTM built and opened headless, PROCESSING → FILTERS pressed: at least 10 modules; M464, M462, M404, M462A, M462B, M402B shown; no part spilling out of a module, no script error
- api (when the Tap answers on :8467, GET only): `/api/racks` answers 200 JSON with the listed keys

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open PROCESSING → FILTERS. Pick a router input on a module's RECEIVER: the IN bars move; it transmits `<source>.Filtered` or `.Equalized`.
2. On the M464 turn HF CUT and LF CUT through their eleven positions: each key's lamp lights and the OUT bars change.
3. On the M404 press EQUALIZER ON (amber lamp), switch HI / BOTH / LO.
4. On an M462 / M462A / M462B turn a band's gain: the sound changes; double-click a knob: back to its default.
5. Hold a model number 0.6 s: the module goes first in the rack and its deep settings (IN VU, PREAMP, the measured curve, SETTINGS, OUT VU) fill the rest. Hold again or Escape: back.
6. Rest the pointer on a control: its `/api/racks` call shows.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
