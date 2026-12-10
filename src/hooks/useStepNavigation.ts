import { useCallback, useEffect, useState } from 'react';

export type StepDirection = 'next' | 'prev';

export interface UseStepNavigationOptions {
  /** Total number of steps or slides */
  totalSteps: number;
  /** Initial index (clamped cleanly into valid range) */
  initialStep?: number;
  /** Bind ArrowLeft/ArrowRight window keyboard navigation when enabled */
  enableArrowKeys?: boolean;
  /** Bind ArrowUp/ArrowDown window keyboard navigation when enabled */
  enableVerticalArrowKeys?: boolean;
}

export interface UseStepNavigationReturn {
  index: number;
  direction: StepDirection;
  isFirst: boolean;
  isLast: boolean;
  goTo: (targetIdx: number) => void;
  prev: () => void;
  next: () => void;
  reset: (toStep?: number) => void;
}

function clampIndex(idx: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return Math.max(0, Math.min(totalSteps - 1, idx));
}

/**
 * Reusable directional step navigation hook with safe clamping and optional ArrowLeft/ArrowRight support.
 */
export function useStepNavigation({
  totalSteps,
  initialStep = 0,
  enableArrowKeys = false,
  enableVerticalArrowKeys = false,
}: UseStepNavigationOptions): UseStepNavigationReturn {
  const [navState, setNavState] = useState<{ index: number; direction: StepDirection }>(() => ({
    index: clampIndex(initialStep, totalSteps),
    direction: 'next',
  }));

  const maxIdx = Math.max(0, totalSteps - 1);
  const clampedIndex = Math.min(navState.index, maxIdx);

  const goTo = useCallback(
    (targetIdx: number) => {
      setNavState((prevState) => {
        const nextIdx = clampIndex(targetIdx, totalSteps);
        const currentClamped = Math.min(prevState.index, Math.max(0, totalSteps - 1));
        if (nextIdx === currentClamped && nextIdx === prevState.index) return prevState;
        return {
          index: nextIdx,
          direction: nextIdx < currentClamped ? 'prev' : 'next',
        };
      });
    },
    [totalSteps],
  );

  const prev = useCallback(() => {
    setNavState((prevState) => {
      const currentClamped = Math.min(prevState.index, Math.max(0, totalSteps - 1));
      if (currentClamped <= 0) {
        return currentClamped === prevState.index
          ? prevState
          : { index: 0, direction: prevState.direction };
      }
      return { index: currentClamped - 1, direction: 'prev' };
    });
  }, [totalSteps]);

  const next = useCallback(() => {
    setNavState((prevState) => {
      const limit = Math.max(0, totalSteps - 1);
      const currentClamped = Math.min(prevState.index, limit);
      if (currentClamped >= limit) {
        return currentClamped === prevState.index
          ? prevState
          : { index: limit, direction: prevState.direction };
      }
      return { index: currentClamped + 1, direction: 'next' };
    });
  }, [totalSteps]);

  const reset = useCallback(
    (toStep = 0) => {
      setNavState({
        index: clampIndex(toStep, totalSteps),
        direction: 'prev',
      });
    },
    [totalSteps],
  );

  useEffect(() => {
    if (!enableArrowKeys && !enableVerticalArrowKeys) return undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          (target instanceof HTMLElement && target.isContentEditable))
      ) {
        return;
      }

      if (enableArrowKeys && e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (enableArrowKeys && e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (enableVerticalArrowKeys && e.key === 'ArrowUp') {
        e.preventDefault();
        prev();
      } else if (enableVerticalArrowKeys && e.key === 'ArrowDown') {
        e.preventDefault();
        next();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableArrowKeys, enableVerticalArrowKeys, prev, next]);

  return {
    index: clampedIndex,
    direction: navState.direction,
    isFirst: clampedIndex <= 0,
    isLast: clampedIndex >= maxIdx,
    goTo,
    prev,
    next,
    reset,
  };
}
