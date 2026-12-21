import { describe, expect, it } from 'vitest';
import {
  BUNDLE_FILENAME,
  BUNDLE_ZIP_FILENAME,
  MANIFEST_FILENAME,
  README_FILENAME,
  buildBundleManifest,
  buildBundleReadme,
  createBundleFiles,
  createBundleZip,
} from './bundleExport';

const FIXED_DATE = new Date('2026-12-22T10:20:30.000Z');
const ISO = '2026-12-22T10:20:30.000Z';

describe('buildBundleManifest', () => {
  it('builds manifest metadata from version, script count and date', () => {
    expect(
      buildBundleManifest({
        scriptCount: 4,
        version: '2.3.4',
        date: FIXED_DATE,
      }),
    ).toEqual({
      version: '2.3.4',
      createdAt: ISO,
      scripts: 4,
      bundle: BUNDLE_FILENAME,
    });
    expect(BUNDLE_FILENAME).toBe('merged-bundle.js');
  });

  it('handles defaults, date strings and invalid dates', () => {
    const defaults = buildBundleManifest();
    expect(defaults.version).toBe('1.0.0');
    expect(defaults.scripts).toBe(0);
    expect(Number.isNaN(Date.parse(defaults.createdAt))).toBe(false);

    expect(
      buildBundleManifest({ date: '2026-01-02T03:04:05.000Z' }).createdAt,
    ).toBe('2026-01-02T03:04:05.000Z');
    expect(
      Number.isNaN(Date.parse(buildBundleManifest({ date: 'bad' }).createdAt)),
    ).toBe(false);
    expect(
      Number.isNaN(Date.parse(buildBundleManifest({ date: null }).createdAt)),
    ).toBe(false);
  });
});

describe('buildBundleReadme', () => {
  it('lists the script count, timestamp and archive contents', () => {
    const readme = buildBundleReadme({ scriptCount: 4, date: FIXED_DATE });
    expect(readme).toContain('Scripts:   4');
    expect(readme).toContain(`Created:   ${ISO}`);
    expect(readme).toContain(`  ${BUNDLE_FILENAME}  merged JavaScript bundle`);
    expect(readme).toContain(`  ${MANIFEST_FILENAME}     bundle metadata`);
    expect(readme).toContain(`  ${README_FILENAME}        this file`);
    expect(readme.endsWith('\n')).toBe(true);
  });

  it('uses defaults when called without options', () => {
    const readme = buildBundleReadme();
    expect(readme).toContain('Scripts:   0');
    expect(readme).toContain('Created:   ');
  });
});

describe('createBundleFiles', () => {
  it('creates the JS bundle, manifest and README with one timestamp', () => {
    const files = createBundleFiles({
      mergedScript: 'const x = 1;\n',
      scriptCount: 2,
      version: '9.9.9',
      date: FIXED_DATE,
    });
    expect(files.map((file) => file.name)).toEqual([
      BUNDLE_FILENAME,
      MANIFEST_FILENAME,
      README_FILENAME,
    ]);
    expect(files[0].data).toBe('const x = 1;\n');
    expect(JSON.parse(files[1].data)).toEqual({
      version: '9.9.9',
      createdAt: ISO,
      scripts: 2,
      bundle: BUNDLE_FILENAME,
    });
    expect(files[2].data).toBe(
      buildBundleReadme({ scriptCount: 2, date: FIXED_DATE }),
    );
  });

  it('applies defaults when called with no options', () => {
    const files = createBundleFiles();
    expect(files[0].data).toBe('');
    expect(JSON.parse(files[1].data)).toMatchObject({
      version: '1.0.0',
      scripts: 0,
      bundle: BUNDLE_FILENAME,
    });
    expect(files[2].data).toContain('Scripts:   0');
  });
});

describe('createBundleZip', () => {
  it('returns a ZIP blob for the bundle export', async () => {
    const blob = createBundleZip({
      mergedScript: 'const x = 1;\n',
      scriptCount: 1,
      version: '1.2.3',
      date: FIXED_DATE,
    });
    expect(BUNDLE_ZIP_FILENAME).toBe('script-merge-bundle.zip');
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/zip');
    expect(blob.size).toBeGreaterThan(100);

    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const eocd = bytes.length - 22;
    expect(view.getUint16(eocd + 10, true)).toBe(3);
  });

  it('uses defaults when called with no options', () => {
    const blob = createBundleZip();
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.size).toBeGreaterThan(100);
  });
});
