import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { beforeEach, describe, expect, it } from "vitest";
import { sampleMuseum, type DynamicAsset, type Museum } from "@mus3o/shared";
import { resolveModels } from "./claude";
import { addRecipe, libraryDir, resetLibraryState } from "./library";
import { gapsFile, listGaps, modelOrigins, recordCoverage } from "./libraryGaps";

const base = sampleMuseum.rooms[0].pieces[0];
const part = { shape: "box" as const, args: [1, 1, 1], pos: [0, 0.5, 0] as [number, number, number], rot: [0, 0, 0] as [number, number, number], color: "#aabbcc" };
const glyph = { type: "glyph" as const, shape: "box" as const };
const made = { type: "procedural" as const, parts: [part] };
const asset: DynamicAsset = { assetId: "a", url: "/api/assets/a.glb", title: "", author: "", license: "CC0", sourceUrl: "" };
type Piece = Museum["rooms"][number]["pieces"][number];
const museum = (pieces: Partial<Piece>[]): Museum => ({
  ...sampleMuseum,
  rooms: [{ ...sampleMuseum.rooms[0], pieces: pieces.map((p, i) => ({ ...base, id: `p${i}`, title: `Secreto ${i}`, dynamicAsset: undefined, model: glyph, ...p })) }],
});

beforeEach(async () => {
  resetLibraryState();
  await rm(libraryDir(), { recursive: true, force: true });
  await rm(gapsFile(), { force: true });
});

describe("huecos de la biblioteca", () => {
  it("clasifica el origen de cada pieza y no cuenta las que ya traían modelo", () => {
    const hydrated = museum([{ searchKeyword: "sword" }, { searchKeyword: "owl", dynamicAsset: asset }, { searchKeyword: "kite" }, { searchKeyword: "yoyo" }, { model: made }]);
    const drawn = museum([{ searchKeyword: "sword" }, { searchKeyword: "owl", dynamicAsset: asset, model: made }, { searchKeyword: "kite", model: made }, { searchKeyword: "yoyo" }, { model: made }]);
    expect(modelOrigins({ resolved: new Set(["p0"]), hydrated, drawn }).map((i) => i.origin)).toEqual(["library", "poly", "ai", "deterministic"]);
  });

  it("acumula, ordena por frecuencia de respaldo, respeta el límite e ignora claves vacías", async () => {
    // En paralelo: la cola no debe perder ninguna escritura.
    await Promise.all([
      recordCoverage([{ keyword: "Kite!", origin: "ai" }, { keyword: "yoyo", origin: "deterministic" }, { keyword: "-", origin: "deterministic" }]),
      recordCoverage([{ keyword: "kite", origin: "deterministic" }, { keyword: "owl", origin: "poly" }, { keyword: "sword", origin: "library" }]),
    ]);
    const { totals, gaps, pending } = await listGaps();
    expect(totals).toEqual({ library: 1, poly: 1, ai: 1, deterministic: 3 });
    expect(gaps.map((g) => [g.keyword, g.total])).toEqual([["kite", 2], ["yoyo", 1]]);
    expect(pending).toBe(2);
    expect((await listGaps(1)).gaps).toHaveLength(1);
  });

  it("deja de listar lo que la biblioteca aprobada ya resuelve", async () => {
    await recordCoverage([{ keyword: "red kite", origin: "ai" }]);
    expect((await listGaps()).gaps).toHaveLength(1);
    await addRecipe({ keywords: ["kite"], title: "Cometa", parts: [part] });
    expect((await listGaps()).gaps).toEqual([]);
  });

  it("tolera un archivo dañado", async () => {
    await writeFile(gapsFile(), "{no es json");
    expect((await listGaps()).gaps).toEqual([]);
    await recordCoverage([{ keyword: "kite", origin: "ai" }]);
    expect((await listGaps()).gaps).toHaveLength(1);
  });

  it("resolveModels registra el hueco sin guardar títulos", async () => {
    await addRecipe({ keywords: ["sword"], title: "Espada", parts: [part] });
    await resolveModels(museum([{ searchKeyword: "sword" }, { searchKeyword: "kite" }]));
    expect(existsSync(gapsFile())).toBe(true);
    expect(await readFile(gapsFile(), "utf8")).not.toContain("Secreto");
    const { totals, gaps } = await listGaps();
    expect(totals).toEqual({ library: 1, poly: 0, ai: 0, deterministic: 1 });
    expect(gaps[0]).toMatchObject({ keyword: "kite", deterministic: 1 });
  });
});
