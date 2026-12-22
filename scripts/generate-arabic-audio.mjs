import { build } from 'esbuild';
import ESpeak from 'espeak-ng';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const compiled = await build({
  entryPoints: ['src/constants.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false
});
const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64');
const { ARABIC_AUDIO_PRESETS } = await import(moduleUrl);
const audioDirectory = resolve('public/audio/ar');
await mkdir(audioDirectory, { recursive: true });

for (const { id, text } of ARABIC_AUDIO_PRESETS) {
  if (!/^[a-z_]+$/.test(id) || !text.trim()) throw new Error('Invalid Arabic preset: ' + id);
  const engine = await ESpeak({
    arguments: ['-v', 'ar', '-s', '135', '-w', 'output.wav', text],
    print: () => {},
    printErr: message => console.error(message)
  });
  const audio = engine.FS.readFile('output.wav');
  if (audio.length < 44 || String.fromCharCode(...audio.subarray(0, 4)) !== 'RIFF') {
    throw new Error('Arabic audio generation failed for ' + id);
  }
  await writeFile(resolve(audioDirectory, id + '.wav'), audio);
}
console.log('Generated ' + ARABIC_AUDIO_PRESETS.length + ' Arabic preset audio files.');
