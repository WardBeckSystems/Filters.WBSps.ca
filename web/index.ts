/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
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
 *   M402B  Effects Equalizer (1970): HF, PRES on five frequencies, LF on four or OFF, LF CUT
 *   M466S  Noise Reduction: the M466's panel given to spectral noise reduction (REDUCTION, THLD, RLS, LEARN, ADAPT,
 *          SMOOTH, HUM 50 / 60)
 */

import { InsertRack, type InsertFace } from '../../src/modules/insert-rack';
import { M464 } from './M464';
import { M404 } from './M404';
import { M462 } from './M462';
import { M462A } from './M462A';
import { M462B } from './M462B';
import { M402B } from './M402B';
import { M466S } from './M466S';

/** Racks of eight, each four of the same filter + EQ pair (user, 2026-12-06: "the filters needs 2 each with 4 same eq
 * and filters"): M464 M462, M464.2 M462.2 … then M404 M462A, M404.2 M462A.2 … and two M462B to fill it (user,
 * 2026-12-06: "make 2 of these M462B"). A third rack for the
 * M402B (user, 2026-12-06: "new filter based on the M402B"), with the M404 as the plug-connection sheet 402-02-011
 * pairs the M402 family with the M404: M404.5 M402B, M404.6 M402B.2 … */
const pairs = (a: InsertFace, b: InsertFace, first: boolean, from = [1, 1]): InsertFace[] =>
  [0, 1, 2, 3].flatMap((n) => [a, b].map((f, i) => {
    const k = from[i] + n;
    return { ...f, id: k === 1 ? f.id : `${f.id}.${k}`, rackBreak: !first && n === 0 && i === 0 };
  }));
/** Two M466S noise reductions close the first and the third rack, each then ten wide (user, 2026-12-07: "in the filters
 *  I would like a M466S") */
const nr = (k: number): InsertFace => ({ ...M466S, id: k === 1 ? 'M466S' : `M466S.${k}` });
export const FILTER_FACES: InsertFace[] = [...pairs(M464, M462, true), nr(1), nr(2), ...pairs(M404, M462A, false), M462B, { ...M462B, id: 'M462B.2' }, ...pairs(M404, M402B, false, [5, 1]), nr(3), nr(4)];

export class FiltersView {
  constructor(private el: HTMLElement) {}
  build(): this {
    new InsertRack(this.el, FILTER_FACES, 'EQ').build();
    return this;
  }
}
