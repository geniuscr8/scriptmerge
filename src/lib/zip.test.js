import { describe, expect, it } from 'vitest';
import { createZip } from './zip';

const readBlob = async (blob) => new Uint8Array(await blob.arrayBuffer());
const view = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

// Known CRC-32 of the ASCII string "123456789" (ISO 3309 / ZIP polynomial).
const CRC_123456789 = 0xcbf43926;

describe('createZip', () => {
  it('writes a valid empty archive', async () => {
    const bytes = await readBlob(createZip([]));
    expect(bytes).toHaveLength(22);
    const dv = view(bytes);
    expect(dv.getUint32(0, true)).toBe(0x06054b50);
    expect(dv.getUint16(8, true)).toBe(0);
    expect(dv.getUint16(10, true)).toBe(0);
  });

  it('writes local headers, data and a central directory', async () => {
    const bytes = await readBlob(
      createZip([{ name: 'a.txt', data: '123456789' }], new Date(2024, 0, 2, 3, 4, 6)),
    );
    const dv = view(bytes);

    // Local file header
    expect(dv.getUint32(0, true)).toBe(0x04034b50);
    expect(dv.getUint16(6, true)).toBe(0x0800); // UTF-8 flag
    expect(dv.getUint16(8, true)).toBe(0); // stored
    expect(dv.getUint32(14, true)).toBe(CRC_123456789);
    expect(dv.getUint32(18, true)).toBe(9);
    expect(dv.getUint32(22, true)).toBe(9);
    expect(dv.getUint16(26, true)).toBe(5);

    // DOS timestamp for 2024-01-02 03:04:06
    expect(dv.getUint16(10, true)).toBe((3 << 11) | (4 << 5) | 3);
    expect(dv.getUint16(12, true)).toBe(((2024 - 1980) << 9) | (1 << 5) | 2);

    // Name and payload
    expect(new TextDecoder().decode(bytes.slice(30, 35))).toBe('a.txt');
    expect(new TextDecoder().decode(bytes.slice(35, 44))).toBe('123456789');

    // End of central directory points at the central header
    const eocd = bytes.length - 22;
    expect(dv.getUint32(eocd, true)).toBe(0x06054b50);
    expect(dv.getUint16(eocd + 8, true)).toBe(1);
    const centralOffset = dv.getUint32(eocd + 16, true);
    expect(centralOffset).toBe(44);
    expect(dv.getUint32(centralOffset, true)).toBe(0x02014b50);
    expect(dv.getUint32(centralOffset + 42, true)).toBe(0); // local header offset
    expect(dv.getUint32(centralOffset + 16, true)).toBe(CRC_123456789);
  });

  it('accepts Uint8Array payloads and multiple entries', async () => {
    const payload = new TextEncoder().encode('binary');
    const bytes = await readBlob(
      createZip([
        { name: 'one.bin', data: payload },
        { name: 'two.txt', data: 'text' },
      ]),
    );
    const dv = view(bytes);
    const eocd = bytes.length - 22;
    expect(dv.getUint16(eocd + 10, true)).toBe(2);
    const centralOffset = dv.getUint32(eocd + 16, true);
    expect(dv.getUint32(centralOffset, true)).toBe(0x02014b50);
    // Second central entry starts after the first one (46 + name + ...).
    const firstCentralLength = 46 + 'one.bin'.length;
    const second = centralOffset + firstCentralLength;
    expect(dv.getUint32(second, true)).toBe(0x02014b50);
    expect(dv.getUint32(second + 42, true)).toBe(30 + 'one.bin'.length + 6);
  });

  it('encodes non-ASCII names as UTF-8', async () => {
    const bytes = await readBlob(createZip([{ name: 'café.txt', data: '' }]));
    const dv = view(bytes);
    expect(dv.getUint16(26, true)).toBe(9);
    expect(new TextDecoder().decode(bytes.slice(30, 39))).toBe('café.txt');
  });
});
