import type { BarcodeDetector } from 'barcode-detector/ponyfill';

let detector: Promise<BarcodeDetector> | undefined;

/**
 * QR code reader, loaded on the first scan only: the decoder and its 1 MB of
 * WebAssembly stay out of the other screens. The .wasm file is served by the
 * app rather than by the library's default CDN.
 */
export function createQrDetector(): Promise<BarcodeDetector> {
  detector ??= Promise.all([
    import('barcode-detector/ponyfill'),
    import('zxing-wasm/reader/zxing_reader.wasm?url'),
  ]).then(async ([{ BarcodeDetector, prepareZXingModule }, { default: wasmUrl }]) => {
    await prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) =>
          path.endsWith('.wasm') ? wasmUrl : prefix + path,
      },
      fireImmediately: true,
    });
    return new BarcodeDetector({ formats: ['qr_code'] });
  });

  detector.catch(() => {
    detector = undefined;
  });
  return detector;
}
