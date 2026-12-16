/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The panel kit of the FILTERS rack: the parts and the placement rules that all the module faces share.
 *
 * Why a separate file: each face (M464.ts … M402B.ts) uses the same switches, IN rows and plugin-unit helpers. One
 * kit keeps the parts the same across the rack.
 *
 * Used by: the face files of this repo, and src/modules/insert-kit.ts and src/modules/insert-faces.ts (the shell's
 * re-export of `inY`).
 */

import type { PanelItem, PanelKnob } from '../../src/modules/insert-rack';

/** Gives the legends of a list of frequencies in Hz (1000 → "1k"); position `off` reads "OFF". Why: the step lists of the faces show the frequencies as the panels print them. */
export const hzs = (a: number[], off?: number) => a.map((v, i) => (i === off ? 'OFF' : v >= 1000 ? `${v / 1000}k` : `${v}`));

/**
 * Makes an eleven-position cut switch, drawn as its knob. `legends` are at the positions. The setting is the position.
 *
 * Why: the M464 and M404 have rotary cut switches, not continuous knobs.
 */
export const cut = (key: string, label: string, legends: string[], at: [number, number], d: number, cap: PanelKnob['cap']): PanelKnob => ({
  kind: 'knob', key, label, at, d, cap, min: 0, max: legends.length - 1, step: 1, ticks: legends.length, fmt: (v) => legends[Math.round(v)] ?? '',
  scale: legends.map((l, i) => [i, l] as [number, string]),
});

/**
 * The height of the IN row as a fraction of the panel, from the top. The row is low on the panel, just above the
 * name of the module.
 *
 * Why: the IN row of each filter is at the same height on its module, so that the rows line up across the rack
 * (user, 2026-12-04: "these should all look like the EQ and m464 filter: red button, line, then LIGHT"; "make them
 * lower").
 */
export const IN_AT = 0.962;
/** Gives the height in mm of the IN row on panel `p`. Why: the faces and insert-kit.ts place the IN key with it. */
export const inY = (p: { top: number; bottom: number }) => +(p.top - IN_AT * (p.top - p.bottom)).toFixed(2);
/**
 * Writes "EQ" letter over letter, to the left of the key at `keyX`.
 *
 * Why: the M464 writes HF / LF this way (user, 2026-12-05: "the L on top of the F is how the E and Q should be on
 * all the modules, no IN").
 */
export const eq = (keyX: number, y: number): PanelItem => keyName('EQ', [keyX, y]);
/**
 * Writes the short name `s` of a module letter over letter beside its on key at `at` (left of it, or `right`), the
 * gap `gap` mm from the key's centre: EQ on the filters, LIM / COMP / DEESS on the M466 parts, NNG on the M467.
 *
 * Why: user, 2026-12-13: the M467's red key had no letters beside it; mark it NNG letter over letter, as the M466
 * shows EQ and INS and the M466L LIM, and every module added recently in this style. One helper, so the name sits
 * the same on every face.
 * Used by: `eq`, and through src/modules/insert-kit.ts by the faces of the other module repos.
 */
export const keyName = (s: string, at: [number, number], side: 'left' | 'right' = 'left', gap = 7.5, size = 2.5): PanelItem =>
  ({ kind: 'text', at: [+(at[0] + (side === 'left' ? -gap : gap)).toFixed(2), at[1]], s, size, down: true });
/**
 * Makes the IN row of a panel `w` mm wide: "EQ", the key, a wire, and the lamp.
 *
 * The key is 11.5 mm in, as on the M464, so that the letters fit next to it. The lamp is at 0.597 of the width.
 * The M404 keeps its white key and amber lamp (`key_`, `lamp`).
 *
 * Why: all the filters have the same IN row (user, 2026-12-04: "red button, line, then LIGHT").
 */
export const inRow = (w: number, y: number, key: string, label: string, key_: 'red' | 'white' = 'red', lamp: 'red' | 'amber' = 'red'): PanelItem[] => {
  const a = 11.5, b = +(w * 0.597).toFixed(2);
  return [
    eq(a, y),
    { kind: 'wire', from: [a, y], to: [b, y] },
    { kind: 'push', key, label, at: [a, y], d: 8.4, colour: key_ },
    { kind: 'led', label, at: [b, y], colour: lamp, when: [key] },
  ];
};

/**
 * The scale from the drawing units of a VST3 / CLAP face to mm: `k` mm for each unit, `len` units long.
 *
 * The M462A and M462B use 176 × 770 units across a 1.6 × 7 in panel. The M462 uses the rack drawing's 159 × 702
 * units. The knob and key sizes come from the plugin kit (Ward-Beck-Plugin-Core panel: knob skirt 21 / 29 units, key
 * ring 14 / 19.5).
 *
 * Why: the faces of the M462, M462A and M462B copy their VST3 / CLAP faces (SOFTWARE/plugin/src/editor.rs in each
 * module repo) (user, 2026-12-03: "dont look like their VST equivalent").
 */
export type Vst = { k: number; len: number };
/** The scales of the M462 (702 units) and of the M462A / M462B (770 units). Why: see `Vst`. */
export const V462: Vst = { k: 178 / 702, len: 702 }, V176: Vst = { k: 178 / 770, len: 770 };
/** Changes plugin units (`across`, `down`) to panel mm (x across, y up). Why: the panel draws in mm from the bottom. */
export const vAt = (v: Vst, across: number, down: number): [number, number] => [+(across * v.k).toFixed(2), +((v.len - down) * v.k).toFixed(2)];
/** The range of a knob: its key, label, limits, log or linear travel, step and unit. Why: `vKnob` and `along` share it. */
export type Range = { key: string; label: string; min: number; max: number; log?: boolean; step?: number; unit?: string };
/** Gives the value at place `t` (0 … 1) along the travel of a knob. Why: the scale legends are given as places on the travel. */
export const along = (r: Range, t: number) => (r.log ? r.min * (r.max / r.min) ** t : r.min + (r.max - r.min) * t);
/** Makes a knob at plugin units, large or small, with its scale at places along the travel. Why: the VST-style faces place knobs as editor.rs does. */
export const vKnob = (v: Vst, r: Range, across: number, down: number, large: boolean, cap: PanelKnob['cap'], scale: [number, string][], ticks: number): PanelKnob => ({
  kind: 'knob', ...r, cap, ticks, at: vAt(v, across, down), d: +((large ? 58 : 42) * v.k).toFixed(2),
  scale: scale.map(([t, l]) => [along(r, t), l] as [number, string]),
});
/** Makes a push key at plugin units. Why: the VST-style faces place keys as editor.rs does. */
export const vPush = (v: Vst, key: string, label: string, across: number, down: number, large: boolean, colour: 'red' | 'white' | 'black'): PanelItem =>
  ({ kind: 'push', key, label, at: vAt(v, across, down), d: +((large ? 39 : 28) * v.k).toFixed(2), colour });
/** Makes a text at plugin units, with its size in plugin units. Why: the VST-style faces place legends as editor.rs does. */
export const vText = (v: Vst, across: number, down: number, s: string, size: number): PanelItem => ({ kind: 'text', at: vAt(v, across, down), s, size: +(size * v.k).toFixed(2) });
/** Makes a wire between two points in plugin units. Why: the VST-style faces draw wires as editor.rs does. */
export const vWire = (v: Vst, a: [number, number], b: [number, number]): PanelItem => ({ kind: 'wire', from: vAt(v, a[0], a[1]), to: vAt(v, b[0], b[1]) });

/**
 * The drop of an elbow, in plugin units: from the frequency control (50) to the gain knob (126).
 *
 * Why: each elbow is square: it falls as far as it goes across (user, 2026-12-04: "the 462 lines are the right
 * proportions the rise = run … do that for the others").
 */
export const DROP = 126 - 50;
/** How far above a gain knob its band name stands, in plugin units: the place of the 0 legend. `NAME_GAP` keeps the wire clear of the letters. */
const NAME_UP = 36, NAME_GAP = 12;
/**
 * Makes the wire from a frequency control to its gain knob: across, then 90° down to the name of the band, which
 * stands at the 0 of the gain knob, in place of the figure.
 *
 * Why: the M462 has this wire, and the user wants it on each band (user, 2026-12-04: "I want the line from knob to
 * knob … and the offset by 90 degrees"; "nice similar looking elbows"). The name is in the line, above the gain, as on
 * the panels of the M462, M462A and M462B (the archive photos; user, 2026-12-16: "the HF should be where the 0" is).
 */
export const vElbow = (v: Vst, from: [number, number], gain: [number, number], name: string): PanelItem[] => [
  vWire(v, from, [gain[0], from[1]]), vWire(v, [gain[0], from[1]], [gain[0], gain[1] - NAME_UP - NAME_GAP]),
  vText(v, gain[0], gain[1] - NAME_UP, name, 12),
];
/** Gives `n` gain positions, `pitch` apart, from `first`. Why: the gains on the right side have equal spaces (user, 2026-12-04: "the gains should be evenly spaced"). */
export const gains = (first: number, pitch: number, n: number) => Array.from({ length: n }, (_, i) => first + i * pitch);

/** The scale legends of a ±14 dB gain knob. No 0: the name of the band is there (`vElbow`). Why: the M462A and M462B gains share it. */
export const GAIN14: [number, string][] = [[0, '-14'], [0.25, '-7'], [0.75, '+7'], [1, '+14']];
/** Gives a gain range of ±`max` dB in 0.5 dB steps. Why: each EQ band has one. */
export const dB = (key: string, max: number): Range => ({ key, label: 'dB', min: -max, max, step: 0.5, unit: 'dB' });
/** Gives a log frequency range in Hz. Why: each swept band has one. */
export const Hz = (key: string, min: number, max: number): Range => ({ key, label: 'Hz', min, max, log: true, unit: 'Hz' });

/**
 * The heights of the HF and LF gains, as fractions of the panel from the top. The middle gains have equal spaces
 * between them.
 *
 * Why: the HF gains and the LF gains of the M462, M462A and M462B are each on one line across the rack, for each
 * window of the panel (user, 2026-12-05: "the gain of the Low needs to be on the same horizon"; "ditto high freq").
 */
export const HF_AT = 0.2, LF_AT = 0.82;
/** Changes a fraction `f` of the way down panel `p` to plugin down units. Why: the faces place the gains with HF_AT and LF_AT. */
export const downAt = (v: Vst, p: { top: number; bottom: number }, f: number) => +(v.len - (p.top - f * (p.top - p.bottom)) / v.k).toFixed(1);
