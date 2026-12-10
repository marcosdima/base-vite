import { act, fireEvent, render } from '@/test/render';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PresentationDeck } from './PresentationDeck';

interface MockAnimationControl {
  cancel: ReturnType<typeof vi.fn>;
  resolve: () => void;
  finished: Promise<void>;
}

function installAnimateMock() {
  const controls: MockAnimationControl[] = [];
  const originalAnimate = HTMLElement.prototype.animate;

  HTMLElement.prototype.animate = vi.fn(() => {
    let resolveFn!: () => void;
    const finished = new Promise<void>((resolve) => {
      resolveFn = resolve;
    });
    const control: MockAnimationControl = {
      cancel: vi.fn(),
      resolve: resolveFn,
      finished,
    };
    controls.push(control);
    return control as unknown as Animation;
  });

  return {
    controls,
    restore: () => {
      HTMLElement.prototype.animate = originalAnimate;
    },
  };
}

describe('PresentationDeck transitions', () => {
  let restoreAnimate: (() => void) | null = null;

  afterEach(() => {
    restoreAnimate?.();
    restoreAnimate = null;
  });

  it('runs Cover Parallax animations forward and backward and strips duplicate IDs from ghost layer', async () => {
    const mock = installAnimateMock();
    restoreAnimate = mock.restore;

    render(<PresentationDeck />);

    // Navigate forward from slide 1 -> 2 -> 3 (embedded ProcessSimulatorView)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });

    const host = document.querySelector('.pres-stage-exiting-host')!;
    expect(document.getElementById('pres-counter')).toHaveTextContent('3 / 12');
    expect(host.children).toHaveLength(1);
    expect(host).not.toHaveClass('is-on-top');
    // Outgoing ghost snapshot must never retain duplicate element IDs
    expect(host.querySelectorAll('[id]').length).toBe(0);
    expect(document.querySelectorAll('#pcb-inspector').length).toBe(1);

    // Resolve active animations and confirm ghost host clears cleanly
    await act(async () => {
      mock.controls.forEach((c) => c.resolve());
    });
    expect(host.children).toHaveLength(0);

    // Navigate backward from slide 3 -> 2: outgoing sheet peels off on top
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(document.getElementById('pres-counter')).toHaveTextContent('2 / 12');
    expect(host).toHaveClass('is-on-top');

    await act(async () => {
      mock.controls.forEach((c) => c.resolve());
    });
    expect(host.children).toHaveLength(0);
    expect(host).not.toHaveClass('is-on-top');
  });
});
