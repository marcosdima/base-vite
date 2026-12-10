import { describe, expect, it } from 'vitest';
import { getLocalDiagramMetrics } from './useDiagramArrowsAndMotion';

describe('getLocalDiagramMetrics', () => {
  it('normalizes token and node rects against ancestor translation and scale', () => {
    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const wrapEl = document.createElement('div');

    Object.defineProperty(wrapEl, 'clientWidth', { value: 1000 });
    Object.defineProperty(wrapEl, 'clientHeight', { value: 500 });

    // Simulate parent slide shifted +1200px to the right and scaled at 0.96
    svgEl.getBoundingClientRect = () =>
      ({
        left: 1200,
        top: 80,
        width: 960,
        height: 480,
      }) as DOMRect;

    const metrics = getLocalDiagramMetrics(svgEl, wrapEl)!;
    expect(metrics).not.toBeNull();
    expect(metrics.localSvgRect).toEqual({
      left: 0,
      top: 0,
      width: 1000,
      height: 500,
    });

    // Token at local (48, 96) is at viewport (1200 + 48*0.96, 80 + 96*0.96)
    const tokenDomRect = {
      left: 1200 + 48 * 0.96,
      top: 80 + 96 * 0.96,
      width: 50 * 0.96,
      height: 36 * 0.96,
    } as DOMRect;

    const localRect = metrics.toLocalRect(tokenDomRect);
    expect(localRect.left).toBeCloseTo(48);
    expect(localRect.top).toBeCloseTo(96);
    expect(localRect.width).toBeCloseTo(50);
    expect(localRect.height).toBeCloseTo(36);
  });
});
