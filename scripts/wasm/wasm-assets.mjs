// scripts/wasm/wasm-assets.mjs

export const wasmAssets = [
  {
    toolSlug: 'video-player',
    package: 'movi-player',
    sourceFile: 'dist/movi.wasm',
    publicPath: 'wasm/movi-player/movi.wasm',
  },
  {
    toolSlug: 'jpeg-decoder',
    package: '@jsquash/jpeg',
    sourceFile: 'codec/dec/mozjpeg_dec.wasm',
    publicPath: 'wasm/jsquash/jpeg/mozjpeg_dec.wasm',
  },
  {
    toolSlug: 'jpeg-encoder',
    package: '@jsquash/jpeg',
    sourceFile: 'codec/enc/mozjpeg_enc.wasm',
    publicPath: 'wasm/jsquash/jpeg/mozjpeg_enc.wasm',
  },
  {
    toolSlug: 'png-codec',
    package: '@jsquash/png',
    sourceFile: 'codec/pkg/squoosh_png_bg.wasm',
    publicPath: 'wasm/jsquash/png/squoosh_png_bg.wasm',
  },
  {
    toolSlug: 'webp-decoder',
    package: '@jsquash/webp',
    sourceFile: 'codec/dec/webp_dec.wasm',
    publicPath: 'wasm/jsquash/webp/webp_dec.wasm',
  },
  {
    toolSlug: 'webp-encoder',
    package: '@jsquash/webp',
    sourceFile: 'codec/enc/webp_enc.wasm',
    publicPath: 'wasm/jsquash/webp/webp_enc.wasm',
  },
  {
    toolSlug: 'pscat',
    package: 'pscat',
    sourceFile: 'pscat.wasm',
    publicPath: 'wasm/pscat/pscat.wasm',
  },
  {
    toolSlug: 'resvg',
    package: '@resvg/resvg-wasm',
    sourceFile: 'index_bg.wasm',
    publicPath: 'wasm/resvg/index_bg.wasm',
  },
  {
    toolSlug: 'exiftool',
    package: '.pnpm/@6over3+zeroperl-ts@1.0.10/node_modules/@6over3/zeroperl-ts',
    sourceFile: 'dist/esm/zeroperl.wasm',
    publicPath: 'wasm/exiftool/zeroperl.wasm',
  },
];