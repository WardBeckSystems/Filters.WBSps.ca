# Filters.WBSps.ca

The FILTERS rack of the Ward-Beck XTM: M464 High Pass Low Pass Filter, M404 Hi-Lo Pass Equalizer, M462 / M462A / M462B equalisers, as inserts on any router input.

Each module runs its own Rust DSP, the same crate that builds its VST3 / CLAP plugin (MODULES.<CATEGORY>.<Mxxx>
repos), compiled to WebAssembly by [Ward-Beck-Plugin-Core](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core)
`web-dsp` (the shared `wbs-inserts` crate). The XTM runs the chain of the router input that is playing: in an
AudioWorklet in the Web Audio graph (heard, metered, on Cue) and over MXL feeds.

`web/index.ts` describes the module faces (`InsertFace`); the XTM's `src/modules/insert-rack.ts` draws and drives them.
On a module: INPUT (CH 1 … 9, the lit key again takes it out), its own IN, knobs (drag, wheel, arrows; double-click
for the default), its lamps.

Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved.
