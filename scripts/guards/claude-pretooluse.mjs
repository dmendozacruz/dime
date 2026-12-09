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
  // Entre `git` y la orden puede haber opciones globales (`-C ruta`, `-c clave=valor`, `--no-pager`).
  const git = String.raw`\bgit(?:\s+-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+-\S+)*\s+`;
  const rest = String.raw`(?=[^;&|\n]*`; // lo que se busque, dentro de la misma orden
  const risky = [
    String.raw`(?:commit|push|merge|rebase)(?![\w-])`,
    String.raw`reset(?![\w-])${rest}\s--hard\b)`,
    String.raw`branch(?![\w-])${rest}\s(?:-D\b|-df\b|-fd\b))`,
    String.raw`branch(?![\w-])${rest}\s(?:-d|--delete)\b)${rest}\s(?:-f|--force)\b)`,
    String.raw`worktree\s+remove(?![\w-])`,
    String.raw`clean(?![\w-])${rest}\s(?:-[a-zA-Z]*f|--force\b))`,
  ];
  if (risky.some((r) => new RegExp(git + r).test(cmd))) {
    decide("ask", "AGENTS.md: no se hace commit, push, merge ni se borran ramas o worktrees sin que Diana lo pida.");
  }
} else if (isGenerated(input.file_path)) {
  decide("deny", MESSAGE);
}
