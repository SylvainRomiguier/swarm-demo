import { type Vec, add, sub, mul, mag, limit, setMag } from './vector';

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface BoidsWeights {
  separation: number;
  alignment: number;
  cohesion: number;
}

export interface BoidsParams {
  perceptionRadius: number;
  separationRadius: number;
  maxSpeed: number;
  maxForce: number;
  weights: BoidsWeights;
}

export const DEFAULT_PARAMS: BoidsParams = {
  perceptionRadius: 50,
  separationRadius: 25,
  maxSpeed: 4,
  maxForce: 0.05,
  weights: { separation: 1.5, alignment: 1.0, cohesion: 1.0 },
};

function pos(b: Ball): Vec {
  return { x: b.x, y: b.y };
}

function vel(b: Ball): Vec {
  return { x: b.vx, y: b.vy };
}

/** Separation: steer away from neighbors closer than separationRadius,
 * weighted by inverse distance. */
function separation(ball: Ball, neighbors: Ball[], params: BoidsParams): Vec {
  let acc: Vec = { x: 0, y: 0 };
  let count = 0;
  for (const other of neighbors) {
    const d = mag(sub(pos(ball), pos(other)));
    if (d > 0 && d < params.separationRadius) {
      const away = mul(sub(pos(ball), pos(other)), 1 / (d * d));
      acc = add(acc, away);
      count++;
    }
  }
  if (count === 0) return { x: 0, y: 0 };
  const desired = setMag(acc, params.maxSpeed);
  return limit(sub(desired, vel(ball)), params.maxForce);
}

/** Alignment: steer toward the average heading of neighbors. */
function alignment(ball: Ball, neighbors: Ball[], params: BoidsParams): Vec {
  if (neighbors.length === 0) return { x: 0, y: 0 };
  let avg: Vec = { x: 0, y: 0 };
  for (const other of neighbors) avg = add(avg, vel(other));
  avg = mul(avg, 1 / neighbors.length);
  const desired = setMag(avg, params.maxSpeed);
  return limit(sub(desired, vel(ball)), params.maxForce);
}

/** Cohesion: steer toward the centroid of neighbors. */
function cohesion(ball: Ball, neighbors: Ball[], params: BoidsParams): Vec {
  if (neighbors.length === 0) return { x: 0, y: 0 };
  let centroid: Vec = { x: 0, y: 0 };
  for (const other of neighbors) centroid = add(centroid, pos(other));
  centroid = mul(centroid, 1 / neighbors.length);
  const desired = setMag(sub(centroid, pos(ball)), params.maxSpeed);
  return limit(sub(desired, vel(ball)), params.maxForce);
}

/** Neighbors of `ball` within perceptionRadius (excludes `ball` itself). */
export function neighborsOf(ball: Ball, all: Ball[], radius: number): Ball[] {
  return all.filter(
    (other) =>
      other !== ball &&
      mag(sub(pos(ball), pos(other))) <= radius,
  );
}

/** Flocking acceleration for `ball` given its neighbors (FR-6).
 * Pure: does not mutate its inputs. */
export function flock(
  ball: Ball,
  neighbors: Ball[],
  params: BoidsParams = DEFAULT_PARAMS,
): Vec {
  const sep = mul(separation(ball, neighbors, params), params.weights.separation);
  const ali = mul(alignment(ball, neighbors, params), params.weights.alignment);
  const coh = mul(cohesion(ball, neighbors, params), params.weights.cohesion);
  return add(add(sep, ali), coh);
}

/** Advance a ball one frame by acceleration `acc` (FR-7: speed clamped). */
export function step(
  ball: Ball,
  acc: Vec,
  params: BoidsParams = DEFAULT_PARAMS,
): Ball {
  let vx = ball.vx + acc.x;
  let vy = ball.vy + acc.y;
  const speed = Math.hypot(vx, vy);
  if (speed > params.maxSpeed) {
    vx = (vx / speed) * params.maxSpeed;
    vy = (vy / speed) * params.maxSpeed;
  }
  return { x: ball.x + vx, y: ball.y + vy, vx, vy };
}
