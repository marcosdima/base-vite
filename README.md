# Simulador Visual de Sistemas Operativos

Aplicación interactiva en **React 19 + TypeScript + Vite 8** diseñada para la exposición final y práctica de **Sistemas Operativos**: incluye una presentación guiada en 12 láminas y tres simuladores independientes en tiempo real (Inodos UNIX, Ciclo de Vida / Planificación de CPU y Terminal POSIX).

## Rutas principales

| Ruta            | Módulo                | Descripción                                                                                                                                                                  |
| :-------------- | :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`             | Menú Principal        | Grilla interactiva de acceso a los módulos (`SpotlightCardGrid`).                                                                                                            |
| `/presentation` | Presentación Final    | Recorrido expositivo en 12 láminas (Portada, Procesos/Planificación e Inodos/Fragmentación) con demos embebidas y ejemplo guiado de `so.txt`.                                |
| `/inodes`       | Simulador de Inodos   | Esquema combinado UNIX de bloques de 4 KB (12 directos + indirecto simple/doble/triple), inspección de metadatos FCB y traducción lógico → físico.                           |
| `/processes`    | Simulador de Procesos | Máquina de 5 estados y 6 transiciones, inspector PCB canónico, animaciones FLIP/Bezier, Cambio de Contexto, Gráfica de Gantt y algoritmos FCFS, RR, SJF, SRTF y Prioridades. |
| `/terminal`     | Terminal POSIX        | Consola interactiva conectada al sistema de archivos virtual POSIX (`ls`, `stat`, `chmod`, `ln`, redirección) y al planificador (`ps`, `spawn`, `tick`, `sched`).            |

## Stack tecnológico

- **UI y Routing:** React `^19.3.1`, React Router `^7.18.4`, React Icons `^5.7.0`.
- **Lenguaje y Build:** TypeScript `^6.0.3` (`strict: true`), Vite `^8.3.4`.
- **Estilos:** CSS modular por dominio y variables globales (`src/styles/tokens.css`).
- **Calidad y Testing:** Vitest `^5.0.5`, Testing Library, ESLint `^10.13.0`, Prettier `^3.9.10`, Husky + lint-staged + Commitlint.

## Comandos disponibles

```bash
# Instalar dependencias
pnpm install

# Servidor de desarrollo
pnpm dev

# Build de producción (raíz '/')
pnpm build

# Build estático para GitHub Pages (/base-vite/ + 404.html + .nojekyll)
pnpm build:gh-pages

# Previsualizar build local
pnpm preview

# Linting y formateo
pnpm lint
pnpm lint:fix
pnpm format
pnpm format:check

# Chequeo de tipos y tests
pnpm typecheck
pnpm test
pnpm test:watch

# Verificación integral (lint + format:check + typecheck + test + build)
pnpm verify
```

## Estructura del proyecto

```text
├── .github/workflows/        # Workflows de CI (ci.yml) y deploy (deploy.yml)
├── docs/                     # Documentación técnica y validaciones académicas
│   ├── arquitectura.md       # Mapa de carpetas, módulos y gestión de transiciones
│   ├── ci-cd.md              # Estado del CI/CD y flujo de publicación en GitHub Pages
│   └── validaciones/         # Metodología y contrastación por eje con fuentes de cátedra
├── src/
│   ├── app/                  # Router y AppShell global
│   ├── components/ui/        # Primitivas UI agnósticas (SpotlightCardGrid, Terminal)
│   ├── features/             # Módulos por dominio (os, processes, inodes, terminal, presentation)
│   ├── hooks/                # Hooks transversales de pasos y reproducción (useStepNavigation, usePlayback)
│   ├── pages/                # Wrappers finos de ruta y tests de integración
│   ├── styles/               # Tokens globales, reset, base, shared/ e índice CSS
│   ├── test/                 # Configuración de Vitest y helper de render
│   └── utils/                # Utilidades puras (format, fileMode, random, range)
├── AGENTS.md                 # Lineamientos de trabajo para agentes y colaboradores
└── vite.config.js            # Configuración de Vite (soporte VITE_BASE_PATH y alias @/)
```

## Variables de entorno

Copia `.env.example` a `.env` solo si necesitás sobrescribir la ruta base del bundle:

| Variable         | Descripción                                                     | Valor por defecto |
| :--------------- | :-------------------------------------------------------------- | :---------------- |
| `VITE_BASE_PATH` | Ruta base pública de la app (ej. `/base-vite/` en GitHub Pages) | `/`               |

## Documentación y guías

- **Guía de trabajo y convenciones:** [`AGENTS.md`](./AGENTS.md)
- **Índice de documentación:** [`docs/README.md`](./docs/README.md)
- **Arquitectura y transiciones:** [`docs/arquitectura.md`](./docs/arquitectura.md)
- **CI/CD y deploy en GitHub Pages:** [`docs/ci-cd.md`](./docs/ci-cd.md)
- **Validaciones con fuentes de cátedra:** [`docs/validaciones/`](./docs/validaciones/metodologia.md)

## Política de dependencias (`pnpm 12`)

pnpm 12 aplica `minimumReleaseAge: 1440` (24 horas), bloqueando paquetes publicados hace menos de un día. Si un `pnpm install` futuro falla con `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`, se debe esperar a que cumpla la ventana de 24 h o fijar una versión previa en lugar de desactivar la política.
