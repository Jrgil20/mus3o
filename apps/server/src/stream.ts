import {
  edgesAtArrival,
  LIMITS,
  MuseumStreamEventSchema,
  Mus3oDslStream,
  repairAndSanitizeMuseum,
  sanitizeDisplayText,
  type DslRoom,
  type GenerateMuseumRequest,
  type GraphEdge,
  type Museum,
  type MuseumStreamEvent,
  type Room,
} from "@mus3o/shared";
import {
  AiUnavailableError,
  checkFlowImages,
  completeMuseum,
  dslMaxTokens,
  dslSystem,
  enrichMuseum,
  flowDslCall,
  parseAdaptiveMuseum,
  parseFlowMuseum,
  type GenerateInput,
  type TextStreamer,
} from "./claude";
import { applyDeterministicModels } from "./fallbackShapes";
import { cleanNotes, DSL_SYSTEM_PROMPT, dslNotesPrompt, dslUserPrompt, flowNotesText } from "./prompts";

const FALLBACK_TITLE = "Museo de la Memoria";
export const GENERATION_ERROR = "No se pudo generar el mus3o";

/** Tope de caracteres de una respuesta: muy por encima de lo que permiten los tokens pedidos; corta una salida desbocada. */
const MAX_RESPONSE_CHARS = 200_000;

const envMs = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
/** Plazo total para que el modelo complete la primera sala. */
const firstRoomTimeoutMs = () => envMs("STREAM_FIRST_ROOM_TIMEOUT_MS", 60_000);
/** Silencio máximo del modelo una vez que ya hay salas. */
const idleTimeoutMs = () => envMs("STREAM_IDLE_TIMEOUT_MS", 30_000);
/** Plazo para resolver los modelos 3D antes de emitir `done` con el respaldo. */
const closeTimeoutMs = () => envMs("STREAM_CLOSE_TIMEOUT_MS", 60_000);

class StreamTimeoutError extends Error {
  override name = "StreamTimeoutError";
}

const ABORTED = Symbol("aborted");

/** Espera `promise` como mucho `ms`; termina también si se aborta, aunque la promesa no se resuelva nunca. */
function within<T>(promise: Promise<T>, ms: number, signal: AbortSignal): Promise<T | typeof ABORTED> {
  return new Promise((resolve, reject) => {
    const onAbort = () => settle(() => resolve(ABORTED));
    const timer = setTimeout(() => settle(() => reject(new StreamTimeoutError())), Math.max(0, ms));
    const settle = (finish: () => void) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      finish();
    };
    promise.then(
      (value) => settle(() => resolve(value)),
      (err) => settle(() => reject(err)),
    );
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  });
}

/** Lee el texto del modelo con vigilancia de tiempo. Al salir, por lo que sea, aborta la llamada sin esperarla. */
async function* watchedText(open: (signal: AbortSignal) => AsyncIterable<string>, signal: AbortSignal, hasRoom: () => boolean): AsyncGenerator<string> {
  const call = new AbortController();
  const firstRoomBy = Date.now() + firstRoomTimeoutMs();
  const iterator = open(call.signal)[Symbol.asyncIterator]();
  try {
    for (;;) {
      const ms = hasRoom() ? idleTimeoutMs() : firstRoomBy - Date.now();
      if (ms <= 0) throw new StreamTimeoutError();
      const next = await within(iterator.next(), ms, signal);
      if (next === ABORTED || next.done) return;
      yield next.value;
    }
  } finally {
    call.abort();
    // Un generador bloqueado no atiende `return()` hasta desbloquearse: no se espera.
    void iterator.return?.().catch(() => undefined);
  }
}

function errorEvent(err: unknown): MuseumStreamEvent {
  // Solo el tipo de error: nunca los apuntes ni la respuesta del modelo.
  console.error(`generate-museum/stream falló: ${(err as Error).name}`);
  if (err instanceof AiUnavailableError) return { type: "error", message: "IA no configurada", status: 503 };
  if (err instanceof StreamTimeoutError) return { type: "error", message: "La IA tardó demasiado en responder", status: 504 };
  return { type: "error", message: GENERATION_ERROR, status: 502 };
}

/** Lo que acepta el streaming: lo mismo que la generación sin streaming (tema, apuntes o flujo completo). */
export type StreamInput = GenerateInput | GenerateMuseumRequest;
export const isFlowInput = (input: StreamInput): input is GenerateMuseumRequest => "prompt" in input;

/** Museo mínimo con las salas leídas hasta ahora: sirve para pasar por la misma desinfección que el museo completo. */
function prefixMuseum(title: string, rooms: DslRoom[], mode: Museum["mode"]): Museum {
  const first = rooms[0];
  return {
    title,
    theme: { palette: [first.palette?.primary ?? "#3b82f6", first.palette?.fogColor ?? "#0f172a"], ambience: first.theme ?? "cathedral" },
    rooms: rooms.map(({ requires: _requires, related: _related, ...room }) => room),
    mode: mode ?? "education",
  } as Museum;
}

export type StreamDeps = {
  streamText: TextStreamer;
  signal: AbortSignal;
  /** El museo se cerró sin resolver sus modelos 3D (fallo o plazo vencido): vale para mostrar, no para guardar en caché. */
  onDegraded?: () => void;
};

/**
 * Genera el museo en streaming por el mismo camino que la generación sin streaming (mismos prompts, modo, ids de
 * imagen, enriquecimiento y cierre con y modelos 3D). Cada vez que el modelo termina una sala, la
 * desinfecta, la enriquece (pistas de imágenes y fuentes de los apuntes) y la emite con sus aristas provisionales;
 * al final emite el museo completo, igual al que devolvería la generación sin streaming.
 * Toda sala emitida valida contra el esquema, no se repite y sus aristas solo tocan salas ya emitidas.
 * No lanza ni se queda esperando: un fallo del modelo, o su silencio (`watchedText`), se emite como evento `error` (las salas ya emitidas siguen siendo válidas).
 */
export async function* streamNewMuseum(input: StreamInput, deps: StreamDeps): AsyncGenerator<MuseumStreamEvent> {
  const { signal } = deps;
  const flow = isFlowInput(input) ? input : undefined;
  const notesInput = !flow && "notes" in input ? input.notes : undefined;
  const topic = !flow && notesInput === undefined ? (input as { topic: string }).topic : undefined;
  const notes = flow ? flowNotesText(flow) : notesInput !== undefined ? cleanNotes(notesInput) : undefined;
  const mode = flow?.mode;
  const parser = new Mus3oDslStream({ title: topic, mode, imageIds: flow?.images.map((i) => i.id), lenient: true });
  const emitted = new Set<string>();
  const rawRooms: DslRoom[] = [];
  let metaSent = false;
  let full = "";

  /** Título del palacio con lo que se sabe hasta ahora: el tema, el `TITLE:` del DSL o el nombre de la primera sala. */
  const rawTitle = () => topic ?? parser.docTitle ?? rawRooms[0]?.name ?? "";

  /** Evento de sala, o nada si no cumple el contrato: una sala mala no debe tumbar el flujo en el cliente. */
  function* emitRoom(room: Room, edges: GraphEdge[]): Generator<MuseumStreamEvent> {
    const known = (id: string) => id === room.id || emitted.has(id);
    const event: MuseumStreamEvent = { type: "room", room, edges: edges.filter((e) => known(e.from) && known(e.to)) };
    if (emitted.has(room.id) || !MuseumStreamEventSchema.safeParse(event).success) {
      console.warn("generate-museum/stream: sala inválida descartada");
      return;
    }
    emitted.add(room.id);
    yield event;
  }

  /** Modelos 3D con plazo: si fallan o tardan, el museo se cierra con el respaldo determinista en vez de perderse. */
  async function close(enriched: Museum): Promise<Museum | typeof ABORTED> {
    try {
      return await within(completeMuseum(enriched), closeTimeoutMs(), signal);
    } catch (err) {
      console.error(`generate-museum/stream: modelos 3D sin resolver: ${(err as Error).name}`);
      deps.onDegraded?.();
      return applyDeterministicModels(enriched);
    }
  }

  async function* accept(room: DslRoom): AsyncGenerator<MuseumStreamEvent> {
    if (rawRooms.length >= LIMITS.maxRooms) return;
    rawRooms.push(room);
    const sanitized = repairAndSanitizeMuseum(prefixMuseum(rawTitle(), rawRooms, mode));
    if (!metaSent) {
      metaSent = true;
      yield { type: "meta", title: sanitized.title };
    }
    const enriched = enrichMuseum({ ...sanitized, rooms: [sanitized.rooms[sanitized.rooms.length - 1]] }, notes);
    yield* emitRoom(enriched.rooms[0], parser.edgesOf(room.id));
  }

  /** Emite las salas de un museo que no llegó por partes (respuesta en JSON, o DSL sin ninguna línea ROOM). */
  async function* announce(museum: Museum): AsyncGenerator<MuseumStreamEvent> {
    if (!metaSent) {
      metaSent = true;
      yield { type: "meta", title: museum.title };
    }
    for (const [i, room] of museum.rooms.entries()) yield* emitRoom(room, edgesAtArrival(museum, i));
  }

  try {
    if (topic !== undefined) {
      metaSent = true;
      yield { type: "meta", title: sanitizeDisplayText(topic, LIMITS.maxTitle) || FALLBACK_TITLE };
    }
    const call = flow
      ? flowDslCall(flow)
      : {
          system: dslSystem(DSL_SYSTEM_PROMPT),
          content: notesInput !== undefined ? dslNotesPrompt(notesInput) : dslUserPrompt(topic!),
          maxTokens: dslMaxTokens(input as GenerateInput),
        };
    for await (const chunk of watchedText((s) => deps.streamText({ ...call, signal: s }), signal, () => rawRooms.length > 0)) {
      if (signal.aborted) return;
      full += chunk;
      for (const room of parser.push(chunk)) yield* accept(room);
      // Con el tope de salas alcanzado no se gastan más tokens.
      if (rawRooms.length >= LIMITS.maxRooms || full.length > MAX_RESPONSE_CHARS) break;
    }
    if (signal.aborted) return;
    for (const room of parser.end({ dropIncomplete: true })) yield* accept(room);

    let museum: Museum | typeof ABORTED;
    if (rawRooms.length === 0) {
      // Sin líneas ROOM ni PIECE: el modelo pudo contestar en JSON. Cualquier otra cosa es un error, no un museo de relleno.
      const parsed = flow ? parseFlowMuseum(full, flow.images.map((i) => i.id)) : parseAdaptiveMuseum(full, topic);
      museum = await close(enrichMuseum(parsed, notes));
      if (museum === ABORTED) return;
      yield* announce(museum);
    } else {
      // Mismo cierre que la generación sin streaming: desinfección, imágenes del request, enriquecimiento del
      // museo completo (grafo definitivo incluido), y modelos 3D.
      const parsed = repairAndSanitizeMuseum(parser.finish());
      if (flow) checkFlowImages(parsed, flow);
      museum = await close(enrichMuseum(parsed, notes));
    }
    if (museum === ABORTED || signal.aborted) return;
    const done: MuseumStreamEvent = { type: "done", museum };
    MuseumStreamEventSchema.parse(done);
    yield done;
  } catch (err) {
    if (signal.aborted) return;
    yield errorEvent(err);
  }
}

const abortableSleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (ms <= 0 || signal.aborted) return resolve();
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    }
    signal.addEventListener("abort", done, { once: true });
  });

/** Emite un museo ya generado (caché o mock) sala a sala, con una pausa corta para que se vea la construcción. */
export async function* replayMuseum(museum: Museum, options: { signal: AbortSignal; delayMs: number }): AsyncGenerator<MuseumStreamEvent> {
  yield { type: "meta", title: museum.title };
  for (const [i, room] of museum.rooms.entries()) {
    if (i > 0) await abortableSleep(options.delayMs, options.signal);
    if (options.signal.aborted) return;
    yield { type: "room", room, edges: edgesAtArrival(museum, i) };
  }
  yield { type: "done", museum };
}

/**
 * Para lo que no se puede leer por partes (flujo completo con FLOW_FORMAT=json): se genera entero como siempre y
 * se reproduce sala a sala. Un fallo se emite como evento `error`, igual que en `streamNewMuseum`.
 */
export async function* generateThenReplay(
  generate: () => Promise<Museum>,
  options: { signal: AbortSignal; delayMs: number },
): AsyncGenerator<MuseumStreamEvent> {
  let museum: Museum;
  try {
    museum = await generate();
  } catch (err) {
    if (options.signal.aborted) return;
    yield errorEvent(err);
    return;
  }
  yield* replayMuseum(museum, options);
}

