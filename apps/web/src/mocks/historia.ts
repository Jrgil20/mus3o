import { MuseumSchema, parseDiorama, sampleMuseum, type Museum, type Part } from "@mus3o/shared";
import { CARABOBO } from "./caraboboDiorama";

const part = (shape: Part["shape"], args: number[], pos: [number, number, number], color: string, rot: [number, number, number] = [0, 0, 0]): Part => ({
  shape,
  args,
  pos,
  rot,
  color,
});

const saber = {
  type: "procedural" as const,
  parts: [
    part("box", [0.12, 1.4, 0.04], [0, 1.1, 0], "#e8e4da"),
    part("box", [0.5, 0.1, 0.1], [0, 0.4, 0], "#d9c39a"),
    part("cylinder", [0.05, 0.05, 0.4, 8], [0, 0.15, 0], "#8a6a3a"),
  ],
};

const flag = {
  type: "procedural" as const,
  parts: [
    part("cylinder", [0.04, 0.04, 2, 8], [0, 1, 0], "#8a6a3a"),
    part("box", [0.9, 0.2, 0.03], [0.47, 1.85, 0], "#f2d24b"),
    part("box", [0.9, 0.2, 0.03], [0.47, 1.65, 0], "#3b5ba5"),
    part("box", [0.9, 0.2, 0.03], [0.47, 1.45, 0], "#c0392b"),
  ],
};

const ship = {
  type: "procedural" as const,
  parts: [
    part("box", [1.6, 0.35, 0.5], [0, 0.35, 0], "#8a6a3a"),
    part("cone", [0.3, 0.4, 4], [0.95, 0.35, 0], "#8a6a3a", [0, 0, -Math.PI / 2]),
    part("cylinder", [0.04, 0.04, 1.5, 8], [0, 1.3, 0], "#d9c39a"),
    part("box", [0.9, 1.0, 0.03], [0, 1.4, 0], "#f1ece0"),
  ],
};

const scroll = {
  type: "procedural" as const,
  parts: [
    part("cylinder", [0.18, 0.18, 1.1, 14], [0, 0.6, 0], "#efe6cf", [0, 0, Math.PI / 2]),
    part("cylinder", [0.22, 0.22, 0.08, 14], [-0.6, 0.6, 0], "#8a6a3a", [0, 0, Math.PI / 2]),
    part("cylinder", [0.22, 0.22, 0.08, 14], [0.6, 0.6, 0], "#8a6a3a", [0, 0, Math.PI / 2]),
  ],
};

const lance = {
  type: "procedural" as const,
  parts: [
    part("cylinder", [0.03, 0.03, 2, 8], [0, 1, 0], "#8a6a3a"),
    part("cylinder", [0.052, 0.052, 0.35, 8], [0, 0.78, 0], "#52372b"),
    part("cylinder", [0.055, 0.055, 0.12, 8], [0, 1.94, 0], "#b99b54"),
    part("cone", [0.1, 0.35, 8], [0, 2.1, 0], "#e8e4da"),
  ],
};

const crown = {
  type: "procedural" as const,
  parts: [
    part("cylinder", [0.45, 0.45, 0.25, 16], [0, 0.2, 0], "#e0c25a"),
    part("cone", [0.1, 0.3, 6], [0.35, 0.5, 0], "#e0c25a"),
    part("cone", [0.1, 0.3, 6], [-0.35, 0.5, 0], "#e0c25a"),
    part("cone", [0.1, 0.3, 6], [0, 0.5, 0.35], "#e0c25a"),
    part("cone", [0.1, 0.3, 6], [0, 0.5, -0.35], "#e0c25a"),
  ],
};

const bridge = {
  type: "procedural" as const,
  parts: [
    part("box", [2, 0.14, 0.65], [0, 0.62, 0], "#ba8454"),
    ...[-0.72, 0.72].map(x => part("box", [0.32, 0.6, 0.65], [x, 0.3, 0], "#996344")),
    ...[-0.3, 0.3].map(z => part("box", [2, 0.15, 0.06], [0, 0.76, z], "#e2b678")),
    part("box", [1.1, 0.07, 1.6], [0, 0.04, 0], "#417fb0"),
  ],
};

const historia: Museum = {
  title: "Independencia de Venezuela",
  theme: sampleMuseum.theme,
  mode: "exploration",
  rooms: [
    {
      id: "carabobo",
      name: "Batalla de Carabobo (1821)",
      description: "El 24 de junio de 1821, una maniobra por el flanco decidió la batalla. Entra en el cuadro para seguir el avance desde las alturas hasta la sabana.",
      imageSearch: { wikiTitle: "Batalla de Carabobo (1821)", commonsQuery: "Batalla de Carabobo Tovar", lang: "es" },
      // Al acercarse al cuadro se disuelve en este diorama (se entra con E).
      diorama: CARABOBO,
      pieces: [
        {
          id: "carabobo-fecha",
          title: "24 de junio de 1821",
          text: "En la sabana de Carabobo, al suroeste de Valencia, el ejército republicano derrotó a las fuerzas realistas que defendían el camino hacia la ciudad.",
          fact: "La victoria abrió el paso hacia Caracas, donde Bolívar entró el 29 de junio.",
          mnemonicCue: "Sigue el camino desde la sabana hasta la capital.",
          model: flag,
          imageSearch: { wikiTitle: "Batalla de Carabobo (1821)", lang: "es" },
        },
        {
          id: "carabobo-bolivar",
          title: "Simón Bolívar",
          text: "Desde las alturas, Bolívar identificó las dificultades de avanzar de frente. Ordenó que una parte de sus fuerzas rodeara las posiciones realistas para atacar por su derecha.",
          fact: "El ejército republicano se organizó en tres divisiones al mando de Páez, Cedeño y Plaza.",
          mnemonicCue: "Traza con el sable un arco que esquive el frente enemigo.",
          model: saber,
          imageSearch: { wikiTitle: "Simón Bolívar", lang: "es" },
        },
        {
          id: "carabobo-paez",
          title: "José Antonio Páez",
          text: "Al frente de la primera división, Páez condujo infantería y caballería por un paso estrecho hasta salir a la sabana, donde encontró resistencia realista.",
          fact: "El batallón británico sostuvo el combate mientras se reorganizaban los Bravos de Apure.",
          mnemonicCue: "Imagina las lanzas en fila india antes de desplegarse en la llanura.",
          model: lance,
          imageSearch: { wikiTitle: "José Antonio Páez", lang: "es" },
        },
        {
          id: "carabobo-torre",
          title: "Miguel de la Torre",
          text: "Al mando del ejército realista, De la Torre protegía los accesos a Valencia. Al advertir el movimiento de Páez, desplazó tropas para cubrir el flanco amenazado.",
          fact: "El batallón Valencey mantuvo la formación durante la retirada hacia Puerto Cabello.",
          mnemonicCue: "La corona gira hacia la derecha para hacer frente a Páez.",
          model: crown,
          imageSearch: { wikiTitle: "Miguel de la Torre", lang: "es" },
        },
        {
          id: "carabobo-camejo",
          title: "Pedro Camejo, Negro Primero",
          text: "Pedro Camejo, conocido como Negro Primero, fue un lancero afrovenezolano de la caballería de Páez. Murió durante la batalla de Carabobo.",
          fact: "Antes de incorporarse a las fuerzas republicanas, Camejo había servido en el bando realista.",
          mnemonicCue: "Recuerda al lancero por su apodo, no por el mando de la división.",
          model: lance,
          imageSearch: { wikiTitle: "Pedro Camejo", lang: "es" },
        },
        {
          id: "carabobo-consecuencia",
          title: "De Caracas a la costa",
          text: "La victoria consolidó el control republicano del centro de Venezuela, pero no puso fin a todos los combates. Los realistas conservaron posiciones en la costa.",
          fact: "Puerto Cabello permaneció en manos realistas hasta noviembre de 1823.",
          mnemonicCue: "Mira el barco: la guerra continuó junto al mar.",
          model: ship,
          imageSearch: { wikiTitle: "Puerto Cabello", lang: "es" },
        },
      ],
    },
    {
      id: "boyaca",
      name: "Batalla de Boyacá (1819)",
      description: "Retrocede dos años. En el camino hacia Santafé, un puente separó a la vanguardia realista del grueso de su ejército.",
      imageSearch: { wikiTitle: "Batalla de Boyacá", lang: "es" },
      diorama: parseDiorama({
        title: "Boyacá: el paso del Teatinos",
        terrain: "hills", time: "day",
        palette: { ground: "#789356", sky: "#bad9e8", accent: "#dac482" },
        props: [
          { kind: "custom", parts: bridge.parts, scale: 3, pos: [0, -5], label: "Paso del puente", pieceId: "boyaca-fecha" },
          { kind: "rider", pos: [-5, -2], color: "#2a5793", label: "Santander", pieceId: "boyaca-santander" },
          { kind: "figure", pos: [-8, -4], count: 5, spread: 3, pose: "charging", color: "#315b8e", label: "Vanguardia patriota" },
          { kind: "figure", pos: [5, -5], count: 4, spread: 2, color: "#983c36", label: "Vanguardia realista" },
          { kind: "figure", pos: [9, -11], count: 6, spread: 3, color: "#983c36", label: "Grueso realista" },
          { kind: "horse", pos: [7, -9], rotY: -1.2 },
          { kind: "tree", pos: [-10, -10], count: 4, spread: 3 },
          { kind: "rock", pos: [8, 3], count: 3, spread: 2 },
        ],
      }),
      pieces: [
        {
          id: "boyaca-fecha",
          title: "7 de agosto de 1819",
          text: "En el puente sobre el río Teatinos, el ejército libertador interceptó a las tropas realistas de José María Barreiro antes de que llegaran a Santafé.",
          fact: "La campaña había llevado a las tropas desde los llanos hasta el páramo de Pisba, en los Andes.",
          mnemonicCue: "Cruza primero el páramo y después el puente.",
          model: bridge,
          imageSearch: { wikiTitle: "Puente de Boyacá", lang: "es" },
        },
        {
          id: "boyaca-santander",
          title: "Francisco de Paula Santander",
          text: "Santander dirigió la vanguardia patriota en Boyacá. Sus tropas combatieron por el paso del puente mientras la división de José Antonio Anzoátegui atacaba al grueso realista.",
          fact: "El avance simultáneo impidió que las dos partes del ejército de Barreiro volvieran a reunirse.",
          mnemonicCue: "El sable corta en dos la columna enemiga.",
          model: saber,
          imageSearch: { wikiTitle: "Francisco de Paula Santander", lang: "es" },
        },
      ],
    },
    {
      id: "angostura",
      name: "Congreso de Angostura (1819)",
      description: "En plena guerra, los diputados reunidos a orillas del Orinoco debatieron cómo gobernar una república y qué territorios reuniría.",
      imageSearch: { wikiTitle: "Congreso de Angostura", lang: "es" },
      diorama: parseDiorama({
        title: "Angostura: del discurso a la ley",
        terrain: "interior", time: "day",
        palette: { ground: "#835b42", sky: "#ecddbd", accent: "#c69236" },
        props: [
          { kind: "figure", pos: [0, -8], pose: "raising-arm", color: "#264466", label: "Bolívar ante el Congreso", pieceId: "angostura-discurso" },
          { kind: "custom", parts: scroll.parts, pos: [-3, -5], scale: 1.6, label: "Febrero: propuesta", pieceId: "angostura-discurso" },
          { kind: "custom", parts: scroll.parts, pos: [3, -5], scale: 1.6, label: "Diciembre: Ley Fundamental", pieceId: "angostura-ley" },
          { kind: "custom", parts: flag.parts, pos: [4, -9], scale: 1.5, label: "República de Colombia", pieceId: "angostura-ley" },
          { kind: "figure", pos: [-5, 0], count: 4, spread: 3, rotY: 2.5, color: "#633e32" },
          { kind: "figure", pos: [5, 0], count: 4, spread: 3, rotY: -2.5, color: "#454963" },
          { kind: "column", pos: [-8, -9], scale: 1.4 },
          { kind: "column", pos: [8, -9], scale: 1.4 },
        ],
      }),
      pieces: [
        {
          id: "angostura-discurso",
          title: "Discurso de Angostura",
          text: "El 15 de febrero de 1819, Bolívar instaló el Congreso en Angostura y presentó su propuesta de gobierno. Defendió la educación pública y la división de poderes.",
          fact: "Propuso un Poder Moral para fomentar la formación cívica. Una propuesta del discurso no equivalía a una ley aprobada.",
          mnemonicCue: "Desenrolla el discurso en febrero y reserva diciembre para la ley.",
          model: scroll,
          imageSearch: { wikiTitle: "Discurso de Angostura", lang: "es" },
        },
        {
          id: "angostura-ley",
          title: "Ley Fundamental",
          text: "El 17 de diciembre de 1819, el Congreso aprobó la Ley Fundamental que unió a Venezuela y la Nueva Granada en la República de Colombia.",
          fact: "La ley preveía tres departamentos: Venezuela, Cundinamarca y Quito. Gran Colombia es el nombre que se usa para distinguirla de la Colombia actual.",
          mnemonicCue: "Tres territorios bajo una sola bandera.",
          model: flag,
          imageSearch: { wikiTitle: "Gran Colombia", lang: "es" },
        },
      ],
    },
    {
      id: "maracaibo",
      name: "Batalla Naval del Lago de Maracaibo (1823)",
      description: "Después de Carabobo, los realistas aún controlaban plazas costeras. En el lago, el viento y la distancia entre buques condicionaron el combate.",
      imageSearch: { wikiTitle: "Batalla naval del Lago de Maracaibo", lang: "es" },
      diorama: parseDiorama({
        title: "Maracaibo: dos líneas de combate",
        terrain: "coast", time: "day",
        palette: { ground: "#d4b786", sky: "#89cddd", accent: "#255a80" },
        props: [
          { kind: "figure", pos: [-3, -1], pose: "pointing", color: "#244886", label: "José Prudencio Padilla", pieceId: "maracaibo-padilla" },
          { kind: "cannon", pos: [3, -2], rotY: 3.1, label: "Artillería naval", pieceId: "maracaibo-fecha" },
          { kind: "ship", pos: [-3, -14], scale: 0.65, rotY: 1, label: "Escuadra republicana", pieceId: "maracaibo-padilla" },
          { kind: "ship", pos: [2, -13], scale: 0.65, rotY: 1 },
          { kind: "ship", pos: [8, -14], scale: 0.65, rotY: -1, label: "Escuadra realista", pieceId: "maracaibo-fecha" },
          { kind: "ship", pos: [13, -12], scale: 0.65, rotY: -1 },
          { kind: "figure", pos: [-6, 3], count: 3, spread: 2, color: "#456caf" },
          { kind: "rock", pos: [10, 4], count: 4, spread: 3 },
        ],
      }),
      pieces: [
        {
          id: "maracaibo-fecha",
          title: "24 de julio de 1823",
          text: "En el lago de Maracaibo, la escuadra republicana se acercó a la línea realista y pasó del fuego de artillería al abordaje de los buques enemigos.",
          fact: "La derrota naval precedió a la capitulación de Francisco Tomás Morales en agosto de 1823.",
          mnemonicCue: "Dos victorias el día 24: junio en la sabana y julio en el lago.",
          model: ship,
          imageSearch: { wikiTitle: "Batalla naval del Lago de Maracaibo", lang: "es" },
        },
        {
          id: "maracaibo-padilla",
          title: "José Prudencio Padilla",
          text: "Padilla dirigió la escuadra republicana frente a los buques de Ángel Laborde. Aprovechó el viento favorable para acortar la distancia y lanzar el ataque.",
          fact: "Laborde mandaba la escuadra realista; Morales estaba al frente de las fuerzas terrestres realistas en la región.",
          mnemonicCue: "Imagina a Padilla dando con el sable la señal de abordar.",
          model: saber,
          imageSearch: { wikiTitle: "José Prudencio Padilla", lang: "es" },
        },
      ],
    },
  ],
  graph: {
    start: "carabobo",
    edges: [
      { from: "carabobo", to: "boyaca", kind: "related" },
      { from: "carabobo", to: "angostura", kind: "related" },
      { from: "carabobo", to: "maracaibo", kind: "related" },
    ],
  },
};

export const historiaMuseum: Museum = MuseumSchema.parse(historia);
