# Filters.WBSps.ca: the FILTERS bucket

The FILTERS bucket of the Ward-Beck XTM. It holds the Ward-Beck cut filters, equalisers and a noise reduction, as
inserts on the inputs of the router.

- The XTM shows it under **PROCESSING → FILTERS**.
- The [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) runs the DSP
  (`apps/inserts/src/racks.rs`, `/api/racks`).

| Module | Name | Face |
|---|---|---|
| **M464** | High Pass Low Pass Filter (1976\|9) | HF CUT and LF CUT, eleven positions each. Each has a key with a wire to its lamp. |
| **M404** | Hi-Lo Pass Equalizer (1968\|1) | HF CUT ×1K, the HI / BOTH / LO selector, LF CUT ×100 (with OFF), EQUALIZER ON (white key, amber lamp) |
| **M462** | Equalizer (1974\|7) | LF / MF / HF, shelf or bell, HI Q |
| **M462A** | Equalizer Module (1976\|9) | LF 50 / 150, swept MID with Q, HF 10k, DRIVE |
| **M462B** | Parametric EQ (1974\|7) | LF, LMF and HMF with Q, HF |
| **M402B** | Effects Equalizer (1970\|3) | HF, PRES on five frequencies, LF on four or OFF, LF CUT |
| **M466S** | Noise Reduction (face: M401 NOISE SUPPRESSOR) | REDUCTION, THLD, NR, RLS, LEARN, ADAPT, SMOOTH, HUM 50 / 60, a square VU |

## Buckets

| Bucket | Modules |
|---|---|
| 1 | Four pairs M464 + M462, then two M466S |
| 2 | Four pairs M404 + M462A, then two M462B |
| 3 | Four pairs M404 + M402B, then two M466S |

## The faces

- The M464 and the M404 come from the hole traces and the drawings of their repos.
- The M462, M462A and M462B copy their VST3 / CLAP faces. A square elbow wire goes from the frequency of each band
  to its gain knob. On the M462A and M462B the name of the band is in the wire, at the 0 of the gain knob. The gains
  are on the right. The Qs are below their frequencies.
- The M402B follows the 400-series style guide: concentric switches with a winged frequency ring.

## Controls

| Control | What it does |
|---|---|
| RECEIVER | Below each module. Picks the MXL flow that the module takes (1 … 64 channels). The output of another module makes a chain. |
| Output | The module transmits `<source>.Filtered` (M464, M404) or `<source>.Equalized` (M462s). |
| Bars | One bar for each channel, in and out. |
| Keys | Latch (wink switches). |
| Knobs | Turn with a drag, the wheel or the arrow keys. A double-click sets the default. |
| Lamps | Light from the meters of the module. |
| Model number | Hold it (0.6 s): the module moves to the first place of the bucket. Its deep settings fill the rest: IN VU, PREAMP (GAIN, DRIVE, OUTPUT), the frequency response (WebAssembly, Ward-Beck-Plugin-Core `web-dsp`), SETTINGS, OUT VU. Hold it again, push CLOSE or push Escape to go back. |

Rest the pointer on a control to see its `/api/racks` call. Without the Tap, the modules show idle, with a note that
they need the Tap.

## API

The XTM's `src/modules/insert-rack.ts` sends the calls. This repo holds only the faces.

```
GET  /api/racks    {modules, racks}
POST /api/racks    the settings of one module (see src/audio/engine/racks.ts in the XTM)
```

## Files

| File | Job |
|---|---|
| `web/index.ts` | The three racks (`FILTER_FACES`) and `FiltersView` |
| `web/kit.ts` | The panel parts that the faces share: cut switches, the IN row, plugin units to mm, elbows, gain ranges |
| `web/M464.ts` | The M464 face |
| `web/M404.ts` | The M404 face |
| `web/M462.ts` | The M462 face |
| `web/M462A.ts` | The M462A face |
| `web/M462B.ts` | The M462B face |
| `web/M402B.ts` | The M402B face |
| `web/M466S.ts` | The M466S face (M401 on the panel) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` checks |

The XTM's `src/modules/insert-rack.ts` draws and controls the faces. `src/modules/deep-panel.ts` draws the deep
settings. The M466S gets `across` from the shell (`src/modules/insert-kit.ts`). Other racks get the M462, M462A,
M462B and `inY` from the shell (`src/modules/insert-faces.ts`, `src/modules/insert-kit.ts`).

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
