import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomBytes } from "node:crypto";
import type { Museum } from "@mus3o/shared";
import { z } from "zod";
import { findInLibrary, normalizeKeyword } from "./library";

/**
 * Medición de cobertura: de dónde salió el modelo de cada pieza y qué palabras clave cayeron al respaldo. Vive fuera de
 * git (`.cache/library-gaps.json`) y solo guarda palabras clave y conteos, nunca títulos ni texto de los apuntes.
 */
export type ModelOrigin = "library" | "poly" | "ai" | "deterministic";

const count = z.number().int().nonnegative().catch(0);
const GapSchema = z.object({ poly: count, ai: count, deterministic: count, lastAt: z.string() });
const StoreSchema = z.object({
  totals: z.object({ library: count, poly: count, ai: count, deterministic: count }),
  keywords: z.record(GapSchema),
});
type Store = z.infer<typeof StoreSchema>;
export type Gap = { keyword: string; total: number } & z.infer<typeof GapSchema>;

/** Tope de palabras guardadas: al pasarse se descartan las menos repetidas (y, a igualdad, las más antiguas). */
const MAX_KEYWORDS = 1000;

export const gapsFile = () => resolve(process.env.LIBRARY_GAPS_FILE || ".cache/library-gaps.json");
const fallbacks = (g: { ai: number; deterministic: number }) => g.ai + g.deterministic;

async function readStore(): Promise<Store> {
  const empty: Store = { totals: { library: 0, poly: 0, ai: 0, deterministic: 0 }, keywords: {} };
  try {
    const parsed = StoreSchema.safeParse(JSON.parse(await readFile(gapsFile(), "utf8")));
    return parsed.success ? parsed.data : empty;
  } catch {
    // Sin archivo (o dañado): se empieza de cero.
    return empty;
  }
}

async function writeStore(store: Store): Promise<void> {
  const file = gapsFile();
  const tmp = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await mkdir(dirname(file), { recursive: true });
  try {
    await writeFile(tmp, JSON.stringify(store, null, 2));
    await rename(tmp, file);
  } catch (err) {
    await unlink(tmp).catch(() => {});
    throw err;
  }
}

/** Origen del modelo de cada pieza, comparando las etapas de `resolveModels`. Las que ya traían modelo no cuentan. */
export function modelOrigins(stages: { resolved: ReadonlySet<string>; hydrated: Museum; drawn: Museum }): { keyword?: string; origin: ModelOrigin }[] {
  const drawn = new Map(stages.drawn.rooms.flatMap((r) => r.pieces).map((p) => [p.id, p]));
  return stages.hydrated.rooms.flatMap((r) =>
    r.pieces.flatMap((p): { keyword?: string; origin: ModelOrigin }[] => {
      const item = (origin: ModelOrigin) => [{ keyword: p.searchKeyword, origin }];
      if (stages.resolved.has(p.id)) return item("library");
      if (p.dynamicAsset) return item("poly");
      if (p.model && p.model.type !== "glyph") return [];
      return item(drawn.get(p.id)?.model?.type === "procedural" ? "ai" : "deterministic");
    }),
  );
}

let queue: Promise<void> = Promise.resolve();

/** Suma una generación al almacén. Las escrituras van en cola y un fallo nunca rompe la generación. */
export function recordCoverage(items: { keyword?: string; origin: ModelOrigin }[]): Promise<void> {
  if (items.length === 0) return queue;
  queue = queue.then(async () => {
    try {
      const store = await readStore();
      const keywords = new Map(Object.entries(store.keywords));
      const now = new Date().toISOString();
      for (const { keyword, origin } of items) {
        store.totals[origin]++;
        const key = normalizeKeyword(keyword);
        if (origin === "library" || !/[a-z]/.test(key)) continue;
        const gap = keywords.get(key) ?? { poly: 0, ai: 0, deterministic: 0, lastAt: now };
        gap[origin]++;
        gap.lastAt = now;
        keywords.set(key, gap);
      }
      const kept = [...keywords].sort(([, a], [, b]) => fallbacks(b) - fallbacks(a) || b.lastAt.localeCompare(a.lastAt)).slice(0, MAX_KEYWORDS);
      await writeStore({ totals: store.totals, keywords: Object.fromEntries(kept) });
    } catch (err) {
      console.error(`biblioteca: no se pudo registrar la cobertura (${(err as Error).name})`);
    }
  });
  return queue;
}

/** Palabras que cayeron al respaldo y que la biblioteca aprobada aún no resuelve, de más a menos repetidas. */
export async function listGaps(limit = 30): Promise<{ totals: Store["totals"]; gaps: Gap[]; pending: number }> {
  const store = await readStore();
  const open: Gap[] = [];
  for (const [keyword, g] of Object.entries(store.keywords)) {
    if (fallbacks(g) > 0 && !(await findInLibrary(keyword))) open.push({ keyword, total: fallbacks(g), ...g });
  }
  open.sort((a, b) => b.total - a.total || a.keyword.localeCompare(b.keyword));
  return { totals: store.totals, gaps: open.slice(0, limit), pending: open.length };
}
