import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LuArrowRight,
  LuFileCode,
  LuFileText,
  LuHash,
  LuInfo,
  LuLayers,
  LuPlus,
  LuRoute,
  LuSlidersHorizontal,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import {
  BlockDiagram,
  type DiagramTab,
} from '../components/features/simulations/inodes/BlockDiagram';
import {
  BlockCountDiagram,
  FcbIdentityDiagram,
  OwnersDiagram,
  SizeDiagram,
  TimestampsDiagram,
} from '../components/features/simulations/inodes/MetaFieldDiagrams';
import { ModeDiagram } from '../components/features/simulations/inodes/ModeDiagram';
import {
  BLOCK_SIZE,
  BRANCHES,
  BRANCH_FIRST_LOGICAL,
  BRANCH_SLOT,
  BlockMap,
  type Branch,
  DIRECT_COUNT,
  MAX_DATA_BLOCKS,
  PTRS_PER_BLOCK,
  blocksForBytes,
} from '../features/simulations/inodes/blockMap';
import { fmt, fmtHex, formatBytes } from '../utils/format';
import { logSliderToValue, valueToLogSlider } from '../utils/range';

const BASE_INODE_METADATA = {
  inode_number: 24581,
  filename: 'documento.dat',
  mode_octal: '0644',
  mode_full_octal: '0100644',
  mode_str: '-rw-r--r--',
  user: 'ubuntu:ubuntu (1000:1000)',
  atime: '2026-11-10 12:45:02 UTC',
  mtime: '2026-11-10 12:48:30 UTC',
  ctime: '2026-11-10 12:48:30 UTC',
} as const;

interface InodeMetaItem {
  id: string;
  name: string;
  fieldName: string;
  techField: string;
  value: string;
  summary: string;
  kernelRole: string;
  command: string;
}

const BRANCH_NAME: Record<Branch, string> = {
  simple: 'Ind. Simple [12]',
  double: 'Ind. Doble [13]',
  triple: 'Ind. Triple [14]',
};

const UNITS = { KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 } as const;
type Unit = keyof typeof UNITS;

const SLIDER_STEPS = 1000;
const sliderToBlocks = (s: number) => logSliderToValue(s, MAX_DATA_BLOCKS, SLIDER_STEPS);
const blocksToSlider = (b: number) => valueToLogSlider(b, MAX_DATA_BLOCKS, SLIDER_STEPS);

const PRESETS: { label: string; hint: string; blocks: number }[] = [
  { label: '48 KB', hint: 'Llena los 12 directos', blocks: DIRECT_COUNT },
  { label: '52 KB', hint: 'Primer bloque indirecto simple', blocks: DIRECT_COUNT + 1 },
  {
    label: '4 MB+',
    hint: '4 MB + 48 KB · Llena el indirecto simple',
    blocks: BRANCH_FIRST_LOGICAL.double,
  },
  { label: '100 MB', hint: 'Dentro del indirecto doble', blocks: blocksForBytes(100 * UNITS.MB) },
  { label: '≈ 4 GB', hint: 'Llena el indirecto doble', blocks: BRANCH_FIRST_LOGICAL.triple },
  { label: '10 GB', hint: 'Entra al indirecto triple', blocks: blocksForBytes(10 * UNITS.GB) },
  { label: '≈ 4 TB', hint: 'Máximo · Los tres niveles llenos', blocks: MAX_DATA_BLOCKS },
];

export function InodesPage() {
  const [dataBlocks, setDataBlocks] = useState<number>(0);
  const [selectedLogical, setSelectedLogical] = useState<number | null>(null);
  const [logicalInput, setLogicalInput] = useState<string>('0');
  const [viewMode, setViewMode] = useState<'pointers' | 'metadata'>('pointers');
  const [diagramTab, setDiagramTab] = useState<DiagramTab>('all');
  const [selectedMeta, setSelectedMeta] = useState<InodeMetaItem | null>(null);
  const [sizeInput, setSizeInput] = useState<string>('');
  const [sizeUnit, setSizeUnit] = useState<Unit>('MB');

  const map = useMemo(() => new BlockMap(1234), []);

  // Close explanation modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMeta(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sizeBytes = dataBlocks * BLOCK_SIZE;
  const totalBlocks = useMemo(() => map.totalBlocks(dataBlocks), [map, dataBlocks]);
  const indexBlocks = useMemo(() => map.indexBlocks(dataBlocks), [map, dataBlocks]);

  const metadata = useMemo(() => {
    return {
      ...BASE_INODE_METADATA,
      size_bytes: sizeBytes,
      size_formatted: formatBytes(sizeBytes),
    };
  }, [sizeBytes]);

  const resolution = useMemo(
    () =>
      selectedLogical !== null && selectedLogical < dataBlocks
        ? map.resolve(selectedLogical)
        : null,
    [map, selectedLogical, dataBlocks],
  );

  const calcDetails = useMemo(() => {
    if (!resolution) return null;
    const L = resolution.logical;
    if (resolution.route === 'direct') {
      return {
        title: 'Direccionamiento Directo',
        desc: `0 ≤ L < 12`,
        offsetMath: `i_block[${L}] (sin bloques de índice)`,
      };
    }
    if (resolution.route === 'simple') {
      const N = L - 12;
      return {
        title: 'Ind. Simple (1 nivel)',
        desc: `N = L − 12 = ${fmt(N)}`,
        offsetMath: `N1 = [${fmt(N)}] en tabla de i_block[12]`,
      };
    }
    if (resolution.route === 'double') {
      const N = L - 1036;
      const n1 = Math.floor(N / 1024);
      const n2 = N % 1024;
      return {
        title: 'Ind. Doble (2 niveles)',
        desc: `N = L − 1.036 = ${fmt(N)}`,
        offsetMath: `N1 = ⌊${fmt(N)} / 1024⌋ = [${n1}]  │  N2 = ${fmt(N)} % 1024 = [${n2}]`,
      };
    }
    const N = L - 1049612;
    const n1 = Math.floor(N / (1024 * 1024));
    const rem = N % (1024 * 1024);
    const n2 = Math.floor(rem / 1024);
    const n3 = rem % 1024;
    return {
      title: 'Ind. Triple (3 niveles)',
      desc: `N = L − 1.049.612 = ${fmt(N)}`,
      offsetMath: `N1 = [${n1}] (÷1024²) │ N2 = [${n2}] (÷1024) │ N3 = [${n3}] (%1024)`,
    };
  }, [resolution]);

  /** Select a logical block */
  const selectLogical = useCallback((logical: number | null, blocks: number) => {
    if (logical === null || blocks === 0) {
      setSelectedLogical(null);
      setLogicalInput('0');
      return;
    }
    const clamped = Math.max(0, Math.min(blocks - 1, logical));
    setSelectedLogical(clamped);
    setLogicalInput(String(clamped));
  }, []);

  /** Resize the file; the selection follows the last written block. */
  const resize = useCallback(
    (blocks: number) => {
      const next = Math.max(0, Math.min(MAX_DATA_BLOCKS, Math.round(blocks)));
      setDataBlocks(next);
      selectLogical(next > 0 ? next - 1 : null, next);
    },
    [selectLogical],
  );

  const applyTypedSize = () => {
    const value = parseFloat(sizeInput.replace(',', '.'));
    if (Number.isFinite(value) && value >= 0) {
      resize(blocksForBytes(value * UNITS[sizeUnit]));
      setSizeInput('');
    }
  };

  // Metadata items aligned with Silberschatz Cap. 11 (FCB & UNIX combined-scheme inode diagram)
  const metaItems: InodeMetaItem[] = useMemo(() => {
    const blocksWord = totalBlocks === 1 ? 'bloque' : 'bloques';
    const dataWord = dataBlocks === 1 ? 'dato' : 'datos';
    const indexWord = indexBlocks === 1 ? 'índice' : 'índices';

    return [
      {
        id: 'fcb_dir',
        name: 'Identidad FCB',
        fieldName: 'inodo / fcb',
        techField: 'FCB · Estructura de Control de Archivo',
        value: `Inodo #${metadata.inode_number}`,
        summary: `El nombre reside en el directorio (${metadata.filename})`,
        kernelRole:
          'Al invocar open(), el sistema operativo localiza la entrada en el directorio para resolver el número de inodo, carga el FCB en la tabla global de archivos abiertos en memoria (system-wide open-file table) y crea el descriptor en la tabla de archivos abiertos por proceso (per-process open-file table).',
        command: 'ls -i documento.dat',
      },
      {
        id: 'mode',
        name: 'Permisos y ACL',
        fieldName: 'mode',
        techField: 'mode (Permisos / ACL · st_mode)',
        value: `${metadata.mode_str} · ${metadata.mode_octal}`,
        summary: `Tipo regular (${metadata.mode_full_octal}) + rwx + ACL`,
        kernelRole:
          'Cada vez que un proceso intenta abrir el archivo mediante open(), el sistema operativo verifica estos permisos y las ACL asociadas contra la identidad del proceso para autorizar o denegar el acceso.',
        command: 'chmod 644 documento.dat',
      },
      {
        id: 'owners',
        name: 'Propietario y grupo',
        fieldName: 'owners (2)',
        techField: 'owners (2) · UID / GID',
        value: metadata.user,
        summary: 'owners (2): dueño y grupo del archivo',
        kernelRole:
          'El sistema operativo compara el UID y GID del proceso solicitante contra estos dos campos del FCB para determinar qué permisos le corresponden.',
        command: 'chown ubuntu:ubuntu documento.dat',
      },
      {
        id: 'timestamps',
        name: 'Timestamps (3)',
        fieldName: 'timestamps (3)',
        techField: 'timestamps (3) · Creación/Cambio, Acceso, Escritura',
        value: 'atime · mtime · ctime',
        summary: '3 marcas de tiempo del FCB',
        kernelRole:
          'El sistema operativo actualiza automáticamente estas marcas al leer, escribir o modificar atributos del archivo, permitiendo auditar su uso y controlar cambios.',
        command: 'stat documento.dat',
      },
      {
        id: 'size',
        name: 'Tamaño lógico',
        fieldName: 'size',
        techField: 'size · Longitud en bytes',
        value: `${metadata.size_formatted} (${metadata.size_bytes.toLocaleString('es-AR')} B)`,
        summary: 'Longitud exacta de datos escritos',
        kernelRole:
          'Permite al sistema operativo determinar dónde terminan los datos válidos dentro del último bloque de 4 KB asignado.',
        command: 'ls -lh documento.dat',
      },
      {
        id: 'blocks',
        name: 'Bloques en disco (4 KB)',
        fieldName: 'block count',
        techField: 'block count · Datos + Índices',
        value: `${fmt(totalBlocks)} ${blocksWord} (${fmt(dataBlocks)} ${dataWord} · ${fmt(indexBlocks)} ${indexWord})`,
        summary: 'Sin frag. externa · índices = overhead',
        kernelRole:
          'El sistema operativo utiliza este contador para medir el consumo de almacenamiento físico real (distinguiéndolo del tamaño lógico en archivos dispersos o sparse files), verificar cuotas de disco por usuario/grupo (disk quotas), alimentar herramientas como du y stat, y saber cuántos bloques debe recuperar al desasignar o borrar el archivo.',
        command: 'ls -sh documento.dat',
      },
    ];
  }, [metadata, totalBlocks, dataBlocks, indexBlocks]);

  return (
    <div className="inode-simulation-fullscreen">
      {/* Barra superior compacta: relación Directorio -> Inodo + resumen único */}
      <section className="inode-loading-toolbar" aria-label="Información del archivo e inodo">
        <div className="toolbar-identity">
          <span className="toolbar-dir-tag">
            Directorio: <strong>{metadata.filename}</strong>
          </span>
          <LuArrowRight className="toolbar-arrow" aria-hidden="true" />
          <span className="toolbar-inode-tag">
            <LuFileCode /> Inodo #{metadata.inode_number}
          </span>
        </div>

        <div className="toolbar-metrics">
          <span className="toolbar-size-summary">
            <strong>{metadata.size_formatted}</strong> · {fmt(dataBlocks)} datos +{' '}
            {fmt(indexBlocks)} {indexBlocks === 1 ? 'índice' : 'índices'}
          </span>
          <span
            className="toolbar-env-hint"
            title="SO de referencia: Ubuntu 24.04 LTS · Kernel 6.8 (Ext4 con mapeo indirecto clásico · bloques de 4 KB · punteros de 32 bits = 1.024 por bloque)"
          >
            UNIX / Ext4 · 4 KB
          </span>
        </div>
      </section>

      {/* Grid principal de la simulación: 3 columnas */}
      <div className="simulation-grid">
        {/* Columna 1: Inodo físico (Punteros de direccionamiento vs Metadatos FCB) */}
        <div className="inode-column">
          <div className="inode-card" id="inode-card">
            <div className="inode-header inode-header-compact">
              <div className="inode-header-title">
                <LuFileCode className="inode-icon" />
                <span className="inode-id">Inodo #{metadata.inode_number}</span>
              </div>
              <span className="inode-meta">FCB</span>
            </div>

            {/* Switch de modo de vista del inodo */}
            <div className="inode-view-switch" role="group" aria-label="Modo de vista del inodo">
              <button
                type="button"
                className={`btn-inode-switch ${viewMode === 'pointers' ? 'active' : ''}`}
                onClick={() => setViewMode('pointers')}
              >
                <LuLayers /> Punteros [0..14]
              </button>
              <button
                type="button"
                className={`btn-inode-switch ${viewMode === 'metadata' ? 'active' : ''}`}
                onClick={() => setViewMode('metadata')}
              >
                <LuFileText /> Metadatos (FCB)
              </button>
            </div>

            {/* Vista 1: Punteros de direccionamiento apilados */}
            {viewMode === 'pointers' && (
              <div className="inode-pointers-list inode-stack-wrapper">
                {Array.from({ length: DIRECT_COUNT }, (_, i) => {
                  const isAllocated = i < dataBlocks;
                  const isActive = resolution?.route === 'direct' && resolution.slot === i;
                  const phys = isAllocated ? map.directPhysical(i) : null;

                  return (
                    <div
                      key={`direct-${i}`}
                      className={`inode-stack-block pointer-item direct ${
                        isAllocated ? 'stack-direct' : 'stack-empty pointer-empty'
                      } ${isActive ? 'active-pointer' : ''}`}
                      id={`ptr-direct-${i}`}
                      title={
                        isAllocated
                          ? `Directo [${i}]: Bloque lógico ${i} ➜ Físico ${fmtHex(phys!)} (#${fmt(phys!)})`
                          : `Directo [${i}]: Sin asignar (NULL)`
                      }
                      onClick={() => {
                        if (isAllocated) {
                          selectLogical(i, dataBlocks);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (isAllocated && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          selectLogical(i, dataBlocks);
                        }
                      }}
                      role={isAllocated ? 'button' : undefined}
                      tabIndex={isAllocated ? 0 : undefined}
                    >
                      <span className="stack-title ptr-title">Directo [{i}]</span>
                      <span className="ptr-arrow">
                        <LuArrowRight className="icon-arrow" />
                      </span>
                      <span className="stack-target ptr-target font-mono">
                        {isAllocated ? fmtHex(phys!) : 'NULL'}
                      </span>
                    </div>
                  );
                })}

                <div className="inode-pointers-divider" role="separator">
                  <span>Indirectos [12..14]</span>
                </div>

                {/* Indirect Branches (Simple, Double, Triple) */}
                {BRANCHES.map((b) => {
                  const isAllocated = map.isBranchAllocated(b, dataBlocks);
                  const isActive = resolution?.route === b;
                  const slot = BRANCH_SLOT[b];
                  const node = map.node({ branch: b, path: [] });

                  return (
                    <div
                      key={`branch-ptr-${b}`}
                      className={`inode-stack-block pointer-item indirect-${slot - 11} ${
                        isAllocated ? `stack-indirect-${slot - 11}` : 'stack-empty pointer-empty'
                      } ${isActive ? 'active-pointer' : ''}`}
                      id={`ptr-indirect-${slot - 11}`}
                      title={
                        isAllocated
                          ? `${BRANCH_NAME[b]}: Raíz en ${fmtHex(node.physical)} (#${fmt(node.physical)}). Clic para seleccionar primer bloque.`
                          : `${BRANCH_NAME[b]}: Sin asignar (NULL).`
                      }
                      onClick={() => {
                        if (isAllocated) {
                          selectLogical(node.firstLogical, dataBlocks);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (isAllocated && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          selectLogical(node.firstLogical, dataBlocks);
                        }
                      }}
                      role={isAllocated ? 'button' : undefined}
                      tabIndex={isAllocated ? 0 : undefined}
                    >
                      <span className="stack-title ptr-title">{BRANCH_NAME[b]}</span>
                      <span className="ptr-arrow">
                        <LuArrowRight className="icon-arrow" />
                      </span>
                      <span className="stack-target ptr-target font-mono">
                        {isAllocated ? fmtHex(node.physical) : 'NULL'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Vista 2: Metadatos del FCB apilados en tarjetas legibles */}
            {viewMode === 'metadata' && (
              <div className="inode-meta-list">
                <div className="meta-list-hint">
                  <LuInfo />
                  <span>Clic en un campo para ver su rol en el FCB</span>
                </div>
                {metaItems.map((item) => (
                  <div
                    key={item.id}
                    className="meta-friendly-item"
                    onClick={() => setSelectedMeta(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedMeta(item);
                      }
                    }}
                    title={`Clic para ver explicación de ${item.name}`}
                  >
                    <div className="meta-item-top">
                      <span className="meta-title-friendly">{item.name}</span>
                      <LuInfo className="meta-click-icon" aria-hidden="true" />
                    </div>
                    <div className="meta-value-line font-mono">{item.value}</div>
                    <div className="meta-summary-line">{item.summary}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Columna 2: Diagrama de Bloques y Punteros */}
        <div className="disk-column">
          <BlockDiagram
            map={map}
            dataBlocks={dataBlocks}
            selectedLogical={selectedLogical}
            onSelectLogical={(l) => selectLogical(l, dataBlocks)}
            tab={diagramTab}
            onTabChange={setDiagramTab}
            onQuickResize={resize}
          />
        </div>

        {/* Columna 3: Controles compactos e Inspección de Bloque Lógico */}
        <div className="side-column">
          {/* Card 1: Control de Tamaño del Archivo */}
          <section className="side-card control-card">
            <div className="card-header-row">
              <div className="card-title-wrap">
                <LuSlidersHorizontal className="card-icon" />
                <h4>Control de Tamaño</h4>
              </div>
            </div>

            {/* Botones de incremento rápido */}
            <div className="quick-actions-bar">
              <button
                type="button"
                className="btn-quick-load btn-quick-primary"
                onClick={() => resize(dataBlocks + 1)}
                disabled={dataBlocks >= MAX_DATA_BLOCKS}
                title="Escribir 1 bloque de datos de 4 KB"
                aria-label="+1 Bloque (4 KB)"
              >
                <LuPlus /> +4 KB
              </button>
              <button
                type="button"
                className="btn-quick-load"
                onClick={() => resize(dataBlocks + PTRS_PER_BLOCK)}
                disabled={dataBlocks >= MAX_DATA_BLOCKS}
                title="Escribir 1.024 bloques de datos (4 MB)"
                aria-label="+1,024 Bloques (4 MB)"
              >
                <LuPlus /> +4 MB
              </button>
              <button
                type="button"
                className="btn-quick-load btn-quick-danger"
                onClick={() => resize(0)}
                disabled={dataBlocks === 0}
                title="Vaciar archivo (0 bytes)"
                aria-label="Vaciar (0 B)"
              >
                <LuTrash2 /> Vaciar
              </button>
            </div>

            {/* Tamaño tipeado con selector de unidad */}
            <form
              className="typed-size-row"
              onSubmit={(e) => {
                e.preventDefault();
                applyTypedSize();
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
                onChange={(e) => setSizeInput(e.target.value)}
              />
              <select
                className="typed-size-unit"
                value={sizeUnit}
                onChange={(e) => setSizeUnit(e.target.value as Unit)}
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

            {/* Slider logarítmico (0 B hasta ~4 TB) */}
            <div className="slider-control-box">
              <input
                type="range"
                className="log-size-slider"
                min={0}
                max={SLIDER_STEPS}
                value={blocksToSlider(dataBlocks)}
                onChange={(e) => resize(sliderToBlocks(Number(e.target.value)))}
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

            {/* Presets compactos de límites de direccionamiento */}
            <div className="presets-container-box">
              <div className="presets-grid">
                {PRESETS.map((p) => {
                  const isActive = dataBlocks === p.blocks;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      className={`btn-preset-chip ${isActive ? 'is-active' : ''}`}
                      onClick={() => resize(p.blocks)}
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

          {/* Card 2: Inspector de Posición Lógica y Traducción de Dirección */}
          <section className="side-card inspect-card">
            <div className="card-header-row">
              <div className="card-title-wrap">
                <LuRoute className="card-icon" />
                <h4 className="inspect-route-title">
                  {resolution ? calcDetails?.title : 'Direccionamiento'}
                </h4>
              </div>
            </div>

            {/* Selector de posición lógica */}
            <div className="logical-search-panel">
              <div className="search-panel-top">
                <label htmlFor="logical-block-search" className="search-label">
                  <LuHash className="label-icon" />
                  <span>Bloque lógico (L)</span>
                </label>
                <span className="search-range-pill">
                  0 .. {dataBlocks > 0 ? fmt(dataBlocks - 1) : 0}
                </span>
              </div>

              <div className="search-input-group">
                <button
                  type="button"
                  className="btn-stepper btn-stepper-dec"
                  onClick={() => selectLogical(Math.max(0, (selectedLogical ?? 0) - 1), dataBlocks)}
                  disabled={dataBlocks === 0 || (selectedLogical ?? 0) <= 0}
                  aria-label="Bloque anterior"
                  title="Bloque lógico anterior (L - 1)"
                >
                  ◀
                </button>
                <div className="search-input-field">
                  <span className="input-prefix font-mono">L =</span>
                  <input
                    type="number"
                    id="logical-block-search"
                    min={0}
                    max={Math.max(0, dataBlocks - 1)}
                    value={dataBlocks === 0 ? '0' : logicalInput}
                    disabled={dataBlocks === 0}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setLogicalInput(raw);
                      if (raw.trim() !== '') {
                        const val = parseInt(raw, 10);
                        if (!Number.isNaN(val)) {
                          const clamped = Math.max(0, Math.min(dataBlocks - 1, val));
                          setSelectedLogical(clamped);
                        }
                      }
                    }}
                    onBlur={() => {
                      setLogicalInput(String(selectedLogical ?? 0));
                    }}
                    placeholder="0"
                  />
                </div>
                <button
                  type="button"
                  className="btn-stepper btn-stepper-inc"
                  onClick={() =>
                    selectLogical(Math.min(dataBlocks - 1, (selectedLogical ?? 0) + 1), dataBlocks)
                  }
                  disabled={dataBlocks === 0 || (selectedLogical ?? 0) >= dataBlocks - 1}
                  aria-label="Bloque siguiente"
                  title="Bloque lógico siguiente (L + 1)"
                >
                  ▶
                </button>
              </div>
            </div>

            {/* Desglose compacto de cálculo y traducción */}
            {resolution ? (
              <div className="resolution-details-box">
                {/* Fórmula matemática única y clara */}
                <div className="resolution-formula-box">
                  <div className="formula-header">
                    <span className="formula-lbl">Fórmula de direccionamiento:</span>
                    <span className="formula-offset-tag">{calcDetails?.desc}</span>
                  </div>
                  {calcDetails?.offsetMath && (
                    <code className="formula-code">{calcDetails.offsetMath}</code>
                  )}
                </div>

                {/* Resumen compacto de saltos (1 línea por paso) */}
                <div className="resolution-hops-list">
                  <div className="hop-row hop-inode">
                    <span className="hop-tag">Inodo</span>
                    <span className="hop-addr font-mono">i_block[{resolution.slot}]</span>
                    <span className="hop-meta">en RAM</span>
                  </div>

                  {resolution.hops.map((h, i) => (
                    <div key={`res-hop-step-${i}`} className="hop-row hop-index">
                      <span className="hop-tag">{h.level}</span>
                      <span className="hop-addr font-mono">{fmtHex(h.physical)}</span>
                      <span className="hop-meta font-mono">[{fmt(h.entry)}]</span>
                    </div>
                  ))}

                  <div className="hop-row hop-data">
                    <span className="hop-tag">Datos</span>
                    <span className="hop-addr font-mono">{fmtHex(resolution.dataPhysical)}</span>
                    <span className="hop-meta font-mono">
                      {formatBytes(resolution.logical * BLOCK_SIZE)}
                    </span>
                  </div>
                </div>

                <div className="resolution-footer-row">
                  <span className="cache-footnote">
                    * Índices frecuentes residen en buffer/page cache.
                  </span>
                  <button
                    type="button"
                    className="btn-open-path-tab"
                    onClick={() => setDiagramTab('path')}
                  >
                    Ver ruta
                  </button>
                </div>
              </div>
            ) : (
              <p className="resolution-empty-text">
                {dataBlocks === 0
                  ? 'Archivo vacío (0 B). Agregá bloques para inspeccionar la traducción.'
                  : 'Seleccioná un bloque en el diagrama o ingresá L arriba.'}
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Modal explicativo de metadatos del FCB */}
      {selectedMeta && (
        <div className="inode-meta-modal-backdrop" id="meta-explanation-modal">
          <button
            type="button"
            className="modal-backdrop-dismiss"
            onClick={() => setSelectedMeta(null)}
            aria-label="Cerrar modal"
          />
          <div
            className="inode-meta-modal-card modal-mode-wide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="meta-modal-title"
          >
            <div className="inode-meta-modal-header">
              <div className="modal-title-group">
                <LuInfo className="modal-title-icon" />
                <div>
                  <h3 id="meta-modal-title">{selectedMeta.name}</h3>
                  <span className="modal-tech-tag">{selectedMeta.techField}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setSelectedMeta(null)}
                aria-label="Cerrar ventana"
              >
                <LuX />
              </button>
            </div>

            <div className="inode-meta-modal-body">
              <div className="meta-modal-section">
                <div className="meta-title-mode-wrap">
                  <h4 className="meta-title-mode-animated">{selectedMeta.fieldName}</h4>
                </div>

                {/* Mini-diagramas explicativos según el campo */}
                {selectedMeta.id === 'fcb_dir' && (
                  <FcbIdentityDiagram
                    filename={metadata.filename}
                    inodeNumber={metadata.inode_number}
                  />
                )}
                {selectedMeta.id === 'mode' && (
                  <ModeDiagram
                    modeStr={metadata.mode_str}
                    modeOctal={metadata.mode_octal}
                    modeFullOctal={metadata.mode_full_octal}
                  />
                )}
                {selectedMeta.id === 'owners' && <OwnersDiagram user={metadata.user} />}
                {selectedMeta.id === 'timestamps' && (
                  <TimestampsDiagram
                    atime={metadata.atime}
                    mtime={metadata.mtime}
                    ctime={metadata.ctime}
                  />
                )}
                {selectedMeta.id === 'size' && (
                  <SizeDiagram
                    sizeBytes={metadata.size_bytes}
                    sizeFormatted={metadata.size_formatted}
                    dataBlocks={dataBlocks}
                  />
                )}
                {selectedMeta.id === 'blocks' && (
                  <BlockCountDiagram
                    totalBlocks={totalBlocks}
                    dataBlocks={dataBlocks}
                    indexBlocks={indexBlocks}
                  />
                )}
              </div>

              <div className="meta-modal-section">
                <h4>¿Para qué lo usa el sistema operativo?</h4>
                <p>{selectedMeta.kernelRole}</p>
              </div>

              <div className="meta-modal-section meta-cmd-box">
                <span className="meta-cmd-label">Comando de referencia (Linux):</span>
                <code>{selectedMeta.command}</code>
              </div>
            </div>

            <div className="inode-meta-modal-footer">
              <button
                type="button"
                className="btn-modal-done"
                onClick={() => setSelectedMeta(null)}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
