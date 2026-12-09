import type { ProcessStateSnapshot, ProcessTimelineEntry } from './types';

export interface GanttSegment {
  pid: number | null; // null represents IDLE CPU
  startTime: number;
  endTime: number;
  duration: number;
}

export interface ProcessMetricRow {
  pid: number;
  arrivalTime: number;
  burstTime: number;
  cpuTimeUsed: number;
  completionTime: number | null;
  waitingTime: number | null;
  turnaroundTime: number | null;
  responseTime: number | null;
  isCompleted: boolean;
}

export interface GanttSummaryMetrics {
  totalTime: number;
  cpuBusyTime: number;
  cpuUtilization: number; // Percentage 0 - 100%
  completedCount: number;
  totalCount: number;
  throughput: number; // completed / totalTime
  averageWaitingTime: number | null;
  averageTurnaroundTime: number | null;
  averageResponseTime: number | null;
}

/**
 * Computes contiguous horizontal segments for the Gantt chart from chronological CPU ticks.
 * Tick k (e.g. 1) covers time interval [k - 1, k].
 */
export function computeGanttSegments(
  timeline: ProcessTimelineEntry[] = [],
  currentTime = 0,
): GanttSegment[] {
  if (timeline.length === 0) {
    if (currentTime > 0) {
      return [{ pid: null, startTime: 0, endTime: currentTime, duration: currentTime }];
    }
    return [];
  }

  const segments: GanttSegment[] = [];
  let currentSegment: GanttSegment | null = null;

  for (const entry of timeline) {
    const tickStart = entry.tick - 1;
    const tickEnd = entry.tick;

    if (!currentSegment) {
      // Check if there was an initial idle gap before the first tick
      if (tickStart > 0) {
        segments.push({
          pid: null,
          startTime: 0,
          endTime: tickStart,
          duration: tickStart,
        });
      }
      currentSegment = {
        pid: entry.pid,
        startTime: tickStart,
        endTime: tickEnd,
        duration: 1,
      };
      continue;
    }

    // If contiguous with previous tick and same process, extend current segment
    if (currentSegment.pid === entry.pid && currentSegment.endTime === tickStart) {
      currentSegment.endTime = tickEnd;
      currentSegment.duration += 1;
    } else {
      segments.push(currentSegment);
      // Fill idle gap if CPU had no process running between segments
      if (currentSegment.endTime < tickStart) {
        segments.push({
          pid: null,
          startTime: currentSegment.endTime,
          endTime: tickStart,
          duration: tickStart - currentSegment.endTime,
        });
      }
      currentSegment = {
        pid: entry.pid,
        startTime: tickStart,
        endTime: tickEnd,
        duration: 1,
      };
    }
  }

  if (currentSegment) {
    segments.push(currentSegment);
    // Check if there is trailing idle time up to currentTime
    if (currentSegment.endTime < currentTime) {
      segments.push({
        pid: null,
        startTime: currentSegment.endTime,
        endTime: currentTime,
        duration: currentTime - currentSegment.endTime,
      });
    }
  }

  return segments;
}

/**
 * Computes canonical Operating Systems metrics according to Silberschatz Chapter 5 & course formulas:
 * - Turnaround time (Tiempo de vuelta / retorno): T_v = T_f - T_ll
 * - Waiting time (Tiempo de espera en cola de listos): T_e = T_v - T_CPU
 * - Response time (Tiempo de respuesta al primer despacho): T_resp = T_primer_despacho - T_ll
 * - Averages: sum(T_i) / n
 * - CPU Utilization & Throughput
 */
export function computeProcessMetrics(snapshot: ProcessStateSnapshot): {
  rows: ProcessMetricRow[];
  summary: GanttSummaryMetrics;
} {
  const pcbs = Object.values(snapshot.pcbs).sort((a, b) => a.pid - b.pid);
  const totalCount = pcbs.length;
  const currentTime = Math.max(0, snapshot.current_time);
  const timeline = snapshot.timeline ?? [];
  const cpuBusyTime = timeline.length;

  const createdAt = snapshot.created_at ?? {};
  const firstDispatchedAt = snapshot.first_dispatched_at ?? {};
  const terminatedAt = snapshot.terminated_at ?? {};

  let completedCount = 0;
  let totalWaitingTime = 0;
  let totalTurnaroundTime = 0;
  let totalResponseTime = 0;
  let responseCount = 0;

  const rows: ProcessMetricRow[] = pcbs.map((pcb) => {
    const pid = pcb.pid;
    const arrivalTime = createdAt[pid] ?? 0;
    const burstTime = pcb.burst_time;
    const cpuTimeUsed = Math.max(0, burstTime - pcb.remaining_time);
    const isCompleted = pcb.state === 'TERMINATED';

    const completionTime = isCompleted ? (terminatedAt[pid] ?? currentTime) : null;

    let turnaroundTime: number | null = null;
    let waitingTime: number | null;

    if (completionTime !== null) {
      turnaroundTime = Math.max(0, completionTime - arrivalTime);
      waitingTime = Math.max(0, turnaroundTime - burstTime);

      completedCount += 1;
      totalWaitingTime += waitingTime;
      totalTurnaroundTime += turnaroundTime;
    } else {
      // Partial waiting time accrued so far in ready/waiting queues
      waitingTime = Math.max(0, currentTime - arrivalTime - cpuTimeUsed);
    }

    let responseTime: number | null = null;
    if (firstDispatchedAt[pid] !== undefined) {
      responseTime = Math.max(0, firstDispatchedAt[pid] - arrivalTime);
      totalResponseTime += responseTime;
      responseCount += 1;
    }

    return {
      pid,
      arrivalTime,
      burstTime,
      cpuTimeUsed,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
      isCompleted,
    };
  });

  const cpuUtilization =
    currentTime > 0 ? Math.min(100, Math.round((cpuBusyTime / currentTime) * 100)) : 100;

  const throughput = currentTime > 0 ? Number((completedCount / currentTime).toFixed(2)) : 0;

  const averageWaitingTime =
    completedCount > 0 ? Number((totalWaitingTime / completedCount).toFixed(2)) : null;

  const averageTurnaroundTime =
    completedCount > 0 ? Number((totalTurnaroundTime / completedCount).toFixed(2)) : null;

  const averageResponseTime =
    responseCount > 0 ? Number((totalResponseTime / responseCount).toFixed(2)) : null;

  const summary: GanttSummaryMetrics = {
    totalTime: currentTime,
    cpuBusyTime,
    cpuUtilization,
    completedCount,
    totalCount,
    throughput,
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
  };

  return { rows, summary };
}
