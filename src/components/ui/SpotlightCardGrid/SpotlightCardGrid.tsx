import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import './SpotlightCardGrid.css';

export interface SpotlightCardItem {
  id: string;
  title: string;
  path: string;
  icon: React.ReactNode;
  tag: string;
  description: string;
  accentClass?: string;
  accentColor?: string;
  actionLabel?: string;
}

export interface SpotlightCardGridProps {
  items: readonly SpotlightCardItem[];
  actionLabel?: string;
  columns?: number;
}

const DEFAULT_ACCENTS: Record<string, string> = {
  'pad-presentation': '#f59e0b',
  'pad-inodes': '#38bdf8',
  'pad-processes': '#a855f7',
  'pad-terminal': '#10b981',
};

/**
 * Interactive card grid with a spring-physics sliding backdrop highlight that tracks
 * the hovered or focused card index.
 */
export function SpotlightCardGrid({
  items,
  actionLabel = 'Ingresar a la simulación',
  columns,
}: SpotlightCardGridProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lastIndex, setLastIndex] = useState<number>(0);

  const cols = Math.max(1, columns ?? items.length);
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const activeIndex = hoveredIndex !== null ? hoveredIndex : lastIndex;
  const activeCol = activeIndex % cols;
  const activeRow = Math.floor(activeIndex / cols);
  const shadowX = activeCol === 0 ? '0px' : `calc(${activeCol} * (100% + var(--pad-grid-gap)))`;
  const shadowY =
    activeRow === 0 ? '-8px' : `calc(${activeRow} * (100% + var(--pad-grid-gap)) - 8px)`;
  const shadowMobileY =
    activeIndex === 0 ? '0px' : `calc(${activeIndex} * (100% + var(--pad-grid-gap)))`;
  const isVisible = hoveredIndex !== null;
  const activeItem = items[activeIndex];
  const activeAccent =
    activeItem?.accentColor ??
    (activeItem?.accentClass ? DEFAULT_ACCENTS[activeItem.accentClass] : undefined) ??
    '#38bdf8';

  return (
    <div className="home-pads-container">
      <div
        className={`home-pads-grid ${rows > 1 ? 'is-matrix' : ''}`.trim()}
        style={
          {
            '--cols': cols,
            '--rows': rows,
            '--count': items.length,
            '--grid-rows': rows > 1 ? `repeat(${rows}, minmax(0, 1fr))` : 'minmax(0, 1fr)',
            '--grid-max-width': cols === 2 ? '1180px' : '1540px',
          } as React.CSSProperties
        }
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <div
          style={
            {
              '--shadow-x': shadowX,
              '--shadow-y': shadowY,
              '--shadow-mobile-y': shadowMobileY,
              '--shadow-accent': activeAccent,
            } as React.CSSProperties
          }
          className={`pads-sliding-shadow pos-${activeIndex} ${
            isVisible ? 'is-visible' : 'is-hidden'
          }`}
          aria-hidden="true"
          data-testid="spotlight-sliding-shadow"
        />

        {items.map((item, idx) => {
          const itemAccent =
            item.accentColor ??
            (item.accentClass ? DEFAULT_ACCENTS[item.accentClass] : undefined) ??
            '#38bdf8';

          return (
            <Link
              key={item.id}
              to={item.path}
              style={
                item.accentColor
                  ? ({
                      '--pad-accent': itemAccent,
                      '--pad-accent-bg': `${itemAccent}1f`,
                      '--pad-accent-border': `${itemAccent}59`,
                      '--pad-glow': `${itemAccent}4d`,
                    } as React.CSSProperties)
                  : undefined
              }
              className={`huge-sim-pad ${item.accentClass ?? ''} ${
                hoveredIndex === idx ? 'is-hovered' : ''
              }`.trim()}
              id={`pad-${item.id}`}
              onMouseEnter={() => {
                setHoveredIndex(idx);
                setLastIndex(idx);
              }}
              onFocus={() => {
                setHoveredIndex(idx);
                setLastIndex(idx);
              }}
              onBlur={() => setHoveredIndex(null)}
            >
              <div className="pad-top-tag">{item.tag}</div>

              <div className="pad-icon-wrapper">{item.icon}</div>

              <h2 className="pad-title">{item.title}</h2>

              <p className="pad-desc">{item.description}</p>

              <div className="pad-action">
                <span>{item.actionLabel ?? actionLabel}</span>
                <LuArrowRight className="pad-arrow" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
