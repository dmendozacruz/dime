// Adaptador de Claude Code (PreToolUse). Lee el JSON del evento por stdin.
//  - Edit/Write sobre un token generado  -> deniega
//  - git commit/push/merge/... en Bash   -> pide confirmación a Diana
// Otros agentes (Cursor...) no ejecutan esto: allí cubre la guarda de git.

import { isGenerated, MESSAGE } from "./generated.mjs";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
const event = JSON.parse(raw || "{}");
const input = event.tool_input ?? {};

const decide = (permissionDecision, permissionDecisionReason) => {
  console.log(JSON.stringify({
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, permissionDecisionReason },
  }));
  process.exit(0);
};

if (event.tool_name === "Bash") {
  const cmd = String(input.command ?? "");
  const risky = /\bgit\s+(?:-\S+\s+)*(commit|push|merge|rebase|reset\s+--hard|branch\s+-D|worktree\s+remove|clean\s+-\S*f)\b/;
  if (risky.test(cmd)) {
    decide("ask", "AGENTS.md: no se hace commit, push, merge ni se borran ramas o worktrees sin que Diana lo pida.");
  }
} else if (isGenerated(input.file_path)) {
  decide("deny", MESSAGE);
}
