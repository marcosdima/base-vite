import { fireEvent, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '../test/render';
import { TerminalPage } from './TerminalPage';

describe('TerminalPage', () => {
  it('renders the interactive terminal, dynamic prompt, and visual help panel', () => {
    render(<TerminalPage />);

    expect(screen.getByText(/dev@unix-sim:\/home\/dev\$/i)).toBeInTheDocument();
    const helpPanel = screen.getByLabelText(/Ayuda visual de la terminal/i);
    expect(helpPanel).toBeInTheDocument();
    expect(within(helpPanel).getByText(/Ayuda visual/i)).toBeInTheDocument();
    expect(within(helpPanel).getByText(/15\/64 usados/i)).toBeInTheDocument();
  });

  it('supports both help and /help listing filesystem and process commands', async () => {
    render(<TerminalPage />);

    const input = screen.getByLabelText('Terminal input');
    fireEvent.change(input, { target: { value: '/help' } });
    fireEvent.submit(input.closest('form')!);

    expect(await screen.findByText(/Filesystem & Inodes:/i)).toBeInTheDocument();
    expect(screen.getByText(/Processes & CPU Scheduler:/i)).toBeInTheDocument();
    expect(screen.getByText(/help, \/help/i)).toBeInTheDocument();
  });

  it('executes uname, inodes, and stat commands without rigid disk read counts', async () => {
    render(<TerminalPage />);

    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'uname -a' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/Linux so-simulator 6.8.0-generic/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'inodes' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/i_block\[0\.\.11\]\s+direct/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'stat notes.md' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/File: \/home\/dev\/notes\.md/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'stat 12' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/LBA 12 \(offset 48 KB\)/i)).toBeInTheDocument();
    expect(screen.getByText(/buffer\/page cache/i)).toBeInTheDocument();
  });

  it('follows symlinks on cd, supports echo redirection, and updates the visual helper', async () => {
    render(<TerminalPage />);

    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'echo "hola SO" > demo.txt' } });
    fireEvent.submit(form);

    fireEvent.change(input, { target: { value: 'cat demo.txt' } });
    fireEvent.submit(form);
    expect(await screen.findByText('hola SO')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'stat demo.txt' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/Size:\s+7\s+Blocks:\s+8 \(4K: 1\)/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'cd current' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/dev@unix-sim:\/home\/dev\/projects\$/i)).toBeInTheDocument();

    // Return to /home/dev and verify directory hard-link rejection
    fireEvent.change(input, { target: { value: 'cd ~' } });
    fireEvent.submit(form);
    fireEvent.change(input, { target: { value: 'ln projects dir-link' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/hard link not allowed for directory/i)).toBeInTheDocument();
  });

  it('supports process lifecycle commands (ps, spawn, admit, tick, kill) and shortcut clicks', async () => {
    render(<TerminalPage />);

    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'spawn 3 1' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/\[4\] created \(NEW, burst=3, prio=1\)/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'admit 4' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/\[4\] admitted \(NEW -> READY\)/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'kill 1' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/\[1\] killed \(TERMINATED\)/i)).toBeInTheDocument();

    // Clicking shortcut button runs command and updates terminal output
    const helpPanel = screen.getByLabelText(/Ayuda visual de la terminal/i);
    fireEvent.click(within(helpPanel).getByRole('button', { name: 'ps' }));
    expect(await screen.findByText(/1\s+TERMINATED/i)).toBeInTheDocument();
    expect(screen.getByText(/-- sched: FCFS/i)).toBeInTheDocument();
  });

  it('reports a clean error when running iowait or interrupt with no RUNNING process', async () => {
    render(<TerminalPage />);

    const input = screen.getByLabelText('Terminal input');
    const form = input.closest('form')!;

    // Terminate the initially running process (P2) so CPU becomes idle
    fireEvent.change(input, { target: { value: 'kill 2' } });
    fireEvent.submit(form);
    expect(await screen.findByText(/\[2\] killed \(TERMINATED\)/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'iowait' } });
    fireEvent.submit(form);
    expect(
      await screen.findByText(/iowait: CPU is idle \(no process in RUNNING\)/i),
    ).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'interrupt' } });
    fireEvent.submit(form);
    expect(
      await screen.findByText(/interrupt: CPU is idle \(no process in RUNNING\)/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Pundefined/i)).not.toBeInTheDocument();
  });
});
