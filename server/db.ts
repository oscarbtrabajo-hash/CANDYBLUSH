import fs from 'node:fs';
import path from 'node:path';
import { createInitialSeed } from './seed.js';
import type { DatabaseSchema, LineType } from './types.js';

const BUNDLED_DB_FILE = path.resolve(process.cwd(), 'server', 'data', 'db.json');
const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_FILE = IS_VERCEL
  ? path.join('/tmp', 'candyblush-db.json')
  : BUNDLED_DB_FILE;

let memoryDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function inferOrderLineType(
  db: DatabaseSchema,
  orderId: string
): LineType {
  const items = db.order_items.filter((i) => i.order_id === orderId);
  const allCourses =
    items.length > 0 &&
    items.every((item) => {
      const prod = db.products.find((p) => p.id === item.product_id);
      return prod?.item_type === 'course' || prod?.category === 'cursos';
    });
  return allCourses ? 'curso' : 'producto';
}

function inferLeadLineType(interest: string, sourcePage: string): LineType {
  const haystack = `${interest} ${sourcePage}`.toLowerCase();
  if (
    haystack.includes('b2b') ||
    haystack.includes('media kit') ||
    haystack.includes('alianza') ||
    haystack.includes('casos-de-exito') ||
    haystack.includes('creamos-juntas') ||
    haystack.includes('casos-exito')
  ) {
    return 'b2b';
  }
  if (
    haystack.includes('curso') ||
    haystack.includes('masterclass') ||
    haystack.includes('taller') ||
    haystack.includes('lista de espera') ||
    haystack.includes('academia')
  ) {
    return 'curso';
  }
  return 'producto';
}

function normalizeDbSchema(db: DatabaseSchema): DatabaseSchema {
  for (const order of db.orders) {
    if (!order.lineType) {
      order.lineType = inferOrderLineType(db, order.id);
    }
  }
  for (const lead of db.leads) {
    if (!lead.lineType) {
      lead.lineType = inferLeadLineType(lead.skin_interest, lead.source_page);
    }
  }
  return db;
}

function ensureDbLoaded(): DatabaseSchema {
  if (memoryDb) return memoryDb;

  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

  if (!fs.existsSync(DB_FILE)) {
    if (IS_VERCEL && fs.existsSync(BUNDLED_DB_FILE)) {
      try {
        const bundled = fs.readFileSync(BUNDLED_DB_FILE, 'utf8');
        fs.writeFileSync(DB_FILE, bundled, 'utf8');
      } catch {
        // Fallback to seed below
      }
    }
    if (!fs.existsSync(DB_FILE)) {
      const seed = createInitialSeed();
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
      memoryDb = normalizeDbSchema(seed);
      return memoryDb;
    }
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    memoryDb = normalizeDbSchema(JSON.parse(raw) as DatabaseSchema);
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    memoryDb = normalizeDbSchema(seed);
  }

  return memoryDb;
}

export function getDb(): DatabaseSchema {
  return ensureDbLoaded();
}

export async function saveDb(
  updater: (db: DatabaseSchema) => void
): Promise<DatabaseSchema> {
  const run = writeQueue.then(async () => {
    const db = ensureDbLoaded();
    updater(db);
    const normalized = normalizeDbSchema(db);
    const tmpFile = `${DB_FILE}.tmp`;
    await fs.promises.writeFile(tmpFile, JSON.stringify(normalized, null, 2), 'utf8');
    await fs.promises.rename(tmpFile, DB_FILE);
    return normalized;
  });

  writeQueue = run.then(
    () => undefined,
    () => undefined
  );

  return run;
}
