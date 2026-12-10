# Validación Académica: Procesos, PCB y Planificación de CPU

Contenido contrastado en cinco bloques con las diapositivas oficiales de la cátedra (**Capítulos 3 y 5**) y la bibliografía base de Silberschatz.

---

## Parte 1: Ciclo de Vida (Estados y Transiciones)

- **Modelo utilizado:** Estrictamente **5 estados** (las fuentes no contemplan el modelo extendido de 7 estados con estados suspendidos por swapping).
- **Nombres de Estados (diapositiva «Estado de un proceso»):**
  1. **nuevo** (`NEW`): El proceso está siendo creado.
  2. **listo** (`READY`): Esperando ser asignado a un procesador.
  3. **corriendo** / **ejecutando** (`RUNNING`): Se están ejecutando instrucciones.
  4. **esperando** / **espera** (`WAITING`): Esperando que ocurra un evento.
  5. **terminado** (`TERMINATED`): El proceso ha terminado su ejecución.
- **Nombres de Transiciones (diapositiva «Diagrama de estado de proceso»):**
  1. `nuevo → listo`: **admitted** (`Admitir`)
  2. `listo → corriendo`: **scheduler dispatch** (`Despachar`)
  3. `corriendo → listo`: **interrupt** (`Interrumpir`)
  4. `corriendo → esperando`: **I/O or event wait** (`E/S o evento espera`)
  5. `esperando → listo`: **I/O or event completion** (`E/S o evento fin`)
  6. `corriendo → terminado`: **exit** (`Salir`)
- **Regla estricta:** Prohibido el paso directo `esperando → corriendo`; todo proceso que completa E/S debe ingresar primero a la cola de `listo`.

---

## Parte 2: Bloque de Control de Proceso (PCB), Memoria y Cambio de Contexto

- **Proceso en memoria (`ch3.pdf`, diagrama literal de arriba hacia abajo):**
  - Margen izquierdo: `max` (arriba) hasta `0` (abajo).
  - Secciones internas: `stack` (`↓` hacia la zona libre), zona libre compartida, `heap` (`↑` hacia la zona libre), `data` y `text`.
  - Un proceso incluye contador de programa, stack y sección de datos.
- **Lista textual canónica del PCB (diapositiva «Bloque de control de proceso»):**
  1. Estado del proceso
  2. Contador de programa
  3. Registros de CPU
  4. Información de planificación de CPU
  5. Información de manejo de memoria
  6. Información de contabilidad
  7. Información sobre E/S
- **Diagrama de bloques en celdas del PCB:**
  `process state` | `process number (PID)` | `program counter` | `registers` | `memory limits` | `list of open files`
- **Convención de Prioridades:** **Entero más pequeño = prioridad más alta** (por ejemplo, prioridad 1 es mayor que 5). _(Excepción solo en API Java/Win32 donde el rango es 1 a 10 invertido)._
- **Cambio de Contexto (Context Switch):**
  - Secuencia formal entre $P_0$ y $P_1$: `Guardar estado en PCB₀` (`save state into PCB₀`) ➔ `Recargar estado desde PCB₁` (`reload state from PCB₁`).
  - El "estado" preservado abarca principalmente los **registros de CPU** y el **contador de programa (PC)**.

---

## Parte 3: Planificadores, Despachador y Circunstancias

- **Planificadores:**
  - **Largo plazo (Job Scheduler):** Frecuencia baja (segundos/minutos). Controla el **grado de multiprogramación** y balancea procesos **I/O-bound** (muchas ráfagas cortas de CPU) vs. **CPU-bound** (pocas ráfagas largas).
  - **Corto plazo (CPU Scheduler):** Frecuencia muy alta (milisegundos). Elige el siguiente proceso de `listo`.
  - **Mediano plazo:** Introduce **swap out** / **swap in** de procesos parcialmente ejecutados para regular memoria.
- **Despachador (Dispatcher) vs. Planificador (Scheduler):**
  - El planificador selecciona qué proceso sigue; el despachador entrega físicamente la CPU.
  - **3 tareas específicas del Despachador:**
    1. Cambiar el contexto.
    2. Cambiar a modo de usuario.
    3. Saltar a la posición adecuada en el programa de usuario para reiniciar el programa.
  - **Latencia de despacho:** «Tiempo que toma al despachador detener un proceso e iniciar otro».
- **Las 4 circunstancias de planificación de CPU:**
  1. `corriendo → esperando` (solicitud de E/S o espera)
  2. `corriendo → listo` (interrupción de reloj)
  3. `esperando → listo` (fin de E/S)
  4. `termina` su ejecución
  - **No Apropiativo / Cooperativo:** Solo planifica bajo **1 y 4**.
  - **Apropiativo (Preemptive):** También planifica bajo **2 y 3**.

---

## Parte 4: Algoritmos de Planificación Evaluados

1. **FCFS (First-Come, First-Served):** No apropiativo. Vulnerable al **Efecto Convoy** («procesos cortos detrás de procesos largos»).
   - Caso de estudio de cátedra: $P_1=24, P_2=3, P_3=3$ $\Rightarrow$ orden $P_1,P_2,P_3$ da espera promedio **17 ms**; orden $P_2,P_3,P_1$ da **3 ms**.
2. **SJF y SRTF:**
   - **SJF no apropiativo** y **SJF apropiativo (SRTF — Shortest-Remaining-Time-First)** ambos evaluados con Gantt.
   - **Estimación de próxima ráfaga:** $S_{n+1} = w T_n + (1 - w) S_n$ (equivalente a $\tau_{n+1} = \alpha t_n + (1 - \alpha) \tau_n$ en gráfico de Silberschatz con $\tau_0=10$ y ráfagas $6,4,6,4,13,13,13\dots$).
3. **Round Robin (RR):**
   - Términos: **«rebanada de tiempo»** / **«time quantum»** (10 a 100 ms típicos).
   - Cota: cada proceso recibe $1/n$ de CPU y espera como máximo $(n-1)q$.
   - Sobrecarga de cambio de contexto (proceso de duración 10): $q=12 \to 0$ cambios, $q=6 \to 1$ cambio, $q=1 \to 9$ cambios.
4. **Prioridades:** Variantes apropiativa y no apropiativa. Problema: **«Hambruna»** (_starvation_). Solución: **«Envejecer»** (_aging_).
5. **Colas Multinivel (MLQ y MLFQ):**
   - **MLQ (fijas):** división estática (ej. interactivo/foreground con RR, batch/background con FCFS).
   - **MLFQ (con retroalimentación):** definido por **5 parámetros canónicos**: (1) número de colas, (2) algoritmos de cada cola, (3) método para subir de prioridad, (4) método para bajar de prioridad, (5) método para determinar cola de ingreso (ejemplo: $Q_0$ RR 8 ms $\to$ $Q_1$ RR 16 ms $\to$ $Q_2$ FCFS).
6. **Multiprocesador en planificación (Cap. 5):**
   - **SMP:** «Procesadores homogéneos dentro de un multi-procesador (SMP)» que comparten la carga.
   - **ASMP:** «Multi-procesadores asimétricos – un procesador accede las estructuras de datos del sistema e interrupciones (ASMP)».
7. **Fuera de temario:** HRRN, Planificación Garantizada, Lotería y Fair-Share Scheduling **no** aparecen en las fuentes y no deben incluirse como temario principal. _(La cátedra sí menciona SMP/ASMP, Tiempo Real duro/suave POSIX.1b y evaluación por trace tapes)._

---

## Parte 5: Métricas de Optimización y Gráfica de Gantt

### 5 Criterios Formales

- **A maximizar:**
  1. **Utilización de CPU:** Mantener el CPU tan ocupado como sea posible.
  2. **Rendimiento (Throughput):** `#` de procesos que completan su ejecución por unidad de tiempo.
- **A minimizar:** 3. **Tiempo de vuelta (turnaround):** Cantidad de tiempo para ejecutar un proceso particular ($T_v = F - L$, donde $F$ es el instante de finalización y $L$ el de llegada). 4. **Tiempo de espera:** Suma de los intervalos que un proceso ha esperado en la cola de listos ($T_e = T_v - C$, donde $C$ es el uso de CPU). 5. **Tiempo de respuesta:** Desde que se realiza la solicitud hasta que se produce la primera respuesta (ambientes tiempo-compartido).

### Gráfica de Gantt y Práctica

- Barra horizontal continua dividida en bloques contiguos (`P1`, `P2`, ...) con instantes clave marcados en la base desde `0`.
- Tablas de cálculo con columnas canónicas: `Proceso`, `Llegada`, `Ráfaga` (y `Prioridad` / `Quantum`).
- Promedios formales: $\overline{T}_e = \frac{\sum T_e}{n}$, $\overline{T}_v = \frac{\sum T_v}{n}$.
- **Convención del simulador (`ticks` y ráfaga en SJF/SRTF):** Cada `tick` representa 1 unidad discreta de CPU equivalente a las unidades enteras (o ms) de los diagramas de Gantt de cátedra. Asimismo, al igual que en los ejercicios de pizarrón, cada proceso modela una única ráfaga conocida (salvo que se dispare `E/S espera` manualmente) para verificar las métricas exactas ($\overline{T}_e = 4$ en SJF, $\overline{T}_e = 3$ en SRTF), mientras que en un SO real la próxima ráfaga se estima mediante $S_{n+1}$.

---

## Estado de Implementación en el Simulador

- [x] **Etapa 1:** Estructura canónica de celdas del PCB (`src/features/processes/components/CanonicalPcbCard.tsx`), arquitectura simulada (`src/features/processes/model/pcbArchitecture.ts`), modal de Cambio de Contexto con 3 tareas del Despachador (`src/features/processes/components/ContextSwitchModal.tsx`) y rótulos en español de los 5 estados.
- [x] **Etapa 2:** Motor de cronograma y cálculo de métricas (`src/features/processes/model/ganttMetrics.ts`) y panel visual de Gráfica de Gantt + tabla analítica (`src/features/processes/components/GanttChartPanel.tsx`).
- [x] **Etapa 3:** Soporte completo de **SRTF** apropiativo (`simulation.ts` + `demoScripts.ts`), selector de **Presets de Cátedra** (`Efecto Convoy 24/3/3`, `Sin Efecto Convoy 3/3/24`, `SJF 0,2,4,5`, `SRTF 0,2,4,5`), tira en vivo de Cambio de Contexto (`LiveContextSwitchPanel.tsx`), pasos atómicos con indicador de finalización (`Secuencia finalizada`) y Guía Teórica actualizada (`TheoryModal.tsx`).
