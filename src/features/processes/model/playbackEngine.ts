import type { ArrowSpec } from '@/features/processes/motion/bezier';
import { ProcessLifecycleSimulation } from './simulation';
import type { DemoStep, ProcessPreset } from './types';
import {
  COURSE_PRESETS,
  SCRIPT_FCFS,
  SCRIPT_PRIORITY,
  SCRIPT_RR,
  SCRIPT_SJF,
  SCRIPT_SRTF,
} from './demoScripts';
import type { SchedulingAlgorithm } from './types';

export interface CpuWorkState {
  targetStepIdx: number;
  completedTicks: number;
  totalTicks: number;
}

export const PROCESS_ARROW_SPECS: readonly ArrowSpec[] = [
  { from: ['NEW', 'bottom'], to: ['READY', 'left'], dist: 70, labelOffset: 0, label: 'Admitir' },
  {
    from: ['READY', 'right'],
    to: ['RUNNING', 'left'],
    dist: 60,
    bow: 26,
    labelOffset: 16,
    label: 'Despachar',
  },
  {
    from: ['RUNNING', 'top'],
    to: ['READY', 'top'],
    dist: 95,
    labelOffset: 16,
    label: 'Interrumpir',
  },
  {
    from: ['RUNNING', 'right'],
    to: ['TERMINATED', 'bottom'],
    dist: 60,
    labelOffset: 0,
    label: 'Salir',
  },
  {
    from: ['RUNNING', 'bottom'],
    to: ['WAITING', 'right'],
    dist: 45,
    labelOffset: 0,
    label: 'E/S o evento espera',
  },
  {
    from: ['WAITING', 'left'],
    to: ['READY', 'bottom'],
    dist: 60,
    labelOffset: 0,
    label: 'E/S o evento fin',
  },
];

export const ARROW_CANONICAL_EN: Record<string, string> = {
  Admitir: 'admitted',
  Despachar: 'scheduler dispatch',
  Interrumpir: 'interrupt',
  Salir: 'exit',
  'E/S o evento espera': 'I/O or event wait',
  'E/S o evento fin': 'I/O or event completion',
};

export function resolveDemoScript(
  algorithm: SchedulingAlgorithm,
  activePresetId: string | null,
  customScript?: readonly DemoStep[],
): readonly DemoStep[] {
  if (customScript && customScript.length > 0) {
    return customScript;
  }
  if (activePresetId) {
    const preset: ProcessPreset | undefined = COURSE_PRESETS.find((p) => p.id === activePresetId);
    if (preset) return preset.steps;
  }
  switch (algorithm) {
    case 'RR':
      return SCRIPT_RR;
    case 'SJF':
      return SCRIPT_SJF;
    case 'SRTF':
      return SCRIPT_SRTF;
    case 'PRIORITY':
      return SCRIPT_PRIORITY;
    default:
      return SCRIPT_FCFS;
  }
}

export function countStepTicks(step: DemoStep | undefined): number {
  return step ? step.events.filter((evt) => evt.type === 'tick').length : 0;
}

/**
 * Deterministically builds the simulation state at a demo step,
 * optionally applying partial CPU ticks for animated multi-tick steps.
 */
export function buildSimulationUpToStep(
  script: readonly DemoStep[],
  stepIdx: number,
  cpuWork: CpuWorkState | null = null,
): ProcessLifecycleSimulation {
  const sim = new ProcessLifecycleSimulation({ seed: 100 });

  if (cpuWork) {
    const preIdx = Math.min(cpuWork.targetStepIdx - 1, script.length - 1);
    for (let i = 0; i <= preIdx; i++) {
      const step = script[i];
      if (step) {
        for (const evt of step.events) {
          sim.applyEvent(evt);
        }
      }
    }
    const targetStep = script[cpuWork.targetStepIdx];
    if (targetStep) {
      let ticksSeen = 0;
      for (const evt of targetStep.events) {
        if (evt.type === 'tick') {
          if (ticksSeen >= cpuWork.completedTicks) break;
          ticksSeen += 1;
        }
        sim.applyEvent(evt);
      }
    }
    return sim;
  }

  const clampedIdx = Math.min(stepIdx, script.length - 1);
  for (let i = 0; i <= clampedIdx; i++) {
    const step = script[i];
    if (step) {
      for (const evt of step.events) {
        sim.applyEvent(evt);
      }
    }
  }
  return sim;
}
