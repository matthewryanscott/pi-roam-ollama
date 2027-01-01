# Ollama for Pi Roam

[![Verify](https://github.com/matthewryanscott/pi-roam-ollama/actions/workflows/ci.yml/badge.svg)](https://github.com/matthewryanscott/pi-roam-ollama/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE.md)

Choose an Ollama chat model in the Pi Roam composer. The plugin lists installed models. It does not download them.

![Pi Roam’s model picker with three Ollama models and llama3.2:3b selected](docs/model-picker.png)

*Pi Roam’s mobile composer with a [sample Ollama catalog](CONTRIBUTING.md#reproduce-the-screenshot). No inference was run.*

## Where do prompts go?

![Local models run on the Pi worker machine. For a cloud model, Ollama forwards the prompt off that machine.](docs/flow.svg)

**Local server does not mean local inference.** Attachments can leave the machine along with the prompt. Cloud usage can incur charges. Pi shows zero cost because this plugin has no price data. For local inference, verify the model runs locally before sending a prompt.

## Install from a checkout

Use Node.js 26.15.1 or newer and a running Pi Roam (`^1.12.0`, checked with 1.12.0). Install Ollama separately. The Pi server and worker must both reach the same Ollama service at `127.0.0.1` over HTTP. The default port is `11434`.

From the repository root, install dependencies and check the plugin:

```sh
npm ci --ignore-scripts --no-audit
npm run verify
```

With the `pi-roam` CLI on your path, review the install prompt and enable the plugin:

```sh
pi-roam plugin install "$PWD"
pi-roam plugin on matthewryanscott.ollama
```

Keep the checkout in place. The plugin starts disabled.

## Try it

1. As an admin, create **Ollama** in Global or a workspace. Enter the local Ollama port.
2. In the composer, select a verified local chat model.
3. Send `Reply only with OK.`

## Troubleshooting

- **No models:** Check `ollama list` for a chat model. Embedding-only models do not appear. Use **Settings → Refresh models** after changes.
- **Connection refused:** Check the port on both the server and worker. In separate containers, loopback addresses refer to different containers. Do not expose Ollama publicly.
- **Stale list:** A failed refresh keeps the previous list and retries after one minute. See [discovery and context limits](plugins/ollama/README.md).

## Uninstall

From the same checkout, run:

```sh
pi-roam plugin off matthewryanscott.ollama
pi-roam plugin remove "$PWD"
```

Pi retains plugin data. Removing the plugin does not remove Ollama or its models.

[Contributing and CI](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE.md)
