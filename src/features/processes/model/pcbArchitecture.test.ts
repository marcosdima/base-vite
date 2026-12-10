import { describe, expect, it } from 'vitest';
import { getProcessArchitectureDetails } from './pcbArchitecture';
import type { ProcessControlBlock } from './types';

describe('pcbArchitecture', () => {
  it('computes architectural details for a newly created process', () => {
    const pcb: ProcessControlBlock = {
      pid: 1,
      state: 'NEW',
      priority: 2,
      burst_time: 4,
      remaining_time: 4,
      quantum_used: 0,
    };

    const arch = getProcessArchitectureDetails(pcb);

    expect(arch.programCounter).toBe('0x00401000');
    expect(arch.currentInstruction).toBe('MOV EAX, [ESP+4]');
    expect(arch.memoryLimits.base).toBe('0x00400000');
    expect(arch.memoryLimits.limit).toBe('0x0041FFFF');
    expect(arch.accounting.cpuTimeUsed).toBe(0);
    expect(arch.accounting.completionPercentage).toBe(0);
    expect(arch.openFiles).toHaveLength(4);
    expect(arch.openFiles[0]?.target).toBe('stdin (/dev/tty)');
  });

  it('updates PC and registers as ticks are executed', () => {
    const pcb: ProcessControlBlock = {
      pid: 2,
      state: 'RUNNING',
      priority: 1,
      burst_time: 5,
      remaining_time: 2, // 3 ticks used
      quantum_used: 1,
    };

    const arch = getProcessArchitectureDetails(pcb);

    // 0x00400000 + 0x20000 (P2) + 0x1000 + 3*4 = 0x0042100C
    expect(arch.programCounter).toBe('0x0042100C');
    expect(arch.accounting.cpuTimeUsed).toBe(3);
    expect(arch.accounting.completionPercentage).toBe(60);
    expect(arch.registers.ax).toBeDefined();
    expect(arch.registers.sp).toBeDefined();
  });

  it('reflects terminated state with HALT instruction and released resources', () => {
    const pcb: ProcessControlBlock = {
      pid: 3,
      state: 'TERMINATED',
      priority: 3,
      burst_time: 2,
      remaining_time: 0,
      quantum_used: 0,
    };

    const arch = getProcessArchitectureDetails(pcb);
    expect(arch.currentInstruction).toBe('HALT (exit)');
    expect(arch.accounting.completionPercentage).toBe(100);
    expect(arch.registers.flags).toContain('ZF=1');
    expect(arch.openFiles).toHaveLength(0);
  });
});
