import type { TerminalCommandDefinition } from '@/components/ui/Terminal';
import type { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import type { SchedulingAlgorithm } from '@/features/processes/model/types';
import { VALID_ALGORITHMS } from '../utils/shellParser';
import type { ActionFeedback } from './fsCommands';

export interface ProcessCommandContext {
  procSim: ProcessLifecycleSimulation;
  bumpProc: () => void;
  setLastAction: (feedback: ActionFeedback) => void;
}

export function createProcessCommands(
  ctx: ProcessCommandContext,
): Record<string, TerminalCommandDefinition> {
  const { procSim, bumpProc, setLastAction } = ctx;

  return {
    ps: {
      description: 'List processes and scheduler state',
      usage: 'ps',
      handler: (_args, { print }) => {
        const snapshot = procSim.getStateSnapshot();
        print('  PID  STATE        PRIO  BURST   REM     Q', 'info');
        Object.values(snapshot.pcbs).forEach((pcb) => {
          print(
            `${String(pcb.pid).padStart(5)}  ${pcb.state.padEnd(11)} ${String(pcb.priority).padStart(5)}  ${String(pcb.burst_time).padStart(5)}  ${String(pcb.remaining_time).padStart(4)}  ${String(pcb.quantum_used).padStart(4)}`,
            pcb.state === 'RUNNING' ? 'success' : pcb.state === 'READY' ? 'output' : 'muted',
          );
        });
        print(
          `-- sched: ${snapshot.algorithm} | quantum: ${snapshot.quantum} | clock: ${snapshot.current_time}`,
          'muted',
        );
        setLastAction({
          command: 'ps',
          title: 'Tabla de procesos (PCB)',
          detail: `Planificador ${snapshot.algorithm} en t=${snapshot.current_time}. ${snapshot.running ? `P${snapshot.running} está en CPU (RUNNING)` : 'CPU libre'}.`,
        });
      },
    },
    spawn: {
      description: 'Create a new process in NEW state',
      usage: 'spawn [burst] [prio]',
      handler: (args, { print }) => {
        const burst = args[0] ? Number.parseInt(args[0], 10) : 4;
        const prio = args[1] ? Number.parseInt(args[1], 10) : 2;
        const existingPids = Object.keys(procSim.pcbs).map((id) => Number.parseInt(id, 10));
        const pid = (existingPids.length > 0 ? Math.max(...existingPids) : 0) + 1;
        const res = procSim.applyEvent({
          type: 'create',
          pid,
          burst_time: burst,
          priority: prio,
        });
        if (!res.applied) {
          print(`spawn: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${pid}] created (NEW, burst=${burst}, prio=${prio})`, 'success');
        setLastAction({
          command: `spawn ${burst} ${prio}`,
          title: `Proceso P${pid} creado en NEW`,
          detail: `Se inicializó su PCB. Usá "admit ${pid}" para pasarlo a la cola READY.`,
        });
      },
    },
    admit: {
      description: 'Admit NEW process to READY queue',
      usage: 'admit <pid>',
      handler: (args, { print }) => {
        const pid = Number.parseInt(args[0] ?? '', 10);
        if (Number.isNaN(pid)) {
          print('usage: admit <pid>', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'admit', pid });
        if (!res.applied) {
          print(`admit: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${pid}] admitted (NEW -> READY)`, 'success');
        setLastAction({
          command: `admit ${pid}`,
          title: `P${pid}: NEW → READY`,
          detail: 'El planificador de largo plazo admitió el proceso a la cola de listos.',
        });
      },
    },
    dispatch: {
      description: 'Dispatch READY process to CPU',
      usage: 'dispatch [pid]',
      handler: (args, { print }) => {
        const explicitPid = args[0] ? Number.parseInt(args[0], 10) : undefined;
        if (args[0] && Number.isNaN(explicitPid)) {
          print('usage: dispatch [pid]', 'error');
          return;
        }
        const targetPid = explicitPid ?? procSim.getNextScheduledPid() ?? undefined;
        const res = procSim.applyEvent({ type: 'dispatch', pid: targetPid });
        if (!res.applied) {
          print(`dispatch: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        const runningPid = procSim.running;
        print(`[${runningPid}] dispatched (READY -> RUNNING)`, 'success');
        setLastAction({
          command: explicitPid ? `dispatch ${explicitPid}` : 'dispatch',
          title: `P${runningPid}: READY → RUNNING`,
          detail: `El despachador entregó la CPU a P${runningPid} según la política ${procSim.algorithm}.`,
        });
      },
    },
    tick: {
      description: 'Advance n CPU clock ticks',
      usage: 'tick [n]',
      handler: (args, { print }) => {
        const count = args[0] ? Number.parseInt(args[0], 10) : 1;
        if (Number.isNaN(count) || count < 1 || count > 30) {
          print('tick: n must be an integer between 1 and 30', 'error');
          return;
        }

        let executed = 0;
        const eventsLog: string[] = [];

        for (let i = 0; i < count; i += 1) {
          const runningBefore = procSim.running;
          const res = procSim.applyEvent({ type: 'tick' });
          if (!res.applied) {
            if (executed === 0) {
              print('tick: CPU idle (no RUNNING process; run "dispatch")', 'warning');
              return;
            }
            eventsLog.push('CPU became idle');
            break;
          }
          executed += 1;
          if (runningBefore !== null) {
            const afterState = procSim.pcbs[runningBefore]?.state;
            if (afterState === 'TERMINATED') {
              eventsLog.push(`P${runningBefore} exited (TERMINATED)`);
            } else if (afterState === 'READY') {
              eventsLog.push(`P${runningBefore} quantum expired (READY)`);
            }
          }
        }

        bumpProc();
        const suffix = eventsLog.length > 0 ? ` (${eventsLog.join('; ')})` : '';
        print(
          `clock=${procSim.current_time} (+${executed} tick${executed === 1 ? '' : 's'})${suffix}`,
          'info',
        );
        setLastAction({
          command: count === 1 ? 'tick' : `tick ${count}`,
          title: `Avanzaron ${executed} ciclo(s) (reloj t=${procSim.current_time})`,
          detail:
            eventsLog.length > 0
              ? eventsLog.join('. ')
              : `P${procSim.running} consumió CPU y continúa en RUNNING.`,
        });
      },
    },
    iowait: {
      description: 'Block RUNNING process on I/O',
      usage: 'iowait [pid]',
      handler: (args, { print }) => {
        if (args[0] !== undefined) {
          const parsedPid = Number.parseInt(args[0], 10);
          if (Number.isNaN(parsedPid)) {
            print('usage: iowait [pid]', 'error');
            return;
          }
        }
        const targetPid = args[0] ? Number.parseInt(args[0], 10) : procSim.running;
        if (targetPid === null) {
          print('iowait: CPU is idle (no process in RUNNING)', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'io_wait', pid: targetPid });
        if (!res.applied) {
          print(`iowait: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${targetPid}] blocked (RUNNING -> WAITING)`, 'warning');
        setLastAction({
          command: args[0] ? `iowait ${args[0]}` : 'iowait',
          title: `P${targetPid}: RUNNING → WAITING`,
          detail: 'El proceso solicitó E/S, liberó la CPU y espera en la cola de bloqueados.',
        });
      },
    },
    iodone: {
      description: 'Finish I/O and return process to READY',
      usage: 'iodone <pid>',
      handler: (args, { print }) => {
        const pid = Number.parseInt(args[0] ?? '', 10);
        if (Number.isNaN(pid)) {
          print('usage: iodone <pid>', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'io_complete', pid });
        if (!res.applied) {
          print(`iodone: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${pid}] I/O complete (WAITING -> READY)`, 'success');
        setLastAction({
          command: `iodone ${pid}`,
          title: `P${pid}: WAITING → READY`,
          detail: 'Finalizó la E/S; nunca pasa directo a RUNNING, vuelve a la cola READY.',
        });
      },
    },
    interrupt: {
      description: 'Preempt RUNNING process back to READY',
      usage: 'interrupt',
      handler: (_args, { print }) => {
        const runningPid = procSim.running;
        if (runningPid === null) {
          print('interrupt: CPU is idle (no process in RUNNING)', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'interrupt', pid: runningPid });
        if (!res.applied) {
          print(`interrupt: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${runningPid}] interrupted (RUNNING -> READY)`, 'warning');
        setLastAction({
          command: 'interrupt',
          title: `P${runningPid}: RUNNING → READY`,
          detail: 'Se desalojó el proceso de la CPU hacia READY guardando su contexto.',
        });
      },
    },
    kill: {
      description: 'Terminate a process',
      usage: 'kill <pid>',
      handler: (args, { print }) => {
        const pid = Number.parseInt(args[0] ?? '', 10);
        if (Number.isNaN(pid)) {
          print('usage: kill <pid>', 'error');
          return;
        }
        const pcb = procSim.pcbs[pid];
        if (!pcb) {
          print(`kill: (${pid}) - No such process`, 'error');
          return;
        }
        if (pcb.state === 'TERMINATED') {
          print(`kill: (${pid}) - already TERMINATED`, 'warning');
          return;
        }
        const res = procSim.applyEvent({ type: 'kill', pid });
        if (!res.applied) {
          print(`kill: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`[${pid}] killed (TERMINATED)`, 'success');
        setLastAction({
          command: `kill ${pid}`,
          title: `Proceso P${pid} terminado`,
          detail:
            procSim.running === null && procSim.ready_queue.length > 0
              ? 'La CPU quedó libre. Podés ejecutar "dispatch" para asignar el siguiente proceso.'
              : 'El PCB pasó a TERMINATED y fue retirado de las colas activas.',
        });
      },
    },
    sched: {
      description: 'Get or set CPU scheduling algorithm',
      usage: 'sched [FCFS|RR|SJF|SRTF|PRIORITY] [quantum]',
      handler: (args, { print }) => {
        if (!args[0]) {
          print(`scheduler: ${procSim.algorithm} (quantum=${procSim.quantum})`);
          return;
        }
        const algo = args[0].toUpperCase() as SchedulingAlgorithm;
        if (!VALID_ALGORITHMS.includes(algo)) {
          print(
            `sched: unknown algorithm '${args[0]}' (use ${VALID_ALGORITHMS.join('|')})`,
            'error',
          );
          return;
        }
        const quantum = args[1] ? Number.parseInt(args[1], 10) : undefined;
        const res = procSim.applyEvent({
          type: 'set_algorithm',
          payload: { algorithm: algo, quantum },
        });
        if (!res.applied) {
          print(`sched: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        print(`scheduler: ${procSim.algorithm} (quantum=${procSim.quantum})`, 'info');
        setLastAction({
          command: args.join(' '),
          title: `Planificador cambiado a ${procSim.algorithm}`,
          detail: `Cola READY reordenada según ${procSim.algorithm}${procSim.algorithm === 'RR' ? ` (quantum=${procSim.quantum})` : ''}.`,
        });
      },
    },
  };
}
