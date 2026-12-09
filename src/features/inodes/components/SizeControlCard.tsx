import { LuPlus, LuSlidersHorizontal, LuTrash2 } from 'react-icons/lu';
import { SIZE_PRESETS, type SizeUnit } from '@/features/inodes/hooks/useInodeExplorer';
import { MAX_DATA_BLOCKS, PTRS_PER_BLOCK } from '@/features/inodes/model/blockMap';
import { logSliderToValue, valueToLogSlider } from '@/utils/range';

const SLIDER_STEPS = 1000;
const sliderToBlocks = (s: number) => logSliderToValue(s, MAX_DATA_BLOCKS, SLIDER_STEPS);
const blocksToSlider = (b: number) => valueToLogSlider(b, MAX_DATA_BLOCKS, SLIDER_STEPS);

interface SizeControlCardProps {
  dataBlocks: number;
  sizeInput: string;
  sizeUnit: SizeUnit;
  onSizeInputChange: (val: string) => void;
  onSizeUnitChange: (unit: SizeUnit) => void;
  onApplyTypedSize: () => void;
  onResize: (blocks: number) => void;
}

export function SizeControlCard({
  dataBlocks,
  sizeInput,
  sizeUnit,
  onSizeInputChange,
  onSizeUnitChange,
  onApplyTypedSize,
  onResize,
}: SizeControlCardProps) {
  return (
    <section className="side-card control-card">
      <div className="card-header-row">
        <div className="card-title-wrap">
          <LuSlidersHorizontal className="card-icon" />
          <h4>Control de Tamaño</h4>
        </div>
      </div>

      <div className="quick-actions-bar">
        <button
          type="button"
          className="btn-quick-load btn-quick-primary"
          onClick={() => onResize(dataBlocks + 1)}
          disabled={dataBlocks >= MAX_DATA_BLOCKS}
          title="Escribir 1 bloque de datos de 4 KB"
          aria-label="+1 Bloque (4 KB)"
        >
          <LuPlus /> +4 KB
        </button>
        <button
          type="button"
          className="btn-quick-load"
          onClick={() => onResize(dataBlocks + PTRS_PER_BLOCK)}
          disabled={dataBlocks >= MAX_DATA_BLOCKS}
          title="Escribir 1.024 bloques de datos (4 MB)"
          aria-label="+1,024 Bloques (4 MB)"
        >
          <LuPlus /> +4 MB
        </button>
        <button
          type="button"
          className="btn-quick-load btn-quick-danger"
          onClick={() => onResize(0)}
          disabled={dataBlocks === 0}
          title="Vaciar archivo (0 bytes)"
          aria-label="Vaciar (0 B)"
        >
          <LuTrash2 /> Vaciar
        </button>
      </div>

      <form
        className="typed-size-row"
        onSubmit={(e) => {
          e.preventDefault();
          onApplyTypedSize();
        }}
      >
        <label htmlFor="typed-size-input" className="typed-size-label">
          Fijar tamaño:
        </label>
        <input
          type="text"
          id="typed-size-input"
          className="typed-size-input"
          placeholder="ej: 100"
          value={sizeInput}
          onChange={(e) => onSizeInputChange(e.target.value)}
        />
        <select
          className="typed-size-unit"
          value={sizeUnit}
          onChange={(e) => onSizeUnitChange(e.target.value as SizeUnit)}
          aria-label="Unidad de tamaño"
        >
          <option value="KB">KB</option>
          <option value="MB">MB</option>
          <option value="GB">GB</option>
          <option value="TB">TB</option>
        </select>
        <button type="submit" className="btn-typed-size-apply">
          Aplicar
        </button>
      </form>

      <div className="slider-control-box">
        <input
          type="range"
          className="log-size-slider"
          min={0}
          max={SLIDER_STEPS}
          value={blocksToSlider(dataBlocks)}
          onChange={(e) => onResize(sliderToBlocks(Number(e.target.value)))}
          aria-label="Control deslizante logarítmico de tamaño de archivo"
        />
        <div className="slider-ticks">
          <span>0 B</span>
          <span>48 KB</span>
          <span>4 MB</span>
          <span>4 GB</span>
          <span>4 TB</span>
        </div>
      </div>

      <div className="presets-container-box">
        <div className="presets-grid">
          {SIZE_PRESETS.map((p) => {
            const isActive = dataBlocks === p.blocks;
            return (
              <button
                key={p.label}
                type="button"
                className={`btn-preset-chip ${isActive ? 'is-active' : ''}`}
                onClick={() => onResize(p.blocks)}
                title={p.hint}
                aria-label={`${p.label} - ${p.hint}`}
              >
                <span className="preset-name">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
