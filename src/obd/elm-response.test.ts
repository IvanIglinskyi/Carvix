import { parseElmResponse } from './elm-response';

describe('parseElmResponse', () => {
  it('parses a standard single-line reply and strips echo and prompt', () => {
    // Echo on: the adapter repeats the command, then the payload, then the prompt.
    expect(parseElmResponse('010C\r41 0C 1A F8\r\r>', '010C')).toEqual({
      kind: 'data',
      lines: ['410C1AF8'],
    });
  });

  it('parses a reply with echo off', () => {
    expect(parseElmResponse('41 0C 1A F8\r\r>', '010C')).toEqual({
      kind: 'data',
      lines: ['410C1AF8'],
    });
  });

  it('handles LF-only and CRLF line endings', () => {
    expect(parseElmResponse('41 0C 1A F8\r\n\r\n>', '010C')).toEqual({
      kind: 'data',
      lines: ['410C1AF8'],
    });
  });

  it('keeps multiple CAN frames as separate lines', () => {
    const raw = '7E8 06 41 0C 1A F8 00 00\r7E9 03 7F 01 12\r\r>';
    expect(parseElmResponse(raw, '010C')).toEqual({
      kind: 'data',
      lines: ['7E806410C1AF80000', '7E9037F0112'],
    });
  });

  it('drops SEARCHING... noise before the payload', () => {
    expect(parseElmResponse('SEARCHING...\r41 0C 1A F8\r\r>', '010C')).toEqual({
      kind: 'data',
      lines: ['410C1AF8'],
    });
  });

  it('reports NO DATA as no-data, not as zero', () => {
    expect(parseElmResponse('NO DATA\r\r>', '010C')).toEqual({ kind: 'no-data' });
  });

  it('reports a bare ? as an unknown command', () => {
    expect(parseElmResponse('?\r\r>', 'XYZ')).toEqual({ kind: 'unknown-command' });
  });

  it.each([
    ['UNABLE TO CONNECT', 'UNABLE TO CONNECT'],
    ['BUS INIT: ...ERROR', 'BUS INIT: ...ERROR'],
    ['CAN ERROR', 'CAN ERROR'],
    ['BUS ERROR', 'BUS ERROR'],
  ])('reports bus error "%s"', (line, message) => {
    expect(parseElmResponse(`SEARCHING...\r${line}\r\r>`, '0100')).toEqual({
      kind: 'bus-error',
      message,
    });
  });

  it('reports ERROR from the adapter itself', () => {
    expect(parseElmResponse('ERROR\r>', 'ATZ')).toEqual({
      kind: 'adapter-error',
      message: 'ERROR',
    });
  });

  it('reports STOPPED as interrupted', () => {
    expect(parseElmResponse('STOPPED\r>', '010C')).toEqual({ kind: 'interrupted' });
  });

  it('does not treat a payload that only starts with ERROR text as an error', () => {
    // Guard: only lines beginning with ERROR are errors, never payloads.
    expect(parseElmResponse('41 0C 1A F8\r>', '010C').kind).toBe('data');
  });

  it('returns empty data for a bare prompt', () => {
    expect(parseElmResponse('>', '010C')).toEqual({ kind: 'data', lines: [] });
  });
});
