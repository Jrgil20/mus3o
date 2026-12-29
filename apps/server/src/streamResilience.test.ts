import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MuseumStreamEventSchema, parseMus3oDSL, type MuseumStreamEvent } from "@mus3o/shared";
import { app } from "./app";
import * as cache from "./cache";
import * as claude from "./claude";
import { setTextStreamerForTests, type TextStreamer } from "./claude";
import { streamNewMuseum, type StreamInput } from "./stream";

const R = (id: string) => `ROOM: ${id} | Sala ${id} | void | #fff | #000 | torus |\nPIECE: ${id} | box | pista de ${id}\n`;
const flow = (mode: "quiz" | "biography" | "education" | "exploration" = "exploration"): StreamInput => ({ mode, prompt: "Roma", sources: [], images: [] });

const say = (text: string, size = 7): TextStreamer =>
  async function* () {
    for (let i = 0; i < text.length; i += size) yield text.slice(i, i + size);
  };
/** Dice `text` y se queda muda para siempre, sin hacer caso ni del abort (el peor caso). */
const mute = (text: string, seen: { signal?: AbortSignal } = {}): TextStreamer =>
  async function* ({ signal }) {
    seen.signal = signal;
    if (text) yield text;
    await new Promise(() => {});
  };

async function run(input: StreamInput, streamText: TextStreamer, signal = new AbortController().signal, extra = {}) {
  const out: MuseumStreamEvent[] = [];
  for await (const e of streamNewMuseum(input, { streamText, signal, ...extra })) out.push(e);
  return out;
}

/** Lo que el cliente da por hecho en cualquier secuencia de eventos. */
function checkContract(events: MuseumStreamEvent[]) {
  const ids = new Set<string>();
  events.forEach((e, i) => {
    expect(MuseumStreamEventSchema.safeParse(e).success).toBe(true);
    if (e.type === "room") {
      expect(ids.has(e.room.id)).toBe(false);
      ids.add(e.room.id);
      for (const edge of e.edges ?? []) expect(ids.has(edge.from) && ids.has(edge.to)).toBe(true);
    }
    if (e.type === "done" || e.type === "error") expect(i).toBe(events.length - 1);
    if (e.type === "done") expect(e.museum.rooms.map((r) => r.id)).toEqual([...ids]);
  });
  const last = events[events.length - 1];
  expect(["done", "error"]).toContain(last.type);
  return last;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  setTextStreamerForTests(null);
});

describe("streamNewMuseum con salida rota", () => {
  const good = R("a") + R("b");
  const cases: Array<[string, StreamInput, string, "done" | "error"]> = [
    ["cortada a mitad de sala", { topic: "T" }, `${good}ROOM: c | Bu`, "done"],
    ["cortada a mitad de pieza", { topic: "T" }, `${good}PIECE: Cach`, "done"],
    ["carácter partido (U+FFFD)", { topic: "T" }, `${good}PIECE: Cach\uFFFD`, "done"],
    ["tema de más de 80 caracteres", { topic: "t".repeat(200) }, good, "done"],
    ["ids repetidos e inválidos", { topic: "T" }, R("a") + R("a") + R("¡¡!!") + R("X y Z"), "done"],
    ["campos con | de más", { topic: "T" }, "ROOM: a | A | void | x | y | z | | | | | |\nPIECE: p || | | | | |\n", "done"],
    ["quiz sin preguntas", flow("quiz"), good, "done"],
    ["biografía sin fechas", flow("biography"), good, "done"],
    ["basura (tema)", { topic: "T" }, "Lo siento, no puedo ayudar con eso. ROOM: nada", "error"],
    ["basura (flujo)", flow(), "Lo siento, no puedo ayudar con eso.", "error"],
    ["vacía (flujo)", flow(), "", "error"],
    ["JSON cortado", { topic: "T" }, '{"title":"x","rooms":[{"id":"a"', "error"],
    ["JSON en el flujo, con texto alrededor", flow(), `Aquí tienes:\n${JSON.stringify(parseMus3oDSL(good))}\nListo.`, "done"],
  ];
  it.each(cases)("%s", async (_name, input, text, expected) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(checkContract(await run(input, say(text))).type).toBe(expected);
  });

  it("JSON con ids sin sanear: las aristas y el grafo usan los ids emitidos", async () => {
    const m = parseMus3oDSL(good);
    const raw = JSON.stringify(m).replaceAll('"a"', '"Sala A"').replaceAll('"b"', '"Sala B"');
    const events = await run({ topic: "T" }, say(raw));
    expect(checkContract(events).type).toBe("done");
    expect(events.flatMap((e) => (e.type === "room" ? (e.edges ?? []) : [])).length).toBeGreaterThan(0);
  });

  it("una respuesta que no termina nunca se corta", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const endless: TextStreamer = async function* () {
      for (;;) yield "bla ".repeat(5000);
    };
    expect(checkContract(await run({ topic: "T" }, endless)).type).toBe("error");
  });

  it("si los modelos 3D fallan, cierra con el respaldo y avisa para no guardarlo en caché", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const library = await import("./library");
    vi.spyOn(library, "recordGenerated").mockRejectedValue(new Error("disco"));
    const onDegraded = vi.fn();
    const events = await run({ topic: "T" }, say(good), undefined, { onDegraded });
    expect(checkContract(events).type).toBe("done");
    expect(onDegraded).toHaveBeenCalledTimes(1);
  });
});

describe("streamNewMuseum: vigilancia de tiempo", () => {
  async function timed(input: StreamInput, streamer: TextStreamer, ms: number) {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.useFakeTimers();
    const pending = run(input, streamer);
    await vi.advanceTimersByTimeAsync(ms);
    return pending;
  }

  it("IA que no responde nunca: error 504 y llamada al modelo abortada", async () => {
    vi.stubEnv("STREAM_FIRST_ROOM_TIMEOUT_MS", "1000");
    const seen: { signal?: AbortSignal } = {};
    const last = checkContract(await timed(flow(), mute("", seen), 1100));
    expect(last).toMatchObject({ type: "error", status: 504 });
    expect(seen.signal?.aborted).toBe(true);
  });

  it("escribe pero nunca completa una sala: también vence el plazo de la primera sala", async () => {
    vi.stubEnv("STREAM_FIRST_ROOM_TIMEOUT_MS", "1000");
    const drip: TextStreamer = async function* () {
      for (;;) {
        yield "hola ";
        await new Promise((r) => setTimeout(r, 100));
      }
    };
    expect(checkContract(await timed(flow(), drip, 1300))).toMatchObject({ type: "error", status: 504 });
  });

  it("muda tras la primera sala: conserva la sala y emite error", async () => {
    vi.stubEnv("STREAM_IDLE_TIMEOUT_MS", "500");
    const events = await timed({ topic: "T" }, mute(`${R("a")}ROOM: b`), 600);
    expect(events.map((e) => e.type)).toEqual(["meta", "room", "error"]);
    expect(checkContract(events)).toMatchObject({ status: 504 });
  });

  it("el cliente se va mientras el modelo está mudo: el generador termina sin más eventos", async () => {
    const ac = new AbortController();
    const pending = run({ topic: "T" }, mute(`${R("a")}ROOM: b`), ac.signal);
    setTimeout(() => ac.abort(), 20);
    expect((await pending).map((e) => e.type)).toEqual(["meta", "room"]);
  });
});

describe("ruta /api/generate-museum/stream", () => {
  it("un fallo antes de empezar responde 502 en vez de quedar colgado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(cache, "getCached").mockRejectedValue(new Error("disco"));
    const server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    try {
      const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/generate-museum/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "Fallo de caché" }),
        signal: AbortSignal.timeout(2000),
      });
      expect(res.status).toBe(502);
    } finally {
      server.close();
    }
  });

  it("parseFlowDsl rechaza texto sin salas para que se reintente", () => {
    expect(() => claude.parseFlowDsl("Lo siento.", flow() as never)).toThrow();
  });
});
