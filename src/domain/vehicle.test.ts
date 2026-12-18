import { type VehicleRawInput, validateVehicleInput } from './vehicle';

const CURRENT_YEAR = 2026;
const valid: VehicleRawInput = {
  make: ' Toyota ',
  model: 'Camry',
  year: '2019',
  nickname: '',
  vin: '',
};

describe('validateVehicleInput', () => {
  it('accepts a minimal vehicle and normalizes whitespace', () => {
    const result = validateVehicleInput(valid, CURRENT_YEAR);

    expect(result).toEqual({
      ok: true,
      value: { make: 'Toyota', model: 'Camry', year: 2019, nickname: null, vin: null },
    });
  });

  it('requires make and model', () => {
    const result = validateVehicleInput({ ...valid, make: '  ', model: '' }, CURRENT_YEAR);

    expect(result).toEqual({
      ok: false,
      errors: { make: 'required', model: 'required' },
    });
  });

  it('rejects years outside the supported range', () => {
    for (const year of ['1949', '2028', '20x9', '', '19']) {
      const result = validateVehicleInput({ ...valid, year }, CURRENT_YEAR);
      expect({ year, result }).toEqual({
        year,
        result: { ok: false, errors: { year: 'yearInvalid' } },
      });
    }
  });

  it('allows next model year', () => {
    expect(validateVehicleInput({ ...valid, year: '2027' }, CURRENT_YEAR).ok).toBe(true);
  });

  it('rejects text longer than 40 characters', () => {
    const long = 'a'.repeat(41);
    const result = validateVehicleInput({ ...valid, make: long, nickname: long }, CURRENT_YEAR);

    expect(result).toEqual({
      ok: false,
      errors: { make: 'tooLong', nickname: 'tooLong' },
    });
  });

  it('normalizes a VIN to upper case without spaces', () => {
    const result = validateVehicleInput({ ...valid, vin: ' 1hg cm826 3ca 004352 ' }, CURRENT_YEAR);

    expect(result.ok && result.value.vin).toBe('1HGCM8263CA004352');
  });

  it.each([
    ['too short', '1HGCM826'],
    ['contains I', '1HGCM826ICA004352'],
    ['contains O', '1HGCM826OCA004352'],
    ['contains Q', '1HGCM826QCA004352'],
  ])('rejects an invalid VIN (%s)', (_label, vin) => {
    expect(validateVehicleInput({ ...valid, vin }, CURRENT_YEAR)).toEqual({
      ok: false,
      errors: { vin: 'vinInvalid' },
    });
  });
});
