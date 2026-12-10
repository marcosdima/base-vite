import { useCallback, useEffect, useReducer, useRef } from 'react';
import { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import type {
  ProcessEvent,
  ProcessStateSnapshot,
  SchedulingAlgorithm,
} from '@/features/processes/model/types';

export interface AlertInfo {
  title: string;
  message: string;
}

interface ManualState {
  sim: ProcessLifecycleSimulation;
  snapshot: ProcessStateSnapshot;
  nextPid: number;
  narration: { tag: string; text: string };
  activeTransition: string | null;
  contextSwitchPulse: boolean;
  alertInfo: AlertInfo | null;
}

type ManualAction =
  | { type: 'SET_ALGORITHM'; algorithm: SchedulingAlgorithm }
  | { type: 'RESET'; algorithm: SchedulingAlgorithm }
  | {
      type: 'APPLY_EVENT';
      event: ProcessEvent;
      narration: { tag: string; text: string };
      transitionLabel?: string | null;
      incrementPid?: boolean;
      pulseContextSwitch?: boolean;
    }
  | { type: 'MANUAL_TICK' }
  | { type: 'SHOW_ALERT'; alert: AlertInfo }
  | { type: 'CLEAR_ALERT' }
  | { type: 'SET_PULSE'; active: boolean }
  | { type: 'CLEAR_TRANSITION' };

function createInitialManualState(initialAlgorithm: SchedulingAlgorithm, seed = 42): ManualState {
  const sim = new ProcessLifecycleSimulation({ seed });
  sim.applyEvent({ type: 'set_algorithm', payload: { algorithm: initialAlgorithm } });
  return {
    sim,
    snapshot: sim.getStateSnapshot(),
    nextPid: 1,
    narration: {
      tag: 'Modo Manual',
      text: 'Crea procesos o ejecuta transiciones manuales para experimentar.',
    },
    activeTransition: null,
    contextSwitchPulse: false,
    alertInfo: null,
  };
}

function manualReducer(state: ManualState, action: ManualAction): ManualState {
  switch (action.type) {
    case 'SET_ALGORITHM': {
      const res = state.sim.applyEvent({
        type: 'set_algorithm',
        payload: { algorithm: action.algorithm },
      });
      if (!res.applied) {
        return { ...state, activeTransition: null };
      }
      return {
        ...state,
        snapshot: state.sim.getStateSnapshot(),
        activeTransition: null,
        narration: {
          tag: `Planificador · ${action.algorithm}`,
          text: `Algoritmo cambiado a ${action.algorithm}. Cola de listos reorganizada según la nueva política.`,
        },
      };
    }

    case 'RESET': {
      const next = createInitialManualState(action.algorithm, Date.now());
      return {
        ...next,
        narration: {
          tag: 'Reinicio Manual',
          text: 'Simulación manual vaciada. Crea nuevos procesos para comenzar.',
        },
      };
    }

    case 'APPLY_EVENT': {
      const res = state.sim.applyEvent(action.event);
      if (!res.applied) {
        return {
          ...state,
          nextPid: action.incrementPid ? state.nextPid + 1 : state.nextPid,
          alertInfo: {
            title: 'Acción Rechazada por el SO',
            message: res.reason || 'La transición no es válida en el estado actual del proceso.',
          },
        };
      }
      return {
        ...state,
        snapshot: state.sim.getStateSnapshot(),
        nextPid: action.incrementPid ? state.nextPid + 1 : state.nextPid,
        narration: action.narration,
        activeTransition: action.transitionLabel ?? null,
        contextSwitchPulse: action.pulseContextSwitch ? true : state.contextSwitchPulse,
      };
    }

    case 'MANUAL_TICK': {
      const prevRunning = state.snapshot.running;
      const res = state.sim.applyEvent({ type: 'tick' });
      if (!res.applied) {
        return {
          ...state,
          alertInfo: {
            title: 'Acción Rechazada por el SO',
            message: res.reason || 'La CPU está inactiva.',
          },
        };
      }
      const nextSnap = state.sim.getStateSnapshot();
      if (prevRunning !== null && nextSnap.pcbs[prevRunning]?.state === 'TERMINATED') {
        return {
          ...state,
          snapshot: nextSnap,
          activeTransition: 'Salir',
          narration: {
            tag: 'Tick CPU · exit (TERMINATED)',
            text: `P${prevRunning} completó su ráfaga en t=${nextSnap.current_time} (exit): no guarda contexto para reanudar; el SO libera sus recursos y conserva métricas finales.`,
          },
        };
      }
      if (prevRunning !== null && nextSnap.pcbs[prevRunning]?.state === 'READY') {
        return {
          ...state,
          snapshot: nextSnap,
          activeTransition: 'Interrumpir',
          contextSwitchPulse: true,
          narration: {
            tag: 'Tick CPU · interrupt (fin de quantum)',
            text: `P${prevRunning} agotó su quantum (${nextSnap.quantum} ticks): interrupt guarda su estado en PCB y regresa a READY.`,
          },
        };
      }
      return {
        ...state,
        snapshot: nextSnap,
        activeTransition: null,
        contextSwitchPulse: false,
        narration: {
          tag: 'Tick CPU',
          text: `Avanzó 1 ciclo de reloj (CPU Clock: ${nextSnap.current_time}).`,
        },
      };
    }

    case 'SHOW_ALERT':
      return { ...state, alertInfo: action.alert };

    case 'CLEAR_ALERT':
      return { ...state, alertInfo: null };

    case 'SET_PULSE':
      return { ...state, contextSwitchPulse: action.active };

    case 'CLEAR_TRANSITION':
      return { ...state, activeTransition: null };

    default:
      return state;
  }
}

export function useProcessManualController(initialAlgorithm: SchedulingAlgorithm) {
  const [state, dispatch] = useReducer(manualReducer, initialAlgorithm, (algo) =>
    createInitialManualState(algo),
  );
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const schedulePulseClear = useCallback(() => {
    if (pulseTimerRef.current) {
      clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = setTimeout(() => {
      dispatch({ type: 'SET_PULSE', active: false });
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) {
        clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const handleCreateProcess = useCallback(
    (algorithm: SchedulingAlgorithm) => {
      const pid = state.nextPid;
      const burst_time = Math.floor(Math.random() * 5) + 2;
      const priority = Math.floor(Math.random() * 5) + 1;

      let detailText = `ráfaga=${burst_time}`;
      if (algorithm === 'PRIORITY') {
        detailText = `prioridad=${priority}, ráfaga=${burst_time}`;
      } else if (algorithm === 'SJF' || algorithm === 'SRTF') {
        detailText = `ráfaga estimada=${burst_time}`;
      } else if (algorithm === 'RR') {
        detailText = `ráfaga=${burst_time}, quantum=${state.snapshot.quantum}`;
      }

      dispatch({
        type: 'APPLY_EVENT',
        event: { type: 'create', pid, priority, burst_time },
        narration: {
          tag: 'Creación Manual',
          text: `Proceso P${pid} creado en estado NEW (${detailText}).`,
        },
        incrementPid: true,
      });
    },
    [state.nextPid, state.snapshot.quantum],
  );

  const handleUpdatePcbField = useCallback(
    (pid: number, field: 'priority' | 'burst_time', delta: number) => {
      const pcb = state.snapshot.pcbs[pid];
      if (!pcb || pcb.state === 'TERMINATED') return;

      if (field === 'priority') {
        const nextPrio = Math.min(5, Math.max(1, pcb.priority + delta));
        if (nextPrio === pcb.priority) return;
        dispatch({
          type: 'APPLY_EVENT',
          event: { type: 'update_pcb', pid, priority: nextPrio },
          narration: {
            tag: 'Actualización de PCB',
            text: `Prioridad de P${pid} actualizada a ${nextPrio}.`,
          },
        });
      } else {
        const nextBurst = Math.min(30, Math.max(1, pcb.burst_time + delta));
        if (nextBurst === pcb.burst_time) return;
        dispatch({
          type: 'APPLY_EVENT',
          event: { type: 'update_pcb', pid, burst_time: nextBurst },
          narration: {
            tag: 'Actualización de PCB',
            text: `Ráfaga de CPU de P${pid} ajustada a ${nextBurst}.`,
          },
        });
      }
    },
    [state.snapshot.pcbs],
  );

  const handleManualTick = useCallback(() => {
    const prevRunning = state.snapshot.running;
    const willPulse =
      prevRunning !== null &&
      state.snapshot.algorithm === 'RR' &&
      state.snapshot.pcbs[prevRunning]?.quantum_used + 1 >= state.snapshot.quantum &&
      state.snapshot.pcbs[prevRunning]?.remaining_time > 1;
    dispatch({ type: 'MANUAL_TICK' });
    if (willPulse) {
      schedulePulseClear();
    }
  }, [schedulePulseClear, state.snapshot]);

  const handleManualReset = useCallback((algorithm: SchedulingAlgorithm) => {
    dispatch({ type: 'RESET', algorithm });
  }, []);

  const handleManualTransition = useCallback(
    (
      action: 'admit' | 'dispatch' | 'interrupt' | 'io_wait' | 'io_complete' | 'exit',
      algorithm: SchedulingAlgorithm,
      selectedPid: number | null,
    ) => {
      const snap = state.snapshot;
      switch (action) {
        case 'admit': {
          const newProcs = Object.values(snap.pcbs).filter((p) => p.state === 'NEW');
          if (newProcs.length === 0) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'Sin procesos NEW',
                message: 'No hay procesos en la cola de admisión (NEW) para admitir.',
              },
            });
            return;
          }
          const target =
            selectedPid && snap.pcbs[selectedPid]?.state === 'NEW' ? selectedPid : newProcs[0]!.pid;
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'admit', pid: target },
            narration: {
              tag: 'Admisión Manual',
              text: `Proceso P${target} admitido en la cola READY.`,
            },
            transitionLabel: 'Admitir',
          });
          break;
        }
        case 'dispatch': {
          if (snap.ready_queue.length === 0) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'Cola READY Vacía',
                message: 'No hay procesos listos para despachar a la CPU.',
              },
            });
            return;
          }
          const next = state.sim.getNextScheduledPid() || snap.ready_queue[0]!;
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'dispatch', pid: next },
            narration: {
              tag: 'Despacho Manual',
              text: `Planificador (${algorithm}) despacha a P${next} al estado RUNNING.`,
            },
            transitionLabel: 'Despachar',
            pulseContextSwitch: true,
          });
          schedulePulseClear();
          break;
        }
        case 'interrupt': {
          if (snap.running === null) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'CPU Inactiva',
                message: 'No hay ningún proceso ejecutándose en la CPU para interrumpir.',
              },
            });
            return;
          }
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'interrupt', pid: snap.running },
            narration: {
              tag: 'Interrupción · interrupt',
              text: `P${snap.running} desalojado por interrupt: guarda su estado en PCB y regresa a READY.`,
            },
            transitionLabel: 'Interrumpir',
            pulseContextSwitch: true,
          });
          schedulePulseClear();
          break;
        }
        case 'io_wait': {
          if (snap.running === null) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'CPU Inactiva',
                message: 'No hay ningún proceso en RUNNING para solicitar Entrada/Salida.',
              },
            });
            return;
          }
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'io_wait', pid: snap.running },
            narration: {
              tag: 'Bloqueo · I/O or event wait',
              text: `P${snap.running} solicita E/S o evento: guarda su estado en PCB y pasa a WAITING.`,
            },
            transitionLabel: 'E/S o evento espera',
          });
          break;
        }
        case 'io_complete': {
          if (snap.waiting_queue.length === 0) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'Sin procesos en WAITING',
                message: 'No hay procesos bloqueados esperando finalizar E/S.',
              },
            });
            return;
          }
          const target =
            selectedPid && snap.waiting_queue.includes(selectedPid)
              ? selectedPid
              : snap.waiting_queue[0]!;
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'io_complete', pid: target },
            narration: {
              tag: 'Fin de E/S',
              text: `Operación de E/S completada para P${target}. Reubicado en READY.`,
            },
            transitionLabel: 'E/S o evento fin',
          });
          break;
        }
        case 'exit': {
          if (snap.running === null) {
            dispatch({
              type: 'SHOW_ALERT',
              alert: {
                title: 'CPU Inactiva',
                message: 'No hay proceso en RUNNING para finalizar.',
              },
            });
            return;
          }
          dispatch({
            type: 'APPLY_EVENT',
            event: { type: 'exit', pid: snap.running },
            narration: {
              tag: 'Terminación · exit',
              text: `P${snap.running} ejecuta exit hacia TERMINATED: no preserva contexto para reanudar; el SO libera sus recursos y conserva métricas finales.`,
            },
            transitionLabel: 'Salir',
          });
          break;
        }
      }
    },
    [schedulePulseClear, state.sim, state.snapshot],
  );

  return {
    manualSnapshot: state.snapshot,
    manualNarration: state.narration,
    manualActiveTransition: state.activeTransition,
    manualContextSwitchPulse: state.contextSwitchPulse,
    alertInfo: state.alertInfo,
    clearAlert: useCallback(() => dispatch({ type: 'CLEAR_ALERT' }), []),
    clearTransition: useCallback(() => dispatch({ type: 'CLEAR_TRANSITION' }), []),
    setManualAlgorithm: useCallback(
      (algorithm: SchedulingAlgorithm) => dispatch({ type: 'SET_ALGORITHM', algorithm }),
      [],
    ),
    handleCreateProcess,
    handleUpdatePcbField,
    handleManualTick,
    handleManualReset,
    handleManualTransition,
  };
}
