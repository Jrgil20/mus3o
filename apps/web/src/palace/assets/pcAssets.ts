import type { Part } from '@mus3o/shared'
import { box, cyl, sphere, cone } from './partHelper'

/**
 * Biblioteca modular de componentes y periféricos de PC procedurales.
 * Construye modelos 3D detallados a partir de partes ortogonales, cilíndricas y esféricas
 * totalmente conformes con PartSchema.
 */

export interface PcPalette {
  pcb: string
  accent: string
  gold: string
  chip: string
  metal: string
  led: string
}

const DEFAULT_PC_PALETTE: PcPalette = {
  pcb: '#064e3b',
  accent: '#00ffcc',
  gold: '#ffd700',
  chip: '#18181b',
  metal: '#475569',
  led: '#38bdf8',
}

/** 1. Módulo de Memoria RAM (DIMM DDR con disipador, muesca y pines dorados) */
export function ramStick(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // PCB base verde/oscuro
    box(2.4, 0.65, 0.05, [0, 0.32, 0], p.pcb),
    // Pines de contacto dorados en el borde inferior
    box(2.2, 0.08, 0.06, [0, 0.04, 0], p.gold),
    // Muesca de centrado (key notch)
    box(0.08, 0.14, 0.08, [0.1, 0.05, 0], '#09090b'),
    // Chips de memoria DRAM BGA (4 módulos frontales)
    box(0.32, 0.32, 0.07, [-0.8, 0.35, 0.03], p.chip),
    box(0.32, 0.32, 0.07, [-0.3, 0.35, 0.03], p.chip),
    box(0.32, 0.32, 0.07, [0.3, 0.35, 0.03], p.chip),
    box(0.32, 0.32, 0.07, [0.8, 0.35, 0.03], p.chip),
    // Chip SPD EEPROM
    box(0.12, 0.12, 0.06, [-1.02, 0.35, 0.03], p.chip),
    // Disipador de calor superior anodizado (heat spreader)
    box(2.35, 0.22, 0.08, [0, 0.54, 0], p.accent),
    // Aleta / ranura de ventilación superior
    box(2.1, 0.04, 0.1, [0, 0.64, 0], p.metal),
    // Muescas laterales de fijación al slot
    box(0.06, 0.12, 0.06, [-1.2, 0.35, 0], '#09090b'),
    box(0.06, 0.12, 0.06, [1.2, 0.35, 0], '#09090b'),
  ]
}

/** 2. Unidad Aritmético-Lógica (ALU con die central, buses de datos y flags) */
export function aluChip(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Sustrato cerámico / PCB del procesador
    box(1.7, 0.08, 1.7, [0, 0.04, 0], p.pcb),
    // Matriz de pines de conexión perimetrales dorados
    box(1.8, 0.04, 1.8, [0, 0.01, 0], p.gold),
    // Difusor de calor metálico del die (IHS)
    box(1.1, 0.12, 1.1, [0, 0.12, 0], p.metal),
    // Núcleo aritmético central serigrafiado
    box(0.65, 0.04, 0.65, [0, 0.19, 0], p.accent),
    // Bus A de operandos (entrada izquierda)
    box(0.4, 0.05, 0.12, [-0.65, 0.11, -0.2], p.gold),
    box(0.4, 0.05, 0.12, [-0.65, 0.11, 0.2], p.gold),
    // Bus B de operandos (entrada derecha)
    box(0.4, 0.05, 0.12, [0.65, 0.11, -0.2], p.gold),
    box(0.4, 0.05, 0.12, [0.65, 0.11, 0.2], p.gold),
    // Bus de salida de Resultados (frontal)
    box(0.5, 0.05, 0.35, [0, 0.11, 0.68], p.accent),
    // Indicadores LED de Flags (Zero, Carry, Negative, Overflow)
    sphere(0.05, [-0.25, 0.22, -0.4], '#10b981'),
    sphere(0.05, [-0.08, 0.22, -0.4], '#fbbf24'),
    sphere(0.05, [0.08, 0.22, -0.4], '#ef4444'),
    sphere(0.05, [0.25, 0.22, -0.4], p.led),
  ]
}

/** 3. Unidad de Control (UC / Decodificador con cristal de cuarzo y microcódigo) */
export function controlUnit(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Base de la placa de control
    box(1.6, 0.08, 1.6, [0, 0.04, 0], '#0f172a'),
    // Chip decodificador de instrucciones
    box(0.85, 0.14, 0.85, [0, 0.13, 0], p.chip),
    // Núcleo decodificador
    box(0.5, 0.04, 0.5, [0, 0.21, 0], p.accent),
    // Oscilador de sincronismo de fases
    cyl(0.09, 0.09, 0.45, [0.55, 0.14, -0.45], p.metal, [0, 0, Math.PI / 2]),
    // Módulo ROM de microcódigo
    box(0.35, 0.1, 0.55, [-0.52, 0.12, -0.25], p.chip),
    // Líneas de bus de microórdenes (4 ramales luminosos)
    box(0.08, 0.03, 0.6, [-0.5, 0.09, 0.4], '#3b82f6'),
    box(0.08, 0.03, 0.6, [-0.2, 0.09, 0.4], p.accent),
    box(0.08, 0.03, 0.6, [0.2, 0.09, 0.4], '#f59e0b'),
    box(0.08, 0.03, 0.6, [0.5, 0.09, 0.4], '#10b981'),
    // Sensores de estado del ciclo de instrucción (Fetch / Decode / Exec)
    sphere(0.06, [-0.3, 0.19, 0], '#00ffcc'),
    sphere(0.06, [0, 0.19, 0.3], '#38bdf8'),
    sphere(0.06, [0.3, 0.19, 0], '#818cf8'),
  ]
}

/** 4. Banco de Registros de Trabajo (AX, BX, PC, SP con flip-flops y bus) */
export function registerFile(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Chasis / backplane del banco de registros
    box(1.9, 0.12, 0.8, [0, 0.06, 0], '#18181b'),
    // 4 Celdas de registros (PC, IR, AX, BX)
    box(0.34, 0.48, 0.42, [-0.65, 0.32, 0], '#1e3a8a'),
    box(0.34, 0.48, 0.42, [-0.22, 0.32, 0], '#1e3a8a'),
    box(0.34, 0.48, 0.42, [0.22, 0.32, 0], '#1e3a8a'),
    box(0.34, 0.48, 0.42, [0.65, 0.32, 0], '#1e3a8a'),
    // Displays de estado binario sobre cada registro
    box(0.26, 0.06, 0.12, [-0.65, 0.58, 0], p.accent),
    box(0.26, 0.06, 0.12, [-0.22, 0.58, 0], p.led),
    box(0.26, 0.06, 0.12, [0.22, 0.58, 0], '#3b82f6'),
    box(0.26, 0.06, 0.12, [0.65, 0.58, 0], '#10b981'),
    // Riel del multiplexor de lectura/escritura frontal
    box(1.7, 0.06, 0.08, [0, 0.15, 0.28], p.gold),
    // Línea de señal de reloj compartida posterior
    cyl(0.03, 0.03, 1.7, [0, 0.15, -0.28], p.metal, [0, 0, Math.PI / 2]),
  ]
}

/** 5. Reloj del Sistema (Oscilador de cuarzo encapsulado en metal con aura de pulso) */
export function systemClock(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Base de montaje del cristal
    box(0.9, 0.08, 0.9, [0, 0.04, 0], '#1e293b'),
    // Cuerpo metálico del cristal de cuarzo
    cyl(0.35, 0.35, 0.75, [0, 0.45, 0], p.metal),
    // Domo superior metálico
    sphere(0.35, [0, 0.82, 0], '#94a3b8'),
    // Banda resonadora central
    cyl(0.38, 0.38, 0.08, [0, 0.45, 0], p.gold),
    // Anillo exterior de emisión de pulsos
    cyl(0.55, 0.55, 0.04, [0, 0.45, 0], p.accent),
    // 2 Pines de soldadura dorados inferiores
    cyl(0.03, 0.03, 0.25, [-0.22, -0.06, 0], p.gold),
    cyl(0.03, 0.03, 0.25, [0.22, -0.06, 0], p.gold),
    // Nodo central de alta frecuencia
    sphere(0.08, [0, 0.45, 0], p.led),
  ]
}

/** 6. Caché L1 (Matriz SRAM ultra veloz con array de etiquetas y hit/miss) */
export function cacheL1(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Bloque maestro de celdas SRAM estáticas
    box(1.4, 0.25, 1.3, [0, 0.12, 0], '#0369a1'),
    // Unidad comparadora de etiquetas (Tag Directory)
    box(0.45, 0.32, 1.1, [-0.42, 0.16, 0], '#0284c7'),
    // Banco de datos L1 Data Cache
    box(0.55, 0.28, 0.5, [0.32, 0.16, -0.28], '#38bdf8'),
    // Banco de instrucciones L1 Instruction Cache
    box(0.55, 0.28, 0.5, [0.32, 0.16, 0.28], p.accent),
    // Indicador Cache Hit (Verde esmeralda)
    sphere(0.07, [-0.42, 0.35, -0.25], '#10b981'),
    // Indicador Cache Miss (Rojo rubí)
    sphere(0.07, [-0.42, 0.35, 0.25], '#ef4444'),
    // Puente dorado de interconexión con el núcleo
    box(1.2, 0.04, 0.12, [0, 0.26, 0.52], p.gold),
  ]
}

/** 7. Almacenamiento NVMe (Unidad M.2 2280 con conector PCIe, controlador y NAND) */
export function nvmeSsd(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // PCB formato M.2 2280
    box(0.75, 0.05, 2.2, [0, 0.02, 0], p.pcb),
    // Conector dorado PCIe notch M-Key
    box(0.62, 0.06, 0.24, [0, 0.03, -0.98], p.gold),
    // Controlador Flash con heatspreader de grafeno
    box(0.48, 0.1, 0.48, [0, 0.09, -0.4], '#27272a'),
    // Chip de DRAM Caché
    box(0.28, 0.08, 0.28, [0, 0.08, 0.02], p.chip),
    // 2 Módulos 3D NAND Flash apilados
    box(0.55, 0.1, 0.55, [0, 0.09, 0.48], p.chip),
    box(0.55, 0.1, 0.55, [0, 0.09, 1.1], p.chip),
    // Muesca de tornillo semicircular de anclaje a la placa
    box(0.14, 0.06, 0.1, [0, 0.02, 1.12], p.metal),
    // LED de actividad de lectura/escritura
    sphere(0.04, [-0.22, 0.08, -0.4], p.accent),
  ]
}

/** 8. Bus de Datos (Autopista paralela de bits con conectores y pulsos) */
export function dataBus(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Cinta bus plana conductora
    box(1.8, 0.04, 0.8, [0, 0.02, 0], '#1e293b'),
    // Conector terminal izquierdo
    box(0.18, 0.24, 0.86, [-0.85, 0.12, 0], '#0f172a'),
    // Conector terminal derecho
    box(0.18, 0.24, 0.86, [0.85, 0.12, 0], '#0f172a'),
    // 8 Pistas paralelas de transporte de datos
    box(1.6, 0.05, 0.05, [0, 0.05, -0.32], p.accent),
    box(1.6, 0.05, 0.05, [0, 0.05, -0.22], p.led),
    box(1.6, 0.05, 0.05, [0, 0.05, -0.12], p.accent),
    box(1.6, 0.05, 0.05, [0, 0.05, -0.02], p.led),
    box(1.6, 0.05, 0.05, [0, 0.05, 0.08], p.accent),
    box(1.6, 0.05, 0.05, [0, 0.05, 0.18], p.led),
    box(1.6, 0.05, 0.05, [0, 0.05, 0.28], p.accent),
    // Paquetes de datos viajando (fotones de transmisión)
    sphere(0.05, [-0.3, 0.08, -0.22], p.gold),
    sphere(0.05, [0.2, 0.08, 0.08], p.gold),
  ]
}

/** 9. Bus de Direcciones (Backbone de direccionamiento de memoria y decodificador) */
export function addressBus(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Troncal del bus de direcciones
    box(1.7, 0.06, 0.9, [0, 0.03, 0], '#0f172a'),
    // Decodificador de direcciones de memoria A
    box(0.32, 0.12, 0.6, [-0.45, 0.1, 0], '#1e3a8a'),
    // Decodificador de direcciones de memoria B
    box(0.32, 0.12, 0.6, [0.45, 0.1, 0], '#1e3a8a'),
    // Pistas doradas maestras de direccionamiento
    box(1.5, 0.04, 0.06, [0, 0.07, -0.25], p.gold),
    box(1.5, 0.04, 0.06, [0, 0.07, 0], p.gold),
    box(1.5, 0.04, 0.06, [0, 0.07, 0.25], p.gold),
    // Nodos de selección de banco de memoria
    sphere(0.06, [-0.45, 0.18, -0.2], '#fbbf24'),
    sphere(0.06, [-0.45, 0.18, 0.2], '#fbbf24'),
    sphere(0.06, [0.45, 0.18, -0.2], '#fbbf24'),
    sphere(0.06, [0.45, 0.18, 0.2], '#fbbf24'),
    // Conector de cabecera
    box(0.14, 0.2, 0.8, [0.8, 0.12, 0], p.metal),
  ]
}

/** 10. Bus de Control (Líneas de control READ, WRITE, INTERRUPT y CLOCK) */
export function controlBus(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Placa base de líneas de control
    box(1.6, 0.06, 1.1, [0, 0.03, 0], '#18181b'),
    // Línea READ (Verde lectura)
    box(1.3, 0.05, 0.08, [0, 0.06, -0.36], '#10b981'),
    // Línea WRITE (Rojo escritura)
    box(1.3, 0.05, 0.08, [0, 0.06, -0.12], '#ef4444'),
    // Línea INTERRUPT (Ámbar interrupción)
    box(1.3, 0.05, 0.08, [0, 0.06, 0.12], '#f59e0b'),
    // Línea CLOCK (Azul pulso reloj)
    box(1.3, 0.05, 0.08, [0, 0.06, 0.36], '#3b82f6'),
    // Compuertas buffer/driver lógicas intermedias
    box(0.2, 0.12, 0.9, [0, 0.1, 0], p.chip),
    // Nodos terminales de estroboscopio
    sphere(0.06, [0.65, 0.09, -0.36], '#10b981'),
    sphere(0.06, [0.65, 0.09, -0.12], '#ef4444'),
    sphere(0.06, [0.65, 0.09, 0.12], '#f59e0b'),
    sphere(0.06, [0.65, 0.09, 0.36], '#3b82f6'),
  ]
}

/** 11. Torre / Gabinete de PC (Chasis de escritorio con panel frontal, cristal y RGB) */
export function pcTower(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Chasis principal de la torre
    box(0.8, 1.8, 1.4, [0, 0.9, 0], '#18181b'),
    // Bisel frontal
    box(0.82, 1.78, 0.1, [0, 0.9, 0.72], '#27272a'),
    // Rejilla frontal de ventilación / mesh
    box(0.6, 1.1, 0.12, [0, 0.7, 0.74], '#09090b'),
    // Tira de iluminación ARGB frontal
    box(0.03, 1.4, 0.12, [0.34, 0.9, 0.75], p.accent),
    // Botón de encendido frontal
    cyl(0.05, 0.05, 0.03, [-0.25, 1.62, 0.76], p.led, [Math.PI / 2, 0, 0]),
    // Panel lateral de vidrio templado
    box(0.03, 1.4, 1.1, [0.41, 0.9, 0], '#0284c7'),
    // Malla de ventilación superior
    box(0.6, 0.04, 1.0, [0, 1.81, 0], '#09090b'),
    // 4 Patas de goma antivibración
    cyl(0.06, 0.06, 0.06, [-0.32, 0.03, -0.55], '#000000'),
    cyl(0.06, 0.06, 0.06, [0.32, 0.03, -0.55], '#000000'),
    cyl(0.06, 0.06, 0.06, [-0.32, 0.03, 0.55], '#000000'),
    cyl(0.06, 0.06, 0.06, [0.32, 0.03, 0.55], '#000000'),
  ]
}

/** 12. Teclado Mecánico de PC (Con teclas escalonadas, barra espaciadora y cable) */
export function keyboard(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const keys: Part[] = []
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 9; k++) {
      const color = row === 0 && k === 0 ? '#fb7185' : k === 8 ? p.led : '#cbd5e1'
      keys.push(box(0.17, 0.1, 0.15, [(k - 4) * 0.2 + (row - 1) * 0.04, 0.14, (row - 1) * 0.18 - 0.08], color))
    }
  }
  return [
    box(2, 0.1, 0.84, [0, 0.05, 0], p.chip),
    ...keys,
    box(0.85, 0.1, 0.15, [0, 0.14, 0.28], p.accent),
    ...[-0.8, -0.56, 0.56, 0.8].map(x => box(0.21, 0.1, 0.15, [x, 0.14, 0.28], p.metal)),
    cyl(0.03, 0.03, 0.42, [0, 0.06, -0.62], p.chip, [Math.PI / 2, 0, 0]),
    box(0.16, 0.12, 0.18, [0, 0.06, -0.9], p.metal),
    box(0.13, 0.06, 0.11, [0, 0.06, -1.04], '#cbd5e1'),
  ]
}

/** 13. Ratón Óptico de PC (Ergonómico con rueda de scroll y sensor) */
export function mouse(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Chasis base del ratón
    box(0.5, 0.06, 0.8, [0, 0.03, 0], '#18181b'),
    // Dorso ergonómico curvado
    sphere(0.32, [0, 0.16, -0.06], '#27272a'),
    // Botón de clic izquierdo
    box(0.22, 0.08, 0.35, [-0.12, 0.16, 0.2], '#3f3f46'),
    // Botón de clic derecho
    box(0.22, 0.08, 0.35, [0.12, 0.16, 0.2], '#3f3f46'),
    // Rueda de scroll central con iluminación
    cyl(0.06, 0.06, 0.07, [0, 0.2, 0.25], p.accent, [0, 0, Math.PI / 2]),
    // Aleta lateral de apoyo del pulgar
    box(0.1, 0.06, 0.4, [-0.28, 0.06, -0.05], '#1f2937'),
    // Sensor óptico inferior
    cyl(0.08, 0.08, 0.02, [0, 0.01, 0], '#ef4444'),
  ]
}

/** 14. Monitor de Computadora (Pantalla plana, soporte metálico y pantalla activa) */
export function monitor(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // Base metálica de sobremesa
    box(0.7, 0.04, 0.5, [0, 0.02, 0], '#334155'),
    // Columna vertical de soporte
    box(0.1, 0.75, 0.08, [0, 0.4, -0.05], '#475569'),
    // Bisagra y anclaje VESA posterior
    box(0.25, 0.25, 0.06, [0, 0.75, -0.02], '#1e293b'),
    // Marco exterior de la pantalla
    box(2.1, 1.25, 0.08, [0, 1.15, 0], '#1e293b'),
    // Panel de bisel fino
    box(2.04, 1.18, 0.04, [0, 1.15, 0.04], '#0f172a'),
    // Panel activo de pantalla
    box(1.94, 1.08, 0.03, [0, 1.15, 0.06], '#0284c7'),
    // Ventana de terminal con tres controles y cursor.
    box(1.44, 0.74, 0.03, [0, 1.15, 0.08], p.chip),
    box(1.44, 0.13, 0.03, [0, 1.46, 0.1], p.metal),
    ...['#fb7185', p.gold, p.accent].map((color, i) => sphere(0.034, [-0.63 + i * 0.1, 1.46, 0.115], color)),
    box(0.89, 0.055, 0.03, [-0.17, 1.28, 0.1], p.led),
    box(0.59, 0.055, 0.03, [-0.32, 1.13, 0.1], '#f1f5f9'),
    box(0.12, 0.055, 0.03, [-0.55, 0.98, 0.1], p.accent),
    // LED de encendido en el bisel inferior
    sphere(0.03, [0.85, 0.57, 0.06], p.accent),
  ]
}

/** 15. Placa Madre / Motherboard (Socket CPU, ranuras PCIe, DIMM y disipadores) */
export function motherboard(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    // PCB ATX maestro
    box(1.8, 0.06, 1.8, [0, 0.03, 0], p.pcb),
    // Socket del procesador con palanca de retención
    box(0.55, 0.08, 0.55, [-0.25, 0.08, -0.25], '#cbd5e1'),
    // Ranuras de memoria DIMM DDR (4 slots paralelos)
    box(0.08, 0.12, 1.0, [0.38, 0.1, -0.25], '#1e293b'),
    box(0.08, 0.12, 1.0, [0.48, 0.1, -0.25], '#2563eb'),
    box(0.08, 0.12, 1.0, [0.58, 0.1, -0.25], '#1e293b'),
    box(0.08, 0.12, 1.0, [0.68, 0.1, -0.25], '#2563eb'),
    // Ranuras PCIe x16 blindadas para tarjeta gráfica
    box(1.1, 0.1, 0.08, [0.05, 0.09, 0.35], p.metal),
    box(1.1, 0.1, 0.08, [0.05, 0.09, 0.65], p.metal),
    // Disipador de calor del chipset (PCH)
    box(0.45, 0.16, 0.45, [0.42, 0.12, 0.35], p.accent),
    // Bloque de puertos traseros I/O Shield
    box(0.25, 0.32, 0.9, [-0.75, 0.18, -0.3], p.metal),
    // Disipador térmico de las fases de poder (VRM)
    box(0.2, 0.25, 0.65, [-0.62, 0.16, 0.2], '#1f2937'),
    // 4 Condensadores electrolíticos sólidos
    cyl(0.06, 0.06, 0.15, [-0.15, 0.11, 0.15], '#e2e8f0'),
    cyl(0.06, 0.06, 0.15, [-0.02, 0.11, 0.15], '#e2e8f0'),
    cyl(0.06, 0.06, 0.15, [-0.15, 0.11, 0.28], '#e2e8f0'),
    cyl(0.06, 0.06, 0.15, [-0.02, 0.11, 0.28], '#e2e8f0'),
  ]
}

/** Disco duro abierto: plato, eje, brazo lector y conector SATA. */
export function hardDisk(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    box(1.6, 0.23, 2.16, [0, 0.115, 0], p.metal),
    box(1.48, 0.06, 2.04, [0, 0.24, 0], p.chip),
    cyl(0.68, 0.68, 0.07, [0, 0.3, -0.26], '#cbd5e1', undefined, 32),
    cyl(0.51, 0.51, 0.03, [0, 0.33, -0.26], '#94a3b8', undefined, 32),
    cyl(0.48, 0.48, 0.03, [0, 0.35, -0.26], '#e2e8f0', undefined, 32),
    cyl(0.19, 0.19, 0.09, [0, 0.39, -0.26], p.metal),
    cyl(0.08, 0.08, 0.04, [0, 0.44, -0.26], '#cbd5e1'),
    cyl(0.19, 0.19, 0.16, [0.47, 0.35, 0.68], p.metal),
    box(0.13, 0.06, 0.92, [0.18, 0.43, 0.36], '#f8fafc', [0, 0.73, 0]),
    box(0.15, 0.07, 0.13, [-0.12, 0.4, 0.03], p.gold),
    cyl(0.08, 0.08, 0.05, [0.47, 0.47, 0.68], p.chip),
    box(0.77, 0.08, 0.17, [-0.32, 0.12, 1.07], p.gold),
    box(0.36, 0.08, 0.17, [0.32, 0.12, 1.07], p.gold),
  ]
}

/** Toma USB-A de cuatro contactos vista desde la boca del conector. */
export function usbPort(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    box(1.94, 0.09, 1.35, [0, 0.045, 0], p.pcb),
    box(1.66, 0.78, 0.1, [0, 0.48, -0.45], p.chip),
    ...[0.14, 0.82].map(y => box(1.7, 0.1, 1.24, [0, y, 0.1], '#cbd5e1')),
    ...[-0.8, 0.8].map(x => box(0.1, 0.6, 1.24, [x, 0.48, 0.1], '#94a3b8')),
    box(1.36, 0.16, 1.02, [0, 0.61, 0.09], p.chip),
    ...[-0.48, -0.16, 0.16, 0.48].map(x => box(0.13, 0.05, 0.91, [x, 0.51, 0.16], p.gold)),
    ...[-0.4, 0.4].map(x => box(0.24, 0.03, 0.24, [x, 0.87, 0.29], p.metal)),
  ]
}

/** Contador binario 0100 con puntero a la siguiente fila de instrucciones. */
export function programCounter(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const parts = [
    box(2.36, 0.12, 0.64, [0, 0.06, 0], p.metal),
    box(1.21, 0.64, 0.28, [-0.53, 0.74, 0], p.chip),
    box(0.17, 0.36, 0.2, [-0.53, 0.28, 0], p.pcb),
    box(0.56, 1.24, 0.27, [0.8, 0.74, 0], p.pcb),
    box(0.25, 0.07, 0.09, [0.18, 0.74, 0], p.gold),
    cone(0.13, 0.25, [0.4, 0.74, 0], p.gold, [0, 0, -Math.PI / 2]),
  ]
  for (const [i, bit] of [0, 1, 0, 0].entries()) {
    const x = -0.95 + i * 0.28
    parts.push(box(0.045, 0.32, 0.04, [x + 0.08, 0.74, 0.15], p.accent))
    if (!bit) {
      parts.push(box(0.045, 0.32, 0.04, [x - 0.08, 0.74, 0.15], p.accent))
      for (const y of [0.58, 0.9]) parts.push(box(0.2, 0.045, 0.04, [x, y, 0.15], p.accent))
    }
  }
  for (let i = -2; i <= 2; i++) {
    parts.push(box(0.44, 0.13, 0.04, [0.8, 0.74 + i * 0.24, 0.15], i === 0 ? p.gold : p.led))
  }
  return parts
}

/** Decodificador 2 a 4: la entrada 10 activa la tercera salida. */
export function instructionDecoder(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const parts = [
    box(2.1, 1.42, 0.16, [0, 0.71, 0], p.pcb),
    box(0.72, 1.19, 0.24, [0, 0.71, 0.16], p.chip),
    box(0.39, 0.09, 0.06, [-0.02, 0.71, 0.3], p.gold),
    cone(0.16, 0.25, [0.16, 0.71, 0.3], p.gold, [0, 0, -Math.PI / 2]),
  ]
  for (const [i, color] of [p.accent, p.metal].entries()) {
    const y = 0.94 - i * 0.46
    parts.push(box(0.61, 0.08, 0.08, [-0.65, y, 0.12], color), sphere(0.11, [-0.9, y, 0.14], color))
  }
  for (let i = 0; i < 4; i++) {
    const y = 1.16 - i * 0.3
    const color = i === 2 ? p.accent : p.metal
    parts.push(box(0.61, 0.08, 0.08, [0.65, y, 0.12], color), sphere(0.11, [0.9, y, 0.14], color))
  }
  return parts
}

/** Diagrama temporal: tres instrucciones que se solapan en cinco etapas. */
export function pipelineStages(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const parts = [
    box(2.44, 1.28, 0.15, [0, 0.64, 0], p.chip),
    box(1.99, 0.045, 0.04, [-0.09, 1.13, 0.1], '#f8fafc'),
    cone(0.09, 0.21, [1, 1.13, 0.1], '#f8fafc', [0, 0, -Math.PI / 2]),
  ]
  for (const [stage, color] of [p.led, p.accent, p.gold, '#fb7185', '#a78bfa'].entries()) {
    for (let row = 0; row < 3; row++) {
      parts.push(box(0.28, 0.23, 0.13, [(stage + row - 3) * 0.33, 0.86 - row * 0.3, 0.14], color))
    }
  }
  return parts
}

/** Desvío en Y: historial de cuatro decisiones y ruta prevista iluminada. */
export function branchPredictor(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const parts = [
    box(1.32, 0.29, 0.62, [0, 0.145, 0], p.chip),
    ...[p.accent, p.metal, p.accent, p.accent].map((color, i) => sphere(0.08, [(i - 1.5) * 0.29, 0.15, 0.31], color)),
    cyl(0.1, 0.1, 0.66, [0, 0.6, 0], p.gold),
    sphere(0.18, [0, 0.92, 0], p.chip),
  ]
  for (const side of [-1, 1]) {
    const color = side === 1 ? p.accent : p.metal
    const angle = -side * Math.PI / 4
    parts.push(
      cyl(0.09, 0.09, 0.86, [side * 0.3, 1.22, 0], color, [0, 0, angle]),
      cone(0.22, 0.41, [side * 0.74, 1.66, 0], color, [0, 0, angle]),
    )
  }
  return parts
}

/** Tarjeta gráfica de doble ventilador con soporte y contactos PCIe. */
export function gpuCard(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  const parts = [
    box(2.36, 1.03, 0.1, [0, 0.67, -0.14], p.pcb),
    box(2.34, 1, 0.28, [0, 0.67, 0.04], p.chip),
    box(0.32, 0.17, 0.08, [-0.91, 0.085, -0.14], p.gold),
    box(1.37, 0.17, 0.08, [0.01, 0.085, -0.14], p.gold),
    box(0.09, 1.32, 0.58, [-1.21, 0.66, 0], '#94a3b8'),
    box(2.06, 0.04, 0.09, [0, 1.17, 0.1], p.accent),
  ]
  for (const x of [-0.57, 0.57]) {
    parts.push(
      cyl(0.46, 0.46, 0.06, [x, 0.67, 0.2], p.metal, [Math.PI / 2, 0, 0], 24),
      cyl(0.42, 0.42, 0.05, [x, 0.67, 0.22], '#020617', [Math.PI / 2, 0, 0], 24),
      cyl(0.12, 0.12, 0.12, [x, 0.67, 0.28], p.accent, [Math.PI / 2, 0, 0]),
    )
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4
      parts.push(box(0.31, 0.105, 0.06, [x + Math.cos(a) * 0.24, 0.67 + Math.sin(a) * 0.24, 0.27], '#94a3b8', [0, 0, a + 0.32]))
    }
  }
  return parts
}

/** Tarjeta Ethernet: conector 8P8C con pestaña, ocho contactos y dos LED. */
export function networkCard(palette: Partial<PcPalette> = {}): Part[] {
  const p = { ...DEFAULT_PC_PALETTE, ...palette }
  return [
    box(1.98, 1.09, 0.08, [0, 0.69, -0.12], p.pcb),
    box(0.3, 0.16, 0.07, [-0.17, 0.08, -0.12], p.gold),
    box(0.55, 0.16, 0.07, [0.33, 0.08, -0.12], p.gold),
    box(0.97, 0.89, 0.6, [-0.47, 0.72, 0.2], '#cbd5e1'),
    box(0.77, 0.46, 0.05, [-0.47, 0.68, 0.51], p.chip),
    box(0.35, 0.17, 0.05, [-0.47, 0.98, 0.51], p.chip),
    ...Array.from({ length: 8 }, (_, i) => box(0.045, 0.15, 0.04, [-0.785 + i * 0.09, 0.54, 0.54], p.gold)),
    box(0.14, 0.09, 0.06, [-0.82, 1.02, 0.51], p.accent),
    box(0.14, 0.09, 0.06, [-0.12, 1.02, 0.51], '#f59e0b'),
    box(0.48, 0.48, 0.15, [0.51, 0.7, -0.02], p.chip, [0, 0, Math.PI / 4]),
    ...[0.36, 0.51, 0.66].map(x => box(0.055, 0.39, 0.04, [x, 0.35, -0.07], p.gold)),
    cyl(0.07, 0.07, 0.32, [0.79, 1.09, 0], '#94a3b8', [0, 0, Math.PI / 2]),
  ]
}
