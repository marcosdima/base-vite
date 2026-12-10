import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  buildSimulationUpToStep,
  countStepTicks,
  resolveDemoFocusPid,
  resolveDemoScript,
} from '@/features/processes/model/playbackEngine';
import type { DemoStep, SchedulingAlgorithm } from '@/features/processes/model/types';
import { usePlayback } from '@/hooks/usePlayback';
import { useCpuTickAnimator } from './useCpuTickAnimator';

export interface UseProcessDemoControllerOptions {
  enabled: boolean;
  algorithm: SchedulingAlgorithm;
  activePresetId: string | null;
  customScript?: readonly DemoStep[];
}

export function useProcessDemoController({
  enabled,
  algorithm,
  activePresetId,
  customScript,
}: UseProcessDemoControllerOptions) {
  const currentScript = useMemo(
    () => resolveDemoScript(algorithm, activePresetId, customScript),
    [algorithm, activePresetId, customScript],
  );

  const advanceRef = useRef<(pauseOnManual: boolean) => void>(() => {});

  const {
    stepIndex: demoStepIdx,
    setStepIndex: setDemoStepIdx,
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    prev: rawDemoPrev,
    togglePlay: handleDemoPlayToggle,
    reset: resetDemoPlayback,
  } = usePlayback({
    totalSteps: currentScript.length,
    initialSpeed: 3000,
    enabled,
    onAutoStep: () => advanceRef.current(false),
  });

  const handleCpuComplete = useCallback(
    (targetStepIdx: number, isLastStep: boolean) => {
      setDemoStepIdx(targetStepIdx);
      if (isLastStep) {
        setIsPlaying(false);
      }
    },
    [setDemoStepIdx, setIsPlaying],
  );

  const cpuAnimator = useCpuTickAnimator({
    speed,
    totalSteps: currentScript.length,
    onCompleteStep: handleCpuComplete,
  });

  const advanceDemoStep = useCallback(
    (pauseOnManual: boolean) => {
      if (pauseOnManual) {
        setIsPlaying(false);
        if (cpuAnimator.accelerateIfActive()) {
          return;
        }
      } else if (cpuAnimator.cpuWork !== null) {
        // Timer fired while CPU tick burst is still animating; let CPU finish smoothly
        return;
      }

      const nextIdx = demoStepIdx + 1;
      if (nextIdx >= currentScript.length) {
        setIsPlaying(false);
        return;
      }

      const totalTicks = countStepTicks(currentScript[nextIdx]);
      if (cpuAnimator.start(nextIdx, totalTicks)) {
        return;
      }

      setDemoStepIdx(nextIdx);
      if (nextIdx >= currentScript.length - 1) {
        setIsPlaying(false);
      }
    },
    [cpuAnimator, currentScript, demoStepIdx, setDemoStepIdx, setIsPlaying],
  );

  useEffect(() => {
    advanceRef.current = advanceDemoStep;
  }, [advanceDemoStep]);

  const cancelCpuWork = cpuAnimator.cancel;

  const handleDemoPrev = useCallback(() => {
    cancelCpuWork();
    rawDemoPrev();
  }, [cancelCpuWork, rawDemoPrev]);

  const handleDemoNext = useCallback(() => {
    advanceDemoStep(true);
  }, [advanceDemoStep]);

  const handleDemoReset = useCallback(() => {
    cancelCpuWork();
    resetDemoPlayback(0);
  }, [cancelCpuWork, resetDemoPlayback]);

  const demoSimulation = useMemo(
    () => buildSimulationUpToStep(currentScript, demoStepIdx, cpuAnimator.cpuWork),
    [currentScript, demoStepIdx, cpuAnimator.cpuWork],
  );

  const demoSnapshot = useMemo(() => demoSimulation.getStateSnapshot(), [demoSimulation]);
  const demoFocusPid = useMemo(
    () => resolveDemoFocusPid(currentScript, demoStepIdx, demoSnapshot, cpuAnimator.cpuWork),
    [cpuAnimator.cpuWork, currentScript, demoSnapshot, demoStepIdx],
  );
  const currentStepData = currentScript[demoStepIdx] || currentScript[0];

  const demoTransition = cpuAnimator.cpuWork ? null : (currentStepData?.transition ?? null);

  const demoNarration = cpuAnimator.cpuWork
    ? {
        tag: currentScript[cpuAnimator.cpuWork.targetStepIdx]?.tag ?? 'CPU',
        text:
          cpuAnimator.cpuWork.totalTicks > 1
            ? `CPU trabajando... (ciclo ${Math.min(cpuAnimator.cpuWork.completedTicks + 1, cpuAnimator.cpuWork.totalTicks)} / ${cpuAnimator.cpuWork.totalTicks})`
            : 'CPU trabajando...',
      }
    : {
        tag: currentStepData?.tag ?? 'Demostración',
        text: currentStepData?.text ?? 'Simulación lista.',
      };

  const isDemoFinished = enabled && demoStepIdx >= currentScript.length - 1 && !cpuAnimator.cpuWork;

  const isDemoContextSwitch =
    !cpuAnimator.cpuWork &&
    (demoTransition === 'Despachar' ||
      demoTransition === 'Interrumpir' ||
      Boolean(
        currentScript[demoStepIdx]?.events.some(
          (ev) => ev.type === 'dispatch' || ev.type === 'interrupt',
        ),
      ));

  return {
    currentScript,
    demoStepIdx,
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    cpuWork: cpuAnimator.cpuWork,
    cpuWorkProgress: cpuAnimator.cpuWorkProgress,
    demoSnapshot,
    demoFocusPid,
    demoTransition,
    demoNarration,
    isDemoFinished,
    isDemoContextSwitch,
    handleDemoPrev,
    handleDemoNext,
    handleDemoPlayToggle,
    handleDemoReset,
    resetDemoPlayback,
    cancelCpuWork,
  };
}
