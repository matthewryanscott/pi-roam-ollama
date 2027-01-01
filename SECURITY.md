# Security

## Reporting a concern

GitHub private vulnerability reporting is not enabled for this repository. Do not post sensitive details in public issues, pull requests, or logs. If you need a private channel, open an issue asking the maintainer for one. Wait for confirmation before sharing details.

## Trust boundaries

- Choose a trusted Ollama service on IPv4 loopback. The plugin uses HTTP and a placeholder API key, not authentication. Anyone who controls the selected service can see requests.
- The Pi server reads the catalog. The worker sends chat requests. Check both environments before use, especially with remote workers or containers.
- The plugin does not block cloud tags. Ollama can send content off-device and charge for inference. A zero cost in Pi is not a billing guarantee.
- Review who can use the provider before adding it to a shared workspace. Do not include prompts, model lists, or credentials in public bug reports.

This repository's dependency overrides apply to its npm workspace. They do not patch a separate Pi Roam installation.
