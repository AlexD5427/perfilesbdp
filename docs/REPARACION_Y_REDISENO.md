# Documento explicativo · Reparación del despliegue y rediseño visual

> **En una frase:** reparamos el bug que dejaba las imágenes invisibles, hicimos
> la vista previa **determinista** (imágenes de ejemplo incluidas en el repo),
> fijamos el despliegue de Vercel con un `vercel.json`, y **subimos mucho el
> nivel visual** de toda la página (hero, galería con visor, secciones con
> iconografía, CTA y un nuevo pie de página), sin romper la arquitectura
> Next.js + Google Sheets existente.

---

## Contexto

### Para quien llega sin contexto (sáltalo si ya conoces el proyecto)

El "Perfil de Cargo" es una página de **una sola vista** que el **Banco de
Desarrollo Productivo BDP S.A.M.** publica durante una convocatoria: muestra el
**cargo** y los requisitos de **formación**, **experiencia** y **conocimientos**,
con un botón para **postular**. El **frontend** es una app **Next.js 15 + React
19** desplegada en **Vercel**; el **backend** es un **Google Apps Script** que
publica una fila de la hoja `perfil_cargo_bdp` como **JSON** (incluidas las
columnas `link_img_1 … link_img_10` con las imágenes de la convocatoria).

> 🔎 **Concepto clave — datos externos, render resiliente:** las imágenes son
> URLs arbitrarias pegadas en la hoja. Por eso la app **no** usa el optimizador
> de imágenes de Next.js (que exige una lista blanca de hosts) sino un `<img>`
> nativo envuelto en un componente `SmartImage` que carga de forma progresiva y
> degrada con elegancia si un enlace falla.

### Contexto específico del cambio

El usuario reportó dos síntomas:

1. **Vercel devuelve `404: DEPLOYMENT_NOT_FOUND`.**
2. "El pull request anterior parece que rompió varias cosas" y la página se veía
   incompleta.

Al reproducir el proyecto localmente, `npm run build`, `npm run typecheck` y
`npm run lint` **pasan sin errores**. Es decir, el `DEPLOYMENT_NOT_FOUND` **no es
un fallo de compilación**: es un error de la plataforma Vercel que aparece cuando
la URL visitada no corresponde a un despliegue de producción vivo (típico cuando
un proyecto pasó de HTML estático a Next.js y la configuración quedó
desincronizada, o cuando el despliegue se borró).

Pero al **abrir la página** sí encontramos un fallo real de front-end: **muchas
imágenes se quedaban invisibles**, dejando huecos que hacían ver la página como
"rota".

---

## Intuición

### El bug de las imágenes invisibles (la "raíz" del aspecto roto)

`SmartImage` arrancaba con la imagen en `opacity: 0` y solo la mostraba cuando se
disparaba el evento `onLoad` del `<img>`:

```tsx
const [loaded, setLoaded] = useState(false);
// ...
<img onLoad={() => setLoaded(true)} className={loaded ? 'opacity-100' : 'opacity-0'} />
```

El problema es una **carrera clásica**: si el navegador **termina de cargar la
imagen antes de que React adjunte el `onLoad`** (algo habitual con imágenes en
caché o con assets locales diminutos), ese evento **nunca se dispara**. Resultado:
`loaded` se queda en `false` para siempre y la imagen permanece **invisible**.

> 🧪 **Ejemplo concreto:** con una imagen local de 1 KB, el `<img>` está
> `complete === true` casi de inmediato. Cuando React hidrata y engancha
> `onLoad`, el barco ya zarpó. La tarjeta se ve como un rectángulo vacío.

La solución es **reconciliar con el estado real del elemento al montar**:

```tsx
useEffect(() => {
  const img = imgRef.current;
  if (img?.complete) {
    img.naturalWidth > 0 ? setLoaded(true) : setFailed(true);
  }
}, [src]);
```

### La vista previa determinista

Los datos de ejemplo apuntaban a fotos de **Unsplash**. Si Unsplash no es
alcanzable (red corporativa, previsualización sin conexión, límites de tasa), la
galería de la vista previa se veía vacía. Ahora el ejemplo usa **imágenes
incluidas en el repo** (`public/demo/*.svg`, paneles con la marca BDP), así la
vista previa **siempre** se ve, incluso antes de conectar la hoja.

### El despliegue de Vercel

No podemos tocar el panel de Vercel desde el código, pero sí dejar el repо
**inequívoco**: un `vercel.json` que fija `framework: "nextjs"` y el comando de
build, más una guía de "redeploy" en el README para reconectar la rama de
producción.

---

## Código

### 1. Reparaciones de robustez

**`src/components/SmartImage.tsx`** — se añade una `ref` y el `useEffect` de
reconciliación descrito arriba; el estado de error ahora es una tarjeta
intencional ("Imagen no disponible") en vez de un simple icono.

**`src/lib/sample-data.ts`** — las imágenes de ejemplo pasan de URLs de Unsplash a
assets locales:

```ts
imagenes: [
  '/demo/oficina-1.svg',
  '/demo/credito-2.svg',
  '/demo/equipo-3.svg',
  '/demo/crecimiento-4.svg',
],
```

**`vercel.json`** (nuevo) — despliegue determinista:

```json
{
  "framework": "nextjs",
  "buildCommand": "next build",
  "installCommand": "npm install",
  "outputDirectory": ".next"
}
```

### 2. Rediseño visual

**`src/app/globals.css`** — se refinan los *tokens* de color (mejor contraste en
claro/oscuro), se añade una textura de **rejilla de puntos** (`.bg-grid`), una
utilidad de **tarjeta con elevación** al pasar el cursor (`.card-lift`), *chips*
(`.chip`) y un degradado de marca (`.text-gradient-brand`).

**`src/components/Hero.tsx`** — nuevo *eyebrow* tipo píldora con punto latente
("Convocatoria · Abierta"), un rótulo "Perfil de cargo", el título grande
animado, una **frase de apoyo**, doble CTA y **chips de navegación** que saltan a
cada bloque de requisitos (`#formacion`, `#experiencia`, `#conocimientos`).

**`src/components/content-sections.tsx` + `src/app/page.tsx`** — cada sección
recibe un **icono** propio (`GraduationCap`, `Briefcase`, `Wrench`…), un
**badge** con el índice y una **insignia de conteo** por tarjeta. Las `<section>`
ganan `id` y `scroll-mt-28` para que los anclajes respeten la barra superior fija.

**`src/components/ProfileGallery.tsx`** — el mosaico editorial se mantiene, pero
ahora cada tarjeta hace **zoom** al pasar el cursor, muestra un contador
`n / total` y, al hacer clic, abre un **visor (lightbox)** accesible con
navegación por teclado (`←`, `→`, `Esc`) y bloqueo de scroll.

**`src/components/FinalCta.tsx`** — CTA de cierre con icono de cohete y un
resplandor decorativo de marca.

**`src/components/Footer.tsx`** (nuevo) — pie de página con la marca BDP, enlace a
la postulación y aviso legal, para que la página no termine de forma abrupta.

---

## Verificación

- ✅ `npm run build` — compila correctamente (rutas generadas sin errores).
- ✅ `npm run typecheck` — `tsc --noEmit` sin errores.
- ✅ `npm run lint` — sin advertencias ni errores.
- ✅ **Pruebas en navegador (Chromium/Playwright)** en tema **claro** y **oscuro**,
  en **escritorio (1440px)** y **móvil (390px)**: hero, galería, secciones, CTA y
  pie se renderizan correctamente y las imágenes ahora **sí aparecen**.
- ✅ **Visor (lightbox)**: se probó abrir, navegar (siguiente/anterior) y cerrar.
- ✅ **Movimiento reducido**: con `prefers-reduced-motion` la página degrada a un
  fondo estático y contenido visible sin animaciones.

### QA manual paso a paso

1. `npm install && npm run build && npm run start`, abre `http://localhost:3000`.
2. Verifica que la **galería muestra imágenes** (no rectángulos vacíos).
3. Haz clic en una imagen → se abre el **visor**; usa `←`/`→` y `Esc`.
4. Cambia el **tema** (botón arriba a la derecha) y revisa claro/oscuro.
5. Abre el **centro de accesibilidad** (botón inferior derecho) y activa
   "Movimiento reducido"; confirma que todo sigue legible.
6. Reduce el ancho del navegador a móvil y revisa que todo se apila bien.
7. Para el `404` de Vercel, sigue la sección *Solución de problemas* del README.

---

## Alternativas

### A) Imágenes de ejemplo: assets locales vs. optimizador de Next.js

| ✅ Ventajas (assets locales SVG) | ⚠️ Desventajas |
| --- | --- |
| Vista previa siempre visible, sin depender de hosts externos | No son fotografías reales (son paneles de marca) |
| Cero configuración de hosts/CSP | Suman unos KB al repositorio |
| Determinista en CI y sin conexión | Hay que sustituirlas al conectar la hoja |

Se descartó enrutar las imágenes por `next/image` porque las URLs de la hoja son
**arbitrarias** y habría que mantener una lista blanca de dominios, justo lo que
el proyecto quiso evitar desde el inicio.

### B) Revelado al hacer scroll: reconciliar `onLoad` vs. quitar el fundido

| ✅ Ventajas (reconciliar `onLoad`) | ⚠️ Desventajas |
| --- | --- |
| Mantiene el fundido progresivo (se ve premium) | Un poco más de código (una `ref` + `useEffect`) |
| Corrige la caché **y** los assets locales | — |
| No cambia el resto de la galería | — |

La alternativa "quitar el fundido y mostrar la imagen directa" también arregla el
hueco, pero **pierde** el efecto de carga progresiva que da sensación de calidad.

---

## Personas sugeridas para consultar

- **@AlexD5427** — es quien ha gestionado los *merges*, *reverts* y *re-reverts*
  de los PR #2–#4 y quien conoce el **historial y la configuración del despliegue
  en Vercel** (clave para cerrar el `DEPLOYMENT_NOT_FOUND`) y el **acceso a la
  hoja de Google Sheets / Apps Script** (`SPREADSHEET_ID`). Es la persona idónea
  para validar el redeploy y confirmar las columnas reales de la hoja.

> Nota: el grueso del código de la app fue **generado por IA** en PR anteriores,
> por lo que conviene revisar los cambios con criterio propio antes de fusionar.

---

## Cuestionario

<details>
<summary><b>1. ¿Por qué las imágenes se quedaban invisibles?</b></summary>

- **A.** Porque Vercel devolvía `DEPLOYMENT_NOT_FOUND`.
- **B.** Porque el `<img>` terminaba de cargar antes de que React adjuntara el
  `onLoad`, dejando `loaded=false` para siempre. ✅
- **C.** Porque faltaba la lista blanca de hosts en `next.config.mjs`.
- **D.** Porque el CSS ocultaba `figure`.

**Explicación:** es la carrera del `onLoad` (B). (A) es un error de plataforma
independiente del render. (C) no aplica porque se usa `<img>` nativo, no
`next/image`. (D) es falso: la tarjeta se veía, lo invisible era el `<img>`.
</details>

<details>
<summary><b>2. ¿Qué corrige el <code>useEffect</code> añadido a <code>SmartImage</code>?</b></summary>

- **A.** Precarga todas las imágenes de la galería.
- **B.** Comprueba `img.complete`/`naturalWidth` al montar para fijar
  `loaded`/`failed` aunque los eventos ya hayan ocurrido. ✅
- **C.** Cambia el tema claro/oscuro.
- **D.** Sincroniza Lenis con GSAP.

**Explicación:** reconcilia el estado de React con el estado **real** del
elemento del DOM. Si `complete` es `true` y `naturalWidth > 0`, la imagen cargó;
si `naturalWidth === 0`, falló.
</details>

<details>
<summary><b>3. ¿El <code>DEPLOYMENT_NOT_FOUND</code> es un fallo del código?</b></summary>

- **A.** Sí, el build falla en Vercel.
- **B.** No; el proyecto compila y es un error de la plataforma cuando la URL no
  apunta a un despliegue de producción vivo. ✅
- **C.** Sí, faltaba `vercel.json` para poder compilar.
- **D.** Sí, es un error de TypeScript.

**Explicación:** `build`, `typecheck` y `lint` pasan. El `vercel.json` **ayuda** a
que Vercel detecte bien el framework, pero el 404 se resuelve reconectando/
redeployando la rama de producción, no compilando.
</details>

<details>
<summary><b>4. ¿Por qué se cambiaron las imágenes de ejemplo de Unsplash a locales?</b></summary>

- **A.** Para usar `next/image`.
- **B.** Para que la vista previa sea determinista y no dependa de hosts externos
  alcanzables. ✅
- **C.** Porque Unsplash cobra por las imágenes.
- **D.** Para reducir el tamaño del bundle de JavaScript.

**Explicación:** el ejemplo es un *fallback* de previsualización; si el host
externo no responde, la galería se veía vacía. Con assets locales siempre se ve.
</details>

<details>
<summary><b>5. ¿Cómo respeta la galería la preferencia de movimiento reducido?</b></summary>

- **A.** Oculta la galería por completo.
- **B.** Desactiva GSAP/tilt/parallax y muestra una rejilla estática, con el
  markup del servidor siempre visible. ✅
- **C.** Sustituye las imágenes por texto.
- **D.** Solo afecta al fondo WebGL, no a la galería.

**Explicación:** bajo `prefers-reduced-motion` no se registran las animaciones de
entrada ni el *tilt*; el contenido renderizado en el servidor permanece visible
sin depender de JavaScript.
</details>
