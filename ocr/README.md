# ocr/mcocr.mjs

Free, local text reader used by the hall app on the owner PC to read meter numbers and transfer amounts from the WhatsApp group photos (nothing is sent anywhere; it runs inside the program).

Bundle (esbuild, ESM) of:
- @gutenye/ocr-browser 1.4.9 (MIT) — PaddleOCR PP-OCRv4 pipeline
- onnxruntime-web 1.31.1 (MIT) — its .wasm files are loaded from cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/
- @techstark/opencv-js (Apache-2.0)
Models come from cdn.jsdelivr.net/npm/@gutenye/ocr-models@1.4.2/assets/ (PaddleOCR, Apache-2.0).

Rebuild: `npm i @gutenye/ocr-browser@1.4.9 esbuild` then
`npx esbuild entry.js --bundle --format=esm --minify --outfile=mcocr.mjs --external:fs --external:path --external:crypto`
with entry.js = `import Ocr from '@gutenye/ocr-browser'; import * as ort from 'onnxruntime-web'; export { Ocr, ort };`
