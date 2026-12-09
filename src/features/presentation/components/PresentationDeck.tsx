import { useStepNavigation } from '@/hooks/useStepNavigation';
import { SLIDE_DECK } from '../deckConfig';
import { DeckTopBar } from './DeckTopBar';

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
    enableArrowKeys: true,
  });

  const activeSlide = SLIDE_DECK[slideIdx] ?? SLIDE_DECK[0]!;

  return (
    <section className="pres-deck" aria-label="Presentación de Sistemas Operativos">
      <DeckTopBar
        activeSlide={activeSlide}
        slideIdx={slideIdx}
        isFirst={isFirst}
        isLast={isLast}
        onGoTo={goTo}
        onPrev={prev}
        onNext={next}
      />

      <div
        className={`pres-stage ${direction === 'prev' ? 'enter-prev' : 'enter-next'} ${
          activeSlide.isSimStage ? 'is-sim-stage' : ''
        }`.trim()}
        key={activeSlide.id}
      >
        {activeSlide.render()}
      </div>
    </section>
  );
}
