// Android ARM64 note: shared storage (/storage/emulated/0) is mounted noexec,
// so native .node bindings cannot be dlopened from node_modules there. This
// preload intercepts module resolution and transparently redirects any .node
// file living on shared storage to an executable copy in $PREFIX/tmp.
//
// It is a no-op on platforms where the project is not on shared storage.
// usage: node --require ./scripts/native-preload.cjs <entry> [...args]
const Module = require('node:module');
const { createHash } = require('node:crypto');
const { copyFileSync, existsSync, mkdirSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { basename, join } = require('node:path');

const SHARED_STORAGE = '/storage/';
const targetDir = join(process.env.PREFIX || tmpdir(), 'tmp', 'native-bindings');
const resolveFilename = Module._resolveFilename;

Module._resolveFilename = function (request, parent, isMain, options) {
  const resolved = resolveFilename.call(this, request, parent, isMain, options);
  if (
    typeof resolved === 'string' &&
    resolved.endsWith('.node') &&
    resolved.startsWith(SHARED_STORAGE)
  ) {
    const hash = createHash('sha1').update(resolved).digest('hex').slice(0, 8);
    const target = join(targetDir, `${hash}-${basename(resolved)}`);
    if (!existsSync(target)) {
      mkdirSync(targetDir, { recursive: true });
      copyFileSync(resolved, target);
    }
    return target;
  }
  return resolved;
};
