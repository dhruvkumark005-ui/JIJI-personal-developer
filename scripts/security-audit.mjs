import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import process from 'node:process';

const root = process.cwd();
const ignoredDirectories = new Set(['.git', 'node_modules', '.next', 'out', 'dist', 'coverage', 'target']);
const forbiddenExtensions = new Set(['.pem', '.p12', '.pfx', '.key', '.keystore']);
const secretPatterns = [
  { label: 'private-key block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { label: 'GitHub access token', pattern: /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/ },
  { label: 'AWS access key ID', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: 'OpenAI-style secret key', pattern: /\bsk-[A-Za-z0-9_-]{24,}\b/ }
];

const failures = [];
const scanned = [];

function gitCommand(args) {
  try {
    return execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function isIgnoredLocalEnvironmentFile(path) {
  const isLocalEnvironmentFile = /^\.env(?:\.[a-z0-9_-]+)?\.local$/i.test(path);
  if (!isLocalEnvironmentFile) return false;
  const ignored = gitCommand(['check-ignore', '--quiet', path]);
  const tracked = gitCommand(['ls-files', '--error-unmatch', path]);
  return ignored !== null && tracked === null;
}

async function inspectDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const absolutePath = join(directory, entry.name);
    const relativePath = relative(root, absolutePath).replaceAll('\\', '/');
    if (entry.isDirectory()) {
      if (ignoredDirectories.has(entry.name)) continue;
      await inspectDirectory(absolutePath);
      continue;
    }
    if (!entry.isFile()) continue;
    if (entry.name.startsWith('.env') && relativePath !== '.env.example') {
      if (isIgnoredLocalEnvironmentFile(relativePath)) continue;
      failures.push(`${relativePath}: environment files must not be committed (only ignored, untracked *.local files are allowed)`);
      continue;
    }
    if (forbiddenExtensions.has(extname(entry.name).toLowerCase())) {
      failures.push(`${relativePath}: private-key or certificate file must not be committed`);
      continue;
    }
    const buffer = await readFile(absolutePath);
    const content = buffer.toString('utf8');
    if (!Buffer.from(content, 'utf8').equals(buffer)) continue;
    scanned.push(relativePath);
    for (const item of secretPatterns) {
      if (item.pattern.test(content)) failures.push(`${relativePath}: possible ${item.label} detected`);
    }
  }
}

await inspectDirectory(root);
if (failures.length > 0) {
  console.error('Public repository security preflight failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Public repository security preflight passed (${scanned.length} text files scanned).`);
  console.log('No known token patterns, private-key blocks, or unapproved environment files were detected.');
  console.log('This heuristic scan is not a substitute for GitHub secret scanning or a security review.');
}
