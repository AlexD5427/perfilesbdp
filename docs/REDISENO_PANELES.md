# Documento explicativo · Rediseño por paneles, fondo de circuitos y carrusel

> **En una frase:** convertimos la página de scroll continuo en una experiencia
> de **cinco paneles a pantalla completa** con un **riel de navegación** que se
> revela al avanzar, reemplazamos el fondo WebGL de "nubes" por una **red viva de
> circuitos y hexágonos** que reacciona a cada panel, movimos las fotos a un
> **carrusel ambiental** detrás del panel de inicio, y pulimos color, tipografía,
> scroll y responsividad —conservando y ampliando el lenguaje **Liquid Glass** y
> sin tocar el backend.

---

## Contexto

### Para quien llega sin contexto (sáltalo si ya conoces el proyecto)

El "Perfil de Cargo" es la página que el **Banco de Desarrollo Productivo BDP
S.A.M.** publica durante una convocatoria: muestra el **cargo** y los requisitos
de **formación**, **experiencia** y **conocimientos**, con un botón para
**postular**. El **frontend** es una app **Next.js 15 + React 19** en **Vercel**;
el **backend** es un **Google Apps Script** que publica una fila de la hoja
`perfil_cargo_bdp` como **JSON** (incluidas las columnas `link_img_1 …
link_img_10` con las imágenes).

> 🔎 **Concepto clave — datos externos, render resiliente:** las imágenes son
> URLs arbitrarias pegadas en la hoja, así que no pasan por el optimizador de
> Next.js (que exige lista blanca de hosts). Se cargan con `<img>` nativo y una
> degradación elegante si un enlace falla.

### Contexto específico del cambio

La versión anterior era **una sola vista** que se recorría hacia abajo: un *hero*
con doble CTA ("Postularme" + "Ver requisitos"), una **galería** de fotos en
mosaico con *lightbox*, tres secciones de requisitos apiladas, un CTA final y un
**pie de página**. El fondo era un *shader* de degradado líquido (parecía nubes)
casi invisible en oscuro, y el tema oscuro era **casi negro**.

Se pidió un giro de 180°: que la página **funcione por paneles** ajustados a la
pantalla, con navegación lateral; un **fondo tecnológico** de puntos/circuitos
que reaccione a cada panel; las fotos en un **carrusel** detrás del panel inicial;
y una tanda de ajustes de color, tipografía, botones y responsividad.

---

## Intuición

Piensa en la página como en una **presentación de diapositivas que se hace sola
al hacer scroll**. Cada diapositiva (panel) ocupa exactamente una pantalla y
cuenta una parte de la historia del cargo. Un **riel** a la derecha es el índice:
empieza mostrando solo "Inicio" y va **encendiendo** nuevas paradas conforme el
visitante las descubre, hasta que, vistas todas, sirve de control para saltar a
cualquiera.

Detrás de todo late un **campo de nodos** conectados como un circuito. No es un
adorno estático: a medida que avanzas de panel, la cámara **gira a otro punto de
vista**, los colores viran a azules institucionales más brillantes y **aparecen
más conexiones** — una metáfora visual de progreso ("de la idea a la producción").
En el último panel, pasar el cursor por "Postularme" hace que **toda la red se
ilumine** alrededor de la invitación.

> 💡 **La idea central del rendimiento:** los valores que cambian 60 veces por
> segundo (scroll, puntero, brillo del CTA) **no viven en el estado de React**
> sino en *refs* que el bucle de render de WebGL lee directamente. React solo se
> entera de lo "discreto" (¿qué panel está activo?). Así, hacer scroll no
> re-renderiza el árbol de componentes.

Un ejemplo concreto del fondo reactivo: definimos, por panel, objetivos de
*brillo*, *densidad de conexiones* y *ángulo de cámara*, y **interpolamos** entre
ellos usando la posición continua de scroll. Si estás a mitad de camino entre
"Formación" (pocas conexiones) y "Experiencia" (más), ves exactamente el punto
medio, sin saltos.

![Panel de inicio · tema oscuro](img/panel-inicio-oscuro.jpg)

---

## Código

El trabajo se organiza en tres bloques: **arquitectura de paneles**, **fondo de
circuitos** y **carrusel + ajustes de UI**.

### 1. Arquitectura de paneles

Se introdujo una única fuente de verdad para las secciones y un contexto que
comparte estado entre el scroller, el riel y el fondo.

- **`src/lib/sections.ts`** — la lista ordenada de secciones (`inicio`,
  `formacion`, `experiencia`, `conocimientos`, `postulacion`).
- **`src/components/panels/PanelsProvider.tsx`** — el contexto. Guarda lo
  discreto como estado (`active`, `maxReached`) y lo continuo como *refs*:

  ```ts
  progressRef;     // 0..1 progreso total de scroll
  sectionFloatRef; // 0..count-1 posición continua entre paneles
  pointerRef;      // puntero normalizado (-1..1) para el parallax del fondo
  ctaGlowRef;      // 0..1 brillo extra al pasar por el CTA final
  ```

- **`src/components/panels/PanelScroller.tsx`** — el "cerebro" del scroll (no
  pinta nada). Fija `--app-height` a la altura real de la ventana, monta **Lenis**
  en escritorio con un **asentamiento magnético** al panel más cercano cuando el
  usuario se detiene, usa un `IntersectionObserver` para marcar el panel activo y
  **revelarlo** en el riel, y actualiza los *refs* de progreso en cada scroll.

  ```ts
  // En táctil/reduced-motion: scroll nativo + ajuste por proximidad (CSS).
  root.style.scrollSnapType = useLenis ? 'none' : 'y proximity';
  ```

- **`src/components/panels/PanelSection.tsx`** — envoltura de panel a pantalla
  completa. Reproduce una entrada coreografiada cuando el panel pasa a estar
  activo y la deshace al salir, con variantes de Framer Motion (`panelItem`,
  `TitleReveal` para títulos que se despliegan palabra a palabra).

- **`src/components/panels/SectionRail.tsx`** + **`SectionIcons.tsx`** — el riel
  vertical translúcido con íconos propios (hexágono, birrete, maletín, bombilla,
  avión de papel). Solo renderiza las secciones ya reveladas (`i <= maxReached`),
  ilumina y pulsa la activa, y cada nodo navega con `goTo(i)`.

- **`src/app/page.tsx`** (servidor) arma los cinco paneles con los datos de la
  hoja; **`providers.tsx`** envuelve todo en `PanelsProvider` y monta el scroller
  y el riel.

### 2. Fondo de circuitos (`src/components/background/CircuitBackground.tsx`)

Reemplaza al viejo *shader* de nubes. Es una escena de **React Three Fiber**:

- Un campo de **nodos** (`THREE.Points`) con un *shader* propio. La profundidad
  de campo se **finge barata**: los nodos lejos del plano focal crecen y se
  ablandan (bokeh) y se atenúan.

  ```glsl
  float blur = clamp(abs(dist - uFocus) / uDofRange, 0.0, 1.0);
  gl_PointSize = size * uPixelRatio * (255.0 / dist);
  ```

- **Conexiones** (`THREE.LineSegments`) recalculadas cada frame: para cada par de
  nodos cercanos se dibuja una línea cuyo brillo depende de la distancia. El coste
  es O(N²) pero con N acotado (≈40 en móvil, ≈100 en escritorio) y tope de
  conexiones, se mantiene barato.
- **Hexágonos** (`THREE.LineLoop`) flotando a distintas profundidades — el motivo
  de la marca.
- **Reactividad por panel:** se interpolan `bright`, `glow`, umbral de conexión,
  rotación del grupo y `camera.z` según `sectionFloatRef`. El puntero añade un
  *parallax* suave; `ctaGlowRef` sube el brillo global.

  ```ts
  const bright = lerp(S_BRIGHT[i0], S_BRIGHT[i1], f) + cta * 0.3;
  const glowTarget = lerp(S_GLOW[i0], S_GLOW[i1], f) + cta * 0.7;
  ```

- **Compatibilidad de temas:** en oscuro se usa `AdditiveBlending` (glow sobre
  azul profundo); en claro, `NormalBlending` con colores de marca oscuros para que
  la red se vea sobre fondo claro.

`BackgroundLayer.tsx` pinta una base de degradado (`.scene-base`) y, salvo en
*reduced motion*, monta la escena leyendo los *refs* del contexto.

![Panel de formación · tema oscuro](img/panel-formacion-oscuro.jpg)

### 3. Carrusel y ajustes de interfaz

- **`src/components/HeroCarousel.tsx`** — banda de fotos que se desplaza en bucle
  **sin coste por frame**: el *track* tiene **dos copias** idénticas y se traslada
  `-50%` con una animación CSS, por lo que el bucle es perfecto sin importar los
  anchos. Cada foto va en un contenedor de **altura fija** con `width: auto`
  (cualquier relación de aspecto encaja sin recortes). El esqueleto de carga solo
  aparece si la imagen tarda más de ~220 ms.
- **Capas (z-index):** el carrusel se sitúa **detrás** del texto y el panel de
  vidrio (que lo desenfoca con su `backdrop-filter`, reforzando el *liquid glass*)
  y **por delante** del fondo 3D.
- **Ajustes pedidos:** se **eliminó** el botón "Postularme" del inicio y "Ver
  requisitos" pasó a ser el CTA premium (ahora avanza al panel de requisitos); se
  **eliminó** el pie de página; el rótulo **"Convocatoria · Abierta"** se movió
  dentro del panel (donde estaba "Perfil de cargo") y se quitó el *eyebrow*
  superior; y se retiró la sección de **galería** en bloques.
- **Color y tipografía (`globals.css`):** el tema oscuro pasa de casi negro a un
  **azul profundo** (`#062244`) derivado de la paleta del banco; el título del
  cargo en **tema claro** es ahora un azul elegante **`#065f84`** con un glow
  **sutil** (antes negro con glow celeste). El *headline* usa **relleno sólido +
  glow** en lugar de degradado recortado (ver recuadro).
- **Multipantalla:** los paneles miden `100dvh` con respaldo `--app-height`
  fijado por JS, y en móvil se reserva un margen derecho para que el riel no pise
  el contenido.

> ⚠️ **Caso límite que costó encontrar — el título "fantasma".** El *headline*
> usaba `background-clip: text` (degradado recortado a las letras). Pero las
> letras se animan una a una con `will-change: transform`, lo que las promueve a
> **capas de composición propias**, y una capa compuesta **no recibe el fondo
> recortado del ancestro** → texto invisible. En el diseño original el efecto
> quedaba disimulado por el fuerte glow sobre el fondo casi negro; con el azul más
> claro se notó. La solución robusta fue usar **color sólido + `text-shadow`**,
> que se pinta siempre, sin depender de la composición.

![Panel de experiencia · tema claro](img/panel-experiencia-claro.jpg)

---

## Verificación

- ✅ `npm run typecheck` — `tsc --noEmit` sin errores.
- ✅ `npm run lint` — sin advertencias.
- ✅ `npm run build` — compila (build de producción correcto).
- ✅ `npm run build-storybook` — Storybook compila.
- ✅ **Navegador real (Playwright/Chromium), build de producción (`next start`):**
  - Los **5 paneles** miden una pantalla exacta (documento de 4500 px con
    *viewport* de 900 px → 900 px por panel).
  - **Navegación:** al hacer scroll se revelan los 5 nodos del riel; hacer clic en
    "Inicio" vuelve a `scrollY = 0` y en "Postulación" salta al último panel.
  - **Hover del CTA final:** la red del fondo se ilumina notablemente.
  - **Temas** claro/oscuro, **cambio en caliente** y **centro de accesibilidad**
    funcionan.
  - **Sin errores de consola** propios (solo un aviso de certificado por Google
    Fonts, bloqueado por egress del entorno de pruebas; en producción carga bien).
- ✅ **Responsive:** escritorio (1280–1440), **ventana baja** (1366×624, simula
  barras de Windows + navegador) y **móvil** (390 px). En ventana baja el hero se
  ajusta (título en una línea, CTA visible) gracias al tamaño de fuente ligado a
  `vh`.
- ✅ **Movimiento reducido:** sin WebGL (degradado estático), carrusel congelado,
  scroll nativo; contenido legible.
- ✅ **Backend intacto:** `apps-script/` sin cambios; el contrato JSON y la capa de
  datos no se tocaron.

![Panel de postulación con hover del CTA · la red se ilumina](img/panel-postulacion-hover.jpg)

### QA manual paso a paso

1. `npm install && npm run build && npm run start`, abre `http://localhost:3000`.
2. Debe **iniciar en el panel de Inicio**. Haz scroll: cada panel entra/sale con
   una animación y el **riel** de la derecha va sumando secciones.
3. Comprueba que el **fondo** gira y gana conexiones al avanzar, y que responde
   suavemente al mover el ratón.
4. En el último panel, pasa el cursor por **"Postularme"**: el fondo debe brillar.
5. Cambia de **tema** (arriba a la derecha) y revisa el título del cargo en claro
   (azul `#065f84`, glow sutil) y en oscuro (blanco luminoso).
6. Abre el **centro de accesibilidad** (abajo a la derecha) y activa **Movimiento
   reducido**: WebGL y carrusel se detienen y todo sigue legible.
7. Prueba en **móvil** y reduciendo la altura de la ventana: nada debe desbordar.

![Panel de inicio · móvil](img/panel-inicio-movil.jpg)

---

## Alternativas

### A) Sincronización de scroll: *ref store* leído en el render loop vs. estado de React

| ✅ Ventajas (refs + IntersectionObserver) | ⚠️ Desventajas |
| --- | --- |
| El scroll no re-renderiza React → 60 fps estables | Dos "fuentes" de estado (discreto vs. continuo) que hay que tener claras |
| El fondo WebGL lee valores frescos sin *props* que cambien cada frame | Requiere pasar *refs* como props para cruzar el reconciliador de R3F |
| El observer da el panel activo de forma robusta con alturas variables | El "asentamiento magnético" hay que afinarlo para no molestar |

La alternativa de guardar el progreso en estado de React y pasarlo por *props*
provocaría cientos de re-renders por segundo y caídas de *frames*.

### B) Paneles: *scroll-snap* nativo vs. control por librería

| ✅ Ventajas (Lenis + snap por proximidad) | ⚠️ Desventajas |
| --- | --- |
| Scroll suave "premium" en escritorio y momentum nativo en táctil | Lenis y el *scroll-snap* obligatorio pelean; hay que usar `proximity` |
| No secuestra el scroll: puedes bajar/subir libremente | Un poco más de lógica que un `scroll-snap` puro |
| Degrada limpio a nativo en *reduced motion* | El asentamiento debe desactivarse durante navegación programática |

Un *scroll-snap: mandatory* puro era más simple, pero "atrapa" el scroll y se
sentía molesto — justo lo que se pidió evitar.

---

## Personas sugeridas para consultar

- **@AlexD5427** (propietario del repositorio) — es el **único autor humano** del
  historial: definió el producto, gestionó los *merges/reverts* de los PR
  anteriores y conoce la **hoja de Google Sheets / Apps Script**
  (`SPREADSHEET_ID`) y la **configuración de Vercel**. Es la persona idónea para
  validar el despliegue y confirmar cómo se ven las **fotos reales** de la
  convocatoria en el nuevo carrusel.

> ℹ️ El grueso del código (este PR incluido) fue **generado por IA**, por lo que
> conviene revisarlo con criterio propio antes de fusionar.

---

## Cuestionario

<details>
<summary><b>1. ¿Por qué los valores de scroll y puntero se guardan en <i>refs</i> y no en el estado de React?</b></summary>

- **A.** Porque React no permite guardar números.
- **B.** Para que el bucle de render de WebGL los lea sin provocar re-renders en cada frame, sosteniendo 60 fps. ✅
- **C.** Porque los *refs* son más seguros que el estado.
- **D.** Para poder usarlos en el servidor.

**Explicación:** el scroll y el puntero cambian decenas de veces por segundo. Si
vivieran en `useState`, cada cambio re-renderizaría el árbol. En *refs*, el
`useFrame` de R3F los lee directamente y React solo maneja lo discreto (panel
activo).
</details>

<details>
<summary><b>2. ¿Qué provocaba que el título del cargo se viera "fantasma"?</b></summary>

- **A.** Un `z-index` incorrecto lo tapaba.
- **B.** El carrusel iba por delante del título.
- **C.** `background-clip: text` no pinta sobre letras animadas con `will-change: transform`, porque cada letra es una capa de composición separada. ✅
- **D.** El color del texto era igual al del fondo por casualidad.

**Explicación:** al promover cada letra a su capa, el degradado recortado del
ancestro no llega a ellas → relleno transparente. La solución fue color sólido +
`text-shadow`, que no depende de la composición.
</details>

<details>
<summary><b>3. ¿Cómo logra el carrusel un bucle perfecto sin medir los anchos de las imágenes?</b></summary>

- **A.** Recalcula posiciones con JavaScript en cada frame.
- **B.** Renderiza **dos copias** de la secuencia y traslada el *track* `-50%` con CSS. ✅
- **C.** Usa `scroll-snap`.
- **D.** Precarga todas las imágenes y calcula el ancho total.

**Explicación:** con dos copias idénticas, `-50%` equivale exactamente a una copia,
así que al terminar la primera empieza la segunda sin salto — y `%` es relativo al
tamaño del propio *track*, sin necesidad de medir.
</details>

<details>
<summary><b>4. ¿Cómo se crea la sensación de "progresión" en el fondo al avanzar de panel?</b></summary>

- **A.** Se cambia de escena 3D en cada panel.
- **B.** Se interpolan brillo, densidad de conexiones, color y ángulo de cámara según la posición continua de scroll. ✅
- **C.** Se añade una imagen distinta por panel.
- **D.** Se acelera el tiempo del *shader*.

**Explicación:** cada panel define objetivos (más brillo/conexiones y otro punto
de vista) y se **interpola** entre ellos con `sectionFloat`, así que la transición
es continua y sin saltos, dando ilusión de avance.
</details>

<details>
<summary><b>5. ¿Qué ocurre con el fondo y el scroll bajo <i>movimiento reducido</i>?</b></summary>

- **A.** Nada, se mantienen igual.
- **B.** Se oculta toda la página.
- **C.** El WebGL se sustituye por un degradado estático, el carrusel se congela y se usa el scroll nativo; el contenido sigue visible. ✅
- **D.** Solo se desactiva el carrusel.

**Explicación:** `BackgroundLayer` no monta el canvas bajo *reduced motion*, el
carrusel queda estático por CSS y `PanelScroller` no arranca Lenis. Todo el
contenido renderizado en el servidor permanece legible y accesible.
</details>
