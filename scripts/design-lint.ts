import fs from "node:fs";
import path from "node:path";

const FORBIDDEN_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "HTML <table> element", regex: /<table\b/i },
  { name: "HTML <thead> element", regex: /<thead\b/i },
  { name: "HTML <tbody> element", regex: /<tbody\b/i },
  { name: "Lorem ipsum placeholder", regex: /lorem ipsum/i },
  {
    name: "Emoji character",
    regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u,
  },
];

function walkDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      files.push(...walkDir(full));
    } else if (/\.(ts|tsx|css|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const srcRoot = path.resolve(process.cwd(), "src");
const files = walkDir(srcRoot);
const violations: string[] = [];

for (const file of files) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(line)) {
        violations.push(`${rel}:${idx + 1} — Forbidden ${rule.name}: ${line.trim()}`);
      }
    }
  });
}

if (violations.length > 0) {
  console.error("design-lint FAILED with violations:\n");
  for (const v of violations) {
    console.error("  " + v);
  }
  process.exit(1);
}

console.log(`design-lint PASSED (${files.length} files checked, 0 violations).`);
