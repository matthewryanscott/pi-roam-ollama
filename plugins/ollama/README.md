# Ollama

As an admin, make **Ollama** in Global or a workspace. Keep port `11434` unless your local Ollama uses another port. Select a model in the composer. Cloud tags send requests outside your machine and can incur charges. The plugin has no price data and reports zero cost.

The provider checks Ollama when active and every five minutes after that. Use **Settings → Refresh models** to check now. If a check fails, the plugin keeps the last list in memory and retries after a minute.

Discovery uses `/api/tags`, `/api/show` and, when available, `/api/ps`. Only completion models appear. A running model's context takes priority over the configured or advertised limit. An unloaded model can report more context than Ollama will allocate. Inference uses `/v1/chat/completions` on IPv4 loopback. The Pi server and worker must reach the same Ollama instance.

## Test

Use Node 26.15.1 or newer. Run `npm ci --ignore-scripts` at the repository root. In this folder run `npm run check` and `npm test`. Run `OLLAMA_LIVE=1 npm test` with Ollama running and at least one chat model installed. For a local generation test with `qwen4:latest`, run `node --import @earendil-works/pi-roam/v1/testing/register smoke.mjs`.
