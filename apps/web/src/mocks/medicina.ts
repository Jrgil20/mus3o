import { MuseumSchema, type Museum, type Part } from "@mus3o/shared";
import { CELULA, CELULA_PIECES, CORAZON, CORAZON_PIECES, NEURONA, NEURONA_PIECES } from "../diorama/medicina";

// Museo de prueba para ?demo=medicina: "Cardiología y biología celular". Cada sala tiene un cuadro
// principal real (Wikimedia, vía imageSearch) que es un portal a un diorama interior.
// Los textos de las piezas son los hechos que enlazan los props del diorama (ver diorama/medicina.ts).

// Esquemas del pedestal: destacan el rasgo que se busca al entrar en el cuadro.
const blue = "#436ca9", red = "#b83b50", pink = "#ffb5a6", gold = "#f4bd49", violet = "#7852aa";
const model = (...parts: Part[]) => ({ type: "procedural" as const, parts });
const ball = (x: number, y: number, r: number, color: string, z = 0): Part =>
  ({ shape: "sphere", args: [r, 16, 12], pos: [x, y, z], rot: [0, 0, 0], color });
const rod = (x: number, y: number, r: number, length: number, color: string, angle = 0, z = 0): Part =>
  ({ shape: "cylinder", args: [r, r, length, 16], pos: [x, y, z], rot: [0, 0, angle], color });
const valve = (count: number) => model(
  { shape: "cylinder", args: [0.75, 0.75, 0.15, 24], pos: [0, 0.76, 0], rot: [Math.PI / 2, 0, 0], color: red },
  ...Array.from({ length: count }, (_, i): Part => {
    const angle = 2 * Math.PI * i / count;
    return {
      shape: "cone", args: [0.45, 0.57, 12],
      pos: [0.32 * Math.sin(angle), 0.76 - 0.32 * Math.cos(angle), 0.12],
      rot: [0, 0, angle], color: i === 0 ? "#ffe4cb" : pink,
    };
  }),
);
const pump = (color: string, side: number) => model(
  { shape: "cone", args: [0.57, 1.1, 16], pos: [0, 0.6, 0], rot: [0, 0, Math.PI], color },
  rod(0.25 * side, 1.32, 0.15, 0.62, color), rod(0.4 * side, 1.58, 0.15, 0.45, color, Math.PI / 2),
  ball(0, 0.95, 0.4, pink, 0.15),
);

const medicina: Museum = {
  title: "Cardiología y biología celular",
  theme: { palette: ["#a8323a", "#e8c9a0", "#3b5ba5", "#f3ece0"], ambience: "Teatro anatómico" },
  mode: "exploration",
  rooms: [
    {
      id: "corazon",
      name: "El corazón",
      description: "Sigue una gota de sangre desde las venas cavas hasta los pulmones y de vuelta al corazón. Observa qué válvulas se cierran cuando cambia la presión.",
      imageSearch: { wikiTitle: "Corazón", commonsQuery: "heart anatomy diagram", lang: "es" },
      // Al acercarse al cuadro se disuelve en este diorama (se entra con E).
      diorama: CORAZON,
      pieces: [
        {
          id: CORAZON_PIECES.auricula,
          title: "Aurícula derecha",
          text: "Recibe por las venas cavas la sangre que vuelve de los tejidos con menos oxígeno. Durante el llenado, la sangre pasa al ventrículo derecho.",
          fact: "La cava superior recoge sangre de la cabeza y los brazos; la inferior, del abdomen y las piernas.",
          mnemonicCue: "Imagina dos ríos que desembocan en una misma cámara.",
          model: model(ball(0, 0.8, 0.56, blue), rod(-0.2, 0.81, 0.18, 1.62, blue), rod(0.35, 0.37, 0.19, 0.63, pink, 0.55)),
          imageSearch: { wikiTitle: "Aurícula derecha", commonsQuery: "right atrium heart", lang: "es" },
        },
        {
          id: CORAZON_PIECES.tricuspide,
          title: "Válvula tricúspide",
          text: "Separa la aurícula derecha del ventrículo derecho; tiene tres valvas.",
          fact: "Cuando aumenta la presión en el ventrículo, la válvula se cierra y evita el retorno de sangre a la aurícula.",
          mnemonicCue: "Cuenta las tres hojas de la puerta derecha.",
          model: valve(3),
          imageSearch: { wikiTitle: "Válvula tricúspide", commonsQuery: "tricuspid valve", lang: "es" },
        },
        {
          id: CORAZON_PIECES.ventriculoD,
          title: "Ventrículo derecho",
          text: "Al contraerse, impulsa la sangre a través de la válvula pulmonar hacia el tronco pulmonar, que se divide en dos arterias.",
          fact: "Las arterias pulmonares llevan sangre pobre en oxígeno. Se llaman arterias porque salen del corazón.",
          mnemonicCue: "Sigue el conducto azul hasta los pulmones.",
          model: pump(blue, -1),
          imageSearch: { wikiTitle: "Ventrículo derecho", lang: "es" },
        },
        {
          id: CORAZON_PIECES.mitral,
          title: "Válvula mitral",
          text: "La sangre oxigenada regresa de los pulmones a la aurícula izquierda y pasa por la mitral para llenar el ventrículo izquierdo.",
          fact: "La mitral tiene dos valvas. Las cuerdas tendinosas ayudan a evitar que se inviertan hacia la aurícula durante la contracción.",
          mnemonicCue: "Compara estas dos hojas con las tres de la tricúspide.",
          model: valve(2),
          imageSearch: { wikiTitle: "Válvula mitral", commonsQuery: "mitral valve", lang: "es" },
        },
        {
          id: CORAZON_PIECES.ventriculoI,
          title: "Ventrículo izquierdo",
          text: "Al contraerse, expulsa sangre rica en oxígeno a través de la válvula aórtica. La aorta la distribuye hacia los órganos.",
          fact: "Su pared muscular es más gruesa que la del ventrículo derecho porque debe generar una presión mayor.",
          mnemonicCue: "Imagina una bomba roja que impulsa sangre hasta la punta del pie.",
          model: pump(red, 1),
          imageSearch: { wikiTitle: "Ventrículo izquierdo", lang: "es" },
        },
        {
          id: CORAZON_PIECES.nodo,
          title: "Nodo sinoauricular",
          text: "Es el marcapasos natural del corazón; inicia cada latido.",
          fact: "En ritmo sinusal, el impulso nace en la aurícula derecha, cerca de la entrada de la vena cava superior, y se propaga por las aurículas.",
          mnemonicCue: "Busca una chispa dorada junto a la entrada superior.",
          model: model(ball(0, 0.69, 0.58, red), rod(-0.22, 1.27, 0.16, 0.65, blue), ball(-0.22, 1.12, 0.16, gold, 0.34)),
          imageSearch: { wikiTitle: "Nódulo sinoauricular", commonsQuery: "sinoatrial node", lang: "es" },
        },
      ],
    },
    {
      id: "celula",
      name: "La célula",
      description: "Entra en una célula animal. Sigue el mensaje de un gen hasta la fabricación de una proteína y descubre qué estructuras aportan energía y regulan el intercambio.",
      imageSearch: { wikiTitle: "Célula", commonsQuery: "animal cell diagram", lang: "es" },
      // Al acercarse al cuadro se disuelve en este diorama (se entra con E).
      diorama: CELULA,
      pieces: [
        {
          id: CELULA_PIECES.nucleo,
          title: "Núcleo",
          text: "En una célula animal con núcleo, la envoltura nuclear separa la mayor parte del ADN del citoplasma. Aquí se transcriben genes a ARN.",
          fact: "Los poros nucleares regulan el paso de moléculas. El ARN mensajero sale por ellos para llegar a los ribosomas.",
          mnemonicCue: "Imagina el mensaje saliendo del archivo por una puerta diminuta.",
          model: model(ball(0, 0.71, 0.7, violet), ball(0.12, 0.76, 0.3, pink, 0.46), ...[-0.4, 0, 0.4].map(x => ball(x, 0.4, 0.08, gold, x ? 0.48 : 0.62))),
          imageSearch: { wikiTitle: "Núcleo celular", commonsQuery: "cell nucleus", lang: "es" },
        },
        {
          id: CELULA_PIECES.mitocondria,
          title: "Mitocondria",
          text: "En muchas células, la mitocondria produce gran parte del ATP mediante la respiración aeróbica. Su membrana interna se pliega en crestas.",
          fact: "Las crestas aumentan la superficie disponible para las proteínas que participan en la producción de ATP.",
          mnemonicCue: "Recorre los pliegues como un sendero en zigzag.",
          model: model(rod(0, 0.45, 0.44, 1.1, red, Math.PI / 2), ball(-0.55, 0.45, 0.44, red), ball(0.55, 0.45, 0.44, red), ...[-2, -1, 0, 1, 2].map(i => rod(i * 0.25, 0.45, 0.05, 0.65, gold, i % 2 ? 0.4 : -0.4, 0.4))),
          imageSearch: { wikiTitle: "Mitocondria", commonsQuery: "mitochondrion structure", lang: "es" },
        },
        {
          id: CELULA_PIECES.ribosoma,
          title: "Ribosoma",
          text: "El ribosoma lee el ARN mensajero en grupos de tres bases y une aminoácidos para construir una cadena de proteína.",
          fact: "Sus dos subunidades se reúnen sobre el mensaje. El ARN de transferencia aporta los aminoácidos.",
          mnemonicCue: "Desliza la cinta entre las dos piezas y recoge el collar que sale.",
          model: model(ball(0, 0.38, 0.36, violet), ball(0, 1.03, 0.48, pink), rod(0, 0.66, 0.055, 1.9, gold, Math.PI / 2, 0.26), ...[0, 1, 2].map(i => ball(0.4 + i * 0.16, 1.25 + i * 0.1, 0.1, blue))),
          imageSearch: { wikiTitle: "Ribosoma", commonsQuery: "ribosome", lang: "es" },
        },
        {
          id: CELULA_PIECES.reticulo,
          title: "Retículo endoplasmático rugoso",
          text: "Los ribosomas adheridos a su cara externa fabrican proteínas que entran en el retículo o se insertan en su membrana.",
          fact: "Muchas proteínas destinadas a la secreción pasan del retículo al aparato de Golgi en vesículas.",
          mnemonicCue: "Reconoce la superficie rugosa por los puntos que cubren cada pliegue.",
          model: model(...[0.2, 0.58, 0.96].flatMap(y => [rod(0, y, 0.14, 1.52, violet, Math.PI / 2), ball(-0.4, y + 0.12, 0.09, gold, 0.1), ball(0.22, y + 0.12, 0.09, gold, 0.1)])),
          imageSearch: { wikiTitle: "Retículo endoplasmático rugoso", lang: "es" },
        },
        {
          id: CELULA_PIECES.membrana,
          title: "Membrana celular",
          text: "Bicapa de lípidos que controla qué entra y sale.",
          fact: "Las cabezas de los fosfolípidos miran al agua a ambos lados de la membrana. Las colas se agrupan en el interior, lejos del agua.",
          mnemonicCue: "Dos filas de cabezas hacia afuera y las colas frente a frente.",
          model: model(...[-0.56, 0, 0.56].flatMap(x => [ball(x, 0.23, 0.23, blue), ball(x, 1.27, 0.23, blue), rod(x, 0.75, 0.08, 0.77, gold)])),
          imageSearch: { wikiTitle: "Membrana celular", commonsQuery: "cell membrane lipid bilayer", lang: "es" },
        },
      ],
    },
    {
      id: "neurona",
      name: "La neurona",
      description: "Recorre una neurona desde las ramas que reciben mensajes hasta la terminal que los transmite. Distingue la señal eléctrica del intercambio químico.",
      imageSearch: { wikiTitle: "Neurona", commonsQuery: "neuron diagram", lang: "es" },
      // Al acercarse al cuadro se disuelve en este diorama (se entra con E).
      diorama: NEURONA,
      pieces: [
        {
          id: NEURONA_PIECES.dendritas,
          title: "Dendritas",
          text: "Las dendritas son prolongaciones ramificadas que reciben muchas de las señales de otras neuronas y las conducen hacia el cuerpo celular.",
          fact: "La ramificación permite establecer numerosos contactos sinápticos en una misma neurona.",
          mnemonicCue: "Sigue las ramas desde las puntas hasta el tronco.",
          model: model(ball(0, 0.3, 0.3, violet), rod(0, 0.63, 0.09, 0.74, violet), ...[-1, 1].flatMap(s => [rod(s * 0.24, 1.13, 0.07, 0.74, violet, -s * 0.8), rod(s * 0.49, 1.52, 0.05, 0.37, violet), rod(s * 0.64, 1.43, 0.05, 0.41, violet, -s * 1.2)])),
          imageSearch: { wikiTitle: "Dendrita", lang: "es" },
        },
        {
          id: NEURONA_PIECES.axon,
          title: "Axón",
          text: "El axón conduce potenciales de acción desde su segmento inicial hacia las terminaciones, donde la neurona puede transmitir señales a otras células.",
          fact: "En los axones mielinizados, el impulso se regenera en los nodos de Ranvier, los espacios entre segmentos de mielina.",
          mnemonicCue: "Salta de una interrupción del aislante a la siguiente.",
          model: model(rod(0, 0.4, 0.095, 2, violet, Math.PI / 2), ...[-0.6, 0, 0.6].map(x => rod(x, 0.4, 0.2, 0.46, gold, Math.PI / 2))),
          imageSearch: { wikiTitle: "Axón", lang: "es" },
        },
        {
          id: NEURONA_PIECES.sinapsis,
          title: "Sinapsis",
          text: "En una sinapsis química, la terminal del axón libera neurotransmisores. Cruzan una pequeña hendidura y se unen a receptores de la célula que recibe el mensaje.",
          fact: "Según el receptor, la señal puede aumentar o reducir la probabilidad de que la siguiente neurona produzca un impulso.",
          mnemonicCue: "Imagina un mensaje de puntos dorados cruzando el espacio entre dos células.",
          model: model(ball(0, 1.36, 0.46, violet), rod(0, 0.28, 0.22, 1.46, blue, Math.PI / 2), ...[-1, 0, 1].map(i => ball(i * 0.22, i ? 0.64 : 0.8, 0.07, gold))),
          imageSearch: { wikiTitle: "Sinapsis", lang: "es" },
        },
      ],
    },
  ],
  graph: {
    start: "corazon",
    edges: [
      { from: "corazon", to: "celula", kind: "next" },
      { from: "celula", to: "neurona", kind: "next" },
    ],
  },
};

export const medicinaMuseum: Museum = MuseumSchema.parse(medicina);
