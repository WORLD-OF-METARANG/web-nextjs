import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

const reportDirectory = resolve(".tmp");
const reportPath = resolve(reportDirectory, "eslint-report.json");
const summaryPath = resolve(reportDirectory, "eslint-summary.md");
mkdirSync(reportDirectory, { recursive: true });

const eslintExecutable = resolve(
  "node_modules",
  ".bin",
  process.platform === "win32" ? "eslint.cmd" : "eslint",
);
const eslintResult = spawnSync(
  eslintExecutable,
  [".", "--format", "json", "--output-file", reportPath],
  { stdio: "inherit", shell: process.platform === "win32" },
);

if (eslintResult.error) throw eslintResult.error;
if (!existsSync(reportPath)) {
  throw new Error("ESLint did not produce its JSON report; check the CLI/configuration output above.");
}

const results = JSON.parse(readFileSync(reportPath, "utf8"));
const ruleStats = new Map();
const fileStats = [];
let totalErrors = 0;
let totalWarnings = 0;
let totalFatal = 0;

for (const result of results) {
  const relativePath = relative(process.cwd(), result.filePath).split(sep).join("/");
  const messages = result.messages || [];
  const fileErrors = messages.filter((message) => message.severity === 2).length;
  const fileWarnings = messages.filter((message) => message.severity === 1).length;
  if (fileErrors + fileWarnings === 0) continue;

  totalErrors += fileErrors;
  totalWarnings += fileWarnings;
  totalFatal += result.errorCount ? result.fatalErrorCount || 0 : 0;
  fileStats.push({ path: relativePath, errors: fileErrors, warnings: fileWarnings });

  for (const message of messages) {
    const rule = message.ruleId || "parser/unknown";
    const current = ruleStats.get(rule) || { errors: 0, warnings: 0, files: new Set() };
    if (message.severity === 2) current.errors += 1;
    if (message.severity === 1) current.warnings += 1;
    current.files.add(relativePath);
    ruleStats.set(rule, current);
  }
}

const sortedRules = [...ruleStats.entries()].sort(
  (a, b) => (b[1].errors + b[1].warnings) - (a[1].errors + a[1].warnings),
);
const sortedFiles = fileStats.sort(
  (a, b) => (b.errors + b.warnings) - (a.errors + a.warnings),
);
const markdown = [
  "## ESLint findings",
  "",
  `- Files with findings: **${sortedFiles.length}**`,
  `- Errors: **${totalErrors}** (fatal parser/config errors: ${totalFatal})`,
  `- Warnings: **${totalWarnings}**`,
  "",
  "### Findings by rule",
  "",
  "| Rule | Errors | Warnings | Files |",
  "| --- | ---: | ---: | ---: |",
  ...sortedRules.map(([rule, stats]) =>
    `| \`${rule}\` | ${stats.errors} | ${stats.warnings} | ${stats.files.size} |`,
  ),
  "",
  "### Files with findings",
  "",
  "| File | Errors | Warnings |",
  "| --- | ---: | ---: |",
  ...sortedFiles.map((file) => `| \`${file.path}\` | ${file.errors} | ${file.warnings} |`),
  "",
  "Full rule IDs, messages, line/column positions, and source locations are in the `eslint-report.json` artifact.",
].join("\n");

writeFileSync(summaryPath, markdown + "\n", "utf8");
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + "\n", "utf8");
}
process.stdout.write(markdown + "\n");

process.exitCode = eslintResult.status ?? 1;
