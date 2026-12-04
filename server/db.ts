import fs from 'node:fs';
import path from 'node:path';
import { createInitialSeed } from './seed.js';
import type { DatabaseSchema } from './types.js';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let memoryDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function ensureDbLoaded(): DatabaseSchema {
  if (memoryDb) return memoryDb;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    memoryDb = seed;
    return memoryDb;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    memoryDb = JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    memoryDb = seed;
  }

  return memoryDb;
}

export function getDb(): DatabaseSchema {
  return ensureDbLoaded();
}

export async function saveDb(updater: (db: DatabaseSchema) => void): Promise<DatabaseSchema> {
  const run = writeQueue.then(async () => {
    const db = ensureDbLoaded();
    updater(db);
    const tmpFile = `${DB_FILE}.tmp`;
    await fs.promises.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    await fs.promises.rename(tmpFile, DB_FILE);
    return db;
  });

  writeQueue = run.then(
    () => undefined,
    () => undefined
  );

  return run;
}
