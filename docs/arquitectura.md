# Arquitectura, Estructura de Carpetas y Gestión de Transiciones

Este documento describe la organización interna de `src/` tras la refactorización a módulos por dominio (**feature-sliced**), diseñada para localizar cualquier componente, hook o regla de negocio a simple vista.

---

## 1. Organización de Capas en `src/`

```text
src/
├── main.tsx                           # Montaje raíz e importación única de styles/index.css
├── app/
│   ├── router.tsx                     # Definición declarativa de rutas con basename configurable
│   └── AppShell.tsx                   # Contenedor fullscreen, botón Volver y transición entre rutas
├── pages/                             # Wrappers de ruta finos (~10–25 líneas) + tests de integración
│   ├── HomePage.tsx
│   ├── PresentationPage.tsx
│   ├── InodesPage.tsx
│   ├── ProcessesPage.tsx
│   ├── TerminalPage.tsx
│   └── NotFoundPage.tsx
├── features/
│   ├── os/                            # Sistema de archivos POSIX virtual puro (VFS + seed)
│   ├── processes/                     # Dominio Procesos: model/, motion/, hooks/, components/, styles/
│   ├── inodes/                        # Dominio Inodos y FCB: model/, hooks/, components/ (e diagram/), styles/
│   ├── terminal/                      # Shell interactiva: utils/, data/, commands/, hooks/, components/, styles/
│   └── presentation/                  # Deck de 12 ventanas: deckConfig.tsx, components/, slides/, styles/
├── components/ui/                     # Primitivas UI agnósticas (SpotlightCardGrid, Terminal)
├── hooks/                             # Hooks reutilizables sin UI (useStepNavigation, usePlayback)
├── styles/                            # Tokens globales, reset, base, app-shell y shared/
├── test/                              # Setup de Vitest y wrapper render con MemoryRouter
└── utils/                             # Utilidades puras genéricas (format, fileMode, random, range)
```

### Principio de separación entre Presentación y Simuladores

- Las rutas `/processes`, `/inodes` y `/terminal` montan `ProcessSimulatorView`, `InodeSimulatorView` y `TerminalWorkspace` con todas las herramientas de experimentación activas.
- `/presentation` monta `PresentationDeck` siguiendo un registro único (`deckConfig.tsx`):
  - Las láminas teóricas viven de a **un archivo por ventana** en `src/features/presentation/slides/`.
  - Las ventanas de demostración en vivo (Ventanas 3 y 5) reutilizan `ProcessSimulatorView` directamente (sin acoplamiento página-a-página ni modificar las vistas standalone).
  - La Ventana 9 (`FcbAnatomySlide`) comparte exactamente los mismos metadatos (`fcbMetadata.ts`) y renderizador visual (`FcbMetaDiagramRenderer.tsx`) que el modal del simulador de inodos, evitando definiciones duplicadas.

---

## 2. Arquitectura por Dominio

### `features/processes/`

- **`model/`**:
  - `types.ts`, `simulation.ts`, `ganttMetrics.ts`, `pcbArchitecture.ts`: núcleo de estados (`NEW`, `READY`, `RUNNING`, `WAITING`, `TERMINATED`), planificación (`FCFS`, `RR`, `SJF`, `SRTF`, `PRIORITY`) y métricas de Gantt.
  - `demoScripts.ts`: guiones paso a paso con pasos atómicos para demostración y presets de cátedra.
  - `playbackEngine.ts`: resolución de script activo (`resolveDemoScript`) y reconstrucción pura del estado en el paso `k` (`buildSimulationUpToStep`), incluyendo avance parcial durante ráfagas de CPU.
- **`motion/`**: `bezier.ts` (geometría SVG y puntos de anclaje de flechas) y `motion.ts` (animaciones Web Animations API FLIP y recorrido sobre curvas Bezier respetando `prefers-reduced-motion`).
- **`hooks/`**:
  - `useCpuTickAnimator.ts`: estado de progreso de ráfaga (`working` / `accelerating`) con `requestAnimationFrame`.
  - `useProcessDemoController.ts`: coordina `usePlayback`, `useCpuTickAnimator` y `buildSimulationUpToStep`, exponiendo además `isDemoFinished` (`Secuencia finalizada`).
  - `useProcessManualController.ts`: `useReducer` con actualizaciones atómicas para modo manual (creación, ticks, validación de transiciones, alertas y pulso de cambio de contexto).
  - `useDiagramArrowsAndMotion.ts`: recalcula flechas SVG vía `ResizeObserver` y coreografía tokens en transición usando mapas de refs locales (sin depender de `document.getElementById`).
- **`components/`**: `ProcessSimulatorView`, `ProcessNarrationBar`, `ProcessStateDiagram`, `ProcessControlFooter`, `AlertDialog`, `CanonicalPcbCard`, `GanttChartPanel`, `LiveContextSwitchPanel`, `ContextSwitchModal`, `TheoryModal`.

### `features/inodes/`

- **`model/`**: `blockMap.ts` (esquema UNIX 4 KB con cálculo bajo demanda hasta ~4 TB), `addressBreakdown.ts` (fórmulas N1/N2/N3), `fcbMetadata.ts` (fuente única de campos del FCB).
- **`hooks/`**: `useInodeExplorer.ts` (tamaño lógico, selección de bloque `L`, pestaña de diagrama y modal de explicación con cierre por `Escape`).
- **`components/`**: `InodeSimulatorView`, `InodeToolbar`, `InodeCard`, `SizeControlCard`, `LogicalAddressInspector`, `FcbMetaModal`, `FcbMetaDiagramRenderer`, `MetaFieldDiagrams`, `ModeDiagram` y subcarpeta `diagram/` (`diagramModel.ts`, `BlockDiagram.tsx`, `IndirectBranchSection.tsx`, `ResolutionPathView.tsx`, `IndexBlockCard.tsx`, `TargetDataBlocksGrid.tsx`).

### `features/terminal/`

- **`utils/shellParser.ts` & `data/shortcuts.ts`**: parsing de rutas, comillas y redirección `>` / `>>`, más catálogo de atajos rápidos.
- **`commands/`**: `fsCommands.ts`, `processCommands.ts` y `buildTerminalCommands.ts`.
- **`hooks/` & `components/`**: `useTerminalSession.ts`, `TerminalWorkspace.tsx`, `TerminalHelpSidebar.tsx`.

### `features/presentation/`

- **`deckConfig.tsx`**: única fuente de verdad que asocia metadatos (`id`, `chapter`, `title`, `section`, `isSimStage`) y componente de cada una de las 12 ventanas.
- **`components/`**: `PresentationDeck.tsx` y `DeckTopBar.tsx`.
- **`slides/`**: `CoverSlide`, `ProcessMemoryPcbSlide`, `ContextSwitchTheorySlide`, `SchedulersCriteriaSlide`, `CpuPoliciesSlide`, `DirectoryFcbRamSlide`, `FcbAnatomySlide`, `AllocationCompareSlide`, `DiskFragmentationSlide`, `GuidedFileExampleSlide`.

---

## 3. Gestión Unificada de Transiciones y Navegación

El proyecto centraliza las transiciones en **cuatro niveles claros**:

1. **Navegación por pasos (`src/hooks/useStepNavigation.ts`):**
   - Maneja `{ index, direction: 'next' | 'prev' }`, límites seguros ante cambios dinámicos de `totalSteps`, `goTo`/`prev`/`next`/`reset` y atajos `ArrowLeft` / `ArrowRight` ignorando inputs editables.
   - Lo utilizan `PresentationDeck` y `GuidedFileExampleSlide`.
2. **Reproducción automática temporal (`src/hooks/usePlayback.ts`):**
   - Administra temporizador de auto-avance, velocidad y pausa/reinicio, manteniendo `onAutoStep` en un ref interno (`latestAutoStepRef`) para evitar recrear timers o introducir refs auxiliares en quien lo consume.
   - Lo utilizan `useProcessDemoController` (Simulador de Procesos) y `AllocationCompareSlide` (comparador de asignación en disco).
3. **Animaciones físicas de flujo en estado (`features/processes/motion/` + `useDiagramArrowsAndMotion`):**
   - Al cambiar el estado de un proceso en el diagrama de 5 estados, `useLayoutEffect` calcula las cajas antes y después del cambio y lanza animaciones sobre la curva Bezier exacta (`animateAlongCurve`) o FLIP recto (`animateFlip`) con escalonamiento ordenado por cola.
4. **Transiciones visuales CSS + Accesibilidad:**
   - Entrada entre rutas (`.view-transition-enter` en `src/styles/app-shell.css`).
   - Entrada direccional entre láminas (`.pres-stage.enter-next` / `.enter-prev` en `presentation.css`).
   - Todas las transiciones CSS y animaciones Web Animations respetan `@media (prefers-reduced-motion: reduce)` / `prefersReducedMotion()`.
