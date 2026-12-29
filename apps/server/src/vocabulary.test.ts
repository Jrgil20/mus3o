import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GenerateMuseumRequestSchema } from "@mus3o/shared";
import { dslSystem, flowDslCall, type TextStreamer } from "./claude";
import { addRecipe, libraryDir, libraryVocabulary, resetLibraryState } from "./library";
import { DSL_SYSTEM_PROMPT, FLOW_DSL_SYSTEM_PROMPT, withVocabulary } from "./prompts";
import { streamNewMuseum } from "./stream";

type Entry = { status: string; keywords: string[]; uses: number };
const seed = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../seed/library/index.json"), "utf8")) as Entry[];
const useLibrary = (entries: Entry[]) => {
  mkdirSync(libraryDir(), { recursive: true });
  writeFileSync(join(libraryDir(), "index.json"), JSON.stringify(entries));
  resetLibraryState();
};
const clear = () => {
  rmSync(libraryDir(), { recursive: true, force: true });
  resetLibraryState();
};
beforeEach(clear);
afterEach(clear);

const flow = (prompt: string) => GenerateMuseumRequestSchema.parse({ mode: "education", prompt, sources: [], images: [] });

describe("vocabulario controlado en el prompt", () => {
  it("la semilla del repo entra completa: solo aprobadas, sin duplicados y dentro del presupuesto", () => {
    useLibrary(seed);
    const words = libraryVocabulary();
    const approved = new Set(seed.filter((e) => e.status === "approved").map((e) => e.keywords[0]));
    expect(words).toEqual([...approved].sort());
    expect(words.join(", ").length).toBeLessThanOrEqual(1400);
    expect(words).not.toContain("white flag");
  });

  it("si no caben todas conserva las más usadas", () => {
    useLibrary(Array.from({ length: 300 }, (_, i) => ({ status: "approved", keywords: [`object ${i}`], uses: i })));
    const words = libraryVocabulary();
    expect(words.join(", ").length).toBeLessThanOrEqual(1400);
    expect(words).toContain("object 299");
    expect(words).not.toContain("object 0");
  });

  it("conserva íntegro el prompt DSL y añade al final la instrucción y la lista", () => {
    for (const base of [DSL_SYSTEM_PROMPT, FLOW_DSL_SYSTEM_PROMPT]) {
      const text = withVocabulary(base, ["anvil", "sword"]);
      expect(text.startsWith(base)).toBe(true);
      expect(text.endsWith("\nanvil, sword")).toBe(true);
      expect(text).toContain("TAL CUAL");
      expect(text).toContain("no lo fuerces");
      expect(withVocabulary(base, [])).toBe(base);
    }
  });

  it("es un único bloque cacheable idéntico entre pedidos, aunque se apruebe algo entre medias", async () => {
    useLibrary(seed);
    const first = flowDslCall(flow("Roma")).system;
    await addRecipe({ keywords: ["zeppelin"], title: "Zepelín", parts: [{ shape: "box", args: [1, 1, 1], pos: [0, 0.5, 0], rot: [0, 0, 0], color: "#aabbcc" }] });
    expect(flowDslCall(flow("Biología")).system).toEqual(first);
    expect(first).toHaveLength(1);
    expect(first[0].cache_control).toEqual({ type: "ephemeral" });
    expect(first[0].text).toContain("magnifying glass");
  });

  it("tema y apuntes en streaming envían el mismo bloque", async () => {
    useLibrary(seed);
    const seen: unknown[] = [];
    const streamText: TextStreamer = async function* ({ system }) {
      seen.push(system);
      yield "ROOM: r1 | Roma | ancient | #b45309 | #1c1917 | torus |\nPIECE: Legión | shield | Un muro | sword | Unidad militar romana.\n";
    };
    for (const input of [{ topic: "Roma" }, { notes: "# Roma\n- Legión: unidad militar" }]) {
      for await (const _ of streamNewMuseum(input, { streamText, signal: new AbortController().signal })) void _;
    }
    expect(seen).toEqual([dslSystem(DSL_SYSTEM_PROMPT), dslSystem(DSL_SYSTEM_PROMPT)]);
  });
});
