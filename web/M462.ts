/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of the M462 Equalizer (1974|7) in the FILTERS rack: LF / MF / HF, shelf or bell, HI Q.
 *
 * Why a separate file: each module face has its own file. Used by: index.ts, src/modules/insert-faces.ts.
 */

import type { InsertFace, Panel, PanelItem } from '../../src/modules/insert-rack';
import { eq, V462, vAt, vKnob, vPush, vText, vWire, gains, dB, Hz, HF_AT, LF_AT, downAt } from './kit';

/** The scale legends of a ±15 dB gain knob. No 0: the name of the band is there (`m462wire`). Why: the three M462 gains share it. */
const GAIN15: [number, string][] = [[0, '15'], [0.1667, '10'], [0.333, '5'], [0.667, '5'], [0.833, '10'], [1, '15']];

/**
 * Changes the M462 editor.rs units (x along the module from the thumb screw, y across) to plugin units:
 * down = 702 − x, across = y. Each band has its gain on its line, its frequency F_UP above, and the BELL / HI Q key
 * next to the gain. Why: the M462 editor draws the module on its side.
 */
const m = (x: number, y: number): [number, number] => [y, 702 - x];
const M462_WIN = { top: 172, bottom: 10 };
const F_UP = 80;
const [G_HF, G_MF, G_LF] = gains(702 - downAt(V462, M462_WIN, HF_AT), -(downAt(V462, M462_WIN, LF_AT) - downAt(V462, M462_WIN, HF_AT)) / 2, 3);
/**
 * Makes the wire from the frequency of a band down to its name, which stands at the 0 of the gain knob.
 * Why: the panel of the M462 has the name in the wire, above the gain (the archive photo; user, 2026-12-16).
 * `from`: where the wire starts across; the LF starts after its 200, so that no wire goes through a legend (user, 2026-12-16).
 */
const m462wire = (g: number, name: string, from = 65): PanelItem[] => [
  vWire(V462, m(g + 56, 112), m(g + F_UP, 112)), vWire(V462, m(g + F_UP, 112), m(g + F_UP, from)),
  vText(V462, ...m(g + 43, 112), name, 13),
];
const M462_PANEL: Panel = {
  w: +(159 * V462.k).toFixed(2), ...M462_WIN,
  items: [
    vWire(V462, m(62, 62), m(62, 105)),
    ...m462wire(G_HF, 'HF'), ...m462wire(G_MF, 'MF'), ...m462wire(G_LF, 'LF', 84),
    // HF (red): BELL, gain, frequency.
    vText(V462, ...m(G_HF + 22, 45), 'BELL', 8.5),
    vPush(V462, 'hf_bell', 'HF BELL', ...m(G_HF, 45), false, 'white'),
    vKnob(V462, dB('hf_gain_db', 15), ...m(G_HF, 112), true, 'red', GAIN15, 11),
    vKnob(V462, Hz('hf_hz', 1600, 24000), ...m(G_HF + F_UP, 45), false, 'red', [[0, '1.6'], [0.3, '4'], [0.6, '10'], [1, '24']], 8),
    // MF (yellow): HI Q, gain, frequency.
    // The Q is clear of the key, and the L is clear of the 10 of the gain.
    vText(V462, ...m(G_MF - 19, 28), 'H', 11), vText(V462, ...m(G_MF - 19, 62), 'L', 11), vText(V462, ...m(G_MF + 25, 45), 'Q', 12),
    vPush(V462, 'mf_q_high', 'MF HI Q', ...m(G_MF, 45), false, 'white'),
    vKnob(V462, dB('mf_gain_db', 15), ...m(G_MF, 112), true, 'yellow', GAIN15, 11),
    vKnob(V462, Hz('mf_hz', 400, 5400), ...m(G_MF + F_UP, 45), false, 'yellow', [[0, '.4'], [0.35, '1.2'], [0.7, '3'], [1, '5.4']], 8),
    // LF (green): BELL, gain, frequency.
    vText(V462, ...m(G_LF + 22, 45), 'BELL', 8.5),
    vPush(V462, 'lf_bell', 'LF BELL', ...m(G_LF, 45), false, 'white'),
    vKnob(V462, dB('lf_gain_db', 15), ...m(G_LF, 112), true, 'green', GAIN15, 11),
    vKnob(V462, Hz('lf_hz', 25, 400), ...m(G_LF + F_UP, 45), false, 'green', [[0, '25'], [0.25, '40'], [0.6, '140'], [0.8, '200'], [1, '400']], 6),
    // EQ IN (red) and its lamp.
    eq(...vAt(V462, ...m(62, 45))),
    vPush(V462, 'eq_in', 'EQ IN', ...m(62, 45), true, 'red'),
    { kind: 'led', label: 'EQ IN', at: vAt(V462, ...m(62, 116)), colour: 'red', when: ['eq_in'] },
  ],
};

/** The M462 face. Why: index.ts pairs it with the M464; other racks get it through the shell. */
export const M462: InsertFace = {
  id: 'M462', label: 'Equalizer', inKey: 'eq_in', panel: M462_PANEL,
  groups: [
    { title: 'LF', ctls: [
      { kind: 'key', key: 'lf_bell', label: 'BELL' },
      { kind: 'knob', key: 'lf_hz', cap: 'green', ticks: 6, label: 'Hz', min: 25, max: 400, log: true, unit: 'Hz' },
      { kind: 'knob', key: 'lf_gain_db', cap: 'green', label: 'dB', min: -15, max: 15, step: 0.5, unit: 'dB' },
    ] },
    { title: 'MF', ctls: [
      { kind: 'key', key: 'mf_q_high', label: 'HI Q' },
      { kind: 'knob', key: 'mf_hz', cap: 'yellow', ticks: 8, label: 'Hz', min: 400, max: 5400, log: true, unit: 'Hz' },
      { kind: 'knob', key: 'mf_gain_db', cap: 'yellow', label: 'dB', min: -15, max: 15, step: 0.5, unit: 'dB' },
    ] },
    { title: 'HF', ctls: [
      { kind: 'key', key: 'hf_bell', label: 'BELL' },
      { kind: 'knob', key: 'hf_hz', cap: 'red', ticks: 8, label: 'Hz', min: 1600, max: 24000, log: true, unit: 'Hz' },
      { kind: 'knob', key: 'hf_gain_db', cap: 'red', label: 'dB', min: -15, max: 15, step: 0.5, unit: 'dB' },
    ] },
  ],
};
