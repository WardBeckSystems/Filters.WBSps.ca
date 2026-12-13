/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The face of the M462A Equalizer Module (1976|9) in the FILTERS rack: LF 50 / 150, swept MID with Q, HF 10k, DRIVE.
 *
 * Why a separate file: each module face has its own file. Used by: index.ts, src/modules/insert-faces.ts.
 */

import type { InsertFace, Panel } from '../../src/modules/insert-rack';
import { inY, inRow, vKnob, vPush, vText, vWire, DROP, vElbow, GAIN14, dB, Hz, HF_AT, LF_AT, downAt, V176 } from './kit';

/** The distance in plugin units from the MID frequency down to its Q knob. Why: the Q is under its frequency, with a wire to it. */
const Q_UNDER = 52;

/** The window of the M462A panel (editor.rs, 176 × 770 units from the photo): HF red, MID yellow, LF green, OPAMP SAT, EQ IN at the bottom. Why: the gains line up with HF_AT and LF_AT. */
const A_WIN = { top: 172, bottom: 35 };
const A_HF = downAt(V176, A_WIN, HF_AT), A_LF = downAt(V176, A_WIN, LF_AT), A_MID = (A_HF + A_LF) / 2;
const M462A_PANEL: Panel = {
  w: +(176 * V176.k).toFixed(2), ...A_WIN,
  items: [
    // The gains are on the right, as on the M462 and M462B. The shape keys and the Qs are on the left, the side of
    // the filter (user, 2026-12-04).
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
    // OPAMP SAT is to the left of the HF gain, below the HF key. The LF gain, on its line, uses the old place at the bottom.
    vKnob(V176, { key: 'drive_pct', label: 'OPAMP SAT', min: 0, max: 100, step: 1, unit: '%' }, 50, A_HF + 14, false, 'white', [[0, '0'], [0.5, '50'], [1, '100']], 6),
    vText(V176, 50, A_HF + 64, 'OPAMP SAT', 8.5),
    ...inRow(+(176 * V176.k).toFixed(2), inY({ top: 172, bottom: 35 }), 'eq_in', 'EQ IN'),
  ],
};

/** The M462A face. Why: index.ts pairs it with the M404; other racks get it through the shell. */
export const M462A: InsertFace = {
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
};
