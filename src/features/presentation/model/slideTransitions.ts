import type { StepDirection } from '@/hooks/useStepNavigation';

export interface SlideTransitionPlan {
  durationMs: number;
  opaqueSheet: boolean;
  sheetShadow: boolean;
  enteringOnTop: boolean;
  exitingKeyframes: Keyframe[];
  enteringKeyframes: Keyframe[];
}

export const SLIDE_TRANSITION_DURATION_MS = 340;
const COVER_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Builds synchronized outgoing and incoming WAAPI keyframes for the Cover Parallax transition:
 * - Forward (`next`): the incoming sheet glides in from the right on top while the outgoing
 *   sheet recedes slightly with subtle scale and dimming underneath.
 * - Backward (`prev`): the outgoing sheet slides off to the right on top, uncovering the
 *   previous sheet rising into place underneath.
 */
export function buildCoverParallaxPlan(direction: StepDirection): SlideTransitionPlan {
  if (direction === 'next') {
    return {
      durationMs: SLIDE_TRANSITION_DURATION_MS,
      opaqueSheet: true,
      sheetShadow: true,
      enteringOnTop: true,
      exitingKeyframes: [
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) scale(1)',
          easing: COVER_EASING,
        },
        {
          opacity: 0.35,
          transform: 'translate3d(-20%, 0, 0) scale(0.96)',
        },
      ],
      enteringKeyframes: [
        {
          transform: 'translate3d(100%, 0, 0)',
          easing: COVER_EASING,
        },
        {
          transform: 'translate3d(0, 0, 0)',
        },
      ],
    };
  }

  return {
    durationMs: SLIDE_TRANSITION_DURATION_MS,
    opaqueSheet: true,
    sheetShadow: true,
    enteringOnTop: false,
    exitingKeyframes: [
      {
        transform: 'translate3d(0, 0, 0)',
        easing: COVER_EASING,
      },
      {
        transform: 'translate3d(100%, 0, 0)',
      },
    ],
    enteringKeyframes: [
      {
        opacity: 0.35,
        transform: 'translate3d(-20%, 0, 0) scale(0.96)',
        easing: COVER_EASING,
      },
      {
        opacity: 1,
        transform: 'translate3d(0, 0, 0) scale(1)',
      },
    ],
  };
}
