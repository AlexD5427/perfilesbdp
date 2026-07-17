# Documento explicativo · De Google Apps Script a Next.js + React (Vercel)

> **En una frase:** transformamos una página HTML monolítica servida por Google
> Apps Script en una aplicación **Next.js 15 + React 19** desplegable en Vercel,
> que se sigue alimentando de la **misma hoja de Google Sheets** —ahora a través
> de una **API JSON**— y que sube muchísimo el nivel visual (Liquid Glass, WebGL,
> GSAP, scroll suave, tema claro/oscuro y accesibilidad), con las imágenes de la
> convocatoria elegidas desde la propia hoja.

---

## Contexto

### Para quien llega sin contexto (sáltalo si ya conoces el proyecto)

El "Perfil de Cargo" es una página de **una sola vista** que el BDP publica
durante una convocatoria: muestra el **cargo**, y los requisitos de **formación**,
**experiencia** y **conocimientos**, con un botón para **postular**.

La versión anterior era un único archivo `Index.html` (HTML + CSS + JS en línea)
servido por **Google Apps Script**. Apps Script leía una fila de la hoja
`perfil_cargo_bdp` y **inyectaba** los datos dentro del HTML antes de enviarlo.
Funciona, pero tiene límites: un solo archivo difícil de mantener, sin sistema de
componentes, sin build ni tipos, y atado a la infraestructura de Apps Script.

> 🔎 **Concepto clave — separar frontend y backend:** en la nueva arquitectura,
> el **frontend** (lo que se ve) vive en Next.js/Vercel y el **backend** (los
> datos) sigue en Apps Script, pero ahora este último devuelve **JSON** en lugar
> de HTML. Así cada parte evoluciona por su cuenta.

### Contexto específico del cambio

La hoja `perfil_cargo_bdp` tiene, en su primera fila, las cabeceras de las
columnas (`puesto_bdp`, `formacion_principal`, …, `link_evaluar`) y, **nuevas**,
`link_img_1` … `link_img_10` para las imágenes. El backend busca las columnas por
nombre de forma **tolerante** (ignora mayúsculas, tildes y separadores), de modo
que pequeñas variaciones en las cabeceras no rompen nada.

---

## Intuición

Piensa en la página como en un **escaparate**. Antes, todo el escaparate (vidrio,
luces, maniquíes y carteles) venía **pegado en una sola pieza**: cambiar una luz
implicaba tocar toda la estructura. Ahora separamos las piezas:

- El **maniquí y los carteles** (los datos: cargo, requisitos, imágenes) llegan
  desde la hoja como una **lista de la compra en JSON**.
- El **escaparate** (Next.js/React) los coloca con componentes reutilizables y
  les da vida con animaciones.

Ejemplo concreto del cambio de datos. Antes, un campo con varios elementos se
separaba por **comas**:

```
Economía, Administración o afines
```

El problema: eso son **dos** elementos ("Economía" y "Administración o afines")
cuando en realidad es **uno solo**. La coma es ambigua. Ahora usamos la **barra
vertical `|`**:

```
Licenciatura en Economía, Administración o afines | Título en provisión nacional
```

que se interpreta como **dos** elementos, conservando las comas internas. Mucho
más predecible.

> 💡 **Por qué `|`:** es un carácter que casi nunca aparece en un texto de
> requisitos, así que sirve de separador inequívoco. Si en el futuro se
> necesitara otro, basta con cambiar `SEPARATOR` en `src/lib/parse.ts`.

Y para las **imágenes**: pegas hasta 10 URLs en `link_img_1..10`; si solo llenas
tres, la página **ignora las celdas vacías** y muestra solo esas tres, en una
galería tipo mosaico que reacciona al scroll.

---

## Código

### 1. Backend Apps Script → API JSON (`apps-script/Code.gs`)

`doGet` ahora responde **JSON** en vez de HTML, y añade la lectura de imágenes:

```js
// Imágenes: link_img_1 … link_img_10, descartando vacías, en orden.
var imagenes = [];
for (var i = 1; i <= CONFIG.MAX_IMAGENES; i++) {
  var url = valorPorCabecera('link_img_' + i);
  if (url && /^https?:\/\//i.test(url)) imagenes.push(url);
}
```

Se conserva la búsqueda tolerante de cabeceras (`normalizar`) y una **caché
breve** para respuestas rápidas y estables. Siempre devuelve un JSON válido,
incluso ante errores.

### 2. Capa de datos del frontend (`src/lib/`)

- `data.ts` hace `fetch` a la URL de Apps Script (`NEXT_PUBLIC_APPS_SCRIPT_URL`)
  **en el servidor** con revalidación cada 30 s, y **degrada a un perfil de
  ejemplo** si no hay backend o si algo falla —así la página nunca se rompe.
- `parse.ts` implementa el separador `|` y la extracción del número grande de
  años en experiencia:

```ts
export const SEPARATOR = '|';
export function partes(raw?: string | null): string[] {
  return (raw ?? '').split(SEPARATOR).map((s) => s.trim()).filter(Boolean);
}
```

### 3. Presentación y movimiento (`src/components/`)

| Pieza | Qué hace |
| --- | --- |
| `LiquidBackground` | Fondo WebGL (React Three Fiber) con shader de degradado líquido que reacciona al puntero. Bajo *reduced motion* usa un degradado CSS estático. |
| `TopDock` | Dock superior Liquid Glass con **logo + nombre centrados** (se eliminó el texto "Perfil de Cargo · Convocatoria") y el toggle de tema. |
| `Hero` | Pantalla completa: eyebrow **"CONVOCATORIA"** + el **cargo** en un chip de vidrio con título animado letra por letra (Framer Motion) + CTA "Postularme". |
| `ProfileGallery` | Galería mosaico reactiva al scroll con **GSAP ScrollTrigger** (entrada + parallax) y *tilt* con el puntero; se adapta a 1–10 imágenes. |
| `SmartImage` | `<img>` progresivo (placeholder + desenfoque), tolerante a cualquier formato y a enlaces rotos. |
| `content-sections` | Las 3 secciones (Formación, Experiencia, Conocimientos) con animaciones escalonadas y números de experiencia destacados. |
| `SmoothScroll` | Scroll suave "nativo" con **Lenis**, sincronizado con GSAP; desactivado bajo *reduced motion*. |
| `AccessibilityPanel` | Centro de accesibilidad: tamaño de texto, tema, movimiento, alto contraste, reducción de transparencias y foco realzado. |

Cambios de contenido pedidos, ya aplicados: se **quitaron** los datos de "Área" y
"Gestión", se **eliminó** el botón "Postularme" duplicado (queda el del hero y el
del CTA final), y se **eliminó** el dock inferior redundante.

### 4. Sistema de temas y tokens (`globals.css`)

Todos los colores son variables CSS (`--ink`, `--cyan`, `--glass-*`, …). Cambiar
de tema **solo remapea** esas variables; los componentes no cambian. Los estados
de accesibilidad (alto contraste, transparencia reducida) también se resuelven
aquí en un solo lugar.

---

## Verificación

- ✅ `npm run typecheck` — sin errores (TypeScript estricto).
- ✅ `npm run lint` — sin advertencias.
- ✅ `npm run build` — compila (página estática con datos revalidados).
- ✅ `npm run build-storybook` — Storybook compila.
- ✅ **Navegador real (Playwright/Chromium):** la página carga en **claro** y
  **oscuro**, el fondo WebGL renderiza, el centro de accesibilidad cambia tema,
  aumenta el texto y activa alto contraste; **sin errores de JS** en consola.
- ✅ **Responsive:** verificado a 1440px y 390px (móvil) — el dock, el hero y las
  tarjetas se adaptan.

### QA manual sugerido

1. `npm install && npm run dev`, abre `http://localhost:3000`.
2. Comprueba el hero (cargo centrado), baja y observa la galería animándose al
   entrar en viewport y las 3 secciones revelándose.
3. Abre el **centro de accesibilidad** (botón inferior derecho): cambia a tema
   **Claro**, sube el tamaño de texto, activa **Movimiento reducido** y confirma
   que las animaciones/WebGL se detienen.
4. Conecta el backend: publica `apps-script/Code.gs`, copia la URL `/exec` y
   ponla en `NEXT_PUBLIC_APPS_SCRIPT_URL`. En la hoja, escribe requisitos usando
   `|` como separador y pega 2–3 URLs en `link_img_1..3`: solo esas imágenes
   deben aparecer.

> 🌐 **Nota:** en el entorno de pruebas, Google Fonts y `images.unsplash.com`
> están bloqueados por egress de red, por lo que las fuentes caen a *system-ui* y
> las fotos de ejemplo salen vacías en las capturas. En Vercel/producción cargan
> con normalidad.

---

## Alternativas

**A) Mantener todo en Apps Script (statu quo mejorado).**

| ✅ Ventajas | ⚠️ Desventajas |
| --- | --- |
| Cero migración; un solo lugar | Sin componentes, tipos ni build; difícil de escalar |
| Hosting "gratis" en Google | Estética y rendimiento limitados por Apps Script |
| No hay que gestionar Vercel | No permite WebGL/GSAP/Next de forma mantenible |

**B) Next.js con los datos embebidos en build (SSG puro, sin fetch).**

| ✅ Ventajas | ⚠️ Desventajas |
| --- | --- |
| Máxima velocidad (todo estático) | Cambiar la hoja exige **redeploy** |
| Sin dependencia de red en runtime | Menos "vivo": no refleja ediciones al instante |

Elegimos el enfoque **Next.js + API JSON con revalidación** porque combina lo
mejor: rendimiento de Next y datos **siempre frescos** desde la hoja sin
redeploy, con degradación a ejemplo para que la página nunca falle.

---

## Personas sugeridas para consultar

- **AlexD5427** (propietario del repositorio): fusionó la versión original de la
  página (Apps Script + Liquid Glass) y define el producto. Es la referencia para
  el contenido de la convocatoria, la hoja de datos y el despliegue.

> ℹ️ El código original provino esencialmente de un único *commit* generado por
> IA, así que no hay varios autores humanos con conocimiento repartido de estos
> archivos; el propietario del repo es quien más contexto tiene.

---

## Cuestionario

<details>
<summary><strong>1. ¿Por qué se cambió el separador de "," a "|"?</strong></summary>

- **A.** Porque la coma no existe en el teclado.
- **B.** Porque muchos elementos contienen comas internas y la coma partía un elemento en varios. ✅
- **C.** Porque JSON no admite comas.
- **D.** Por estética.

**Explicación:** un requisito como "Economía, Administración o afines" es **un**
elemento, pero con comas se dividía en dos. La barra `|` es un separador
inequívoco que preserva las comas internas.
</details>

<details>
<summary><strong>2. ¿Qué devuelve ahora el backend de Apps Script?</strong></summary>

- **A.** HTML con los datos inyectados.
- **B.** JSON con los campos del perfil, incluidas las imágenes. ✅
- **C.** Un CSV.
- **D.** Nada; el frontend lee la hoja directamente.

**Explicación:** `doGet` responde `ContentService` con `MimeType.JSON`. El
frontend Next.js hace `fetch` a esa URL. El navegador **no** accede a la hoja
directamente (lo hace el servidor de Next).
</details>

<details>
<summary><strong>3. ¿Cómo se comporta la galería si solo hay 3 imágenes en la hoja?</strong></summary>

- **A.** Muestra 10 huecos, 7 vacíos.
- **B.** Falla porque espera 10.
- **C.** El backend descarta las celdas vacías y la galería se adapta a 3 imágenes. ✅
- **D.** Muestra siempre las de ejemplo.

**Explicación:** el bucle `link_img_1..10` solo agrega URLs válidas; `ProfileGallery`
elige un layout de mosaico según la cantidad (`gridClass`/`spanClass`) y, si no
hay imágenes, la sección no se renderiza.
</details>

<details>
<summary><strong>4. ¿Qué ocurre si no se define NEXT_PUBLIC_APPS_SCRIPT_URL?</strong></summary>

- **A.** La página muestra un error 500.
- **B.** Se queda en blanco.
- **C.** Se renderiza un perfil de ejemplo para que siga siendo previsualizable. ✅
- **D.** Intenta adivinar la URL.

**Explicación:** `getPerfil` devuelve `SAMPLE_PERFIL` cuando no hay URL o si el
`fetch` falla, garantizando que la página nunca se rompe (útil en Vercel antes de
conectar la hoja).
</details>

<details>
<summary><strong>5. ¿Cómo se garantiza el rendimiento y la accesibilidad de las animaciones?</strong></summary>

- **A.** Se desactivan siempre en móvil.
- **B.** Bajo *reduced motion* se apagan WebGL, sheen, parallax y cursor glow, y se usan alternativas estáticas; el WebGL limita el DPR. ✅
- **C.** Usando `!important` en todo.
- **D.** No se garantiza.

**Explicación:** `useReducedMotion` (OS + preferencia in-app) desconecta Lenis,
GSAP y el canvas (que se sustituye por un degradado CSS), y el shader corre a DPR
acotado para mantener 60 fps.
</details>
