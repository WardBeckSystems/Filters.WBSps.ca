# Filters.WBSps.ca

The FILTERS rack of the Ward-Beck XTM: M464 High Pass Low Pass Filter, M404 Hi-Lo Pass Equalizer, M462 / M462A / M462B
equalisers. A rack of ten: two of each (M464 … M462B, then M464.2 … M462B.2).

| Module | | Face |
|---|---|---|
| **M464** | High Pass Low Pass Filter (1976\|9) | HF CUT and LF CUT, eleven positions each, each with its key wired to its lamp |
| **M404** | Hi-Lo Pass Equalizer (1968\|1) | HF CUT ×1K, the HI / BOTH / LO selector, LF CUT ×100 (with OFF), EQUALIZER ON (white key, amber lamp) |
| **M462** | Equalizer (1974\|7) | LF / MF / HF, shelf or bell, HI Q |
| **M462A** | Equalizer Module (1976\|9) | LF 50 / 150, swept MID with Q, HF 10k, DRIVE |
| **M462B** | Parametric EQ (1974\|7) | LF, LMF and HMF with Q, HF |

The faces are the modules' panels: the M464 and M404 from their repos' hole traces and drawings, the M462, M462A and
M462B as their VST3 / CLAP faces draw them (each band's frequency wired to its gain knob by a square elbow, the gains
down the right, the Qs under their frequencies).

Each module is an MXL receiver, its own Rust DSP (the same crate as its VST3 / CLAP plugin, MODULES.FILTERS.<Mxxx>
repos) and an MXL transmitter, run by the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap)
(`apps/inserts/src/racks.rs`, `/api/racks`). Under each module, its RECEIVER: any MXL flow, 1 … 64 channels (another
module's output chains them); under that what it transmits, `<source>.Filtered` (M464, M404) or `<source>.Equalized`
(M462s), and a bar per channel in and out. Without the TAP the modules are drawn idle, with a note that they need it.

On a module: the keys latch (wink switches), knobs turn by drag, wheel or arrows (double-click: the default), the
lamps light from its meters; rest the pointer on a control for its `/api/racks` call. Hold the model number (0.6 s):
the module moves to the rack's first place and its deep settings fill the rest, as PCB-green modules: IN VU, PREAMP
(GAIN, DRIVE, OUTPUT), the frequency response measured from the module's DSP (WebAssembly, Ward-Beck-Plugin-Core
`web-dsp`), SETTINGS (every control, its exact value on a red dot-matrix screen), OUT VU. Hold it again, CLOSE or
Escape: back to the rack.

One file per module describes its face (`InsertFace`): `web/M464.ts`, `M404.ts`, `M462.ts`, `M462A.ts`, `M462B.ts`; the panel parts they share in `web/kit.ts`, the rack of ten in `web/index.ts`; the XTM's `src/modules/insert-rack.ts` draws and drives them,
`src/modules/deep-panel.ts` the deep settings.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
