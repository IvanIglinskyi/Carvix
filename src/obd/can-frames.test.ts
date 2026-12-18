import { parseCanLine, reassembleIsoTp, selectFirstResponder } from './can-frames';

describe('parseCanLine', () => {
  it('reads the CAN id and payload when headers are on', () => {
    expect(parseCanLine('7E806410C1AF80000', true)).toEqual({
      canId: '7E8',
      bytes: [0x06, 0x41, 0x0c, 0x1a, 0xf8, 0x00, 0x00],
    });
  });

  it('reads the whole line as payload when headers are off', () => {
    expect(parseCanLine('06410C1AF80000', false)).toEqual({
      canId: null,
      bytes: [0x06, 0x41, 0x0c, 0x1a, 0xf8, 0x00, 0x00],
    });
  });

  it('strips multi-frame index prefixes', () => {
    expect(parseCanLine('1:2101C000AAAAAAAA', false)?.bytes[0]).toBe(0x21);
  });

  it('rejects non-hex text and odd-length payloads', () => {
    expect(parseCanLine('NO DATA', false)).toBeNull();
    expect(parseCanLine('0ZZZ', false)).toBeNull();
    expect(parseCanLine('7E8', true)).toBeNull();
  });
});

describe('selectFirstResponder', () => {
  it('keeps frames from the first ECU only', () => {
    const lines = ['7E8037F0112', '7E9037F0112', '7E821AAAAAAAAAAAAAA'];
    const result = selectFirstResponder(lines, true);

    expect(result?.canId).toBe('7E8');
    expect(result?.frames).toHaveLength(2);
  });

  it('returns null when nothing parses', () => {
    expect(selectFirstResponder(['NO DATA'], false)).toBeNull();
  });
});

describe('ISO-TP reassembly', () => {
  it('returns the payload of a single frame', () => {
    expect(reassembleIsoTp([[0x03, 0x43, 0x01, 0x33, 0xaa, 0xaa, 0xaa, 0xaa]])).toEqual({
      kind: 'complete',
      payload: [0x43, 0x01, 0x33],
    });
  });

  it('joins a first frame and consecutive frames', () => {
    const frames = [
      // First frame: length 9, six data bytes.
      [0x10, 0x09, 0x43, 0x01, 0x33, 0x42, 0x10, 0x81],
      // Consecutive frame, sequence 1: the remaining three bytes.
      [0x21, 0x01, 0xc0, 0x00, 0xaa, 0xaa, 0xaa, 0xaa],
    ];
    expect(reassembleIsoTp(frames)).toEqual({
      kind: 'complete',
      payload: [0x43, 0x01, 0x33, 0x42, 0x10, 0x81, 0x01, 0xc0, 0x00],
    });
  });

  it('detects an out-of-order consecutive frame', () => {
    const frames = [
      [0x10, 0x09, 0x43, 0x01, 0x33, 0x42, 0x10, 0x81],
      [0x22, 0x01, 0xc0, 0x00, 0xaa, 0xaa, 0xaa, 0xaa],
    ];
    expect(reassembleIsoTp(frames)).toEqual({ kind: 'error', reason: 'sequence' });
  });

  it('reports a message cut short when consecutive frames are missing', () => {
    expect(reassembleIsoTp([[0x10, 0x09, 0x43, 0x01, 0x33, 0x42, 0x10, 0x81]])).toEqual({
      kind: 'error',
      reason: 'truncated',
    });
  });

  it('rejects an unknown PCI type', () => {
    expect(reassembleIsoTp([[0x40, 0x00]])).toEqual({ kind: 'error', reason: 'bad-pci' });
  });

  it('rejects an empty message', () => {
    expect(reassembleIsoTp([])).toEqual({ kind: 'error', reason: 'no-frames' });
  });
});
