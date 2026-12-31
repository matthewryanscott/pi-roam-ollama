# Ollama for Pi Roam

Use chat models from a local Ollama server in Pi Roam. The plugin ID is `matthewryanscott.ollama`. It starts disabled.

## Install from this checkout

Use Node.js 26.15.1 or later. From the repository root, run:

```sh
npm ci --ignore-scripts
pi-roam plugin install "$PWD" --yes
pi-roam plugin on matthewryanscott.ollama
```

See [Ollama setup](plugins/ollama/README.md) for model discovery, network requirements, and cloud costs.

## Verify

After `npm ci --ignore-scripts`, run `npm run verify` at the repository root. The default tests do not require Ollama. For a live check, start Ollama with a chat model installed and run `OLLAMA_LIVE=1 npm test`.
