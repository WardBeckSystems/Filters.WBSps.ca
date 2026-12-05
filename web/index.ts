/*! Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved. */
/**
 * The FILTERS rack: the Ward-Beck cut filters and equalisers as inserts on the router's inputs, each the
 * module's own Rust DSP (its MODULES.FILTERS.<Mxxx> repo, the same crate as its VST3 / CLAP plugin).
 *
 *   M464   High Pass Low Pass Filter (1976): LF CUT and HF CUT, eleven positions each, 18 dB/oct
 *   M404   Hi-Lo Pass Equalizer (1968): HI / BOTH / LO, LF and HF CUT with OFF
 *   M462   Equalizer (1974): LF / MF / HF, shelf or bell, HI Q
 *   M462A  Equalizer Module (1976): LF 50 / 150, swept MID with Q, HF 10k, DRIVE
 *   M462B  Parametric EQ (1974): LF, LMF and HMF with Q, HF
 */

import { InsertRack, type InsertFace, type Panel, type PanelItem, type PanelKnob } from '../../src/modules/insert-rack';

const hzs = (a: number[], off?: number) => a.map((v, i) => (i === off ? 'OFF' : v >= 1000 ? `${v / 1000}k` : `${v}`));

/** An eleven-position cut switch drawn as its knob: `legends` at the positions, the setting the position. */
const cut = (key: string, label: string, legends: string[], at: [number, number], d: number, cap: PanelKnob['cap']): PanelKnob => ({
  kind: 'knob', key, label, at, d, cap, min: 0, max: legends.length - 1, step: 1, ticks: legends.length, fmt: (v) => legends[Math.round(v)] ?? '',
  scale: legends.map((l, i) => [i, l] as [number, string]),
});

/**
 * The M464 and M404 as their repos draw them: the holes from MECHANICAL/<M>.model.json (mm, x across from the left
 * edge, y up from the bottom), the legends from the front-panel drawings, the caps from PHOTOS/.
 */
const M464_PANEL: Panel = {
  w: 53.54, top: 178, bottom: 30,
  items: [
    cut('hf', 'HF CUT', ['500', '1k', '2k', '3k', '4k', '5k', '6k', '8k', '10k', '12k', '15k'], [21.31, 154.37], 12, 'red'),
    { kind: 'text', at: [21.31, 142.6], s: 'Hz', size: 2.3 },
    { kind: 'wire', from: [11.5, 125.98], to: [31.81, 125.98] },
    { kind: 'push', key: 'hf_in', label: 'HF CUT in', at: [11.5, 125.98], d: 8.4, colour: 'black' },
    { kind: 'text', at: [4, 125.98], s: 'HF', size: 2.5, down: true },
    { kind: 'led', label: 'HF CUT in', at: [31.81, 125.98], colour: 'red', when: ['hf_in'] },
    cut('lf', 'LF CUT', ['27', '45', '70', '100', '150', '220', '330', '500', '1k', '2k', '4k'], [21.23, 68.75], 12, 'green'),
    { kind: 'text', at: [21.23, 57], s: 'Hz', size: 2.3 },
    { kind: 'wire', from: [11.5, 35.5], to: [31.96, 35.5] },
    { kind: 'push', key: 'lf_in', label: 'LF CUT in', at: [11.5, 35.5], d: 8.4, colour: 'red' },
    { kind: 'text', at: [4, 35.5], s: 'LF', size: 2.5, down: true },
    { kind: 'led', label: 'LF CUT in', at: [31.96, 35.5], colour: 'red', when: ['lf_in'] },
  ],
};

/**
 * The IN key's row on every module as the M464 and M462 have it (user, 2026-12-04: "these should all look like the
 * EQ and m464 filter: red button, line, then LIGHT"; the M404 keeps its white key and yellow lamp): the key, a
 * line across to its lamp, at the M464's places across the panel (a fifth and three fifths of its width), low on
 * the panel, just above the module's name ("make them lower").
 */
/** The IN key and its lamp on a wire; left of the key "EQ" set letter over letter, as the M464 has HF / LF (user,
 *  2026-12-05: "the L on top of the F is how the E and Q should be on all the modules, no IN"). The key sits where
 *  the M464's do (11.5 mm in) so the letters fit beside it. Every filter's row sits at the same height of its module
 *  (IN_AT of the way down), so they line up across the rack. */
const IN_AT = 0.962;
const inY = (p: { top: number; bottom: number }) => +(p.top - IN_AT * (p.top - p.bottom)).toFixed(2);
const eq = (keyX: number, y: number): PanelItem => ({ kind: 'text', at: [+(keyX - 7.5).toFixed(2), y], s: 'EQ', size: 2.5, down: true });
const inRow = (w: number, y: number, key: string, label: string, key_: 'red' | 'white' = 'red', lamp: 'red' | 'amber' = 'red'): PanelItem[] => {
  const a = 11.5, b = +(w * 0.597).toFixed(2);
  return [
    eq(a, y),
    { kind: 'wire', from: [a, y], to: [b, y] },
    { kind: 'push', key, label, at: [a, y], d: 8.4, colour: key_ },
    { kind: 'led', label, at: [b, y], colour: lamp, when: [key] },
  ];
};

/** The M404A outline drawing (404-04-010): HF CUT ×1K, the HI / BOTH / LO selector, LF CUT ×100, EQUALIZER ON and
 *  its lamp, down a 1.58 in panel (no hole trace: placed from the drawing). */
const M404_PANEL: Panel = {
  w: 40.13, top: 152, bottom: 14,
  items: [
    cut('hf', 'HF CUT', ['.5', '1', '2', '3', '4', '5', '6', '8', '10', '12', 'OFF'], [20, 135.7], 13, 'black'),
    { kind: 'text', at: [20, 122.6], s: 'HF CUT ×1K', size: 2.4 },
    { kind: 'knob', key: 'mode', label: 'SECTION', values: ['hi', 'both', 'lo'], at: [20, 95.2], d: 13, min: 0, max: 2, step: 1, ticks: 3,
      fmt: (v) => ['HI', 'BOTH', 'LO'][Math.round(v)] ?? '', scale: [[0, 'HI'], [1, 'BOTH'], [2, 'LO']] },
    cut('lf', 'LF CUT', ['OFF', '.7', '1', '1.5', '2.5', '5', '10', '20', '30', '40', '50'], [20, 53.6], 13, 'black'),
    { kind: 'text', at: [20, 40.5], s: 'LF CUT ×100', size: 2.4 },
    ...inRow(40.13, inY({ top: 152, bottom: 14 }), 'eq_on', 'EQUALIZER ON', 'white', 'amber'),
  ],
};

/**
 * The M462, M462A and M462B as their VST3 / CLAP faces draw them (user, 2026-12-03: "dont look like their VST
 * equivalent"): each module repo's SOFTWARE/plugin/src/editor.rs, its drawing units turned to mm. The M462A and
 * M462B lay out 176 × 770 units across a 1.6 × 7 in panel; the M462 is the rack drawing's 159 × 702. Knob and key
 * sizes are the plugin kit's (Ward-Beck-Plugin-Core panel: knob skirt 21 / 29 units, key ring 14 / 19.5), the
 * scales its legends at their places along the travel.
 */
type Vst = { k: number; len: number };
const V462: Vst = { k: 178 / 702, len: 702 }, V176: Vst = { k: 178 / 770, len: 770 };
const vAt = (v: Vst, across: number, down: number): [number, number] => [+(across * v.k).toFixed(2), +((v.len - down) * v.k).toFixed(2)];
type Range = { key: string; label: string; min: number; max: number; log?: boolean; step?: number; unit?: string };
/** the value at a place (0 … 1) along a knob's travel */
const along = (r: Range, t: number) => (r.log ? r.min * (r.max / r.min) ** t : r.min + (r.max - r.min) * t);
const vKnob = (v: Vst, r: Range, across: number, down: number, large: boolean, cap: PanelKnob['cap'], scale: [number, string][], ticks: number): PanelKnob => ({
  kind: 'knob', ...r, cap, ticks, at: vAt(v, across, down), d: +((large ? 58 : 42) * v.k).toFixed(2),
  scale: scale.map(([t, l]) => [along(r, t), l] as [number, string]),
});
const vPush = (v: Vst, key: string, label: string, across: number, down: number, large: boolean, colour: 'red' | 'white' | 'black'): PanelItem =>
  ({ kind: 'push', key, label, at: vAt(v, across, down), d: +((large ? 39 : 28) * v.k).toFixed(2), colour });
const vText = (v: Vst, across: number, down: number, s: string, size: number): PanelItem => ({ kind: 'text', at: vAt(v, across, down), s, size: +(size * v.k).toFixed(2) });
const vWire = (v: Vst, a: [number, number], b: [number, number]): PanelItem => ({ kind: 'wire', from: vAt(v, a[0], a[1]), to: vAt(v, b[0], b[1]) });

/**
 * A band's frequency control wired to its gain knob as on the M462 (user, 2026-12-04: "I want the line from knob to
 * knob … and the offset by 90 degrees"; "nice similar looking elbows"): the frequency DROP above its gain, the line
 * across from it, then 90° down into the gain knob at its 0. Every elbow the same, and square: it falls as far as it
 * runs across, frequency (50) to gain (126) (user, 2026-12-04: "the 462 lines are the right proportions the rise =
 * run … do that for the others").
 */
const DROP = 126 - 50;
const vElbow = (v: Vst, from: [number, number], gain: [number, number]): PanelItem[] => [
  vWire(v, from, [gain[0], from[1]]), vWire(v, [gain[0], from[1]], gain),
];
/** the gains down the right side, evenly spaced (user, 2026-12-04: "the gains should be evenly spaced") */
const gains = (first: number, pitch: number, n: number) => Array.from({ length: n }, (_, i) => first + i * pitch);
/** a Q tucked under its frequency, a line down to it */
const Q_UNDER = 52;

const GAIN15: [number, string][] = [[0, '15'], [0.1667, '10'], [0.333, '5'], [0.5, '0'], [0.667, '5'], [0.833, '10'], [1, '15']];
const GAIN14: [number, string][] = [[0, '-14'], [0.25, '-7'], [0.5, '0'], [0.75, '+7'], [1, '+14']];
const dB = (key: string, max: number): Range => ({ key, label: 'dB', min: -max, max, step: 0.5, unit: 'dB' });
const Hz = (key: string, min: number, max: number): Range => ({ key, label: 'Hz', min, max, log: true, unit: 'Hz' });

/**
 * The HF and LF gains on one horizon across the M462, M462A and M462B (user, 2026-12-05: "the gain of the Low needs
 * to be on the same horizon"; "ditto high freq"): each a set fraction of the way down its module, as the IN row is,
 * so they line up across the rack whatever the panel's window. The middle gains evenly between.
 */
const HF_AT = 0.2, LF_AT = 0.82;
/** a fraction of the way down a panel → the plugin's down units */
const downAt = (v: Vst, p: { top: number; bottom: number }, f: number) => +(v.len - (p.top - f * (p.top - p.bottom)) / v.k).toFixed(1);

/** The M462 (editor.rs: x along the module from the thumb screw, y across): down = 702 − x, across = y. Each band
 *  its gain on the horizon, its frequency F_UP above, the BELL / HI Q key beside the gain. */
const m = (x: number, y: number): [number, number] => [y, 702 - x];
const M462_WIN = { top: 172, bottom: 10 };
const F_UP = 80;
const [G_HF, G_MF, G_LF] = gains(702 - downAt(V462, M462_WIN, HF_AT), -(downAt(V462, M462_WIN, LF_AT) - downAt(V462, M462_WIN, HF_AT)) / 2, 3);
const m462wire = (g: number): PanelItem[] => [vWire(V462, m(g + 35, 112), m(g + F_UP, 112)), vWire(V462, m(g + F_UP, 112), m(g + F_UP, 65))];
const M462_PANEL: Panel = {
  w: +(159 * V462.k).toFixed(2), ...M462_WIN,
  items: [
    vWire(V462, m(62, 62), m(62, 105)),
    ...m462wire(G_HF), ...m462wire(G_MF), ...m462wire(G_LF),
    // HF (red): BELL, gain, frequency
    vText(V462, ...m(G_HF + 22, 45), 'BELL', 8.5),
    vPush(V462, 'hf_bell', 'HF BELL', ...m(G_HF, 45), false, 'white'),
    vKnob(V462, dB('hf_gain_db', 15), ...m(G_HF, 112), true, 'red', GAIN15, 11),
    vText(V462, ...m(G_HF + 60, 135), 'HF', 13),
    vKnob(V462, Hz('hf_hz', 1600, 24000), ...m(G_HF + F_UP, 45), false, 'red', [[0, '1.6'], [0.3, '4'], [0.6, '10'], [1, '24']], 8),
    // MF (yellow): HI Q, gain, frequency
    vText(V462, ...m(G_MF - 17, 19), 'H', 11), vText(V462, ...m(G_MF - 17, 72), 'L', 11), vText(V462, ...m(G_MF + 20, 45), 'Q', 12),
    vPush(V462, 'mf_q_high', 'MF HI Q', ...m(G_MF, 45), false, 'white'),
    vKnob(V462, dB('mf_gain_db', 15), ...m(G_MF, 112), true, 'yellow', GAIN15, 11),
    vText(V462, ...m(G_MF + 56, 135), 'MF', 13),
    vKnob(V462, Hz('mf_hz', 400, 5400), ...m(G_MF + F_UP, 45), false, 'yellow', [[0, '.4'], [0.35, '1.2'], [0.7, '3'], [1, '5.4']], 8),
    // LF (green): BELL, gain, frequency
    vText(V462, ...m(G_LF + 22, 45), 'BELL', 8.5),
    vPush(V462, 'lf_bell', 'LF BELL', ...m(G_LF, 45), false, 'white'),
    vKnob(V462, dB('lf_gain_db', 15), ...m(G_LF, 112), true, 'green', GAIN15, 11),
    vText(V462, ...m(G_LF + 57, 135), 'LF', 13),
    vKnob(V462, Hz('lf_hz', 25, 400), ...m(G_LF + F_UP, 45), false, 'green', [[0, '25'], [0.25, '40'], [0.6, '140'], [0.8, '200'], [1, '400']], 6),
    // EQ IN (red) and its lamp
    eq(...vAt(V462, ...m(62, 45))),
    vPush(V462, 'eq_in', 'EQ IN', ...m(62, 45), true, 'red'),
    { kind: 'led', label: 'EQ IN', at: vAt(V462, ...m(62, 116)), colour: 'red', when: ['eq_in'] },
  ],
};

/** The M462A (editor.rs, 176 × 770 from the photo): HF red, MID yellow, LF green, OPAMP SAT, EQ IN at the foot. */
const A_WIN = { top: 172, bottom: 35 };
const A_HF = downAt(V176, A_WIN, HF_AT), A_LF = downAt(V176, A_WIN, LF_AT), A_MID = (A_HF + A_LF) / 2;
const M462A_PANEL: Panel = {
  w: +(176 * V176.k).toFixed(2), ...A_WIN,
  items: [
    // the gain (up and down) on the right, as on the M462 and M462B; the shape keys and the Qs on the left, the
    // filter's side (user, 2026-12-04)
    vText(V176, 100, A_HF - DROP - 12, 'HF', 12),
    ...vElbow(V176, [50, A_HF - DROP], [126, A_HF]),
    vKnob(V176, dB('hf_gain_db', 14), 126, A_HF, false, 'red', GAIN14, 11),
    vPush(V176, 'hf_10k', 'HF 10k (out: 3k)', 50, A_HF - DROP, false, 'white'),
    vText(V176, 50, A_HF - DROP - 21, 'SHELF', 8.5), vText(V176, 50, A_HF - DROP + 21, '10k / 3k', 8),
    vText(V176, 100, A_MID - DROP - 12, 'MID', 12),
    ...vElbow(V176, [50, A_MID - DROP], [126, A_MID]),
    vWire(V176, [50, A_MID - DROP], [50, A_MID - DROP + Q_UNDER]),
    vKnob(V176, Hz('mid_hz', 200, 7000), 50, A_MID - DROP, false, 'yellow', [[0, '.2'], [0.35, '1'], [0.7, '3'], [1, '7k']], 9),
    vKnob(V176, dB('mid_gain_db', 14), 126, A_MID, false, 'yellow', GAIN14, 11),
    vKnob(V176, { key: 'mid_q', label: 'Q', min: 0.6, max: 2.5, step: 0.05 }, 50, A_MID - DROP + Q_UNDER, false, 'black', [[0, '.6'], [1, '2.5']], 6),
    vText(V176, 50, A_MID - DROP + Q_UNDER + 32, 'Q', 10),
    vText(V176, 100, A_LF - DROP - 12, 'LF', 12),
    ...vElbow(V176, [50, A_LF - DROP], [126, A_LF]),
    vWire(V176, [50, A_LF - DROP], [50, A_LF - DROP + 62]),
    vKnob(V176, dB('lf_gain_db', 14), 126, A_LF, false, 'green', GAIN14, 11),
    vPush(V176, 'lf_150', 'LF 150 (out: 50)', 50, A_LF - DROP, false, 'white'),
    vText(V176, 50, A_LF - DROP - 21, '50 / 150', 8.5),
    vPush(V176, 'lf_shelf', 'LF SHELF', 50, A_LF - DROP + 62, false, 'white'),
    vText(V176, 50, A_LF - DROP + 83, 'LF SHELF', 8.5),
    // OPAMP SAT left of the HF gain, under the HF key: the LF on its horizon took its place at the foot
    vKnob(V176, { key: 'drive_pct', label: 'OPAMP SAT', min: 0, max: 100, step: 1, unit: '%' }, 50, A_HF + 14, false, 'white', [[0, '0'], [0.5, '50'], [1, '100']], 6),
    vText(V176, 50, A_HF + 64, 'OPAMP SAT', 8.5),
    ...inRow(+(176 * V176.k).toFixed(2), inY({ top: 172, bottom: 35 }), 'eq_in', 'EQ IN'),
  ],
};

/** The M462B (editor.rs, 176 × 770 from the photo): HF red, HMF amber, LMF yellow, LF green, EQ IN at the foot. */
const Q5: [number, string][] = [[0, '.5'], [1, '3']];
type Band = { name: string; key: string; cap: PanelKnob['cap']; hz: [number, number]; scale: [number, string][]; q?: boolean };
/** the M462B's Q under its frequency: further down than the M462A's, the panel has the room (user, 2026-12-04: "fan
 *  this downwards ... use the space") */
const B_Q_UNDER = 57;
const band = (b: Band, g: number): PanelItem[] => [
  vText(V176, 100, g - DROP - 12, b.name, 12),
  ...vElbow(V176, [50, g - DROP], [126, g]),
  ...(b.q ? [
    vWire(V176, [50, g - DROP], [50, g - DROP + B_Q_UNDER]),
    vKnob(V176, { key: `${b.key}_q`, label: 'Q', min: 0.5, max: 3, step: 0.05 }, 50, g - DROP + B_Q_UNDER, false, 'black', Q5, 6),
    vText(V176, 50, g - DROP + B_Q_UNDER + 25, 'Q', 10),
  ] : []),
  vKnob(V176, Hz(`${b.key}_hz`, ...b.hz), 50, g - DROP, false, b.cap, b.scale, 9),
  vKnob(V176, dB(`${b.key}_gain_db`, 14), 126, g, false, b.cap, GAIN14, 11),
];
const B_BANDS: Band[] = [
  { name: 'HF', key: 'hf', cap: 'red', hz: [3000, 16000], scale: [[0, '3k'], [0.5, '8'], [1, '16']] },
  { name: 'HMF', key: 'hmf', cap: 'amber', hz: [800, 8000], scale: [[0, '.8k'], [0.5, '3'], [1, '8']], q: true },
  { name: 'LMF', key: 'lmf', cap: 'yellow', hz: [150, 2000], scale: [[0, '150'], [0.5, '600'], [1, '2k']], q: true },
  { name: 'LF', key: 'lf', cap: 'green', hz: [30, 400], scale: [[0, '30'], [0.5, '120'], [1, '400']] },
];
const B_WIN = { top: 172, bottom: 18 };
const B_HF = downAt(V176, B_WIN, HF_AT), B_LF = downAt(V176, B_WIN, LF_AT);
const M462B_PANEL: Panel = {
  w: +(176 * V176.k).toFixed(2), ...B_WIN,
  items: [
    ...gains(B_HF, (B_LF - B_HF) / 3, 4).flatMap((g, i) => band(B_BANDS[i], g)),
    ...inRow(+(176 * V176.k).toFixed(2), inY({ top: 172, bottom: 18 }), 'eq_in', 'EQ IN'),
  ],
};

const ONE_OF_EACH: InsertFace[] = [
  {
    id: 'M464', label: 'HP / LP Filter', panel: M464_PANEL,
    groups: [
      { title: 'LF CUT', ctls: [
        { kind: 'key', key: 'lf_in', label: 'LF', title: 'LF CUT in' },
        { kind: 'steps', key: 'lf', label: 'LF Hz', legends: hzs([27, 45, 70, 100, 150, 220, 330, 500, 1000, 2000, 4000]) },
      ] },
      { title: 'HF CUT', ctls: [
        { kind: 'key', key: 'hf_in', label: 'HF', title: 'HF CUT in' },
        { kind: 'steps', key: 'hf', label: 'HF Hz', legends: hzs([500, 1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000]) },
      ] },
    ],
  },
  {
    id: 'M404', label: 'Hi-Lo Pass EQ', inKey: 'eq_on', panel: M404_PANEL,
    groups: [
      { title: 'SECTION', ctls: [{ kind: 'choice', key: 'mode', label: 'SECTION', choices: [['hi', 'HI'], ['both', 'BOTH'], ['lo', 'LO']] }] },
      { title: 'CUT', ctls: [
        { kind: 'steps', key: 'lf', label: 'LF', legends: hzs([0, 70, 100, 150, 250, 500, 1000, 2000, 3000, 4000, 5000], 0) },
        { kind: 'steps', key: 'hf', label: 'HF', legends: hzs([500, 1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 0], 10) },
      ] },
    ],
  },
  {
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
  },
  {
    id: 'M462A', label: 'Equalizer', inKey: 'eq_in', panel: M462A_PANEL,
    groups: [
      { title: 'LF', ctls: [
        { kind: 'key', key: 'lf_150', label: '150', title: 'LF at 150 Hz (out: 50 Hz)' },
        { kind: 'key', key: 'lf_shelf', label: 'SHELF' },
        { kind: 'knob', key: 'lf_gain_db', cap: 'green', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
      { title: 'MID', ctls: [
        { kind: 'knob', key: 'mid_hz', cap: 'yellow', ticks: 9, label: 'Hz', min: 200, max: 7000, log: true, unit: 'Hz' },
        { kind: 'knob', key: 'mid_q', ticks: 6, label: 'Q', min: 0.6, max: 2.5, step: 0.05 },
        { kind: 'knob', key: 'mid_gain_db', cap: 'yellow', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
      { title: 'HF', ctls: [
        { kind: 'key', key: 'hf_10k', label: '10k', title: 'HF at 10 kHz' },
        { kind: 'knob', key: 'hf_gain_db', cap: 'red', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
        { kind: 'knob', key: 'drive_pct', cap: 'white', ticks: 6, label: 'DRIVE', min: 0, max: 100, step: 1, unit: '%' },
      ] },
    ],
  },
  {
    id: 'M462B', label: 'Parametric EQ', inKey: 'eq_in', panel: M462B_PANEL,
    groups: [
      { title: 'LF', ctls: [
        { kind: 'knob', key: 'lf_hz', cap: 'green', ticks: 9, label: 'Hz', min: 30, max: 400, log: true, unit: 'Hz' },
        { kind: 'knob', key: 'lf_gain_db', cap: 'green', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
      { title: 'LMF', ctls: [
        { kind: 'knob', key: 'lmf_hz', cap: 'yellow', ticks: 9, label: 'Hz', min: 150, max: 2000, log: true, unit: 'Hz' },
        { kind: 'knob', key: 'lmf_q', ticks: 6, label: 'Q', min: 0.5, max: 3, step: 0.05 },
        { kind: 'knob', key: 'lmf_gain_db', cap: 'yellow', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
      { title: 'HMF', ctls: [
        { kind: 'knob', key: 'hmf_hz', cap: 'amber', ticks: 9, label: 'Hz', min: 800, max: 8000, log: true, unit: 'Hz' },
        { kind: 'knob', key: 'hmf_q', ticks: 6, label: 'Q', min: 0.5, max: 3, step: 0.05 },
        { kind: 'knob', key: 'hmf_gain_db', cap: 'amber', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
      { title: 'HF', ctls: [
        { kind: 'knob', key: 'hf_hz', cap: 'red', ticks: 9, label: 'Hz', min: 3000, max: 16000, log: true, unit: 'Hz' },
        { kind: 'knob', key: 'hf_gain_db', cap: 'red', label: 'dB', min: -14, max: 14, step: 0.5, unit: 'dB' },
      ] },
    ],
  },
];

/** Two of each, a rack of ten (user, 2026-12-03): M464 … M462B, then M464.2 … M462B.2 */
export const FILTER_FACES: InsertFace[] = [1, 2].flatMap((n) => ONE_OF_EACH.map((f) => (n === 1 ? f : { ...f, id: `${f.id}.${n}` })));

export class FiltersView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, FILTER_FACES).build();
    return this;
  }
}
