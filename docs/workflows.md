# Workflow contract (alpha)

The planner accepts a restricted English grammar: exact commands separated by commas, semicolons, "and" or "then". Arbitrary goals are rejected rather than guessed. The browser also allows manual selection.

```js
import { planGoal, runWorkflow } from "./docs/core.js";
const plan = planGoal("clean whitespace then remove duplicate lines");
const result = runWorkflow(plan, " a\na\nb", { approved: true });
```

Each plan is an ordered array of 1–8 supported tool IDs. Input and every output are limited to 100,000 UTF-16 code units. Results contain version, status, events and output. On failure the output is null and execution stops; the audit never contains source or transformed text. The browser export excludes the result content; CLI --json intentionally includes output. Durations are approximate.

| ID | Command |
|---|---|
| trim | clean whitespace |
| dedupe | remove duplicate lines |
| sort | sort lines |
| stats | summarize text |
| urls | extract links |
| emails | extract email addresses |
| redact | redact email addresses |
| json | format JSON |
| uppercase | uppercase text |
| lowercase | lowercase text |

URL/email matching is syntactic, not validation or verification. The redaction tool only finds email-like strings and does not guarantee privacy. No extracted URL is visited. The text summary is statistical only.
