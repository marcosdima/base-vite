import { LuPlay } from 'react-icons/lu';
import { Terminal } from '@/components/ui/Terminal';
import type { ShortcutItem } from '../data/shortcuts';
import { useTerminalSession } from '../hooks/useTerminalSession';
import { TerminalHelpSidebar } from './TerminalHelpSidebar';

export interface TerminalWorkspaceProps {
  /** Modo compacto/embebido para diapositivas. */
  embedded?: boolean;
  /** Muestra el panel lateral completo de ayuda visual. */
  showHelpPanel?: boolean;
  /** Atajos rápidos opcionales en una barra compacta cuando showHelpPanel=false. */
  embeddedShortcuts?: readonly ShortcutItem[];
}

export function TerminalWorkspace({
  embedded = false,
  showHelpPanel = !embedded,
  embeddedShortcuts,
}: TerminalWorkspaceProps = {}) {
  const { terminalRef, cwd, fsStats, procStats, lastAction, commands, runShortcut } =
    useTerminalSession();

  return (
    <div className={`terminal-page-fullscreen ${embedded ? 'is-embedded' : ''}`.trim()}>
      <div className="terminal-page-main">
        {embedded && !showHelpPanel && embeddedShortcuts && embeddedShortcuts.length > 0 && (
          <div className="terminal-embedded-bar" aria-label="Comandos de demostración">
            {embeddedShortcuts.map((item) => (
              <button
                key={item.command}
                type="button"
                className="terminal-cmd-chip"
                title={item.hint}
                onClick={() => runShortcut(item.command)}
              >
                <LuPlay aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
        <div className="terminal-page-terminal-box">
          <Terminal
            ref={terminalRef}
            title={`dev@unix-sim: ${cwd}`}
            welcomeMessage={
              'UNIX-Sim Interactive Shell · VFS & Process Scheduler\nType "help" or "/help" for available commands.'
            }
            prompt={`dev@unix-sim:${cwd}$ `}
            height="100%"
            commands={commands}
          />
        </div>
      </div>

      {showHelpPanel && (
        <TerminalHelpSidebar
          cwd={cwd}
          fsStats={fsStats}
          procStats={procStats}
          lastAction={lastAction}
          onRunShortcut={runShortcut}
        />
      )}
    </div>
  );
}
