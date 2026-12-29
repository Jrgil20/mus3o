import { MuseumSchema, parseDiorama, sampleMuseum, type Museum, type Part, type Piece } from "@mus3o/shared";

const egypt: Museum = {
  title: "Antiguo Egipto",
  theme: { palette: ["#c9a24b", "#2a6f97", "#e9d8a6", "#5c4033"], ambience: "Arena dorada y azul lapislázuli" },
  rooms: [
    {
      id: "piramides",
      name: "Las Pirámides",
      description: "Tumbas monumentales de los faraones.",
      pieces: [
        {
          id: "piramide",
          title: "Gran Pirámide",
          text: "La pirámide de Keops fue la estructura más alta del mundo durante casi 4.000 años.",
          fact: "Se compone de unos 2,3 millones de bloques de piedra.",
          position: [0, 1, 0],
          model: { type: "procedural", parts: [{ shape: "cone", args: [1, 1.6, 4], pos: [0, 0.8, 0], rot: [0, Math.PI / 4, 0], color: "#c9a24b" }] },
        },
      ],
    },
  ],
};

export const mockMuseums: Museum[] = [sampleMuseum, egypt];

/** Mus3o de respaldo si el backend falla. */
export const fallbackMuseum = (topic: string): Museum => ({ ...mockMuseums[0], title: topic || mockMuseums[0].title });

// Cada objeto también cabe en un prop custom del diorama (máximo 10 partes).
const ink = "#203658", ice = "#9de1e2", gold = "#f4bf48", red = "#df5556", green = "#4dab82";
const box = (pos: Part["pos"], args: number[], color: string, angle = 0): Part =>
  ({ shape: "box", args, pos, color, rot: [0, 0, angle] });
const disc = (x: number, y: number, z: number, radius: number, color: string): Part =>
  ({ shape: "cylinder", args: [radius, radius, 0.12, 24], pos: [x, y, z], rot: [Math.PI / 2, 0, 0], color });
const exhibit = (id: string, title: string, text: string, fact: string, mnemonicCue: string, wikiTitle: string, parts: Part[]): Piece => ({
  id, title, text, fact, mnemonicCue, imageSearch: { wikiTitle, lang: "es" }, model: { type: "procedural", parts },
});

const network = [
  exhibit("neurona-artificial", "Neurona artificial",
    "Una neurona calcula una suma ponderada con sesgo y aplica una función de activación. Con una sola neurona de salida sigmoide recuperamos el clasificador logístico del taller.",
    "Los dos rasgos de la fruta llegan por conexiones distintas. Cambiar un peso altera la contribución de un rasgo, no el valor que midió la cámara.",
    "Sigue dos cables hasta un disco y lee una única salida.", "Neurona artificial", [
      ...[-1, 1].flatMap(s => [box([-0.45, 0.7 + s * 0.23, 0], [1, 0.06, 0.08], ice, -s * 0.47), disc(-0.9, 0.7 + s * 0.46, 0, 0.15, green)]),
      box([0.5, 0.7, 0], [1, 0.06, 0.08], gold), disc(0, 0.7, 0.08, 0.29, ink), disc(0, 0.7, 0.16, 0.18, gold),
    ]),
  exhibit("activacion", "Activación ReLU",
    "ReLU devuelve cero cuando la entrada es negativa y conserva los valores positivos. El quiebre de la gráfica permite combinar segmentos rectos para representar relaciones no lineales.",
    "ReLU de −2 es 0 y ReLU de 3 es 3. A diferencia de la sigmoide, su salida puede superar 1 y no representa por sí sola una probabilidad.",
    "Recorre un suelo plano hasta el cero y sube por la rampa.", "Función de activación", [
      box([0, 0.65, 0], [2, 1.3, 0.1], ink), box([-0.45, 0.2, 0.08], [0.9, 0.07, 0.08], ice),
      box([0.45, 0.65, 0.08], [1.27, 0.07, 0.08], gold, Math.PI / 4), disc(0, 0.2, 0.14, 0.08, red),
    ]),
  exhibit("capa", "Capa oculta",
    "Varias neuronas reciben los mismos rasgos, cada una con sus propios pesos. Una salida sigmoide puede combinar sus activaciones para separar grupos de frutas que una sola recta no distingue.",
    "Sin activaciones no lineales, encadenar sumas ponderadas con sesgo equivale a una sola transformación afín.",
    "Busca la fila intermedia entre los dos sensores y la salida.", "Perceptrón multicapa", [
      box([0, 0.8, 0], [1.98, 1.6, 0.1], ink),
      ...[0.48, 1.12].map(y => disc(-0.7, y, 0.09, 0.16, ice)),
      ...[0.25, 0.8, 1.35].map(y => disc(0, y, 0.09, 0.16, green)),
      disc(0.7, 0.8, 0.09, 0.2, gold),
    ]),
  exhibit("retropropagacion", "Retropropagación",
    "Durante el entrenamiento se calcula la pérdida tras recorrer la red hacia delante. La retropropagación aplica la regla de la cadena en sentido inverso para obtener los gradientes de los parámetros.",
    "Calcular el gradiente y actualizar los pesos son operaciones distintas. La segunda corresponde al optimizador, por ejemplo, el descenso de gradiente.",
    "Sigue la flecha azul para predecir y vuelve por la roja para calcular gradientes.", "Retropropagación", [
      box([0, 0.7, 0], [2, 1.4, 0.1], ink),
      ...[-1, 1].flatMap(s => {
        const color = s === 1 ? ice : red;
        const y = 0.7 + s * 0.29;
        return [box([0, y, 0.09], [1.6, 0.07, 0.08], color),
          ...[-1, 1].map(t => box([s * 0.66, y + t * 0.13, 0.09], [0.4, 0.07, 0.08], color, -s * t * Math.PI / 4))];
      }),
    ]),
];

/** Un solo caso de aprendizaje supervisado, desde la cámara hasta el control de calidad. */
export const demoMuseum: Museum = MuseumSchema.parse({
  title: "Inteligencia artificial: ¿manzana o naranja?",
  theme: { palette: [ink, ice, gold, green], ambience: "Laboratorio de visión artificial" },
  mode: "exploration",
  rooms: [
    {
      id: "datos",
      name: "El archivo de fotografías",
      description: "Una cooperativa quiere clasificar fruta en una cinta. Antes de entrenar el modelo, decide qué verá la cámara y cómo sabrás si acertó.",
      pieces: [
        exhibit("captura", "Muestra", "Cada foto de la cinta es una entrada. Para representar el trabajo real, incluye distintas variedades de fruta, luces y orientaciones.",
          "Si todas las manzanas se fotografían sobre fondo azul, el modelo podría aprender a reconocer el fondo.",
          "Gira la cámara: ¿cambia la fruta o solo la luz?", "Visión artificial", [
            box([0, 0.5, 0], [1.5, 0.95, 0.5], ink), box([0, 1, 0], [0.6, 0.25, 0.3], ink),
            disc(0, 0.5, 0.3, 0.42, ice), disc(0, 0.5, 0.41, 0.31, ink), disc(-0.1, 0.6, 0.5, 0.08, ice),
            box([0.54, 1, 0], [0.2, 0.12, 0.2], red),
          ]),
        exhibit("etiqueta", "Etiqueta", "Una persona identifica la fruta de cada foto. Esa respuesta de referencia es la etiqueta que orienta el aprendizaje supervisado.",
          "Una manzana verde sigue siendo una manzana. Revisar las etiquetas ayuda a distinguir errores de anotación de errores del modelo.",
          "Cuelga la etiqueta del tallo, no del color de la piel.", "Aprendizaje supervisado", [
            box([0, 0.55, 0], [1.35, 0.8, 0.15], gold), disc(-0.48, 0.55, 0.09, 0.1, ink),
            box([0.14, 0.57, 0.09], [0.64, 0.08, 0.04], ink), box([0.02, 0.4, 0.09], [0.4, 0.06, 0.04], ink),
          ]),
        exhibit("rasgos", "Vector de características", "Para un primer modelo extraemos dos números: intensidad media del rojo y redondez de la silueta. El par ordenado representa la foto.",
          "Dos frutas distintas pueden compartir el mismo par. Al resumir la imagen hemos descartado información como la textura.",
          "Lee las dos barras siempre en el mismo orden.", "Extracción de características", [
            box([0, 0.1, 0], [1.4, 0.16, 0.52], ink), box([-0.31, 0.8, 0], [0.4, 1.24, 0.4], red),
            box([0.31, 0.5, 0], [0.4, 0.64, 0.4], green),
          ]),
        exhibit("particion", "Entrenamiento, validación y prueba", "Separa las fotos por fruta física. Usa un grupo para ajustar pesos, otro para elegir el modelo y un tercero para medir el resultado final.",
          "Dos vistas de la misma fruta en grupos distintos pueden inflar la estimación del rendimiento en frutas nuevas.",
          "Guarda las fotos de cada fruta en una sola de las tres carpetas.", "Conjunto de datos", [
            ...[ice, gold, green].flatMap((color, i) => [
              box([(i - 1) * 0.54, 0.53, 0], [0.45, 1, 0.67], color),
              box([(i - 1) * 0.54, 0.74, 0.34], [0.3, 0.15, 0.04], ink),
            ]),
          ]),
      ],
    },
    {
      id: "ajuste",
      name: "El taller de aprendizaje",
      description: "Una regresión logística combina los dos rasgos y estima una probabilidad de que la foto muestre una manzana. Sigue una ronda de ajuste.",
      pieces: [
        exhibit("pesos", "Pesos y sesgo", "Multiplica cada rasgo por su peso, suma los productos y añade una constante llamada sesgo. El resultado es una puntuación, todavía no una probabilidad.",
          "Con pesos 2 y −1, rasgos 0,8 y 0,6 y sesgo −0,5, la puntuación es 1,6 − 0,6 − 0,5 = 0,5.",
          "Mueve dos controles para los pesos y el tercero para el sesgo.", "Clasificador lineal", [
            box([0, 0.65, 0], [1.52, 1.3, 0.24], ink),
            ...[0.95, 0.35, 0.6].flatMap((y, i) => [
              box([(i - 1) * 0.45, 0.65, 0.13], [0.06, 1, 0.05], ice),
              box([(i - 1) * 0.45, y, 0.2], [0.3, 0.14, 0.14], gold),
            ]),
          ]),
        exhibit("sigmoide", "Función sigmoide", "La sigmoide transforma la puntuación en un valor entre 0 y 1. Para una puntuación de 0,5, la probabilidad estimada de manzana es aproximadamente 0,62.",
          "Una puntuación de cero da 0,5. La probabilidad estimada de naranja es el complemento de la de manzana en este modelo binario.",
          "Sigue la S desde el nivel bajo hasta el alto.", "Función sigmoide", [
            box([0, 0.63, 0], [1.95, 1.25, 0.11], ink),
            ...Array.from({ length: 9 }, (_, i) => disc((i - 4) * 0.2, 0.15 + 0.95 / (1 + Math.exp(4 - i)), 0.1, 0.095, ice)),
          ]),
        exhibit("perdida", "Pérdida logarítmica", "Compara la predicción con la etiqueta. La pérdida es el negativo del logaritmo natural de la probabilidad asignada a la clase correcta.",
          "Si la fruta es una manzana, asignarle 0,9 cuesta cerca de 0,11; asignarle 0,1 cuesta 2,30. Equivocarse con confianza sale caro.",
          "Apunta al centro de la diana: cuanto más cerca del acierto, menor penalización.", "Entropía cruzada", [
            disc(0, 0.75, 0, 0.75, red), disc(0, 0.75, 0.1, 0.55, ice), disc(0, 0.75, 0.2, 0.34, red), disc(0, 0.75, 0.3, 0.13, gold),
          ]),
        exhibit("gradiente", "Descenso de gradiente", "Calcula cómo cambia la pérdida media al variar cada parámetro. Ajusta pesos y sesgo en dirección opuesta al gradiente y vuelve a evaluar.",
          "La tasa de aprendizaje regula el tamaño del paso. Un valor demasiado alto puede hacer que la pérdida aumente.",
          "Baja la pendiente a pasos cortos sin saltar sobre el valle.", "Descenso del gradiente", [
            box([-0.48, 0.5, 0], [1.35, 0.1, 0.55], ice, -0.78), box([0.48, 0.5, 0], [1.35, 0.1, 0.55], ice, 0.78),
            { shape: "sphere", args: [0.18, 16, 12], pos: [-0.36, 0.69, 0], rot: [0, 0, 0], color: gold },
          ]),
      ],
    },
    {
      id: "evaluacion",
      name: "Control de calidad",
      description: "Fija la regla de decisión con la validación. Después abre la caja de prueba: hay 40 manzanas y 60 naranjas que el modelo nunca ha visto.",
      pieces: [
        exhibit("umbral", "Umbral de decisión", "Si el umbral es 0,5, una estimación de 0,62 envía la fruta a la caja de manzanas. Con un umbral de 0,7 iría a la de naranjas.",
          "Subir el umbral reduce o mantiene el número de frutas clasificadas como manzanas, sin cambiar sus probabilidades.",
          "El semáforo cambia la ruta, no la fruta.", "Clasificación binaria", [
            box([0, 0.8, 0], [0.65, 1.58, 0.36], ink),
            ...[green, gold, red].map((color, i) => disc(0, 0.32 + i * 0.48, 0.2, 0.2, color)),
          ]),
        exhibit("matriz", "Matriz de confusión", "De 40 manzanas, el modelo reconoce 36 y pierde 4. De 60 naranjas, reconoce 54 y confunde 6 con manzanas.",
          "La exactitud es del 90 %: suma los 36 y 54 aciertos y divide entre las 100 frutas.",
          "Busca los dos aciertos en la diagonal verde del tablero.", "Matriz de confusión", [
            box([0, 0.72, 0], [1.44, 1.44, 0.1], ink),
            ...[green, red, red, green].map((color, i) => box([i % 2 ? 0.34 : -0.34, i < 2 ? 1.06 : 0.38, 0.1], [0.62, 0.62, 0.15], color)),
          ]),
        exhibit("precision", "Precisión y sensibilidad", "La caja de manzanas recibe 42 frutas y contiene 36 manzanas: la precisión es 36/42, cerca del 86 %. La sensibilidad es 36/40, el 90 % de las manzanas reales.",
          "Ambas fracciones cuentan las mismas 36 manzanas acertadas. Cambia el denominador: predicciones positivas frente a positivos reales.",
          "Para precisión mira dentro de la caja; para sensibilidad vuelve a la cosecha.", "Precisión y exhaustividad", [
            box([0, 0.34, 0], [1.5, 0.65, 0.9], "#996133"), box([0, 0.63, 0], [1.6, 0.14, 1], gold),
            ...[red, gold, red].map((color, i): Part => ({ shape: "sphere", args: [0.25, 12, 10], pos: [(i - 1) * 0.49, 0.78, 0], rot: [0, 0, 0], color })),
          ]),
        exhibit("deriva", "Cambio de distribución", "La cooperativa instala lámparas nuevas. Si alteran el rojo que registra la cámara, los datos de la cinta pueden dejar de parecerse a los de prueba.",
          "Un cambio en las entradas no demuestra por sí solo una caída en la exactitud. Hay que contrastar predicciones con nuevas etiquetas.",
          "Enciende la lámpara y vuelve a revisar una muestra de ambas cajas.", "Aprendizaje automático", [
            box([0, 0.08, 0], [0.82, 0.16, 0.68], ink), box([0, 0.62, 0], [0.09, 1.1, 0.09], ink),
            { shape: "cylinder", args: [0.28, 0.62, 0.55, 16], pos: [0, 1.2, 0], rot: [0, 0, 0], color: gold },
            disc(0, 0.87, 0.12, 0.17, "#fff3cf"),
          ]),
      ],
    },
    {
      id: "red",
      name: "De una recta a una red neuronal",
      description: "¿Y si una recta no basta para separar las frutas? Prueba una capa oculta y compara ambos modelos en validación. Reserva datos nuevos para la prueba final si ya consultaste la anterior.",
      imageSearch: { wikiTitle: "Red neuronal artificial", lang: "es" },
      diorama: parseDiorama({
        title: "Ida y vuelta por una red neuronal",
        terrain: "abstract", time: "night",
        palette: { ground: ink, sky: "#182843", accent: ice },
        props: [
          ...network.map((p, i) => ({
            kind: "custom", parts: p.model?.type === "procedural" ? p.model.parts : undefined,
            pos: [[-6, 0], [-5, -6], [5, -6], [6, 0]][i], scale: 1.8, label: p.title, pieceId: p.id,
          })),
          { kind: "figure", pos: [-3, 2], pose: "pointing", color: green, label: "Entrada: dos rasgos" },
          { kind: "column", pos: [-2, -10], color: ice },
          { kind: "column", pos: [0, -10], color: ice },
          { kind: "column", pos: [2, -10], color: ice },
          { kind: "figure", pos: [3, 2], pose: "raising-arm", color: gold, label: "Salida: probabilidad de manzana" },
        ],
      }),
      pieces: network,
    },
  ],
  graph: {
    start: "datos",
    edges: [
      { from: "datos", to: "ajuste", kind: "next" },
      { from: "ajuste", to: "evaluacion", kind: "next" },
      { from: "evaluacion", to: "red", kind: "next" },
    ],
  },
});
