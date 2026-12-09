import { LuArrowLeft, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { SECTION_GROUPS, SLIDE_DECK, type SlideDefinition } from '../deckConfig';

interface DeckTopBarProps {
  activeSlide: SlideDefinition;
  slideIdx: number;
  isFirst: boolean;
  isLast: boolean;
  onGoTo: (idx: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function DeckTopBar({
  activeSlide,
  slideIdx,
  isFirst,
  isLast,
  onGoTo,
  onPrev,
  onNext,
}: DeckTopBarProps) {
  return (
    <header className="pres-topbar">
      <div className="pres-meta">
        <Link
          to="/"
          className="pres-back-link"
          aria-label="Volver al menú principal"
          title="Volver al menú principal"
        >
          <LuArrowLeft />
          <span>Menú</span>
        </Link>
        <span className="pres-chapter-tag" id="pres-chapter-tag">
          {activeSlide.chapter}
        </span>
        <h1 className="pres-slide-title" id="pres-slide-title" title={activeSlide.title}>
          {activeSlide.title}
        </h1>
      </div>

      <nav className="pres-nav" aria-label="Navegación de diapositivas">
        <div className="pres-sections-nav" role="tablist" aria-label="Índice de diapositivas">
          {SECTION_GROUPS.map((group) => {
            const items = SLIDE_DECK.map((slide, idx) => ({ slide, idx })).filter(
              (entry) => entry.slide.section === group.id,
            );
            const isGroupActive = activeSlide.section === group.id;

            return (
              <div
                key={group.id}
                className={`pres-section-group ${isGroupActive ? 'is-active' : ''}`}
              >
                <span className="pres-section-lbl">{group.label}</span>
                <div className="pres-dots-cluster">
                  {items.map(({ slide, idx }) => (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIdx}
                      title={`${idx + 1}. ${slide.title}`}
                      className={`pres-dot ${idx === slideIdx ? 'active' : ''}`}
                      onClick={() => onGoTo(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pres-nav-group">
          <button
            type="button"
            id="btn-pres-prev"
            className="btn-transport"
            disabled={isFirst}
            onClick={onPrev}
            title="Diapositiva anterior (←)"
          >
            <LuChevronLeft /> Anterior
          </button>
          <span className="pres-counter" id="pres-counter">
            {slideIdx + 1} / {SLIDE_DECK.length}
          </span>
          <button
            type="button"
            id="btn-pres-next"
            className="btn-transport btn-transport-primary"
            disabled={isLast}
            onClick={onNext}
            title="Siguiente diapositiva (→)"
          >
            Siguiente <LuChevronRight />
          </button>
        </div>
      </nav>
    </header>
  );
}
