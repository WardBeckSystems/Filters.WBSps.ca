/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The FILTERS rack's M402B Effects Equalizer (1970|3): HF, PRES on five frequencies, LF on four or OFF, LF CUT.
 * The DSP is the module repo's own (MODULES.FILTERS.M402B-Effects-Equalizer/SOFTWARE/plugin, the crate of its VST3 /
 * CLAP). The face after the 400-series style guide (user, 2026-12-07): PRES and LF each a concentric switch, the
 * frequency the winged outer ring (its legends small round the bottom arc), the gain the small knob on it; HF the
 * gain alone, non-winged. The gain dial as the layout drawing B 402-04-005 prints it: 0 at the bottom, "+ 0 −"
 * (boost up the left, cut up the right), the band's name over the top. LF CUT's key and lamp at the foot.
 */

import type { InsertFace, Panel, PanelItem, PanelKnob } from '../../src/modules/insert-rack';
import { inY, vAt, vText, gains, HF_AT, LF_AT, downAt, V176 } from './kit';

const HF_LF = ['10', '8', '6', '4', '2', '0', '3', '6', '9', '12', '15'];
const PRES = ['10', '8', '6', '4', '2', '0', '2', '4', '6', '8', '10'];
const PRES_F = ['5k', '3.4', '2.5', '1.4', '.7'];
const LF_F = ['250', '150', '100', '70', 'OFF'];

/** a switch over its legends, evenly over `arc` */
const sw = (key: string, label: string, legends: string[], at: [number, number], d: number, arc: [number, number], more: Partial<PanelKnob> = {}): PanelKnob => ({
  kind: 'knob', key, label, at, d, arc, cap: 'black', min: 0, max: legends.length - 1, step: 1, ticks: legends.length,
  scale: legends.map((l, i): [number, string] => [i, l]), fmt: (v: number) => legends[Math.round(v)] ?? '', ...more,
});

const WIN = { top: 172, bottom: 18 };
const W = +(176 * V176.k).toFixed(2);
const [G_HF, G_PRES, G_LF] = gains(downAt(V176, WIN, HF_AT), (downAt(V176, WIN, LF_AT) - downAt(V176, WIN, HF_AT)) / 2, 3);
/** the winged ring's skirt, mm (the guide's 68 of a 200-unit knob), as big as the panel's width takes with the
 *  face's lettering; the gain legends at 1.5 of its radius, the frequencies a line further out between them, the
 *  non-winged HF knob 56 / 68 of it, the small knob on the ring 0.52 */
const RING = 16, R = RING / 2, GAIN_R = +(1.5 * R).toFixed(2), FREQ_R = +(GAIN_R + 3.6).toFixed(2);
/** gain: 10 up the left at −30°, 0 at the bottom, 15 up the right at +30°; frequency: the bottom arc, 22.5° a step */
const GAIN_ARC: [number, number] = [-30, -330], FREQ_ARC: [number, number] = [-135, -225];
/** "+ 0 −" either side of 0 (a third of a step) */
const signs = (n: number): [number, string][] => [[(n - 1) / 2 - 0.36, '+'], [(n - 1) / 2 + 0.36, '−']];
const gain = (key: string, legends: string[], at: [number, number], more: Partial<PanelKnob>): PanelKnob => {
  const k = sw(key, 'dB', legends, at, more.onRing ? +(0.523 * RING).toFixed(2) : +(RING * 56 / 68).toFixed(2), GAIN_ARC, { scaleR: GAIN_R, ...more });
  return { ...k, scale: [...k.scale, ...signs(legends.length)] };
};
const band = (name: string, f: [string, string, string[]] | null, g: [string, string[]], down: number): PanelItem[] => {
  const at = vAt(V176, 88, down);
  return [
    { kind: 'text', at: [at[0], +(at[1] + FREQ_R + 0.6).toFixed(2)], s: name, size: 2.8 },
    ...(f ? [sw(f[0], f[1], f[2], at, RING, FREQ_ARC, { wing: true, ticks: 0, scaleR: FREQ_R, small: true })] : []),
    gain(g[0], g[1], at, { onRing: !!f }),
  ];
};
/** LF CUT's row where the other filters have their IN row: "LF" letter over letter, the white key, a line, its lamp */
const cutY = inY(WIN), cutKey = 11.5, cutLamp = +(W * 0.597).toFixed(2);
const M402B_PANEL: Panel = {
  w: W, ...WIN,
  items: [
    ...band('HF', null, ['hf', HF_LF], G_HF),
    ...band('PRES', ['pres_f', 'kHz', PRES_F], ['pres', PRES], G_PRES),
    ...band('LF', ['lf_f', 'Hz', LF_F], ['lf', HF_LF], G_LF),
    { kind: 'text', at: [+(cutKey - 7.5).toFixed(2), cutY], s: 'LF', size: 2.5, down: true },
    { kind: 'wire', from: [cutKey, cutY], to: [cutLamp, cutY] },
    { kind: 'push', key: 'lf_cut', label: 'LF CUT', at: [cutKey, cutY], d: 8.4, colour: 'white' },
    { kind: 'led', label: 'LF CUT', at: [cutLamp, cutY], colour: 'red', when: ['lf_cut'] },
  ],
};

export const M402B: InsertFace = {
  id: 'M402B', label: 'Effects EQ', panel: M402B_PANEL,
  groups: [
    { title: 'HF', ctls: [{ kind: 'steps', key: 'hf', label: 'dB', legends: HF_LF }] },
    { title: 'PRES', ctls: [
      { kind: 'steps', key: 'pres_f', label: 'kHz', legends: PRES_F },
      { kind: 'steps', key: 'pres', label: 'dB', legends: PRES },
    ] },
    { title: 'LF', ctls: [
      { kind: 'steps', key: 'lf_f', label: 'Hz', legends: LF_F },
      { kind: 'steps', key: 'lf', label: 'dB', legends: HF_LF },
      { kind: 'key', key: 'lf_cut', label: 'CUT', title: 'LF CUT' },
    ] },
  ],
};
