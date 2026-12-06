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
 *   M462B  Parametric EQ (1974): LF, LMF and HMF with Q, HF
 */

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';
import { M464 } from './M464';
import { M404 } from './M404';
import { M462 } from './M462';
import { M462A } from './M462A';
import { M462B } from './M462B';

const ONE_OF_EACH: InsertFace[] = [M464, M404, M462, M462A, M462B];

/** Two of each, a rack of ten (user, 2026-12-03): M464 … M462B, then M464.2 … M462B.2 */
export const FILTER_FACES: InsertFace[] = [1, 2].flatMap((n) => ONE_OF_EACH.map((f) => (n === 1 ? f : { ...f, id: `${f.id}.${n}` })));

export class FiltersView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, FILTER_FACES).build();
    return this;
  }
}
