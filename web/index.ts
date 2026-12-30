/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STUDIO AUDIENCE (MIX ▸ AUDIENCE): a television studio. The set is at the front on its stage below the APPLAUSE
 * sign, and the audience is on three tiers of risers that rise back to the cameras. The view is from the top of the
 * risers; you can turn around in it.
 *
 *   where a position stands   Across is left … right. On the set it is on the front speakers. Higher up the risers
 *                             turns it more to the surrounds (the top tier three quarters there) and gives more of the
 *                             room.
 *   how tall it stands        How loud (flat = OFF … +10 decibels). The lit core in it is its meter.
 *
 * Positions 1-4 start as the microphones of the hosts on the set, 5-16 as the seats of the audience. The object at each is
 * its WHAT. The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/audience) to wbs-audience-mix. The rack, the faces
 * and the hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "then there is a studio audience", "yes seperate field").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (StudioAudienceView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';
import { box } from '../../../../src/modules/venue/props';

/** The half width, depth and height of the studio, metres. */
const HALF_WIDTH = 7, DEPTH = 12, HEIGHT = 4.5;
/** Where the pan depth goes on the floor: 0 on the set … 1 the top tier. */
const BACK_DEPTH = DEPTH - 1.8, FRONT_DEPTH = 1.2;
/** Gives the floor depth of a pan depth. */
const depthOf = (panDepth: number) => BACK_DEPTH + panDepth * (FRONT_DEPTH - BACK_DEPTH);
/** The stage and its height. */
const STAGE = DEPTH - 3.6, STAGE_HEIGHT = 0.3;
/** The three tiers: from depth, to depth, height. The floor in front of the stage is the lane of the cameras. */
const TIERS: [number, number, number][] = [[4.9, 6.8, 0.45], [3.0, 4.9, 0.9], [0, 3.0, 1.35]];
/** The home rows: pan depth and the pan across of each position. */
const ROWS: [number, number[]][] = [[0.12, [-0.45, -0.15, 0.15, 0.45]], [0.5, [-0.6, -0.2, 0.2, 0.6]], [0.7, [-0.6, -0.2, 0.2, 0.6]], [0.9, [-0.6, -0.2, 0.2, 0.6]]];
/** The speakers of each format: name, across, height, depth, and the channel that lights it. */
const SPEAKERS: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 0], ['R', HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 1]],
  '4.0': [['L', -HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 0], ['R', HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 1], ['Ls', -HALF_WIDTH, 3.4, 0.8, 2], ['Rs', HALF_WIDTH, 3.4, 0.8, 3]],
  '5.1': [['L', -HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 0], ['R', HALF_WIDTH * 0.7, 3.2, DEPTH - 0.3, 1], ['C', 0, 3.5, DEPTH - 0.3, 2], ['Ls', -HALF_WIDTH, 3.4, 0.8, 4], ['Rs', HALF_WIDTH, 3.4, 0.8, 5]],
};

/** The STUDIO AUDIENCE place. Why: the venue kit draws and pans from it. */
export const STUDIO_AUDIENCE: Place = {
  key: 'audience', name: 'STUDIO AUDIENCE', cameraHeight: 6.5, cameraDepth: 6.5, hmax: 2.2, radius: 0.3, format0: '2.0',
  fit: [[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [-HALF_WIDTH, HEIGHT, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH]],
  home: (positionIndex) => { for (const [panDepth, acrossList] of ROWS) { if (positionIndex < acrossList.length) return [acrossList[positionIndex], panDepth]; positionIndex -= acrossList.length; } return [0, 0.5]; },
  clamp: (panAcross, panDepth) => [Math.max(-1, Math.min(1, panAcross)), Math.max(0, Math.min(1, panDepth))],
  toWorld: (panAcross, panDepth) => [panAcross * HALF_WIDTH * 0.85, depthOf(panDepth)],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / (HALF_WIDTH * 0.85), (worldDepth - BACK_DEPTH) / (FRONT_DEPTH - BACK_DEPTH)],
  speakers: (format) => SPEAKERS[format],
  initialProperties: (positionNumber) => (positionNumber <= 4 ? 'MIC' : 'CHAIR'),
  ground: (_worldAcross, worldDepth) => (worldDepth >= STAGE ? STAGE_HEIGHT : TIERS.find(([tierFront, tierBack]) => worldDepth >= tierFront && worldDepth < tierBack)?.[2] ?? 0),
  drawFloor: (draw: Draw) => {
    const { context: context, polygon: polygon, project: project, colours: colours, font, ppm: pixelsPerMetre, eye } = draw;
    // The walls around the camera: the back wall of the set, its flats, the APPLAUSE sign; the sides.
    if (eye[2] < DEPTH) {
      polygon([[-HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH]], colours.drop);
      for (const [flatLeft, flatRight] of [[-HALF_WIDTH * 0.8, -HALF_WIDTH * 0.3], [-HALF_WIDTH * 0.25, HALF_WIDTH * 0.25], [HALF_WIDTH * 0.3, HALF_WIDTH * 0.8]]) polygon([[flatLeft, STAGE_HEIGHT, DEPTH], [flatRight, STAGE_HEIGHT, DEPTH], [flatRight, 3.0, DEPTH], [flatLeft, 3.0, DEPTH]], colours.glass, colours.board);
      const sign: V3[] = [[-1.1, 3.55, DEPTH], [1.1, 3.55, DEPTH], [1.1, 4.15, DEPTH], [-1.1, 4.15, DEPTH]];
      polygon(sign, '#2a0808', '#ef4444');
      const [signAcross, signDown] = project([0, 3.85, DEPTH]);
      // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
      textPicture(context, 'APPLAUSE', signAcross, signDown, font(0.42 * pixelsPerMetre([0, 3.85, DEPTH])), '#ef4444', 'middle', 10 * draw.pixelRatio);
    }
    if (eye[0] > -HALF_WIDTH) polygon([[-HALF_WIDTH, 0, 0], [-HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, 0]], colours.edge);
    if (eye[0] < HALF_WIDTH) polygon([[HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [HALF_WIDTH, HEIGHT, 0]], colours.edge);
    // The studio floor, the stage, the risers (the far tier first).
    polygon([[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, 0, DEPTH]], colours.floor);
    box(draw, 0, (STAGE + DEPTH) / 2, HALF_WIDTH * 1.6, DEPTH - STAGE, 0, STAGE_HEIGHT, colours.board, colours.edge, colours.seat);
    const tiers = [...TIERS].sort((first, second) => Math.abs(second[0] + second[1] - 2 * eye[2]) - Math.abs(first[0] + first[1] - 2 * eye[2]));
    for (const [tierFront, tierBack, tierHeight] of tiers) box(draw, 0, (tierFront + tierBack) / 2, HALF_WIDTH * 1.5, tierBack - tierFront, 0, tierHeight, colours.seat, colours.edge, colours.board);
  },
};

/** The STUDIO AUDIENCE view: the venue kit with this place. Why: src/app.ts builds it. */
export class StudioAudienceView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, STUDIO_AUDIENCE, 'M456 STUDIO AUDIENCE: the set up front, the audience on three tiers of risers. Across is left … right, how high up the risers how much toward the surrounds and the room, how tall how loud; what stands at each is its WHAT. Drag a column to move it, drag its top (or the wheel) for its level; drag the studio to turn round in it');
  }
}
