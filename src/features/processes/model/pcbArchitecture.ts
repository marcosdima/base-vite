import type { ProcessControlBlock } from './types';

export interface ProcessArchitectureDetails {
  programCounter: string;
  currentInstruction: string;
  registers: {
    ax: string;
    bx: string;
    sp: string;
    flags: string;
  };
  memoryLimits: {
    base: string;
    limit: string;
    sizeKb: number;
  };
  openFiles: Array<{
    fd: number;
    target: string;
    mode: string;
  }>;
  accounting: {
    cpuTimeUsed: number;
    completionPercentage: number;
  };
}

const INSTRUCTION_STREAM: readonly string[] = [
  'MOV EAX, [ESP+4]',
  'ADD EAX, 0x10',
  'CMP EAX, EBX',
  'JNZ 0x00401050',
  'PUSH EAX',
  'CALL 0x00402000',
  'POP EBX',
  'MOV [ESI], EAX',
  'TEST EAX, EAX',
  'JZ 0x00401080',
  'INC ECX',
  'RET',
];

/**
 * Computes deterministic architectural fields for a PCB based on its runtime execution state.
 * Models the canonical hardware structures taught in Operating Systems theory (Silberschatz Ch. 3 & 5):
 * - Program Counter (PC)
 * - CPU Registers (AX, BX, SP, PSW/Flags)
 * - Memory Limits (Base & Limit registers)
 * - I/O Open Files table (stdin, stdout, stderr, dynamic files)
 */
export function getProcessArchitectureDetails(
  pcb: ProcessControlBlock,
): ProcessArchitectureDetails {
  const pid = pcb.pid;
  const burst = Math.max(1, pcb.burst_time);
  const remaining = Math.max(0, pcb.remaining_time);
  const ticksUsed = Math.max(0, burst - remaining);
  const completionPercentage = Math.round((ticksUsed / burst) * 100);

  // Base memory: 128 KB per process allocated sequentially
  const baseOffset = 0x00400000 + (pid - 1) * 0x00020000;
  const limitOffset = baseOffset + 0x0001ffff;

  // Program Counter progresses by 4 bytes (1 instruction word) per tick
  const pcAddress = baseOffset + 0x1000 + ticksUsed * 4;
  const pcHex = `0x${pcAddress.toString(16).toUpperCase().padStart(8, '0')}`;

  const instrIdx = ticksUsed % INSTRUCTION_STREAM.length;
  const currentInstruction =
    pcb.state === 'TERMINATED' ? 'HALT (exit)' : (INSTRUCTION_STREAM[instrIdx] ?? 'NOP');

  const axVal = `0x${(pid * 0x100 + ticksUsed * 7).toString(16).toUpperCase().padStart(4, '0')}`;
  const bxVal = `0x${(pid * 0x33).toString(16).toUpperCase().padStart(4, '0')}`;
  const spVal = `0x${(limitOffset - ticksUsed * 4).toString(16).toUpperCase().padStart(8, '0')}`;
  const flagsVal =
    remaining === 0
      ? 'IF=1, ZF=1, SF=0'
      : pcb.state === 'WAITING'
        ? 'IF=0, ZF=0, SF=0'
        : 'IF=1, ZF=0, SF=0';

  const openFiles =
    pcb.state === 'TERMINATED'
      ? []
      : [
          { fd: 0, target: 'stdin (/dev/tty)', mode: 'r' },
          { fd: 1, target: 'stdout (/dev/tty)', mode: 'w' },
          { fd: 2, target: 'stderr (/dev/tty)', mode: 'w' },
          { fd: 3, target: `app_p${pid}_datos.bin`, mode: 'rw' },
        ];

  return {
    programCounter: pcHex,
    currentInstruction,
    registers: {
      ax: axVal,
      bx: bxVal,
      sp: spVal,
      flags: flagsVal,
    },
    memoryLimits: {
      base: `0x${baseOffset.toString(16).toUpperCase().padStart(8, '0')}`,
      limit: `0x${limitOffset.toString(16).toUpperCase().padStart(8, '0')}`,
      sizeKb: 128,
    },
    openFiles,
    accounting: {
      cpuTimeUsed: ticksUsed,
      completionPercentage,
    },
  };
}
