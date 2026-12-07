/*! Copyright (c) 2016 Tony Kuzub. All rights reserved. Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). Distribution and reuse, in part or in any form, is strictly frowned upon; usage and permissions: 1@like.audio */
/**
 * The FILTERS rack's M402B Effects Equalizer (1970|3): HF, PRES on five frequencies, LF on four or OFF, LF CUT.
 * The DSP is the module repo's own (MODULES.FILTERS.M402B-Effects-Equalizer/SOFTWARE/plugin, the crate of its VST3 /
 * CLAP); the face follows its plugin editor (editor.rs) as the M462 family's do: each band's frequency bar knob
 * (on the module the outer ring of the concentric switch) wired to its gain switch, legends as the layout drawing
 * B 402-04-005 prints them ("+ 0 −": boost to the left of 0, cut to the right), LF CUT's key and lamp at the foot.
 */

import type { InsertFace, Panel, PanelItem, PanelKnob } from '../../src/modules/insert-rack';
import { inY, vKnob, vText, DROP, vElbow, gains, HF_AT, LF_AT, downAt, V176, type Range } from './kit';

const HF_LF = ['10', '8', '6', '4', '2', '0', '3', '6', '9', '12', '15'];
const PRES = ['10', '8', '6', '4', '2', '0', '2', '4', '6', '8', '10'];
const PRES_F = ['5k', '3.4', '2.5', '1.4', '.7'];
const LF_F = ['250', '150', '100', '70', 'OFF'];

/** a switch over positions 0 … n − 1, its legends evenly over the travel */
const sw = (key: string, label: string, legends: string[]): Range & { fmt: (v: number) => string } =>
  ({ key, label, min: 0, max: legends.length - 1, step: 1, fmt: (v: number) => legends[Math.round(v)] ?? '' });
const at = (legends: string[]): [number, string][] => legends.map((l, i) => [i / (legends.length - 1), l]);
const knob = (r: ReturnType<typeof sw>, legends: string[], across: number, down: number, cap: PanelKnob['cap']): PanelKnob =>
  ({ ...vKnob(V176, r, across, down, false, cap, at(legends), legends.length), fmt: r.fmt });

const WIN = { top: 172, bottom: 18 };
const W = +(176 * V176.k).toFixed(2);
const [G_HF, G_PRES, G_LF] = gains(downAt(V176, WIN, HF_AT), (downAt(V176, WIN, LF_AT) - downAt(V176, WIN, HF_AT)) / 2, 3);
const band = (name: string, f: [string, string, string[]] | null, gain: [string, string[]], g: number): PanelItem[] => [
  vText(V176, 100, g - DROP - 12, name, 12),
  ...(f ? [...vElbow(V176, [50, g - DROP], [126, g]), knob(sw(f[0], f[1], f[2]), f[2], 50, g - DROP, 'black')] : []),
  knob(sw(gain[0], 'dB', gain[1]), gain[1], 126, g, 'black'),
];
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
