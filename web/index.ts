/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STUDIO AUDIENCE (MIX ▸ AUDIENCE): a television studio. The set is at the front on its stage below the APPLAUSE
 * sign, and the audience is on three tiers of risers that rise back to the cameras. The view is from the top of the
 * risers; you can turn around in it.
 *
 *   where a position stands   Across is left … right. On the set it is on the front speakers. Higher up the risers
 *                             turns it more to the surrounds (the top tier three quarters there) and gives more of the
 *                             room.
 *   how tall it stands        How loud (flat = OFF … +10 dB). The lit core in it is its meter.
 *
 * Positions 1-4 start as the mics of the hosts on the set, 5-16 as the seats of the audience. The object at each is
 * its WHAT. The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/audience) to wbs-audience-mix. The rack, the faces
 * and the hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "then there is a studio audience", "yes seperate field").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (StudioAudienceView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPic } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';
import { box } from '../../../../src/modules/venue/props';

/** The half width, depth and height of the studio, metres. */
const W = 7, D = 12, H = 4.5;
/** Where the pan y goes on the floor: 0 on the set … 1 the top tier. */
const Z0 = D - 1.8, Z1 = 1.2;
/** Gives the floor depth of pan y. */
const zOf = (y: number) => Z0 + y * (Z1 - Z0);
/** The stage and its height. */
const STAGE = D - 3.6, STAGE_H = 0.3;
/** The three tiers: from Z, to Z, height. The floor in front of the stage is the lane of the cameras. */
const TIERS: [number, number, number][] = [[4.9, 6.8, 0.45], [3.0, 4.9, 0.9], [0, 3.0, 1.35]];
/** The home rows: pan y and the x of each position. */
const ROWS: [number, number[]][] = [[0.12, [-0.45, -0.15, 0.15, 0.45]], [0.5, [-0.6, -0.2, 0.2, 0.6]], [0.7, [-0.6, -0.2, 0.2, 0.6]], [0.9, [-0.6, -0.2, 0.2, 0.6]]];
/** The speakers of each format: name, x, y, z, and the channel that lights it. */
const SPK: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1]],
  '4.0': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1], ['Ls', -W, 3.4, 0.8, 2], ['Rs', W, 3.4, 0.8, 3]],
  '5.1': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1], ['C', 0, 3.5, D - 0.3, 2], ['Ls', -W, 3.4, 0.8, 4], ['Rs', W, 3.4, 0.8, 5]],
};

/** The STUDIO AUDIENCE place. Why: the venue kit draws and pans from it. */
export const STUDIO_AUDIENCE: Place = {
  key: 'audience', name: 'STUDIO AUDIENCE', camY: 6.5, z0: 6.5, hmax: 2.2, r: 0.3, format0: '2.0',
  fit: [[-W, 0, 0], [W, 0, 0], [-W, H, D], [W, H, D]],
  home: (k) => { for (const [y, xs] of ROWS) { if (k < xs.length) return [xs[k], y]; k -= xs.length; } return [0, 0.5]; },
  clamp: (x, y) => [Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, y))],
  toWorld: (x, y) => [x * W * 0.85, zOf(y)],
  fromWorld: (X, Z) => [X / (W * 0.85), (Z - Z0) / (Z1 - Z0)],
  speakers: (f) => SPK[f],
  props0: (n) => (n <= 4 ? 'MIC' : 'CHAIR'),
  ground: (_X, Z) => (Z >= STAGE ? STAGE_H : TIERS.find(([z0, z1]) => Z >= z0 && Z < z1)?.[2] ?? 0),
  drawFloor: (d: Draw) => {
    const { g, poly, P, c, font, ppm, eye } = d;
    // The walls around the camera: the back wall of the set, its flats, the APPLAUSE sign; the sides.
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      for (const [x0, x1] of [[-W * 0.8, -W * 0.3], [-W * 0.25, W * 0.25], [W * 0.3, W * 0.8]]) poly([[x0, STAGE_H, D], [x1, STAGE_H, D], [x1, 3.0, D], [x0, 3.0, D]], c.glass, c.board);
      const sign: V3[] = [[-1.1, 3.55, D], [1.1, 3.55, D], [1.1, 4.15, D], [-1.1, 4.15, D]];
      poly(sign, '#2a0808', '#ef4444');
      const [sx, sy] = P([0, 3.85, D]);
      // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
      textPic(g, 'APPLAUSE', sx, sy, font(0.42 * ppm([0, 3.85, D])), '#ef4444', 'middle', 10 * d.dpr);
    }
    if (eye[0] > -W) poly([[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], c.edge);
    if (eye[0] < W) poly([[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], c.edge);
    // The studio floor, the stage, the risers (the far tier first).
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    box(d, 0, (STAGE + D) / 2, W * 1.6, D - STAGE, 0, STAGE_H, c.board, c.edge, c.seat);
    const tiers = [...TIERS].sort((a, b) => Math.abs(b[0] + b[1] - 2 * eye[2]) - Math.abs(a[0] + a[1] - 2 * eye[2]));
    for (const [z0, z1, h] of tiers) box(d, 0, (z0 + z1) / 2, W * 1.5, z1 - z0, 0, h, c.seat, c.edge, c.board);
  },
};

/** The STUDIO AUDIENCE view: the venue kit with this place. Why: src/app.ts builds it. */
export class StudioAudienceView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, STUDIO_AUDIENCE, 'M456 STUDIO AUDIENCE: the set up front, the audience on three tiers of risers. Across is left … right, how high up the risers how much toward the surrounds and the room, how tall how loud; what stands at each is its WHAT. Drag a column to move it, drag its top (or the wheel) for its level; drag the studio to turn round in it');
  }
}
