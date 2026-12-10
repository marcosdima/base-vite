import { useCallback, useMemo, useRef, useState } from 'react';
import type { TerminalHandle } from '@/components/ui/Terminal';
import { BlockMap } from '@/features/inodes/model/blockMap';
import { filesystemStats } from '@/features/os/filesystem';
import { createSeedFilesystem } from '@/features/os/seed';
import { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import { buildTerminalCommands } from '../commands/buildTerminalCommands';
import type { ActionFeedback } from '../commands/fsCommands';
import { HOME_DIR } from '../utils/shellParser';

export function useTerminalSession() {
  const terminalRef = useRef<TerminalHandle>(null);
  const [cwd, setCwd] = useState(HOME_DIR);

  const fs = useMemo(() => createSeedFilesystem(), []);
  const blockMap = useMemo(() => new BlockMap(1234), []);

  const procSim = useMemo(() => {
    const sim = new ProcessLifecycleSimulation({ seed: 42 });
    sim.applyEvent({ type: 'create', pid: 1, priority: 3, burst_time: 4 });
    sim.applyEvent({ type: 'create', pid: 2, priority: 1, burst_time: 2 });
    sim.applyEvent({ type: 'create', pid: 3, priority: 2, burst_time: 3 });
    sim.applyEvent({ type: 'admit', pid: 1 });
    sim.applyEvent({ type: 'admit', pid: 2 });
    sim.applyEvent({ type: 'admit', pid: 3 });
    sim.applyEvent({ type: 'dispatch', pid: 2 });
    return sim;
  }, []);

  const [fsStats, setFsStats] = useState(() => filesystemStats(fs));
  const [procStats, setProcStats] = useState(() => ({
    running: procSim.running,
    algorithm: procSim.algorithm,
    currentTime: procSim.current_time,
  }));
  const [lastAction, setLastAction] = useState<ActionFeedback>({
    command: 'Sesión lista',
    title: 'Terminal conectada al VFS y al planificador',
    detail:
      'Ejecutá un comando o desplegá la ayuda visual para probar ejemplos. La consola muestra salidas estilo UNIX y explica qué cambió en el sistema.',
  });

  const bumpFs = useCallback(() => setFsStats(filesystemStats(fs)), [fs]);
  const bumpProc = useCallback(
    () =>
      setProcStats({
        running: procSim.running,
        algorithm: procSim.algorithm,
        currentTime: procSim.current_time,
      }),
    [procSim],
  );

  const commands = useMemo(
    () =>
      buildTerminalCommands(
        {
          fs,
          blockMap,
          initialCwd: HOME_DIR,
          updateCwd: setCwd,
          bumpFs,
          setLastAction,
        },
        {
          procSim,
          bumpProc,
          setLastAction,
        },
        setLastAction,
      ),
    [blockMap, bumpFs, bumpProc, fs, procSim],
  );

  const runShortcut = useCallback((command: string) => {
    void terminalRef.current?.executeCommand(command);
    terminalRef.current?.focus();
  }, []);

  return {
    terminalRef,
    cwd,
    fsStats,
    procStats,
    lastAction,
    commands,
    runShortcut,
  };
}
