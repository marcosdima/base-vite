import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../../../test/render';
import { Terminal, type TerminalHandle } from './Terminal';

describe('Terminal component', () => {
  it('renders title and welcome message', () => {
    render(<Terminal title="My Shell" welcomeMessage="Hello Tester" />);
    expect(screen.getByText('My Shell')).toBeInTheDocument();
    expect(screen.getByText('Hello Tester')).toBeInTheDocument();
  });

  it('handles echo command preserving spaces inside quotes', () => {
    render(<Terminal prompt="test$ " />);
    const input = screen.getByLabelText('Terminal input');

    fireEvent.change(input, { target: { value: 'echo "hello   world"' } });
    fireEvent.submit(input.closest('form')!);

    expect(
      screen.getByText((_text, node) => node?.textContent === 'test$ echo "hello   world"'),
    ).toBeInTheDocument();
    expect(
      screen.getByText((_text, node) => node?.textContent === 'hello   world'),
    ).toBeInTheDocument();
  });

  it('reports syntax error on unclosed quotes', () => {
    render(<Terminal />);
    const input = screen.getByLabelText('Terminal input');

    fireEvent.change(input, { target: { value: 'echo "unclosed' } });
    fireEvent.submit(input.closest('form')!);

    expect(screen.getByText('syntax error: unclosed quote')).toBeInTheDocument();
  });

  it('handles built-in help, history, date, and clear commands', () => {
    render(<Terminal welcomeMessage="Will be cleared" />);
    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'history' } });
    fireEvent.submit(form);
    expect(screen.getByText(/^\s*1\s+history$/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'help' } });
    fireEvent.submit(form);
    expect(screen.getByText('Available commands:')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'date' } });
    fireEvent.submit(form);
    expect(screen.getByText(/\d{4}/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'clear' } });
    fireEvent.submit(form);
    expect(screen.queryByText('Will be cleared')).not.toBeInTheDocument();
  });

  it('runs custom registered commands with quoted arguments', async () => {
    const customHandler = vi.fn((_args, context) => {
      context.print('custom result', 'success');
    });

    render(
      <Terminal
        commands={{
          ping: {
            description: 'Ping command',
            handler: customHandler,
          },
        }}
      />,
    );

    const input = screen.getByLabelText('Terminal input');
    fireEvent.change(input, { target: { value: 'ping "host 1"' } });
    fireEvent.submit(input.closest('form')!);

    expect(customHandler).toHaveBeenCalledWith(
      ['host 1'],
      expect.objectContaining({ print: expect.any(Function), clear: expect.any(Function) }),
      'ping "host 1"',
    );
    expect(screen.getByText('custom result')).toBeInTheDocument();
  });

  it('falls back to onCommand when command is not registered', async () => {
    const onCommand = vi.fn((cmd, print) => {
      print(`handled: ${cmd}`, 'info');
    });
    render(<Terminal onCommand={onCommand} />);

    const input = screen.getByLabelText('Terminal input');
    fireEvent.change(input, { target: { value: 'custom-fallback 1' } });
    fireEvent.submit(input.closest('form')!);

    expect(onCommand).toHaveBeenCalledWith(
      'custom-fallback 1',
      expect.any(Function),
      expect.any(Function),
    );
    expect(screen.getByText('handled: custom-fallback 1')).toBeInTheDocument();
  });

  it('handles unknown commands and Object.prototype property names safely', () => {
    render(<Terminal />);
    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'invalidcmd' } });
    fireEvent.submit(form);
    expect(screen.getByText(/command not found: invalidcmd/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'constructor' } });
    fireEvent.submit(form);
    expect(screen.getByText(/command not found: constructor/)).toBeInTheDocument();
  });

  it('ignores blank submissions without appending to history', () => {
    render(<Terminal prompt="$ " />);
    const input = screen.getByLabelText('Terminal input') as HTMLInputElement;
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.submit(form);

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.value).toBe('');
  });

  it('supports imperative executeCommand via ref', async () => {
    const ref = createRef<TerminalHandle>();
    render(<Terminal ref={ref} />);

    await waitFor(async () => {
      await ref.current?.executeCommand('echo imperative');
    });

    expect(screen.getByText('imperative')).toBeInTheDocument();
  });

  it('cycles through history with ArrowUp and ArrowDown', () => {
    render(<Terminal />);
    const input = screen.getByLabelText('Terminal input') as HTMLInputElement;

    fireEvent.change(input, { target: { value: 'cmd1' } });
    fireEvent.submit(input.closest('form')!);

    fireEvent.change(input, { target: { value: 'cmd2' } });
    fireEvent.submit(input.closest('form')!);

    expect(input.value).toBe('');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.value).toBe('cmd2');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.value).toBe('cmd1');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input.value).toBe('cmd2');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input.value).toBe('');
  });
});
