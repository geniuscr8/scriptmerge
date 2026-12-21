import { describe, expect, it } from 'vitest';
import { validateSyntax } from './validate';

describe('validateSyntax', () => {
  it('accepts valid JavaScript', () => {
    const result = validateSyntax('const x = 1;\nconsole.log(x);');
    expect(result.ok).toBe(true);
  });

  it('accepts modern syntax', () => {
    expect(validateSyntax('class A { #x = 1; get x() { return this.#x; } }').ok).toBe(
      true,
    );
    expect(validateSyntax('const y = obj?.a ?? 2;').ok).toBe(true);
  });

  it('allows top-level return and await like a function body', () => {
    expect(validateSyntax('return 1;').ok).toBe(true);
    expect(validateSyntax('await Promise.resolve(1);').ok).toBe(true);
  });

  it('reports syntax errors', () => {
    const result = validateSyntax('const = ;');
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/Unexpected token/);
  });

  it('hints that import/export needs an ES module', () => {
    const result = validateSyntax("import x from 'y';");
    expect(result.ok).toBe(false);
    expect(result.message).toContain('import/export syntax only runs inside ES modules');
  });

  it('asks for input when the code is empty', () => {
    const result = validateSyntax('   \n');
    expect(result.ok).toBe(false);
    expect(result.message).toBe('There is nothing to validate yet.');
    expect(validateSyntax(undefined).ok).toBe(false);
  });

  it('never executes the code', () => {
    const result = validateSyntax('while (true) {}');
    expect(result.ok).toBe(true);
  });

  it('validates ES module syntax when module mode is enabled', () => {
    expect(
      validateSyntax("import x from 'y';\nexport default x;", { module: true })
        .ok,
    ).toBe(true);
    expect(validateSyntax('await Promise.resolve(1);', { module: true }).ok).toBe(
      true,
    );
    const wrapped = validateSyntax('const x = 1;\nexport {};', { module: true });
    expect(wrapped.ok).toBe(true);
    expect(wrapped.message).toContain('ES module');
  });

  it('rejects top-level return in module mode', () => {
    const result = validateSyntax('return 1;', { module: true });
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/outside of function/);
  });
});
