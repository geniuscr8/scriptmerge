import { parse } from 'acorn';

/**
 * Syntax-check JavaScript without executing it.
 *
 * Uses acorn instead of `new Function`, so no code is ever compiled or run
 * and the app keeps working under a strict Content-Security-Policy.
 *
 * @param {string} code
 * @param {{ module?: boolean }} [options]
 * @returns {{ ok: boolean, message: string }}
 */
export function validateSyntax(code, { module = false } = {}) {
  if (typeof code !== 'string' || !code.trim()) {
    return { ok: false, message: 'There is nothing to validate yet.' };
  }

  try {
    if (module) {
      parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'module',
        allowAwaitOutsideFunction: true,
        allowHashBang: true,
      });
    } else {
      parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'script',
        allowReturnOutsideFunction: true,
        allowAwaitOutsideFunction: true,
        allowHashBang: true,
      });
    }
    return {
      ok: true,
      message: module
        ? 'No syntax errors were detected in the merged ES module.'
        : 'No syntax errors were detected in the merged code.',
    };
  } catch (error) {
    const hint =
      !module && /import|export/.test(error.message)
        ? ' Note: import/export syntax only runs inside ES modules; choose the ESM output wrapper to validate module code.'
        : '';
    return { ok: false, message: `${error.message}${hint}` };
  }
}
