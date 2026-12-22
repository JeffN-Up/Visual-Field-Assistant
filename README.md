# Gabe's Visual Field Translator

Visual field testing instruction assistant for ophthalmic technicians: Spanish, French and Arabic; standard SITA and ptosis protocols. Preset translations and browser speech work without a Gemini key or a paid Google account.

## Run locally

```sh
npm install
npm run dev
```

## Deploy to Render

Create a Static Site from the `gabes-render` branch. Build command: `npm install && npm run build`. Publish directory: `dist`. No environment variables or service API keys are required.

Custom phrases use the browser's on-device Translator API if available; unsupported browsers/languages are reported clearly. The original preset instructions continue to work. Speech depends on available browser/device voices. Verify all translations and clinical instructions with qualified staff/interpreters before patient use, and do not enter identifying patient information.


### Arabic audio

The 24 preset Arabic recordings are stored in `public/audio/ar` as compressed MP3 files. They were synthesized offline using Piper's Kareem neural voice (Jordanian Arabic), from the public [Piper voices model repository](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/kareem/medium) (repository license MIT; see the individual voice model card for training-data information). The model and speech-generation engine are not deployed. Render serves only static audio, so there are no per-phrase API calls, fees or system-voice requirements.

To regenerate recordings, install Python with `piper-tts` and FFmpeg, download the Arabic Kareem ONNX model plus its matching JSON configuration, and run:

```sh
npm run generate:arabic -- /path/to/ar_JO-kareem-medium.onnx
```

The ordinary `npm run build` uses the pre-generated MP3s without downloading any model. Custom Arabic text and personalized greetings still need an installed Arabic system voice; otherwise the preset greeting omits the technician name, and custom speech shows an explanatory notice.

The neural recordings are synthetic and have not been professionally pronunciation-reviewed. Confirm instructions and pronunciation with a qualified Arabic interpreter before clinical use.
