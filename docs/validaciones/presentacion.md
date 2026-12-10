# Validación Académica de la Presentación (`/presentation`)

Registro contrastado contra las diapositivas seleccionadas de la cátedra (**Capítulos 3, 5, 6, 8, 9 y 11**; sin incluir Capítulos 1, 2, 4 ni 10), utilizado para definir el alcance y las **11 ventanas** de [`src/features/presentation/deckConfig.tsx`](../../src/features/presentation/deckConfig.tsx).

---

## 1. Estructura Actual en 11 Ventanas

| Ventana | Sección  | Archivo de Lámina / Vista             | Qué valida / expone                                                                                                                                                                                                    |
| :-----: | :------- | :------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  **1**  | Intro    | `slides/CoverSlide.tsx`               | Ejes del final y 4 características del SO (Monoprocesador, Fuertemente acoplado, Multiprogramación concurrente y Multiusuarios).                                                                                       |
|  **2**  | Procesos | `slides/ProcessMemoryPcbSlide.tsx`    | Programa vs. Proceso, esquema literal `Proceso en memoria` (`max`..`0`, `stack ↓`, espacio libre, `heap ↑`, `data`, `text`) y celdas del PCB.                                                                          |
|  **3**  | Procesos | `ProcessSimulatorView` (embebida)     | Ciclo de vida en 5 estados con guion atómico (`SCRIPT_LIFECYCLE_SHORT`), PCB en vivo y feedback `Secuencia finalizada`.                                                                                                |
|  **4**  | Procesos | `slides/ContextSwitchTheorySlide.tsx` | Diagrama SVG temporal (`Guardar estado en PCB₀` → `Recargar estado desde PCB₁`), 3 tareas del Despachador (_saltar a la dirección adecuada_), Estado y 3 eventos de salida (`interrupt`, `I/O or event wait`, `exit`). |
|  **5**  | Procesos | `slides/SchedulersCriteriaSlide.tsx`  | 3 planificadores (largo/mediano/corto plazo), 4 circunstancias (`Non-preemptive` vs. `Preemptive`) y 5 criterios (`Tᵥ = F − L`, `Tₑ = Tᵥ − C`).                                                                        |
|  **6**  | Procesos | `slides/CpuPoliciesSlide.tsx`         | Selector evolutivo de las 6 políticas: FCFS (Convoy), SJF/SRTF (estimación exponencial), Round Robin (Gantt `q=20`), Prioridades (Hambruna/Envejecimiento), MLQ y MLFQ.                                                |
|  **7**  | Inodos   | `slides/DirectoryFcbRamSlide.tsx`     | Directorios (lista lineal y hash con _bucket_), disociación Directorio vs. FCB y pipelines `open(nombre)` / `read(índice)` en RAM vs. Disco.                                                                           |
|  **8**  | Inodos   | `slides/FcbAnatomySlide.tsx`          | Inspección interactiva y animada de los 6 campos canónicos del FCB reutilizando `fcbMetadata.ts` y `FcbMetaDiagramRenderer`.                                                                                           |
|  **9**  | Inodos   | `slides/DiskFragmentationSlide.tsx`   | Ventana previa a modelos de asignación: Fragmentación Externa (eliminada en FAT e Inodos), Fragmentación Interna (`rock_del_programador.txt`, 14 KB) y Overhead.                                                       |
| **10**  | Inodos   | `slides/AllocationCompareSlide.tsx`   | Comparador animado paralelo de Contigua (Mainframes / Ext4 / Veritas), Ligada/FAT (MS-DOS / OS/2) e Indexada (UNIX 4 KB) sobre archivo de 4 bloques.                                                                   |
| **11**  | Inodos   | `slides/ClosingSlide.tsx`             | Pantalla de cierre (`Fin de presentación.`), botones para volver al recorrido y accesos directos a los simuladores completos (`/processes`, `/inodes`, `/terminal`).                                                   |

---

## 2. Métodos de Asignación de Espacio en Disco (`ch11.pdf`)

- **Asignación contigua** _(asociada en la exposición a Mainframes)_:
  - Cada archivo ocupa un conjunto contiguo de bloques en disco.
  - **Ventajas:** simple (requiere bloque inicial y longitud en número de bloques) y permite **acceso aleatorio**.
  - **Desventajas:** **desperdicia espacio** (asignación dinámica de almacenamiento) y **los archivos no pueden crecer**.
  - _Nota:_ `ch11.pdf` menciona los sistemas basados en extensión (como Veritas o Ext4) como asignación contigua modificada, y utiliza el término «fragmentación externa» al contrastar con la asignación indexada.
- **Asignación ligada / FAT** _(asociada en la exposición a Windows / MS-DOS)_:
  - Cada archivo es una lista ligada de bloques dispersos por el disco.
  - **Ventajas:** simple (solo dirección inicial) y **no desperdicia espacio** en el manejo de espacio libre.
  - **Desventajas:** **no hay acceso aleatorio** eficiente (`DL / 511`).
  - **FAT (_File-Allocation Table_):** esquema de MS-DOS y OS/2 donde el directorio apunta al bloque inicial y la tabla encadena cada entrada hasta `-1`.
- **Asignación indexada** _(asociada en la exposición a UNIX / Inodos)_:
  - Junta todos los apuntadores en un único **bloque índice**.
  - **Ventajas:** permite **acceso aleatorio** y **acceso dinámico sin fragmentación externa**.
  - **Desventajas:** conlleva la **sobrecarga del bloque índice**.
- **Fórmulas simbólicas:** únicamente figuran `DL / 511` (ligada), `DL / 512` (indexada de un bloque), `DL / (512 × 511)` (esquema ligado de índices) y `DL / (512 × 512)` (índice de dos niveles), sin ejemplos numéricos sustituyendo `DL`.

---

## 3. Directorios, Operaciones sobre Archivos y Enlaces (`ch11.pdf`)

- **Implementación de Directorios:**
  1. **Lista lineal** de nombres de archivos con un apuntador a los bloques de datos (fácil de programar, costosa en tiempo de ejecución).
  2. **Tabla de hash** (reduce tiempo de búsqueda, tamaño fijo y colisiones usando _buckets_).
- **Fuera de alcance en las fuentes seleccionadas (Cap. 10 no incluido en la exposición):**
  - Estructuras lógicas de directorios (nivel único, dos niveles, árbol, grafo acíclico).
  - Enlaces duros vs. simbólicos, contador de enlaces (`nlink`) y `unlink`. _(Solo hay una mención genérica a «manipular ligas y directorios» en NFS)._
- **Operaciones explícitas en los esquemas de `ch11.pdf`:** `open (file name)` y `read (index)` en estructuras en memoria, más `read()` y `write()` en diagramas de caché y NFS.

---

## 4. Procesos, Hilos y PCB (`ch3.pdf`)

- **Hilos (Cap. 4):** fuera del recorte evaluado en esta exposición; no se incluye comparación sobre qué comparten los hilos ni qué conserva cada hilo.
- **En alcance (`ch3.pdf`):** `Proceso en memoria`, PCB completo y cambio de contexto entre procesos (`Guardar estado en PCB₀` → `Recargar estado desde PCB₁`).

---

## 5. Ejercicios Adicionales en Planificación (`Capítulo-5-Planificación de CPU.pdf`)

- **Round Robin:** además del diagrama de sobrecarga (`duración = 10` con `q = 12, 6, 1`), figuran en las diapositivas:
  1. Ejemplo con `Time Quantum = 20`: `P1 = 53, P2 = 17, P3 = 68, P4 = 24` (Gantt `0, 20, 37, 57, 77, 97, 117, 121, 134, 154, 162`).
  2. Gráfico «Tiempo de vuelta varía con el Quantum»: `P1 = 6, P2 = 3, P3 = 1, P4 = 7` para `q = 1..7`.
- **Prioridades con Aging:** sin ejercicio numérico ni Gantt resuelto en las diapositivas; se cubre con la regla (`entero más pequeño = prioridad más alta`), variantes apropiativa/no apropiativa, **Hambruna** y **Envejecer**.

---

## 6. Alcance Arquitectónico General

- Los **Capítulos 1 y 2** (servicios del SO, componentes generales y listado completo de llamadas al sistema) no integran las fuentes cargadas para la presentación.
- Como soporte arquitectónico dentro de las fuentes disponibles solo figuran la vista en capas del **Sistema Virtual de Archivos (VFS)** (`ch11.pdf`) y la interacción de **interrupciones / llamadas al sistema** con el cambio de contexto (`ch3.pdf`).
