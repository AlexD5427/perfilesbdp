# Perfil de Cargo · BDP S.A.M.

Página web premium (una sola vista) para mostrar el **perfil de un cargo** del
**Banco de Desarrollo Productivo BDP S.A.M.** durante una convocatoria. Los datos
se leen automáticamente desde la pestaña `perfil_cargo_bdp` de la hoja de cálculo
de Google conectada, y se sirven mediante **Google Apps Script**.

El diseño sigue la línea **Liquid Glass** (transparencias, desenfoque y reflejos),
con fondo animado en **Three.js**, animaciones **GSAP**, efectos parallax y
reactivos al mouse, carrusel de fotos configurable y un botón **“Postularme”**
que enlaza a la columna `link_evaluar`.

---

## Estructura del proyecto

| Archivo | Descripción |
| --- | --- |
| `Code.gs` | Backend: `doGet()` sirve la página e inyecta los datos leídos de la hoja. |
| `Index.html` | Frontend completo (HTML + CSS + JS): diseño, animaciones y render de datos. |
| `appsscript.json` | Manifiesto del proyecto de Apps Script (web app pública). |

## Datos que se muestran

| Sección en la página | Columna en la hoja |
| --- | --- |
| ÁREA | `area_cargo` |
| PUESTO | `puesto_bdp` |
| GESTIÓN | `gestion_bdp` |
| Formación Principal | `formacion_principal` |
| Formación Complementaria | `formación_complementaria` |
| Experiencia General | `experiencia_general` |
| Experiencia Específica | `experiencia_especifica` |
| Conocimientos Técnicos | `conocimientos_tecnicos` |
| Conocimientos Genéricos | `conocimientos_genéricos` |
| Botón “Postularme” | `link_evaluar` |

> Los campos de formación, experiencia y conocimientos pueden contener **varios
> elementos separados por comas**: cada elemento se muestra como una línea
> independiente. En experiencia, el **número de años** al inicio de cada elemento
> se resalta en tamaño grande.

## Cómo publicarlo en Apps Script

1. Abre tu hoja de cálculo en Google Sheets.
2. Menú **Extensiones ▸ Apps Script**.
3. Crea (o reemplaza) los archivos con el contenido de este repositorio:
   - Archivo de script `Code.gs`
   - Archivo HTML `Index` (pega el contenido de `Index.html`)
   - `appsscript.json` (activa *Configuración del proyecto ▸ Mostrar archivo de manifiesto* si no lo ves)
4. Si el proyecto **no** está enlazado a la hoja, pon el ID de la hoja en
   `CONFIG.SPREADSHEET_ID` dentro de `Code.gs`.
5. **Implementar ▸ Nueva implementación ▸ Aplicación web**.
   - *Ejecutar como*: tú mismo.
   - *Quién tiene acceso*: cualquier persona.
6. Copia la URL de la aplicación web: esa es la página pública.

### Personalización rápida

- **Fotos del carrusel:** edita el arreglo `CONFIG.CARRUSEL` en `Code.gs`.
- **Mostrar otra fila:** agrega `?fila=2` (o el número que quieras) a la URL.
- **Nombre de la pestaña:** cambia `CONFIG.SHEET_NAME`.

## Notas técnicas

- Las cabeceras se buscan de forma **tolerante** (ignora mayúsculas, tildes y
  espacios/guiones bajos), así que pequeñas variaciones en los nombres de columna
  no rompen la página.
- Los datos se **inyectan en el HTML** al renderizar (sin llamadas asíncronas),
  y se cachean unos segundos para acelerar recargas.
- Las librerías (Three.js, GSAP, Swiper) se cargan desde CDN y **degradan con
  elegancia**: si alguna no carga, la página sigue siendo usable y legible.
- Respeta `prefers-reduced-motion` y desactiva efectos pesados en móvil.
