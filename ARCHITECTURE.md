# Architecture

```mermaid
flowchart LR
  A[Goal or manual tools] --> B[Rule planner]
  B --> C[Validated workflow]
  C --> D[Explicit approval]
  D --> E[Allowlisted pure tools]
  E --> F[Output and metadata-only audit]
```

- docs/core.js: common versioned engine and tool catalog. No shell, filesystem, network or dynamic code.
- docs/app.js: browser interaction, plan editor, file input, output and event display. DOM text is rendered as text, not HTML.
- cli.js: explicit local input, CLI plan and approval.
- serve.js: loopback-only static development server with a route allowlist and CSP.
- tests/: Node built-in runner. New tools require deterministic unit tests, including error and upper-bound cases.

Trust boundary: natural-language text, files and future model responses are data, not authority. Plans must validate against an allowlist. The user's approval is separate from planning. Current tools only transform bounded strings. The engine is not an OS sandbox; a malicious code contribution would have access to the executing host. Future privileged tools must be isolated and have independently enforced scopes and approvals.
