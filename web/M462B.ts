/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/** The FILTERS rack's M462B Parametric EQ (1974|7): LF, LMF and HMF with Q, HF. */

import type { InsertFace, Panel, PanelItem, PanelKnob } from '../../src/modules/insert-rack';
import { inY, inRow, vKnob, vText, vWire, DROP, vElbow, gains, GAIN14, dB, Hz, HF_AT, LF_AT, downAt, V176 } from './kit';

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

export const M462B: InsertFace = {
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
};
