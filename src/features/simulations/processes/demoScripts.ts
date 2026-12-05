import type { DemoStep, ProcessEvent, ProcessPreset } from './types';

function repeatTicks(count: number): ProcessEvent[] {
  return Array.from({ length: count }, () => ({ type: 'tick' as const }));
}

export const SCRIPT_FCFS: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
      { type: 'create', pid: 1, priority: 3, burst_time: 3 },
      { type: 'create', pid: 2, priority: 2, burst_time: 4 },
      { type: 'create', pid: 3, priority: 1, burst_time: 2 },
    ],
    tag: 'FCFS · Creación',
    text: 'Se crean los procesos P1 (ráfaga 3), P2 (ráfaga 4) y P3 (ráfaga 2) en estado NEW. El sistema operativo inicializa el PCB de cada proceso.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'FCFS · Admisión',
    text: 'El planificador de largo plazo admite los tres procesos en memoria principal (READY). La cola de listos conserva el orden de llegada: [P1, P2, P3].',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P1',
    text: 'El planificador de corto plazo selecciona a P1 por encontrarse al frente de la cola FIFO. P1 transiciona a RUNNING.',
  },
  {
    events: [{ type: 'tick' }, { type: 'io_wait', pid: 1 }],
    transition: 'E/S o evento espera',
    tag: 'FCFS · Bloqueo de P1',
    text: 'Tras ejecutar 1 tick en CPU (restan 2), P1 invoca una llamada al sistema para una operación de E/S. El proceso se bloquea, pasa a WAITING y libera la CPU.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P2',
    text: 'Al encontrarse libre el procesador, el planificador FCFS despacha al siguiente proceso en la cola de listos: P2 (ráfaga 4).',
  },
  {
    events: [{ type: 'io_complete', pid: 1 }],
    transition: 'E/S o evento fin',
    tag: 'FCFS · E/S completada',
    text: 'Finaliza la operación de E/S de P1 mediante una interrupción de dispositivo. P1 se inserta al final de la cola READY [P3, P1], mientras P2 continúa en ejecución (política no preemptiva).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Salida de P2',
    text: 'P2 completa sus 4 ticks de ráfaga en CPU sin interrupciones, transiciona a TERMINATED y el sistema operativo libera sus recursos.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P3',
    text: 'Con la CPU disponible y la cola READY conformada por [P3, P1], el planificador asigna el procesador a P3 (ráfaga 2).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Salida de P3',
    text: 'P3 concluye sus 2 ticks de ejecución y pasa al estado TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P1',
    text: 'P1 es el único proceso restante en la cola READY y es despachado nuevamente a la CPU para ejecutar sus 2 ticks restantes.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Finalizado',
    text: 'P1 finaliza los 2 ticks restantes de su ráfaga y pasa a TERMINATED. La secuencia bajo política FCFS ha concluido.',
  },
];

export const SCRIPT_RR: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'RR', quantum: 2 } },
      { type: 'create', pid: 1, burst_time: 4 },
      { type: 'create', pid: 2, burst_time: 3 },
    ],
    tag: 'Round Robin · Creación',
    text: 'Se crean P1 (ráfaga de 4 ticks) y P2 (ráfaga de 3 ticks) en estado NEW. Se configura el planificador Round Robin con quantum q = 2 ticks.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
    ],
    transition: 'Admitir',
    tag: 'Round Robin · Admisión',
    text: 'P1 y P2 son admitidos en memoria principal y pasan al estado READY. Cola de listos inicial: [P1, P2].',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P1',
    text: 'El planificador asigna la CPU a P1 e inicia el conteo del quantum asignado (0 / 2).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Interrumpir',
    tag: 'Round Robin · Expiración de Quantum',
    text: 'P1 consume 2 ticks (restan 2) y alcanza el límite de su quantum. El temporizador genera una interrupción, desaloja al proceso y lo reubica al final de READY: [P2, P1].',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P2',
    text: 'Se realiza el cambio de contexto y el planificador asigna el procesador a P2 (ráfaga de 3 ticks).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Interrumpir',
    tag: 'Round Robin · Expiración de Quantum',
    text: 'P2 consume los 2 ticks de su quantum (resta 1) y es desalojado por interrupción de reloj, retornando al final de READY: [P1, P2].',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P1',
    text: 'El planificador despacha nuevamente a P1 para ejecutar los 2 ticks restantes de su ráfaga.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Round Robin · Salida P1',
    text: 'P1 completa sus 2 ticks restantes dentro del segundo turno asignado y transiciona a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P2',
    text: 'P2 obtiene la CPU para ejecutar el último tick restante de su ráfaga.',
  },
  {
    events: [{ type: 'tick' }],
    transition: 'Salir',
    tag: 'Round Robin · Finalizado',
    text: 'P2 completa su último tick antes de agotar el quantum y pasa a TERMINATED. La secuencia bajo política Round Robin ha concluido.',
  },
];

export const SCRIPT_SJF: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'SJF' } },
      { type: 'create', pid: 1, burst_time: 6 },
      { type: 'create', pid: 2, burst_time: 2 },
      { type: 'create', pid: 3, burst_time: 4 },
    ],
    tag: 'SJF · Creación',
    text: 'Se crean P1 (ráfaga estimada de 6 ticks), P2 (ráfaga de 2 ticks) y P3 (ráfaga de 4 ticks) bajo la política no preemptiva Shortest Job First (SJF).',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'SJF · Ordenamiento por Ráfaga',
    text: 'Al admitirse en READY, el planificador SJF ordena la cola de menor a mayor ráfaga estimada: [P2 (2 ticks), P3 (4 ticks), P1 (6 ticks)].',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P2 (Más Corto)',
    text: 'El planificador selecciona a P2 por tener el trabajo más corto (2 ticks), evitando que espere detrás de P1 (elimina el efecto convoy de FCFS).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'SJF · Salida P2',
    text: 'P2 finaliza rápidamente sus 2 ticks de CPU y pasa a TERMINATED, reduciendo el tiempo de espera promedio del sistema.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P3',
    text: 'Entre los procesos restantes en READY [P3 (4 ticks), P1 (6 ticks)], el planificador selecciona a P3 por tener menor ráfaga estimada.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'SJF · Salida P3',
    text: 'P3 completa sus 4 ticks de CPU y transiciona al estado TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P1',
    text: 'Finalmente se despacha a P1 (el proceso con la ráfaga más larga, de 6 ticks) hacia la CPU.',
  },
  {
    events: [
      { type: 'tick' },
      { type: 'tick' },
      { type: 'tick' },
      { type: 'tick' },
      { type: 'tick' },
      { type: 'tick' },
    ],
    transition: 'Salir',
    tag: 'SJF · Finalizado',
    text: 'P1 concluye sus 6 ticks de ejecución y pasa a TERMINATED. La secuencia bajo política SJF ha finalizado con tiempo de espera promedio mínimo.',
  },
];

export const SCRIPT_PRIORITY: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'PRIORITY' } },
      { type: 'create', pid: 1, priority: 3, burst_time: 3 },
      { type: 'create', pid: 2, priority: 1, burst_time: 2 },
      { type: 'create', pid: 3, priority: 2, burst_time: 4 },
    ],
    tag: 'Prioridad · Creación',
    text: 'Se crean P1 (prioridad 3, ráfaga 3), P2 (prioridad 1 máxima, ráfaga 2) y P3 (prioridad 2, ráfaga 4) bajo planificación no preemptiva por Prioridades.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'Prioridad · Ordenamiento',
    text: 'Al ser admitidos en READY, el planificador ordena la cola según el nivel de prioridad de cada PCB: [P2 (Pri: 1), P3 (Pri: 2), P1 (Pri: 3)].',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P2',
    text: 'El planificador selecciona a P2 por poseer la prioridad más alta (1), independientemente de que P1 haya sido creado antes.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Salida P2',
    text: 'P2 completa sus 2 ticks de CPU y transiciona al estado TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P3',
    text: 'Entre los procesos disponibles en READY [P3 (Pri: 2), P1 (Pri: 3)], el planificador selecciona a P3.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Salida P3',
    text: 'P3 finaliza sus 4 ticks de ejecución y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P1',
    text: 'Sin procesos de mayor prioridad en la cola de listos, el planificador asigna la CPU a P1 (ráfaga 3).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Finalizado',
    text: 'P1 completa sus 3 ticks de ejecución y pasa a TERMINATED. La secuencia bajo política por Prioridades ha concluido.',
  },
];

export const SCRIPT_SRTF: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'SRTF' } },
      { type: 'create', pid: 1, burst_time: 6 },
    ],
    tag: 'SRTF · Llegada en t=0',
    text: 'En t=0 llega P1 (ráfaga 6) bajo planificación apropiativa SRTF (Shortest-Remaining-Time-First).',
  },
  {
    events: [{ type: 'admit', pid: 1 }],
    transition: 'Admitir',
    tag: 'SRTF · Admisión P1',
    text: 'P1 ingresa a la cola READY esperando ser despachado a la CPU.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SRTF · Despacho P1',
    text: 'El planificador asigna la CPU a P1, que comienza a ejecutar su ráfaga de 6 ticks.',
  },
  {
    events: [...repeatTicks(2), { type: 'create', pid: 2, burst_time: 2 }],
    tag: 'SRTF · Arribo de P2 en t=2',
    text: 'P1 ejecuta 2 ticks (le restan 4 ticks) y en t=2 arriba P2 con una ráfaga menor de 2 ticks.',
  },
  {
    events: [{ type: 'admit', pid: 2 }],
    transition: 'Interrumpir',
    tag: 'SRTF · Desalojo Apropiativo',
    text: 'Como P2 (2 ticks) es menor que el tiempo restante de P1 (4 ticks), SRTF desaloja a P1 hacia READY y despacha a P2.',
  },
  {
    events: [...repeatTicks(1), { type: 'create', pid: 3, burst_time: 3 }],
    tag: 'SRTF · Arribo de P3 en t=3',
    text: 'P2 ejecuta 1 tick (le resta 1 tick) y en t=3 arriba P3 con ráfaga de 3 ticks.',
  },
  {
    events: [{ type: 'admit', pid: 3 }],
    transition: 'Admitir',
    tag: 'SRTF · Sin Desalojo',
    text: 'P3 (3 ticks) NO supera al tiempo restante de P2 (1 tick), por lo que P2 continúa ejecutando y P3 espera en READY [P3(3), P1(4)].',
  },
  {
    events: repeatTicks(1),
    transition: 'Salir',
    tag: 'SRTF · Salida P2',
    text: 'P2 completa su tick restante en t=4 y transiciona a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'SRTF · Despacho P3',
    text: 'Entre P3 (3 ticks) y P1 (4 ticks restantes), SRTF despacha a P3.',
  },
  {
    events: repeatTicks(3),
    transition: 'Salir',
    tag: 'SRTF · Salida P3',
    text: 'P3 completa sus 3 ticks en t=7 y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SRTF · Reanudación P1',
    text: 'P1 retoma la CPU en t=7 para ejecutar sus últimos 4 ticks restantes.',
  },
  {
    events: repeatTicks(4),
    transition: 'Salir',
    tag: 'SRTF · Finalizado',
    text: 'P1 concluye en t=11. Comparado con SJF no apropiativo, SRTF minimizó la espera de los procesos cortos recién llegados.',
  },
];

/**
 * Presets académicos verificados exactamente contra los ejemplos de examen de la cátedra.
 */
export const COURSE_PRESETS: ProcessPreset[] = [
  {
    id: 'convoy-fcfs',
    label: 'Efecto Convoy (24, 3, 3)',
    badge: 'FCFS · T̄e = 17t',
    algorithm: 'FCFS',
    description:
      'Caso clásico de la diapositiva FCFS: P1=24, P2=3, P3=3 llegando en ese orden. P2 y P3 sufren espera detrás de P1.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
          { type: 'create', pid: 1, burst_time: 24 },
          { type: 'create', pid: 2, burst_time: 3 },
          { type: 'create', pid: 3, burst_time: 3 },
        ],
        tag: 'Preset Cátedra · Efecto Convoy',
        text: 'Se crean P1 (ráfaga 24), P2 (3) y P3 (3) en orden P1, P2, P3.',
      },
      {
        events: [
          { type: 'admit', pid: 1 },
          { type: 'admit', pid: 2 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Admitir',
        tag: 'FCFS · Cola [P1, P2, P3]',
        text: 'Los tres procesos son admitidos en orden estricto FIFO.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'FCFS · P1 bloquea CPU',
        text: 'P1 (24 ticks) toma la CPU y no la libera hasta finalizar (no apropiativo).',
      },
      {
        events: repeatTicks(24),
        transition: 'Salir',
        tag: 'FCFS · Salida P1 (t=24)',
        text: 'P1 termina en t=24 tras monopolizar la CPU. P2 y P3 aguardaron 24 ticks completos.',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P2',
        text: 'P2 (3 ticks) comienza recién en t=24.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'FCFS · Salida P2 (t=27)',
        text: 'P2 termina en t=27 (espera Te = 24).',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P3',
        text: 'P3 (3 ticks) comienza recién en t=27.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'Preset Efecto Convoy · T̄e = 17t',
        text: 'Finalizado: T_e = (0 + 24 + 27) / 3 = 17t. Usa "Reiniciar" o "Reproducir" para ver el paso a paso.',
      },
    ],
  },
  {
    id: 'optimal-fcfs',
    label: 'Sin Efecto Convoy (3, 3, 24)',
    badge: 'FCFS · T̄e = 3t',
    algorithm: 'FCFS',
    description:
      'Mismos procesos (P2=3, P3=3, P1=24) llegando en orden inverso: la espera media cae drásticamente de 17 a 3.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
          { type: 'create', pid: 2, burst_time: 3 },
          { type: 'create', pid: 3, burst_time: 3 },
          { type: 'create', pid: 1, burst_time: 24 },
        ],
        tag: 'Preset Cátedra · Orden P2, P3, P1',
        text: 'Los procesos cortos P2 (3) y P3 (3) llegan antes que el proceso largo P1 (24).',
      },
      {
        events: [
          { type: 'admit', pid: 2 },
          { type: 'admit', pid: 3 },
          { type: 'admit', pid: 1 },
        ],
        transition: 'Admitir',
        tag: 'FCFS · Cola [P2, P3, P1]',
        text: 'La cola READY conserva el orden [P2, P3, P1].',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }, ...repeatTicks(3)],
        transition: 'Salir',
        tag: 'FCFS · Salida P2 (t=3)',
        text: 'P2 ejecuta 0→3 (espera Te = 0) y termina rápidamente.',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }, ...repeatTicks(3)],
        transition: 'Salir',
        tag: 'FCFS · Salida P3 (t=6)',
        text: 'P3 ejecuta 3→6 (espera Te = 3) y termina rápidamente.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }, ...repeatTicks(24)],
        transition: 'Salir',
        tag: 'Preset Sin Convoy · T̄e = 3t',
        text: 'P1 ejecuta 6→30 (Te = 6). Promedio T̄e = (0 + 3 + 6) / 3 = 3t (antes 17t).',
      },
    ],
  },
  {
    id: 'sjf-catedra',
    label: 'SJF No Apropiativo (0,2,4,5)',
    badge: 'SJF · T̄e = 4t',
    algorithm: 'SJF',
    description:
      'Ejercicio canónico de las diapositivas: llegadas 0, 2, 4, 5 con ráfagas 7, 4, 1, 4 sin desalojo.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SJF' } },
          { type: 'create', pid: 1, burst_time: 7 },
          { type: 'admit', pid: 1 },
          { type: 'dispatch', pid: 1 },
        ],
        tag: 'SJF Cátedra · t=0 (P1=7)',
        text: 'En t=0 arriba P1 (ráfaga 7) y toma la CPU.',
      },
      {
        events: [
          ...repeatTicks(2),
          { type: 'create', pid: 2, burst_time: 4 },
          { type: 'admit', pid: 2 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=2 (P2=4)',
        text: 'En t=2 llega P2 (4), pero SJF no apropiativo NO desaloja a P1 (restan 5).',
      },
      {
        events: [
          ...repeatTicks(2),
          { type: 'create', pid: 3, burst_time: 1 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=4 (P3=1)',
        text: 'En t=4 llega P3 (1) y se ordena al frente de READY [P3(1), P2(4)].',
      },
      {
        events: [
          ...repeatTicks(1),
          { type: 'create', pid: 4, burst_time: 4 },
          { type: 'admit', pid: 4 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=5 (P4=4)',
        text: 'En t=5 llega P4 (4). READY queda [P3(1), P2(4), P4(4)].',
      },
      {
        events: repeatTicks(2),
        transition: 'Salir',
        tag: 'SJF Cátedra · Salida P1 (t=7)',
        text: 'P1 completa su ráfaga en t=7 (Te = 0).',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }, ...repeatTicks(1)],
        transition: 'Salir',
        tag: 'SJF Cátedra · P3 (t=7→8)',
        text: 'P3 (1 tick) ejecuta 7→8 (Te = 7 - 4 = 3).',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }, ...repeatTicks(4)],
        transition: 'Salir',
        tag: 'SJF Cátedra · P2 (t=8→12)',
        text: 'P2 (4 ticks) ejecuta 8→12 (Te = 8 - 2 = 6).',
      },
      {
        events: [{ type: 'dispatch', pid: 4 }, ...repeatTicks(4)],
        transition: 'Salir',
        tag: 'Preset SJF Cátedra · T̄e = 4t',
        text: 'P4 ejecuta 12→16 (Te = 12 - 5 = 7). Promedio T̄e = (0 + 6 + 3 + 7) / 4 = 4t.',
      },
    ],
  },
  {
    id: 'srtf-catedra',
    label: 'SRTF Apropiativo (0,2,4,5)',
    badge: 'SRTF · T̄e = 3t',
    algorithm: 'SRTF',
    description:
      'Mismo ejercicio (llegadas 0, 2, 4, 5; ráfagas 7, 4, 1, 4) bajo SRTF con desalojo: T̄e baja de 4 a 3.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SRTF' } },
          { type: 'create', pid: 1, burst_time: 7 },
          { type: 'admit', pid: 1 },
          { type: 'dispatch', pid: 1 },
        ],
        tag: 'SRTF Cátedra · t=0 (P1=7)',
        text: 'En t=0 arriba P1 (ráfaga 7) y comienza a ejecutar.',
      },
      {
        events: [
          ...repeatTicks(2),
          { type: 'create', pid: 2, burst_time: 4 },
          { type: 'admit', pid: 2 },
        ],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=2 (Desaloja P1)',
        text: 'En t=2 llega P2 (4) < P1 restante (5): SRTF desaloja a P1 y ejecuta a P2.',
      },
      {
        events: [
          ...repeatTicks(2),
          { type: 'create', pid: 3, burst_time: 1 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=4 (Desaloja P2)',
        text: 'En t=4 llega P3 (1) < P2 restante (2): SRTF desaloja a P2 y ejecuta a P3.',
      },
      {
        events: [
          ...repeatTicks(1),
          { type: 'create', pid: 4, burst_time: 4 },
          { type: 'admit', pid: 4 },
        ],
        transition: 'Salir',
        tag: 'SRTF Cátedra · t=5 (Termina P3)',
        text: 'P3 termina en t=5 (Te = 0) y arriba P4 (4). En READY queda P2 (restan 2) al frente.',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }, ...repeatTicks(2)],
        transition: 'Salir',
        tag: 'SRTF Cátedra · Termina P2 (t=7)',
        text: 'P2 termina sus 2 ticks restantes en t=7 (Te total = 1).',
      },
      {
        events: [{ type: 'dispatch', pid: 4 }, ...repeatTicks(4)],
        transition: 'Salir',
        tag: 'SRTF Cátedra · Termina P4 (t=11)',
        text: 'P4 (4 < P1 restante 5) ejecuta 7→11 (Te = 2).',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }, ...repeatTicks(5)],
        transition: 'Salir',
        tag: 'Preset SRTF Cátedra · T̄e = 3t',
        text: 'P1 completa sus 5 ticks restantes en t=16 (Te = 9). Promedio T̄e = (9 + 1 + 0 + 2) / 4 = 3t.',
      },
    ],
  },
];
