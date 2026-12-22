
import {
  copyFileSync,
  existsSync,
  mkdirSync,
} from 'node:fs';

import {
  dirname,
  join,
  resolve,
} from 'node:path';

import { fileURLToPath } from 'node:url';

import { wasmAssets } from './wasm-assets.mjs';

const rootDir = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../..'
);

for (const asset of wasmAssets) {
  const source = join(
    rootDir,
    'node_modules',
    asset.package,
    asset.sourceFile
  );

  const destination = join(
    rootDir,
    'public',
    asset.publicPath
  );

  if (!existsSync(source)) {
    throw new Error(
      `WASM asset not found: ${asset.package}/${asset.sourceFile}`
    );
  }

  mkdirSync(dirname(destination), {
    recursive: true,
  });

  copyFileSync(source, destination);
}
