import type { Part } from '@mus3o/shared'
import { box, cyl, sphere, cone } from './partHelper'

/**
 * Modelos procedurales detallados para el palacio de Biología Celular.
 */

export interface BioPalette {
  primary: string
  accent: string
  membrane: string
  nucleic: string
  protein: string
}

const DEFAULT_BIO_PALETTE: BioPalette = {
  primary: '#10b981',
  accent: '#f59e0b',
  membrane: '#ec4899',
  nucleic: '#3b82f6',
  protein: '#8b5cf6',
}

/** 1. Bicapa Fosfolipídica (Cabezas polares hidrófilas y colas apolares) */
export function phospholipidBilayer(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []

  // Capa exterior de cabezas de fosfato (6 esferas superiores)
  const xs = [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0]
  for (const x of xs) {
    parts.push(sphere(0.16, [x, 0.8, 0], p.membrane))
    // Colas de ácidos grasos superiores
    parts.push(cyl(0.03, 0.03, 0.35, [x - 0.05, 0.52, 0], '#fb7185'))
    parts.push(cyl(0.03, 0.03, 0.35, [x + 0.05, 0.52, 0], '#fb7185'))
  }

  // Capa interior de cabezas de fosfato (6 esferas inferiores)
  for (const x of xs) {
    parts.push(sphere(0.16, [x, 0.16, 0], p.membrane))
    // Colas de ácidos grasos inferiores
    parts.push(cyl(0.03, 0.03, 0.35, [x - 0.05, 0.44, 0], '#fb7185'))
    parts.push(cyl(0.03, 0.03, 0.35, [x + 0.05, 0.44, 0], '#fb7185'))
  }

  // Molécula de colesterol intercalada estabilizadora
  parts.push(box(0.12, 0.45, 0.12, [0, 0.48, 0.12], p.accent))

  return parts
}

/** 2. Proteínas de Canal (Poro transmembrana cilíndrico formado por hélices alfa) */
export function proteinChannel(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Subunidad proteica alfa-hélice 1
    cyl(0.22, 0.22, 1.3, [-0.45, 0.65, 0], p.protein),
    // Subunidad proteica alfa-hélice 2
    cyl(0.22, 0.22, 1.3, [0.45, 0.65, 0], p.protein),
    // Subunidad proteica alfa-hélice 3 (posterior)
    cyl(0.22, 0.22, 1.3, [0, 0.65, -0.45], p.protein),
    // Subunidad proteica alfa-hélice 4 (anterior)
    cyl(0.22, 0.22, 1.3, [0, 0.65, 0.45], p.protein),
    // Filtro de selectividad iónica interior del poro
    cyl(0.2, 0.2, 0.2, [0, 0.65, 0], p.accent),
    // Ión en tránsito atravesando el canal
    sphere(0.12, [0, 0.95, 0], p.primary),
    // Membrana soporte circundante
    box(1.8, 0.2, 0.6, [0, 0.65, 0], p.membrane),
  ]
}

/** 3. Bomba Sodio-Potasio (Proteína transportadora con bolsillo ATP e iones) */
export function sodiumPotassiumPump(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Subunidad alfa catalítica (lóbulo izquierdo)
    cyl(0.35, 0.35, 1.1, [-0.3, 0.6, 0], p.protein),
    // Subunidad alfa catalítica (lóbulo derecho)
    cyl(0.35, 0.35, 1.1, [0.3, 0.6, 0], p.protein),
    // Sitio de unión a ATP intracelular
    box(0.4, 0.25, 0.35, [0, 0.15, 0.2], p.accent),
    // Molécula de ATP unida
    sphere(0.14, [0, 0.15, 0.38], '#fbbf24'),
    // 3 Iones de Sodio (Na+)
    sphere(0.09, [-0.2, 0.7, 0.15], '#38bdf8'),
    sphere(0.09, [0, 0.75, 0.15], '#38bdf8'),
    sphere(0.09, [0.2, 0.7, 0.15], '#38bdf8'),
    // 2 Iones de Potasio (K+)
    sphere(0.11, [-0.15, 0.85, -0.15], '#f43f5e'),
    sphere(0.11, [0.15, 0.85, -0.15], '#f43f5e'),
  ]
}

/** 4. ATP Sintasa (Complejo rotatorio con F0 membrana, estátor y cabeza catalítica F1) */
export function atpSynthase(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Anillo rotor F0 inserto en la membrana
    cyl(0.5, 0.5, 0.35, [0, 0.2, 0], p.protein, [0, 0, 0], 16),
    // Eje central rotatorio (subunidad gamma)
    cyl(0.12, 0.12, 0.75, [0, 0.65, 0], p.accent),
    // Brazo estátor lateral fijo
    cyl(0.08, 0.08, 1.2, [0.48, 0.65, 0], p.membrane),
    // Cabeza catalítica hexamérica F1
    cyl(0.55, 0.45, 0.55, [0, 1.1, 0], p.protein, [0, 0, 0], 6),
    // Molécula de ADP + Pi entrando
    sphere(0.12, [-0.45, 1.1, 0.2], '#38bdf8'),
    // Molécula de ATP sintetizada saliendo
    sphere(0.15, [0.45, 1.25, 0.2], '#fbbf24'),
    // Flujo de protones H+ motriz
    sphere(0.06, [0, 0.05, 0.3], '#00ffcc'),
  ]
}

/** 5. Ciclo de Krebs (Anillo metabólico con intermediarios de citrato y descarboxilaciones) */
export function krebsCycle(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Anillo metabólico circular
    cyl(0.8, 0.8, 0.08, [0, 0.5, 0], p.primary, [Math.PI / 2, 0, 0], 24),
    // Núcleo central de la matriz
    sphere(0.22, [0, 0.5, 0], '#047857'),
    // 6 Intermediarios clave en el anillo (Citrato, Isocitrato, alfa-Cetoglutarato, Succinato, Malato, Oxalacetato)
    sphere(0.14, [0, 1.3, 0], p.accent),
    sphere(0.14, [0.7, 0.9, 0], p.protein),
    sphere(0.14, [0.7, 0.1, 0], p.accent),
    sphere(0.14, [0, -0.3, 0], p.protein),
    sphere(0.14, [-0.7, 0.1, 0], p.accent),
    sphere(0.14, [-0.7, 0.9, 0], p.protein),
    // Liberación de CO2
    sphere(0.09, [0.95, 0.5, 0], '#94a3b8'),
    // Producción energética de NADH
    sphere(0.12, [-0.95, 0.5, 0], '#38bdf8'),
  ]
}

/** 6. Crestas Mitocondriales (Pliegues de membrana interna con espacio intermembrana) */
export function cristaeMitochondria(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Membrana mitocondrial externa lisa
    cyl(0.75, 0.75, 1.6, [0, 0.8, 0], '#047857', [0, 0, 0], 16),
    // Pliegue interno de cresta 1 (lámina transversal)
    box(0.9, 0.12, 0.6, [0.15, 0.45, 0], p.primary),
    // Pliegue interno de cresta 2 (lámina transversal opuesta)
    box(0.9, 0.12, 0.6, [-0.15, 0.8, 0], p.primary),
    // Pliegue interno de cresta 3
    box(0.9, 0.12, 0.6, [0.15, 1.15, 0], p.primary),
    // Complejos de la cadena de transporte de electrones en las crestas
    sphere(0.08, [0.4, 0.55, 0.2], p.accent),
    sphere(0.08, [-0.4, 0.9, 0.2], p.accent),
    sphere(0.08, [0.4, 1.25, 0.2], p.accent),
  ]
}

/** 7. Doble Hélice de ADN (Hebra bicatenaria en espiral con peldaños de pares de bases) */
export function dnaDoubleHelix(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []

  // Esqueleto azúcar-fosfato y pares de bases peldaño a peldaño
  const steps = 7
  for (let i = 0; i < steps; i++) {
    const y = 0.2 + i * 0.22
    const angle = i * 0.55
    const r = 0.5
    const x1 = Math.cos(angle) * r
    const z1 = Math.sin(angle) * r
    const x2 = -x1
    const z2 = -z1

    // Esfera hebra 1
    parts.push(sphere(0.1, [x1, y, z1], p.nucleic))
    // Esfera hebra 2
    parts.push(sphere(0.1, [x2, y, z2], p.nucleic))
    // Peldaño conector de bases nitrogenadas (A-T o G-C)
    const baseColor = i % 2 === 0 ? p.primary : p.accent
    parts.push(box(0.8, 0.06, 0.06, [0, y, 0], baseColor, [0, -angle, 0]))
  }

  return parts
}

/** 8. ARN Mensajero y Transcripción (Burbuja de transcripción con ARN Polimerasa) */
export function mrnaTranscription(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Complejo enzimático ARN Polimerasa
    sphere(0.55, [0, 0.7, 0], p.protein),
    // Hebra molde de ADN ingresando
    cyl(0.05, 0.05, 1.6, [-0.6, 0.7, 0], p.nucleic, [0, 0, Math.PI / 2]),
    // Hebra no molde de ADN saliendo
    cyl(0.05, 0.05, 1.6, [-0.6, 0.9, 0], p.nucleic, [0, 0, Math.PI / 2]),
    // Hebra recién sintetizada de ARNm monocatenario
    cyl(0.04, 0.04, 1.1, [0.35, 0.55, 0.3], p.accent, [0.4, 0.4, 0]),
    // Nucleótidos entrantes de ARN
    sphere(0.08, [0, 1.25, 0.2], p.accent),
    sphere(0.08, [-0.15, 1.15, 0.2], p.primary),
  ]
}

/** 9. Ribosomas y Traducción (Subunidad mayor y menor ensambladas sobre el ARNm con péptido) */
export function ribosomeTranslation(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  return [
    // Subunidad ribosomal menor (30S/40S base)
    cyl(0.45, 0.4, 0.35, [0, 0.25, 0], p.protein),
    // Hendidura de paso de la cinta de ARNm
    box(1.5, 0.04, 0.12, [0, 0.46, 0], p.accent),
    // Subunidad ribosomal mayor (50S/60S superior)
    sphere(0.65, [0, 0.95, 0], p.protein),
    // Molécula adaptadora de ARNt en el sitio P
    box(0.12, 0.3, 0.12, [0, 0.7, 0.2], p.nucleic),
    // Cadena polipeptídica naciente de aminoácidos (cadena de perlas)
    sphere(0.09, [0, 1.45, 0], p.primary),
    sphere(0.09, [0.1, 1.6, 0], p.primary),
    sphere(0.09, [0.05, 1.75, 0], p.accent),
  ]
}

/** Filamentos en cualquier dirección: el eje local de un cilindro es Y. */
function filament(a: Part['pos'], b: Part['pos'], radius: number, color: string): Part {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const dz = b[2] - a[2]
  const center: Part['pos'] = [a[0] + dx / 2, a[1] + dy / 2, a[2] + dz / 2]
  return cyl(radius, radius, Math.hypot(dx, dy, dz) + radius, center, color,
    [Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz))], 8)
}

/** Corte de una acuaporina: estrechamiento central y agua en fila india. */
export function aquaporin(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []
  for (const side of [-1, 1]) {
    for (const y of [0.58, 1.2]) {
      parts.push(box(0.66, 0.14, 0.8, [side * 0.84, y, 0], p.membrane))
    }
    for (const z of [-0.16, 0.16]) {
      const waist: Part['pos'] = [side * 0.31, 0.89, z]
      parts.push(filament([side * 0.57, 0.31, z], waist, 0.18, p.protein))
      parts.push(filament(waist, [side * 0.57, 1.47, z], 0.18, p.protein))
    }
    parts.push(sphere(0.1, [side * 0.27, 0.89, 0.3], p.accent))
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.15 + i * 0.37
    parts.push(sphere(0.105, [0, y, 0], '#0ea5e9'))
    for (const x of [-0.08, 0.08]) {
      parts.push(sphere(0.055, [x, y + (i < 2 ? 0.08 : -0.08), 0.04], '#e0f2fe'))
    }
  }
  return parts
}

/** Cadena respiratoria: I, III y IV bombean protones; II no. */
export function electronChain(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts = [
    box(2.4, 0.1, 0.44, [0, 0.58, 0], p.membrane),
    box(2.4, 0.1, 0.44, [0, 0.87, 0], p.membrane),
    box(0.33, 0.52, 0.42, [-1, 0.3, 0], p.protein),
    sphere(0.16, [-0.04, 0.72, 0.24], p.accent),
    sphere(0.14, [0.63, 1.11, 0.16], p.accent),
  ]
  for (const [i, x] of [-0.87, -0.36, 0.31, 0.94].entries()) {
    const color = i % 2 ? p.primary : p.protein
    parts.push(cyl(0.19, 0.22, 0.56, [x, 0.72, 0], color))
    parts.push(sphere(0.19, [x, i === 1 ? 0.4 : 0.98, 0], color))
    if (i === 1) continue
    parts.push(cyl(0.03, 0.03, 0.7, [x, 0.95, 0.26], '#67e8f9'))
    parts.push(cone(0.09, 0.16, [x, 1.35, 0.26], '#67e8f9'))
    parts.push(sphere(0.085, [x, 1.55, 0.26], '#0891b2'))
  }
  return parts
}

/** Dos anillos octogonales abiertos y cesta nuclear vista de lado. */
export function nuclearPore(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = [sphere(0.2, [0, 1.48, 0], p.nucleic)]
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const x = 0.68 * Math.cos(a)
    const z = 0.68 * Math.sin(a)
    for (const y of [0.81, 1.19]) {
      parts.push(box(0.39, 0.2, 0.58, [x, y, z], p.protein, [0, -a, 0]))
    }
    parts.push(cyl(0.15, 0.15, 0.27, [x, 1, z], p.membrane))
    parts.push(filament([x, 0.8, z], [x * 0.4, 0.13, z * 0.4], 0.04, p.primary))
  }
  for (const side of [-1, 1]) {
    parts.push(box(0.62, 0.07, 0.08, [0, 0.13, side * 0.24], p.accent))
    parts.push(box(0.08, 0.07, 0.52, [side * 0.24, 0.13, 0], p.accent))
  }
  return parts
}

/** Retículo rugoso: cisternas comunicadas y ribosomas en la cara citosólica. */
export function roughER(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []
  for (let i = 0; i < 4; i++) {
    const y = 0.15 + i * 0.39
    const side = i % 2 ? -1 : 1
    parts.push(box(1.64, 0.16, 0.86, [0, y, 0], p.primary))
    parts.push(box(1.52, 0.06, 0.88, [0, y, 0], '#99f6e4'))
    if (i < 3) parts.push(box(0.16, 0.4, 0.85, [0.74 * side, y + 0.19, 0], p.primary))
    for (let j = 0; j < 5; j++) {
      parts.push(sphere(0.09, [side * (j * 0.29 - 0.66), y + 0.13, j % 2 ? 0.37 : 0.13], p.protein))
    }
  }
  return parts
}

/** Golgi: sacos curvos con bordes dilatados y vesículas de gemación. */
export function golgiStack(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []
  for (const [i, color] of [p.primary, '#2dd4bf', '#60a5fa', p.nucleic, p.protein].entries()) {
    const y = 0.08 + 0.25 * i
    const w = 0.52 - Math.abs(2 - i) * 0.07
    parts.push(box(2 * w, 0.13, 0.68, [0, y, 0], color))
    for (const s of [-1, 1]) {
      parts.push(box(0.43, 0.13, 0.66, [s * (w + 0.16), y + 0.08, 0], color, [0, 0, s * 0.43]))
      parts.push(cyl(0.11, 0.11, 0.65, [s * (w + 0.35), y + 0.17, 0], color, [Math.PI / 2, 0, 0]))
    }
    parts.push(sphere(0.1, [i % 2 ? -1.09 : 1.09, y + 0.31, 0.19], color))
  }
  return parts
}

/** Vesícula recubierta aún unida a la membrana por un cuello estrecho. */
export function transportVesicle(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts = [
    cyl(0.95, 0.95, 0.12, [0, 0.06, 0], p.membrane),
    cyl(0.14, 0.48, 0.32, [0, 0.27, 0], p.membrane),
    cyl(0.2, 0.2, 0.13, [0, 0.42, 0], p.accent),
    sphere(0.58, [0, 0.99, 0], p.membrane),
  ]
  for (const row of [-1, 0, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = (i + row / 2) * Math.PI / 4
      const r = row ? 0.43 : 0.58
      parts.push(sphere(0.14, [r * Math.cos(a), 0.99 + row * 0.36, r * Math.sin(a)], p.protein, 6, 4))
    }
  }
  parts.push(sphere(0.15, [0, 1.57, 0], p.protein, 6, 4))
  return parts
}

/** Lisosoma en sección: enzimas y cadena que se fragmenta en el lumen. */
export function lysosome(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts = [
    cyl(0.85, 0.85, 0.45, [0, 0.85, 0], p.membrane, [Math.PI / 2, 0, 0], 24),
    cyl(0.75, 0.75, 0.48, [0, 0.85, 0], '#fde68a', [Math.PI / 2, 0, 0], 24),
  ]
  for (const [x, y] of [[-0.36, 1.18], [0.38, 1.05], [-0.13, 0.48]]) {
    parts.push(sphere(0.15, [x, y, 0.27], p.protein))
    parts.push(sphere(0.09, [x + 0.13, y + 0.09, 0.29], p.primary))
  }
  for (const [x, y] of [[-0.55, 0.7], [-0.4, 0.8], [-0.24, 0.74], [-0.08, 0.84], [0.24, 0.63], [0.51, 0.75]]) {
    parts.push(sphere(0.09, [x, y, 0.31], p.nucleic))
  }
  return parts
}

/** Un cromosoma duplicado: dos cromátidas hermanas y centrómero común. */
export function chromosomePair(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts = [sphere(0.2, [0, 1.1, 0], p.accent)]
  for (const s of [-1, 1]) {
    const waist: Part['pos'] = [s * 0.13, 1.1, 0]
    for (const [x, y] of [[0.49, 0.18], [0.43, 1.77]]) {
      const tip: Part['pos'] = [s * x, y, 0]
      parts.push(filament(waist, tip, 0.155, p.nucleic))
      parts.push(sphere(0.16, tip, p.protein))
      for (const t of [0.4, 0.65]) {
        parts.push(sphere(0.17, [s * (0.13 + (x - 0.13) * t), 1.1 + (y - 1.1) * t, 0], p.nucleic))
      }
    }
    parts.push(sphere(0.105, [s * 0.21, 1.1, 0.08], p.accent))
  }
  return parts
}

/** Huso mitótico bipolar con cromosomas alineados en la placa ecuatorial. */
export function spindle(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []
  for (const s of [-1, 1]) {
    const pole: Part['pos'] = [s * 1.1, 0.9, 0]
    parts.push(sphere(0.14, pole, p.accent))
    for (const y of [0.38, 0.9, 1.42]) {
      parts.push(filament(pole, [s * 0.07, y, 0], 0.032, p.primary))
      parts.push(filament([s * 0.15, y - 0.19, 0], [0, y, 0], 0.06, p.nucleic))
      parts.push(filament([0, y, 0], [s * 0.15, y + 0.19, 0], 0.06, p.nucleic))
      parts.push(sphere(0.05, [s * 0.07, y, 0.045], p.protein))
    }
    for (const y of [0.11, 1.69]) {
      parts.push(filament(pole, [0, y, -0.15], 0.026, '#5eead4'))
    }
  }
  return parts
}

/** Citocinesis: dos lóbulos y anillo contráctil en el ecuador. */
export function cleavageFurrow(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts = [cyl(0.34, 0.34, 0.39, [0, 0.66, 0], p.membrane, [0, 0, Math.PI / 2])]
  for (const s of [-1, 1]) {
    parts.push(sphere(0.66, [s * 0.68, 0.66, 0], p.membrane))
    parts.push(sphere(0.27, [s * 0.76, 0.68, 0.5], p.nucleic))
    parts.push(sphere(0.09, [s * 0.84, 0.71, 0.72], p.protein))
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    parts.push(box(0.12, 0.1, 0.21, [0, 0.66 + 0.35 * Math.cos(a), 0.35 * Math.sin(a)], p.accent, [a, 0, 0]))
  }
  return parts
}

/** Octámero de histonas rodeado por ~1,65 vueltas de ADN. */
export function nucleosome(palette: Partial<BioPalette> = {}): Part[] {
  const p = { ...DEFAULT_BIO_PALETTE, ...palette }
  const parts: Part[] = []
  for (const y of [0.39, 0.91]) {
    for (const [i, color] of [p.primary, p.protein, p.membrane, p.accent].entries()) {
      const a = i * Math.PI / 2 + (y > 0.65 ? Math.PI : 0)
      parts.push(sphere(0.31, [0.36 * Math.cos(a), y, 0.36 * Math.sin(a)], color))
    }
  }
  let previous: Part['pos'] = [-1.18, 0.07, 0.08]
  for (let i = 0; i <= 28; i++) {
    const a = 2.65 - i * 1.65 * Math.PI / 14
    const point: Part['pos'] = [0.69 * Math.cos(a), 0.16 + i * 0.035, 0.69 * Math.sin(a)]
    parts.push(filament(previous, point, 0.077, p.nucleic))
    previous = point
  }
  parts.push(filament(previous, [-0.71, 1.25, -0.81], 0.077, p.nucleic))
  return parts
}
