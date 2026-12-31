# snarAgent

**A local-first automation workspace you can trust and extend.**

[![CI](https://github.com/narsimhavenky05/snarAgent/actions/workflows/ci.yml/badge.svg)](https://github.com/narsimhavenky05/snarAgent/actions/workflows/ci.yml)
[![Apache 2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

snarAgent is an open-source, local-first automation agent foundation. Its first alpha turns supported text instructions into a reviewable sequence of tools, then executes that sequence only with explicit approval. The same dependency-free engine runs in the browser and Node CLI.

**Status: v0.1.0 alpha (source only).** This is a deterministic rule-based planner, not a general-purpose LLM, browser controller, or autonomous desktop agent yet.

## Quick start

Requires Node.js 20 or later. No paid APIs, external dependencies or secret keys.

```sh
git clone https://github.com/narsimhavenky05/snarAgent.git
cd snarAgent
npm test
npm start
```

Open http://127.0.0.1:4173 in your browser. Try a workflow, select tools, load a local text file, preview your plan, approve and run, then save your result and audit.

### CLI

```sh
node cli.js --tools
node cli.js --goal "clean whitespace then remove duplicate lines" --input examples/notes.txt
node cli.js --goal "clean whitespace then remove duplicate lines" --input examples/notes.txt --approve
node cli.js --goal "summarize text" --input examples/notes.txt --approve --json
```

Without approval the CLI prints only a plan and does not read the file. No arbitrary commands are executed. Exit status: 0 for success or plan preview, 1 for run failure, 2 for invalid arguments or input access.

## Working features

| Feature | Status |
|---|---|
| Deterministic multi-step goal planner | Implemented |
| Interactive browser workflow studio | Implemented |
| Explicit approval and allowlisted tool registry | Implemented |
| 10 text transformation and analysis tools | Implemented |
| Local file input and result download | Implemented |
| Audit event export (metadata only) | Implemented |
| CLI and shared JavaScript SDK | Implemented |
| Cross-platform CI configuration | Implemented; verify Actions |
| LLM integration, MCP, browsers, email, scheduling | Roadmap |

Supported tools: clean whitespace, remove duplicate lines, sort lines, summarize text (counts), extract URLs, extract emails, redact emails, format JSON, uppercase, lowercase. Compose up to eight steps with "then". See [workflow contract](docs/workflows.md).

## Why this project?

- Every action is inspectable before execution.
- No model or account required for deterministic tasks.
- No network calls, telemetry or automatic file modification in the alpha engine.
- A shared core makes it easy to build community tools and future provider adapters.
- Future LLMs should propose plans, not bypass permissions.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Workflow reference](docs/workflows.md)
- [Contributing](CONTRIBUTING.md)
- [Roadmap](ROADMAP.md)
- [Security and privacy](SECURITY.md)
- [Governance](GOVERNANCE.md)
- [Changelog](CHANGELOG.md)

## Contribute

Start with [good first issues](https://github.com/narsimhavenky05/snarAgent/labels/good%20first%20issue) or suggest a focused tool. Contributions to documentation, tests, accessibility, localization, workflow recipes and integrations are welcome.

License: [Apache 2.0](LICENSE). Review input and output before sharing; email-pattern redaction is not comprehensive secret detection.
