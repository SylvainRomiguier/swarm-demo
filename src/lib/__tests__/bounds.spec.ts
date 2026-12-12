import { describe, it, expect } from 'vitest';
import { bounce } from '../bounds';
import type { Ball } from '../boids';

const R = 2;
const W = 900;
const H = 600;

describe('bounce (FR-8)', () => {
  it('bounces off the left edge: reflect position, invert vx', () => {
    const b = bounce({ x: 0, y: 100, vx: 3, vy: 1 }, W, H, R);
    expect(b.x).toBe(4); // 2r − x
    expect(b.vx).toBe(-3);
    expect(b.y).toBe(100);
    expect(b.vy).toBe(1);
  });

  it('bounces off the right edge', () => {
    const b = bounce({ x: 901, y: 100, vx: 3, vy: 1 }, W, H, R);
    expect(b.x).toBe(2 * (W - R) - 901);
    expect(b.vx).toBe(-3);
  });

  it('bounces off the top edge', () => {
    const b = bounce({ x: 100, y: 0, vx: 1, vy: 3 }, W, H, R);
    expect(b.y).toBe(4);
    expect(b.vy).toBe(-3);
    expect(b.x).toBe(100);
  });

  it('bounces off the bottom edge', () => {
    const b = bounce({ x: 100, y: 601, vx: 1, vy: 3 }, W, H, R);
    expect(b.y).toBe(2 * (H - R) - 601);
    expect(b.vy).toBe(-3);
  });

  it('bounces on a corner, inverting both components', () => {
    const b = bounce({ x: 0, y: 0, vx: 2, vy: 2 }, W, H, R);
    expect(b).toEqual({ x: 4, y: 4, vx: -2, vy: -2 });
  });

  it('does nothing for an interior ball', () => {
    const input: Ball = { x: 450, y: 300, vx: 1, vy: -2 };
    expect(bounce(input, W, H, R)).toEqual(input);
    // purity: input not mutated
    expect(input).toEqual({ x: 450, y: 300, vx: 1, vy: -2 });
  });

  it('is idempotent at the exact edge (no jitter)', () => {
    const atEdge = bounce({ x: R, y: 100, vx: -1, vy: 0 }, W, H, R);
    expect(atEdge).toEqual({ x: R, y: 100, vx: -1, vy: 0 });
  });
});
