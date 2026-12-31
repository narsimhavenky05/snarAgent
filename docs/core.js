// Shared, dependency-free engine. No network, filesystem, shell or eval.
export const VERSION = "0.1.0";
export const LIMIT = 100_000;
export const MAX_STEPS = 8;
const TOOL_DEFS = Object.freeze({
  trim: { name: "Clean whitespace", description: "Trim each line; remove empty lines.", run: t => t.split(/\r?\n/).map(l => l.trim()).filter(Boolean).join("\n") },
  dedupe: { name: "Remove duplicate lines", description: "Keep the first occurrence of each exact line.", run: t => [...new Set(t.split(/\r?\n/))].join("\n") },
  sort: { name: "Sort lines", description: "Sort lines alphabetically by code unit.", run: t => t.split(/\r?\n/).sort().join("\n") },
  stats: { name: "Summarize text", description: "Count lines, words and characters (not an AI summary).", run: t => JSON.stringify({ lines: t ? t.split(/\r?\n/).length : 0, words: t.trim() ? t.trim().split(/\s+/).length : 0, characters: [...t].length }, null, 2) },
  urls: { name: "Extract URLs", description: "Find unique HTTP(S) URL-like strings without visiting them.", run: t => [...new Set(t.match(/https?:\/\/[^\s<>"']+/gi) || [])].join("\n") },
  emails: { name: "Extract email addresses", description: "Find unique email-like strings locally.", run: t => [...new Set(t.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [])].join("\n") },
  redact: { name: "Redact email-like strings", description: "Replace email-like strings. Not a complete secret detector.", run: t => t.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED]") },
  json: { name: "Format JSON", description: "Parse and indent valid JSON.", run: t => JSON.stringify(JSON.parse(t), null, 2) },
  uppercase: { name: "Uppercase text", description: "Convert letters to uppercase.", run: t => t.toUpperCase() },
  lowercase: { name: "Lowercase text", description: "Convert letters to lowercase.", run: t => t.toLowerCase() },
});
export function tools() {
  return Object.entries(TOOL_DEFS).map(([id, d]) => ({ id, name: d.name, description: d.description }));
}
export function validateWorkflow(plan) {
  if (!Array.isArray(plan) || !plan.length || plan.length > MAX_STEPS ||
      plan.some(s => typeof s !== "string" || !Object.hasOwn(TOOL_DEFS, s))) {
    throw new Error("Choose 1–8 supported tools; unknown actions are not allowed.");
  }
  return Object.freeze([...plan]);
}
const PATTERNS = [
  [/^(?:clean|trim)(?: whitespace| text| lines)?$/, "trim"],
  [/^(?:remove duplicate lines|deduplicate(?: lines)?|dedupe)$/, "dedupe"],
  [/^sort(?: lines| alphabetically)?$/, "sort"],
  [/^(?:summarize text|count words|text statistics|stats)$/, "stats"],
  [/^extract (?:urls|links)$/, "urls"],
  [/^extract email(?: addresses|s)?$/, "emails"],
  [/^redact email(?: addresses|s)?$/, "redact"],
  [/^(?:format|pretty print) json$/, "json"],
  [/^uppercase(?: text)?$/, "uppercase"],
  [/^lowercase(?: text)?$/, "lowercase"],
];
export function planGoal(goal) {
  if (typeof goal !== "string" || goal.length > 500) throw new Error("Goal must be 1–500 characters.");
  const parts = goal.toLowerCase().trim().replace(/[.!]$/, "").split(/\s*(?:,|\band then\b|\bthen\b|\band\b|;)\s*/);
  return validateWorkflow(parts.map(part => {
    const match = PATTERNS.find(([pattern]) => pattern.test(part));
    if (!match) throw new Error("Unsupported goal. Use the available tools or select a workflow manually.");
    return match[1];
  }));
}
export function runWorkflow(plan, input, { approved = false } = {}) {
  const steps = validateWorkflow(plan);
  if (approved !== true) throw new Error("Review and explicitly approve the workflow first.");
  if (typeof input !== "string" || input.length > LIMIT) throw new Error("Input exceeds 100,000 UTF-16 code units or is not text.");
  let output = input;
  const events = [];
  for (const [index, id] of steps.entries()) {
    const start = Date.now();
    try {
      const next = TOOL_DEFS[id].run(output);
      if (typeof next !== "string" || next.length > LIMIT) throw new Error("Output limit exceeded.");
      events.push({ step: index + 1, tool: id, status: "success", inputSize: output.length, outputSize: next.length, durationMs: Date.now() - start });
      output = next;
    } catch {
      events.push({ step: index + 1, tool: id, status: "failure", durationMs: Date.now() - start });
      // Never return partially processed input on failure.
      return { version: VERSION, status: "failure", events, error: "Step failed. Check input format and size.", output: null };
    }
  }
  return { version: VERSION, status: "success", events, output };
}
