export interface Vec {
  x: number;
  y: number;
}

export function add(a: Vec, b: Vec): Vec {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec, b: Vec): Vec {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function mul(a: Vec, scalar: number): Vec {
  return { x: a.x * scalar, y: a.y * scalar };
}

export function mag(a: Vec): number {
  return Math.hypot(a.x, a.y);
}

/** Returns a new vector with the same direction and magnitude `length`.
 * A zero vector stays zero. */
export function setMag(a: Vec, length: number): Vec {
  const m = mag(a);
  if (m === 0) return { x: 0, y: 0 };
  const scale = length / m;
  return { x: a.x * scale, y: a.y * scale };
}

/** Returns a new vector whose magnitude is at most `max`. */
export function limit(a: Vec, max: number): Vec {
  const m = mag(a);
  if (m <= max) return { x: a.x, y: a.y };
  const scale = max / m;
  return { x: a.x * scale, y: a.y * scale };
}
