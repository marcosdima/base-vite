import { describe, expect, it } from 'vitest';
import { render, screen } from '../test/render';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('should render the 2x2 menu pads in order (Presentación, Inodes, Procesos, Terminal)', () => {
    render(<HomePage />);

    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'Presentación',
      'Inodes',
      'Procesos',
      'Terminal',
    ]);
  });

  it('should link each pad to its respective path', () => {
    render(<HomePage />);

    const presentationPad = screen
      .getByRole('heading', { level: 2, name: 'Presentación' })
      .closest('a');
    const inodesPad = screen.getByRole('heading', { level: 2, name: 'Inodes' }).closest('a');
    const processesPad = screen.getByRole('heading', { level: 2, name: 'Procesos' }).closest('a');
    const terminalPad = screen.getByRole('heading', { level: 2, name: 'Terminal' }).closest('a');

    expect(presentationPad).toHaveAttribute('href', '/presentation');
    expect(inodesPad).toHaveAttribute('href', '/inodes');
    expect(processesPad).toHaveAttribute('href', '/processes');
    expect(terminalPad).toHaveAttribute('href', '/terminal');
  });
});
