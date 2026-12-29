import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const sourceRoot = resolve(process.cwd(), "src");
const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx"]);
const forbiddenClockConstruction = /\bnew\s+(?:THREE\s*\.\s*)?Clock\s*\(/g;
const violations = [];

async function inspectDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = join(directory, entry.name);

    if (entry.isDirectory()) {
      await inspectDirectory(absolutePath);
      continue;
    }

    if (!entry.isFile() || !sourceExtensions.has(extname(entry.name))) continue;

    const content = await readFile(absolutePath, "utf8");
    forbiddenClockConstruction.lastIndex = 0;

    for (const match of content.matchAll(forbiddenClockConstruction)) {
      const line = content.slice(0, match.index).split("\n").length;
      const relativePath = relative(process.cwd(), absolutePath).replaceAll("\\", "/");
      violations.push(relativePath + ":" + line + ": replace direct Clock construction with THREE.Timer or performance.now().");
    }
  }
}

try {
  await inspectDirectory(sourceRoot);
} catch (error) {
  console.error("Three.js clock audit could not inspect src/: " + (error instanceof Error ? error.message : "unknown error"));
  process.exit(2);
}

if (violations.length > 0) {
  console.error("Deprecated Three.js Clock construction found in application source:");
  for (const violation of violations) console.error("- " + violation);
  console.error("Do not modify @react-three/fiber internals; this check intentionally scans src/ only.");
  process.exit(1);
}

console.log("Three.js clock audit passed: no direct Clock construction found under src/.");
