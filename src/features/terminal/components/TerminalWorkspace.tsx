import { useId, useState } from 'react';
import { LuChevronDown, LuChevronUp, LuPanelRight, LuPlay } from 'react-icons/lu';
import { Terminal } from '@/components/ui/Terminal';
import type { ShortcutItem } from '../data/shortcuts';
import { useTerminalSession } from '../hooks/useTerminalSession';
import { TerminalHelpSidebar } from './TerminalHelpSidebar';

export interface TerminalWorkspaceProps {
  /** Modo compacto/embebido para diapositivas. */
  embedded?: boolean;
  /** Habilita el panel desplegable de ayuda visual con botones. */
  showHelpPanel?: boolean;
  /** Estado inicial del panel de ayuda visual (oculto por defecto). */
  defaultHelpOpen?: boolean;
  /** Atajos rápidos opcionales en una barra compacta cuando showHelpPanel=false. */
  embeddedShortcuts?: readonly ShortcutItem[];
}

export function TerminalWorkspace({
  embedded = false,
  showHelpPanel = !embedded,
  defaultHelpOpen = false,
  embeddedShortcuts,
}: TerminalWorkspaceProps = {}) {
  const { terminalRef, cwd, fsStats, procStats, lastAction, commands, runShortcut } =
    useTerminalSession();
  const [isHelpOpen, setIsHelpOpen] = useState(defaultHelpOpen);
  const helpPanelId = useId();
  const showSidebar = showHelpPanel && isHelpOpen;

  return (
    <div
      className={`terminal-page-fullscreen ${embedded ? 'is-embedded' : ''} ${showSidebar ? 'is-help-open' : ''}`.trim()}
    >
      <div className="terminal-page-main">
        {showHelpPanel && (
          <div className="terminal-workspace-bar">
            <div className="terminal-workspace-status">
              <span className="terminal-workspace-badge">Shell POSIX</span>
              <span className="terminal-workspace-meta" title={cwd}>
                {cwd}
              </span>
              <span className="terminal-workspace-meta">
                Inodos {fsStats.usedInodes}/{fsStats.inodes}
              </span>
              <span className="terminal-workspace-meta">
                {procStats.running !== null ? `CPU P${procStats.running}` : 'CPU libre'} ·{' '}
                {procStats.algorithm}
              </span>
            </div>

            <button
              type="button"
              className={`terminal-help-toggle ${isHelpOpen ? 'is-open' : ''}`.trim()}
              aria-expanded={isHelpOpen}
              aria-controls={helpPanelId}
              onClick={() => setIsHelpOpen((prev) => !prev)}
            >
              <LuPanelRight aria-hidden="true" />
              <span>{isHelpOpen ? 'Ocultar ayuda' : 'Ayuda y botones'}</span>
              {isHelpOpen ? (
                <LuChevronUp aria-hidden="true" />
              ) : (
                <LuChevronDown aria-hidden="true" />
              )}
            </button>
          </div>
        )}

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
              'UNIX-Sim Interactive Shell · VFS & Process Scheduler\nType "help" for available commands.'
            }
            prompt={`dev@unix-sim:${cwd}$ `}
            height="100%"
            commands={commands}
          />
        </div>
      </div>

      {showSidebar && (
        <TerminalHelpSidebar
          id={helpPanelId}
          cwd={cwd}
          fsStats={fsStats}
          procStats={procStats}
          lastAction={lastAction}
          onRunShortcut={runShortcut}
          onClose={() => setIsHelpOpen(false)}
        />
      )}
    </div>
  );
}
