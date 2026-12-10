import type { TerminalCommandDefinition, TerminalLineType } from '@/components/ui/Terminal';
import { type ActionFeedback, type FsCommandContext, createFilesystemCommands } from './fsCommands';
import { type ProcessCommandContext, createProcessCommands } from './processCommands';

type PrintFn = (text: string, type?: TerminalLineType) => void;

function printHelpLines(print: PrintFn) {
  print('Filesystem & Inodes:', 'info');
  print('  pwd                      Print working directory', 'muted');
  print('  ls [-a] [-l] [-i] [path] List entries (inode, mode, nlink, owner, size)', 'muted');
  print('  cd [path | -]            Change directory (follows symlinks, ~ = /home/dev)', 'muted');
  print('  mkdir [-p] <dir...>      Create directory (or parent tree with -p)', 'muted');
  print('  touch <file...>          Create empty file or update timestamps', 'muted');
  print('  cat <file...>            Display regular file content', 'muted');
  print('  write <file> <text>      Write text into a file (updates size & 4K blocks)', 'muted');
  print('  echo <text> [>|>> file]  Print text or redirect into a file', 'muted');
  print('  ln [-s] <target> <link>  Create hard link or symbolic link (-s)', 'muted');
  print('  rm [-r] [-f] <path...>   Unlink file, symlink, or directory', 'muted');
  print('  chmod <mode> <path>      Update octal or symbolic permissions (755, +x)', 'muted');
  print('  chown <uid[:gid]> <path> Update owner UID and/or GID', 'muted');
  print('  stat <path | L>          Inspect inode metadata or translate logical block L', 'muted');
  print('  inodes                   Summary of VFS inode table & UNIX pointer layout', 'muted');
  print('  df [-h] [-i]             Report VFS inode and 4 KB block usage', 'muted');
  print('  uname [-a|-s|-n|-r|-m]   Print simulated system information', 'muted');
  print('', 'output');
  print('Processes & CPU Scheduler:', 'info');
  print('  ps                       List processes and scheduler state', 'muted');
  print('  spawn [burst] [prio]     Create process in NEW (defaults: burst=4, prio=2)', 'muted');
  print('  admit <pid>              Transition NEW -> READY', 'muted');
  print(
    '  dispatch [pid]           Dispatch READY -> RUNNING (next scheduled if omitted)',
    'muted',
  );
  print('  tick [n]                 Advance n CPU clock ticks (default 1)', 'muted');
  print('  iowait [pid]             Block RUNNING process into WAITING', 'muted');
  print('  iodone <pid>             Complete I/O: WAITING -> READY', 'muted');
  print('  interrupt                Preempt RUNNING process back to READY', 'muted');
  print('  kill <pid>               Terminate process (-> TERMINATED)', 'muted');
  print('  sched [algo] [quantum]   Get/set scheduler (FCFS|RR|SJF|SRTF|PRIORITY)', 'muted');
  print('', 'output');
  print('Shell:', 'info');
  print('  help                     Show this command reference', 'muted');
  print('  clear, history, date     Clear screen, show command history, or print date', 'muted');
}

export function buildTerminalCommands(
  fsCtx: FsCommandContext,
  procCtx: ProcessCommandContext,
  setLastAction: (feedback: ActionFeedback) => void,
): Record<string, TerminalCommandDefinition> {
  const helpDef: TerminalCommandDefinition = {
    description: 'Show all available commands',
    usage: '',
    handler: (_args, { print }) => {
      printHelpLines(print);
      setLastAction({
        command: 'help',
        title: 'Referencia de comandos',
        detail: 'Se listaron todos los comandos de archivos/inodos, procesos y shell.',
      });
    },
  };

  return {
    help: helpDef,
    ...createFilesystemCommands(fsCtx),
    ...createProcessCommands(procCtx),
  };
}
