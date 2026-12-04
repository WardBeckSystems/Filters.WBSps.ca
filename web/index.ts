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

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';

const hzs = (a: number[], off?: number) => a.map((v, i) => (i === off ? 'OFF' : v >= 1000 ? `${v / 1000}k` : `${v}`));

export const FILTER_FACES: InsertFace[] = [
  {
    id: 'M464', label: 'HP / LP Filter',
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
    id: 'M404', label: 'Hi-Lo Pass EQ', inKey: 'eq_on',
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
