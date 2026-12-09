import {
  LuChevronLeft,
  LuChevronRight,
  LuCpu,
  LuFileCode,
  LuFolderOpen,
  LuHardDrive,
  LuRotateCcw,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useStepNavigation } from '@/hooks/useStepNavigation';
import { PresentationCard } from '../components/PresentationCard';

interface WalkthroughStep {
  tag: string;
  title: string;
  desc: string;
  focus: 'process' | 'dir' | 'ram' | 'disk-read' | 'eof';
  blocksLoaded: boolean;
  readBlockActive: boolean;
}

const SO_TXT_STEPS: readonly WalkthroughStep[] = [
  {
    tag: 'Paso 1 · Petición',
    title: 'El proceso invoca open("/home/catedra/so.txt")',
    desc: 'Tenemos el archivo "so.txt" (6 KB) en "/home/catedra". El proceso solicita abrirlo indicando su nombre legible.',
    focus: 'process',
    blocksLoaded: false,
    readBlockActive: false,
  },
  {
    tag: 'Paso 2 · Directorio',
    title: 'Con el nombre accedemos al número de FCB (#24581)',
    desc: 'El SO busca "so.txt" en el directorio "/home/catedra". El directorio resuelve la correspondencia nombre → Inodo #24581 (el FCB no guarda el nombre).',
    focus: 'dir',
    blocksLoaded: false,
    readBlockActive: false,
  },
  {
    tag: 'Paso 3 · Carga del FCB en RAM',
    title: 'Se carga la metadata en RAM (sin cargar los bloques de datos)',
    desc: 'El SO valida permisos (mode y owners), copia el FCB #24581 a la tabla global abierta en RAM y asigna fd = 3 al proceso. Los bloques #42 y #87 siguen sin leerse del disco.',
    focus: 'ram',
    blocksLoaded: false,
    readBlockActive: false,
  },
  {
    tag: 'Paso 4 · Lectura (read)',
    title: 'read(fd = 3, byte 5.000) traduce L = 1 → Bloque #87',
    desc: 'El proceso pide leer el byte 5.000 (bloque lógico L = 1). Usando i_block[1] del FCB ya en RAM, el SO lee únicamente el bloque físico #87 del disco.',
    focus: 'disk-read',
    blocksLoaded: true,
    readBlockActive: true,
  },
  {
    tag: 'Paso 5 · Fin de archivo',
    title: 'size = 6 KB delimita los datos válidos dentro del último bloque',
    desc: 'Aunque el bloque #87 ocupa 4 KB físicos, size = 6.144 B indica que solo los primeros 2.048 B son válidos (los 2.048 B restantes son fragmentación interna).',
    focus: 'eof',
    blocksLoaded: true,
    readBlockActive: true,
  },
];

export function GuidedFileExampleSlide() {
  const {
    index: stepIdx,
    isFirst,
    isLast,
    prev,
    next,
    reset,
  } = useStepNavigation({ totalSteps: SO_TXT_STEPS.length });

  const current = SO_TXT_STEPS[stepIdx] ?? SO_TXT_STEPS[0]!;

  return (
    <div className="pres-example-layout">
      <PresentationCard as="div" accent="blue" className="example-topbar-card">
        <div className="example-head-row">
          <div>
            <span className="example-tag font-mono">{current.tag}</span>
            <h3>{current.title}</h3>
          </div>
          <div className="example-controls">
            <button type="button" className="btn-transport" disabled={isFirst} onClick={prev}>
              <LuChevronLeft /> Anterior
            </button>
            <span className="demo-step-counter">
              Paso {stepIdx + 1} / {SO_TXT_STEPS.length}
            </span>
            <button
              type="button"
              id="btn-example-next"
              className="btn-transport btn-transport-primary"
              disabled={isLast}
              onClick={next}
            >
              Siguiente <LuChevronRight />
            </button>
            <button
              type="button"
              className="btn-transport btn-transport-ghost"
              disabled={isFirst}
              onClick={() => reset(0)}
            >
              <LuRotateCcw /> Reiniciar
            </button>
          </div>
        </div>
        <p className="example-desc">{current.desc}</p>
      </PresentationCard>

      <div className="example-pipeline-grid">
        <div className={`ex-stage-card ${current.focus === 'process' ? 'is-focused' : ''}`}>
          <div className="ex-stage-head">
            <LuCpu />
            <strong>1. Proceso Usuario</strong>
          </div>
          <div className="ex-stage-body font-mono">
            <code>Ruta: /home/catedra/so.txt</code>
            <span>
              {stepIdx === 0 && 'Invoca open("so.txt")'}
              {stepIdx >= 1 && stepIdx < 3 && 'Espera retorno de descriptor'}
              {stepIdx === 3 && 'Recibió fd = 3 → invoca read(3, offset=5000)'}
              {stepIdx >= 4 && 'Recibe bytes válidos hasta EOF (6 KB)'}
            </span>
          </div>
        </div>

        <div className={`ex-stage-card ${current.focus === 'dir' ? 'is-focused' : ''}`}>
          <div className="ex-stage-head">
            <LuFolderOpen />
            <strong>2. Directorio (/home/catedra)</strong>
          </div>
          <div className="ex-stage-body font-mono">
            <code>&ldquo;so.txt&rdquo; ➔ Inodo #24581</code>
            <span>
              {stepIdx < 1
                ? 'Entrada almacenada en disco'
                : 'Resuelve el nombre al FCB #24581 (sin cargar datos)'}
            </span>
          </div>
        </div>

        <div
          className={`ex-stage-card ${current.focus === 'ram' || current.focus === 'eof' ? 'is-focused' : ''}`}
        >
          <div className="ex-stage-head">
            <LuFileCode />
            <strong>3. Tablas en RAM (FCB cargado)</strong>
          </div>
          <div className="ex-stage-body font-mono">
            <div className={`ex-ram-pill ${stepIdx >= 2 ? 'is-loaded' : ''}`}>
              {stepIdx >= 2 ? 'fd 3 → FCB #24581 en RAM' : 'Sin entrada abierta aún'}
            </div>
            {stepIdx >= 2 && (
              <div className="ex-fcb-mini">
                <span>mode: -rw-r--r--</span>
                <span>size: 6 KB (6.144 B)</span>
                <span>i_block[0] → #42</span>
                <span className={stepIdx >= 3 ? 'is-hl' : ''}>i_block[1] → #87</span>
              </div>
            )}
          </div>
        </div>

        <div className={`ex-stage-card ${current.focus === 'disk-read' ? 'is-focused' : ''}`}>
          <div className="ex-stage-head">
            <LuHardDrive />
            <strong>4. Disco (Bloques de 4 KB)</strong>
          </div>
          <div className="ex-stage-body font-mono">
            <div className="ex-disk-blocks">
              <div className="ex-blk">
                <strong>#42 (L0)</strong>
                <span>4 KB completos</span>
                <small>{current.blocksLoaded ? 'No leído en L=1' : 'En disco (sin cargar)'}</small>
              </div>
              <div className={`ex-blk ${current.readBlockActive ? 'is-read-hit' : ''}`}>
                <strong>#87 (L1)</strong>
                <span>{stepIdx >= 4 ? '2 KB útiles + 2 KB lib.' : '4 KB físicos'}</span>
                <small>
                  {current.readBlockActive ? 'Leído bajo demanda' : 'En disco (sin cargar)'}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="pres-closure-bar" aria-label="Accesos a simuladores completos">
        <span className="closure-label">
          <strong>Simulaciones completas (para continuar la demostración en vivo):</strong>
        </span>
        <div className="pres-quick-row">
          <Link to="/processes" className="btn-theory-info">
            Abrir Simulador de Procesos
          </Link>
          <Link to="/inodes" className="btn-theory-info">
            Abrir Simulador de Inodos
          </Link>
          <Link to="/terminal" className="btn-theory-info">
            Abrir Terminal POSIX
          </Link>
        </div>
      </footer>
    </div>
  );
}
