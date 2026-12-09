import { LuPlay, LuRotateCcw, LuSkipForward } from 'react-icons/lu';
import { usePlayback } from '@/hooks/usePlayback';

interface DiskCell {
  phys: number;
  label: string;
  kind: 'data' | 'other' | 'index' | 'link' | 'free';
}

const CONTIGUOUS_BLOCKS: readonly DiskCell[] = [
  { phys: 0, label: 'L0', kind: 'data' },
  { phys: 1, label: 'L1', kind: 'data' },
  { phys: 2, label: 'L2', kind: 'data' },
  { phys: 3, label: 'L3', kind: 'data' },
  { phys: 4, label: 'Otro', kind: 'other' },
  { phys: 5, label: '·', kind: 'free' },
  { phys: 6, label: 'Otro', kind: 'other' },
  { phys: 7, label: '·', kind: 'free' },
  { phys: 8, label: '·', kind: 'free' },
  { phys: 9, label: '·', kind: 'free' },
  { phys: 10, label: '·', kind: 'free' },
  { phys: 11, label: '·', kind: 'free' },
];

const LINKED_BLOCKS: readonly DiskCell[] = [
  { phys: 0, label: 'L0→5', kind: 'link' },
  { phys: 1, label: '·', kind: 'free' },
  { phys: 2, label: 'L2→9', kind: 'link' },
  { phys: 3, label: '·', kind: 'free' },
  { phys: 4, label: 'Otro', kind: 'other' },
  { phys: 5, label: 'L1→2', kind: 'link' },
  { phys: 6, label: 'Otro', kind: 'other' },
  { phys: 7, label: '·', kind: 'free' },
  { phys: 8, label: '·', kind: 'free' },
  { phys: 9, label: 'L3→-1', kind: 'link' },
  { phys: 10, label: '·', kind: 'free' },
  { phys: 11, label: '·', kind: 'free' },
];

const FAT_ENTRIES = [
  { block: 0, next: '5', logical: 'L0', phaseHit: 1 },
  { block: 5, next: '2', logical: 'L1', phaseHit: 2 },
  { block: 2, next: '9', logical: 'L2', phaseHit: 3 },
  { block: 9, next: '-1', logical: 'L3', phaseHit: 99 },
] as const;

const INDEXED_BLOCKS: readonly DiskCell[] = [
  { phys: 0, label: 'L0', kind: 'data' },
  { phys: 1, label: '·', kind: 'free' },
  { phys: 2, label: 'L2', kind: 'data' },
  { phys: 3, label: 'IDX', kind: 'index' },
  { phys: 4, label: 'Otro', kind: 'other' },
  { phys: 5, label: 'L1', kind: 'data' },
  { phys: 6, label: 'Otro', kind: 'other' },
  { phys: 7, label: '·', kind: 'free' },
  { phys: 8, label: '·', kind: 'free' },
  { phys: 9, label: 'L3', kind: 'data' },
  { phys: 10, label: '·', kind: 'free' },
  { phys: 11, label: '·', kind: 'free' },
];

const INDEX_ENTRIES = [
  { slot: 0, target: '#0' },
  { slot: 1, target: '#5' },
  { slot: 2, target: '#2' },
  { slot: 3, target: '#9' },
] as const;

const CELL_KIND_CLASS: Record<DiskCell['kind'], string> = {
  index: 'is-index',
  link: 'is-link',
  data: 'is-data',
  other: 'is-other',
  free: '',
};

/**
 * Animated comparison of the 3 disk space allocation methods (Cap. 11)
 * using the unified playback hook to simulate reading logical block L = 2.
 */
export function AllocationCompareSlide() {
  const {
    stepIndex: phase,
    setStepIndex: setPhase,
    isPlaying: isRunning,
    setIsPlaying: setIsRunning,
    next: stepDemo,
    reset: resetPlayback,
  } = usePlayback({ totalSteps: 4, initialSpeed: 950 });

  const startDemo = () => {
    setPhase(1);
    setIsRunning(true);
  };

  return (
    <div className="alloc-stage-wrap">
      <div className="alloc-control-bar">
        <div className="alloc-control-info">
          <strong>Comparación paralela (mismo archivo de 4 bloques L0..L3):</strong> lectura del
          bloque lógico <code>L = 2</code> · <code>#4</code> y <code>#6</code> ocupados por otro
          archivo.
        </div>
        <div className="alloc-control-btns">
          <button
            type="button"
            id="btn-alloc-run"
            className="btn-transport btn-transport-primary"
            onClick={startDemo}
          >
            <LuPlay /> {phase === 0 ? 'Simular lectura L = 2' : 'Repetir'}
          </button>
          <button
            type="button"
            id="btn-alloc-step"
            className="btn-transport btn-transport-secondary"
            disabled={phase >= 3}
            onClick={stepDemo}
          >
            <LuSkipForward /> Paso ({phase}/3)
          </button>
          <button
            type="button"
            id="btn-alloc-reset"
            className="btn-transport btn-transport-ghost"
            disabled={phase === 0 && !isRunning}
            onClick={() => resetPlayback(0)}
          >
            <LuRotateCcw /> Reiniciar
          </button>
        </div>
      </div>

      <div className="pres-alloc-grid">
        <article className="pres-alloc-card pres-card-accent-blue">
          <div className="pres-alloc-head">
            <div>
              <h3>1. Asignación Contigua</h3>
              <span className="alloc-era-tag era-blue">Ámbito: Mainframes</span>
            </div>
            <span className="pres-pill-badge">Inicio + Largo</span>
          </div>

          <div className="alloc-dir-entry">
            <span>Entrada de directorio:</span>
            <code>inicio = #0 · longitud = 4</code>
          </div>

          <div className="pres-mini-disk" aria-label="Disco asignación contigua">
            {CONTIGUOUS_BLOCKS.map((blk) => {
              const isTargetHit = phase >= 1 && blk.phys === 2;
              return (
                <div
                  key={`contig-${blk.phys}`}
                  className={`mini-blk ${CELL_KIND_CLASS[blk.kind]} ${isTargetHit ? 'is-hit' : ''}`}
                >
                  <span className="mini-idx">#{blk.phys}</span>
                  <span>{blk.label}</span>
                </div>
              );
            })}
          </div>

          <div className="alloc-aux-box is-blocked">
            <strong>Sin espacio contiguo para crecer (L4):</strong>
            <span>
              El bloque <code>#4</code> ya pertenece a <code>Otro</code> archivo: para agregar un
              bloque habría que reubicar todo el archivo.
            </span>
          </div>

          <div className={`alloc-trace-box ${phase >= 1 ? 'is-done' : ''}`}>
            {phase === 0
              ? 'Acceso directo: dirección física = inicio (#0) + L.'
              : 'Paso 1/1: calcula #0 + 2 → lee directo Bloque #2 (acceso aleatorio O(1)).'}
          </div>

          <div className="pres-pro-con">
            <div className="pres-pro">
              <strong>Ventajas:</strong> Simple y permite <strong>acceso aleatorio</strong> directo.
            </div>
            <div className="pres-con">
              <strong>Desventajas:</strong> Desperdicia espacio (asignación dinámica) y{' '}
              <strong>los archivos no pueden crecer</strong>.
            </div>
          </div>
        </article>

        <article className="pres-alloc-card pres-card-accent-purple">
          <div className="pres-alloc-head">
            <div>
              <h3>2. Asignación Ligada / FAT</h3>
              <span className="alloc-era-tag era-purple">Ámbito: Windows (MS-DOS / FAT)</span>
            </div>
            <span className="pres-pill-badge">Lista + −1</span>
          </div>

          <div className="alloc-dir-entry">
            <span>Entrada de directorio:</span>
            <code>bloque inicial = #0</code>
          </div>

          <div className="pres-mini-disk" aria-label="Disco asignación ligada">
            {LINKED_BLOCKS.map((blk) => {
              const isVisited =
                (phase === 1 && blk.phys === 0) ||
                (phase >= 2 && (blk.phys === 0 || blk.phys === 5)) ||
                (phase >= 3 && blk.phys === 2);
              const isCurrent =
                (phase === 1 && blk.phys === 0) ||
                (phase === 2 && blk.phys === 5) ||
                (phase >= 3 && blk.phys === 2);

              return (
                <div
                  key={`linked-${blk.phys}`}
                  className={`mini-blk ${CELL_KIND_CLASS[blk.kind]} ${isVisited ? 'is-path' : ''} ${
                    isCurrent ? 'is-hit' : ''
                  }`}
                >
                  <span className="mini-idx">#{blk.phys}</span>
                  <span>{blk.label}</span>
                </div>
              );
            })}
          </div>

          <div className="alloc-aux-box">
            <strong>Tabla FAT (encadena bloques hasta −1):</strong>
            <div className="alloc-table-strip font-mono">
              {FAT_ENTRIES.map((row) => {
                const active = phase === row.phaseHit || (phase >= 3 && row.block === 2);
                const passed = phase > row.phaseHit && row.phaseHit <= 3;
                return (
                  <span
                    key={`fat-${row.block}`}
                    className={`alloc-table-cell ${active ? 'is-active' : ''} ${
                      passed ? 'is-passed' : ''
                    }`}
                  >
                    [{row.block}]→{row.next}
                  </span>
                );
              })}
            </div>
          </div>

          <div
            className={`alloc-trace-box ${phase >= 3 ? 'is-done' : phase >= 1 ? 'is-stepping' : ''}`}
          >
            {phase === 0 && 'Para llegar a L2 hay que recorrer la cadena desde el inicio (#0).'}
            {phase === 1 && 'Paso 1/3: lee #0 (L0) → siguiente puntero en FAT es #5…'}
            {phase === 2 && 'Paso 2/3: salta a #5 (L1) → siguiente puntero en FAT es #2…'}
            {phase >= 3 && 'Paso 3/3: tras 3 saltos secuenciales alcanza el Bloque #2 (L2).'}
          </div>

          <div className="pres-pro-con">
            <div className="pres-pro">
              <strong>Ventajas:</strong> Solo dirección inicial y{' '}
              <strong>no desperdicia espacio</strong> en el manejo de espacio libre.
            </div>
            <div className="pres-con">
              <strong>Desventaja:</strong> <strong>Sin acceso aleatorio</strong> eficiente (recorre
              punteros: <code>DL / 511</code> en bloques de 512 palabras).
            </div>
          </div>
        </article>

        <article className="pres-alloc-card pres-card-accent-amber">
          <div className="pres-alloc-head">
            <div>
              <h3>3. Asignación Indexada (Inodos)</h3>
              <span className="alloc-era-tag era-amber">Ámbito: UNIX</span>
            </div>
            <span className="pres-pill-badge">Bloque Índice</span>
          </div>

          <div className="alloc-dir-entry">
            <span>Entrada de directorio / Inodo:</span>
            <code>bloque índice = #3</code>
          </div>

          <div className="pres-mini-disk" aria-label="Disco asignación indexada">
            {INDEXED_BLOCKS.map((blk) => {
              const isIndexStep = phase >= 1 && blk.kind === 'index';
              const isTargetHit = phase >= 2 && blk.phys === 2;
              return (
                <div
                  key={`idx-${blk.phys}`}
                  className={`mini-blk ${CELL_KIND_CLASS[blk.kind]} ${
                    isIndexStep && phase === 1 ? 'is-hit' : ''
                  } ${isIndexStep && phase >= 2 ? 'is-path' : ''} ${isTargetHit ? 'is-hit' : ''}`}
                >
                  <span className="mini-idx">#{blk.phys}</span>
                  <span>{blk.label}</span>
                </div>
              );
            })}
          </div>

          <div className="alloc-aux-box">
            <strong>Bloque Índice #3 (junta todos los punteros):</strong>
            <div className="alloc-table-strip font-mono">
              {INDEX_ENTRIES.map((entry) => {
                const active = phase >= 1 && entry.slot === 2;
                return (
                  <span
                    key={`idx-ent-${entry.slot}`}
                    className={`alloc-table-cell ${active ? 'is-active' : ''}`}
                  >
                    [{entry.slot}]→{entry.target}
                  </span>
                );
              })}
            </div>
          </div>

          <div
            className={`alloc-trace-box ${phase >= 2 ? 'is-done' : phase === 1 ? 'is-stepping' : ''}`}
          >
            {phase === 0 &&
              'Fórmulas (bloques de 512 palabras): DL/512 · DL/(512×511) · DL/(512×512).'}
            {phase === 1 && 'Paso 1/2: consulta Bloque Índice #3 → entrada [2] apunta a #2…'}
            {phase >= 2 &&
              'Paso 2/2: salta directo a #2 (acceso aleatorio y crecimiento dinámico).'}
          </div>

          <div className="pres-pro-con">
            <div className="pres-pro">
              <strong>Ventajas:</strong> Acceso aleatorio y crecimiento dinámico de archivos sin
              reubicarlos.
            </div>
            <div className="pres-con">
              <strong>Desventaja:</strong> <strong>Sobrecarga del bloque índice</strong> (espacio
              extra para almacenar punteros).
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
