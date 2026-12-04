import fs from 'node:fs';
import path from 'node:path';

function parseEnvContent(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  const cleaned = raw.replace(/^\uFEFF/, '');
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const withoutExport = line.startsWith('export ')
      ? line.slice('export '.length).trim()
      : line;
    const eqIdx = withoutExport.indexOf('=');
    if (eqIdx <= 0) continue;

    const key = withoutExport.slice(0, eqIdx).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;

    let value = withoutExport.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

export function loadRootEnvFiles(): void {
  const cwd = process.cwd();
  // Precedence: existing process.env > .env.local > .env
  for (const fileName of ['.env.local', '.env']) {
    const filePath = path.join(cwd, fileName);
    try {
      if (!fs.existsSync(filePath)) continue;
      const parsed = parseEnvContent(fs.readFileSync(filePath, 'utf8'));
      for (const [key, val] of Object.entries(parsed)) {
        if (process.env[key] === undefined) {
          process.env[key] = val;
        }
      }
    } catch {
      // Never fail if .env is unreadable or absent (e.g. serverless runtime)
    }
  }
}

loadRootEnvFiles();
