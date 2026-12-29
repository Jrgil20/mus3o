import { describe, expect, it } from "vitest";
import { hasDslContent, LIMITS, MAX_EDGES, MuseumSchema, Mus3oDslStream, parseMus3oDSL, repairAndSanitizeMuseum, type Museum } from "./index";

const ROOM = (id: string, requires = "") => `ROOM: ${id} | Sala ${id} | void | #fff | #000 | torus | ${requires}`;
const PIECE = (t: string) => `PIECE: ${t} | box | pista de ${t}`;

/** Pasa el texto por el lector incremental tal como lo hace el servidor. */
function streamAll(text: string, options = {}) {
  const s = new Mus3oDslStream({ lenient: true, ...options });
  const rooms = [...s.push(text), ...s.end({ dropIncomplete: true })];
  return { rooms, museum: s.finish() };
}

describe("DSL: salida del modelo rota", () => {
  it("un título de más de 80 caracteres no invalida el museo", () => {
    const m = parseMus3oDSL([ROOM("a"), PIECE("x")].join("\n"), { title: "t".repeat(200) });
    expect(m.title).toHaveLength(LIMITS.maxTitle);
    expect(repairAndSanitizeMuseum({ ...m, title: "t".repeat(200) }).title).toHaveLength(LIMITS.maxTitle);
  });

  it("descarta la sala y la pieza cortadas a la mitad en vez de rellenarlas", () => {
    const base = [ROOM("a"), PIECE("x"), PIECE("y")].join("\n");
    expect(streamAll(`${base}\nROOM: b | Bu`).museum.rooms.map((r) => r.id)).toEqual(["a"]);
    expect(streamAll(`${base}\n${ROOM("b")}\n`).museum.rooms.map((r) => r.id)).toEqual(["a"]);
    expect(streamAll(`${base}\n${ROOM("b")}\nPIECE: Cach`).museum.rooms.map((r) => r.id)).toEqual(["a"]);
    expect(streamAll(`${base}\nPIECE: Cach`).museum.rooms[0].pieces.map((p) => p.title)).toEqual(["x", "y"]);
    // Las salas entregadas son exactamente las del museo final.
    const cut = streamAll(`${base}\nROOM: b | Bu`);
    expect(cut.rooms.map((r) => r.id)).toEqual(cut.museum.rooms.map((r) => r.id));
  });

  it("si lo único que llegó está a medias, lo conserva", () => {
    expect(streamAll("ROOM: a | Uno").museum.rooms).toHaveLength(1);
  });

  it("quiz sin preguntas y biografía sin fechas: con lenient cambia el modo y conserva las salas", () => {
    const text = [ROOM("a"), PIECE("x"), ROOM("b"), PIECE("y")].join("\n");
    expect(() => parseMus3oDSL(text, { mode: "quiz" })).toThrow();
    const quiz = streamAll(text, { mode: "quiz" }).museum;
    expect([quiz.mode, quiz.rooms.length]).toEqual(["exploration", 2]);
    const bio = streamAll(text, { mode: "biography" }).museum;
    expect([bio.mode, bio.rooms.length]).toEqual(["education", 2]);
  });

  it("una avalancha de prerrequisitos no deja salas inalcanzables", () => {
    const ids = Array.from({ length: LIMITS.maxRooms }, (_, i) => `s${i}`);
    const text = ids.map((id, i) => `${ROOM(id, ids.slice(0, i).join(","))}\n${PIECE(id)}`).join("\n");
    for (const mode of [undefined, "education", "exploration"] as const) {
      const m = parseMus3oDSL(text, { mode });
      expect(m.rooms).toHaveLength(LIMITS.maxRooms);
      expect(m.graph!.edges.length).toBeLessThanOrEqual(MAX_EDGES);
    }
  });

  it("acota ids gigantes, tolera `|` de más y piezas por encima del tope", () => {
    const text = [ROOM("x".repeat(5000)), ...Array.from({ length: 40 }, (_, i) => `PIECE: p${i} | box | a | b | c ||| | d |||`)].join("\n");
    const { museum } = streamAll(text);
    expect(museum.rooms[0].id.length).toBeLessThanOrEqual(64);
    expect(museum.rooms[0].pieces).toHaveLength(LIMITS.maxPiecesPerRoom);
  });

  it("una línea gigante de adornos no bloquea el lector", () => {
    const s = new Mus3oDslStream();
    const t0 = performance.now();
    for (let i = 0; i < 2000; i++) s.push("*".repeat(20));
    expect(performance.now() - t0).toBeLessThan(1500);
  });

  it("hasDslContent distingue DSL de texto suelto y JSON", () => {
    expect(hasDslContent("- **Room**: a | A")).toBe(true);
    expect(hasDslContent("Lo siento, no puedo escribir ROOM: nada")).toBe(false);
    expect(hasDslContent('{"rooms": []}')).toBe(false);
  });
});

describe("repairAndSanitizeMuseum: ids", () => {
  const room = (id: string, pid: string) => ({ id, name: id, description: "", pieces: [{ id: pid, title: "t", text: "", fact: "" }] });

  it("renombra ids inválidos o repetidos y arrastra el cambio al grafo", () => {
    const raw: Museum = {
      title: "T",
      rooms: [room("Sala 1", "a"), room("sala1", "b"), room("Ñ", "c")],
      graph: { start: "Sala 1", edges: [{ from: "Sala 1", to: "sala1", kind: "next" }, { from: "sala1", to: "Ñ", kind: "next" }] },
    };
    const m = repairAndSanitizeMuseum(raw);
    expect(m.rooms.map((r) => r.id)).toEqual(["sala1", "sala1-2", "sala-3"]);
    expect(m.graph).toEqual({ start: "sala1", edges: [{ from: "sala1", to: "sala1-2", kind: "next" }, { from: "sala1-2", to: "sala-3", kind: "next" }] });
    expect(MuseumSchema.safeParse(m).success).toBe(true);
  });
});
