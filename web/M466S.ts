/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The FILTERS rack's M466S Noise Reduction (user, 2026-12-07: "a M466S that is a Noise reduction plugin. It should be
 * styled on the M466 but be a noise reduction set up with controls"). The M466's panel, its holes where the M466
 * has them, its parts given to noise reduction (Ward-Beck-Plugin-Core inserts/src/m466s.rs, spectral, the Wiener kind):
 *
 *   12 / 6 lamps     REDUCTION over 12 / 6 dB (the M466's LIMIT lamps)
 *   REDUCTION        the most it takes away, 0 … 40 dB (a floor, never a hard gate)        LIMIT THLD's place
 *   THLD             how far over the noise a sound must be to be kept, −10 … +20 dB         SENS's place
 *   NR lamp + key    the spectral reduction in / out                                         LIM's place
 *   RLS              how slowly a band closes after a sound, 10 ms … 1 s                     the limiter's RLS
 *   LEARN            in: it learns the noise (play only the noise), out: it uses it           DS's place
 *   ADAPT            it follows the noise all the time (a steady fan, hiss, air)              GR / VU's place
 *   SMOOTH           less warble ("birdies"), more smear, 0 … 100 %                          DS-NG's place
 *   HUM lamp + key   notches on the mains and four harmonics; 50 / 60 Hz beside it           COMP's place
 *   (no INS key: user, 2026-12-09 "the INS button can go away"; the module always in, sent insert: true)
 */

import type { InsertFace, Panel } from '../../src/modules/insert-rack';
import { racks } from '../../src/audio/engine/racks';
import { across } from '../../Compressor.WBSps.ca/web/kit';

const M466S_PANEL: Panel = {
  w: 57, top: 199, bottom: 20,
  items: across([
    // REDUCTION 12 / 6 lamps
    { kind: 'led', label: 'REDUCTION over 12 dB', at: [10.94, 192.58], colour: 'amber', meter: 'led12' },
    { kind: 'text', at: [4.2, 192.58], s: '12' },
    { kind: 'text', at: [11, 186.9], s: 'REDUCE', size: 2.3 },
    { kind: 'led', label: 'REDUCTION over 6 dB', at: [10.87, 181.17], colour: 'green', meter: 'led6' },
    { kind: 'text', at: [4.2, 181.17], s: '6' },
    // REDUCTION (yellow), the NR lamp over its red key, RLS (yellow)
    { kind: 'knob', flute: true, key: 'reduction_db', label: 'REDUCTION', at: [11.95, 165.11], d: 11, cap: 'black', min: 0, max: 40, step: 0.5, unit: 'dB',
      scale: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']] },
    { kind: 'text', at: [12, 154.4], s: 'REDUCTION', size: 2.3 },
    { kind: 'led', label: 'NR (reducing over 3 dB)', at: [10.94, 146.24], colour: 'red', meter: 'nr_led', when: ['nr'] },
    { kind: 'wire', from: [10.94, 146.24], to: [10.94, 133] },
    { kind: 'push', key: 'nr', label: 'NR (noise reduction in / out)', at: [10.94, 133], d: 9.2, colour: 'red' },
    { kind: 'text', at: [3, 133], s: 'NR', size: 2.3, down: true },
    { kind: 'knob', flute: true, key: 'rls_ms', label: 'RLS', at: [34.08, 144.69], d: 11, cap: 'black', min: 10, max: 1000, log: true, unit: 'ms', scale: [[10, '10ms'], [1000, '1s']] },
    { kind: 'text', at: [34, 134.4], s: 'RLS' },
    // THLD (white)
    { kind: 'knob', flute: true, key: 'thld_db', label: 'THLD', at: [33.53, 181.17], d: 11, cap: 'black', min: -10, max: 20, step: 0.5, unit: 'dB',
      scale: [[-10, '-10'], [0, '0'], [10, '+10'], [20, '+20']] },
    { kind: 'text', at: [34, 170.8], s: 'THLD' },
    // LEARN (black, its amber lamp), ADAPT (white), SMOOTH (the big black knob)
    { kind: 'led', label: 'LEARNING', at: [4.2, 122.8], colour: 'amber', meter: 'learning', size: 3.4 },
    { kind: 'push', key: 'learn', label: 'LEARN (in: learn the noise, play only the noise; out: use it)', at: [10.79, 115.58], d: 9.2, colour: 'black' },
    { kind: 'text', at: [3, 115.58], s: 'LEARN', size: 2.3, down: true },
    { kind: 'push', key: 'adapt', label: 'ADAPT (follow the noise all the time)', at: [10.87, 99.51], d: 9.2, colour: 'white' },
    { kind: 'text', at: [10.9, 92.3], s: 'ADAPT', size: 2.2 },
    { kind: 'knob', flute: true, key: 'smooth', label: 'SMOOTH', at: [33.77, 115.04], d: 15, min: 0, max: 100, step: 1, unit: '%', ticks: 11, scale: [[0, '0'], [100, '100']] },
    { kind: 'text', at: [34, 102.4], s: 'SMOOTH' },
    // HUM: the lamp over its red key, 50 / 60 (white) beside it
    // the small square VU, the output (user, 2026-12-09: "this needs the smal square vu meter"), between ADAPT and HUM
    // larger, a black bezel (user, 2026-12-09: "it can be larger and have a black bezel"; insert-rack.css); the module's
    // width (user, 2026-12-12: "the meter here can be the width of the modules")
    { kind: 'vu', at: [23.5, 68], w: 50, h: 35, meter: 'vu', square: true },
    { kind: 'led', label: 'HUM', at: [11.18, 40.82], colour: 'red', when: ['hum'] },
    { kind: 'wire', from: [11.18, 50.5], to: [11.18, 45] },
    { kind: 'push', key: 'hum', label: 'HUM (notch the mains and four harmonics)', at: [11.18, 29.0], d: 9.2, colour: 'red' },
    { kind: 'text', at: [3, 29.0], s: 'HUM', size: 2.3, down: true },
    { kind: 'push', key: 'hum60', label: '60 Hz mains (out: 50 Hz)', at: [34, 35.93], d: 9.2, colour: 'white' },
    { kind: 'text', at: [27.6, 28.6], s: '50', size: 2.2 },
    { kind: 'text', at: [40.4, 28.6], s: '60', size: 2.2 },
  ], 5),
  // no INS key (user, 2026-12-09: "the INS button can go away", "and things move down"): the module is always in
};

/** on its face the M401 (user, 2026-12-08: "this should be called M401"), NOISE SUPPRESSOR as the WBS 401-3; olive green, black
 *  fluted knobs, the red key in chrome, smoked keys (css/components/insert-rack.css, 2026-12-09); its DSP and saved settings stay the M466S */
export const M466S: InsertFace = {
  id: 'M466S', model: 'M401', label: 'Noise Suppressor', groups: [], panel: M466S_PANEL,
  // its lamps as the DSP gives them, and the VU off the output (0 VU = −20 dBFS, as the M406M's)
  meters: (live) => {
    if (!live) return {};
    // no INS key: the module is always in (a module saved out is put back in)
    if (live.settings.insert === false) racks.set(live.id, { insert: true });
    return { ...live.meters, vu: Math.max(-120, ...(live.out_dbfs ?? [])) + 20 };
  },
};
