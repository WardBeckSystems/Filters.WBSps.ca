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

import { InsertRack, type InsertFace, type Panel, type PanelKnob } from '../../src/modules/insert-rack';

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
    { kind: 'wire', from: [11.5, 41.92], to: [31.96, 41.92] },
    { kind: 'push', key: 'lf_in', label: 'LF CUT in', at: [11.5, 41.92], d: 8.4, colour: 'red' },
    { kind: 'text', at: [4, 41.92], s: 'LF', size: 2.5, down: true },
    { kind: 'led', label: 'LF CUT in', at: [31.96, 41.92], colour: 'red', when: ['lf_in'] },
  ],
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
    { kind: 'push', key: 'eq_on', label: 'EQUALIZER ON', at: [11, 22.5], d: 8.4, colour: 'white' },
    { kind: 'led', label: 'EQUALIZER ON', at: [29.5, 22.5], colour: 'amber', when: ['eq_on'] },
    { kind: 'text', at: [20, 15.6], s: 'EQ ON', size: 2.3 },
  ],
};

export const FILTER_FACES: InsertFace[] = [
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
    id: 'M462', label: 'Equalizer', inKey: 'eq_in',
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
    id: 'M462A', label: 'Equalizer', inKey: 'eq_in',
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
    id: 'M462B', label: 'Parametric EQ', inKey: 'eq_in',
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

export class FiltersView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, FILTER_FACES).build();
    return this;
  }
}
