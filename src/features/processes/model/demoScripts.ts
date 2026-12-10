import type { DemoStep, ProcessEvent, ProcessPreset } from './types';

function repeatTicks(count: number): ProcessEvent[] {
  return Array.from({ length: count }, () => ({ type: 'tick' as const }));
}

function buildPriorityStarvationSteps(): DemoStep[] {
  const steps: DemoStep[] = [
    {
      events: [
        { type: 'set_algorithm', payload: { algorithm: 'PRIORITY', agingInterval: null } },
        { type: 'create', pid: 1, priority: 1, burst_time: 2 },
        { type: 'create', pid: 2, priority: 5, burst_time: 2 },
      ],
      tag: 'Prioridades · Llegada inicial (t=0)',
      text: 'En t=0 llegan P1 (prioridad=1, alta) y P2 (prioridad=5, baja) en NEW.',
      focusPid: 2,
    },
    {
      events: [
        { type: 'admit', pid: 1 },
        { type: 'admit', pid: 2 },
      ],
      transition: 'Admitir',
      tag: 'Prioridades · Admisión [P1, P2]',
      text: 'Ambos pasan a READY: P1 queda primero (prio=1) y P2 último (prio=5).',
      focusPid: 2,
    },
    {
      events: [{ type: 'dispatch', pid: 1 }],
      transition: 'Despachar',
      tag: 'Prioridades · Despacho P1',
      text: 'P1 toma la CPU. P2 queda esperando en READY.',
      focusPid: 2,
    },
    {
      events: repeatTicks(2),
      transition: 'Salir',
      tag: 'Prioridades · Salida P1 (t=2)',
      text: 'P1 completa su ráfaga en t=2 mientras P2 sigue esperando en READY.',
      focusPid: 2,
    },
  ];

  for (let pid = 3; pid <= 10; pid += 1) {
    const startT = (pid - 2) * 2;
    const endT = startT + 2;
    steps.push(
      {
        events: [{ type: 'create', pid, priority: 1, burst_time: 2 }],
        tag: `Prioridades · t=${startT} (Llega P${pid})`,
        text: `En t=${startT} llega P${pid} (prioridad=1) en NEW cuando P2 parecía próximo a ejecutar.`,
        focusPid: 2,
      },
      {
        events: [{ type: 'admit', pid }],
        transition: 'Admitir',
        tag: `Prioridades · P${pid} adelanta a P2`,
        text: `Al ingresar a READY con prio=1, P${pid} se ubica delante de P2 (prio=5).`,
        focusPid: 2,
      },
      {
        events: [{ type: 'dispatch', pid }],
        transition: 'Despachar',
        tag: `Prioridades · Despacho P${pid}`,
        text: `El planificador despacha a P${pid}. P2 permanece postergado en READY.`,
        focusPid: 2,
      },
      {
        events: repeatTicks(2),
        transition: 'Salir',
        tag:
          pid === 10
            ? 'Hambruna · P2 quedó en espera continua'
            : `Prioridades · Salida P${pid} (t=${endT})`,
        text:
          pid === 10
            ? `P10 termina en t=${endT}. P1 y P3..P10 completaron, pero P2 (prio=5) sufrió hambruna continua en READY sin ejecutar ni un ciclo.`
            : `P${pid} termina en t=${endT} y P2 continúa atrapado en READY (lleva ${endT} ticks esperando).`,
        focusPid: 2,
      },
    );
  }

  return steps;
}

function buildPriorityAgingSteps(): DemoStep[] {
  const steps: DemoStep[] = [
    {
      events: [
        { type: 'set_algorithm', payload: { algorithm: 'PRIORITY', agingInterval: 2 } },
        { type: 'create', pid: 1, priority: 1, burst_time: 2 },
        { type: 'create', pid: 2, priority: 5, burst_time: 2 },
      ],
      tag: 'Aging · Llegada inicial (t=0)',
      text: 'Mismo escenario con Aging activado (+1 prioridad cada 2 ticks en READY). Llegan P1 (prio=1) y P2 (prio=5).',
      focusPid: 2,
    },
    {
      events: [
        { type: 'admit', pid: 1 },
        { type: 'admit', pid: 2 },
      ],
      transition: 'Admitir',
      tag: 'Aging · Admisión [P1, P2]',
      text: 'Ambos pasan a READY. P2 comienza con la prioridad más baja (5).',
      focusPid: 2,
    },
    {
      events: [{ type: 'dispatch', pid: 1 }],
      transition: 'Despachar',
      tag: 'Aging · Despacho P1',
      text: 'P1 ejecuta primero mientras el reloj empieza a contar la espera de P2.',
      focusPid: 2,
    },
    {
      events: repeatTicks(2),
      transition: 'Salir',
      tag: 'Aging · P2 sube a prioridad 4 (t=2)',
      text: 'P1 termina en t=2. Tras esperar 2 ticks en READY, Aging sube a P2 de prioridad 5 → 4.',
      focusPid: 2,
    },
  ];

  const boostNotes: Record<number, { t: number; newPrio: number }> = {
    3: { t: 4, newPrio: 3 },
    4: { t: 6, newPrio: 2 },
    5: { t: 8, newPrio: 1 },
  };

  for (const pid of [3, 4, 5]) {
    const startT = (pid - 2) * 2;
    const boost = boostNotes[pid]!;
    steps.push(
      {
        events: [{ type: 'create', pid, priority: 1, burst_time: 2 }],
        tag: `Aging · t=${startT} (Llega P${pid})`,
        text: `En t=${startT} llega P${pid} (prioridad=1) en NEW.`,
        focusPid: 2,
      },
      {
        events: [{ type: 'admit', pid }],
        transition: 'Admitir',
        tag: `Aging · Admisión P${pid}`,
        text: `P${pid} (prio=1) entra delante de P2 (prio=${boost.newPrio + 1}).`,
        focusPid: 2,
      },
      {
        events: [{ type: 'dispatch', pid }],
        transition: 'Despachar',
        tag: `Aging · Despacho P${pid}`,
        text: `P${pid} toma la CPU. P2 sigue acumulando tiempo en READY.`,
        focusPid: 2,
      },
      {
        events: repeatTicks(2),
        transition: 'Salir',
        tag: `Aging · P2 sube a prioridad ${boost.newPrio} (t=${boost.t})`,
        text:
          boost.newPrio === 1
            ? `P${pid} termina en t=${boost.t}. P2 acumula otros 2 ticks y alcanza prioridad máxima 2 → 1.`
            : `P${pid} termina en t=${boost.t}. P2 sube su prioridad (${boost.newPrio + 1} → ${boost.newPrio}).`,
        focusPid: 2,
      },
    );
  }

  // At t=8, P6 (prio=1) arrives, but P2 (now prio=1 and older in READY) wins dispatch
  steps.push(
    {
      events: [{ type: 'create', pid: 6, priority: 1, burst_time: 2 }],
      tag: 'Aging · t=8 (Llega P6)',
      text: 'En t=8 llega P6 (prio=1), pero P2 ya alcanzó prioridad=1 por envejecimiento.',
      focusPid: 2,
    },
    {
      events: [{ type: 'admit', pid: 6 }],
      transition: 'Admitir',
      tag: 'Aging · P2 lidera la cola READY',
      text: 'P6 entra detrás de P2 en READY porque ambos tienen prio=1 y P2 esperó más tiempo.',
      focusPid: 2,
    },
    {
      events: [{ type: 'dispatch', pid: 2 }],
      transition: 'Despachar',
      tag: 'Aging · P2 toma la CPU (Resuelto)',
      text: 'El envejecimiento evitó la hambruna: P2 por fin es despachado a RUNNING.',
      focusPid: 2,
    },
    {
      events: repeatTicks(2),
      transition: 'Salir',
      tag: 'Aging · Salida P2 y fin (t=10)',
      text: 'P2 completa su ejecución en t=10 y pasa a TERMINATED (P6 queda listo en READY). El envejecimiento evitó la hambruna.',
      focusPid: 2,
    },
  );

  return steps;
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
    events: repeatTicks(2),
    tag: 'SRTF · Ejecuta P1 (t=0→2)',
    text: 'P1 ejecuta 2 ciclos en la CPU (le restan 4t).',
  },
  {
    events: [{ type: 'create', pid: 2, burst_time: 2 }],
    tag: 'SRTF · Llegada de P2 en t=2',
    text: 'En t=2 llega P2 en estado NEW con una ráfaga estimada de 2t.',
  },
  {
    events: [{ type: 'admit', pid: 2, deferPreempt: true }],
    transition: 'Admitir',
    tag: 'SRTF · Admisión P2 (READY)',
    text: 'P2 ingresa a READY (2t < 4t restantes de P1): por ser SRTF apropiativo, ahora debe desalojar a P1.',
  },
  {
    events: [{ type: 'interrupt', pid: 1 }],
    transition: 'Interrumpir',
    tag: 'SRTF · interrupt (menor ráfaga)',
    text: 'SRTF dispara interrupt sobre P1 y guarda su estado en PCB hacia READY.',
  },
  {
    events: [{ type: 'dispatch', pid: 2 }],
    transition: 'Despachar',
    tag: 'SRTF · Despacho P2',
    text: 'El despachador recarga el PCB de P2 y le entrega la CPU.',
  },
  {
    events: repeatTicks(1),
    tag: 'SRTF · Ejecuta P2 (t=2→3)',
    text: 'P2 ejecuta 1 ciclo en CPU (le resta 1t).',
  },
  {
    events: [{ type: 'create', pid: 3, burst_time: 3 }],
    tag: 'SRTF · Llegada de P3 en t=3',
    text: 'En t=3 llega P3 en estado NEW con una ráfaga estimada de 3t.',
  },
  {
    events: [{ type: 'admit', pid: 3 }],
    transition: 'Admitir',
    tag: 'SRTF · Sin Desalojo',
    text: 'P3 (3t) necesita más tiempo que el restante de P2 (1t), así que P2 sigue en CPU y P3 espera en READY.',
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
    label: 'Efecto Convoy',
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
    label: 'Sin Efecto Convoy',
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
    label: 'SJF No Apropiativo',
    badge: 'SJF · T̄e = 4t',
    algorithm: 'SJF',
    description: 'Ejercicio clásico: llegadas 0, 2, 4, 5 con ráfagas 7, 4, 1, 4 sin desalojo.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SJF' } },
          { type: 'create', pid: 1, burst_time: 7 },
        ],
        tag: 'SJF Cátedra · t=0 (Llega P1)',
        text: 'En t=0 llega P1 en estado NEW con una ráfaga estimada de 7t.',
      },
      {
        events: [{ type: 'admit', pid: 1 }],
        transition: 'Admitir',
        tag: 'SJF Cátedra · Admisión P1',
        text: 'P1 es admitido en la cola READY.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'SJF Cátedra · Despacho P1',
        text: 'El despachador entrega la CPU a P1.',
      },
      {
        events: repeatTicks(2),
        tag: 'SJF Cátedra · Ejecuta P1 (t=0→2)',
        text: 'P1 ejecuta 2 ciclos de su ráfaga de 7t (le restan 5t).',
      },
      {
        events: [{ type: 'create', pid: 2, burst_time: 4 }],
        tag: 'SJF Cátedra · t=2 (Llega P2)',
        text: 'En t=2 llega P2 en estado NEW con una ráfaga estimada de 4t.',
      },
      {
        events: [{ type: 'admit', pid: 2 }],
        transition: 'Admitir',
        tag: 'SJF Cátedra · Admisión P2',
        text: 'P2 ingresa a READY, pero como SJF es no apropiativo no desaloja a P1.',
      },
      {
        events: repeatTicks(2),
        tag: 'SJF Cátedra · Ejecuta P1 (t=2→4)',
        text: 'P1 avanza hasta t=4 mientras P2 espera en READY (a P1 le restan 3t).',
      },
      {
        events: [{ type: 'create', pid: 3, burst_time: 1 }],
        tag: 'SJF Cátedra · t=4 (Llega P3)',
        text: 'En t=4 llega P3 en estado NEW con una ráfaga estimada de 1t.',
      },
      {
        events: [{ type: 'admit', pid: 3 }],
        transition: 'Admitir',
        tag: 'SJF Cátedra · Admisión P3',
        text: 'P3 ingresa a READY y queda primero en la cola por ser más corto que P2 (1t < 4t).',
      },
      {
        events: repeatTicks(1),
        tag: 'SJF Cátedra · Ejecuta P1 (t=4→5)',
        text: 'P1 ejecuta 1 ciclo hasta t=5 (le restan 2t).',
      },
      {
        events: [{ type: 'create', pid: 4, burst_time: 4 }],
        tag: 'SJF Cátedra · t=5 (Llega P4)',
        text: 'En t=5 llega P4 en estado NEW con una ráfaga estimada de 4t.',
      },
      {
        events: [{ type: 'admit', pid: 4 }],
        transition: 'Admitir',
        tag: 'SJF Cátedra · Admisión P4',
        text: 'P4 ingresa a READY detrás de P3 (1t) y P2 (4t).',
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
    label: 'SRTF Apropiativo',
    badge: 'SRTF · T̄e = 3t',
    algorithm: 'SRTF',
    description:
      'Mismo ejercicio (llegadas 0, 2, 4, 5; ráfagas 7, 4, 1, 4) con desalojo SRTF: T̄e baja de 4 a 3.',
    steps: [
      {
        events: [
          { type: 'set_algorithm', payload: { algorithm: 'SRTF' } },
          { type: 'create', pid: 1, burst_time: 7 },
        ],
        tag: 'SRTF Cátedra · t=0 (Llega P1)',
        text: 'En t=0 llega P1 en estado NEW con una ráfaga estimada de 7t.',
      },
      {
        events: [{ type: 'admit', pid: 1 }],
        transition: 'Admitir',
        tag: 'SRTF Cátedra · Admisión P1',
        text: 'P1 es admitido en la cola READY.',
      },
      {
        events: [{ type: 'dispatch', pid: 1 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Despacho P1',
        text: 'El despachador entrega la CPU a P1.',
      },
      {
        events: repeatTicks(2),
        tag: 'SRTF Cátedra · Ejecuta P1 (t=0→2)',
        text: 'P1 ejecuta 2 ciclos en CPU (le restan 5t).',
      },
      {
        events: [{ type: 'create', pid: 2, burst_time: 4 }],
        tag: 'SRTF Cátedra · t=2 (Llega P2)',
        text: 'En t=2 llega P2 en estado NEW con una ráfaga estimada de 4t.',
      },
      {
        events: [{ type: 'admit', pid: 2, deferPreempt: true }],
        transition: 'Admitir',
        tag: 'SRTF Cátedra · Admisión P2 (READY)',
        text: 'P2 ingresa a READY (4t < 5t restantes de P1): por ser SRTF apropiativo, ahora debe desalojar a P1.',
      },
      {
        events: [{ type: 'interrupt', pid: 1 }],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=2 · interrupt (menor ráfaga)',
        text: 'SRTF dispara interrupt sobre P1 y guarda su estado en PCB hacia READY.',
      },
      {
        events: [{ type: 'dispatch', pid: 2 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Despacho P2',
        text: 'El despachador recarga el PCB de P2 y le entrega la CPU.',
      },
      {
        events: repeatTicks(2),
        tag: 'SRTF Cátedra · Ejecuta P2 (t=2→4)',
        text: 'P2 ejecuta 2 ciclos en CPU (le restan 2t).',
      },
      {
        events: [{ type: 'create', pid: 3, burst_time: 1 }],
        tag: 'SRTF Cátedra · t=4 (Llega P3)',
        text: 'En t=4 llega P3 en estado NEW con una ráfaga estimada de 1t.',
      },
      {
        events: [{ type: 'admit', pid: 3, deferPreempt: true }],
        transition: 'Admitir',
        tag: 'SRTF Cátedra · Admisión P3 (READY)',
        text: 'P3 ingresa a READY (1t < 2t restantes de P2): por ser SRTF apropiativo, corresponde desalojar a P2.',
      },
      {
        events: [{ type: 'interrupt', pid: 2 }],
        transition: 'Interrumpir',
        tag: 'SRTF Cátedra · t=4 · interrupt (menor ráfaga)',
        text: 'SRTF dispara interrupt sobre P2 y guarda su estado en PCB hacia READY.',
      },
      {
        events: [{ type: 'dispatch', pid: 3 }],
        transition: 'Despachar',
        tag: 'SRTF Cátedra · Despacho P3',
        text: 'El despachador recarga el PCB de P3 y le entrega la CPU.',
      },
      {
        events: repeatTicks(1),
        transition: 'Salir',
        tag: 'SRTF Cátedra · t=5 (Termina P3)',
        text: 'P3 ejecuta 1 ciclo, completa su ráfaga en t=5 (Te = 0) y pasa a TERMINATED.',
      },
      {
        events: [{ type: 'create', pid: 4, burst_time: 4 }],
        tag: 'SRTF Cátedra · t=5 (Llega P4)',
        text: 'En t=5 llega P4 en estado NEW con una ráfaga estimada de 4t.',
      },
      {
        events: [{ type: 'admit', pid: 4 }],
        transition: 'Admitir',
        tag: 'SRTF Cátedra · Admisión P4',
        text: 'P4 ingresa a READY detrás de P2 (2t restantes).',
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
  {
    id: 'priority-starvation',
    label: 'Prioridades · Hambruna',
    badge: 'P2 en espera (hasta P10)',
    algorithm: 'PRIORITY',
    description:
      'P1 y P2 (prio=5) llegan al inicio, pero siguen entrando P3..P10 con prio=1: P2 sufre hambruna continua en READY.',
    steps: buildPriorityStarvationSteps(),
  },
  {
    id: 'priority-aging',
    label: 'Prioridades · Solución Aging',
    badge: 'Aging +1 cada 2t',
    algorithm: 'PRIORITY',
    description:
      'Mismo flujo con Aging activado: P2 sube de prio 5 → 1 conforme pasa el tiempo hasta tomar la CPU antes que P6 y finalizar.',
    steps: buildPriorityAgingSteps(),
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
