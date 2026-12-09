import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useStepNavigation } from './useStepNavigation';

describe('useStepNavigation', () => {
  it('tracks clamped step index and transition direction across goTo/prev/next/reset', () => {
    const { result, rerender } = renderHook(({ totalSteps }) => useStepNavigation({ totalSteps }), {
      initialProps: { totalSteps: 5 },
    });

    expect(result.current.index).toBe(0);
    expect(result.current.isFirst).toBe(true);
    expect(result.current.isLast).toBe(false);

    act(() => result.current.next());
    expect(result.current.index).toBe(1);
    expect(result.current.direction).toBe('next');

    act(() => result.current.goTo(4));
    expect(result.current.index).toBe(4);
    expect(result.current.direction).toBe('next');
    expect(result.current.isLast).toBe(true);

    act(() => result.current.prev());
    expect(result.current.index).toBe(3);
    expect(result.current.direction).toBe('prev');

    // Shrinking totalSteps safely clamps the index
    rerender({ totalSteps: 2 });
    expect(result.current.index).toBe(1);
    expect(result.current.isLast).toBe(true);

    act(() => result.current.reset());
    expect(result.current.index).toBe(0);
    expect(result.current.isFirst).toBe(true);
  });

  it('supports scoped ArrowLeft/ArrowRight navigation while ignoring editable controls', () => {
    const { result } = renderHook(() =>
      useStepNavigation({ totalSteps: 3, enableArrowKeys: true }),
    );

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(result.current.index).toBe(1);

    const input = document.createElement('input');
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(result.current.index).toBe(1);
    input.remove();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(result.current.index).toBe(0);
    expect(result.current.direction).toBe('prev');
  });
});
