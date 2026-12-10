import { describe, expect, it, vi } from 'vitest';
import type { TerminalContext, TerminalLineType } from '@/components/ui/Terminal';
import { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import type { ActionFeedback } from './fsCommands';
import { createProcessCommands } from './processCommands';

function createProcHarness() {
  const sim = new ProcessLifecycleSimulation({ seed: 42 });
  sim.applyEvent({ type: 'create', pid: 1, priority: 3, burst_time: 4 });
  sim.applyEvent({ type: 'create', pid: 2, priority: 1, burst_time: 2 });
  sim.applyEvent({ type: 'create', pid: 3, priority: 2, burst_time: 3 });
  sim.applyEvent({ type: 'admit', pid: 1 });
  sim.applyEvent({ type: 'admit', pid: 2 });
  sim.applyEvent({ type: 'admit', pid: 3 });
  sim.applyEvent({ type: 'dispatch', pid: 2 });

  const lines: Array<{ text: string; type: TerminalLineType }> = [];
  let lastAction: ActionFeedback | null = null;
  const bumpProc = vi.fn();

  const context: TerminalContext = {
    print: (text, type = 'output') => lines.push({ text, type }),
    clear: () => {
      lines.length = 0;
    },
    getHistory: () => [],
  };

  const commands = createProcessCommands({
    procSim: sim,
    bumpProc,
    setLastAction: (feedback) => {
      lastAction = feedback;
    },
  });

  const run = (rawInput: string) => {
    lines.length = 0;
    const parts = rawInput.trim().split(/\s+/);
    const [cmdName, ...args] = parts;
    const def = commands[cmdName!];
    if (!def) {
      throw new Error(`Unknown command: ${cmdName}`);
    }
    def.handler(args, context, rawInput.trim());
    return {
      lines: [...lines],
      text: lines.map((l) => l.text).join('\n'),
      errors: lines.filter((l) => l.type === 'error').map((l) => l.text),
      warnings: lines.filter((l) => l.type === 'warning').map((l) => l.text),
      lastAction,
    };
  };

  return { sim, run, bumpProc };
}

describe('processCommands', () => {
  it('validates spawn, admit, dispatch, and rejects non-integers or PID 0', () => {
    const { run } = createProcHarness();

    expect(run('spawn 4.5 1').errors).toContain('spawn: burst must be an integer between 1 and 30');
    expect(run('spawn 4 9').errors).toContain(
      'spawn: priority must be an integer between 1 (high) and 5 (low)',
    );
    expect(run('spawn 5 1 extra').errors).toContain('usage: spawn [burst] [prio]');
    expect(run('spawn 5 1').text).toContain('[4] created (NEW, burst=5, prio=1)');

    expect(run('admit abc').errors).toContain('usage: admit <pid>');
    expect(run('admit 4.5').errors).toContain('usage: admit <pid>');
    expect(run('admit 4').text).toContain('[4] admitted (NEW -> READY)');

    // Finish P2 so CPU becomes idle, then verify dispatch 0 is rejected
    expect(run('tick 2').text).toContain('P2 exited (TERMINATED)');
    expect(run('dispatch 0').errors).toContain('usage: dispatch [pid]');
    expect(run('dispatch 4').text).toContain('[4] dispatched (READY -> RUNNING)');
  });

  it('validates tick ranges, idle CPU behavior, iowait, iodone, interrupt, and kill', () => {
    const { run } = createProcHarness();

    expect(run('tick 0').errors).toContain('tick: n must be an integer between 1 and 30');
    expect(run('tick 31').errors).toContain('tick: n must be an integer between 1 and 30');
    expect(run('tick 2.5').errors).toContain('tick: n must be an integer between 1 and 30');

    expect(run('iowait 2').text).toContain('[2] blocked (RUNNING -> WAITING)');
    expect(run('tick').warnings).toContain('tick: CPU idle (no RUNNING process; run "dispatch")');
    expect(run('iowait').errors).toContain('iowait: CPU is idle (no process in RUNNING)');
    expect(run('interrupt').errors).toContain('interrupt: CPU is idle (no process in RUNNING)');

    expect(run('iodone abc').errors).toContain('usage: iodone <pid>');
    expect(run('iodone 2').text).toContain('[2] I/O complete (WAITING -> READY)');

    expect(run('dispatch').text).toContain('[1] dispatched (READY -> RUNNING)');
    expect(run('interrupt extra').errors).toContain('usage: interrupt');
    expect(run('interrupt').text).toContain('[1] interrupted (RUNNING -> READY)');

    expect(run('kill 99').errors).toContain('kill: (99) - No such process');
    expect(run('kill 1').text).toContain('[1] killed (TERMINATED)');
    expect(run('kill 1').warnings).toContain('kill: (1) - already TERMINATED');
  });

  it('supports sched queries, RR quantum expiration, SRTF preemption, and rejects invalid quantum', () => {
    const { run, sim } = createProcHarness();

    expect(run('sched').text).toBe('scheduler: FCFS (quantum=2)');
    expect(run('sched INVALID').errors[0]).toMatch(/unknown algorithm 'INVALID'/);
    expect(run('sched RR 0').errors).toContain(
      'sched: quantum must be an integer between 1 and 30',
    );
    expect(run('sched RR -2').errors).toContain(
      'sched: quantum must be an integer between 1 and 30',
    );
    expect(run('sched RR abc').errors).toContain(
      'sched: quantum must be an integer between 1 and 30',
    );

    const rrRes = run('sched RR 1');
    expect(rrRes.text).toBe('scheduler: RR (quantum=1)');
    expect(rrRes.lastAction?.command).toBe('sched RR 1');

    // P2 has burst=2, with RR q=1 a single tick expires its quantum -> READY
    expect(run('tick').text).toContain('P2 quantum expired (READY)');
    expect(sim.running).toBeNull();

    // Finish P2 so only P1 (burst=4) and P3 (burst=3) remain
    expect(run('dispatch 2').text).toContain('[2] dispatched');
    expect(run('tick').text).toContain('P2 exited (TERMINATED)');

    // Test SRTF preemption when admitting a shorter process (P4 burst=1 < P1 rem=4)
    expect(run('sched SRTF').text).toContain('scheduler: SRTF');
    expect(run('dispatch 1').text).toContain('[1] dispatched');
    run('spawn 1 1');
    expect(run('admit 4').text).toContain('via SRTF preemption');
    expect(sim.running).toBe(4);
    expect(run('ps').text).toContain('4  RUNNING');
  });
});
