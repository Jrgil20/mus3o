import { PartSchema, type Museum, type Piece } from "@mus3o/shared";
import { z } from "zod";

/**
 * Respaldo determinista (sin IA ni red): si no hubo asset ni la IA dibujó la pieza, se arma un modelo procedural
 * con recetas fijas. Primero por la palabra clave del objeto ("sword", "key"...); si no hay receta, por la forma
 * del glifo. El color sale del id de la pieza, así que el mismo museo siempre se ve igual.
 */
type Part = z.infer<typeof PartSchema>;
type Recipe = (c: Colors) => Part[];
type Colors = { main: string; accent: string; dark: string; light: string };

const PALETTE = ["#c8553d", "#588b8b", "#d9a441", "#6b7fd7", "#8a9a5b", "#b07aa1", "#e07a5f", "#4f9d69"];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function colorsFor(id: string): Colors {
  const h = hash(id);
  return { main: PALETTE[h % PALETTE.length], accent: PALETTE[(h >>> 4) % PALETTE.length], dark: "#8f7a68", light: "#e8e2d6" };
}

// Ayudantes: miden en metros y se apoyan en `y` (base de la parte), no en su centro.
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, rot: [number, number, number] = [0, 0, 0]): Part => ({ shape: "box", args: [w, h, d], pos: [x, y + h / 2, z], rot, color });
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, color: string, seg = 12, rot: [number, number, number] = [0, 0, 0]): Part => ({ shape: "cylinder", args: [rt, rb, h, seg], pos: [x, y + h / 2, z], rot, color });
const ball = (r: number, x: number, y: number, z: number, color: string): Part => ({ shape: "sphere", args: [r, 12, 8], pos: [x, y + r, z], rot: [0, 0, 0], color });
const cone = (r: number, h: number, x: number, y: number, z: number, color: string, seg = 12): Part => ({ shape: "cone", args: [r, h, seg], pos: [x, y + h / 2, z], rot: [0, 0, 0], color });

/** Parte rotada o inclinada: aquí `x, y, z` es el CENTRO. */
const rod = (rt: number, rb: number, h: number, x: number, y: number, z: number, color: string, rot: [number, number, number], seg = 12): Part => ({ shape: "cylinder", args: [rt, rb, h, seg], pos: [x, y, z], rot, color });
const slab = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, rot: [number, number, number]): Part => ({ shape: "box", args: [w, h, d], pos: [x, y, z], rot, color });
/** Disco de frente al visitante. */
const FACE: [number, number, number] = [Math.PI / 2, 0, 0];

// Materiales de las recetas concretas: tonos medios o claros, porque el fondo del museo es oscuro.
const WOOD = "#b07d4f";
const STEEL = "#9fb3c8";
const STONE = "#c9bfae";
const GOLD = "#e0b040";
const RED = "#d0523f";
const GREEN = "#5fa65a";
const BLUE = "#5b8fd6";
const IVORY = "#f0eadc";

/**
 * Objetos concretos con silueta propia (4 a 8 partes). Van antes que las recetas genéricas: "bridge" o "statue" no deben
 * caer en la torre ni en la persona.
 */
const OBJECT_RECIPES: { match: RegExp; build: Recipe }[] = [
  { match: /\b(telescope|spyglass)\b/, build: (c) => [rod(0.2, 0.15, 1.1, 0.12, 1.35, 0, c.main, [0, 0, -1.05]), rod(0.26, 0.26, 0.22, 0.65, 1.65, 0, GOLD, [0, 0, -1.05]), rod(0.1, 0.1, 0.3, -0.45, 1.02, 0, GOLD, [0, 0, -1.05]), rod(0.05, 0.05, 1.2, -0.28, 0.57, 0.2, WOOD, [0.3, 0, -0.42]), rod(0.05, 0.05, 1.2, 0.28, 0.57, 0.2, WOOD, [0.3, 0, 0.42]), rod(0.05, 0.05, 1.2, 0, 0.57, -0.25, WOOD, [-0.4, 0, 0])] },
  { match: /\b(bridge|viaduct|aqueduct)\b/, build: () => [box(2.2, 0.14, 0.6, 0, 0.6, 0, WOOD), box(0.2, 1.5, 0.7, -0.6, 0, 0, RED), box(0.2, 1.5, 0.7, 0.6, 0, 0, RED), slab(0.72, 0.08, 0.08, -0.3, 1.1, 0.3, GOLD, [0, 0, -0.75]), slab(0.72, 0.08, 0.08, 0.3, 1.1, 0.3, GOLD, [0, 0, 0.75]), slab(0.75, 0.08, 0.08, -0.85, 1.05, 0.3, GOLD, [0, 0, 1.0]), slab(0.75, 0.08, 0.08, 0.85, 1.05, 0.3, GOLD, [0, 0, -1.0])] },
  { match: /\b(battery|batteries|power cell)\b/, build: (c) => [cyl(0.45, 0.45, 1.05, 0, 0, 0, c.main, 16), cyl(0.46, 0.46, 0.4, 0, 1.05, 0, GOLD, 16), cyl(0.16, 0.16, 0.16, 0, 1.45, 0, STEEL), box(0.36, 0.1, 0.1, 0, 0.6, 0.43, IVORY), box(0.1, 0.36, 0.1, 0, 0.47, 0.43, IVORY)] },
  { match: /\b(statue|bust|sculpture)\b/, build: () => [box(1.0, 0.18, 0.8, 0, 0, 0, STONE), box(0.75, 0.55, 0.6, 0, 0.18, 0, IVORY), cyl(0.22, 0.32, 0.75, 0, 0.73, 0, STONE), box(0.66, 0.16, 0.28, 0, 1.38, 0, STONE), ball(0.2, 0, 1.6, 0, STONE), rod(0.08, 0.08, 0.6, 0.42, 1.65, 0, STONE, [0, 0, -0.35]), rod(0.08, 0.08, 0.55, -0.33, 1.15, 0.05, STONE, [0, 0, -0.15])] },
  { match: /\b(pyramids?|ziggurat)\b/, build: () => [cyl(1.05, 1.4, 0.35, 0, 0, 0, "#c99a4b", 4), cyl(0.7, 1.05, 0.35, 0, 0.35, 0, "#dcb566", 4), cyl(0.35, 0.7, 0.35, 0, 0.7, 0, "#c99a4b", 4), cone(0.35, 0.35, 0, 1.05, 0, GOLD, 4)] },
  { match: /\b(flags?|banner|pennant)\b/, build: (c) => [cyl(0.3, 0.36, 0.12, -0.5, 0, 0, STONE), cyl(0.05, 0.05, 1.8, -0.5, 0.12, 0, WOOD), ball(0.09, -0.5, 1.9, 0, GOLD), box(1.1, 0.24, 0.08, 0.1, 1.58, 0, c.main), box(1.1, 0.24, 0.08, 0.1, 1.34, 0, IVORY), box(1.1, 0.24, 0.08, 0.1, 1.1, 0, c.main)] },
  { match: /\b(hats?|fedora|sombrero)\b/, build: (c) => [cyl(0.9, 0.9, 0.1, 0, 0, 0, c.main, 16), cyl(0.55, 0.5, 0.95, 0, 0.1, 0, c.main, 16), cyl(0.53, 0.53, 0.2, 0, 0.12, 0, IVORY, 16), cyl(0.58, 0.58, 0.08, 0, 1.05, 0, c.main, 16)] },
  { match: /\b(chains?|shackles?|handcuffs)\b/, build: () => [box(0.7, 0.14, 0.14, -0.6, 0.55, 0, STEEL), box(0.7, 0.14, 0.14, -0.6, 0.05, 0, STEEL), box(0.14, 0.64, 0.14, -0.93, 0.05, 0, STEEL), box(0.14, 0.64, 0.14, -0.27, 0.05, 0, STEEL), box(0.9, 0.14, 0.4, 0, 0.3, 0, GOLD), box(0.7, 0.14, 0.14, 0.6, 0.55, 0, STEEL), box(0.7, 0.14, 0.14, 0.6, 0.05, 0, STEEL), box(0.14, 0.64, 0.14, 0.93, 0.05, 0, STEEL)] },
  { match: /\b(mountains?|hills?|peak|glacier)\b/, build: () => [cone(0.85, 1.6, -0.1, 0, 0, "#7d93a8", 6), cone(0.32, 0.6, -0.1, 1.02, 0, IVORY, 6), cone(0.6, 1.0, 0.65, 0, 0.1, "#94a7b8", 6), cone(0.22, 0.36, 0.65, 0.66, 0.1, IVORY, 6), cyl(1.1, 1.15, 0.12, 0, 0, 0, GREEN, 12)] },
  { match: /\b(waves?|tsunami|rivers?|ocean|sea)\b/, build: () => [box(2.0, 0.25, 0.9, 0, 0, 0, BLUE), slab(0.8, 0.3, 0.9, -0.45, 0.45, 0, BLUE, [0, 0, 0.7]), slab(0.3, 0.7, 0.9, -0.05, 0.95, 0, "#74aee6", [0, 0, -0.2]), slab(0.6, 0.24, 0.9, 0.2, 1.35, 0, "#74aee6", [0, 0, -0.25]), slab(0.2, 0.4, 0.92, 0.52, 1.12, 0, IVORY, [0, 0, 0.3]), box(0.7, 0.1, 0.9, 0.6, 0.25, 0, IVORY)] },
  { match: /\bdomino(es)?\b/, build: () => [box(0.95, 1.8, 0.24, 0, 0, 0, IVORY), box(0.8, 0.08, 0.1, 0, 0.86, 0.12, RED), rod(0.11, 0.11, 0.1, 0, 1.35, 0.12, BLUE, FACE), rod(0.11, 0.11, 0.1, -0.24, 0.65, 0.12, BLUE, FACE), rod(0.11, 0.11, 0.1, 0.24, 0.65, 0.12, BLUE, FACE), rod(0.11, 0.11, 0.1, -0.24, 0.25, 0.12, BLUE, FACE), rod(0.11, 0.11, 0.1, 0.24, 0.25, 0.12, BLUE, FACE)] },
  { match: /\b((playing|king|queen|ace|joker|tarot|poker) cards?|card deck|deck of cards)\b/, build: (c) => [slab(0.95, 1.4, 0.08, -0.3, 0.85, -0.1, c.main, [0, 0, 0.25]), slab(0.95, 1.4, 0.08, 0.2, 0.82, 0, IVORY, [0, 0, -0.12]), slab(0.36, 0.36, 0.08, 0.2, 0.84, 0.06, RED, [0, 0, 0.67]), slab(0.15, 0.15, 0.08, -0.07, 1.38, 0.06, RED, [0, 0, 0.67]), slab(0.15, 0.15, 0.08, 0.47, 0.3, 0.06, RED, [0, 0, 0.67])] },
  { match: /\b(scales?|balance|weighing scale)\b/, build: () => [cyl(0.4, 0.5, 0.14, 0, 0, 0, WOOD), cyl(0.06, 0.09, 1.5, 0, 0.14, 0, GOLD), box(1.8, 0.1, 0.1, 0, 1.55, 0, GOLD), ball(0.11, 0, 1.62, 0, RED), box(0.08, 0.7, 0.08, -0.8, 0.85, 0, STEEL), box(0.08, 0.7, 0.08, 0.8, 0.85, 0, STEEL), cyl(0.36, 0.2, 0.16, -0.8, 0.75, 0, GOLD), cyl(0.36, 0.2, 0.16, 0.8, 0.75, 0, GOLD)] },
  { match: /\b(hammer|gavel|mallet)\b/, build: () => [box(1.1, 0.12, 0.7, 0, 0, 0, STONE), rod(0.07, 0.09, 1.3, 0.1, 0.8, 0, WOOD, [0, 0, -0.35]), rod(0.24, 0.24, 0.7, -0.15, 1.42, 0, WOOD, [0, 0, 1.22]), rod(0.28, 0.28, 0.12, -0.45, 1.31, 0, GOLD, [0, 0, 1.22]), rod(0.28, 0.28, 0.12, 0.15, 1.53, 0, GOLD, [0, 0, 1.22])] },
  { match: /\b(axe|ax|pickaxe|hatchet|tomahawk)\b/, build: () => [cyl(0.07, 0.08, 1.8, 0, 0, 0, WOOD), box(0.3, 0.3, 0.16, 0, 1.35, 0, STEEL), box(0.25, 0.5, 0.12, 0.25, 1.25, 0, STEEL), box(0.14, 0.8, 0.08, 0.44, 1.1, 0, IVORY), cyl(0.1, 0.1, 0.25, 0, 0.1, 0, RED)] },
  { match: /\b(coins?|money|treasury)\b/, build: () => [cyl(0.45, 0.45, 0.14, -0.4, 0, 0, GOLD, 16), cyl(0.45, 0.45, 0.14, -0.35, 0.16, 0, "#c98f35", 16), cyl(0.45, 0.45, 0.14, -0.42, 0.32, 0, GOLD, 16), cyl(0.45, 0.45, 0.14, -0.37, 0.48, 0, "#c98f35", 16), rod(0.55, 0.55, 0.12, 0.45, 0.55, 0.2, GOLD, FACE, 16), rod(0.42, 0.42, 0.16, 0.45, 0.55, 0.2, "#c98f35", FACE, 16), box(0.12, 0.45, 0.1, 0.45, 0.33, 0.28, IVORY)] },
  { match: /\b(chest|crate|trunk|suitcase|briefcase)\b/, build: () => [box(1.6, 0.7, 0.9, 0, 0, 0, WOOD), rod(0.45, 0.45, 1.6, 0, 0.72, 0, "#c08a58", [0, 0, Math.PI / 2], 16), box(0.14, 0.72, 0.96, -0.55, 0, 0, GOLD), box(0.14, 0.72, 0.96, 0.55, 0, 0, GOLD), rod(0.48, 0.48, 0.14, -0.55, 0.72, 0, GOLD, [0, 0, Math.PI / 2], 16), rod(0.48, 0.48, 0.14, 0.55, 0.72, 0, GOLD, [0, 0, Math.PI / 2], 16), box(0.26, 0.3, 0.12, 0, 0.5, 0.46, STEEL)] },
  { match: /\b(car|truck|taxi|automobile|ambulance)\b/, build: (c) => [box(2.0, 0.4, 0.9, 0, 0.25, 0, c.main), box(1.05, 0.42, 0.8, -0.1, 0.65, 0, "#a9d3e8"), box(1.1, 0.08, 0.84, -0.1, 1.07, 0, c.main), rod(0.27, 0.27, 1.02, -0.6, 0.27, 0, "#8d8794", FACE), rod(0.27, 0.27, 1.02, 0.6, 0.27, 0, "#8d8794", FACE), box(0.08, 0.14, 0.7, 1.0, 0.42, 0, GOLD)] },
  { match: /\b(airplane|aeroplane|plane|aircraft|jet)\b/, build: (c) => [rod(0.22, 0.22, 1.5, 0, 0.6, 0, IVORY, [0, 0, Math.PI / 2]), { shape: "cone", args: [0.22, 0.4, 12], pos: [0.95, 0.6, 0], rot: [0, 0, -Math.PI / 2], color: c.main }, box(0.5, 0.08, 2.1, 0.1, 0.56, 0, c.main), box(0.3, 0.08, 0.8, -0.65, 0.62, 0, c.main), box(0.32, 0.5, 0.08, -0.65, 0.75, 0, RED), cyl(0.06, 0.25, 0.4, 0, 0, 0, STEEL)] },
  { match: /\b(bicycle|bike|tricycle)\b/, build: (c) => [rod(0.45, 0.45, 0.08, -0.6, 0.45, 0, STEEL, FACE, 16), rod(0.45, 0.45, 0.08, 0.6, 0.45, 0, STEEL, FACE, 16), slab(0.95, 0.09, 0.12, 0.05, 0.98, 0, c.main, [0, 0, 0.1]), slab(0.09, 0.7, 0.12, -0.4, 0.72, 0, c.main, [0, 0, -0.45]), slab(0.85, 0.09, 0.12, 0.15, 0.68, 0, c.main, [0, 0, 0.75]), slab(0.09, 0.95, 0.12, 0.52, 0.88, 0, c.main, [0, 0, 0.18]), box(0.4, 0.1, 0.24, -0.35, 1.02, 0, WOOD), box(0.1, 0.1, 0.7, 0.45, 1.32, 0, WOOD)] },
  { match: /\b(chair|stool|armchair)\b/, build: (c) => [box(0.9, 0.14, 0.9, 0, 0.7, 0, c.main), box(0.9, 1.0, 0.12, 0, 0.84, -0.39, c.main), box(0.12, 0.7, 0.12, -0.37, 0, 0.37, WOOD), box(0.12, 0.7, 0.12, 0.37, 0, 0.37, WOOD), box(0.12, 0.7, 0.12, -0.37, 0, -0.37, WOOD), box(0.12, 0.7, 0.12, 0.37, 0, -0.37, WOOD)] },
  { match: /(?<!periodic )\b(table|desk|workbench)\b/, build: (c) => [box(1.9, 0.14, 1.0, 0, 0.85, 0, WOOD), box(0.14, 0.85, 0.14, -0.8, 0, 0.38, WOOD), box(0.14, 0.85, 0.14, 0.8, 0, 0.38, WOOD), box(0.14, 0.85, 0.14, -0.8, 0, -0.38, WOOD), box(0.14, 0.85, 0.14, 0.8, 0, -0.38, WOOD), box(0.6, 0.12, 0.4, -0.3, 0.99, 0, c.main), cyl(0.12, 0.1, 0.28, 0.45, 0.99, 0, IVORY)] },
  { match: /\b(umbrella|parasol)\b/, build: (c) => [cone(1.0, 0.55, 0, 1.25, 0, c.main, 8), cyl(1.0, 1.0, 0.08, 0, 1.2, 0, IVORY, 8), cyl(0.05, 0.05, 1.2, 0, 0.08, 0, WOOD), box(0.35, 0.1, 0.1, 0.13, 0, 0, WOOD), box(0.1, 0.25, 0.1, 0.28, 0, 0, WOOD), ball(0.07, 0, 1.76, 0, GOLD)] },
  { match: /\b(mushrooms?|toadstool|fungus)\b/, build: () => [cyl(0.24, 0.34, 0.9, 0, 0, 0, IVORY), cyl(0.8, 0.85, 0.16, 0, 0.85, 0, RED, 16), cyl(0.4, 0.8, 0.4, 0, 1.01, 0, RED, 16), cyl(0.12, 0.4, 0.14, 0, 1.41, 0, RED, 16), ball(0.14, 0.05, 1.42, 0.1, IVORY), ball(0.14, -0.42, 1.05, 0.42, IVORY), ball(0.14, 0.42, 1.05, 0.42, IVORY)] },
  { match: /\bmagnets?\b/, build: () => [box(1.3, 0.4, 0.4, 0, 0, 0, RED), box(0.4, 0.8, 0.4, -0.45, 0.4, 0, RED), box(0.4, 0.8, 0.4, 0.45, 0.4, 0, RED), box(0.42, 0.35, 0.42, -0.45, 1.2, 0, STEEL), box(0.42, 0.35, 0.42, 0.45, 1.2, 0, STEEL)] },
  { match: /\bladders?\b/, build: () => [box(0.12, 1.9, 0.12, -0.4, 0, 0, WOOD), box(0.12, 1.9, 0.12, 0.4, 0, 0, WOOD), ...[0.2, 0.55, 0.9, 1.25, 1.6].map((y) => box(0.7, 0.1, 0.1, 0, y, 0, GOLD))] },
  { match: /\b(stairs?|staircase|stairway|steps)\b/, build: (c) => [box(0.4, 0.3, 1.0, -0.8, 0, 0, STONE), box(0.4, 0.6, 1.0, -0.4, 0, 0, IVORY), box(0.4, 0.9, 1.0, 0, 0, 0, STONE), box(0.4, 1.2, 1.0, 0.4, 0, 0, IVORY), box(0.4, 1.5, 1.0, 0.8, 0, 0, STONE), slab(2.0, 0.08, 0.1, 0, 1.55, -0.42, c.main, [0, 0, 0.64]), box(0.08, 0.68, 0.08, -0.75, 0.3, -0.42, c.main), box(0.08, 0.65, 0.08, 0.75, 1.5, -0.42, c.main)] },
  { match: /\b(butterfly|moth|dragonfly)\b/, build: (c) => [cyl(0.09, 0.07, 1.0, 0, 0.15, 0, WOOD), ball(0.13, 0, 1.1, 0, WOOD), slab(0.8, 0.65, 0.08, -0.48, 0.92, 0, c.main, [0, 0, -0.35]), slab(0.8, 0.65, 0.08, 0.48, 0.92, 0, c.main, [0, 0, 0.35]), slab(0.55, 0.5, 0.08, -0.36, 0.35, 0, GOLD, [0, 0, 0.45]), slab(0.55, 0.5, 0.08, 0.36, 0.35, 0, GOLD, [0, 0, -0.45]), rod(0.04, 0.04, 0.35, -0.13, 1.47, 0, GOLD, [0, 0, 0.4]), rod(0.04, 0.04, 0.35, 0.13, 1.47, 0, GOLD, [0, 0, -0.4])] },
  { match: /\b(snake|serpent|cobra)\b/, build: () => [cyl(0.75, 0.8, 0.24, 0, 0, 0, GREEN, 16), cyl(0.55, 0.6, 0.24, 0, 0.24, 0, "#8cc069", 16), cyl(0.36, 0.4, 0.24, 0, 0.48, 0, GREEN, 16), cyl(0.13, 0.16, 0.75, 0, 0.7, 0, "#8cc069"), box(0.34, 0.24, 0.5, 0, 1.4, 0.14, GREEN), box(0.08, 0.05, 0.3, 0, 1.44, 0.5, RED), ball(0.07, -0.13, 1.58, 0.28, GOLD), ball(0.07, 0.13, 1.58, 0.28, GOLD)] },
  { match: /\b(camera|camcorder)\b/, build: (c) => [box(1.6, 0.95, 0.5, 0, 0, 0, c.main), box(1.62, 0.2, 0.52, 0, 0.72, 0, STEEL), rod(0.38, 0.38, 0.4, 0, 0.45, 0.4, STEEL, FACE, 16), rod(0.26, 0.26, 0.1, 0, 0.45, 0.6, "#a9d3e8", FACE, 16), box(0.5, 0.22, 0.4, 0, 0.95, 0, c.main), cyl(0.12, 0.12, 0.12, 0.58, 0.95, 0, RED), box(0.22, 0.14, 0.1, -0.55, 0.74, 0.24, GOLD)] },
  { match: /\b(pencil|crayon|pen|paintbrush)\b/, build: () => [cone(0.08, 0.18, 0, 1.75, 0, BLUE, 6), cyl(0.08, 0.2, 0.28, 0, 1.5, 0, IVORY, 6), cyl(0.2, 0.2, 1.15, 0, 0.35, 0, GOLD, 6), cyl(0.21, 0.21, 0.13, 0, 0.22, 0, STEEL), cyl(0.2, 0.18, 0.22, 0, 0, 0, "#e58b8b")] },
  { match: /\b(pendulum|metronome)\b/, build: () => [box(1.4, 0.12, 0.6, 0, 0, 0, WOOD), box(0.12, 1.6, 0.12, -0.6, 0.12, 0, WOOD), box(0.12, 1.6, 0.12, 0.6, 0.12, 0, WOOD), box(1.4, 0.12, 0.16, 0, 1.7, 0, WOOD), rod(0.04, 0.04, 1.15, 0.2, 1.17, 0, STEEL, [0, 0, 0.35]), ball(0.2, 0.42, 0.42, 0, GOLD)] },
  { match: /\b(apple|orange|peach|fruit|tomato)\b/, build: () => [ball(0.62, -0.12, 0, 0, RED), ball(0.62, 0.12, 0, 0, RED), cyl(0.05, 0.06, 0.4, 0, 1.12, 0, WOOD), slab(0.4, 0.08, 0.22, 0.22, 1.42, 0, GREEN, [0, 0, 0.4])] },
  { match: /\b(factory|power plant|refinery)\b/, build: (c) => [box(1.8, 0.75, 1.0, 0, 0, 0, c.main), slab(0.55, 0.1, 1.0, -0.6, 0.9, 0, STEEL, [0, 0, 0.5]), slab(0.55, 0.1, 1.0, -0.1, 0.9, 0, STEEL, [0, 0, 0.5]), cyl(0.13, 0.18, 1.1, 0.4, 0.75, 0, RED), cyl(0.13, 0.18, 0.9, 0.75, 0.75, 0, RED), ball(0.2, 0.45, 1.8, 0, IVORY), box(0.36, 0.45, 0.1, 0, 0, 0.5, GOLD), box(1.3, 0.14, 0.1, 0, 0.52, 0.5, "#a9d3e8")] },
  { match: /\bmicrophone\b/, build: (c) => [cyl(0.42, 0.48, 0.12, 0, 0, 0, STEEL, 16), cyl(0.05, 0.05, 0.8, 0, 0.12, 0, STEEL), cyl(0.24, 0.15, 0.6, 0, 0.85, 0, c.main), cyl(0.29, 0.29, 0.1, 0, 1.42, 0, GOLD, 16), ball(0.3, 0, 1.4, 0, IVORY)] },
  { match: /\b(traffic light|stoplight|semaphore)\b/, build: () => [cyl(0.35, 0.4, 0.1, 0, 0, 0, STONE), cyl(0.08, 0.08, 0.6, 0, 0.1, 0, STEEL), box(0.6, 1.35, 0.4, 0, 0.65, 0, "#7f93a8"), rod(0.17, 0.17, 0.12, 0, 1.75, 0.22, RED, FACE), rod(0.17, 0.17, 0.12, 0, 1.33, 0.22, GOLD, FACE), rod(0.17, 0.17, 0.12, 0, 0.91, 0.22, GREEN, FACE)] },
  { match: /\bclouds?\b/, build: () => [ball(0.5, 0, 0.5, 0, IVORY), ball(0.36, -0.55, 0.5, 0, IVORY), ball(0.36, 0.55, 0.5, 0, IVORY), box(1.3, 0.3, 0.5, 0, 0.48, 0, IVORY), rod(0.05, 0.05, 0.35, -0.4, 0.2, 0, BLUE, [0, 0, -0.2]), rod(0.05, 0.05, 0.35, 0, 0.2, 0, BLUE, [0, 0, -0.2]), rod(0.05, 0.05, 0.35, 0.4, 0.2, 0, BLUE, [0, 0, -0.2])] },
];

const RECIPES: { match: RegExp; build: Recipe }[] = [
  ...OBJECT_RECIPES,
  { match: /\b(ram|dimm|memory (module|stick|card)|memoria)\b/, build: (c) => [box(2, 0.7, 0.12, 0, 0.1, 0, "#3f9d6b"), box(0.38, 0.34, 0.16, -0.65, 0.2, 0, c.main), box(0.38, 0.34, 0.16, -0.15, 0.2, 0, c.main), box(0.38, 0.34, 0.16, 0.35, 0.2, 0, c.main), box(1.9, 0.12, 0.14, 0, 0, 0, c.accent), box(0.1, 0.3, 0.1, 0.95, 0.8, 0, c.light)] },
  { match: /\b(sword|dagger|blade|knife|saber|sabre|spear|lance)\b/, build: (c) => [box(0.16, 1.4, 0.05, 0, 0.5, 0, c.light), box(0.7, 0.1, 0.12, 0, 0.4, 0, c.accent), cyl(0.06, 0.06, 0.4, 0, 0, 0, c.dark), ball(0.09, 0, -0.05, 0, c.accent)] },
  { match: /\b(shield|armor|armour|helmet|crest|badge)\b/, build: (c) => [cyl(0.8, 0.8, 0.14, 0, 0.5, 0, c.main, 16, [Math.PI / 2, 0, 0]), cyl(0.35, 0.35, 0.18, 0, 0.5, 0, c.accent, 16, [Math.PI / 2, 0, 0]), cone(0.4, 0.5, 0, 0, 0, c.dark, 6)] },
  { match: /\b(key|lock|padlock|gate|door)\b/, build: (c) => [cyl(0.32, 0.32, 0.12, 0, 1.3, 0, c.accent, 14, [Math.PI / 2, 0, 0]), cyl(0.07, 0.07, 1.3, 0, 0, 0, c.main), box(0.35, 0.1, 0.1, 0.18, 0.3, 0, c.main), box(0.25, 0.1, 0.1, 0.12, 0.5, 0, c.main)] },
  { match: /\b(book|scroll|paper|letter|document|manuscript|tablet|map|newspaper|page)\b/, build: (c) => [box(1.2, 0.18, 0.85, 0, 0, 0, c.main), box(1.1, 0.1, 0.78, 0, 0.18, 0, c.light), box(1.2, 0.18, 0.85, 0, 0.28, 0, c.main), box(0.08, 0.5, 0.85, -0.62, 0, 0, c.dark)] },
  { match: /\b(crown|tiara|throne|king|queen|emperor|laurel|trophy|medal|cup|chalice|goblet|grail)\b/, build: (c) => [cyl(0.5, 0.35, 0.5, 0, 0.7, 0, c.accent, 12), cyl(0.12, 0.12, 0.5, 0, 0.3, 0, c.accent), cyl(0.5, 0.5, 0.1, 0, 0, 0, c.accent), ball(0.12, 0, 1.2, 0, c.main)] },
  { match: /\b(tower|castle|fort|fortress|wall|temple|church|cathedral|palace|house|building|pyramid|monument|obelisk|column|pillar|arch|bridge)\b/, build: (c) => [box(1.2, 0.2, 1.2, 0, 0, 0, c.dark), box(0.8, 1.3, 0.8, 0, 0.2, 0, c.light), box(1.0, 0.15, 1.0, 0, 1.5, 0, c.main), cone(0.65, 0.5, 0, 1.65, 0, c.accent, 4)] },
  { match: /\b(lamp|torch|candle|lantern|fire|flame|light|bulb|sun|star|lightning)\b/, build: (c) => [cyl(0.35, 0.45, 0.15, 0, 0, 0, c.dark), cyl(0.07, 0.07, 1.0, 0, 0.15, 0, c.dark), cone(0.3, 0.6, 0, 1.15, 0, c.accent, 8), ball(0.2, 0, 1.2, 0, c.main)] },
  { match: /\b(bottle|flask|vial|potion|beaker|jar|vase|urn|pot|amphora|test tube|microscope)\b/, build: (c) => [ball(0.55, 0, 0, 0, c.main), cyl(0.18, 0.28, 0.5, 0, 1.0, 0, c.accent, 12), cyl(0.2, 0.2, 0.12, 0, 1.5, 0, c.dark)] },
  { match: /\b(tree|plant|leaf|flower|seed|forest|bush|palm|root)\b/, build: (c) => [cyl(0.12, 0.2, 0.9, 0, 0, 0, "#7a5230"), ball(0.6, 0, 0.7, 0, c.main), ball(0.45, 0.35, 1.1, 0.1, c.accent), ball(0.4, -0.3, 1.2, -0.1, c.main)] },
  { match: /\b(ship|boat|sail|anchor|canoe|galleon|navy)\b/, build: (c) => [box(1.6, 0.3, 0.6, 0, 0, 0, c.dark), box(1.1, 0.2, 0.5, 0, 0.3, 0, c.main), cyl(0.05, 0.05, 1.4, 0, 0.3, 0, c.dark), box(0.8, 0.9, 0.04, 0.05, 0.7, 0, c.light)] },
  { match: /\b(cannon|gun|rifle|pistol|musket|bomb|missile|rocket)\b/, build: (c) => [cyl(0.2, 0.28, 1.3, 0, 0.45, 0, c.dark, 12, [0, 0, Math.PI / 2 - 0.3]), cyl(0.35, 0.35, 0.12, -0.35, 0.25, 0.3, c.main, 14, [Math.PI / 2, 0, 0]), cyl(0.35, 0.35, 0.12, -0.35, 0.25, -0.3, c.main, 14, [Math.PI / 2, 0, 0])] },
  { match: /\b(clock|watch|hourglass|time|calendar|compass|gear|wheel|cog|engine|machine)\b/, build: (c) => [cyl(0.8, 0.8, 0.2, 0, 0.6, 0, c.light, 20, [Math.PI / 2, 0, 0]), cyl(0.9, 0.9, 0.12, 0, 0.6, -0.02, c.accent, 20, [Math.PI / 2, 0, 0]), box(0.07, 0.5, 0.06, 0, 0.6, 0.12, c.dark), box(0.35, 0.07, 0.06, 0.15, 0.6, 0.12, c.dark), cyl(0.3, 0.45, 0.2, 0, 0, 0, c.dark)] },
  { match: /\b(bell|horn|trumpet|drum|instrument|music|guitar|violin|piano)\b/, build: (c) => [cone(0.7, 1.1, 0, 0.35, 0, c.accent, 14), ball(0.14, 0, 0.3, 0, c.dark), cyl(0.05, 0.05, 0.3, 0, 1.4, 0, c.dark)] },
  { match: /\b(person|man|woman|soldier|human|figure|statue|knight|warrior|leader|hero)\b/, build: (c) => [cyl(0.3, 0.38, 0.9, 0, 0, 0, c.main), box(0.7, 0.55, 0.4, 0, 0.9, 0, c.main), ball(0.26, 0, 1.45, 0, c.light), box(0.18, 0.6, 0.18, -0.46, 0.85, 0, c.accent), box(0.18, 0.6, 0.18, 0.46, 0.85, 0, c.accent)] },
  { match: /\b(animal|horse|dog|cat|bird|owl|fish|beast|cow|lion|wolf)\b/, build: (c) => [box(1.1, 0.5, 0.5, 0, 0.6, 0, c.main), ball(0.3, 0.7, 1.0, 0, c.main), box(0.12, 0.6, 0.12, -0.4, 0, 0.15, c.dark), box(0.12, 0.6, 0.12, -0.4, 0, -0.15, c.dark), box(0.12, 0.6, 0.12, 0.4, 0, 0.15, c.dark), box(0.12, 0.6, 0.12, 0.4, 0, -0.15, c.dark)] },
  { match: /\b(cell|atom|molecule|nucleus|dna|virus|bacteria|egg|planet|earth|globe|world|ball|orb|brain|heart|organ)\b/, build: (c) => [cyl(0.5, 0.6, 0.3, 0, 0, 0, c.dark), ball(0.75, 0, 0.3, 0, c.main), ball(0.3, 0.2, 0.75, 0.4, c.accent), ball(0.18, -0.35, 0.6, -0.45, c.light)] },
  { match: /\b(chip|cpu|processor|circuit|computer|server|database|disk|memory|ram|screen|monitor|phone|network|router)\b/, build: (c) => [box(1.3, 0.2, 1.3, 0, 0, 0, c.dark), box(0.9, 0.25, 0.9, 0, 0.2, 0, c.main), box(0.45, 0.1, 0.45, 0, 0.45, 0, c.accent), box(0.08, 0.2, 0.08, 0.55, 0, 0.7, c.light), box(0.08, 0.2, 0.08, -0.55, 0, 0.7, c.light), box(0.08, 0.2, 0.08, 0.55, 0, -0.7, c.light), box(0.08, 0.2, 0.08, -0.55, 0, -0.7, c.light)] },
];

/** Una receta por forma de glifo para lo que no coincide con ninguna palabra clave. */
const GLYPH_RECIPES: Record<string, Recipe> = {
  box: (c) => [box(1.3, 0.2, 1.3, 0, 0, 0, c.dark), box(1.0, 1.0, 1.0, 0, 0.2, 0, c.main), box(1.1, 0.12, 1.1, 0, 1.2, 0, c.accent)],
  sphere: (c) => [cyl(0.5, 0.6, 0.3, 0, 0, 0, c.dark), ball(0.75, 0, 0.3, 0, c.main), ball(0.25, 0, 1.2, 0, c.accent)],
  cone: (c) => [cyl(0.8, 0.8, 0.2, 0, 0, 0, c.dark), cone(0.7, 1.4, 0, 0.2, 0, c.main, 6), ball(0.12, 0, 1.65, 0, c.accent)],
  torus: (c) => [cyl(0.6, 0.7, 0.3, 0, 0, 0, c.dark), cyl(0.7, 0.7, 0.18, 0, 0.3, 0, c.main, 20), cyl(0.38, 0.38, 0.2, 0, 0.29, 0, c.dark, 20), ball(0.22, 0, 0.55, 0, c.accent)],
  icosahedron: (c) => [cyl(0.5, 0.6, 0.3, 0, 0, 0, c.dark), ball(0.7, 0, 0.35, 0, c.main), cone(0.25, 0.4, 0, 1.4, 0, c.accent, 5)],
  octahedron: (c) => [cyl(0.5, 0.6, 0.25, 0, 0, 0, c.dark), cone(0.65, 0.8, 0, 0.25, 0, c.main, 4), cone(0.65, 0.8, 0, 1.05, 0, c.accent, 4)],
  dodecahedron: (c) => [cyl(0.55, 0.65, 0.25, 0, 0, 0, c.dark), cyl(0.5, 0.65, 0.5, 0, 0.25, 0, c.main, 5), cyl(0.65, 0.5, 0.5, 0, 0.75, 0, c.accent, 5)],
  tetrahedron: (c) => [cyl(0.6, 0.7, 0.25, 0, 0, 0, c.dark), cone(0.75, 1.3, 0, 0.25, 0, c.main, 3), ball(0.12, 0, 1.6, 0, c.accent)],
};

/** Modelo procedural fijo para una pieza (misma entrada, misma salida). */
export function deterministicParts(piece: Pick<Piece, "id" | "title" | "searchKeyword" | "model">): Part[] {
  const colors = colorsFor(piece.id);
  // Primero el objeto elegido; el título (en el idioma de los apuntes) solo si la palabra clave no tiene receta.
  const byText = (text: string) => RECIPES.find((r) => r.match.test(text.toLowerCase()))?.build;
  const recipe = byText(piece.searchKeyword ?? "") ?? byText(piece.title) ?? GLYPH_RECIPES[piece.model?.type === "glyph" ? piece.model.shape : "box"] ?? GLYPH_RECIPES.box;
  return z.array(PartSchema).max(8).parse(recipe(colors));
}

const needsModel = (p: Piece, skip: ReadonlySet<string>) => !skip.has(p.id) && (!p.model || p.model.type === "glyph");

/** Da un modelo procedural fijo a toda pieza sin modelo creado (aunque tenga un asset por descargar, que es el respaldo si falla). Nunca llama a la red. */
export function applyDeterministicModels(museum: Museum, skip: ReadonlySet<string> = new Set()): Museum {
  if (!museum.rooms.some((r) => r.pieces.some((p) => needsModel(p, skip)))) return museum;
  return {
    ...museum,
    rooms: museum.rooms.map((room) => ({
      ...room,
      pieces: room.pieces.map((p) => (needsModel(p, skip) ? { ...p, model: { type: "procedural" as const, parts: deterministicParts(p) } } : p)),
    })),
  };
}
