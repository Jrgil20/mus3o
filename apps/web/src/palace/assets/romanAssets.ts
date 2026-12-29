import type { Part } from '@mus3o/shared'
import { box, cyl, sphere, cone } from './partHelper'

/**
 * Modelos procedurales detallados para el palacio de Imperio Romano y Filosofía.
 */

export interface RomanPalette {
  marble: string
  gold: string
  bronze: string
  leather: string
  stone: string
  steel: string
}

const DEFAULT_ROMAN_PALETTE: RomanPalette = {
  marble: '#e8e2d6',
  gold: '#d97706',
  bronze: '#b45309',
  leather: '#991b1b',
  stone: '#57534e',
  steel: '#cbd5e1',
}

/** 1. Columna Corintia (Plinto de base, fuste acanalado y capitel con volutas de acanto) */
export function corinthianColumn(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Plinto cuadrangular de la base
    box(1.1, 0.2, 1.1, [0, 0.1, 0], p.stone),
    // Moldura toro inferior de la base
    cyl(0.5, 0.5, 0.12, [0, 0.26, 0], p.marble, [0, 0, 0], 16),
    // Fuste monumental de la columna
    cyl(0.38, 0.42, 1.6, [0, 1.1, 0], p.marble, [0, 0, 0], 16),
    // Collarín inferior del capitel
    cyl(0.42, 0.38, 0.1, [0, 1.95, 0], p.gold, [0, 0, 0], 16),
    // Tambor de hojas de acanto del capitel
    cyl(0.55, 0.42, 0.35, [0, 2.15, 0], p.marble, [0, 0, 0], 12),
    // Ábaco cuadrangular superior de remate
    box(1.0, 0.15, 1.0, [0, 2.4, 0], p.marble),
  ]
}

/** 2. Rostra de los Oradores (Tribuna pública de oratoria con espolones navales de bronce) */
export function rostraSpeakers(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Plataforma escalonada de piedra del Foro
    box(1.8, 0.4, 1.3, [0, 0.2, 0], p.stone),
    // Parapeto / baranda frontal de oratoria
    box(1.6, 0.5, 0.15, [0, 0.65, 0.55], p.marble),
    // Podio atril del orador central
    box(0.4, 0.7, 0.3, [0, 0.75, 0.2], p.stone),
    // Espolón naval de barco capturado 1 (rostrum de bronce izquierdo)
    cone(0.2, 0.65, [-0.6, 0.28, 0.8], p.bronze, [-Math.PI / 2, 0, 0]),
    // Espolón naval de barco capturado 2 (rostrum de bronce derecho)
    cone(0.2, 0.65, [0.6, 0.28, 0.8], p.bronze, [-Math.PI / 2, 0, 0]),
    // Corona de orador
    sphere(0.12, [0, 1.15, 0.2], p.gold),
  ]
}

/** 3. Derecho Romano / Ius Civile (Tablas de bronce de la ley y rollo con sello imperial) */
export function romanLaw(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Tabla I de la Ley de las Doce Tablas (bronce tallado)
    box(0.65, 1.0, 0.08, [-0.38, 0.55, 0], p.bronze, [0, 0.15, 0]),
    // Tabla II de la Ley de las Doce Tablas
    box(0.65, 1.0, 0.08, [0.38, 0.55, 0], p.bronze, [0, -0.15, 0]),
    // Rollo de papiro con jurisprudencia
    cyl(0.08, 0.08, 1.1, [0, 0.12, 0.35], p.marble, [0, 0, Math.PI / 2]),
    // Sello imperial de cera púrpura/roja
    cyl(0.12, 0.12, 0.04, [0, 0.12, 0.38], p.leather, [Math.PI / 2, 0, 0]),
    // Cinta de atadura del rollo
    box(0.08, 0.1, 0.2, [0, 0.12, 0.35], p.gold),
    // Base de apoyo en mármol
    box(1.6, 0.1, 0.8, [0, 0.05, 0.1], p.stone),
  ]
}

/** 4. Curia Iulia (Fachada del Senado Romano con frontón triangular y puertas de bronce) */
export function curiaIulia(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Podio de escalinata de acceso
    box(1.8, 0.15, 1.2, [0, 0.08, 0], p.stone),
    // Fachada de opus latericium / ladrillo romano
    box(1.6, 1.4, 0.9, [0, 0.85, 0], '#9a3412'),
    // Puertas gemelas monumentales de bronce
    box(0.65, 0.9, 0.05, [0, 0.6, 0.46], p.bronze),
    // Moldura del dintel de mármol
    box(0.85, 0.1, 0.1, [0, 1.1, 0.46], p.marble),
    // Frontón triangular del techo
    cone(0.9, 0.6, [0, 1.85, 0], p.marble, [0, 0, 0], 4),
  ]
}

/** 5. Fasces Consulares (Haz de varas de abedul atadas con correas de cuero y hacha) */
export function fasces(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts: Part[] = []

  // Haz de varas (cilindros perimetrales y central)
  const count = 6
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count
    const x = Math.cos(angle) * 0.2
    const z = Math.sin(angle) * 0.2
    parts.push(cyl(0.04, 0.04, 1.7, [x, 0.85, z], '#a16207'))
  }
  // Vara central
  parts.push(cyl(0.04, 0.04, 1.7, [0, 0.85, 0], '#a16207'))

  // Correas de cuero rojo que atan el haz
  parts.push(cyl(0.26, 0.26, 0.08, [0, 0.35, 0], p.leather))
  parts.push(cyl(0.26, 0.26, 0.08, [0, 0.85, 0], p.leather))
  parts.push(cyl(0.26, 0.26, 0.08, [0, 1.35, 0], p.leather))

  // Cuchilla del hacha lictoria que sobresale del haz
  parts.push(box(0.5, 0.35, 0.05, [0.38, 1.25, 0], p.steel))

  return parts
}

/** 6. Meditaciones de Marco Aurelio (Códice estoico encuadernado, tintero y pluma) */
export function meditationsAurelius(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Base de mesa de lectura
    box(1.4, 0.1, 0.9, [0, 0.05, 0], p.stone),
    // Códice encuadernado en cuero
    box(0.9, 0.16, 0.7, [-0.1, 0.16, 0], '#451a03'),
    // Hojas de pergamino interiores
    box(0.84, 0.12, 0.66, [-0.08, 0.16, 0], p.marble),
    // Tintero romano de bronce
    cyl(0.12, 0.14, 0.22, [0.45, 0.2, -0.2], p.bronze),
    // Cálamo / pluma de escritura
    cyl(0.02, 0.02, 0.5, [0.42, 0.35, -0.15], p.gold, [-0.3, 0, 0.2]),
    // Rama de laurel de la victoria estoica
    cyl(0.03, 0.03, 0.7, [-0.1, 0.26, 0.2], '#15803d', [0, 0, Math.PI / 3]),
  ]
}

/** 7. Scutum Legionario (Escudo curvo de la legión romana con umbo de bronce y alas) */
export function romanScutum(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Cuerpo curvado principal del escudo (madera laminada contrachapada roja)
    cyl(0.65, 0.65, 1.4, [0, 0.75, 0], p.leather, [0, 0, 0], 16),
    // Umbo central de bronce semiesférico
    sphere(0.18, [0, 0.75, 0.66], p.gold),
    // Placa de refuerzo del umbo
    box(0.4, 0.4, 0.04, [0, 0.75, 0.64], p.bronze),
    // Ribete de latón del borde superior
    box(0.9, 0.05, 0.1, [0, 1.45, 0.3], p.gold),
    // Ribete de latón del borde inferior
    box(0.9, 0.05, 0.1, [0, 0.05, 0.3], p.gold),
    // Insignia imperial de alas y rayos de Júpiter
    box(0.6, 0.08, 0.04, [0, 1.05, 0.64], p.gold),
    box(0.6, 0.08, 0.04, [0, 0.45, 0.64], p.gold),
  ]
}

/** 8. Gladius Hispaniensis (Espada de infantería romana con hoja recta, guarda y pomo) */
export function gladiusHispaniensis(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Hoja recta de acero con doble filo
    box(0.18, 1.1, 0.04, [0, 0.85, 0], p.steel),
    // Punta cónica penetrante de la espada
    cone(0.12, 0.3, [0, 1.5, 0], p.steel),
    // Guarda ovalada de madera dura
    cyl(0.24, 0.24, 0.08, [0, 0.3, 0], '#78350f', [0, 0, 0], 12),
    // Empuñadura acanalada de hueso / madera
    cyl(0.06, 0.06, 0.3, [0, 0.15, 0], p.marble, [0, 0, 0], 8),
    // Pomo esférico de contrapeso
    sphere(0.11, [0, -0.05, 0], '#78350f'),
  ]
}

/** 9. Calzadas y Vía Apia (Capa de piedras basálticas poligonales, bordillo y miliario) */
export function viaAppia(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  return [
    // Lecho de cimentación de grava (statumen / rudus)
    box(1.8, 0.1, 1.4, [0, 0.05, 0], '#292524'),
    // Pavimento de grandes losas basálticas poligonales (summum dorsum)
    box(1.6, 0.1, 1.2, [0, 0.15, 0], p.stone),
    // Bordillo lateral elevado izquierdo (crepido)
    box(0.12, 0.22, 1.4, [-0.85, 0.15, 0], p.marble),
    // Bordillo lateral elevado derecho (crepido)
    box(0.12, 0.22, 1.4, [0.85, 0.15, 0], p.marble),
    // Columna miliario romano indicador de millas
    cyl(0.18, 0.2, 0.9, [-0.6, 0.65, -0.3], p.marble),
    // Cabeza redondeada del miliario
    sphere(0.18, [-0.6, 1.1, -0.3], p.marble),
  ]
}

/** Dovelas de medio punto: el vano queda realmente abierto al girar la pieza. */
function arcade(x: number, y: number, radius: number, thickness: number,
  depth: number, count: number, stone: string, key: string): Part[] {
  const parts: Part[] = []
  const step = Math.PI / count
  const width = (2 * radius + thickness) * Math.tan(step / 2)
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) * step
    const isKey = i === (count - 1) / 2
    parts.push(box(thickness, width, depth + (isKey ? 0.05 : 0),
      [x + radius * Math.cos(a), y + radius * Math.sin(a), 0],
      isKey ? key : stone, [0, 0, a]))
  }
  return parts
}

/** Arco de triunfo de un vano con columnas adosadas y ático inscrito. */
export function triumphalArch(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    ...arcade(0, 0.93, 0.54, 0.21, 0.52, 11, p.marble, p.gold),
    box(2.12, 0.1, 0.72, [0, 1.59, 0], p.stone),
    box(2, 0.34, 0.56, [0, 1.8, 0], p.marble),
    box(2.16, 0.1, 0.74, [0, 2, 0], p.marble),
    box(1.07, 0.24, 0.06, [0, 1.8, 0.3], p.bronze),
    box(0.85, 0.035, 0.04, [0, 1.85, 0.34], p.gold),
    box(0.64, 0.035, 0.04, [0, 1.76, 0.34], p.gold),
  ]
  for (const s of [-1, 1]) {
    parts.push(box(0.64, 0.19, 0.77, [s * 0.73, 0.095, 0], p.stone))
    parts.push(box(0.55, 0.78, 0.49, [s * 0.72, 0.56, 0], p.marble))
    parts.push(box(0.6, 0.09, 0.6, [s * 0.72, 0.93, 0], p.marble))
    parts.push(box(0.41, 0.63, 0.48, [s * 0.79, 1.24, 0], p.marble))
    parts.push(box(0.27, 0.28, 0.47, [s * 0.48, 1.42, 0], p.marble))
    for (const z of [-0.27, 0.27]) {
      parts.push(cyl(0.085, 0.1, 1.27, [s * 0.84, 0.82, z], '#faf4df'))
      parts.push(box(0.24, 0.13, 0.24, [s * 0.84, 1.48, z], p.marble))
    }
  }
  return parts
}

/** Áureo de canto grueso con busto de perfil, laurel y orla perlada. */
export function imperialCoin(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const relief = '#fde68a'
  const parts = [
    cyl(0.92, 0.92, 0.14, [0, 0.92, 0], p.gold, [Math.PI / 2, 0, 0], 32),
    cyl(0.75, 0.75, 0.035, [0, 0.92, 0.078], p.bronze, [Math.PI / 2, 0, 0], 32),
    cyl(0.34, 0.34, 0.09, [-0.04, 1.15, 0.12], relief, [Math.PI / 2, 0, 0], 18),
    box(0.36, 0.38, 0.09, [0.1, 0.96, 0.125], relief, [0, 0, -0.1]),
    box(0.15, 0.15, 0.08, [0.29, 1.09, 0.12], relief, [0, 0, 0.72]),
    box(0.3, 0.38, 0.09, [-0.07, 0.72, 0.12], relief),
    cyl(0.17, 0.44, 0.26, [-0.07, 0.55, 0.06], relief, [0, 0, 0], 6),
    sphere(0.034, [0.19, 1.18, 0.16], p.bronze),
  ]
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10
    parts.push(sphere(0.041, [0.83 * Math.cos(a), 0.92 + 0.83 * Math.sin(a), 0.073], relief))
  }
  for (let i = 0; i < 6; i++) {
    const a = 1.15 + i * 0.43
    parts.push(box(0.14, 0.085, 0.05, [-0.04 + 0.32 * Math.cos(a), 1.15 + 0.32 * Math.sin(a), 0.18], p.gold, [0, 0, a - 1]))
  }
  return parts
}

/** Vexilo carmesí con flecos, discos y remate de águila de alas abiertas. */
export function legionStandard(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    cyl(0.055, 0.055, 2.03, [0, 1.015, 0], '#713f12'),
    cyl(0.05, 0.05, 1.18, [0, 1.84, 0], p.gold, [0, 0, Math.PI / 2]),
    box(0.93, 0.85, 0.055, [0, 1.4, 0.07], p.leather),
    box(0.93, 0.06, 0.07, [0, 1, 0.07], p.gold),
    cyl(0.21, 0.21, 0.06, [0, 1.43, 0.115], p.gold, [Math.PI / 2, 0, 0]),
    sphere(0.105, [0, 1.43, 0.14], p.bronze),
    cyl(0.13, 0.06, 0.25, [0, 2.07, 0], p.gold),
    sphere(0.1, [0.04, 2.25, 0], '#fcd34d'),
    cone(0.06, 0.15, [0.16, 2.24, 0], p.bronze, [0, 0, -Math.PI / 2]),
  ]
  for (let i = -4; i <= 4; i++) {
    parts.push(cyl(0.021, 0.036, 0.13, [i * 0.1, 0.91, 0.07], p.gold))
  }
  for (const s of [-1, 1]) {
    parts.push(sphere(0.075, [s * 0.59, 1.84, 0], p.gold))
    parts.push(box(0.045, 0.8, 0.065, [s * 0.43, 1.42, 0.07], p.gold))
    for (let i = 0; i < 4; i++) {
      parts.push(box(0.54 - i * 0.07, 0.075, 0.09, [s * (0.28 - 0.03 * i), 2.24 - 0.07 * i, 0], p.gold, [0, 0, s * 0.45]))
    }
  }
  return parts
}

/** Tres arcadas sustentan un canal de agua flanqueado por pretiles. */
export function aqueduct(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    box(2.72, 0.13, 0.46, [0, 1.46, 0], p.stone),
    box(2.7, 0.07, 0.25, [0, 1.55, 0], '#38bdf8'),
    box(2.72, 0.13, 0.11, [0, 1.58, 0.17], p.marble),
    box(2.72, 0.13, 0.11, [0, 1.58, -0.17], p.marble),
  ]
  for (const x of [-1.26, -0.42, 0.42, 1.26]) {
    parts.push(box(0.27, 0.14, 0.52, [x, 0.07, 0], p.stone))
    parts.push(box(0.18, 0.8, 0.34, [x, 0.52, 0], p.marble))
    parts.push(box(0.24, 0.1, 0.44, [x, 0.9, 0], p.stone))
  }
  for (const x of [-0.84, 0, 0.84]) {
    parts.push(...arcade(x, 0.92, 0.42, 0.17, 0.35, 7, p.marble, p.stone))
  }
  return parts
}

/** Termas en corte: pila de agua, columnata y suelo elevado sobre pilae. */
export function romanBaths(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    box(2.2, 0.09, 1.6, [0, 0.045, 0], p.stone),
    box(2.2, 0.13, 1.6, [0, 0.46, 0], p.marble),
    box(1.81, 0.1, 1.14, [0, 0.57, 0.11], '#22d3ee'),
    box(2.2, 0.17, 0.16, [0, 0.6, 0.72], p.marble),
    box(2.2, 0.17, 0.34, [0, 0.6, -0.63], p.marble),
    box(2.2, 0.15, 0.38, [0, 1.64, -0.6], p.marble),
    box(2.26, 0.08, 0.43, [0, 1.75, -0.6], p.leather),
  ]
  for (const s of [-1, 1]) {
    parts.push(box(0.21, 0.17, 1.12, [s, 0.6, 0.09], p.marble))
  }
  for (const x of [-0.9, -0.3, 0.3, 0.9]) {
    parts.push(cyl(0.083, 0.105, 0.8, [x, 1.06, -0.6], p.marble))
    parts.push(box(0.25, 0.13, 0.25, [x, 1.51, -0.6], p.gold))
    for (const z of [-0.61, 0, 0.61]) {
      parts.push(box(0.18, 0.32, 0.18, [x, 0.24, z], '#b45331'))
    }
  }
  return parts
}

/** Ínsula con tabernas en planta baja, balcones y pisos retranqueados. */
export function insulaBlock(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    box(1.82, 0.56, 1.13, [0, 0.28, 0], '#b45f40'),
    box(1.8, 0.94, 1.1, [0, 1.03, 0], '#f1ce99'),
    box(1.56, 0.45, 0.95, [0, 1.72, 0], '#e6b174'),
    box(1.7, 0.1, 1.09, [0, 1.96, 0], p.leather),
  ]
  for (const x of [-0.59, 0, 0.59]) {
    parts.push(box(0.41, 0.44, 0.06, [x, 0.22, 0.56], '#422718'))
    parts.push(box(0.48, 0.06, 0.32, [x, 0.46, 0.68], p.leather, [0.32, 0, 0]))
  }
  for (const y of [0.56, 1.03, 1.5]) {
    const z = y === 1.5 ? 0.475 : 0.55
    parts.push(box(1.93, 0.065, 1.37, [0, y, 0.06], p.marble))
    for (const x of [-0.63, -0.21, 0.21, 0.63]) {
      parts.push(box(0.18, 0.24, 0.05, [x, y + 0.23, z], p.stone))
      parts.push(box(0.25, 0.04, 0.11, [x, y + 0.1, z + 0.03], p.marble))
    }
  }
  return parts
}

/** Rotonda y pórtico. La linterna se deja abierta en torno al óculo. */
export function romanDome(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    cyl(0.98, 0.98, 0.1, [0, 0.05, 0], p.stone, [0, 0, 0], 24),
    cyl(0.9, 0.9, 0.85, [0, 0.51, 0], '#bc7954', [0, 0, 0], 24),
    cyl(0.95, 0.95, 0.09, [0, 0.93, 0], p.marble, [0, 0, 0], 24),
    box(1.42, 0.14, 0.68, [0, 0.07, 0.98], p.marble),
    box(1.43, 0.12, 0.69, [0, 0.86, 0.98], p.marble),
    box(0.38, 0.65, 0.1, [0, 0.46, 0.88], p.stone),
  ]
  for (const x of [-0.59, -0.35, -0.12, 0.12, 0.35, 0.59]) {
    parts.push(cyl(0.065, 0.08, 0.68, [x, 0.47, 1.2], p.marble))
  }
  for (const s of [-1, 1]) {
    parts.push(box(0.78, 0.085, 0.72, [s * 0.35, 1.03, 0.98], p.marble, [0, 0, -s * 0.38]))
  }
  for (const [bottom, top, y, h] of [[0.89, 0.8, 1.08, 0.22], [0.8, 0.63, 1.29, 0.2], [0.63, 0.43, 1.46, 0.14]]) {
    parts.push(cyl(top, bottom, h, [0, y, 0], '#9ca497', [0, 0, 0], 24))
  }
  parts.push(cyl(0.2, 0.2, 0.025, [0, 1.53, 0], '#292524'))
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7
    parts.push(box(0.26, 0.1, 0.2, [0.31 * Math.cos(a), 1.55, 0.31 * Math.sin(a)], p.steel, [0, -a, 0]))
  }
  return parts
}

/** Ánfora de transporte de terracota, pivote inferior y dos asas huecas. */
export function amphora(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const clay = '#c96b3b'
  const parts = [
    cyl(0.14, 0.048, 0.29, [0, 0.145, 0], clay),
    cyl(0.45, 0.14, 0.76, [0, 0.67, 0], clay),
    cyl(0.46, 0.45, 0.15, [0, 1.12, 0], p.leather),
    cyl(0.18, 0.46, 0.27, [0, 1.33, 0], clay),
    cyl(0.18, 0.18, 0.42, [0, 1.67, 0], clay),
    cyl(0.24, 0.21, 0.1, [0, 1.91, 0], p.leather),
    cyl(0.16, 0.16, 0.025, [0, 1.96, 0], '#422718'),
    cyl(0.425, 0.4, 0.06, [0, 0.94, 0], p.marble),
  ]
  for (const s of [-1, 1]) {
    parts.push(cyl(0.054, 0.054, 0.32, [s * 0.3, 1.78, 0], clay, [0, 0, Math.PI / 2]))
    parts.push(cyl(0.054, 0.054, 0.45, [s * 0.44, 1.57, 0], clay, [0, 0, -s * 0.09]))
    parts.push(cyl(0.054, 0.054, 0.18, [s * 0.38, 1.32, 0], clay, [0, 0, -s * 0.95]))
  }
  return parts
}

/** Nave mercante de vela cuadra, casco alto, cabos y carga de ánforas. */
export function merchantShip(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const wood = '#783b1c'
  const parts = [
    box(1.7, 0.33, 0.61, [0, 0.25, 0], wood),
    box(1.34, 0.14, 0.41, [0, 0.07, 0], '#472818'),
    box(1.86, 0.08, 0.68, [0, 0.42, 0], p.bronze),
    cyl(0.045, 0.065, 1.57, [0, 1.2, 0], wood),
    cyl(0.04, 0.04, 1.75, [0, 1.78, 0.09], wood, [0, 0, Math.PI / 2]),
    box(1.44, 0.39, 0.06, [0, 1.31, 0.27], p.marble),
    box(0.27, 0.11, 0.05, [-0.14, 1.94, 0], p.leather),
  ]
  for (const s of [-1, 1]) {
    parts.push(box(0.72, 0.31, 0.58, [s * 0.93, 0.38, 0], wood, [0, 0, s * 0.64]))
    parts.push(box(0.13, 0.37, 0.53, [s * 1.19, 0.68, 0], wood, [0, 0, -s * 0.26]))
    parts.push(box(1.83, 0.06, 0.05, [0, 0.3, s * 0.31], p.gold))
    parts.push(cyl(0.019, 0.019, 1.68, [s * 0.57, 1.23, -0.12], p.stone, [0, 0, s * 0.75]))
    parts.push(box(1.44, 0.33, 0.065, [0, 1.31 + s * 0.32, 0.19], p.marble, [-s * 0.5, 0, 0]))
    parts.push(box(0.08, 0.4, 0.07, [s * 0.59, 1.31, 0.28], p.leather))
    for (const x of [0.29, 0.57]) {
      parts.push(sphere(0.12, [s * x, 0.53, 0.16], '#d97745'))
      parts.push(cyl(0.05, 0.055, 0.14, [s * x, 0.68, 0.16], '#d97745'))
    }
  }
  return parts
}

/** Molino pompeyano de reloj de arena con tolva, meta y brazos de madera. */
export function millstone(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    cyl(0.82, 0.85, 0.24, [0, 0.12, 0], p.stone, [0, 0, 0], 18),
    cyl(0.73, 0.73, 0.09, [0, 0.25, 0], p.marble),
    cone(0.52, 0.95, [0, 0.76, 0], '#78716c'),
    cyl(0.29, 0.64, 0.51, [0, 0.67, 0], p.stone),
    cyl(0.33, 0.33, 0.18, [0, 1, 0], '#78716c'),
    cyl(0.65, 0.29, 0.53, [0, 1.34, 0], p.stone),
    cyl(0.54, 0.54, 0.03, [0, 1.61, 0], '#292524'),
  ]
  for (const s of [-1, 1]) {
    parts.push(box(0.19, 0.27, 0.31, [s * 0.35, 1, 0], '#a8a29e'))
    parts.push(box(0.87, 0.11, 0.13, [s * 0.8, 1, 0], '#854d24'))
  }
  return parts
}

/** Lucerna con depósito, orificio de llenado, asa y mecha encendida. */
export function oilLamp(palette: Partial<RomanPalette> = {}): Part[] {
  const p = { ...DEFAULT_ROMAN_PALETTE, ...palette }
  const parts = [
    cyl(0.63, 0.4, 0.29, [0, 0.15, 0], p.bronze, [0, 0, 0], 20),
    cyl(0.43, 0.63, 0.15, [0, 0.37, 0], p.gold, [0, 0, 0], 20),
    cyl(0.34, 0.34, 0.045, [0, 0.45, 0], p.bronze),
    cyl(0.14, 0.14, 0.04, [0, 0.47, 0], '#292524'),
    cyl(0.16, 0.27, 0.61, [0.72, 0.26, 0], p.bronze, [0, 0, -Math.PI / 2]),
    cyl(0.13, 0.13, 0.06, [0.92, 0.42, 0], p.stone),
    cyl(0.04, 0.04, 0.18, [0.92, 0.5, 0], '#292524'),
    sphere(0.13, [0.92, 0.65, 0], '#fb923c'),
    cone(0.13, 0.39, [0.89, 0.83, 0], '#fbbf24', [0, 0, 0.16]),
    sphere(0.078, [0.92, 0.66, 0.08], '#fffbcc'),
  ]
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    parts.push(box(0.09, 0.16, 0.12, [-0.72 + 0.22 * Math.cos(a), 0.37 + 0.22 * Math.sin(a), 0], p.bronze, [0, 0, a]))
  }
  return parts
}
