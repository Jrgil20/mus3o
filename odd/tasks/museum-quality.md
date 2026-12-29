# Calidad y fiabilidad de mus3o (museo)

**Objetivo:** mejorar la calidad y la fiabilidad de mus3o (piezas 3D reconocibles, mundos vivos más ricos, generación dinámica sin crashes ni basura, flujo inicial que no se traba) delegando el trabajo en sesiones de Perplexity Computer (standard = Claude Opus 5.6; high = GPT-6.3 Astra) con un presupuesto acotado de créditos Engineering y uso mínimo del orquestador.
**Rama:** `feat/museum-quality` (creada desde `feat/share-museums` @ `c0402c0`). Entrega: commits locales por unidad; push/PR quedan a decisión del usuario.
**Runner:** `npm test -w @mus3o/shared`, `npm test -w @mus3o/server`, `npm test -w @mus3o/web`, `npm run typecheck`. Línea base (2026-12-29): shared 145/145 (7 archivos), server 266/266 (25 archivos), web 884/884 (80 archivos), typecheck limpio en los 4 workspaces.

## Specs

- **S1 — Piezas 3D reconocibles (low-poly está bien, irreconocible no).** Cita del usuario: «las generaciones que a veces me parecen tan meh o esta bien low poly pero tampoco hay que hacer algo irreconocible». Aceptación: el vocabulario controlado de la biblioteca propia entra en el prompt cacheado; hay comando `library gaps` para medir huecos; las recetas deterministas cubren más objetos frecuentes con siluetas reconocibles; tests y docs actualizados.
- **S2 — El flujo inicial no se pega.** Cita: «un buen flujo al inicio pero tampoco hay que hacer que se pegue». Aceptación: la construcción en vivo (streaming → estado → intro) no puede quedar colgada esperando a la IA ni con la cámara aérea eternamente; hay watchdog/timeout, salida/error limpios y tests deterministas de los casos límite.
- **S3 — La generación dinámica no crashea ni produce basura.** Cita: «generacion dinamica pero a veces crashea y genera una mierda». Aceptación: el pipeline completo (request → stream del modelo → parser DSL → saneo/enriquecido → eventos → cliente) tolera salida truncada, malformada, duplicada o gigante sin lanzar excepciones sin capturar ni emitir salas/grafo inválidos; hay tests de regresión con streams falsos y la UI muestra error/recuperación, nunca pantalla trabada.
- **S4 — Mundos vivos más ricos.** Cita: «a que mundos vivo pero aunlgunos son tan basicos que solo tienen un personaje y ya». Aceptación: los dioramas recreados desde la foto (`POST /api/diorama-from-image`) exigen una escena poblada (varios props y tipos, objetivo 8–14 props, entorno y detalles visibles) y un relleno determinista coherente con terreno/paleta corrige escenas demasiado pobres; tests, saneado tolerante y docs actualizados; sin romper privacidad (el cliente no envía conceptos de apuntes).
- **S5 — Orquestación y presupuesto.** Cita: «usaremos entre standar y hig de perplexity … casi toda la generacion estandar capaz algo del 3d se lo delegas a astra … define un budge realista para completar las tareas asignadas considerando que quiero gastar de perplexity y usarte al minimo». Aceptación: el trabajo lo hacen sesiones de Perplexity standard/high; el orquestador solo planifica, lanza, revisa, verifica y commitea; gasto real medido como diferencia de «Perplexity for Engineering» (`perplexity computer usage --json`); tope total 5,000 créditos; saldo regular (2,417.44) y uso semanal intactos; sin GPU ni automations.
- **S6 — Colisiones que no den asco.** Cita: «las coliciones aun son un asco». Aceptación: movimiento del jugador (museo, lobby, pasillos y dioramas) con colisión círculo-vs-caja robusta, deslizamiento suave por paredes y esquinas sin engancharse, sin atravesar muros/objetos a velocidad de carrera (subpasos/swept), sin penetrar pedestales/columnas/puertas/centerpieces, despenetración estable si aparece dentro de un collider y colliders del diorama coherentes con el radio del jugador; pruebas deterministas de deslizamiento, esquinas, túnel, despenetración y diorama; docs actualizadas.
- **S7 — Aris con movimiento vivo.** Cita: «el asistente aris se mueve de forma super estatica». Aceptación: seguimiento con física suave (muelle amortiguado/inercia, límites de velocidad y aceleración), ladeo/inclinación según el movimiento, cambio de hombro en arco suave con evitación de obstáculos, reacciones a escuchar/hablar/pensar/reposo y aparición/transición sin pop; sin allocations por frame; pruebas puras de la dinámica y typecheck/build.
- **S8 — Optimización y ocultamiento de cara al usuario.** Cita: «no hay tecnicas de optimizacion ni de ocultamiento de cara al usurio». Aceptación: transiciones/placeholders que ocultan pop-in (imágenes, modelos GLB, cambios de LOD, Aris, carga inicial), precarga de salas adyacentes, menos trabajo por frame/GC y pausa cuando la pestaña está oculta; técnicas documentadas en docs; pruebas de helpers puros y build/typecheck.
- **S9 — Ejemplos hardcodeados reformulados con Astra.** Cita: «ya que tenemos cuota fuera de nuestro budge define un mini budget y reformula los jemplos que hay con astra como hardcodeado». Aceptación: los ejemplos estáticos que ve el público (los 3 presets cortos de la landing, el texto de ejemplo del editor, los museos `?demo=historia`, `?demo=medicina`, `?demo=ia` y los textos placeholder de `?demo=compuesto`) se enriquecen y reformulan con calidad (contenido riguroso, piezas/modelos procedurales reconocibles, `imageSearch`, dioramas donde aporten) manteniéndose hardcodeados (sin IA en runtime); tests, typecheck y build verdes; sin assets binarios ni dependencias nuevas.
- **S10 — Entrega en main con instrucciones y enlace de prueba.** Cita: «y luego deaja todo en main con intruciones de correo y demas, y el enlace de probar que dig aprobar la entrega ya que esto esta claramente mas avanzado». Aceptación: `main` contiene toda la versión mejorada (fast-forward desde `feat/museum-quality` + T8), README con instrucciones claras para correr/probar y enlace de demo destacado, checklist de entrega actualizado; push a `origin main` solo si procede para actualizar el enlace de prueba; sin tocar el saldo regular ni el uso semanal.

## Tareas

Presupuesto: **tope duro 5,000 créditos Engineering** (~6.3 % de los 79,225.90 restantes al inicio; 4.8 % del total de 105,000). Base medida: `perplexity computer usage --json` el 2026-12-29 18:13 VET → `engineering.credits_used = 25,774.10`, `engineering.credits_left = 79,225.90`, `balance.credits = 2,417.44`, uso semanal 100 % restante. Cada sesión corre en `--device here` (verificado con el ping de calibración: descuenta de Engineering, no del saldo regular) con `-C /home/jr_g/Develop/mus3o`, `--project mus3o`, `--timeout` acotado y `--on-interaction deny`. El gasto real de cada sesión se anota en el `## Log` como delta de `engineering.credits_used` antes/después; `turn.usage` y `session usage` no son fiables.

| ID | Tarea | Specs | Modo / modelo | Tope (cr) | Timeout | Estado | Commit |
|---|---|---|---|---|---|---|---|
| T1 | Mundos vivos más ricos (dioramas desde foto) | S4 | **high** (GPT-6.3 Astra) | 800 | 30m | done | `fd497a5` |
| T2 | Piezas 3D reconocibles: vocabulario de biblioteca, `library gaps`, recetas deterministas | S1 | **standard** (Claude Opus 5.6) | 1,400 | 40m | done | `ed731a8` |
| T3 | Generación dinámica y flujo inicial a prueba de fallos (crash/basura/trabado) | S2, S3 | **standard** (Claude Opus 5.6) | 1,600 | 45m | done | `91b67db` |
| T4 | Reserva: revisión, arreglos de regresiones y cierre | S1–S4 | **standard** | 1,200 | 30m | no usada | — |
| T5 | Colisiones robustas (museo, lobby, pasillos, dioramas) | S6 | **standard** (Claude Opus 5.6) | 1,000 | 35m | done | `8a14e10` |
| T6 | Aris con movimiento vivo | S7 | **standard** (Claude Opus 5.6) | 900 | 30m | done | `1d1c25a` |
| T7 | Ocultamiento y rendimiento percibido | S8 | **standard** (Claude Opus 5.6) | 1,000 | 35m | done | `a822a9a` |
| T8 | Reformular ejemplos hardcodeados (presets, ejemplo y demos) | S9 | **high** (GPT-6.3 Astra) | 1,000 | 40m | done | `a40dc04` |
| T9 | Entrega en `main`, README/instrucciones, enlace de prueba y cierre | S10 | orquestador | 0 | — | done | `4025f2b` |

Suma de topes: 800 + 1,400 + 1,600 + 1,200 = **5,000 créditos**. Ronda 2 (S6–S8): se reasigna la reserva T4 no usada; topes T5 1,000 + T6 900 + T7 1,000 = **2,900**; con lo ya gastado (1,684.92) el máximo acumulado sería **4,584.92**, dejando un colchón de 415.08 dentro del tope de 5,000. **Ronda 3 (S9–S10) — mini-presupuesto fuera del tope original:** tope **1,200 créditos** (T8 hasta 1,000 + 200 de colchón), financiado con la cuota Engineering global restante (75,609.67 al abrir la ronda), sin tocar saldo regular (2,417.44) ni uso semanal. Reparto de la ronda 2+3 sobre el tope original de 5,000: 2,614.25 gastados + 1,200 = 3,814.25 máx. (colchón 1,185.75 sin usar). El agente de cada sesión no hace commits ni push: el orquestador revisa el diff, corre los tests, commitea por unidad en `feat/museum-quality` y actualiza este documento. Arranque: solo se lanza la siguiente sesión después de verificar e integrar la anterior; si una sesión se pasa de su tope o el diff no sirve, se detiene (`perplexity computer session stop --yes <id>`) y se re-encuadra con el colchón.

## Log

### L1 — Pedido original del usuario (verbatim)

quiero https://github.com/Jrgil20/mus3o mejorar museo para ello usaremos entre standar y hig de perplexity: Cómo se usa la CLI de Perplexity (lo que uso para la tesis, aplicable a cualquier proyecto):
Lo esencial
P=~/.local/bin/perplexity

# 1. Saldo antes
$P computer usage --non-interactive

# 2. Proyecto (si no existe)
$P computer projects create "Mi Proyecto"
$P computer projects list --non-interactive

# 3. Sesión en la nube, no interactiva
mkdir -p ~/Develop/MiProyecto/sesion1 && cd ~/Develop/MiProyecto/sesion1
cat > prompt.md   # instrucciones para el agente
$P computer exec --device cloud --project "Mi Proyecto" -m high --timeout 1h \
  --attach ./contexto.md \
  --events-file run.ndjson --output-last-message answer.md \
  --no-mark-viewed < prompt.md > out.log 2> run.err

# 4. Al terminar: bajar archivos generados y medir gasto
S=$(grep -oE 'tasks/[0-9a-f-]+' run.err | head -1 | cut -d/ -f2)
$P computer session assets save "$S" --to . --force
$P computer usage --non-interactive
El gasto real es la diferencia de la línea «Perplexity for Engineering» antes/después. session usage devuelve 0/Included y no sirve para medir esto. Todo lo que corras en --device cloud sale de la allowance de Engineering; el saldo regular (2,417.44) y el uso semanal quedan intactos.
Qué hace que queme más o menos
- Modo/modelo: light (Sonnet 5.6, barato) < standard (Opus 5.6) < high (GPT-6.3 Astra) < ultra (Fable 5.2, el más caro). En la tesis lo vi: diagnóstico Ultra 810 créditos en una sesión; High corto 149; sesiones Standard largas con mucho código entre 660 y 3,150.
- Duración/trabajo real: la sesión cobra por lo que el agente hace; un prompt gigante con muchos archivos y horas de autonomía gasta mucho más. --timeout 1h30m/2h es el multiplicador práctico.
- --resume <sesión> / --fork: continuar o bifurcar una sesión existente sin empezar de cero (mantiene contexto y sigue gastando).
- computer loop --verify "<comando>" --max-iters 50: el agente itera hasta que el comando pase; quema bastante si el criterio es duro. Tiene --escalate-model ultra tras fallos.
- --gpu: GPU gestionada de Computer (revisa $P computer gpu status antes; puede ser gasto aparte).
- automations create: sesiones programadas; útil, pero pueden quemar saldo solas.
- --skill, --add-dir, --worktree, --incognito, --effort como ajustes. , que no me convence de mus3o? que fue de un hackatoan y lo siento tan roto desde las generaciones que a veces me parecen tan meh o esta bien low poly pero tampoc hayq ue hacer algo irreconozible okay un buen flujo al inicio pero tampoco hayqque hacer que se pegue, ojo generacion dinamica pero a veces crashea y genera una meirda, a que mundos vivo pero aunlgunos son tan basicos que solo tien un personjae y ya, casi oda la generacion estandar capaz algo del 3d se lo delegas a astra, ojo no gastes de tu cuota, orquesta sin gastar mucha cuota que todo lo hga claude y sastra en perplexitti standar y high no necesitas mucho budget me parece define un budge realista para compleatar las tareas aignadass considerando que quiero gastar o de perplexity y usarte al minimo

### L2 — Exploración, línea base y calibración (2026-12-29, orquestador)

- Repo local `~/Develop/mus3o`; rama actual `feat/share-museums` @ `c0402c0` (1 commit sobre `dev` @ `b7c7c12`). GitHub: `Jrgil20/mus3o` público, issues deshabilitadas. Se creó `feat/museum-quality` desde `feat/share-museums` y se ignoró `.local/` en git.
- Línea base verificada: shared 145/145, server 266/266, web 884/884, `npm run typecheck` limpio.
- Hallazgos de partida: biblioteca con 146 entradas (126 aprobadas, 20 pending, todas `origin: ai`); sin comando `gaps` ni vocabulario controlado en prompts (fases 2–3 de `docs/plan-biblioteca-modelos.md` pendientes); generación de dioramas desde foto con `MIN_PROPS=3` y `MAX_INSTANCES=160`; streaming en vivo depende de `done` sin watchdog de tiempo; sin `ANTHROPIC_API_KEY` local (la validación con IA real queda para producción).
- Calibración de facturación: sesión ping `cedf78ca-d3ad-4296-97a6-5818a573881a` en `--device here -m standard` (timeout 2m, `--no-project`): 8.58 créditos de Engineering (25,765.52 → 25,774.10); `balance.credits` y uso semanal sin cambios. Confirmado que `--device here` también descuenta de Engineering.
- Proyecto Perplexity `mus3o` creado. Presupuesto aprobado por el pedido del usuario: tope duro 5,000 créditos; T1 high/Astra (800), T2 standard (1,400), T3 standard (1,600), T4 reserva (1,200). Se lanza T1.
- Mirror Engram: pendiente (herramientas Engram no disponibles en esta sesión).

### L3 — Lanzamiento de T1 (18:20 VET)

- Sesión T1 `c659fe97-58a8-4c99-b726-e5d7bd3d7c44` (high / GPT-6.3 Astra, `--device here`, `--project mus3o`, `--timeout 30m`, `--on-interaction deny`, tope 800 cr) lanzada en segundo plano con el prompt `.local/perplexity/t1-dioramas/prompt.md`; salida en `.local/perplexity/t1-dioramas/{run.ndjson,out.log,run.err,answer.md}`.

### L4 — Cierre de T1 (2026-12-29, orquestador)

- Sesión `c659fe97-58a8-4c99-b726-e5d7bd3d7c44` terminó con exit 0. **Gasto real: 311.91 cr** (Engineering 25,774.10 → 26,086.01); quedan 78,913.99 de Engineering. Regular y semanal intactos. Acumulado del proyecto: 320.49 cr (8.58 calibración + 311.91 T1) de 5,000.
- Revisión: `PHOTO_SYSTEM_PROMPT` pide 8–14 props y 3+ tipos visibles sin inventar; `buildPhotoDiorama` rellena escenas de 1–5 props hasta 6 con escenografía lateral determinista según terreno/luz/paleta/kind (interior: columnas/arcos; microscópico: biología; sin tocar protagonistas ni `pieceId`); corrige el tope de 160 instancias por redondeo; `PROMPT_VERSION = "v2"` con respaldo de semillas `v1` solo para la demo offline; sin cambios de contrato ni de privacidad. Docs actualizadas (`docs/diorama.md`, `docs/servidor.md`).
- Verificación del orquestador: server 278/278 (25 archivos), shared 145/145 (7), typecheck limpio; web sin cambios (la sesión reportó 884/884). Commit T1: `fd497a5`.
- Siguiente: T2 (standard, tope 1,400).

### L5 — Lanzamiento de T2 (18:3x VET)

- Sesión T2 `5cac92af-4994-4a7e-ad4e-4533f7794a27` (standard / Claude Opus 5.6, `--device here`, `--project mus3o`, `--timeout 40m`, `--on-interaction deny`, tope 1,400 cr) lanzada en segundo plano con `.local/perplexity/t2-3d/prompt.md`; salida en `.local/perplexity/t2-3d/`.

### L6 — Cierre de T2 (2026-12-29, orquestador)

- Sesión `5cac92af-4994-4a7e-ad4e-4533f7794a27` terminó con exit 0. **Gasto real: 527.65 cr** (Engineering 26,086.01 → 26,613.66); quedan 78,386.34. Acumulado del proyecto: 848.14 cr de 5,000.
- Revisión: `libraryVocabulary()` mete las 126 keywords aprobadas (~1,270 chars, ≤1,400) en un único bloque `cache_control` estático en `dslSystem` para tema, apuntes y flujo DSL (se refresca al reiniciar); `libraryGaps.ts` registra origen/huecos por generación en `.cache/library-gaps.json` (cola serializada, fallos no rompen la generación, solo palabras y conteos) y `library gaps [--limit N]` los muestra; `fallbackShapes.ts` añade 37 familias concretas (4–8 partes, tonos medios) y ahora la keyword manda sobre el título; tono oscuro aclarado; docs actualizadas. `stream.test.ts` conserva un test lento preexistente (~10 s, no tocado).
- Verificación del orquestador: server 329/329 (27 archivos), shared 145/145 (7), typecheck limpio; CLI `library gaps` responde sin errores; web sin cambios (la sesión reportó 884/884). Commit T2: `ed731a8`.
- Siguiente: T3 (standard, tope 1,600).

### L7 — Lanzamiento de T3 (18:5x VET)

- Sesión T3 `ceda5c61-5a1f-4a46-96db-fcf3f2d554b6` (standard / Claude Opus 5.6, `--device here`, `--project mus3o`, `--timeout 45m`, `--on-interaction deny`, tope 1,600 cr) lanzada en segundo plano con `.local/perplexity/t3-reliability/prompt.md`; salida en `.local/perplexity/t3-reliability/`. Doc `docs(odd)` de cierre T1/T2 commiteado en `e384205`.

### L8 — Cierre de T3 y del proyecto (2026-12-29, orquestador)

- Sesión `ceda5c61-5a1f-4a46-96db-fcf3f2d554b6` terminó con exit 0. **Gasto real: 836.78 cr** (Engineering 26,613.66 → 27,450.44); quedan **77,549.56**. Acumulado del proyecto: **1,684.92 cr de 5,000** (calibración 8.58 + T1 311.91 + T2 527.65 + T3 836.78 = 1,684.92; 33.7 % del tope). Reserva T4 sin usar: **3,315.08 cr** ahorrados. Saldo regular (2,417.44) y uso semanal intactos en todas las mediciones.
- Revisión T3: `stream.ts` añade `watchedText` (timeout primera sala 60 s / silencio 30 s / cierre 3D 60 s, configurables por `STREAM_*_TIMEOUT_MS`), valida cada sala contra `MuseumStreamEventSchema`, filtra aristas a salas emitidas, descarta salas/piezas cortadas (`lenient` + `dropIncomplete`), rechaza respuestas sin ROOM/PIECE en flujo, relaja quiz→exploration y biography→education, remapea el grafo tras sanear ids y cierra con respaldo determinista sin cachear si fallan los modelos; `app.ts` captura fallos previos del handler y no gasta cupo si hay caché; cliente: watchdogs 75 s / 120 s, línea NDJSON dañada se salta, salas parciales válidas al recargar (`mode: exploration`), «Cancelar»/Esc siempre disponible en la intro y «Saltar» con ≥1 sala; el palacio anterior se conserva con su progreso si se cancela/falla sin salas. Docs y `.env.example` actualizados.
- Verificación del orquestador: shared **154/154** (8 archivos), server **351/351** (28), web **900/900** (80), `npm run typecheck` limpio y `npm run build` completo OK (solo aviso preexistente de tamaño de chunks). Commit T3: `91b67db`.
- T4 no lanzada: sin regresiones ni pendientes bloqueantes; gasto total 1,684.92 de 5,000. Pendientes honestos: validación manual en navegador del flujo en vivo (cancelar/saltar/descenso) y de la generación con IA real (no hay `ANTHROPIC_API_KEY` local); push/PR de `feat/museum-quality` quedan a decisión del usuario.
- Mirror Engram: pendiente (herramientas no disponibles).

### L9 — Segunda ronda: colisiones, Aris y ocultamiento (2026-12-29, orquestador)

Pedido del usuario (verbatim):

> que mieda, las coliciones aun son un asco el asistente aris se mueve de forma super estatica no hay tecnicas de optimizacion ni de ocultamiento de cara al usurio

- Continúa la misma rama y el mismo tope de 5,000 créditos (gastados 1,684.92; restan 3,315.08 del tope). Nueva ronda con tres sesiones standard: T5 colisiones (tope 1,000, 35m), T6 Aris (900, 30m), T7 ocultamiento/rendimiento percibido (1,000, 35m); máximo acumulado 4,584.92 y colchón 415.08.
- Diagnóstico de partida: `moveWithCollisions` compara AABB cuadrados (esquinas invisibles), no hace subpasos ni despenetración (ignora todas las cajas en las que ya está), y en dioramas `dioramaBoxes` resta radio al collider mientras `moveWithCollisions` lo vuelve a sumar; Aris es un holograma con lerp exponencial y bobbing (sin inercia, ladeo ni transición de hombro en arco); las imágenes/modelos/LOD/arranque usan `Suspense fallback={null}` y swaps instantáneos (pop-in) sin placeholders ni fades, y no hay pausa al ocultar la pestaña.
- **Lanzamiento T5:** sesión `f4282da1-0c2f-4c06-87e4-f683dca3853a` (standard/Opus 5.6, `--device here`, `--project mus3o`, `--timeout 35m`, `--on-interaction deny`, tope 1,000 cr), prompt `.local/perplexity/t5-collisions/prompt.md`. Baseline Engineering antes de T5: 28,132.51 usados / 76,867.49 restantes (incluye actividad de otras sesiones de la cuenta, no solo mus3o; el delta de T5 se mide contra este valor).

### L10 — Cierre de T5 y lanzamiento de T6 (2026-12-29, orquestador)

- Sesión T5 `f4282da1-0c2f-4c06-87e4-f683dca3853a` terminó con exit 0. **Gasto real: 392.61 cr** (Engineering 28,132.51 → 28,525.12). Acumulado del proyecto: **2,077.53 de 5,000**; restan 2,922.47 del tope. El saldo regular y el semanal siguen intactos.
- Revisión T5: `moveWithCollisions` pasa a círculo (`PLAYER_R` 0.35) contra caja/círculo/`slab` girado con punto más cercano (esquinas redondeadas), subpasos de 0.3 radios, deslizamiento por empuje fuera de cada contacto y despenetración (lado más corto; si dos cajas se empujan, hueco libre más cercano con anillos). `Box` admite `r` y `slab` opcionales; pedestales (r 0.5), centerpieces redondos, logo del lobby (r 0.95) y arcos/nichos diagonales usan su planta real; `w`/`d` quedan como envolvente. Dioramas: `dioramaBoxes` usa radio real + `DIORAMA_PLAYER_R` 0.4 una sola vez; `stepDiorama` desliza por la orilla del agua; VR `validateTeleport` sale del borde si empieza dentro. Tests nuevos `palace/collisions.test.ts` y ampliados; docs actualizadas. Pendientes honestos: jambas del modelo de puerta sin medir (asset binario) y salida instantánea de un collider (salto de cámara de hasta ~0.85 m).
- Verificación del orquestador: web **922/922** (81 archivos), typecheck limpio; shared/server sin cambios (la sesión reportó 154/154 y 351/351 y build OK). Commit T5: `8a14e10`.
- **Lanzamiento T6:** sesión `ab2e0290-ebf3-436d-b0e5-ee85a9ba88a8` (standard/Opus 5.6, `--device here`, `--project mus3o`, `--timeout 30m`, `--on-interaction deny`, tope 900 cr), prompt `.local/perplexity/t6-aris/prompt.md`; baseline Engineering 28,606.21 usados (hay +81.09 de actividad ajena a mus3o en la cuenta entre medio; el delta de T6 se mide contra este valor).

### L11 — Cierre de T6 y lanzamiento de T7 (2026-12-29, orquestador)

- Sesión T6 `ab2e0290-ebf3-436d-b0e5-ee85a9ba88a8` terminó con exit 0. **Gasto real: 211.58 cr** (Engineering 28,606.21 → 28,817.79). Acumulado del proyecto: **2,289.11 de 5,000**; restan 2,710.89 del tope. Regular y semanal intactos.
- Revisión T6: nuevo módulo puro `arisMotion.ts` (muelle crítico con subpasos ≤1/120 s, máx 12 m/s y 45 m/s², feed-forward del 50 % de la velocidad del jugador, límites de giro, `bankAngles`, `stepShoulder`/`arcPosition`/`arcIsClear` para el arco de hombro de 1.5 s con repliegue si choca, pesos de actividad y `glance` de miradas); `ArisCompanion.tsx` usa la dinámica nueva con grupos separados anclaje/gesto, aparición por escala en 0.45 s y desvanecimiento si queda a >6 m o atascado; `computeArisPosition` escribe en `out` reutilizable (sin allocations por frame) y `arisCollides` queda exportado; 17 tests nuevos en `arisMotion.test.ts`; docs actualizadas. Pendientes honestos: validación visual del arco/amplitud de gestos, giro de 180° puede rozar la cámara y el GLB no trae clips reproducidos (todo procedural).
- Verificación del orquestador: web **939/939** (82 archivos), typecheck limpio; la sesión reportó shared 154/154, server 351/351 y build OK. Commit T6: `1d1c25a`.
- **Lanzamiento T7:** sesión `a3298aef-8710-420f-b046-9eed065a5f71` (standard/Opus 5.6, `--device here`, `--project mus3o`, `--timeout 35m`, `--on-interaction deny`, tope 1,000 cr), prompt `.local/perplexity/t7-perf/prompt.md`; baseline Engineering 28,817.79 usados (sin actividad ajena entre T6 y este punto).

### L12 — Cierre de T7 y de la segunda ronda (2026-12-29, orquestador)

- Sesión T7 `a3298aef-8710-420f-b046-9eed065a5f71` terminó con exit 0. **Gasto real: 325.14 cr** (Engineering 28,817.79 → 29,142.93). Acumulado del proyecto: **2,614.25 de 5,000** (52.3 %); quedan 2,385.75 del tope sin usar. Regular (2,417.44) y semanal (100 %) intactos en todas las mediciones. Nota: la línea global de Engineering de la cuenta subió más por sesiones ajenas a mus3o; los totales de arriba son solo los deltas de nuestras sesiones.
- Revisión T7: `Painting.tsx` muestra yeso con título (principales/portales) o panel de color y hace cross-fade de 0.35 s al llegar la textura, con marco de proporción fija (`paintingFit.ts`); `DynamicTotem.tsx` mantiene el respaldo y hace cross-fade de 0.3 s al GLB (corrige además la doble elevación del respaldo en el pedestal); `Room.tsx`/`Entrance.tsx` suben el contenido 0.3 s al pasar a `full` (respeta intro `Reveal` y `prefers-reduced-motion`); `App.tsx` vela la carga con marca hasta el segundo frame; `World.tsx` precarga GLB a 1–2 saltos y cuadro principal a 2 (máx. 3 por tipo, una vez por sesión) y pausa el frameloop con pestaña oculta sin romper XR ni el reloj (`visibilityPause.ts`); `images.ts` libera también la imagen principal al expulsar una sala (arregla pérdida al volver); docs y catálogo (técnicas 19–22) actualizados. Pendientes honestos: sin medir FPS en hardware real; montar una sala sigue costando lo mismo (la entrada solo lo disimula); imágenes con proporción distinta pueden verse con más passe-partout.
- Verificación del orquestador: shared **154/154** (8), server **351/351** (28), web **954/954** (86), `npm run typecheck` limpio, `npm run build` OK (aviso preexistente de chunks >500 kB). Commit T7: `a822a9a`.
- Cierre: T5–T7 completas; gasto total de la ronda 1+2 **2,614.25 de 5,000** (929.33 en la ronda 2). Servidor del 3001 reconstruido y reiniciado con el build nuevo para revisión visual del usuario. Pendientes honestos: probar a mano colisiones (esquinas/puertas/dioramas), animación de Aris (arco de hombro/gestos), fades/LOD y la generación con IA real (sin `ANTHROPIC_API_KEY` local); push/PR de `feat/museum-quality` queda a decisión del usuario. Mirror Engram pendiente (herramientas no disponibles).

### L13 — Tercera ronda: ejemplos hardcodeados con Astra y entrega en main (2026-12-29, orquestador)

Pedido del usuario (verbatim):

> ya que tenemos cuota fuera de nuestro budge define un mini budget y reformula los jemplos que hay con astra como hardcodeado  y luego deaja todo en main con intruciones de correo y demas, y el enlace de probar que dig aprobar la entrega ya que esto esta claramente mas avanzado

- **Mini-presupuesto ronda 3:** tope **1,200 créditos Engineering** (T8 con tope 1,000 y timeout 40m; 200 de colchón para ajustes), fuera del tope original de 5,000 y financiado con la cuota global restante. Baseline Engineering antes de T8: **29,390.33 usados / 75,609.67 restantes** (incluye actividad ajena a mus3o en la cuenta; el delta de T8 se mide contra este valor). Saldo regular 2,417.44 y semanal 100 % restantes intactos.
- **Lanzamiento T8:** sesión high/Astra (`-m high`, `--device here`, `--project mus3o`, `--timeout 40m`, `--on-interaction deny`) con prompt `.local/perplexity/t8-examples/prompt.md`. Objetivo S9: reformular y enriquecer los ejemplos hardcodeados visibles (3 presets cortos de la landing, `EXAMPLE_TEXT`, `?demo=historia`, `?demo=medicina`, `?demo=ia` y textos placeholder de `?demo=compuesto`) sin IA en runtime, con tests/typecheck/build verdes.
- **T9 (orquestador):** revisar/commitear T8, verificar suites completas, dejar `main` con toda la versión mejorada (fast-forward), actualizar README con instrucciones para correr/probar y enlace de demo destacado, actualizar checklist de entrega y decidir push a `origin main` para refrescar el enlace de prueba.

### L14 — Cierre de T8 y entrega T9 (2026-12-29, orquestador)

- Sesión T8 `3f3a9304-3b47-43bc-ac02-df82e51a1d3b` (high/Astra) terminó con exit 0. **Gasto real medido: 1,119.23 cr** (Engineering 29,390.33 → 30,509.56; la línea global puede incluir actividad ajena a mus3o en la cuenta). **Mini-presupuesto ronda 3: 1,119.23 / 1,200 cr** (quedan 80.77 de colchón). El tope de la sesión (1,000) se superó en 119.23, absorbido por el colchón del mini-presupuesto. Acumulado histórico del proyecto (rondas 1+2+3): **3,733.48 cr**; respecto al tope original de 5,000 quedan 1,266.52 sin usar. Saldo regular (2,417.44) y semanal (100 %) intactos.
- Revisión T8: presets de la landing a 5 salas / 20 piezas cada uno (60 piezas totales, antes 28), 30 recetas procedurales nuevas en `pcAssets`/`bioAssets`/`romanAssets`, `imageSearch` en español y 1 diorama estático por preset; `EXAMPLE_TEXT` a 5 salas / 25 conceptos; `?demo=historia` 4 salas / 12 piezas / 4 dioramas (Carabobo conserva enlaces); `?demo=medicina` 14 glifos sustituidos por modelos procedurales conservando IDs y dioramas; `?demo=ia` pasa a museo real de clasificación con 4 salas / 16 piezas / diorama de red neuronal; `?demo=compuesto` con 38 textos reales; tests nuevos `mocks/examples.test.ts`; `docs/frontend.md` actualizado. Todo hardcodeado, sin IA en runtime. Pendientes honestos: sin validación visual WebGL ni resolución real de títulos Wikimedia; aviso preexistente de chunks >500 kB.
- Verificación del orquestador: shared **154/154** (8), server **351/351** (28), web **960/960** (87), `npm run typecheck` limpio, `npm run build` OK. Commit T8: `a40dc04`.
- T9 (orquestador): README actualizado con novedades, demos nuevas, instrucciones de ejecución local/producción, enlace de prueba destacado, estado de entrega y texto listo para enviar por correo; `docs/estado-y-pendientes.md` (checklist de entrega), `project-description.md` y `docs/deployment-render.md` actualizados (repo `Jrgil20/mus3o`, rama `main`). `main` pasa por fast-forward a la versión mejorada y se empuja `origin main` para refrescar el enlace de prueba; build local reconstruido y servidor del 3001 reiniciado.

### L15 — Cierre de T9 y entrega final (2026-12-29, orquestador)

- **T9 completa:** `README.md` actualizado (novedades, demos nuevas, instalación/desarrollo y build de producción, enlace de prueba destacado, estado de entrega, contacto y texto listo para enviar por correo); `docs/estado-y-pendientes.md` con checklist de entrega al día; `project-description.md` y `docs/deployment-render.md` apuntando a `Jrgil20/mus3o` y rama `main`.
- **Git:** `main` avanzó por fast-forward de `500e0f6` a `4025f2b` (incluye rondas 1–3 + T9) y se empujó a `origin/main` (`500e0f6..4025f2b`). Commit T9: `4025f2b`.
- **Verificación final:** shared **154/154** (8), server **351/351** (28), web **960/960** (87), `npm run typecheck` limpio, `npm run build` OK (14.40 s en main; aviso preexistente de chunks >500 kB).
- **Local:** servidor reconstruido y reiniciado en `http://localhost:3001` (`/api/health` OK; bundle `assets/index-DvmP3dUM.js`), pestaña abierta en el navegador del usuario.
- **Gasto final:** T8 **1,119.23 cr**; ronda 3 **1,119.23 / 1,200** (colchón 80.77); acumulado mus3o **3,733.48 cr**. La línea global de Engineering terminó en 30,742.30 (+232.74 de actividad ajena a mus3o después de T8; no hubo más sesiones nuestras). Saldo regular 2,417.44 y semanal 100 % intactos. No queda ninguna sesión de Perplexity corriendo.
- **Pendientes honestos:** validación visual/manual en navegador de los ejemplos reformulados, colisiones, Aris y fundidos; la generación con IA real sigue necesitando `ANTHROPIC_API_KEY`; el despliegue de Render tarda en propagar el nuevo `main` (se verificará el enlace de prueba).

### L16 — Verificación del enlace público (2026-12-29, orquestador)

- Tras más de 5 minutos del push a `origin/main`, `https://mus3o.onrender.com/` sigue sirviendo el bundle anterior (`assets/index-BcKlZvLp.js`, uptime continuo): Render no redesplegó automáticamente desde `Jrgil20/mus3o`. `origin/main` sí está en `03da5ca` y el build local del puerto 3001 sí sirve el nuevo (`assets/index-DvmP3dUM.js`). No hay `RENDER_API_KEY` ni CLI de Render en el entorno; para refrescar el enlace público hay que conectar el servicio de Render a `Jrgil20/mus3o` rama `main` o lanzar un Manual Deploy desde el dashboard.
