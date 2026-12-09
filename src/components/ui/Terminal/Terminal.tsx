import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import './Terminal.css';
import type {
  TerminalCommandDefinition,
  TerminalContext,
  TerminalHandle,
  TerminalLine,
  TerminalLineType,
  TerminalProps,
} from './Terminal.types';

export const Terminal = forwardRef<TerminalHandle, TerminalProps>(function Terminal(
  {
    title = 'Terminal',
    welcomeMessage = 'Welcome to the interactive terminal. Type "help" to see available commands.',
    prompt = 'user@system:~$ ',
    height,
    maxHeight,
    commands = {},
    onCommand,
    autoFocus = true,
    className,
  },
  ref,
) {
  const instanceId = useId();
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    welcomeMessage
      ? [
          {
            id: `${instanceId}-init`,
            type: 'muted',
            text: welcomeMessage,
            timestamp: Date.now(),
          },
        ]
      : [],
  );
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const print = useCallback((text: string, type: TerminalLineType = 'output') => {
    setLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type,
        text,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const clear = useCallback(() => {
    setLines([]);
  }, []);

  const getHistory = useCallback(() => history, [history]);

  const builtInCommands = React.useMemo<Record<string, TerminalCommandDefinition>>(
    () => ({
      help: {
        description: 'List all available commands and their usage',
        handler: () => {
          print('Available commands:', 'info');
          const allCommands = { ...builtInCommands, ...commands };
          Object.entries(allCommands).forEach(([name, def]) => {
            const usage = def.usage ? ` ${def.usage}` : '';
            print(`  ${name.padEnd(14)}${usage.padEnd(20)} - ${def.description}`, 'muted');
          });
        },
      },
      clear: {
        description: 'Clear the terminal output',
        handler: () => {
          clear();
        },
      },
      echo: {
        description: 'Print arguments to the terminal',
        usage: '<text>',
        handler: (args) => {
          print(args.join(' '));
        },
      },
      history: {
        description: 'Show recent command history',
        handler: () => {
          if (history.length === 0) {
            print('History is empty.', 'muted');
            return;
          }
          history.forEach((cmd, idx) => {
            print(`  ${(idx + 1).toString().padStart(3, ' ')}  ${cmd}`);
          });
        },
      },
      date: {
        description: 'Display the current date and time',
        handler: () => {
          print(new Date().toString());
        },
      },
    }),
    [clear, commands, history, print],
  );

  const executeCommand = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();

      print(`${prompt}${raw}`, 'input');
      setInputVal('');
      setHistoryIndex(null);

      if (!trimmed) return;

      setHistory((prev) => [...prev, trimmed]);

      const parts = trimmed.split(/\s+/);
      const cmdName = parts[0]?.toLowerCase() ?? '';
      const args = parts.slice(1);

      const context: TerminalContext = { print, clear, getHistory };

      if (cmdName in commands) {
        const handler = commands[cmdName]?.handler;
        if (handler) {
          await handler(args, context, trimmed);
        }
        return;
      }

      if (cmdName in builtInCommands) {
        const handler = builtInCommands[cmdName]?.handler;
        if (handler) {
          await handler(args, context, trimmed);
        }
        return;
      }

      if (onCommand) {
        await onCommand(trimmed, print, clear);
        return;
      }

      print(`command not found: ${cmdName}. Type "help" for a list of commands.`, 'error');
    },
    [prompt, commands, builtInCommands, onCommand, print, clear, getHistory],
  );

  useImperativeHandle(
    ref,
    () => ({
      executeCommand,
      focus: () => inputRef.current?.focus(),
    }),
    [executeCommand],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInputVal(history[nextIndex] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === null) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(null);
        setInputVal('');
      } else {
        setHistoryIndex(nextIndex);
        setInputVal(history[nextIndex] ?? '');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeCommand(inputVal);
  };

  return (
    <div
      className={`ui-terminal-container ${className ?? ''}`.trim()}
      role="presentation"
      onClick={() => inputRef.current?.focus()}
      data-testid="terminal-container"
    >
      <div className="ui-terminal-header">
        <div className="ui-terminal-controls">
          <span className="ui-terminal-dot ui-terminal-dot--red" aria-hidden="true" />
          <span className="ui-terminal-dot ui-terminal-dot--yellow" aria-hidden="true" />
          <span className="ui-terminal-dot ui-terminal-dot--green" aria-hidden="true" />
        </div>
        <div className="ui-terminal-title">{title}</div>
        <div className="ui-terminal-header-spacer" />
      </div>

      <div
        ref={bodyRef}
        className="ui-terminal-body"
        style={
          {
            '--terminal-height': height ?? '380px',
            '--terminal-max-height': maxHeight ?? (height ? 'none' : '600px'),
          } as React.CSSProperties
        }
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={`ui-terminal-line ui-terminal-line--${line.type}`}
            role={line.type === 'error' ? 'alert' : undefined}
          >
            {line.text}
          </div>
        ))}

        <form className="ui-terminal-form" onSubmit={handleSubmit}>
          <span className="ui-terminal-prompt">{prompt}</span>
          <input
            ref={inputRef}
            className="ui-terminal-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal input"
            autoComplete="off"
            spellCheck="false"
          />
        </form>
      </div>
    </div>
  );
});

export * from './Terminal.types';
