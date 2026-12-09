import { describe, expect, it } from 'vitest';
import { buildCoverParallaxPlan, SLIDE_TRANSITION_DURATION_MS } from './slideTransitions';

describe('slideTransitions', () => {
  it('builds symmetrical Cover Parallax plans for forward and backward navigation', () => {
    const nextPlan = buildCoverParallaxPlan('next');
    const prevPlan = buildCoverParallaxPlan('prev');

    expect(nextPlan.durationMs).toBe(SLIDE_TRANSITION_DURATION_MS);
    expect(prevPlan.durationMs).toBe(SLIDE_TRANSITION_DURATION_MS);

    expect(nextPlan.opaqueSheet).toBe(true);
    expect(nextPlan.sheetShadow).toBe(true);
    expect(nextPlan.enteringOnTop).toBe(true);
    expect(nextPlan.enteringKeyframes[0]).toMatchObject({
      transform: 'translate3d(100%, 0, 0)',
    });

    expect(prevPlan.opaqueSheet).toBe(true);
    expect(prevPlan.sheetShadow).toBe(true);
    expect(prevPlan.enteringOnTop).toBe(false);
    expect(prevPlan.exitingKeyframes[1]).toMatchObject({
      transform: 'translate3d(100%, 0, 0)',
    });
  });
});
