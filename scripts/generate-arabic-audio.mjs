// Optional offline voice regeneration; the resulting MP3 files are checked into Git.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
const modelPath = process.argv[2];
if (!modelPath) throw new Error('Usage: npm run generate:arabic -- /path/to/ar_JO-kareem-medium.onnx');
const compiled = await build({
  entryPoints: ['src/constants.ts'], bundle: true, platform: 'node', format: 'esm', write: false
});
const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64');
const { ARABIC_AUDIO_PRESETS } = await import(moduleUrl);
const result = spawnSync(
  process.env.PIPER_PYTHON || 'python3',
  ['scripts/generate-arabic-audio.py', resolve(modelPath), resolve('public/audio/ar')],
  { input: JSON.stringify(ARABIC_AUDIO_PRESETS), encoding: 'utf-8', stdio: ['pipe', 'inherit', 'inherit'] }
);
if (result.error) throw result.error;
if (result.status !== 0) throw new Error('Neural audio generation failed: ' + result.status);
