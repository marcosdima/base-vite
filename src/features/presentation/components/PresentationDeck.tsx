import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useStepNavigation, type StepDirection } from '@/hooks/useStepNavigation';
import { SLIDE_DECK } from '../deckConfig';
import { buildCoverParallaxPlan } from '../model/slideTransitions';
import { DeckTopBar } from './DeckTopBar';

interface LayerSnapshot {
  clone: HTMLElement;
  scrollTop: number;
  scrollLeft: number;
}

interface PendingTransition {
  seq: number;
  dir: StepDirection;
  snapshot: LayerSnapshot;
}

function createLayerSnapshot(sourceEl: HTMLElement): LayerSnapshot {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  const scrollTop = sourceEl.scrollTop;
  const scrollLeft = sourceEl.scrollLeft;

  // Strip IDs and names so queries like getElementById never resolve a dying ghost layer.
  if (clone.hasAttribute('id')) clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  clone.querySelectorAll('[name]').forEach((el) => el.removeAttribute('name'));

  clone.classList.remove('is-entering', 'is-opaque-sheet', 'has-sheet-shadow');
  clone.classList.add('is-exiting');
  clone.setAttribute('aria-hidden', 'true');
  clone.setAttribute('inert', '');

  return { clone, scrollTop, scrollLeft };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function PresentationDeck() {
  const {
    index: slideIdx,
    direction,
    isFirst,
    isLast,
    goTo,
    prev,
    next,
  } = useStepNavigation({
    totalSteps: SLIDE_DECK.length,
    enableArrowKeys: false,
  });

  const exitingHostRef = useRef<HTMLDivElement>(null);
  const enteringLayerRef = useRef<HTMLDivElement>(null);
  const transitionSeqRef = useRef<number>(0);
  const pendingTransitionRef = useRef<PendingTransition | null>(null);
  const activeAnimationsRef = useRef<Animation[]>([]);

  const cleanupActiveTransition = useCallback(() => {
    for (const anim of activeAnimationsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-finished animation handles
      }
    }
    activeAnimationsRef.current = [];

    const host = exitingHostRef.current;
    if (host) {
      host.classList.remove('is-on-top');
      host.replaceChildren();
    }

    const enteringEl = enteringLayerRef.current;
    if (enteringEl) {
      enteringEl.classList.remove('is-opaque-sheet', 'has-sheet-shadow');
    }
  }, []);

  const stagePendingTransition = useCallback(
    (navDir: StepDirection) => {
      cleanupActiveTransition();
      const sourceEl = enteringLayerRef.current;
      if (!sourceEl) return;

      transitionSeqRef.current += 1;
      pendingTransitionRef.current = {
        seq: transitionSeqRef.current,
        dir: navDir,
        snapshot: createLayerSnapshot(sourceEl),
      };
    },
    [cleanupActiveTransition],
  );

  const runNavigation = useCallback(
    (navDir: StepDirection, action: () => void) => {
      stagePendingTransition(navDir);
      action();
    },
    [stagePendingTransition],
  );

  const handleGoTo = useCallback(
    (targetIdx: number) => {
      if (targetIdx === slideIdx) return;
      const navDir: StepDirection = targetIdx < slideIdx ? 'prev' : 'next';
      runNavigation(navDir, () => goTo(targetIdx));
    },
    [goTo, runNavigation, slideIdx],
  );

  const handlePrev = useCallback(() => {
    if (isFirst) return;
    runNavigation('prev', prev);
  }, [isFirst, prev, runNavigation]);

  const handleNext = useCallback(() => {
    if (isLast) return;
    runNavigation('next', next);
  }, [isLast, next, runNavigation]);

  const activeSlide = SLIDE_DECK[slideIdx] ?? SLIDE_DECK[0]!;
  const ActiveSlideComponent = activeSlide.Component;

  useLayoutEffect(() => {
    const pending = pendingTransitionRef.current;
    pendingTransitionRef.current = null;
    if (!pending) return;

    const host = exitingHostRef.current;
    const enteringEl = enteringLayerRef.current;
    if (!host || !enteringEl) return;

    const plan = buildCoverParallaxPlan(pending.dir);
    if (
      prefersReducedMotion() ||
      typeof enteringEl.animate !== 'function' ||
      typeof pending.snapshot.clone.animate !== 'function'
    ) {
      cleanupActiveTransition();
      return;
    }

    const { clone, scrollTop, scrollLeft } = pending.snapshot;
    host.replaceChildren(clone);
    clone.scrollTop = scrollTop;
    clone.scrollLeft = scrollLeft;

    if (plan.opaqueSheet) {
      clone.classList.add('is-opaque-sheet');
      enteringEl.classList.add('is-opaque-sheet');
    }

    if (!plan.enteringOnTop) {
      host.classList.add('is-on-top');
    }

    if (plan.sheetShadow) {
      if (plan.enteringOnTop) {
        enteringEl.classList.add('has-sheet-shadow');
      } else {
        clone.classList.add('has-sheet-shadow');
      }
    }

    const exitAnim = clone.animate(plan.exitingKeyframes, {
      duration: plan.durationMs,
      fill: 'forwards',
    });
    const enterAnim = enteringEl.animate(plan.enteringKeyframes, {
      duration: plan.durationMs,
      fill: 'forwards',
    });

    activeAnimationsRef.current = [exitAnim, enterAnim];
    const currentSeq = pending.seq;

    void Promise.allSettled([exitAnim.finished, enterAnim.finished]).then(() => {
      if (transitionSeqRef.current === currentSeq) {
        cleanupActiveTransition();
      }
    });
  }, [activeSlide.id, cleanupActiveTransition]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          (target instanceof HTMLElement && target.isContentEditable))
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  useEffect(() => () => cleanupActiveTransition(), [cleanupActiveTransition]);

  return (
    <section className="pres-deck" aria-label="Presentación de Sistemas Operativos">
      <DeckTopBar
        activeSlide={activeSlide}
        slideIdx={slideIdx}
        isFirst={isFirst}
        isLast={isLast}
        onGoTo={handleGoTo}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <div className={`pres-stage ${direction === 'prev' ? 'enter-prev' : 'enter-next'}`}>
        <div ref={exitingHostRef} className="pres-stage-exiting-host" aria-hidden="true" />
        <div
          key={activeSlide.id}
          ref={enteringLayerRef}
          className={`pres-stage-layer is-entering ${
            activeSlide.isSimStage ? 'is-sim-stage' : ''
          }`.trim()}
        >
          <ActiveSlideComponent onGoTo={handleGoTo} onPrev={handlePrev} />
        </div>
      </div>
    </section>
  );
}
