import { useCallback, useEffect, useRef, useState } from 'react';
import type { CpuWorkState } from '@/features/processes/model/playbackEngine';
import { prefersReducedMotion } from '@/features/processes/motion/motion';

export interface UseCpuTickAnimatorOptions {
  speed: number;
  totalSteps: number;
  onCompleteStep: (targetStepIdx: number, isLastStep: boolean) => void;
}

/**
 * Animates CPU burst execution across multi-tick steps using requestAnimationFrame,
 * supporting click-to-accelerate when the user forces the next step mid-burst.
 */
export function useCpuTickAnimator({
  speed,
  totalSteps,
  onCompleteStep,
}: UseCpuTickAnimatorOptions) {
  const [cpuWork, setCpuWork] = useState<CpuWorkState | null>(null);
  const [cpuWorkProgress, setCpuWorkProgress] = useState<number>(0);
  const phaseRef = useRef<'working' | 'accelerating'>('working');
  const targetRef = useRef<number | null>(null);

  const latestCompleteRef = useRef(onCompleteStep);

  useEffect(() => {
    latestCompleteRef.current = onCompleteStep;
  }, [onCompleteStep]);

  const cancel = useCallback(() => {
    targetRef.current = null;
    setCpuWork(null);
    setCpuWorkProgress(0);
  }, []);

  const accelerateIfActive = useCallback((): boolean => {
    if (targetRef.current !== null) {
      phaseRef.current = 'accelerating';
      return true;
    }
    return false;
  }, []);

  const start = useCallback((targetStepIdx: number, totalTicks: number): boolean => {
    if (totalTicks <= 0 || prefersReducedMotion()) {
      return false;
    }
    phaseRef.current = 'working';
    targetRef.current = targetStepIdx;
    setCpuWorkProgress(0);
    setCpuWork({ targetStepIdx, completedTicks: 0, totalTicks });
    return true;
  }, []);

  useEffect(() => {
    const targetStepIdx = cpuWork?.targetStepIdx;
    const totalTicks = cpuWork?.totalTicks;
    if (targetStepIdx === undefined || totalTicks === undefined) return undefined;

    let rafId = 0;
    let lastTs: number | null = null;
    let completed = 0;
    let progress = 0;

    const speedFactor = speed <= 1600 ? 0.7 : speed >= 4000 ? 1.35 : 1;
    const perTickMs = (totalTicks <= 4 ? 1100 : 320) * speedFactor;

    const tickFrame = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts;
      }
      const dt = Math.max(0, ts - lastTs);
      lastTs = ts;

      let stepPct = (dt / perTickMs) * 100;
      if (phaseRef.current === 'accelerating') {
        const accelMultiplier = Math.max(5.5, (totalTicks * perTickMs) / 140);
        stepPct *= accelMultiplier;
      }

      progress += stepPct;

      if (progress >= 100) {
        const ticksToCommit = Math.floor(progress / 100);
        completed = Math.min(totalTicks, completed + ticksToCommit);
        progress = completed >= totalTicks ? 100 : progress % 100;

        if (completed >= totalTicks) {
          targetRef.current = null;
          setCpuWorkProgress(0);
          setCpuWork(null);
          latestCompleteRef.current(targetStepIdx, targetStepIdx >= totalSteps - 1);
          return;
        }

        setCpuWork((curr) => (curr ? { ...curr, completedTicks: completed } : null));
      }

      setCpuWorkProgress(progress);
      rafId = requestAnimationFrame(tickFrame);
    };

    rafId = requestAnimationFrame(tickFrame);
    return () => cancelAnimationFrame(rafId);
  }, [cpuWork?.targetStepIdx, cpuWork?.totalTicks, speed, totalSteps]);

  return {
    cpuWork,
    cpuWorkProgress,
    start,
    accelerateIfActive,
    cancel,
  };
}
