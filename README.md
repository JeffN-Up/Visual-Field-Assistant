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
