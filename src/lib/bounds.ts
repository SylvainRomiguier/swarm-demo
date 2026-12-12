import type { Ball } from './boids';

/** Bounce (reflect) a ball at the bounds of a width×height canvas (FR-8).
 * Pure: returns the updated ball without mutating the input.
 * Idempotent on the edge: a ball exactly at `radius` offset does not bounce. */
export function bounce(
  ball: Ball,
  width: number,
  height: number,
  radius: number,
): Ball {
  let { x, y, vx, vy } = ball;
  if (x < radius) {
    x = 2 * radius - x;
    vx = -vx;
  } else if (x > width - radius) {
    x = 2 * (width - radius) - x;
    vx = -vx;
  }
  if (y < radius) {
    y = 2 * radius - y;
    vy = -vy;
  } else if (y > height - radius) {
    y = 2 * (height - radius) - y;
    vy = -vy;
  }
  return { x, y, vx, vy };
}
