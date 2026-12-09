import { useCallback, useEffect, useRef, useState } from 'react';

export interface UsePlaybackOptions {
  /** Total number of steps in the timeline */
  totalSteps: number;
  /** Interval duration in milliseconds between auto-play steps */
  initialSpeed?: number;
  /** Initial step index (default 0) */
  initialStep?: number;
  /** Whether playback is active/allowed in the current mode (default true) */
  enabled?: boolean;
  /** Optional callback invoked on auto-play interval instead of direct step increment */
  onAutoStep?: () => void;
}

export interface UsePlaybackReturn {
  stepIndex: number;
  setStepIndex: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  speed: number;
  setSpeed: React.Dispatch<React.SetStateAction<number>>;
  prev: () => void;
  next: () => void;
  togglePlay: () => void;
  pause: () => void;
  reset: (toStep?: number) => void;
}

/**
 * Reusable timeline playback controller hook for step-by-step simulations and walkthroughs.
 * Stores `onAutoStep` in an internal ref so callers never need wrapper ref workarounds.
 */
export function usePlayback({
  totalSteps,
  initialSpeed = 2500,
  initialStep = 0,
  enabled = true,
  onAutoStep,
}: UsePlaybackOptions): UsePlaybackReturn {
  const maxStep = Math.max(0, totalSteps - 1);
  const [stepIndex, setStepIndex] = useState<number>(() =>
    Math.max(0, Math.min(maxStep, initialStep)),
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(initialSpeed);

  const latestAutoStepRef = useRef(onAutoStep);

  useEffect(() => {
    latestAutoStepRef.current = onAutoStep;
  }, [onAutoStep]);

  const clampedStepIndex = Math.min(stepIndex, maxStep);

  useEffect(() => {
    if (!isPlaying || !enabled || totalSteps <= 0) return undefined;

    const timer = setInterval(() => {
      if (latestAutoStepRef.current) {
        latestAutoStepRef.current();
        return;
      }
      setStepIndex((prevIdx) => {
        const limit = Math.max(0, totalSteps - 1);
        const current = Math.min(prevIdx, limit);
        if (current >= limit) {
          setIsPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, speed);

    return () => clearInterval(timer);
  }, [isPlaying, enabled, totalSteps, speed]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((curr) => Math.max(0, Math.min(maxStep, curr) - 1));
  }, [maxStep]);

  const next = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((curr) => Math.min(maxStep, curr + 1));
  }, [maxStep]);

  const togglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (playing) return false;
      setStepIndex((curr) => (curr >= maxStep ? 0 : curr));
      return true;
    });
  }, [maxStep]);

  const reset = useCallback(
    (toStep = 0) => {
      setIsPlaying(false);
      setStepIndex(Math.max(0, Math.min(maxStep, toStep)));
    },
    [maxStep],
  );

  return {
    stepIndex: clampedStepIndex,
    setStepIndex,
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    prev,
    next,
    togglePlay,
    pause,
    reset,
  };
}
