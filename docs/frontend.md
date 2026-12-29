# Frontend (`apps/web`)

Vite + React + React Three Fiber (three.js). Estado global con Zustand. Solo escritorio.

> **Ojo con el nombre "modo":** en el frontend hay dos conceptos distintos.
> - `store.mode`: `'explore' | 'exam'`, el modo de juego dentro del palacio.
> - `Museum.mode`: `exploration | quiz | biography | education`, la forma del museo que pide la IA (ver [contrato-shared.md](./contrato-shared.md)).

## 1. Pantallas y arranque

`src/main.tsx` monta `App.tsx`. `App` muestra:

- `screen === 'landing'` → `ui/Landing.tsx`
- `screen === 'palace'` y hay `layout` → `scene/World.tsx` (lazy, para no inflar la landing) bajo un velo de carga + `ui/Hud.tsx` + `diorama/DioramaOverlay.tsx`

### Parámetros de URL (demos y capturas)

| URL | Qué abre |
|---|---|
| `?demo` | Los mismos apuntes de biología celular que usa «Construir offline» en el editor (`palace/example.ts`): 5 salas, 25 conceptos, de la membrana a la síntesis de ATP |
| `?demo=ia` | `mocks/index.ts` (`demoMuseum`): 4 salas, 16 piezas. Clasificación de frutas con regresión logística, evaluación y un diorama de red neuronal. Los cálculos son ejemplos escritos, no se entrena ni se consulta un modelo |
| `?demo=historia` | `mocks/historia.ts`: 4 salas, 12 piezas y 4 dioramas de la independencia (Carabobo, Boyacá, Angostura y Maracaibo) |
| `?demo=medicina` | `mocks/medicina.ts`: 3 salas y 14 modelos procedurales enlazados a los dioramas de corazón, célula y neurona |
| `?demo=compuesto` | `mocks/compuesto.ts`: 8 salas y 38 piezas sin imágenes ni modelos prefijados, para probar la composición local de dioramas |
| `?demo=dungeon` | `mocks/dungeon.ts`, mazmorra del sandbox adaptada a museo |
| `?vr=cardboard` \| `xr` \| `off` | Modo VR: fuerza el respaldo cardboard (en escritorio, el ratón simula la cabeza), WebXR emulado o lo desactiva. Ver [vr.md](./vr.md) |
| `?cam=x,z,yaw`, `?salto=0@3000` | Solo demo: posición de cámara y salto del reloj (`memory/demo.ts`) |

## 2. Landing (`ui/Landing.tsx`)

La entrada directa conserva los cinco identificadores de `PRESET_PALACES` (`palace/presets.ts`). Además de Historia de la Computación y Osteoarticular, hay tres recorridos educativos de **5 salas y 20 piezas cada uno**: Arquitectura de Computadores (diorama de una suma en la CPU), Biología Celular (del retículo al lisosoma) e Imperio Romano (el Foro). Cada paso del recorrido tiene aristas `next` y `prerequisite`; los conteos de las tarjetas se calculan a partir del museo.

Las 60 fichas incluyen modelo procedural, explicación, dato de repaso, pista mnemotécnica y `imageSearch` en español. El contenido y los dioramas están definidos en código, sin generación con IA. Las imágenes son referencias opcionales que resuelve el flujo habitual de Wikimedia, no archivos incluidos en el ejemplo.

- **Estructura** (de arriba abajo): header crema que se desvanece al bajar (`ui/SiteHeader.tsx`); hero centrado; sección `#como-funciona` con scroll (`ui/showcase.ts`): la sala de inicio del palacio de ejemplo, vestida de lobby de museo (muros lisos beige con `Room plainWalls`, solo el cascarón con `Room shellOnly`: sin pedestales, cuadros ni títulos del tema; alfombra roja, un cuadro diorama 3D interactivo con la guacamaya de Platanus Hack en el muro oeste (`scene/LobbyPoster.tsx`) y, al centro, el logotipo de `public/brand.svg` extruido y girando sobre un pedestal, `scene/LogoSculpture.tsx`), se abre a pantalla completa mientras la cámara baja de vista aérea a primera persona, y se vuelve a cerrar. Con el lobby a pantalla completa (solo escritorio), "Haz clic para recorrer el lobby" pide el pointer lock y se camina con WASD/Shift; Esc vuelve al scroll (la página queda quieta mientras se camina). En la pared este cuelga la sección "Crea tu museo" tal cual: texto guía, editor, museos destacados y acciones (los mismos elementos de React que en `#crear`, con drei `Html` y `occlude="blending"`): al acercarse, E suelta el mouse y encuadra el panel para usarlo; E vuelve a caminar y Esc al scroll (`scene/RoomPeek.tsx`, sala fija: no depende del editor). Los retratos de Founders abren el LinkedIn de cada persona: en modo scroll con clic (cursor de mano), y caminando al apuntarlos con la mira a 7 m o menos ("Clic para ver el perfil de …"; un rayo desde el centro de la cámara, el impacto más cercano decide, `scene/founderAim.ts`); sección `#crear`, que sube como lámina sobre la sala, con el editor a la izquierda y los museos destacados en lista a la derecha (aparición al entrar en pantalla: `ui/reveal.ts`).
- **Equipo:** `#equipo` muestra una página aparte (`ui/TeamSection.tsx`, elegida en `App.tsx` con `ui/useHash.ts`): galería vertical donde la tarjeta en el centro de la pantalla va a color y el resto en blanco y negro. Fotos en `public/team/<nombre>.jpg`; cada tarjeta enlaza al LinkedIn de la persona (`profile` en `ui/team.ts`, pestaña nueva).
- Editor "Tus apuntes" (texto libre); el palacio se valida con el parser local (salas y conceptos en la barra de estado).
- **"+ Fuentes"** abre y cierra una columna **dentro del recuadro del editor**, a la derecha del texto (debajo en pantallas ≤ 640 px) (`ui/SourcesPanel.tsx`); también se cierra con ✕ o Escape: botón "+ Adjuntar archivos", zona para arrastrar, lista con su resumen (`sourcesSummary`: fuentes, caracteres, imágenes y aviso si se resumirán con IA). Con adjuntos, el editor muestra "¿Qué quieres aprender de estos archivos? (opcional)": lo escrito es el pedido. Varios archivos a la vez, cada uno ≤ 15 MB; todo se lee en el navegador, sin IA (`lib/files.ts`):

| Tipo | Cómo se lee |
|---|---|
| `.pdf` | `pdfjs-dist` (build legacy, cargado bajo demanda), hasta 60 páginas. Un PDF sin texto (escaneo) se rechaza con "no tiene texto seleccionable" |
| `.docx` | `mammoth.extractRawText` |
| `.xlsx` | `read-excel-file/universal`; cada fila queda como `encabezado: valor; ...` |
| `.csv` | Separador `,` o `;` detectado, con comillas; mismo formato que `.xlsx` |
| `.json` | Aplanado a líneas `ruta: valor` |
| `.txt`, `.md` | Texto tal cual |
| `.png`, `.jpg`, `.jpeg`, `.webp` | Se achica a ≤ 1024 px y se pasa a JPEG (`readImageAttachment`); máx. `LIMITS.maxImages` (6) |
| `.doc`, `.xls` | Rechazados con "Guárdalo como .docx / .xlsx" |

  Todo el texto pasa por `compactText` (espacios normalizados, sin líneas vacías ni repetidas). Límites: hasta 10 archivos de texto, 100 000 caracteres por archivo y `LIMITS.maxDigestInputChars` (200 000) en total.
- **Botones:**

| Botón | Qué hace |
|---|---|
| Construir offline | Último botón de la fila, discreto (`btn-ghost`): "Generar con Aris" es el principal. Usa el parser local (`parsePalace`), sin IA ni servidor de generación (las imágenes de Wikimedia sí necesitan internet) |
| Generar con Aris | Sin adjuntos: `lib/api.ts#generateMuseum` envía `{topic}` si es una línea corta, o `{notes}` si no. Con adjuntos: `generateMuseumFromFiles` envía `{ mode: "exploration", prompt, sources, images }`; si el texto supera `LIMITS.maxNotesChars` o hay más de 5 fuentes (`needsDigest`), antes pide el temario base a `/api/digest-sources` ("Resumiendo tus archivos…"). El texto de ejemplo del editor no se envía con los adjuntos; un texto escrito de más de 2 000 caracteres viaja como fuente "Tus apuntes" |
| Entrar al museo | Aparece tras generar con Aris |

En la interfaz la IA se presenta como **Aris** (botón, avisos de construcción y errores). Los errores del servidor ("IA no configurada") nunca se muestran tal cual: `lib/api.ts#describeAiError` los traduce.
| Usar ejemplo: Biología celular | Carga `EXAMPLE_TEXT` en el editor |
| Continuar "…" | Aparece si hay un palacio guardado; muestra los repasos pendientes |

- Mensajes de error y "demasiadas solicitudes" (429) ya están manejados.
- **Lo que la interfaz envía:** `sources[]` e `images[]` cuando hay adjuntos, siempre con `mode: "exploration"`. **Todavía no** hay selector de modo ni llama a `/api/improve-prompt` (ver [estado-y-pendientes.md](./estado-y-pendientes.md)).

### Parser local de apuntes (`palace/parse.ts`)

Sin IA, detecta el formato con `detectFormat` y produce un `Museum` válido con `MuseumSchema`:

| Formato | Ejemplo aceptado |
|---|---|
| `text` (Markdown ligero) | `# Tema` seguido de `- Concepto: detalle` |
| `json` | Contrato completo `{ rooms: [...] }`, o formas sueltas: `[{ sala, items }]`, `{ "Tema": ["a","b"] }`, `{ "Tema": { "c": "detalle" } }` |
| `csv` | Columnas: sala, concepto, detalle (opcional), metáfora (opcional) |

- Límite de entrada: 50 000 caracteres (`MAX_INPUT_CHARS`).
- Sin IA, la imagen de cada cuadro sale del título del tema o concepto como título de Wikipedia. Si no hay artículo, el marco muestra el lienzo de yeso o el panel de color.
- La "fuente" de cada concepto (línea original recortada) se guarda solo si el JSON ya la trae. Nunca se inventa.

## 3. Estado global (`store.ts`)

Zustand con `persist` bajo la clave **`mus3o-v1`** en `localStorage`.

| Campo | Qué guarda | ¿Persiste? |
|---|---|---|
| `screen` | `landing` o `palace` | No |
| `palace` | El `Museum` activo | Sí |
| `sourceText` | Apuntes originales (≤ 50 000) para mostrar la fuente de cada concepto | Sí |
| `layout` | `PalaceLayout` calculado con `buildLayout` | No (se recalcula) |
| `memorized` | Conceptos marcados con M | Sí |
| `exam` | Resultado del examen por concepto (`ok` / `fail`) | No |
| `reviewIds` | Si no es `null`, el examen solo cubre esos conceptos | No |
| `roomKeys` | Llaves ganadas por sala | Sí |
| `unlockedDoors` | Puertas abiertas con llave | Sí |
| `freeExplore` | Preferencia: todas las puertas abiertas | Sí |
| `hasKey` | Llave de hierro (solo mazmorra) | No |
| `currentRoomId`, `focusedId`, `focusedDoorId`, `openId`, `locked` | Estado de la sesión 3D | No |
| `arisMessage`, `arisPromptOpen` | Diálogo de Aris | No |

Reglas importantes:

- **`merge` valida lo guardado:** si el `palace` no pasa `MuseumSchema`, se descarta. Así una versión vieja o un dato manipulado no rompe la app.
- **`capSourceText`:** los apuntes guardados se recortan a 50 000 caracteres.
- **Acciones clave:** `enterPalace(palace, sourceText)`, `resume`, `exitToLanding`, `setMode`, `startReview`, `toggleMemorized`, `pickupKey`, `unlockDoor`, `setFreeExplore`, `recordExam`, `askAris`.
- **Aviso de llave:** `lastKeyRoomId` guarda la última sala ganada para mostrarla en el HUD.

### Construcción en vivo (`build/liveBuild.ts`)

`startLiveBuild` entra al palacio vacío con la cámara aérea (`beginBuildingPalace`), levanta cada sala al llegar (`addBuiltRoom`) y cierra con `finishBuildingPalace` o `failBuildingPalace`. `build.status` siempre sale de `building`:

| Qué pasa | 0 salas | ≥ 1 sala |
|---|---|---|
| Error o corte de red | Reintenta una vez sin streaming (salvo 400, 429, 503 y 504); si falla, landing con `build.error` | `cut`: conserva las salas, avisa y la cámara desciende |
| Silencio: `FIRST_ROOM_TIMEOUT_MS` / `IDLE_TIMEOUT_MS` (75 s) | Aborta; landing con «Aris tardó demasiado» | Aborta; `cut` |
| Botón de la intro | «Cancelar» (Esc): `exitToLanding` | «Saltar» (Espacio, Enter, Esc): vista normal; siguen llegando salas |

- El resumen de archivos largos y el reintento sin streaming tienen su propio plazo (`WHOLE_REQUEST_TIMEOUT_MS`, 120 s). Los plazos del servidor son menores, así que normalmente avisa él primero ([servidor.md](./servidor.md) §1).
- Con `prefers-reduced-motion` no hay vuelo, pero «Cancelar» aparece igual.
- Cancelar o fallar sin salas devuelve el palacio anterior con su progreso y sus apuntes.
- Una línea NDJSON dañada se salta, porque `done` trae el museo entero; un `done` inválido cuenta como corte. Una sala que no se puede ubicar se omite sin parar las demás.

La memoria por concepto vive **aparte**, en `memory/store.ts` (clave `mus3o-memory-v1`), para no mezclarla con el contenido. Ver [memoria-y-examen.md](./memoria-y-examen.md).

## 4. Palacio: layout (`palace/layout.ts`)

`buildLayout(palace)` convierte el `Museum` en geometría determinista (función pura, testeable):

- Todo en metros, plano XZ; `Y` es la altura.
- **Rejilla de salas** (`planRoomGrid`): cada sala ocupa una celda; las conexiones salen del grafo (`graph`) o del orden de `rooms`. Hasta 12 salas y grafos no lineales (ramas, convergencias): además del árbol de recorrido, toda arista entre salas vecinas en la grilla tiene puerta (bucles y atajos).
- Tamaño de sala según el número de piezas (`sizes`). Muros con hueco de puerta; cada pared con puerta se divide en dos tramos.
- **Puertas** (`DoorLayout`): `fromRoomId` determina qué llave abre cada puerta.
- **Corredores** (`CorridorLayout`): piso y muros entre salas.
- **Pedestales** (`PedestalLayout`): una pieza por pedestal, con forma `Glyph` (o modelo, en la escena).
- **Cuadros** (`PaintingSlot`): huecos en muros interiores, fuera de las puertas. `SLOT_Y = 2.3`, `SLOT_GAP = 0.4`, `SLOT_DOOR_MARGIN = 0.6`, máx. 16 por sala.
- **Colores de sala:** `ROOM_COLORS` (12 colores de neón, cíclicos) en orden de sala.
- **Colisiones:** el jugador es un círculo (`PLAYER_R` = 0,35 m) y `moveWithCollisions` lo mueve en tres pasos:
  1. Si empieza metido en un collider, sale por el lado más corto (o al hueco libre más cercano si los colliders se empujan entre sí). Antes esos colliders se ignoraban y se podían atravesar.
  2. Avanza en subpasos de 0,3 radios como máximo, así que no atraviesa muros ni corriendo ni con frames largos.
  3. En cada subpaso se le empuja fuera de lo que toca: queda el avance tangente, sin engancharse en juntas ni esquinas.
- **Forma de los colliders:** `Box` es una caja alineada a los ejes que puede afinarse con `r` (círculo) o `slab` (rectángulo girado). Son círculos los pedestales (0,5 m, su tapa visible), las piezas centrales redondas o que giran y el pedestal del logo del lobby; son `slab` los arcos y nichos en diagonal. `w`/`d` quedan como envolvente aproximada para quien solo lea cajas (Aris). `isBlocked`, `freeSpotInFront` y el teletransporte de VR usan la misma forma. Test: `collisions.test.ts`.
- **Dentro de un cuadro** (`diorama/walk.ts`): mismo movimiento con `DIORAMA_PLAYER_R` = 0,4 m y obstáculos circulares de radio real. `stepDiorama` añade el agua: no se entra y se camina a lo largo de la orilla.
- `assignPaintings(room)` decide qué imagen o diorama va en cada hueco.
- **Recorrido de estudio** (`palace/route.ts`, método de loci): los tótems de cada sala van en anillo siguiendo el orden del contenido. `ringAngles` pone el tótem 1 junto a la entrada (el punto de aparición en la sala inicial; en las demás, la puerta del primer enlace que llega a la sala) y avanza en un mismo sentido, alejándolos de los cuatro lados donde puede haber puerta (así no se mueven cuando la sala gana puertas en la construcción en vivo). La numeración es de todo el museo, en el orden de las salas del contenido: si la sala 1 tiene 1–4, la sala 2 sigue en 5 (`RoomLayout.firstOrder`, `routeStarts`). Cada cartel lleva su número ("5 · ADN") y la ficha dice "Sala · N de M" sobre el total del museo. Cuando la sala actual está completa, el aviso manda a la siguiente pendiente ("Sala completa → sigue en «Núcleo»: 5 · ADN", `routeNext`), justo después del aviso de la llave. En teléfonos angostos (≤ 420 px) el cartel de la sala oculta el total del museo (`.plaque-total`). En exploración, un marcador flota sobre el próximo tótem sin memorizar (`nextStop`, solo en la sala actual) y un aviso de 5 s ("→ Empieza por el 1 · …" / "→ Siguiente: 2 · …") aparece al entrar a una sala, al volver de la pausa y al cerrar una ficha. No se bloquea nada: es una guía.
- **Identidad de sala** (`palace/roomIdentity.ts`): cada `RoomLayout` trae `floorStyle` (`checker` mármol, `radial` rosetón, `hexRings` anillos) y `decor` (`columns`, `arches`, `niches` en las esquinas, o `kind: null` en ~25 % de las salas). Salen del título de la sala (hash) y difieren de la sala anterior; la decoración esquiva puertas (`doorOpenings`), cuadros (`slotZone`), pedestales, la pieza central y el punto de entrada, y sus colliders (`decorBox`) entran en `layout.colliders`. Al añadir una puerta solo desaparece lo que la tapa. Test: `roomIdentity.test.ts`.

Tests: `palace.test.ts`, `slots.test.ts`, `keys.test.ts`, `sources.test.ts`, `sourceText.test.ts`, `pieceKind.test.ts`.

## 5. Escena 3D (`scene/`)

| Archivo | Qué dibuja o hace |
|---|---|
| `World.tsx` | Canvas R3F, sol, niebla, postprocesado, todas las salas y corredores |
| `Room.tsx` | Muros, molduras, suelo, monumento central, inscripción, pedestales con su pieza |
| `Player.tsx` | Controles FPS: **WASD** (o flechas), **Shift** correr, **mouse** mirar (pointer lock), colisiones, foco del concepto |
| `ProceduralModel.tsx` | Dibuja modelos `procedural` con primitivas (cotas de tamaño) |
| `Shapes.tsx` | Dibuja `glyph` (formas geométricas simples) |
| `DynamicTotem.tsx` | Modelo `.glb` externo (`piece.dynamicAsset`, Poly Pizza): `useGLTF` + `scene.clone`, normalizado a 0,7 m con la base sobre el pedestal, `ErrorBoundary` y `Suspense` con respaldo (el glifo o modelo procedural de siempre); al llegar el modelo, uno releva al otro en 0,3 s |
| `DungeonAssets.tsx` | Carga modelos de `catalog.json` (`type: "catalog"`) |
| `Painting.tsx` | Cuadro con imagen real (`useResolvedImage`); el marco nunca está vacío (ver [Ocultamiento de cargas](#ocultamiento-de-cargas)). `paintingFit.ts`: proporciones, puro |
| `Entrance.tsx` + `fade.ts` | Entrada de 0,3 s del contenido de una sala que pasa a detalle completo, y curvas puras de todas las transiciones |
| `visibilityPause.ts` | Decide cuándo se detiene el bucle de render (pestaña oculta) y conserva el reloj |
| `PortalPainting.tsx` | Cuadro-portal: vista en miniatura del diorama, `E` entra |
| `LabelPlate.tsx` | Cartela con el título del concepto |
| `Decay.tsx` | Desmoronamiento de la pieza según la fuerza de memoria (fragmentos de yeso) |
| `Decay.tsx` (`FadingFloor`) + `floorGeometry.ts` | Suelo de la sala: una malla con color por vértice (derivado de `palette.floor`/`trim`) que se desvanece a yeso pálido con la memoria (shader con `uFade`) |
| `RoomDecor.tsx` + `decorGeometry.ts` | Columnas, arcos o nichos de la sala fundidos en una sola malla (yeso y moldura); no proyectan sombra para ahorrar draw calls |
| `ArisCompanion.tsx` | Aris acompaña al jugador en la escena y reacciona a lo que pasa: de frente a ti mientras te escucha o procesa tu pregunta (con tres puntos de "pensando" sobre la cabeza), y de perfil (~90°) mientras habla o explica un concepto |
| `palace/arisConversation.ts` | Conversación por voz: bucle escuchar → responder → volver a escuchar, con pausas y límites (ver [voz.md](./voz.md)) |
| `arisPose.ts` | Lógica pura de esa reacción: `arisActivity` (escuchando > hablando > pensando > reposo), `isArisPending` (máx. 8 s sin voz) y `profileFacing` (hacia dónde mira de perfil) |
| `arisMotion.ts` | Dinámica pura de Aris, sin allocations por frame: muelle, ladeo, giro, arco de hombro, gestos y presencia (ver sección 7). Test: `arisMotion.test.ts` |
| `RoomPeek.tsx` | Lobby de la landing (sala de inicio del ejemplo con muros lisos beige, alfombra roja) y cámara que sigue el scroll |
| `LobbyPoster.tsx` | Cuadro diorama interactivo 3D en el muro oeste (a la derecha de Founders): modelo animado de guacamaya (`ParrotDiorama.tsx`, `public/models/parrot-filigree.glb`) en hornacina con marco oscuro; redirige a `https://hack.platan.us/` al hacer clic o al apuntar caminando |
| `LogoSculpture.tsx` | Escultura central del lobby: logotipo (`public/brand.svg`, `SVGLoader` + `ExtrudeGeometry`) de pie sobre un pedestal, girando en Y |
| `LobbyWalker.tsx` | Primera persona en el lobby de la landing (modos off/walking/using): pointer lock, la misma caminata del museo y uso del panel de la pared, sin tocar el store del palacio |
| `walk.ts` | Caminata compartida (`stepWalk`, `EYE`/`WALK`/`RUN`) que usan `Player` y `LobbyWalker`; colliders del lobby (muros, pedestal del logo y puertas tapiadas; sin pedestales de conceptos) |
| `Founders.tsx` | Muro "Founders" del lobby: cinco retratos de `public/team/` con placa de nombre (datos en `ui/team.ts`); cada retrato lleva `userData.founder` y abre el LinkedIn (clic en modo scroll, mira al caminar) |
| `founderAim.ts` | Retrato apuntado a partir de los impactos de un raycast (el más cercano y visible, hasta 7 m) y `openProfile` (pestaña nueva, `noopener`) |
| `Preview.tsx` | Maqueta isométrica del palacio (ya no se usa en la landing) |
| `pointerLock.ts` | Utilidad para bloquear el puntero |
| `actions.ts` | Acciones del jugador (`interact`, `examine`, `toggleMemorize`, `openAris`, `enterDiorama`, `leaveDiorama`). Las usan el teclado (`Player.tsx`) y la pantalla táctil, así un botón nunca hace menos que su tecla |
| `touchInput.ts` | Estado mutable del joystick y la mirada táctil; `markTouchDevice` marca el dispositivo como táctil (`<html data-touch>`) |

### Ocultamiento de cargas

Nada debería aparecer de golpe. Todas las transiciones se pintan en `useFrame` mutando un material o un grupo, sin renders de React por frame, y dejan de trabajar al llegar a 1. Un frame lento avanza como mucho 1/30 s, para que un tirón no se salte la transición.

| Qué se carga | Qué ve el usuario mientras tanto y al llegar |
|---|---|
| Chunk de la escena | Velo con la marca y "Cargando el museo…" (`.world-veil` en `App.tsx`) hasta el segundo frame; se desvanece por CSS en 0,4 s |
| Imagen de un cuadro | Lienzo de yeso con el título de la sala (cuadro principal y portales) o panel del color de la sala (los demás). La imagen se dibuja debajo y el relleno se desvanece en 0,35 s. Si no hay imagen, el relleno se queda |
| Modelo `.glb` | El glifo se encoge mientras el modelo crece desde dentro (0,3 s). Si el modelo ya estaba en caché, sale directo |
| Sala `shell` → `full` (o recién montada) | Cuadros, monumento, pedestales y rótulo suben del suelo en 0,3 s (`Entrance`). Si la intro está levantando la sala manda `Reveal` y `Entrance` no actúa |

- **El marco no cambia de tamaño:** se cuelga con la proporción conocida al montar (4:3 si aún no se sabe) y la imagen se ajusta dentro; el passe-partout ocupa el resto. Solo durante la intro puede reajustarse.
- **Anticipación:** 0,6 s después de cambiar de sala, `World.tsx` pide los `.glb` de las salas a 1 y 2 saltos y el cuadro principal de las que están a 2 (máx. 3 por tipo y distancia, una vez por sesión; `palace/prefetchPlan.ts`). Las imágenes a 1 salto las trae `prefetchNearbyPalaceImages` desde el HUD.
- **Pestaña oculta:** `PauseWhenHidden` pone el `frameloop` de R3F en `never` y lo reanuda al volver, conservando `clock.elapsedTime`. No se pausa con una sesión XR activa.
- **`prefers-reduced-motion`:** sin movimiento de salas ni modelos; los fundidos de imagen se mantienen.

### Controles

| Tecla | Acción | Fuente |
|---|---|---|
| `W A S D` / flechas | Moverse | `Player.tsx` |
| `Shift` | Correr | `Hud.tsx` (ayuda) |
| Mouse | Mirar (pointer lock) | `Player.tsx` |
| `E` | Examinar concepto o abrir la ficha; recoger la llave; usar llave en una puerta; entrar al diorama | `scene/actions.ts` |
| `M` | Marcar o desmarcar memorizado (en modo explorar) | `scene/actions.ts` |
| `T` | Enciende o apaga la conversación por voz con Aris (arranca sola al entrar al museo) | `scene/actions.ts` (`talkToAris`) |
| `Shift+T` | Escribir a Aris (abre el prompt, con micrófono manual) | `scene/actions.ts` (`openAris`) |
| `Q` | Salir del diorama | `scene/actions.ts` |
| `N` | Narrador | `ui/Narrator.tsx` |
| `G` | Dentro de un diorama: Aris repite lo que se mira (o la introducción) | `diorama/DioramaGuide.tsx` |
| `R` / `Y` | En el examen: reintentar el dictado / escribir la respuesta | `ui/ExamCard.tsx` |
| `Esc` | Pausa | Ayuda del HUD |
| `Enter` / `Espacio` / clic fuera | Volver de la pausa, o de una ficha leída con el mouse suelto (Esc no puede: el navegador no deja bloquear el puntero con Esc). `ui/resume.ts` | Panel de pausa y pie de la ficha |

En el examen, responder exige escribir, así que se libera el puntero.

### Controles táctiles (`ui/TouchControls.tsx`)

Se activan con un puntero grueso (`pointer: coarse`) o con el primer toque (`ui/useIsTouch.ts`). Ninguna acción necesita teclado:

| Gesto o botón | Equivale a |
|---|---|
| Joystick visible abajo a la izquierda (o arrastrar en cualquier punto de la mitad izquierda); empujar a fondo corre | `W A S D` + `Shift` |
| Deslizar en la mitad derecha | Mouse |
| 👁️ / ✓ / 🤖 | `E` / `M` / `T` |
| Tocar el aviso ("Examinar concepto ›", "Entrar al cuadro ›", "Volver a la sala ›", "Usar llave…") | La tecla del aviso |
| Botones en las fichas ("marcar como memorizado", ✕) y en el examen ("reintentar", "escribir") | `M`, `E`, `R`, `Y` |
| Tocar "Narrador" | `N` |

El joystick y la mirada táctil funcionan igual dentro del cuadro: `scene/moveInput.ts` (`moveAxes`, `applyTouchLook`) lo comparten `Player.tsx` y `diorama/DioramaRuntime.tsx`.

HUD responsive (sección "HUD responsive" al final de `index.css`):

- **Tamaños fluidos.** Variables en `:root` que escalan con el lado corto de la pantalla (`clamp()` + `vmin`): `--joy` (joystick), `--btn` (🤖 ✓ 👁️ y 🗺️), `--hud-font`, `--hud-gap`, `--hud-shadow`. El JS del joystick lee su radio del tamaño real (`TouchControls.tsx`).
- **Posiciones encadenadas, no fijas.** El narrador va sobre el joystick (`--joy`); los avisos van sobre el más alto entre joystick+narrador y la botonera (`--hud-bottom-stack`). La ayuda inicial se oculta mientras hay un aviso.
- **Márgenes seguros** con `env(safe-area-inset-*)` (mínimo 8 px).
- **Pantallas chicas** (`max-width: 768px` o `max-height: 520px`): minimapa como botón 🗺️ (el del cuadro, pequeño), título de la placa en dos renglones como máximo, "Repasos pendientes" solo si hay. Con poco espacio (`max-width: 420px` o `max-height: 520px`) la placa muestra solo el título. En pantallas bajas la botonera va en fila.
- **Verificación.** Barrido de 57 tamaños (320–1366 × 320–1024) con título y aviso largos: sin elementos superpuestos ni fuera de pantalla.

`ui/KeyHint.tsx` dibuja cada atajo: en escritorio `<kbd>E</kbd> Examinar`; en táctil un botón con la misma acción, o nada si la tecla no tiene equivalente. La primera vez se muestra la ayuda "Arrastra a la izquierda para moverte · desliza a la derecha para mirar" hasta el primer movimiento (`localStorage` `mus3o-touch-tip`).

## 6. HUD (`ui/Hud.tsx`) y otros componentes de `ui/`

| Componente | Función |
|---|---|
| `cardScroll.ts` | `useCardScroll`: las fichas largas se desplazan con la rueda aunque el puntero esté bloqueado en la escena; mientras queda contenido abajo, el texto se desvanece y aparece "↓ Sigue leyendo". El estado (memorizado) y las teclas van en un pie fijo |
| `ConceptInfo.tsx` | "Para saber más" muestra 4 renglones si la ficha tiene imagen y 8 si no (`extractLines`), con "Leer más" / "Ver menos" solo cuando el texto no cabe. Con una ficha abierta no aparece la pausa: con el puntero suelto se lee, se desplaza y se abren sus enlaces; al cerrarla (E o ✕) se vuelve al palacio con el puntero bloqueado (`closeCard` en `scene/actions.ts`), sin pasar por la pausa. Con el mouse suelto (Esc o alt+tab), un clic fuera de la ficha o Enter vuelven a caminar con la ficha abierta. La rueda desplaza la ficha también en Firefox, que la mide en líneas (`wheelPixels` en `ui/cardScroll.ts`) |
| `Hud` | Panel de concepto (`ConceptCard`, con el crédito del modelo 3D si es CC-BY), tarjeta de examen (`ExamCard`), llaves, repaso y ayudas de teclado. HUD liviano: el progreso va en el cartel de la sala ("N de M memorizadas · X de Y en total" con barra); "Repasos pendientes" solo si hay; Aris se oculta con una ficha abierta. Pausa en dos niveles: arriba Entrar, Examen, Repasar (si hay pendientes) y VR; en "Más opciones" "Salir del museo" (vuelve a la pantalla de inicio) y exploración libre. El simulador de tiempo se quitó de la interfaz (queda `?dias=N` en la URL para demos). La pausa lista todas las teclas. En pantallas bajas y anchas (teléfono horizontal, `max-height: 520px` + `landscape`) va en dos columnas: texto a la izquierda y controles a la derecha. El narrador se oculta durante la pausa |
| `legend.ts` | Píldora de controles abajo al centro (solo escritorio): se ve al entrar hasta el primer paso o 15 s (`INTRO_MS`) y vuelve tras 30 s quieto (`IDLE_MS`) |
| `Narrator.tsx` | En escritorio, apagado no ocupa lugar: al cambiarlo con N se ve 2 s. En táctil es el interruptor y queda siempre |
| `Minimap` | Mapa del palacio (salas, puertas, posición del jugador vía `playerPose`) |
| `ArisDialog` | Prompt y respuesta de Aris |
| `FreeExploreToggle` | Interruptor de exploración libre (puertas abiertas) |
| `Landing` | Pantalla de inicio (ver sección 2) |

## 7. Aris (`palace/arisBrain.ts`)

Asistente de estudio **sin IA**, por reglas:

- `evaluateArisQuery(query, ctx)` responde según el contexto: sala actual, conceptos sin memorizar, llaves, puertas abiertas, modo.
- Tolerancia a errores tipográficos con distancia de Levenshtein.
- Saludos, presentación, orientación hacia la siguiente sala, conteo de conceptos pendientes, pistas.
- `speakAris(text)` usa la síntesis de voz del navegador (sin librerías).
- **Menos fallback:** además de las reglas de navegación, Aris reconoce conceptos y salas **por nombre** (tildes ignoradas y un typo de tolerancia) y responde con el texto o la asociación mnemotécnica de la pieza; lista los conceptos de la sala, cuenta salas, explica los controles y el método de Loci. Las coincidencias por subcadena o Levenshtein exigen palabras de 4+ letras (evita que "escolástica" salude). Preguntas sin letras reales (`??`) no llaman a Haiku.
- **Límite de esfuerzo de la ayuda:** `askArisHelp` (`lib/api.ts`) responde con el respaldo, sin red, si ya hay una consulta en curso, si pasaron menos de 4 s desde la anterior o si se llegó a 10 por sesión; repite desde caché la misma pregunta en la misma sala.
- **Ayuda de Haiku:** cuando ninguna regla coincide, `evaluateArisQuery` devuelve `needsHelp: true` y `askAris` (store) muestra "Déjame pensarlo…" y llama a `POST /api/aris-help` (`lib/api.ts` → `askArisHelp`) con la pregunta, el título del palacio, la sala actual y hasta 12 títulos de conceptos (nunca los apuntes). Si falla o no hay IA, se muestra el respaldo guiado de siempre. Si el jugador cierra el globo o pregunta otra cosa mientras tanto, la respuesta tardía se descarta.

### Movimiento de Aris (`scene/arisMotion.ts`, `scene/ArisCompanion.tsx`)

- **Seguimiento:** muelle de amortiguación crítica en subpasos de hasta 1/120 s, con máximo de 12 m/s y 45 m/s². Anticipa parte de la velocidad del jugador para no quedarse atrás al caminar. Si un paso entra en un collider, se desliza por el eje libre. Si queda a más de 6 m, o retenido por un muro, se desvanece y reaparece a tu lado.
- **Ladeo y flotación:** se inclina hacia donde avanza (roll lateral, pitch frontal) y flota más rápido y corto al moverse; quieto, deriva unos centímetros. El ladeo y los gestos van en un grupo interior, sin mover el anclaje. El giro tiene velocidad y aceleración máximas.
- **Cambio de hombro:** arco de 1,5 s por delante del jugador, algo más bajo a mitad de camino para no tapar la mira. Ocurre cada 14 s (no mientras habla o piensa) o si el hombro actual sigue bloqueado 0,35 s. Si el arco choca, se repliega; si no cabe, se pospone 1,2 s.
- **Gestos:** escuchando se inclina hacia ti y ladea la cabeza; hablando cabecea con ritmo (de perfil); pensando pulsa despacio bajo los tres puntos; en reposo lanza miradas cortas y rápidas. Se mezclan de forma gradual.
- **Presencia:** al terminar la intro, cargar el modelo o salir de un cuadro crece desde escala 0 en 0,45 s. Al cambiar de sala se encoge en 0,3 s y reaparece igual en la posición nueva.

## 8. Otras piezas

- **`palace/keys.ts`:** llaves. Ver [memoria-y-examen.md](./memoria-y-examen.md).
- **`palace/conceptIds.ts`:** `conceptIdList` y `conceptIdSet`, ids de todos los conceptos cacheados por palacio (por referencia). Los usan el HUD, los hooks de memoria y el runtime del diorama para no reconstruir la lista en cada render o frame.
- **`memory/dueLabel.ts`:** texto del chip "N repasos pendientes" de la landing (función pura).
- **`palace/match.ts`:** `isCorrectAnswer` tolera tildes, mayúsculas y errores menores de tipeo.
- **`palace/pieceKind.ts`:** tipo de pieza de la mazmorra (`key`, `chest`, `trap`, `door`, `standard`). Lo decide el id del modelo de catálogo, no el título, para que el texto del usuario no afecte la lógica.
- **`lib/images.ts`:** resolución de imágenes con caché, deduplicación de peticiones simultáneas, reintentos con espera ante límite de Wikimedia, precarga (`prefetchPalaceImages`), línea de crédito de la licencia (`creditLine`). Ver [fuentes-e-imagenes.md](./fuentes-e-imagenes.md).
- **`lib/api.ts`:** cliente de `/api/generate-museum`. Valida la respuesta con `MuseumSchema`.
- **`theme/`:** `DEFAULT_THEME` (colores de fondo y del entorno).
- **`mocks/`:** museos de ejemplo para demos y pruebas visuales. `caraboboDiorama.ts` es un diorama de ejemplo.

## 9. Tests del frontend

`npm test -w @mus3o/web` (Vitest): **87 archivos, 960 pruebas**. Se centran en lógica pura (layout, llaves, memoria, parser, citas, imágenes, diorama). No hay pruebas de render 3D; esas se validan a mano con `?demo=…` y la skill `3d-validation`.
