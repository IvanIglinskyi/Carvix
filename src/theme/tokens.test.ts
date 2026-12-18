import { colors, motion, radii, spacing, typography } from './tokens';

const HEX_OR_RGBA = /^(#[0-9A-Fa-f]{6}|rgba\(\s*\d+,\s*\d+,\s*\d+,\s*(0|1|0?\.\d+)\s*\))$/;

describe('design tokens', () => {
  it('defines only valid color values', () => {
    for (const [name, value] of Object.entries(colors)) {
      expect({ name, valid: HEX_OR_RGBA.test(value) }).toEqual({ name, valid: true });
    }
  });

  it('keeps unknown and stale states visually distinct from ok', () => {
    expect(colors.statusUnknown).not.toBe(colors.statusOk);
    expect(colors.statusStale).not.toBe(colors.statusOk);
  });

  it('uses an increasing spacing scale', () => {
    const values = Object.values(spacing);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it('has a line height for every font size', () => {
    expect(Object.keys(typography.lineHeight).sort()).toEqual(Object.keys(typography.size).sort());
    for (const key of Object.keys(typography.size) as (keyof typeof typography.size)[]) {
      expect(typography.lineHeight[key]).toBeGreaterThanOrEqual(typography.size[key]);
    }
  });

  it('exposes radii and motion durations as positive numbers', () => {
    for (const value of [...Object.values(radii), ...Object.values(motion)]) {
      expect(value).toBeGreaterThan(0);
    }
  });
});
