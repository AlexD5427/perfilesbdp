# Documento explicativo · Animación de entrada, temas en vivo, fondo 3D y mejoras premium

> **En una frase:** añadimos una **pantalla de entrada Liquid Glass** de ≤1.5 s
> que se encadena con la página, convertimos el cambio de tema en un **switch
> sol/luna con recolor progresivo** y efectos ambientales, hicimos el **dock
> superior contextual** (nombre completo → "BDP S.A.M." + cargo), **rediseñamos
> por completo el fondo 3D** (orbes azules pequeños con gravedad del puntero,
> cuatro puntos de cámara y profundidad de campo dinámica), sumamos **ondas
> estilo PS3** tras los títulos, botones premium de navegación y microglow en
> los chips de vidrio — y de paso corregimos dos bugs (texto oculto tras el
> carrusel y el "tirón" del scroll con textos largos).

---

## Contexto

### Para quien llega sin contexto (sáltalo si ya conoces el proyecto)

El **Perfil de Cargo** es la página que el **Banco de Desarrollo Productivo BDP
S.A.M.** publica durante una convocatoria: muestra el **cargo** y los requisitos
de **formación**, **experiencia** y **conocimientos**, con un botón para
**postular**. El **frontend** es una app **Next.js 15 + React 19** en **Vercel**;
el **backend** es un **Google Apps Script** que publica una fila de la hoja
`perfil_cargo_bdp` como **JSON**. La navegación es por **cinco paneles a pantalla
completa** (Inicio · Formación · Experiencia · Conocimientos · Postulación) con
un **riel** lateral, un **fondo WebGL** (React Three Fiber), scroll suave con
**Lenis** y microinteracciones con **Framer Motion**.

> 🔎 **Concepto clave — refs para 60 fps.** Los valores que cambian en cada frame
> (scroll, puntero, brillo del CTA) viven en *refs*, no en el estado de React,
> para que el bucle de render de WebGL los lea sin re-renderizar el árbol. Esta
> arquitectura, ya presente, es la base sobre la que se apoyan los cambios de
> abajo.

### Contexto específico del cambio

Antes: la página aparecía "de golpe"; el tema se cambiaba con un botón en el dock
y el salto claro/oscuro era instantáneo; el fondo 3D usaba orbes grandes,
multicolor y con desenfoques que a veces tapaban el título; el dock repetía
siempre el nombre del banco; y había dos bugs visibles — el texto de apoyo del
Inicio quedaba **detrás del carrusel** y, con textos largos, el asentamiento
magnético del scroll **empujaba** la página hacia una posición "óptima".

---

## Intuición

Piensa en la primera impresión como el **telón de un teatro**. Antes el telón ya
estaba subido cuando llegabas; ahora hay un **telón corto y elegante** (el
*splash*) que se abre, presenta la marca y, **al disolverse, deja ver la escena
que ya empezó a moverse**. La clave es que el telón y la escena compartan el
mismo compás: el *splash* avisa "ya puedes entrar" justo cuando empieza a
desvanecerse, y en ese instante arranca la coreografía de la página. Las dos
animaciones se sienten como **una sola**.

Para el **tema**, la metáfora es la de una **habitación con reóstato** en lugar
de un interruptor. En vez de que la luz salte de golpe, todos los colores
**transitan** a su nuevo valor en ~0.6 s con una curva que arranca rápido y se
asienta suave; y, como guiño, caen **estrellas fugaces** al ir a oscuro o
**destellos** al ir a claro, siempre por detrás del contenido para no estorbar.

El **fondo 3D** pasa de "confeti" a **campo de estrellas técnico**: muchos orbes
pequeños y azules que nadan, se conectan y **sienten la gravedad del cursor**.
La cámara ya no gira sin rumbo: al cambiar de panel **viaja a uno de cuatro
miradores** fijos con aceleración y frenado suaves, y el enfoque (nítido cerca,
difuso lejos) **se recalcula según la distancia de la cámara**, así que cada
mirador se ve bien.

> 💡 **La idea del "no-pop".** Un orbe que aparece o desaparece de golpe rompe la
> magia. En vez de crear/destruir orbes, los dejamos **circular** y los
> **atenuamos cerca de las paredes** de su caja: cuando cruzan un borde y
> reaparecen por el opuesto, ya venían apagados, así que el salto es invisible.

Ejemplo concreto de la gravedad: si el cursor apunta a una zona, calculamos un
**punto de atracción en el mundo 3D** (desproyectando el puntero a través de la
cámara) y empujamos suavemente hacia él a los orbes cercanos; ese empuje **decae**
solo, de modo que al soltar el cursor los orbes retoman su deriva. Nunca es
brusco ni "pegajoso".

![Pantalla de entrada · logo, CONVOCATORIAS y loader hexagonal](img/premium-intro.png)

---

## Código

El trabajo se agrupa en cinco bloques: **entrada**, **tema en vivo**, **dock
contextual**, **fondo 3D** y **navegación/efectos + bugs**.

### 1. Pantalla de entrada encadenada

Un contexto (`intro/IntroProvider.tsx`) expone `revealed`, que arranca en `false`
y pasa a `true` **cuando el splash empieza a irse**. Los componentes de entrada
(dock, hero, paneles) esperan esa señal, así que su animación no arranca hasta
el "relevo".

```tsx
// IntroSplash.tsx — cronología acotada a ≤1.5 s
const REVEAL_AT = 920;   // arranca la página y el splash empieza a salir
const UNMOUNT_AT = 1500; // el splash desaparece del DOM
```

El splash (`IntroSplash.tsx`) revela en orden **CONVOCATORIAS** (letra a letra),
la **marca BDP** (sube y enfoca) y un **loader hexagonal** (`HexLoader.tsx`) en
`#004282` con gradientes azules; luego se disuelve en fundido escalonado
(loader → palabra → marca → velo). Bajo *reduced motion* cede el paso al
instante. El velo usa tokens de tema (`--amb-*`), por lo que respeta el **tema
del sistema** desde el primer pintado.

### 2. Tema "en vivo": switch, recolor y FX

`ThemeSwitch.tsx` es un interruptor real: la perilla se desliza entre **sol** y
**luna** y el icono entrante se **dibuja trazo a trazo** (`pathLength` de Framer)
en cada cambio. Al pulsar llama a `runThemeChange` (`lib/theme-transition.ts`):

```ts
el.classList.add('theme-anim');           // arma las transiciones
requestAnimationFrame(() => setTheme(next)); // cambia los tokens en el frame siguiente
window.dispatchEvent(new CustomEvent('bdp:theme-change', { detail: { to: next } }));
```

La clase `.theme-anim` (en `globals.css`) activa, **solo durante ~0.7 s**, una
transición de `background/color/border/fill/box-shadow…` en todos los elementos,
con una curva `--ease-theme` que corre rápido y se asienta suave. `ThemeFx.tsx`
escucha el evento y pinta, **detrás del contenido** (`z-index: -5`), unas
**estrellas fugaces** (a oscuro) o **destellos** (a claro) que se limpian solos.
Se quitó `disableTransitionOnChange` de `next-themes` para que estas transiciones
puedan ocurrir, sin reintroducir *flash* en la carga (el atributo se fija antes
del pintado y `.theme-anim` no está presente entonces).

### 3. Dock contextual (`TopDock.tsx`)

El dock lee el panel activo. En **Inicio** muestra logo + **"Banco de Desarrollo
Productivo S.A.M."** centrados; a partir de **Formación**, con animaciones de
`layout` de Framer, el **logo se desliza a la izquierda**, el nombre **muta a
"BDP S.A.M."** y entra el **cargo** (deslizamiento + `blur`), que se **ajusta al
ancho disponible** con `truncate`. Un glint recorre el borde de forma cíclica
(`.edge-orbit` con `@property --orbit-angle`), a **velocidad no constante**: la
progresión del keyframe es no lineal y la duración base se **re-sortea** cada
pocos segundos.

![Panel de Formación · dock contextual, botón "siguiente" y ondas](img/premium-formacion.png)

### 4. Fondo 3D rediseñado (`background/CircuitBackground.tsx`)

- **Orbes** pequeños, **solo azules** (varias variaciones por tema), con un
  *shader* que dibuja un **núcleo brillante + halo tenue** (no un disco
  translúcido) y un **fundido de borde** para el "no-pop":

  ```glsl
  float fx = smoothstep(0.0, uEdge, uBX - abs(position.x));
  float fy = smoothstep(0.0, uEdge, uBY - abs(position.y));
  vFade = tw * (1.0 - 0.72 * blur) * clamp(fx * fy * fz, 0.0, 1.0);
  ```

- **Gravedad del puntero:** se desproyecta el puntero a un **atractor** en el
  mundo y se empuja a los orbes cercanos con una fuerza que **decae** cada frame.
- **Cuatro miradores** (`POSES`) y un mapeo panel→mirador; al cambiar de panel la
  cámara **interpola con `easeInOut`** de su posición actual a la nueva y se fija,
  con un leve *parallax* del puntero encima.
- **Profundidad de campo dinámica:** el plano de foco sigue la **distancia de la
  cámara**, así los orbes cercanos quedan nítidos y los lejanos, difusos, desde
  cualquier mirador.

### 5. Navegación, efectos y bugs

- **Ondas estilo PS3** (`panels/TitleWaves.tsx`): cintas senoidales que aparecen
  en *fade-in* tras el título del panel, con colores de tema y baja opacidad para
  no competir con el texto.
- **Botón premium "siguiente panel"** (`RequirementPanel.tsx`): aparece a los ~2 s
  de entrar al panel, alineado arriba a la derecha del título, con glow y glint;
  su texto encadena Formación → Experiencia → Conocimientos → *Postularme*.
- **Accesos directos** en Postulación para volver a cada requisito.
- **Chips interactivos** (`.glass-interactive` + `motion/useSpotlight.ts`): brillo
  de borde que **sigue al puntero** y un `scale` muy leve al pasar por encima o
  tocar; el chip del cargo es ahora más translúcido (`.glass-airy`).
- **Márgenes** de `.container-wide` ajustados a ~15–20 % de aire en pantallas
  grandes.
- **Fix "texto fantasma":** el texto de apoyo del Inicio se envolvió en un
  contenedor `relative z-10` por encima del carrusel (`z-0`).
- **Fix "tirón" del scroll:** el asentamiento magnético ahora **ignora los paneles
  más altos que la pantalla** y solo actúa muy cerca del borde
  (`PanelScroller.tsx`).

![Panel de Experiencia · tema claro, orbes sutiles](img/premium-experiencia.png)

---

## Verificación

- ✅ `npm run typecheck` — `tsc --noEmit` sin errores.
- ✅ `npm run lint` — sin advertencias.
- ✅ `npm run build` — build de producción correcto.
- ✅ `npm run build-storybook` — Storybook compila.
- ✅ **Navegador real (Chromium/Playwright), build de producción (`next start`):**
  - El *splash* se compone (CONVOCATORIAS + marca + loader) y **releva** a la
    página a ~0.9 s: a ~1.15 s el velo se disuelve mientras el dock baja y el hero
    entra — la transición se ve **continua**.
  - El **switch** cambia el tema con recolor progresivo (~0.6 s) y dispara las
    estrellas/destellos; **sin errores de consola**.
  - Dock **contextual** (nombre completo ↔ "BDP S.A.M." + cargo) y **botón
    siguiente** con las etiquetas correctas por panel.
  - Fondo 3D **azul, sutil y con conexiones**; en **claro** ya no hay manchones
    grandes; el título del panel queda legible.
  - **Responsive** verificado a 1440 px y 390 px (móvil): el nombre del dock
    ajusta a dos líneas y no se corta.
  - **Movimiento reducido:** sin *splash* persistente ni WebGL; contenido estático
    y legible.

### QA manual paso a paso

1. `npm install && npm run build && npm run start`, abre `http://localhost:3000`.
2. Observa el *splash* (≤1.5 s) y cómo **encadena** con la entrada de la página.
3. Pulsa el **switch** (abajo a la derecha): el tema debe **transicionar** suave y
   caer estrellas (oscuro) o destellos (claro). El **centro de accesibilidad**
   está ahora abajo a la izquierda.
4. Baja a **Formación**: el dock muta a "BDP S.A.M." + el cargo; a los ~2 s
   aparece **"Ver experiencia requerida"**. Repite hasta **Conocimientos**
   (**"Postularme"** → panel de Postulación).
5. En **Postulación**, usa los **accesos directos** para volver a cada requisito.
6. Mueve el ratón: los **orbes** deben seguirlo con suavidad; al cambiar de panel,
   la **cámara** viaja a otro mirador.
7. Prueba en **móvil** y con **movimiento reducido**: nada debe desbordar ni
   quedar invisible.

![Panel de Postulación · CTA + accesos directos](img/premium-postulacion.png)

---

## Alternativas

### A) Transición de tema: recolor por CSS vs. View Transitions API

| ✅ Ventajas (recolor con `.theme-anim`) | ⚠️ Desventajas |
| --- | --- |
| Recolor **progresivo** de todos los tokens, muy "líquido" | Anima muchas propiedades a la vez durante ~0.7 s |
| Compatibilidad amplia (no depende de una API nueva) | El "orden" percibido lo dan los FX, no un barrido geométrico |
| Se combina con estrellas/destellos sin recortes | Requiere quitar `disableTransitionOnChange` con cuidado |

`document.startViewTransition` daría un **barrido circular** muy vistoso, pero
"congela" un snapshot y no transmite el recolor **continuo** que se pidió; además
su soporte aún es desigual.

### B) Cámara del fondo: miradores discretos vs. interpolación continua por scroll

| ✅ Ventajas (cuatro miradores + `easeInOut`) | ⚠️ Desventajas |
| --- | --- |
| Cada panel tiene un encuadre **bien compuesto y estable** | Hay que elegir/afinar las cuatro poses a mano |
| Movimiento con aceleración/frenado, se siente premium | Dos paneles comparten mirador (5 paneles, 4 poses) |
| La cámara se **fija** y deja lucir orbes y conexiones | Menos "orgánico" que un vagabundeo continuo |

La interpolación continua (la anterior) era más orgánica pero nunca ofrecía un
encuadre "de reposo"; con miradores fijos la escena respira y se lee mejor.

---

## Personas sugeridas para consultar

- **@AlexD5427** (propietario del repositorio) — es el **único autor humano** del
  historial: define el producto, gestiona los *merges* y conoce la **hoja de
  Google Sheets / Apps Script** y la **configuración de Vercel**. Es quien debe
  validar cómo lucen el *splash*, el switch de tema y el fondo 3D con las **fotos
  y datos reales** de una convocatoria.

> ℹ️ El grueso del código (este PR incluido) fue **generado por IA**, así que no
> hay varios autores humanos con conocimiento repartido de estos archivos;
> conviene revisarlo con criterio propio antes de fusionar.

---

## Cuestionario

<details>
<summary><b>1. ¿Cómo se logra que el splash y la entrada de la página se sientan como una sola animación?</b></summary>

- **A.** La página espera a que el splash termine por completo y luego arranca.
- **B.** Un contexto expone `revealed`, que pasa a `true` **cuando el splash empieza a salir**; la entrada de la página se dispara en ese instante y ambas se solapan. ✅
- **C.** Se usa el mismo componente para el splash y la página.
- **D.** No hay coordinación; coinciden por azar de tiempos.

**Explicación:** `IntroProvider` guarda `revealed`. `IntroSplash` llama a
`onReveal()` en `REVEAL_AT` (≈0.9 s), justo cuando comienza su fundido de salida,
y dock/hero/paneles gatean su `animate` en `revealed`. El solape es lo que da la
sensación de continuidad.
</details>

<details>
<summary><b>2. ¿Por qué se quitó <code>disableTransitionOnChange</code> de next-themes?</b></summary>

- **A.** Porque ya no se usa next-themes.
- **B.** Porque impedía que las transiciones CSS del recolor "en vivo" ocurrieran; ahora el recolor se limita a la ventana `.theme-anim` para no reintroducir flash. ✅
- **C.** Para que el tema cambie más rápido.
- **D.** Por un bug de TypeScript.

**Explicación:** esa opción inyecta un estilo que **desactiva** todas las
transiciones durante el cambio de tema — justo lo contrario de lo que queremos.
Al quitarla y activar transiciones **solo** mientras `.theme-anim` está en
`<html>`, el recolor es progresivo y no hay *flash* en la carga inicial.
</details>

<details>
<summary><b>3. ¿Cómo evitan los orbes el "pop" al aparecer y desaparecer?</b></summary>

- **A.** Se crean y destruyen con un temporizador.
- **B.** Circulan dentro de una caja y su opacidad se **atenúa cerca de los bordes** (`smoothstep`), así reaparecen ya apagados. ✅
- **C.** Se ocultan cuando la pestaña no está visible.
- **D.** Se renderizan con `AdditiveBlending`.

**Explicación:** el *shader* multiplica la opacidad por un `edge` calculado con
`smoothstep` respecto a las paredes de la caja. Cuando un orbe cruza un borde y
reaparece por el opuesto, viene con opacidad casi nula, de modo que el salto es
invisible.
</details>

<details>
<summary><b>4. ¿Qué causaba que el texto de apoyo del Inicio quedara oculto?</b></summary>

- **A.** Un `z-index` negativo en el texto.
- **B.** El carrusel es un elemento posicionado (absolute) y, sin un contexto de apilamiento propio, se pintaba **por encima** del texto estático; se resolvió envolviendo el texto en `relative z-10` y dejando el carrusel en `z-0`. ✅
- **C.** El texto tenía `opacity: 0`.
- **D.** El carrusel tapaba el texto con un `backdrop-filter`.

**Explicación:** los elementos posicionados se pintan por encima de los estáticos
del mismo contexto de apilamiento. Al elevar el texto (y CTA) con `relative z-10`
por encima del carrusel (`z-0`), vuelve a ser visible.
</details>

<details>
<summary><b>5. ¿Cómo se corrigió el "tirón" del scroll con textos largos?</b></summary>

- **A.** Se desactivó Lenis por completo.
- **B.** El asentamiento magnético ahora **ignora los paneles más altos que la pantalla** y solo actúa dentro de una ventana muy estrecha cerca del borde. ✅
- **C.** Se fijó la altura de todos los paneles a `100vh`.
- **D.** Se eliminó el `scroll-snap` en todos los navegadores.

**Explicación:** en `PanelScroller`, antes de asentar se mide la altura del panel
actual y del destino; si superan la pantalla, no se asienta (scroll libre), y el
umbral de proximidad se redujo, de modo que nunca "empuja" mientras se lee.
</details>
