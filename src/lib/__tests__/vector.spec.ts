import { describe, it, expect } from 'vitest';
import { add, sub, mul, mag, limit, setMag } from '../vector';

describe('vector ops', () => {
  it('add', () => {
    expect(add({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 });
  });

  it('sub', () => {
    expect(sub({ x: 3, y: 4 }, { x: 1, y: 2 })).toEqual({ x: 2, y: 2 });
  });

  it('mul', () => {
    expect(mul({ x: 2, y: -3 }, 4)).toEqual({ x: 8, y: -12 });
  });

  it('mag', () => {
    expect(mag({ x: 3, y: 4 })).toBe(5);
    expect(mag({ x: 0, y: 0 })).toBe(0);
  });

  it('setMag keeps direction and sets length', () => {
    expect(setMag({ x: 3, y: 4 }, 10)).toEqual({ x: 6, y: 8 });
  });

  it('setMag on zero vector stays zero', () => {
    expect(setMag({ x: 0, y: 0 }, 10)).toEqual({ x: 0, y: 0 });
  });

  it('limit clamps magnitude but keeps direction', () => {
    expect(limit({ x: 3, y: 4 }, 5)).toEqual({ x: 3, y: 4 });
    const limited = limit({ x: 3, y: 4 }, 1);
    expect(limited.x).toBeCloseTo(0.6);
    expect(limited.y).toBeCloseTo(0.8);
  });
});
