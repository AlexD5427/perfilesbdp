# Perfil de Cargo · BDP S.A.M.

Web **premium** (una sola vista) que muestra el **perfil de un cargo** del
**Banco de Desarrollo Productivo BDP S.A.M.** durante una convocatoria.

Antes era una página HTML servida por Google Apps Script. Ahora es una
aplicación **Next.js 15 + React 19** lista para desplegar en **Vercel**, que se
**alimenta de la misma hoja de cálculo** a través de un backend de Apps Script
convertido en **API JSON**.

El diseño sigue la línea **Liquid Glass** (transparencias, desenfoque, reflejos)
con:

- **React Three Fiber / Three.js** — fondo de degradado líquido animado (shader).
- **Framer Motion** — animaciones de entrada, títulos por letras, microinteracciones.
- **GSAP + ScrollTrigger** — galería reactiva al scroll con parallax.
- **Lenis** — scroll suave "nativo" sincronizado con GSAP.
- **Tema claro/oscuro** de alta calidad y un **centro de accesibilidad** completo.
- **Storybook** — documentación aislada de los componentes de UI.

---

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 |
| Lenguaje | TypeScript (estricto) |
| Estilos | Tailwind CSS + CSS custom properties (tokens) |
| Movimiento | Framer Motion · GSAP/ScrollTrigger · Lenis |
| 3D / WebGL | Three.js vía @react-three/fiber |
| Temas | next-themes (claro/oscuro/sistema) |
| Componentes | Storybook (Vite) |

---

## Requisitos

- **Node.js ≥ 20.11**
- npm

## Comandos

```bash
npm install          # instalar dependencias
npm run dev          # desarrollo (http://localhost:3000)
npm run build        # build de producción
npm run start        # servir el build
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint (next/core-web-vitals)
npm run storybook    # Storybook (http://localhost:6006)
```

La app **funciona sin backend**: si no defines la URL de Apps Script, muestra un
**perfil de ejemplo** para que siempre sea previsualizable (útil en Vercel antes
de conectar la hoja).

---

## Datos y separadores

Los campos con **varios elementos** se separan con la barra vertical **`|`**
(antes eran comas). El cambio evita que se rompan textos que contienen comas
dentro de un mismo elemento, p. ej.:

```
Licenciatura en Economía, Administración de Empresas o afines | Título en provisión nacional
```

se muestra como **dos** elementos, conservando las comas internas.

| Sección en la página | Columna en la hoja |
| --- | --- |
| Formación Principal | `formacion_principal` |
| Formación Complementaria | `formación_complementaria` |
| Experiencia General | `experiencia_general` |
| Experiencia Específica | `experiencia_especifica` |
| Conocimientos Técnicos | `conocimientos_tecnicos` |
| Conocimientos Genéricos | `conocimientos_genéricos` |
| Botón "Postularme" | `link_evaluar` |
| Cargo (chip) | `puesto_bdp` |
| Imágenes de la galería | `link_img_1` … `link_img_10` |

> Las columnas `area_cargo` y `gestion_bdp` ya **no se muestran** (se siguen
> leyendo por compatibilidad).

### Imágenes

Pega hasta **10** URLs públicas de imágenes en `link_img_1` … `link_img_10`.
Puedes dejar celdas vacías: la página **ignora automáticamente** las vacías y
solo carga las que tienen enlace. Se admite cualquier formato que entienda el
navegador (jpg, png, webp, avif, gif, svg) y las imágenes cargan de forma
progresiva (placeholder + desenfoque que se desvanece) para máxima rapidez y
fiabilidad. Al hacer clic en cualquier imagen se abre un **visor ampliado**
(lightbox) con navegación por teclado.

> Cuando **no** hay backend conectado, la galería muestra unas imágenes de
> ejemplo **incluidas en el repositorio** (`public/demo/`), de modo que la vista
> previa es siempre visible aunque no haya conexión a hosts externos.

---

## Conectar con Google Sheets (Apps Script)

El backend vive en [`apps-script/Code.gs`](apps-script/Code.gs) y expone la hoja
como **JSON**.

1. En tu hoja: **Extensiones ▸ Apps Script**.
2. Pega el contenido de `apps-script/Code.gs` y de `apps-script/appsscript.json`.
3. **Implementar ▸ Nueva implementación ▸ Aplicación web** (ejecutar como tú;
   acceso: cualquier persona). Copia la URL `/exec`.
4. En Vercel (o en `.env.local`) define:

   ```bash
   NEXT_PUBLIC_APPS_SCRIPT_URL="https://script.google.com/macros/s/XXXX/exec"
   ```

La app hará `fetch` a esa URL en el servidor (con revalidación cada 30 s).
Parámetro opcional `?fila=N` en la URL de la app para elegir la fila de datos.

---

## Despliegue en Vercel

1. Importa el repositorio en Vercel (framework detectado: **Next.js**).
2. Añade la variable `NEXT_PUBLIC_APPS_SCRIPT_URL` (opcional; sin ella se ve el
   ejemplo).
3. Deploy. El repo incluye un [`vercel.json`](vercel.json) que fija el framework
   a `nextjs` y el comando de build, así que no requiere configuración adicional.

### Solución de problemas · `404: DEPLOYMENT_NOT_FOUND`

Este error **no proviene del código** (el proyecto compila con `npm run build`);
lo devuelve Vercel cuando la URL que visitas **no apunta a un despliegue de
producción vivo**. Suele ocurrir cuando el proyecto pasó de ser un sitio HTML
estático a una app Next.js y la configuración quedó desincronizada, o cuando el
último despliegue se eliminó. Para resolverlo:

1. En Vercel ▸ **Project ▸ Settings ▸ Build & Deployment**, confirma que el
   **Framework Preset** sea **Next.js** (el `vercel.json` ya lo fuerza).
2. En **Settings ▸ Git**, verifica que la **Production Branch** sea `main`.
3. Lanza un **Redeploy** del último commit de `main` (o haz push a `main`).
4. Usa siempre la **URL de producción** del proyecto (Domains), no un enlace de
   un despliegue viejo/borrado.

---

## Accesibilidad y rendimiento

- Centro de accesibilidad: tamaño de texto, tema, movimiento (respeta
  `prefers-reduced-motion`), alto contraste, reducción de transparencias y foco
  realzado. Las preferencias se aplican **antes del primer pintado**.
- Todos los efectos pesados (WebGL, sheen, parallax, cursor glow) se **desactivan**
  bajo movimiento reducido y degradan con elegancia.
- El fondo WebGL limita el DPR y usa un shader ligero para mantener 60 fps.
