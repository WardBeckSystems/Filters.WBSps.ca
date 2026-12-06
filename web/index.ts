/*! Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved. */
/**
 * The FILTERS rack: the Ward-Beck cut filters and equalisers as inserts on the router's inputs, each the module's
 * own Rust DSP (its MODULES.FILTERS.<Mxxx> repo, the same crate as its VST3 / CLAP plugin). One file per module
 * (M464.ts … M462B.ts), the panel parts they share in kit.ts.
 *
 *   M464   High Pass Low Pass Filter (1976): LF CUT and HF CUT, eleven positions each, 18 dB/oct
 *   M404   Hi-Lo Pass Equalizer (1968): HI / BOTH / LO, LF and HF CUT with OFF
 *   M462   Equalizer (1974): LF / MF / HF, shelf or bell, HI Q
 *   M462A  Equalizer Module (1976): LF 50 / 150, swept MID with Q, HF 10k, DRIVE
 *   M462B  Parametric EQ (1974): LF, LMF and HMF with Q, HF (drawn in M462B.ts; not in the racks since 2026-12-06)
 */

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';
import { M464 } from './M464';
import { M404 } from './M404';
import { M462 } from './M462';
import { M462A } from './M462A';

/** Two racks of eight, each four of the same filter + EQ pair (user, 2026-12-06: "the filters needs 2 each with 4 same eq
 * and filters"): M464 M462, M464.2 M462.2 … then M404 M462A, M404.2 M462A.2 … (M462B rests) */
const pairs = (a: InsertFace, b: InsertFace, first: boolean): InsertFace[] =>
  [1, 2, 3, 4].flatMap((n) => [a, b].map((f, i) => ({ ...f, id: n === 1 ? f.id : `${f.id}.${n}`, rackBreak: !first && n === 1 && i === 0 })));
export const FILTER_FACES: InsertFace[] = [...pairs(M464, M462, true), ...pairs(M404, M462A, false)];

export class FiltersView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, FILTER_FACES).build();
    return this;
  }
}
