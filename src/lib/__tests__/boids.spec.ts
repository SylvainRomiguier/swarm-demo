import { describe, it, expect } from 'vitest';
import {
  type Ball,
  DEFAULT_PARAMS,
  neighborsOf,
  flock,
  step,
} from '../boids';

const ball = (x: number, y: number, vx = 0, vy = 0): Ball => ({ x, y, vx, vy });

describe('neighborsOf', () => {
  it('excludes self and distant balls, includes those within perception radius', () => {
    const me = ball(0, 0, 1, 0);
    const near = ball(30, 0);
    const far = ball(60, 0);
    const found = neighborsOf(me, [me, near, far], DEFAULT_PARAMS.perceptionRadius);
    expect(found).toEqual([near]);
  });
});

describe('flock — separation (FR-6)', () => {
  it('steers away from a near neighbor (< 25 px)', () => {
    const me = ball(50, 50, 1, 0); // moving right
    const near = ball(60, 50, 0, 0); // 10 px to the right
    const acc = flock(me, [near], {
      ...DEFAULT_PARAMS,
      weights: { separation: 1, alignment: 0, cohesion: 0 },
    });
    // separation must push left (negative x), away from the neighbor
    expect(acc.x).toBeLessThan(0);
  });

  it('does not separate from a neighbor beyond the separation radius', () => {
    const me = ball(0, 0, 1, 0);
    const far = ball(30, 0); // 30 px > 25 px separation radius
    const acc = flock(me, [far], {
      ...DEFAULT_PARAMS,
      weights: { separation: 1, alignment: 0, cohesion: 0 },
    });
    expect(acc).toEqual({ x: 0, y: 0 });
  });
});

describe('flock — alignment (FR-6)', () => {
  it('steers toward the average heading of neighbors', () => {
    const me = ball(0, 0, -1, 0); // moving left
    const other = ball(30, 0, 1, 0); // moving right, within 50 px
    const acc = flock(me, [other], {
      ...DEFAULT_PARAMS,
      weights: { separation: 0, alignment: 1, cohesion: 0 },
    });
    expect(acc.x).toBeGreaterThan(0);
  });
});

describe('flock — cohesion (FR-6)', () => {
  it('steers toward the centroid of neighbors', () => {
    const me = ball(0, 0, 0, 0);
    const other = ball(40, 0, 0, 0); // centroid at (40, 0), within perception
    const acc = flock(me, [other], {
      ...DEFAULT_PARAMS,
      weights: { separation: 0, alignment: 0, cohesion: 1 },
    });
    expect(acc.x).toBeGreaterThan(0);
  });

  it('is zero with no neighbors', () => {
    const acc = flock(ball(0, 0, 1, 1), [], DEFAULT_PARAMS);
    expect(acc).toEqual({ x: 0, y: 0 });
  });
});

describe('flock — force clamping (FR-7)', () => {
  it('each steering component is limited to maxForce', () => {
    const me = ball(0, 0, 1, 0);
    const near = ball(1, 0, 0, 0); // 1 px away → huge raw separation
    const acc = flock(me, [near], {
      ...DEFAULT_PARAMS,
      weights: { separation: 1, alignment: 0, cohesion: 0 },
    });
    expect(Math.hypot(acc.x, acc.y)).toBeLessThanOrEqual(DEFAULT_PARAMS.maxForce + 1e-9);
  });
});

describe('step — speed clamping (FR-7)', () => {
  it('clamps speed at maxSpeed', () => {
    const b = step(ball(0, 0, 3, 3), { x: 10, y: 0 }, DEFAULT_PARAMS);
    expect(Math.hypot(b.vx, b.vy)).toBeLessThanOrEqual(DEFAULT_PARAMS.maxSpeed + 1e-9);
  });

  it('keeps speed below max untouched', () => {
    const b = step(ball(0, 0, 1, 1), { x: 0, y: 0 }, DEFAULT_PARAMS);
    expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(Math.hypot(1, 1));
  });
});
