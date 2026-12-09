import { describe, expect, it } from 'vitest';
import { SCRIPT_FCFS, SCRIPT_RR, SCRIPT_SJF } from './demoScripts';
import { computeGanttSegments, computeProcessMetrics } from './ganttMetrics';
import { ProcessLifecycleSimulation } from './simulation';

describe('ganttMetrics', () => {
  describe('computeGanttSegments', () => {
    it('returns empty array when timeline is empty and currentTime is 0', () => {
      expect(computeGanttSegments([], 0)).toEqual([]);
    });

    it('merges contiguous ticks of the same process into single segment', () => {
      const timeline = [
        { tick: 1, pid: 1 },
        { tick: 2, pid: 1 },
        { tick: 3, pid: 1 },
      ];
      const segments = computeGanttSegments(timeline, 3);
      expect(segments).toEqual([{ pid: 1, startTime: 0, endTime: 3, duration: 3 }]);
    });

    it('creates multiple segments for interleaved processes (Round Robin pattern)', () => {
      const timeline = [
        { tick: 1, pid: 1 },
        { tick: 2, pid: 1 },
        { tick: 3, pid: 2 },
        { tick: 4, pid: 2 },
        { tick: 5, pid: 1 },
      ];
      const segments = computeGanttSegments(timeline, 5);
      expect(segments).toEqual([
        { pid: 1, startTime: 0, endTime: 2, duration: 2 },
        { pid: 2, startTime: 2, endTime: 4, duration: 2 },
        { pid: 1, startTime: 4, endTime: 5, duration: 1 },
      ]);
    });
  });

  describe('computeProcessMetrics with full simulations', () => {
    it('accurately computes Gantt segments and turnaround/waiting metrics for SCRIPT_FCFS', () => {
      const sim = new ProcessLifecycleSimulation({ seed: 1 });
      for (const step of SCRIPT_FCFS) {
        for (const evt of step.events) {
          sim.applyEvent(evt);
        }
      }

      const snapshot = sim.getStateSnapshot();
      const { rows, summary } = computeProcessMetrics(snapshot);

      // In SCRIPT_FCFS: P1 (burst 3), P2 (burst 4), P3 (burst 2)
      // Execution order: P1 ran 1t (0->1, waits I/O), P2 ran 4t (1->5, terminates), P3 ran 2t (5->7, terminates), P1 ran 2t (7->9, terminates)
      expect(summary.totalTime).toBe(9);
      expect(summary.completedCount).toBe(3);
      expect(summary.cpuUtilization).toBe(100);

      // P2: finishes at 5, arrival at 0, burst 4 -> Tv = 5, Te = 1
      const p2 = rows.find((r) => r.pid === 2)!;
      expect(p2.completionTime).toBe(5);
      expect(p2.turnaroundTime).toBe(5);
      expect(p2.waitingTime).toBe(1);

      // P3: finishes at 7, arrival at 0, burst 2 -> Tv = 7, Te = 5
      const p3 = rows.find((r) => r.pid === 3)!;
      expect(p3.completionTime).toBe(7);
      expect(p3.turnaroundTime).toBe(7);
      expect(p3.waitingTime).toBe(5);

      // P1: finishes at 9, arrival at 0, burst 3 -> Tv = 9, Te = 6
      const p1 = rows.find((r) => r.pid === 1)!;
      expect(p1.completionTime).toBe(9);
      expect(p1.turnaroundTime).toBe(9);
      expect(p1.waitingTime).toBe(6);

      // Average waiting time: (6 + 1 + 5) / 3 = 4.0
      expect(summary.averageWaitingTime).toBe(4);
      // Average turnaround time: (9 + 5 + 7) / 3 = 7.0
      expect(summary.averageTurnaroundTime).toBe(7);
    });

    it('accurately computes Round Robin preemption and metrics for SCRIPT_RR', () => {
      const sim = new ProcessLifecycleSimulation({ seed: 2 });
      for (const step of SCRIPT_RR) {
        for (const evt of step.events) {
          sim.applyEvent(evt);
        }
      }

      const snapshot = sim.getStateSnapshot();
      const segments = computeGanttSegments(snapshot.timeline, snapshot.current_time);
      const { rows, summary } = computeProcessMetrics(snapshot);

      // P1 (burst 4, q=2), P2 (burst 3, q=2)
      // Segments: P1 (0->2), P2 (2->4), P1 (4->6, finishes), P2 (6->7, finishes)
      expect(segments).toEqual([
        { pid: 1, startTime: 0, endTime: 2, duration: 2 },
        { pid: 2, startTime: 2, endTime: 4, duration: 2 },
        { pid: 1, startTime: 4, endTime: 6, duration: 2 },
        { pid: 2, startTime: 6, endTime: 7, duration: 1 },
      ]);

      expect(summary.completedCount).toBe(2);
      expect(summary.totalTime).toBe(7);

      const p1 = rows.find((r) => r.pid === 1)!;
      expect(p1.completionTime).toBe(6);
      expect(p1.turnaroundTime).toBe(6);
      expect(p1.waitingTime).toBe(2); // 6 - 4

      const p2 = rows.find((r) => r.pid === 2)!;
      expect(p2.completionTime).toBe(7);
      expect(p2.turnaroundTime).toBe(7);
      expect(p2.waitingTime).toBe(4); // 7 - 3

      expect(summary.averageWaitingTime).toBe(3); // (2 + 4) / 2
      expect(summary.averageTurnaroundTime).toBe(6.5); // (6 + 7) / 2
    });

    it('accurately verifies SJF shortest jobs run first for SCRIPT_SJF', () => {
      const sim = new ProcessLifecycleSimulation({ seed: 3 });
      for (const step of SCRIPT_SJF) {
        for (const evt of step.events) {
          sim.applyEvent(evt);
        }
      }

      const snapshot = sim.getStateSnapshot();
      const segments = computeGanttSegments(snapshot.timeline, snapshot.current_time);
      const { rows, summary } = computeProcessMetrics(snapshot);

      // P1 (6), P2 (2), P3 (4) -> Execution order: P2 (0->2), P3 (2->6), P1 (6->12)
      expect(segments).toEqual([
        { pid: 2, startTime: 0, endTime: 2, duration: 2 },
        { pid: 3, startTime: 2, endTime: 6, duration: 4 },
        { pid: 1, startTime: 6, endTime: 12, duration: 6 },
      ]);

      const p2 = rows.find((r) => r.pid === 2)!;
      expect(p2.waitingTime).toBe(0);

      const p3 = rows.find((r) => r.pid === 3)!;
      expect(p3.waitingTime).toBe(2);

      const p1 = rows.find((r) => r.pid === 1)!;
      expect(p1.waitingTime).toBe(6);

      // Average waiting time: (0 + 2 + 6) / 3 = 8 / 3 = 2.67
      expect(summary.averageWaitingTime).toBe(2.67);
      expect(summary.totalTime).toBe(12);
    });
  });
});
