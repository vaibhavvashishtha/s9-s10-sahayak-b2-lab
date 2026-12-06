import { describe, expect, it } from 'vitest';
import { ratio } from '../../scripts/contrast.js';

describe('contrast ratio', () => {
  it('matches the WCAG reference values', () => {
    expect(ratio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(ratio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(ratio('#ffffff', '#767676')).toBeCloseTo(4.54, 2);
  });
});
