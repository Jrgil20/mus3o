# mus3o · team-5 🏆 1er Lugar General (Ganador Platanus Hack 26)

[![Ganador 1er Lugar](https://img.shields.io/badge/%F0%9F%8F%86%20Platanus%20Hack%2026-1er%20Lugar%20(%231%20de%2022)-gold?style=for-the-badge)](https://hack.platan.us/) [![Demo en vivo](https://img.shields.io/badge/Demo%20en%20vivo-mus3o.onrender.com-success?style=for-the-badge)](https://mus3o.onrender.com/) ![Track](https://img.shields.io/badge/Track-Three--Dimensional-orange?style=for-the-badge) ![React](https://img.shields.io/badge/React%20Three%20Fiber-3D-blue?style=for-the-badge) ![Anthropic](https://img.shields.io/badge/Anthropic-Claude%205.5-black?style=for-the-badge)

<p align="center">
  <img src="./project-logo.png" alt="Logo de mus3o" width="220" />
</p>

<p align="center">
  🥇 <strong>PROYECTO GANADOR DEL 1ER LUGAR GENERAL — PLATANUS HACK 26</strong><br/>
  <strong>Score final ponderado: 80.7 / 100 (#1 de 22 equipos)</strong> · Promedio general: 49.1<br/>
  <em>#1 en Originalidad (100.0) · #1 en Ejecución (87.2) · #1 en Ambición (82.4) · #1 en Aspecto Técnico (82.4)</em>
</p>

<p align="center">
  <img src="./assets/platanus-hack-ganador.png" alt="Resultados oficiales Platanus Hack 26 - mus3o #1 de 22 equipos" width="560" />
</p>

<p align="center">
  <strong>Transforma apuntes de estudio y temas complejos en palacios de la memoria 3D explorables en primera persona.</strong><br/>
  Basado en el método de Loci, modelos 3D dinámicos, dioramas inmersivos y repaso espaciado con validación criptográfica y estricta disciplina de costos.<br/>
  🌐 <strong>Probar ahora:</strong> <a href="https://mus3o.onrender.com/">https://mus3o.onrender.com/</a> · <strong>Código:</strong> <a href="https://github.com/Jrgil20/mus3o">github.com/Jrgil20/mus3o</a><br/>
  ✅ <strong>Estado de entrega:</strong> versión mejorada y verificada, lista para aprobar la entrega.
</p>

---

## 📸 Así se ve

| | |
|:---:|:---:|
| ![Portada de mus3o](./docs/screenshots/01-portada.jpg) | ![Un PDF de pediatría convertido en un museo de 8 salas](./docs/screenshots/02-museo-desde-tus-apuntes.jpg) |
| **Portada.** Pegas tus apuntes o adjuntas un PDF. | **Tus apuntes se vuelven un museo.** Un PDF de pediatría, 8 salas. |
| ![Una sala por dentro](./docs/screenshots/03-sala-por-dentro.jpg) | ![Ficha de un concepto con su cita](./docs/screenshots/04-ficha-con-cita.jpg) |
| **Cada concepto es un objeto** sobre su pedestal. | **Cada ficha cita la línea de tus apuntes** de donde sale. |
| ![Mundo vivo recreado desde una pintura real](./docs/screenshots/05-mundo-vivo.jpg) | ![Curva del olvido](./docs/screenshots/06-curva-del-olvido.jpg) |
| **Mundo vivo:** entras a la pintura real del tema, recreada en 3D, y Aris te cuenta lo que ves. | **Curva del olvido:** lo que no repasas se agrieta y se rompe. |
| ![Modo VR](./docs/screenshots/07-modo-vr.jpg) | |
| **Modo VR** con un visor de cartón y el celular. | |

---

## 🏛️ Qué es mus3o

**mus3o** revoluciona el aprendizaje activo convirtiendo texto plano en una experiencia tridimensional inmersiva:
- **Salas Temáticas y Totems 3D:** Cada tema genera una sala arquitectónica conectada mediante grafos de prerrequisitos (DAG), con pedestales y modelos 3D que anclan visualmente cada concepto.
- **Ventanas a Dioramas:** Cuadros interactivos que permiten "entrar" a maquetas 3D vivas (con terreno procedural, atmósfera y personajes) para consolidar recuerdos de eventos históricos, geográficos y biológicos.
- **Curva de Olvido y Examen:** Algoritmo mnemotécnico que calcula qué conceptos requieren repaso. Al dominar una sala, desbloqueas su llave dorada para abrir las puertas hacia salas avanzadas.
- **Aris (Guía Inteligente):** Un asistente de estudio que te acompaña en el recorrido, orientándote mediante síntesis de voz y respuestas contextuales ultra-rápidas.
- **Trazabilidad Epistémica:** Cada concepto cita directamente el fragmento exacto de los apuntes originales; el servidor valida mecánicamente su veracidad contra el texto fuente.

## ✨ Novedades de esta versión

- **Ejemplos hardcodeados reformulados:** los museos listos y las demos se pueden recorrer sin IA ni costo por usuario. Arquitectura de Computadores, Biología Celular e Imperio Romano pasaron a **5 salas y 20 conceptos** cada uno (con diorama estático y modelos procedurales propios); Historia de la Computación (12 salas) e Infecciones osteoarticulares (8 salas, 49 conceptos) siguen como recorridos estrella. `?demo=ia` es ahora un museo técnico real de clasificación con red neuronal, `?demo=historia` suma 4 dioramas y `?demo=medicina` usa 14 modelos procedurales.
- **Colisiones sólidas:** movimiento círculo-vs-forma con subpasos, deslizamiento en paredes/esquinas, despenetración y colliders ajustados a pedestales, arcos, logo del lobby y dioramas.
- **Aris con movimiento vivo:** muelle crítico con inercia y límites, ladeo, cambio de hombro en arco que evita obstáculos, gestos según actividad y transiciones sin pop.
- **Rendimiento percibido:** placeholders y fundidos en cuadros/modelos/salas, velo de carga inicial, precarga de salas vecinas y pausa del render con la pestaña oculta.
- **Museos de la comunidad:** comparte un museo con enlace corto (`/m/<id>`) y aparece en la portada.

---

## ⚡ Arquitectura de Alto Rendimiento y Control de Costos

Diseñado bajo el principio de que **la IA razona y el código ensambla**, mus3o implementa un pipeline optimizado que reduce el costo por museo en más de un **70%–84%**:

1. **Pipeline Low-Token DSL:** En lugar de generar JSON procedural masivo (~10.900 tokens), la IA produce un DSL compacto (~1.800 tokens) que el servidor traduce a geometría 3D y grafos sin fallas.
2. **Prompt Caching Ephemeral:** Instrucciones y contratos fijados en caché de Anthropic, reduciendo el 90% del costo en tokens de entrada recurrentes.
3. **Búsqueda e Hidratación 3D Externa:** Integración con Poly Pizza para descargar modelos `.glb` reales low-poly (0 tokens LLM). Solo los faltantes usan fallback económico con Claude Haiku 5.5.
4. **Caché Multi-Nivel:** LRU en memoria y persistencia atómica en disco (`.cache/museums`) respaldada con validación Zod. Repeticiones y consultas concurrentes cuestan **$0.00 USD**.

> 📊 Al construir mus3o con un agente de código, la caché de prompts ahorró **~USD 246 en 7 días** (99 % de aciertos; gasto real USD 29 frente a ~USD 275). Consulta el desglose completo en el [Catálogo de Optimizaciones](./docs/catalogo-optimizaciones.md) y el [Reporte de Costos y Ahorro](./docs/reporte-costos-y-ahorros.md).

<p align="center">
  <img src="./assets/cost-optimization-proof.jpg" alt="Métricas reales de optimización de costos y ahorro de tokens en Anthropic" width="100%" />
</p>

---

## 🚀 Inicio Rápido

### Requisitos
- **Node.js:** v20+
- **Gestor de paquetes:** `pnpm` (recomendado) o `npm`

### Instalación y Ejecución

```bash
# 1. Clona el repositorio y entra al directorio
git clone https://github.com/Jrgil20/mus3o.git
cd mus3o

# 2. Configura las variables de entorno (opcional)
cp .env.example .env
# Añade ANTHROPIC_API_KEY solo si quieres generar museos con IA o dioramas desde foto.
# Sin API key funcionan los museos listos, los ?demo=..., el lobby y «Construir offline».

# 3. Instala dependencias y corre en desarrollo
npm install
npm run dev
```

La aplicación web estará disponible en `http://localhost:5173` y el servidor en `http://localhost:3001`.

Para correr el build de producción en local (un solo servidor en el puerto 3001):

```bash
npm run build
npm start
# abre http://localhost:3001
```

También puedes acceder a la versión desplegada en vivo en [https://mus3o.onrender.com/](https://mus3o.onrender.com/). Para correr las pruebas: `npm test -w @mus3o/shared`, `npm test -w @mus3o/server`, `npm test -w @mus3o/web` y `npm run typecheck`.

### 🎮 Demos Rápidas (Parámetros de URL)

Puedes probar de inmediato los ejemplos hardcodeados y mecánicas avanzadas agregando parámetros a la URL:

| Parámetro | Experiencia |
|---|---|
| `?demo` | Biología celular en 5 salas y 25 conceptos (mismos apuntes que «Construir offline») |
| `?demo=ia` | Museo técnico de IA: clasificador de frutas, 4 salas, 16 piezas y diorama de red neuronal |
| `?demo=historia` | Independencia de Venezuela: 4 salas, 12 piezas y 4 dioramas (Carabobo, Boyacá, Angostura, Maracaibo) |
| `?demo=medicina` | Corazón, célula y neurona: 3 salas y 14 modelos procedurales con dioramas |
| `?demo=dungeon` | Integración del generador procedural de mazmorras medievales |
| `?demo=compuesto` | Composición modular de dioramas por biblioteca (8 salas, 38 piezas) |

En la portada también hay **5 museos listos** que se abren al instante, sin IA ni costo por usuario: **Por amor al arte: Historia de la Computación** (12 salas), **Infecciones osteoarticulares** (8 salas y 49 conceptos con citas de un PDF real de pediatría), **Arquitectura de Computadores**, **Biología Celular** e **Imperio Romano** (estos tres con 5 salas, 20 conceptos y diorama estático cada uno).

---

## 📚 Documentación Técnica

Toda la especificación técnica vive en el directorio [`docs/`](./docs/README.md):

| Documento | Enfoque |
|---|---|
| [arquitectura.md](./docs/arquitectura.md) | Visión holística del monorepo, ciclo de datos y separación por capas |
| [catalogo-optimizaciones.md](./docs/catalogo-optimizaciones.md) | **22 optimizaciones activas implementadas** (LLM, red, WebGL/Three.js, frontend y almacenamiento) |
| [reporte-costos-y-ahorros.md](./docs/reporte-costos-y-ahorros.md) | Tarifas de Anthropic, métricas reales medidas y proyección de escala |
| [servidor.md](./docs/servidor.md) | Endpoints Express, DSL, rate limits, prompts, assets y deduplicación |
| [frontend.md](./docs/frontend.md) | React Three Fiber, Zustand, HUD, shaders y controles de cámara |
| [contrato-shared.md](./docs/contrato-shared.md) | Esquemas de datos universales validados con Zod (`@mus3o/shared`) |
| [memoria-y-examen.md](./docs/memoria-y-examen.md) | Mecánica de olvido espaciado, máquina del tiempo y llaves |
| [diorama.md](./docs/diorama.md) | Renderizado de maquetas 3D, atmósfera y shaders de viento |
| [seguridad.md](./docs/seguridad.md) | Políticas de privacidad efímera, aislamiento de prompts y mitigación DoS |
| [desarrollo.md](./docs/desarrollo.md) | Guía para colaboradores, convenciones de commit y testing |

---

## 👥 Equipo (Team 5)

**Mentor:** Anthony Nardelli

| Miembro | Rol / Enfoque | Perfil GitHub |
|---|---|---|
| **Daniel Bruno** | Core 3D, Three.js & Dioramas | [@holeekey](https://github.com/holeekey) |
| **Jesus Rodolfo Gil Farias** | Arquitectura, Backend & Optimización de IA | [@jrgil20](https://github.com/jrgil20) |
| **Valeria Riera** | UX/UI, Accesibilidad & Frontend | [@ingvaleriariera](https://github.com/ingvaleriariera) |
| **Massiel Paola Perozo Ballestero** | Diseño, Audio & Dinámicas Sensoriales | [@massiperozo](https://github.com/massiperozo) |
| **Gabriel Castellano** | Frontend, Integración de Estado & Audio | [@gdcastellano](https://github.com/gdcastellano) |

---

## 📍 Evento

- **Hackathon:** Platanus Hack 26: Caracas ft. Yummy Project
- **Duración:** 36 horas ininterrumpidas (23 al 25 de Octubre de 2026).
- **Lugar:** Edificio Centro Banaven (Cubo Negro), Torre A, piso 7, Caracas, Venezuela.

---

## 🎨 Assets y Atribución

- **KayKit Dungeon Asset Pack (1.1):** Creado por **Kay Lousberg** ([kaylousberg.com](https://www.kaylousberg.com)), bajo licencia [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Poly Pizza Assets:** Modelos 3D bajo licencias [CC0](https://creativecommons.org/publicdomain/zero/1.0/) y [CC-BY](https://creativecommons.org/licenses/by/3.0/) (con crédito automático en el HUD).
- **Git LFS:** Fuentes, texturas y modelos binarios gestionados bajo Git LFS. Detalle en [ASSETS.md](./ASSETS.md).

---

## 📬 Entrega y contacto

- **Probar:** [https://mus3o.onrender.com/](https://mus3o.onrender.com/)
- **Código:** [https://github.com/Jrgil20/mus3o](https://github.com/Jrgil20/mus3o)
- **Estado:** versión mejorada y verificada, lista para revisar y aprobar la entrega. Los ejemplos públicos (museos destacados y demos) funcionan hardcodeados, sin IA de pago ni API key.
- **Contacto:** Jesús Gil — [jrgil.20@est.ucab.edu.ve](mailto:jrgil.20@est.ucab.edu.ve)

**Para enviar por correo:** usa el asunto «mus3o — museo 3D para estudiar tus apuntes» e incluye este texto listo:

> Te comparto **mus3o**, un museo 3D interactivo que convierte apuntes o temas de estudio en salas explorables en primera persona. Puedes probarlo sin instalar nada en https://mus3o.onrender.com/ (entra directo a un museo listo o usa `?demo=ia`, `?demo=historia` o `?demo=medicina`; no hace falta IA ni API key). El código está en https://github.com/Jrgil20/mus3o y en el README están las instrucciones para correrlo en local (`npm install && npm run dev`, o `npm run build && npm start`). Quedo atento a tus comentarios para aprobar la entrega.

---

<p align="center">
  Construido con pasión, rigor arquitectónico y café durante la Platanus Hack 2026 🚀
</p>
