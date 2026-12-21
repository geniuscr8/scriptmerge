import { describe, expect, it } from 'vitest';
import { createSampleWorkspace, SAMPLE_FILE_NAME } from './sample';
import { buildBundle } from './merge';
import { DEFAULT_PREFERENCES } from './preferences';
import { validateSyntax } from './validate';

describe('createSampleWorkspace', () => {
  it('returns one sample HTML file with inline and external scripts', () => {
    const workspace = createSampleWorkspace();
    expect(workspace.files).toHaveLength(1);
    expect(workspace.files[0]).toMatchObject({
      id: 'sample-page',
      name: SAMPLE_FILE_NAME,
    });
    expect(workspace.files[0].size).toBeGreaterThan(0);

    expect(workspace.scripts).toHaveLength(3);
    expect(workspace.scripts.filter((script) => script.isExternal)).toHaveLength(
      1,
    );
    expect(
      workspace.scripts.filter((script) => !script.isExternal),
    ).toHaveLength(2);
    expect(new Set(workspace.scripts.map((script) => script.id)).size).toBe(3);
    workspace.scripts.forEach((script) => {
      expect(script.fileId).toBe(workspace.files[0].id);
      expect(script.fileName).toBe(SAMPLE_FILE_NAME);
    });
  });

  it('returns independent copies on each call', () => {
    const first = createSampleWorkspace();
    const second = createSampleWorkspace();
    expect(first.files).not.toBe(second.files);
    expect(first.scripts).not.toBe(second.scripts);
    expect(first.files).toEqual(second.files);
    expect(first.scripts).toEqual(second.scripts);
  });

  it('produces sample scripts that merge and validate in every wrapper', () => {
    const { scripts } = createSampleWorkspace();
    for (const wrapper of ['classic', 'iife', 'esm']) {
      const bundle = buildBundle({
        scripts,
        settings: {
          ...DEFAULT_PREFERENCES.merge,
          addHeader: false,
          preserveComments: false,
          outputWrapper: wrapper,
        },
      });
      const result = validateSyntax(bundle, { module: wrapper === 'esm' });
      expect(result.ok, result.message).toBe(true);
    }
  });
});
