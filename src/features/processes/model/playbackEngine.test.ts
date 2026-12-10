import { describe, expect, it } from 'vitest';
import { SCRIPT_FCFS, SCRIPT_LIFECYCLE_SHORT } from './demoScripts';
import {
  buildSimulationUpToStep,
  countStepTicks,
  resolveDemoFocusPid,
  resolveDemoScript,
} from './playbackEngine';

describe('playbackEngine', () => {
  it('resolves scripts by customScript > preset > algorithm priority', () => {
    expect(resolveDemoScript('FCFS', null)).toBe(SCRIPT_FCFS);
    expect(resolveDemoScript('FCFS', 'convoy-fcfs')).not.toBe(SCRIPT_FCFS);
    const custom = [SCRIPT_FCFS[0]!];
    expect(resolveDemoScript('FCFS', 'convoy-fcfs', custom)).toBe(custom);
  });

  it('replays simulation up to a target step and handles partial CPU work ticks', () => {
    const fullAt3 = buildSimulationUpToStep(SCRIPT_FCFS, 3);
    const partialBeforeTick = buildSimulationUpToStep(SCRIPT_FCFS, 2, {
      targetStepIdx: 3,
      completedTicks: 0,
      totalTicks: Math.max(1, countStepTicks(SCRIPT_FCFS[3])),
    });

    expect(fullAt3.current_time).toBeGreaterThanOrEqual(partialBeforeTick.current_time);
  });

  it('dynamically focuses P1 and then P2 across lifecycle steps', () => {
    const snapStep2 = buildSimulationUpToStep(SCRIPT_LIFECYCLE_SHORT, 2).getStateSnapshot();
    expect(resolveDemoFocusPid(SCRIPT_LIFECYCLE_SHORT, 2, snapStep2)).toBe(1);

    const snapStep5 = buildSimulationUpToStep(SCRIPT_LIFECYCLE_SHORT, 5).getStateSnapshot();
    expect(resolveDemoFocusPid(SCRIPT_LIFECYCLE_SHORT, 5, snapStep5)).toBe(2);

    const snapStep6 = buildSimulationUpToStep(SCRIPT_LIFECYCLE_SHORT, 6).getStateSnapshot();
    expect(resolveDemoFocusPid(SCRIPT_LIFECYCLE_SHORT, 6, snapStep6)).toBe(1);

    const snapStep7 = buildSimulationUpToStep(SCRIPT_LIFECYCLE_SHORT, 7).getStateSnapshot();
    expect(resolveDemoFocusPid(SCRIPT_LIFECYCLE_SHORT, 7, snapStep7)).toBe(2);
  });
});
