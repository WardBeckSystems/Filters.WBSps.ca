/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/** The FILTERS rack's panel kit: the parts and placing rules every module face shares. */

import type { PanelItem, PanelKnob } from '../../src/modules/insert-rack';

export const hzs = (a: number[], off?: number) => a.map((v, i) => (i === off ? 'OFF' : v >= 1000 ? `${v / 1000}k` : `${v}`));

/** An eleven-position cut switch drawn as its knob: `legends` at the positions, the setting the position. */
export const cut = (key: string, label: string, legends: string[], at: [number, number], d: number, cap: PanelKnob['cap']): PanelKnob => ({
  kind: 'knob', key, label, at, d, cap, min: 0, max: legends.length - 1, step: 1, ticks: legends.length, fmt: (v) => legends[Math.round(v)] ?? '',
  scale: legends.map((l, i) => [i, l] as [number, string]),
});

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
export const IN_AT = 0.962;
export const inY = (p: { top: number; bottom: number }) => +(p.top - IN_AT * (p.top - p.bottom)).toFixed(2);
export const eq = (keyX: number, y: number): PanelItem => ({ kind: 'text', at: [+(keyX - 7.5).toFixed(2), y], s: 'EQ', size: 2.5, down: true });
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
 * The M462, M462A and M462B as their VST3 / CLAP faces draw them (user, 2026-12-03: "dont look like their VST
 * equivalent"): each module repo's SOFTWARE/plugin/src/editor.rs, its drawing units turned to mm. The M462A and
 * M462B lay out 176 × 770 units across a 1.6 × 7 in panel; the M462 is the rack drawing's 159 × 702. Knob and key
 * sizes are the plugin kit's (Ward-Beck-Plugin-Core panel: knob skirt 21 / 29 units, key ring 14 / 19.5), the
 * scales its legends at their places along the travel.
 */
export type Vst = { k: number; len: number };
export const V462: Vst = { k: 178 / 702, len: 702 }, V176: Vst = { k: 178 / 770, len: 770 };
export const vAt = (v: Vst, across: number, down: number): [number, number] => [+(across * v.k).toFixed(2), +((v.len - down) * v.k).toFixed(2)];
export type Range = { key: string; label: string; min: number; max: number; log?: boolean; step?: number; unit?: string };
/** the value at a place (0 … 1) along a knob's travel */
export const along = (r: Range, t: number) => (r.log ? r.min * (r.max / r.min) ** t : r.min + (r.max - r.min) * t);
export const vKnob = (v: Vst, r: Range, across: number, down: number, large: boolean, cap: PanelKnob['cap'], scale: [number, string][], ticks: number): PanelKnob => ({
  kind: 'knob', ...r, cap, ticks, at: vAt(v, across, down), d: +((large ? 58 : 42) * v.k).toFixed(2),
  scale: scale.map(([t, l]) => [along(r, t), l] as [number, string]),
});
export const vPush = (v: Vst, key: string, label: string, across: number, down: number, large: boolean, colour: 'red' | 'white' | 'black'): PanelItem =>
  ({ kind: 'push', key, label, at: vAt(v, across, down), d: +((large ? 39 : 28) * v.k).toFixed(2), colour });
export const vText = (v: Vst, across: number, down: number, s: string, size: number): PanelItem => ({ kind: 'text', at: vAt(v, across, down), s, size: +(size * v.k).toFixed(2) });
export const vWire = (v: Vst, a: [number, number], b: [number, number]): PanelItem => ({ kind: 'wire', from: vAt(v, a[0], a[1]), to: vAt(v, b[0], b[1]) });

/**
 * A band's frequency control wired to its gain knob as on the M462 (user, 2026-12-04: "I want the line from knob to
 * knob … and the offset by 90 degrees"; "nice similar looking elbows"): the frequency DROP above its gain, the line
 * across from it, then 90° down into the gain knob at its 0. Every elbow the same, and square: it falls as far as it
 * runs across, frequency (50) to gain (126) (user, 2026-12-04: "the 462 lines are the right proportions the rise =
 * run … do that for the others").
 */
export const DROP = 126 - 50;
export const vElbow = (v: Vst, from: [number, number], gain: [number, number]): PanelItem[] => [
  vWire(v, from, [gain[0], from[1]]), vWire(v, [gain[0], from[1]], gain),
];
/** the gains down the right side, evenly spaced (user, 2026-12-04: "the gains should be evenly spaced") */
export const gains = (first: number, pitch: number, n: number) => Array.from({ length: n }, (_, i) => first + i * pitch);

export const GAIN14: [number, string][] = [[0, '-14'], [0.25, '-7'], [0.5, '0'], [0.75, '+7'], [1, '+14']];
export const dB = (key: string, max: number): Range => ({ key, label: 'dB', min: -max, max, step: 0.5, unit: 'dB' });
export const Hz = (key: string, min: number, max: number): Range => ({ key, label: 'Hz', min, max, log: true, unit: 'Hz' });

/**
 * The HF and LF gains on one horizon across the M462, M462A and M462B (user, 2026-12-05: "the gain of the Low needs
 * to be on the same horizon"; "ditto high freq"): each a set fraction of the way down its module, as the IN row is,
 * so they line up across the rack whatever the panel's window. The middle gains evenly between.
 */
export const HF_AT = 0.2, LF_AT = 0.82;
/** a fraction of the way down a panel → the plugin's down units */
export const downAt = (v: Vst, p: { top: number; bottom: number }, f: number) => +(v.len - (p.top - f * (p.top - p.bottom)) / v.k).toFixed(1);
