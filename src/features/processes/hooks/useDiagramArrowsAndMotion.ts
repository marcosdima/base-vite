import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PROCESS_ARROW_SPECS } from '@/features/processes/model/playbackEngine';
import type {
  ProcessControlBlock,
  ProcessState,
  ProcessStateSnapshot,
} from '@/features/processes/model/types';
import {
  type ArrowData,
  type RectLike,
  computeBezierArrow,
} from '@/features/processes/motion/bezier';
import {
  animateAlongCurve,
  animateFlip,
  resetElementMotion,
} from '@/features/processes/motion/motion';

const ALL_STATES: readonly ProcessState[] = ['NEW', 'READY', 'RUNNING', 'WAITING', 'TERMINATED'];

export function getLocalDiagramMetrics(svgEl: SVGSVGElement | null, wrapEl: HTMLDivElement | null) {
  if (!svgEl) return null;
  const svgRect = svgEl.getBoundingClientRect();
  if (svgRect.width === 0 || svgRect.height === 0) return null;

  // Normalize against any ancestor CSS transform (e.g., Cover Parallax slide-in or scale)
  // so arrows and token motion stay in local unscaled SVG pixels.
  const scaleX = wrapEl && wrapEl.clientWidth > 0 ? svgRect.width / wrapEl.clientWidth : 1;
  const scaleY = wrapEl && wrapEl.clientHeight > 0 ? svgRect.height / wrapEl.clientHeight : 1;
  const localSvgRect: RectLike = {
    left: 0,
    top: 0,
    width: svgRect.width / scaleX,
    height: svgRect.height / scaleY,
  };
  const toLocalRect = (r: DOMRect): RectLike => ({
    left: (r.left - svgRect.left) / scaleX,
    top: (r.top - svgRect.top) / scaleY,
    width: r.width / scaleX,
    height: r.height / scaleY,
  });

  return { localSvgRect, toLocalRect };
}

/**
 * Manages SVG Bezier arrows between state nodes and staggered FLIP/curve transitions
 * for process tokens using scoped ref maps instead of global DOM queries.
 */
export function useDiagramArrowsAndMotion(activeSnapshot: ProcessStateSnapshot, layoutKey: string) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const diagramWrapRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Partial<Record<ProcessState, HTMLDivElement | null>>>({});
  const tokenRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const prevTokenRectsRef = useRef<Record<number, { rect: RectLike; state: ProcessState }>>({});
  const [arrows, setArrows] = useState<ArrowData[]>([]);

  const registerNodeRef = useCallback(
    (state: ProcessState) => (el: HTMLDivElement | null) => {
      nodeRefs.current[state] = el;
    },
    [],
  );

  const registerTokenRef = useCallback(
    (pid: number) => (el: HTMLDivElement | null) => {
      if (el) {
        tokenRefs.current.set(pid, el);
      } else {
        tokenRefs.current.delete(pid);
      }
    },
    [],
  );

  const updateArrows = useCallback(() => {
    const metrics = getLocalDiagramMetrics(svgRef.current, diagramWrapRef.current);
    if (!metrics) return;

    const newArrows: ArrowData[] = [];

    for (const spec of PROCESS_ARROW_SPECS) {
      const fromNode = nodeRefs.current[spec.from[0] as ProcessState];
      const toNode = nodeRefs.current[spec.to[0] as ProcessState];
      if (!fromNode || !toNode) continue;

      newArrows.push(
        computeBezierArrow(
          metrics.toLocalRect(fromNode.getBoundingClientRect()),
          metrics.toLocalRect(toNode.getBoundingClientRect()),
          metrics.localSvgRect,
          spec,
        ),
      );
    }

    setArrows(newArrows);
  }, []);

  useEffect(() => {
    const handleResize = () => updateArrows();
    window.addEventListener('resize', handleResize);
    const t = setTimeout(updateArrows, 100);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateArrows());
      if (diagramWrapRef.current) observer.observe(diagramWrapRef.current);
      for (const state of ALL_STATES) {
        const el = nodeRefs.current[state];
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(t);
      observer?.disconnect();
    };
  }, [updateArrows]);

  useLayoutEffect(() => {
    updateArrows();
  }, [updateArrows, layoutKey]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateArrows);
    return () => cancelAnimationFrame(frame);
  }, [updateArrows, layoutKey]);

  useLayoutEffect(() => {
    const nextRects: Record<number, { rect: RectLike; state: ProcessState }> = {};
    const pcbs = Object.values(activeSnapshot.pcbs);
    const metrics = getLocalDiagramMetrics(svgRef.current, diagramWrapRef.current);

    for (const pcb of pcbs) {
      const el = tokenRefs.current.get(pcb.pid);
      if (el) resetElementMotion(el);
    }

    const transitionGroups = new Map<string, number[]>();
    const measured: Array<{
      pcb: ProcessControlBlock;
      el: HTMLElement;
      rect: RectLike;
      prev: { rect: RectLike; state: ProcessState } | undefined;
    }> = [];

    for (const pcb of pcbs) {
      const el = tokenRefs.current.get(pcb.pid);
      if (!el) continue;
      const domRect = el.getBoundingClientRect();
      const rect: RectLike = metrics
        ? metrics.toLocalRect(domRect)
        : {
            left: domRect.left,
            top: domRect.top,
            width: domRect.width,
            height: domRect.height,
          };
      nextRects[pcb.pid] = { rect, state: pcb.state };

      const prev = prevTokenRectsRef.current[pcb.pid];
      measured.push({ pcb, el, rect, prev });

      if (prev && prev.state !== pcb.state) {
        const key = `${prev.state}->${pcb.state}`;
        const list = transitionGroups.get(key) ?? [];
        list.push(pcb.pid);
        transitionGroups.set(key, list);
      }
    }

    for (const [key, pids] of transitionGroups.entries()) {
      if (key.endsWith('->READY')) {
        pids.sort(
          (a, b) => activeSnapshot.ready_queue.indexOf(a) - activeSnapshot.ready_queue.indexOf(b),
        );
      } else {
        pids.sort((a, b) => a - b);
      }
    }

    const STAGGER_MS = 170;
    for (const { pcb, el, rect, prev } of measured) {
      if (!prev) continue;

      const spec =
        prev.state !== pcb.state
          ? PROCESS_ARROW_SPECS.find((s) => s.from[0] === prev.state && s.to[0] === pcb.state)
          : undefined;

      if (spec && metrics) {
        const fromNode = nodeRefs.current[spec.from[0] as ProcessState];
        const toNode = nodeRefs.current[spec.to[0] as ProcessState];
        if (fromNode && toNode) {
          const group = transitionGroups.get(`${prev.state}->${pcb.state}`) ?? [];
          const orderIdx = Math.max(0, group.indexOf(pcb.pid));
          const arrow = computeBezierArrow(
            metrics.toLocalRect(fromNode.getBoundingClientRect()),
            metrics.toLocalRect(toNode.getBoundingClientRect()),
            metrics.localSvgRect,
            spec,
          );
          animateAlongCurve(el, prev.rect, rect, arrow.ctrl, metrics.localSvgRect, {
            delay: orderIdx * STAGGER_MS,
          });
          continue;
        }
      }

      animateFlip(el, prev.rect.left - rect.left, prev.rect.top - rect.top);
    }

    prevTokenRectsRef.current = nextRects;
  }, [activeSnapshot]);

  return {
    svgRef,
    diagramWrapRef,
    arrows,
    registerNodeRef,
    registerTokenRef,
  };
}
