# AGENTS.md

Guía operativa para agentes de IA y colaboradores que trabajen en este repositorio (**Simulador Visual de Sistemas Operativos**).

## 1. Idioma y Estilo

- **Respuesta al usuario:** Siempre en español claro y conciso.
- **UI, documentación y tests descriptivos:** En español técnico claro, respetando exactamente la nomenclatura de la cátedra de **Sistemas Operativos** (solo se conservan rótulos en inglés cuando aparecen literalmente así en las diapositivas base, por ejemplo `READY`, `RUNNING`, `save state into PCB₀` o las secciones `stack` / `heap` / `data` / `text`).
- **Símbolos y código:** Nombres de componentes, hooks, tipos y funciones en inglés (`ProcessSimulatorView`, `useStepNavigation`, `BlockMap`).
- **Commits:** Conventional Commits validados por Husky + Commitlint (`commitlint.config.js`):
  - Formato: `<type>(<scope opcional>): <resumen imperativo en minúsculas>` (ej. `feat(inodes): add 3-level addressing inspector`, `refactor(processes): extract manual state reducer`, `docs: update validation methodology`).
  - Tipos permitidos: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `ci`, `style`, `perf`, `build`, `revert`.
  - Mantener commits atómicos y ordenados por incumbencia (`chore`, `refactor`, `feat`, `docs`).

## 2. Stack y Restricciones Duras

- **Runtime y Build:** React 19, Vite 8 (`VITE_BASE_PATH` para rutas base), TypeScript (`strict: true`, `noUnusedLocals`, `noUnusedParameters`).
- **Routing:** React Router v7 (`createBrowserRouter` en `src/app/router.tsx` usando `basename: import.meta.env.BASE_URL`).
- **Estilos:** CSS puro modular + variables globales en `src/styles/tokens.css`.
  - No introducir `styled-components`, Redux, Axios ni librerías de i18n.
  - Todo nuevo token de color, fuente o superficie va en `src/styles/tokens.css`; respetar `@media (prefers-reduced-motion: reduce)` en nuevas animaciones CSS.
- **Testing:** Vitest + `@testing-library/react` usando el wrapper `render` de `@/test/render`.
- **Gestor de paquetes:** `pnpm` (`pnpm@12.11.2`).
  - `pnpm 12` aplica `minimumReleaseAge: 1440` (24 horas). Nunca desactivar ni saltear esta política; si una instalación falla por antigüedad mínima, fijar una versión publicada hace más de 24 horas.

## 3. Arquitectura por Features y Propiedad de Carpetas

Antes de explorar o modificar código, revisar [`docs/README.md`](docs/README.md) y [`docs/arquitectura.md`](docs/arquitectura.md). El código bajo `src/` sigue una arquitectura **feature-sliced** pensada para navegar a simple vista:

| Ruta                         | Propósito                                                                                    | Regla principal                                                                                                                          |
| :--------------------------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                   | Router y shell global (`router.tsx`, `AppShell.tsx`)                                         | Mantener rutas y layout raíz sin lógica de dominio.                                                                                      |
| `src/pages/`                 | Puntos de entrada finos de cada ruta (`*Page.tsx`) y sus tests de integración                | Máximo ~15–25 líneas por página; delegar toda la lógica a `src/features/*`. Nunca importar una página dentro de otra.                    |
| `src/features/os/`           | Sistema de archivos virtual POSIX (`filesystem.ts`, `inode.ts`, `seed.ts`)                   | Dominio puro reutilizable sin dependencia de React ni DOM.                                                                               |
| `src/features/processes/`    | Simulador de Procesos (`model/`, `motion/`, `hooks/`, `components/`, `styles/`)              | Modelos puros testeados aparte de hooks/UI; animaciones Bezier/FLIP vía refs locales (evitar `document.getElementById` en lógica React). |
| `src/features/inodes/`       | Simulador de Inodos UNIX 4 KB y metadatos FCB (`model/`, `hooks/`, `components/`, `styles/`) | `fcbMetadata.ts` y `FcbMetaDiagramRenderer.tsx` son la fuente única compartida entre el simulador y la presentación.                     |
| `src/features/terminal/`     | Shell interactiva (`utils/`, `data/`, `commands/`, `hooks/`, `components/`, `styles/`)       | Comandos desacoplados del layout React y parsers puros testeados.                                                                        |
| `src/features/presentation/` | Láminas y deck expositivo (`deckConfig.tsx`, `components/`, `slides/`, `styles/`)            | Cada lámina vive en un archivo bajo `slides/`; la navegación usa `useStepNavigation`.                                                    |
| `src/components/ui/`         | Primitivas visuales reutilizables sin lógica de dominio (`SpotlightCardGrid`, `Terminal`)    | Auto-contenidas con su CSS y test colocados en la misma carpeta.                                                                         |
| `src/hooks/`                 | Hooks reutilizables sin supuestos de UI (`useStepNavigation`, `usePlayback`)                 | Centralizar pasos secuenciales, atajos de teclado y auto-reproducción aquí.                                                              |
| `src/styles/`                | Base global (`tokens.css`, `reset.css`, `base.css`, `app-shell.css`, `shared/`, `index.css`) | Punto único de importación en `src/styles/index.css`.                                                                                    |
| `src/utils/`                 | Funciones puras genéricas (`format.ts`, `fileMode.ts`, `random.ts`, `range.ts`)              | Sin estado ni acoplamiento a un dominio específico.                                                                                      |

### Reglas de Importación

- Usar el alias `@/` para importaciones entre carpetas distintas (ej. `@/features/inodes/model/blockMap`, `@/hooks/usePlayback`).
- Usar `./` o `../` únicamente dentro de una misma carpeta de módulo/feature.

## 4. Criterios Pedagógicos y de Diseño (Presentación y Simuladores)

Toda modificación sobre `/presentation` o los simuladores debe respetar los criterios consolidados en el proyecto:

1. **Separación Presentación vs. Simulador Completo:**
   - `/presentation` es un recorrido expositivo guiado (12 láminas concisas + demos enfocadas) pensado para defender el examen final.
   - `/processes`, `/inodes` y `/terminal` conservan la funcionalidad completa e interactiva de laboratorio. Al agregar props de vista embebida (`embedded`, `embeddedView`, `customScript`), no restringir ni simplificar el modo standalone.
2. **Uso del Espacio en Pantalla:**
   - Mantener un margen equilibrado de ~10 % total en `.pres-stage` (~2.5 vh / 2.5 vw). Evitar márgenes excesivos, columnas estiradas artificialmente con `justify-content: space-between` que generan huecos vacíos o tarjetas sobredimensionadas respecto a sus vecinas.
3. **Atomicidad de Pasos y Feedback de Finalización:**
   - En guiones demostrativos (`demoScripts.ts`, recorridos interactivos), preferir pasos atómicos cuando ocurren dos eventos conceptuales distintos (por ejemplo, completar E/S pasando `WAITING → READY` separado de despachar otro proceso a `RUNNING`).
   - Toda secuencia guiada debe ofrecer **feedback claro de finalización** (`Secuencia finalizada`, `Paso X / N · Fin`, estado final visible) cuando alcanza su último paso, aunque no todos los procesos lleguen necesariamente a `TERMINATED` si el objetivo del ejemplo es otro.
4. **Claridad Visual y Diagramas Reales:**
   - Usar diagramas acordes al flujo real del concepto (SVG secuencial temporal para cambio de contexto, pipelines diferenciados `RAM` vs. `DISCO` para `open()` / `read()`, diagrama vertical `max`→`0` de `Proceso en memoria` explicando la zona libre compartida).
5. **Fidelidad Académica y Léxica:**
   - Todo concepto teórico debe respaldarse contra las fuentes de cátedra documentadas en [`docs/validaciones/`](docs/validaciones/metodologia.md).
   - Evitar términos ajenos o traducciones forzadas (`"brincar"` → usar `"saltar"`, `"cubeta"` → usar `"bucket"`).
   - No usar comillas angulares decorativas (`«Estado»`) para enfatizar términos; utilizar color de acento dentro de la paleta del sistema.

## 5. Definition of Done (Verificación Obligatoria)

Antes de dar por terminada cualquier tarea o generar un commit, ejecutar la suite completa de verificación y confirmar código de salida `0`:

```bash
pnpm verify
```

`pnpm verify` ejecuta en secuencia `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test` y `pnpm build`.
