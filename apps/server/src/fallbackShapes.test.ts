import { describe, expect, it } from "vitest";
import { MuseumSchema, PartSchema, sampleMuseum, type DynamicAsset, type Museum } from "@mus3o/shared";
import { applyDeterministicModels, deterministicParts } from "./fallbackShapes";

const base = sampleMuseum.rooms[0].pieces[0];
const glyph = (shape: "box" | "sphere" | "cone" | "torus" | "icosahedron" | "octahedron" | "dodecahedron" | "tetrahedron") => ({ type: "glyph" as const, shape });
const museum = (pieces: Museum["rooms"][number]["pieces"]): Museum => ({ ...sampleMuseum, rooms: [{ ...sampleMuseum.rooms[0], pieces }] });

describe("deterministicParts", () => {
  it("es determinista: misma pieza, mismas partes", () => {
    const p = { ...base, id: "x1", title: "Espada", searchKeyword: "sword", model: glyph("box") };
    expect(deterministicParts(p)).toEqual(deterministicParts(p));
  });

  it("elige la receta por palabra clave y, sin coincidencia, por la forma del glifo", () => {
    const sword = deterministicParts({ ...base, id: "a", title: "Espada", searchKeyword: "sword", model: glyph("box") });
    const plainBox = deterministicParts({ ...base, id: "a", title: "Cosa", searchKeyword: "-", model: glyph("box") });
    const plainCone = deterministicParts({ ...base, id: "a", title: "Cosa", searchKeyword: "-", model: glyph("cone") });
    expect(sword).not.toEqual(plainBox);
    expect(plainBox).not.toEqual(plainCone);
  });

  it("toda receta (cada glifo y cada palabra clave) produce partes válidas que descansan sobre y = 0", () => {
    const shapes = ["box", "sphere", "cone", "torus", "icosahedron", "octahedron", "dodecahedron", "tetrahedron"] as const;
    const keywords = ["sword", "shield", "key", "book", "crown", "tower", "lamp", "bottle", "tree", "ship", "cannon", "clock", "bell", "person", "horse", "cell", "chip"];
    const pieces = [
      ...shapes.map((s) => ({ ...base, id: `g-${s}`, title: "x", searchKeyword: "-", model: glyph(s) })),
      ...keywords.map((k) => ({ ...base, id: `k-${k}`, title: "x", searchKeyword: k, model: glyph("box") })),
    ];
    for (const p of pieces) {
      const parts = deterministicParts(p);
      expect(parts.length).toBeGreaterThanOrEqual(2);
      for (const part of parts) {
        expect(PartSchema.safeParse(part).success).toBe(true);
        const [, h] = part.shape === "box" ? part.args.slice(0, 3).concat() : part.shape === "cylinder" ? [0, part.args[2]] : part.shape === "sphere" ? [0, part.args[0] * 2] : [0, part.args[1]];
        expect(part.pos[1] - h / 2).toBeGreaterThanOrEqual(-0.12);
      }
    }
  });
});

type Part = ReturnType<typeof deterministicParts>[number];

/** Puntos extremos de una parte ya rotada (Euler XYZ, como three.js). */
function points({ shape, args, pos, rot }: Part): number[][] {
  if (shape === "sphere") return [-1, 1].flatMap((s) => [0, 1, 2].map((k) => pos.map((v, i) => v + (i === k ? s * args[0] : 0))));
  const local: number[][] = [];
  if (shape === "box") for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) local.push([(x * args[0]) / 2, (y * args[1]) / 2, (z * args[2]) / 2]);
  else {
    const [top, bottom, h] = shape === "cone" ? [0, args[0], args[1]] : args;
    for (let i = 0; i < 16; i++) for (const [r, y] of [[top, h / 2], [bottom, -h / 2]]) local.push([r * Math.cos((i * Math.PI) / 8), y, r * Math.sin((i * Math.PI) / 8)]);
  }
  const [a, b, c] = rot;
  return local.map(([x, y, z]) => {
    [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x + pos[0], y + pos[1], z + pos[2]];
  });
}

const luminance = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((n, w, i) => n + w * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0);

describe("familias de objetos concretos", () => {
  const families = [
    "telescope", "bridge", "battery", "statue", "pyramid", "flag", "top hat", "broken chain", "mountain", "wave", "domino", "king card", "scale", "gavel", "axe", "coin", "treasure chest", "car", "airplane",
    "bicycle", "chair", "table", "umbrella", "mushroom", "magnet", "ladder", "staircase", "butterfly", "snake", "camera", "pencil", "pendulum", "apple", "factory", "microphone", "traffic light", "cloud",
  ];
  const parts = (searchKeyword: string, title = "x") => deterministicParts({ ...base, id: "fijo", title, searchKeyword, model: glyph("box") });
  const generic = parts("-");

  it.each(families)("%s: receta propia de 4 a 8 partes, apoyada en el suelo, de tamaño y colores visibles", (keyword) => {
    const out = parts(keyword);
    expect(out).not.toEqual(generic);
    expect(out.length).toBeGreaterThanOrEqual(4);
    expect(out.length).toBeLessThanOrEqual(8);
    const all = out.flatMap(points);
    const min = [0, 1, 2].map((i) => Math.min(...all.map((p) => p[i])));
    const size = [0, 1, 2].map((i) => Math.max(...all.map((p) => p[i])) - min[i]);
    expect(Math.abs(min[1])).toBeLessThanOrEqual(0.08);
    expect(Math.max(...size)).toBeGreaterThanOrEqual(1.1);
    expect(Math.max(...size)).toBeLessThanOrEqual(2.9);
    for (const p of out) {
      expect(PartSchema.safeParse(p).success).toBe(true);
      expect(luminance(p.color)).toBeGreaterThan(85);
    }
  });

  it("cada familia tiene un modelo distinto", () => {
    expect(new Set(families.map((k) => JSON.stringify(parts(k)))).size).toBe(families.length);
  });

  it("una palabra desconocida sigue usando el glifo", () => {
    for (const k of ["xylograph", "zipper", "periodic table"]) expect(parts(k)).toEqual(generic);
  });

  it("la palabra clave manda sobre el título, que solo se usa si aquella no tiene receta", () => {
    expect(parts("flag", "Sword")).toEqual(parts("flag"));
    expect(parts("zipper", "Sword")).toEqual(parts("sword"));
  });

  it("no roba palabras de las recetas técnicas", () => {
    expect(parts("memory card")).toEqual(parts("ram"));
    expect(parts("network card")).toEqual(parts("router"));
  });
});

describe("applyDeterministicModels", () => {
  it("da modelo a toda pieza sin modelo creado (también las de asset por descargar), salta las resueltas y deja el museo válido", () => {
    const asset: DynamicAsset = { assetId: "a", url: "/api/assets/a.glb", title: "", author: "", license: "CC0", sourceUrl: "" };
    const made = { type: "procedural" as const, parts: [{ shape: "box" as const, args: [1, 1, 1], pos: [0, 0.5, 0] as [number, number, number], rot: [0, 0, 0] as [number, number, number], color: "#aabbcc" }] };
    const out = applyDeterministicModels(
      museum([
        { ...base, id: "hit", model: glyph("box"), dynamicAsset: asset },
        { ...base, id: "made", model: made },
        { ...base, id: "miss", model: glyph("sphere") },
        { ...base, id: "own", model: glyph("box") },
      ]),
      new Set(["own"]),
    );
    const [hit, kept, miss, own] = out.rooms[0].pieces;
    expect(hit.model?.type).toBe("procedural");
    expect(own.model?.type).toBe("glyph");
    expect(kept.model).toBe(made);
    expect(miss.model?.type).toBe("procedural");
    expect(MuseumSchema.safeParse(out).success).toBe(true);
  });

  it("devuelve el mismo museo si no falta ningún modelo", () => {
    const m = museum([{ ...base, id: "ok", model: { type: "procedural", parts: [{ shape: "box", args: [1, 1, 1], pos: [0, 0.5, 0], rot: [0, 0, 0], color: "#aabbcc" }] } }]);
    expect(applyDeterministicModels(m)).toBe(m);
  });
});
