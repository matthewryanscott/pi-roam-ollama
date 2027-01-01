# Contributing

Use Node.js 26.15.1 or newer. From the repository root:

```sh
npm ci --ignore-scripts --no-audit
npm run verify
```

CI runs Biome, TypeScript, Pi Roam plugin checks, and tests on Node 26. The default tests need no Ollama service. For an optional catalog check, run `OLLAMA_LIVE=1 npm test` with a trusted local Ollama service and an installed chat model. This check does not generate text.

Keep `matthewryanscott.ollama` disabled by default. Add a test for behavior changes. Describe the change and your test results in the pull request. Use synthetic data only. See [Security](SECURITY.md) for sensitive reports.

Review the `ws` override when updating Pi Roam. Remove it once the dependency no longer pins the vulnerable 8.23.2 release.
