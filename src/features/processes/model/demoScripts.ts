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
    text: 'Se crean los procesos P1, P2 y P3 en estado NEW. El sistema operativo inicializa el PCB de cada proceso.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'FCFS · Admisión',
    text: 'Los tres procesos pasan a READY.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P1',
    text: 'El planificador elige a P1 por haber sido el primero en llegar. P1 pasa a RUNNING.',
  },
  {
    events: [{ type: 'tick' }, { type: 'io_wait', pid: 1 }],
    transition: 'E/S o evento espera',
    tag: 'FCFS · Bloqueo de P1',
    text: 'P1 ejecuta un ciclo, solicita una operación de E/S y pasa a WAITING liberando la CPU.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P2',
    text: 'Con la CPU libre, se despacha a P2 por ser el siguiente en orden de llegada.',
  },
  {
    events: [{ type: 'io_complete', pid: 1 }],
    transition: 'E/S o evento fin',
    tag: 'FCFS · E/S completada',
    text: 'Finaliza la E/S de P1 y regresa a READY detrás de P3. P2 sigue ejecutando porque FCFS no desaloja.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Salida de P2',
    text: 'P2 completa su ejecución sin interrupciones y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P3',
    text: 'P3 es el siguiente en orden de espera y recibe la CPU.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Salida de P3',
    text: 'P3 termina su ejecución y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'FCFS · Despachar P1',
    text: 'P1 es el único proceso restante en READY y retoma la CPU para finalizar.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'FCFS · Finalizado',
    text: 'P1 completa su ejecución y pasa a TERMINATED. Secuencia FCFS finalizada.',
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
    text: 'Se crean P1 y P2 en estado NEW bajo Round Robin con un quantum de 2 ciclos.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
    ],
    transition: 'Admitir',
    tag: 'Round Robin · Admisión',
    text: 'P1 y P2 son admitidos en READY respetando su orden de llegada.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P1',
    text: 'Se despacha a P1 a la CPU y comienza a correr su quantum.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Interrumpir',
    tag: 'Round Robin · interrupt (fin de quantum)',
    text: 'P1 agota su quantum sin terminar; la transición interrupt guarda su estado en PCB hacia READY y da turno al siguiente.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P2',
    text: 'Tras el cambio de contexto (guardar P1 y recargar P2), el despachador entrega la CPU a P2.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Interrumpir',
    tag: 'Round Robin · interrupt (fin de quantum)',
    text: 'P2 consume su quantum de 2 ciclos, ocurre interrupt hacia READY y preserva su contexto en PCB.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P1',
    text: 'P1 recibe un nuevo turno en la CPU para continuar su ejecución.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Round Robin · Salida P1',
    text: 'P1 completa su ejecución dentro de este turno y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Round Robin · Despacho P2',
    text: 'P2 vuelve a la CPU para ejecutar el tiempo que le falta.',
  },
  {
    events: [{ type: 'tick' }],
    transition: 'Salir',
    tag: 'Round Robin · Finalizado',
    text: 'P2 termina antes de agotar el quantum y pasa a TERMINATED. Secuencia Round Robin finalizada.',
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
    text: 'Se crean P1, P2 y P3 en estado NEW bajo planificación no apropiativa Shortest Job First (SJF).',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'SJF · Ordenamiento por Ráfaga',
    text: 'Al pasar a READY, SJF ordena los procesos de menor a mayor ráfaga estimada: P2, P3 y P1.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P2 (Más Corto)',
    text: 'Se despacha a P2 por tener la ráfaga estimada más corta (2 ticks frente a 4 y 6).',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'SJF · Salida P2',
    text: 'P2 completa su ejecución rápidamente y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P3',
    text: 'Entre los restantes en READY, se despacha a P3 por requerir menos CPU que P1.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'SJF · Salida P3',
    text: 'P3 finaliza su ejecución y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SJF · Despacho P1',
    text: 'Por último se despacha a P1, el proceso con la ráfaga estimada más larga.',
  },
  {
    events: repeatTicks(6),
    transition: 'Salir',
    tag: 'SJF · Finalizado',
    text: 'P1 finaliza y pasa a TERMINATED. SJF minimiza la espera promedio atendiendo primero los más cortos.',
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
    text: 'Se crean P1, P2 y P3 en estado NEW bajo planificación no apropiativa por Prioridades (entero menor = mayor prioridad).',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
      { type: 'admit', pid: 3 },
    ],
    transition: 'Admitir',
    tag: 'Prioridad · Ordenamiento',
    text: 'Al pasar a READY, se ordenan según su prioridad: P2 (1), P3 (2) y P1 (3).',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P2',
    text: 'Se despacha a P2 por tener la prioridad más alta (1), aunque P1 fue creado antes.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Salida P2',
    text: 'P2 termina su ejecución y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P3',
    text: 'Entre los procesos en READY, se despacha a P3 por tener mayor prioridad que P1.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Salida P3',
    text: 'P3 finaliza su ejecución y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Prioridad · Despacho P1',
    text: 'Sin procesos más prioritarios en READY, se despacha a P1.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }, { type: 'tick' }],
    transition: 'Salir',
    tag: 'Prioridad · Finalizado',
    text: 'P1 completa su ejecución y pasa a TERMINATED. Secuencia por Prioridades finalizada.',
  },
];

export const SCRIPT_SRTF: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'SRTF' } },
      { type: 'create', pid: 1, burst_time: 6 },
    ],
    tag: 'SRTF · Llegada en t=0',
    text: 'En t=0 llega P1 bajo planificación apropiativa SRTF (Shortest-Remaining-Time-First).',
  },
  {
    events: [{ type: 'admit', pid: 1 }],
    transition: 'Admitir',
    tag: 'SRTF · Admisión P1',
    text: 'P1 pasa a READY esperando CPU.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SRTF · Despacho P1',
    text: 'Se despacha a P1 a la CPU.',
  },
  {
    events: [...repeatTicks(2), { type: 'create', pid: 2, burst_time: 2 }],
    tag: 'SRTF · Llegada de P2 en t=2',
    text: 'P1 ejecuta 2 ciclos y en t=2 llega P2 con una ráfaga estimada menor que el tiempo restante de P1.',
  },
  {
    events: [{ type: 'admit', pid: 2 }],
    transition: 'Interrumpir',
    tag: 'SRTF · interrupt (menor ráfaga)',
    text: 'Como P2 necesita menos tiempo (2) que el restante de P1 (4), SRTF dispara interrupt: guarda el estado de P1 en PCB hacia READY y despacha a P2.',
  },
  {
    events: [...repeatTicks(1), { type: 'create', pid: 3, burst_time: 3 }],
    tag: 'SRTF · Llegada de P3 en t=3',
    text: 'P2 ejecuta 1 ciclo y en t=3 llega P3.',
  },
  {
    events: [{ type: 'admit', pid: 3 }],
    transition: 'Admitir',
    tag: 'SRTF · Sin Desalojo',
    text: 'P3 (3) necesita más tiempo que el restante de P2 (1), así que P2 sigue en CPU y P3 espera en READY.',
  },
  {
    events: repeatTicks(1),
    transition: 'Salir',
    tag: 'SRTF · Salida P2',
    text: 'P2 completa su ejecución en t=4 y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 3 }],
    transition: 'Despachar',
    tag: 'SRTF · Despacho P3',
    text: 'Entre P3 (3) y P1 (4 restantes), SRTF despacha a P3 por requerir menos CPU.',
  },
  {
    events: repeatTicks(3),
    transition: 'Salir',
    tag: 'SRTF · Salida P3',
    text: 'P3 finaliza en t=7 y pasa a TERMINATED.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'SRTF · Reanudación P1',
    text: 'P1 retoma la CPU en t=7 para completar los ciclos que le restaban.',
  },
  {
    events: repeatTicks(4),
    transition: 'Salir',
    tag: 'SRTF · Finalizado',
    text: 'P1 finaliza en t=11. Al desalojar cuando llega un proceso más corto, SRTF reduce más la espera que SJF.',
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
      'Caso clásico de clase: P1=24, P2=3, P3=3 llegando en ese orden. Los procesos cortos esperan detrás del largo.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
          { type: 'create', pid: 1, burst_time: 24 },
          { type: 'create', pid: 2, burst_time: 3 },
          { type: 'create', pid: 3, burst_time: 3 },
        ],
        tag: 'Preset Cátedra · Efecto Convoy',
        text: 'Se crean P1, P2 y P3 en estado NEW en ese orden de llegada.',
      },
      {
        events: [
          { type: 'admit', pid: 1 },
          { type: 'admit', pid: 2 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Admitir',
        tag: 'FCFS · Admisión [P1, P2, P3]',
        text: 'Los tres procesos pasan a READY manteniendo su orden de llegada.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'FCFS · P1 toma la CPU',
        text: 'P1 llegó primero, toma la CPU y no la libera hasta terminar porque FCFS no desaloja.',
      },
      {
        events: repeatTicks(24),
        transition: 'Salir',
        tag: 'FCFS · Salida P1 (t=24)',
        text: 'P1 termina recién en t=24. P2 y P3 tuvieron que esperar los 24 ciclos completos.',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P2',
        text: 'P2 recibe la CPU recién en t=24.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'FCFS · Salida P2 (t=27)',
        text: 'P2 termina en t=27 con espera Te = 24.',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P3',
        text: 'P3 recibe la CPU recién en t=27.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'Preset Efecto Convoy · T̄e = 17t',
        text: 'Finalizado: T̄e = (0 + 24 + 27) / 3 = 17t. Así se produce el efecto convoy detrás de un proceso largo.',
      },
    ],
  },
  {
    id: 'optimal-fcfs',
    label: 'Sin Efecto Convoy (3, 3, 24)',
    badge: 'FCFS · T̄e = 3t',
    algorithm: 'FCFS',
    description:
      'Mismos procesos (P2=3, P3=3, P1=24) llegando en orden inverso: la espera media cae de 17 a 3.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
          { type: 'create', pid: 2, burst_time: 3 },
          { type: 'create', pid: 3, burst_time: 3 },
          { type: 'create', pid: 1, burst_time: 24 },
        ],
        tag: 'Preset Cátedra · Orden P2, P3, P1',
        text: 'Ahora los procesos cortos P2 y P3 llegan antes que el proceso largo P1.',
      },
      {
        events: [
          { type: 'admit', pid: 2 },
          { type: 'admit', pid: 3 },
          { type: 'admit', pid: 1 },
        ],
        transition: 'Admitir',
        tag: 'FCFS · Admisión [P2, P3, P1]',
        text: 'Pasan a READY en orden P2, P3, P1.',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P2',
        text: 'P2 está al frente de READY y toma la CPU primero.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'FCFS · Salida P2 (t=3)',
        text: 'P2 ejecuta de 0 a 3 (espera Te = 0) y libera la CPU enseguida.',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P3',
        text: 'Con la CPU libre, se despacha a P3.',
      },
      {
        events: repeatTicks(3),
        transition: 'Salir',
        tag: 'FCFS · Salida P3 (t=6)',
        text: 'P3 ejecuta de 3 a 6 (espera Te = 3) y termina rápidamente.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'FCFS · Despacho P1',
        text: 'Finalmente P1 toma la CPU en t=6.',
      },
      {
        events: repeatTicks(24),
        transition: 'Salir',
        tag: 'Preset Sin Convoy · T̄e = 3t',
        text: 'P1 ejecuta de 6 a 30 (Te = 6). Promedio T̄e = (0 + 3 + 6) / 3 = 3t (antes 17t).',
      },
    ],
  },
  {
    id: 'sjf-catedra',
    label: 'SJF No Apropiativo (0,2,4,5)',
    badge: 'SJF · T̄e = 4t',
    algorithm: 'SJF',
    description: 'Ejercicio clásico: llegadas 0, 2, 4, 5 con ráfagas 7, 4, 1, 4 sin desalojo.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SJF' } },
          { type: 'create', pid: 1, burst_time: 7 },
          { type: 'admit', pid: 1 },
          { type: 'dispatch', pid: 1 },
        ],
        tag: 'SJF Cátedra · t=0 (P1)',
        text: 'En t=0 llega P1 y toma la CPU.',
      },
      {
        events: repeatTicks(2),
        tag: 'SJF Cátedra · Ejecuta P1 (t=0→2)',
        text: 'P1 ejecuta 2 ciclos de su ráfaga de 7t (le restan 5t).',
      },
      {
        events: [
          { type: 'create', pid: 2, burst_time: 4 },
          { type: 'admit', pid: 2 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=2 (llega P2)',
        text: 'En t=2 llega P2 (ráfaga 4), pero como SJF es no apropiativo no desaloja a P1.',
      },
      {
        events: repeatTicks(2),
        tag: 'SJF Cátedra · Ejecuta P1 (t=2→4)',
        text: 'P1 avanza hasta t=4 mientras P2 espera en READY (a P1 le restan 3t).',
      },
      {
        events: [
          { type: 'create', pid: 3, burst_time: 1 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=4 (llega P3)',
        text: 'En t=4 llega P3 (ráfaga 1) y queda primero en READY por ser más corto que P2.',
      },
      {
        events: repeatTicks(1),
        tag: 'SJF Cátedra · Ejecuta P1 (t=4→5)',
        text: 'P1 ejecuta 1 ciclo más hasta t=5 (le restan 2t).',
      },
      {
        events: [
          { type: 'create', pid: 4, burst_time: 4 },
          { type: 'admit', pid: 4 },
        ],
        transition: 'Admitir',
        tag: 'SJF Cátedra · t=5 (llega P4)',
        text: 'En t=5 llega P4 (ráfaga 4) y se ubica en READY detrás de P3 y P2.',
      },
      {
        events: repeatTicks(2),
        transition: 'Salir',
        tag: 'SJF Cátedra · Salida P1 (t=7)',
        text: 'P1 completa su ráfaga en t=7 (Te = 0).',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }],
        transition: 'Despachar',
        tag: 'SJF Cátedra · Despacho P3',
        text: 'P3 es elegido por tener la ráfaga más corta en READY (1t).',
      },
      {
        events: repeatTicks(1),
        transition: 'Salir',
        tag: 'SJF Cátedra · Salida P3 (t=7→8)',
        text: 'P3 ejecuta de 7 a 8 y finaliza (Te = 7 - 4 = 3).',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'SJF Cátedra · Despacho P2',
        text: 'Ante empate con P4 (ambos 4t), SJF elige a P2 por haber llegado antes.',
      },
      {
        events: repeatTicks(4),
        transition: 'Salir',
        tag: 'SJF Cátedra · Salida P2 (t=8→12)',
        text: 'P2 ejecuta de 8 a 12 y pasa a TERMINATED (Te = 8 - 2 = 6).',
      },
      {
        events: [{ type: 'dispatch', pid: 4 }],
        transition: 'Despachar',
        tag: 'SJF Cátedra · Despacho P4',
        text: 'Finalmente se despacha a P4 en t=12.',
      },
      {
        events: repeatTicks(4),
        transition: 'Salir',
        tag: 'Preset SJF Cátedra · T̄e = 4t',
        text: 'P4 ejecuta de 12 a 16 (Te = 12 - 5 = 7). Promedio T̄e = (0 + 6 + 3 + 7) / 4 = 4t.',
      },
    ],
  },
  {
    id: 'srtf-catedra',
    label: 'SRTF Apropiativo (0,2,4,5)',
    badge: 'SRTF · T̄e = 3t',
    algorithm: 'SRTF',
    description:
      'Mismo ejercicio (llegadas 0, 2, 4, 5; ráfagas 7, 4, 1, 4) con desalojo SRTF: T̄e baja de 4 a 3.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SRTF' } },
          { type: 'create', pid: 1, burst_time: 7 },
          { type: 'admit', pid: 1 },
          { type: 'dispatch', pid: 1 },
        ],
        tag: 'SRTF Cátedra · t=0 (P1)',
        text: 'En t=0 llega P1 y comienza a ejecutar.',
      },
      {
        events: repeatTicks(2),
        tag: 'SRTF Cátedra · Ejecuta P1 (t=0→2)',
        text: 'P1 ejecuta 2 ciclos en CPU; le restan 5 ciclos de su ráfaga original (7t).',
      },
      {
        events: [
          { type: 'create', pid: 2, burst_time: 4 },
          { type: 'admit', pid: 2 },
        ],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=2 · interrupt (menor ráfaga)',
        text: 'En t=2 llega P2 (4t < 5t restantes de P1): SRTF dispara interrupt, guarda P1 hacia READY y despacha a P2.',
      },
      {
        events: repeatTicks(2),
        tag: 'SRTF Cátedra · Ejecuta P2 (t=2→4)',
        text: 'P2 ejecuta 2 ciclos en CPU; le restan 2 ciclos de su ráfaga (4t).',
      },
      {
        events: [
          { type: 'create', pid: 3, burst_time: 1 },
          { type: 'admit', pid: 3 },
        ],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=4 · interrupt (menor ráfaga)',
        text: 'En t=4 llega P3 (1t < 2t restantes de P2): SRTF dispara interrupt, guarda P2 hacia READY y despacha a P3.',
      },
      {
        events: repeatTicks(1),
        transition: 'Salir',
        tag: 'SRTF Cátedra · t=5 (Termina P3)',
        text: 'P3 ejecuta 1 ciclo, completa su ráfaga en t=5 (Te = 0) y pasa a TERMINATED.',
      },
      {
        events: [
          { type: 'create', pid: 4, burst_time: 4 },
          { type: 'admit', pid: 4 },
        ],
        transition: 'Admitir',
        tag: 'SRTF Cátedra · t=5 (Llega P4)',
        text: 'En t=5 llega P4 (4t) e ingresa a READY detrás de P2 (2t restantes).',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Reanuda P2',
        text: 'P2 (2t restantes) es el más corto en READY y retoma la CPU.',
      },
      {
        events: repeatTicks(2),
        transition: 'Salir',
        tag: 'SRTF Cátedra · Termina P2 (t=7)',
        text: 'P2 completa sus 2 ciclos restantes en t=7 (Te total = 1).',
      },
      {
        events: [{ type: 'dispatch', pid: 4 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Despacha P4',
        text: 'P4 (4t restantes) supera en prioridad a P1 (5t restantes) y toma la CPU.',
      },
      {
        events: repeatTicks(4),
        transition: 'Salir',
        tag: 'SRTF Cátedra · Termina P4 (t=11)',
        text: 'P4 ejecuta entre t=7 y t=11 y pasa a TERMINATED (Te = 2).',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Reanuda P1',
        text: 'P1 retoma la CPU en t=11 para completar los 5 ciclos que le restaban.',
      },
      {
        events: repeatTicks(5),
        transition: 'Salir',
        tag: 'Preset SRTF Cátedra · T̄e = 3t',
        text: 'P1 termina en t=16 (Te = 9). Promedio T̄e = (9 + 1 + 0 + 2) / 4 = 3t (SJF daba 4t).',
      },
    ],
  },
];

/**
 * Rutina atómica de 8 pasos enfocada en el ciclo de vida de 5 estados y el PCB.
 */
export const SCRIPT_LIFECYCLE_SHORT: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'FCFS' } },
      { type: 'create', pid: 1, priority: 2, burst_time: 3 },
      { type: 'create', pid: 2, priority: 1, burst_time: 2 },
    ],
    tag: 'Ciclo de Vida · Creación (NEW)',
    text: 'Se crean P1 y P2 en NEW. Cada uno recibe un PCB con su PID, contador de programa y ráfaga.',
  },
  {
    events: [
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
    ],
    transition: 'Admitir',
    tag: 'Ciclo de Vida · Admisión (READY)',
    text: 'P1 y P2 pasan a READY a la espera de ser elegidos por el planificador de corto plazo.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Ciclo de Vida · Despacho (RUNNING)',
    text: 'El despachador entrega la CPU a P1. Observá en el PCB de la derecha cómo su estado cambia a RUNNING.',
  },
  {
    events: [{ type: 'tick' }],
    tag: 'Ciclo de Vida · Ejecución en CPU',
    text: 'P1 ejecuta 1 ciclo en CPU: avanzan su Program Counter (PC) y los registros en su PCB.',
  },
  {
    events: [{ type: 'io_wait', pid: 1 }],
    transition: 'E/S o evento espera',
    tag: 'Ciclo de Vida · Espera de E/S (WAITING)',
    text: 'P1 solicita una operación de E/S y pasa a WAITING, dejando libre la CPU.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Ciclo de Vida · Despacho de P2',
    text: 'Con la CPU libre, el planificador despacha a P2 desde READY hacia RUNNING.',
  },
  {
    events: [{ type: 'io_complete', pid: 1 }],
    transition: 'E/S o evento fin',
    tag: 'Ciclo de Vida · Retorno a READY',
    text: 'Cuando termina la E/S de P1, regresa siempre a READY (nunca directo a RUNNING).',
  },
  {
    events: [...repeatTicks(2)],
    transition: 'Salir',
    tag: 'Ciclo de Vida · exit (TERMINATED)',
    text: 'P2 completa su ráfaga y ejecuta exit hacia TERMINATED: el SO libera sus recursos (conserva métricas finales). P1 queda en READY.',
  },
];

/**
 * Rutina específica de 4 pasos enfocada en el Cambio de Contexto entre P1 y P2.
 */
export const SCRIPT_CONTEXT_SWITCH: DemoStep[] = [
  {
    events: [
      { type: 'set_algorithm', payload: { algorithm: 'RR', quantum: 2 } },
      { type: 'create', pid: 1, burst_time: 4 },
      { type: 'create', pid: 2, burst_time: 3 },
      { type: 'admit', pid: 1 },
      { type: 'admit', pid: 2 },
    ],
    tag: 'Cambio de Contexto · Cola READY lista',
    text: 'P1 y P2 esperan en READY bajo Round Robin (quantum = 2) con sus respectivos PCB cargados.',
  },
  {
    events: [{ type: 'dispatch', pid: 1 }],
    transition: 'Despachar',
    tag: 'Cambio de Contexto · Primer Despacho',
    text: 'El Despachador ejecuta recargar estado desde PCB₁, cambia a modo usuario y salta al PC de P1.',
  },
  {
    events: [{ type: 'tick' }, { type: 'tick' }],
    transition: 'Interrumpir',
    tag: 'Cambio de Contexto · interrupt (fin de quantum)',
    text: 'Expira el quantum (2 ciclos): el SO dispara interrupt sobre P1 y ejecuta guardar estado en PCB₁ hacia READY.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'Cambio de Contexto · Recargar PCB₂',
    text: 'El Despachador ejecuta recargar estado desde PCB₂, cambia a modo usuario y cede la CPU a P2.',
  },
];
