import { fireEvent, render, screen } from '../../../test/render';
import { describe, expect, it } from 'vitest';
import { SpotlightCardGrid, type SpotlightCardItem } from './SpotlightCardGrid';

const ITEMS: SpotlightCardItem[] = [
  {
    id: 'one',
    title: 'First Module',
    path: '/one',
    icon: <span>1</span>,
    tag: 'Tag 1',
    description: 'First description',
    accentClass: 'pad-inodes',
  },
  {
    id: 'two',
    title: 'Second Module',
    path: '/two',
    icon: <span>2</span>,
    tag: 'Tag 2',
    description: 'Second description',
    accentClass: 'pad-processes',
  },
];

describe('SpotlightCardGrid', () => {
  it('tracks hovered card index on the sliding shadow element', () => {
    render(<SpotlightCardGrid items={ITEMS} actionLabel="Open module" />);

    const shadow = screen.getByTestId('spotlight-sliding-shadow');
    expect(shadow).toHaveClass('is-hidden');

    const secondCard = screen
      .getByRole('heading', { level: 2, name: 'Second Module' })
      .closest('a')!;
    fireEvent.mouseEnter(secondCard);

    expect(shadow).toHaveClass('pos-1', 'is-visible');
    expect(secondCard).toHaveClass('is-hovered');

    fireEvent.mouseLeave(secondCard.parentElement!);
    expect(shadow).toHaveClass('pos-1', 'is-hidden');
  });

  it('supports 2x2 matrix layout when columns={2} and per-item actionLabel', () => {
    const fourItems: SpotlightCardItem[] = [
      ...ITEMS,
      {
        id: 'three',
        title: 'Third Module',
        path: '/three',
        icon: <span>3</span>,
        tag: 'Tag 3',
        description: 'Third description',
        actionLabel: 'Custom action',
      },
      {
        id: 'four',
        title: 'Fourth Module',
        path: '/four',
        icon: <span>4</span>,
        tag: 'Tag 4',
        description: 'Fourth description',
      },
    ];

    const { container } = render(
      <SpotlightCardGrid items={fourItems} columns={2} actionLabel="Default action" />,
    );

    expect(container.querySelector('.home-pads-grid')).toHaveClass('is-matrix');
    expect(screen.getByText('Custom action')).toBeInTheDocument();
    expect(screen.getAllByText('Default action')).toHaveLength(3);

    const shadow = screen.getByTestId('spotlight-sliding-shadow');
    const firstLeft = screen.getByRole('heading', { level: 2, name: 'First Module' }).closest('a')!;
    const secondLeft = screen
      .getByRole('heading', { level: 2, name: 'Third Module' })
      .closest('a')!;
    const secondRight = screen
      .getByRole('heading', { level: 2, name: 'Fourth Module' })
      .closest('a')!;

    fireEvent.mouseEnter(secondRight);
    expect(shadow.style.getPropertyValue('--shadow-x')).toBe(
      'calc(1 * (100% + var(--pad-grid-gap)))',
    );

    fireEvent.mouseEnter(firstLeft);
    expect(shadow).toHaveClass('pos-0', 'is-visible');
    expect(shadow.style.getPropertyValue('--shadow-x')).toBe('0px');
    expect(shadow.style.getPropertyValue('--shadow-y')).toBe('-8px');

    fireEvent.mouseEnter(secondLeft);
    expect(shadow).toHaveClass('pos-2', 'is-visible');
    expect(shadow.style.getPropertyValue('--shadow-x')).toBe('0px');
    expect(shadow.style.getPropertyValue('--shadow-y')).toBe(
      'calc(1 * (100% + var(--pad-grid-gap)) - 8px)',
    );
  });
});
