/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STUDIO AUDIENCE (MIX ▸ AUDIENCE; user, 2026-12-06: "then there is a studio audience", "yes seperate field"): a
 * television studio, the set up front on its stage under the APPLAUSE sign, the audience on three tiers of risers
 * rising back toward the cameras. Seen from the top of the risers; turn round in it at will.
 *
 *   where a position stands   across is left … right; on the set it is on the front speakers, and the higher up the
 *                             risers the audience sits the more it turns toward the surrounds (the top tier three
 *                             quarters there) and the more of the room is heard with it
 *   how tall it stands        how loud (flat = OFF … +10 dB); the lit core up it is its meter
 *
 * Positions 1-4 start as the hosts' mics on the set, 5-16 the audience's seats; what stands at each is its WHAT. The
 * TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/audience) to wbs-audience-mix. The rack, the faces and the hand are the venue kit
 * (src/modules/venue): this is the place.
 */

import { PlaceView } from '../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../src/modules/venue/set';
import type { Format } from '../../src/modules/venue/client';
import { box } from '../../src/modules/venue/props';

/** the studio's half width, depth and height, metres */
const W = 7, D = 12, H = 4.5;
/** where the pan's y runs on the floor: 0 on the set … 1 the top tier */
const Z0 = D - 1.8, Z1 = 1.2;
const zOf = (y: number) => Z0 + y * (Z1 - Z0);
/** the stage, the floor before it (the cameras' lane), the three tiers: from Z, how high */
const STAGE = D - 3.6, STAGE_H = 0.3;
const TIERS: [number, number, number][] = [[4.9, 6.8, 0.45], [3.0, 4.9, 0.9], [0, 3.0, 1.35]];
const ROWS: [number, number[]][] = [[0.12, [-0.45, -0.15, 0.15, 0.45]], [0.5, [-0.6, -0.2, 0.2, 0.6]], [0.7, [-0.6, -0.2, 0.2, 0.6]], [0.9, [-0.6, -0.2, 0.2, 0.6]]];
const SPK: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1]],
  '4.0': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1], ['Ls', -W, 3.4, 0.8, 2], ['Rs', W, 3.4, 0.8, 3]],
  '5.1': [['L', -W * 0.7, 3.2, D - 0.3, 0], ['R', W * 0.7, 3.2, D - 0.3, 1], ['C', 0, 3.5, D - 0.3, 2], ['Ls', -W, 3.4, 0.8, 4], ['Rs', W, 3.4, 0.8, 5]],
};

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
    // the walls the camera is inside of: the set's back wall, its flats, the APPLAUSE sign; the sides
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      for (const [x0, x1] of [[-W * 0.8, -W * 0.3], [-W * 0.25, W * 0.25], [W * 0.3, W * 0.8]]) poly([[x0, STAGE_H, D], [x1, STAGE_H, D], [x1, 3.0, D], [x0, 3.0, D]], c.glass, c.board);
      const sign: V3[] = [[-1.1, 3.55, D], [1.1, 3.55, D], [1.1, 4.15, D], [-1.1, 4.15, D]];
      poly(sign, '#2a0808', '#ef4444');
      const [sx, sy] = P([0, 3.85, D]);
      g.save(); g.fillStyle = '#ef4444'; g.shadowColor = '#ef4444'; g.shadowBlur = 10 * d.dpr;
      g.font = font(0.42 * ppm([0, 3.85, D])); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('APPLAUSE', sx, sy); g.restore();
    }
    if (eye[0] > -W) poly([[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], c.edge);
    if (eye[0] < W) poly([[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], c.edge);
    // the studio floor, the stage, the risers (the far tier first)
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    box(d, 0, (STAGE + D) / 2, W * 1.6, D - STAGE, 0, STAGE_H, c.board, c.edge, c.seat);
    const tiers = [...TIERS].sort((a, b) => Math.abs(b[0] + b[1] - 2 * eye[2]) - Math.abs(a[0] + a[1] - 2 * eye[2]));
    for (const [z0, z1, h] of tiers) box(d, 0, (z0 + z1) / 2, W * 1.5, z1 - z0, 0, h, c.seat, c.edge, c.board);
  },
};

export class StudioAudienceView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, STUDIO_AUDIENCE, 'M456 STUDIO AUDIENCE: the set up front, the audience on three tiers of risers. Across is left … right, how high up the risers how much toward the surrounds and the room, how tall how loud; what stands at each is its WHAT. Drag a column to move it, drag its top (or the wheel) for its level; drag the studio to turn round in it');
  }
}
