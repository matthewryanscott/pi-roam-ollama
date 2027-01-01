# Contributing

Use Node.js 26.15.1 or newer. From the repository root:

```sh
npm ci --ignore-scripts --no-audit
npm run verify
```

CI runs Biome, TypeScript, Pi Roam plugin checks, and tests on Node 26. The default tests need no Ollama service. For an optional catalog check, run `OLLAMA_LIVE=1 npm test` with a trusted local Ollama service and an installed chat model. This check does not generate text.

Keep `matthewryanscott.ollama` disabled by default. Add a test for behavior changes. Describe the change and your test results in the pull request. Use synthetic data only. See [Security](SECURITY.md) for sensitive reports.

Review the `ws` override when updating Pi Roam. Remove it once the dependency no longer pins the vulnerable 8.23.2 release.

## Reproduce the screenshot

After installing dependencies, use the Pi Roam test browser (Chromium) and ImageMagick 7. From the repository root:

```sh
node --import @earendil-works/pi-roam/v1/testing/register docs/preview.mjs picker-full.png
magick picker-full.png -gravity South -crop 390x275+0+0 +repage -strip docs/model-picker.png
```

The script opens the real plugin in an isolated Pi Roam test session. A temporary loopback server supplies three sample model names. The test selects a model and reopens the picker without sending a prompt. Check the crop after Pi Roam layout changes. Do not commit the full-page image.
