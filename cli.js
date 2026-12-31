#!/usr/bin/env node
import { open } from "node:fs/promises";
import { parseArgs } from "node:util";
import { planGoal, runWorkflow, tools, LIMIT } from "./docs/core.js";
try {
  const { values } = parseArgs({ options: {
    goal: { type: "string" }, input: { type: "string" }, approve: { type: "boolean" },
    tools: { type: "boolean" }, help: { type: "boolean" }, json: { type: "boolean" }
  }, strict: true });
  if (values.help || !process.argv.slice(2).length) {
    console.log("snaragent --goal 'clean whitespace then remove duplicate lines' --input FILE [--approve] [--json]\nWithout --approve, prints the plan without reading the file.\n--tools lists supported actions.");
  } else if (values.tools) {
    console.log(JSON.stringify(tools(), null, 2));
  } else {
    const plan = planGoal(values.goal);
    if (!values.approve) console.log(JSON.stringify({ status: "approval-required", plan }, null, 2));
    else {
      if (!values.input) throw new Error("Explicit --input FILE required.");
      const handle = await open(values.input, "r");
      let input;
      try {
        const meta = await handle.stat();
        if (!meta.isFile() || meta.size > LIMIT * 4) throw new Error("Input must be a bounded regular text file.");
        const buffer = Buffer.alloc(LIMIT * 4 + 1);
        let offset = 0;
        while (offset < buffer.length) {
          const { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, null);
          if (!bytesRead) break;
          offset += bytesRead;
        }
        if (offset > LIMIT * 4) throw new Error("Input byte limit exceeded.");
        input = new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, offset));
      } finally { await handle.close(); }
      const result = runWorkflow(plan, input, { approved: true });
      if (values.json) console.log(JSON.stringify(result, null, 2));
      else if (result.status === "success") console.log(result.output);
      else console.error(result.error);
      if (result.status !== "success") process.exitCode = 1;
    }
  }
} catch (error) {
  // OS errors may include private filenames; never print exception details.
  console.error("snarAgent: invalid arguments, unsupported goal, or inaccessible input. Try --help.");
  process.exitCode = 2;
}
