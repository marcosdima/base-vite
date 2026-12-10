import type { TerminalCommandDefinition } from '@/components/ui/Terminal';
import type { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import type { SchedulingAlgorithm } from '@/features/processes/model/types';
import { parseIntInRange, parseStrictInt, VALID_ALGORITHMS } from '../utils/shellParser';
import type { ActionFeedback } from './fsCommands';

export interface ProcessCommandContext {
  procSim: ProcessLifecycleSimulation;
  bumpProc: () => void;
  setLastAction: (feedback: ActionFeedback) => void;
}

function parsePidArg(arg: string | undefined): number | null {
  if (!arg) return null;
  const parsed = parseStrictInt(arg);
  return parsed !== null && parsed >= 1 ? parsed : null;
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
        if (args.length > 2) {
          print('usage: spawn [burst] [prio]', 'error');
          return;
        }
        const burst = args[0] !== undefined ? parseIntInRange(args[0], 1, 30) : 4;
        if (burst === null) {
          print('spawn: burst must be an integer between 1 and 30', 'error');
          return;
        }
        const prio = args[1] !== undefined ? parseIntInRange(args[1], 1, 5) : 2;
        if (prio === null) {
          print('spawn: priority must be an integer between 1 (high) and 5 (low)', 'error');
          return;
        }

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
        if (args.length !== 1) {
          print('usage: admit <pid>', 'error');
          return;
        }
        const pid = parsePidArg(args[0]);
        if (pid === null) {
          print('usage: admit <pid>', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'admit', pid });
        if (!res.applied) {
          print(`admit: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        const preempted = procSim.running === pid;
        print(
          preempted
            ? `[${pid}] admitted (NEW -> READY -> RUNNING via SRTF preemption)`
            : `[${pid}] admitted (NEW -> READY)`,
          'success',
        );
        setLastAction({
          command: `admit ${pid}`,
          title: preempted ? `P${pid}: NEW → READY → RUNNING` : `P${pid}: NEW → READY`,
          detail: preempted
            ? `El proceso admitido tiene menor tiempo restante y desalojó la CPU por SRTF.`
            : 'El planificador de largo plazo admitió el proceso a la cola de listos.',
        });
      },
    },
    dispatch: {
      description: 'Dispatch READY process to CPU',
      usage: 'dispatch [pid]',
      handler: (args, { print }) => {
        if (args.length > 1) {
          print('usage: dispatch [pid]', 'error');
          return;
        }
        let explicitPid: number | undefined;
        if (args[0] !== undefined) {
          const parsed = parsePidArg(args[0]);
          if (parsed === null) {
            print('usage: dispatch [pid]', 'error');
            return;
          }
          explicitPid = parsed;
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
          command: explicitPid !== undefined ? `dispatch ${explicitPid}` : 'dispatch',
          title: `P${runningPid}: READY → RUNNING`,
          detail: `El despachador entregó la CPU a P${runningPid} según la política ${procSim.algorithm}.`,
        });
      },
    },
    tick: {
      description: 'Advance n CPU clock ticks',
      usage: 'tick [n]',
      handler: (args, { print }) => {
        if (args.length > 1) {
          print('usage: tick [n]', 'error');
          return;
        }
        const count = args[0] !== undefined ? parseIntInRange(args[0], 1, 30) : 1;
        if (count === null) {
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
        if (args.length > 1) {
          print('usage: iowait [pid]', 'error');
          return;
        }
        let targetPid: number | null;
        if (args[0] !== undefined) {
          targetPid = parsePidArg(args[0]);
          if (targetPid === null) {
            print('usage: iowait [pid]', 'error');
            return;
          }
        } else {
          targetPid = procSim.running;
        }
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
        if (args.length !== 1) {
          print('usage: iodone <pid>', 'error');
          return;
        }
        const pid = parsePidArg(args[0]);
        if (pid === null) {
          print('usage: iodone <pid>', 'error');
          return;
        }
        const res = procSim.applyEvent({ type: 'io_complete', pid });
        if (!res.applied) {
          print(`iodone: ${res.reason}`, 'error');
          return;
        }
        bumpProc();
        const preempted = procSim.running === pid;
        print(
          preempted
            ? `[${pid}] I/O complete (WAITING -> READY -> RUNNING via SRTF preemption)`
            : `[${pid}] I/O complete (WAITING -> READY)`,
          'success',
        );
        setLastAction({
          command: `iodone ${pid}`,
          title: preempted ? `P${pid}: WAITING → READY → RUNNING` : `P${pid}: WAITING → READY`,
          detail: preempted
            ? 'Finalizó la E/S y el proceso reingresó desalojando la CPU por SRTF.'
            : 'Finalizó la E/S; nunca pasa directo a RUNNING, vuelve a la cola READY.',
        });
      },
    },
    interrupt: {
      description: 'Preempt RUNNING process back to READY',
      usage: 'interrupt',
      handler: (args, { print }) => {
        if (args.length > 0) {
          print('usage: interrupt', 'error');
          return;
        }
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
        if (args.length !== 1) {
          print('usage: kill <pid>', 'error');
          return;
        }
        const pid = parsePidArg(args[0]);
        if (pid === null) {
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
        if (args.length > 2) {
          print('usage: sched [FCFS|RR|SJF|SRTF|PRIORITY] [quantum]', 'error');
          return;
        }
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
        let quantum: number | undefined;
        if (args[1] !== undefined) {
          const parsedQuantum = parseIntInRange(args[1], 1, 30);
          if (parsedQuantum === null) {
            print('sched: quantum must be an integer between 1 and 30', 'error');
            return;
          }
          quantum = parsedQuantum;
        }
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
          command: `sched ${args.join(' ')}`,
          title: `Planificador cambiado a ${procSim.algorithm}`,
          detail: `Cola READY reordenada según ${procSim.algorithm}${procSim.algorithm === 'RR' ? ` (quantum=${procSim.quantum})` : ''}.`,
        });
      },
    },
  };
}
