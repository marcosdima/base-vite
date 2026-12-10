import {
  LuArrowLeft,
  LuArrowRight,
  LuCircleCheck,
  LuCpu,
  LuHardDrive,
  LuRotateCcw,
  LuTerminal,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { PresentationCard } from '../components/PresentationCard';

export interface ClosingSlideProps {
  onBackPrev: () => void;
  onRestartDeck: () => void;
}

export function ClosingSlide({ onBackPrev, onRestartDeck }: ClosingSlideProps) {
  return (
    <div className="pres-closing-layout">
      <PresentationCard accent="amber" className="pres-closing-hero">
        <div className="closing-badge font-mono">
          <LuCircleCheck /> Recorrido teórico completado
        </div>

        <h2>Fin de presentación.</h2>

        <p className="closing-lead">
          Podés volver a revisar cualquiera de las láminas anteriores o pasar directamente a los
          simuladores interactivos completos para experimentar en vivo con procesos, inodos y la
          terminal POSIX.
        </p>

        <div className="closing-summary-pills font-mono" aria-label="Ejes recorridos">
          <span>Eje 1 · Procesos, PCB y CPU</span>
          <span>Eje 2 · Directorios, FCB e Inodos</span>
          <span>Práctica · Terminal POSIX</span>
        </div>

        <div className="closing-back-actions">
          <button
            type="button"
            className="btn-transport btn-transport-secondary"
            onClick={onBackPrev}
          >
            <LuArrowLeft /> Volver a la lámina anterior
          </button>
          <button
            type="button"
            className="btn-transport btn-transport-ghost"
            onClick={onRestartDeck}
          >
            <LuRotateCcw /> Volver al inicio
          </button>
        </div>
      </PresentationCard>

      <section className="closing-sims-grid" aria-label="Acceso directo a simuladores">
        <Link to="/processes" className="closing-sim-card is-blue">
          <div className="closing-sim-head">
            <div className="closing-sim-icon">
              <LuCpu />
            </div>
            <span className="closing-sim-tag font-mono">Cap. 3 y 5</span>
          </div>
          <div className="closing-sim-body">
            <h3>Simulador de Procesos</h3>
            <p>
              Estados, PCB completo, Cambio de Contexto, Gantt, FCFS, Round Robin, SJF, SRTF y
              Prioridades en modo demo o manual.
            </p>
          </div>
          <span className="closing-sim-cta">
            Abrir simulador <LuArrowRight />
          </span>
        </Link>

        <Link to="/inodes" className="closing-sim-card is-purple">
          <div className="closing-sim-head">
            <div className="closing-sim-icon">
              <LuHardDrive />
            </div>
            <span className="closing-sim-tag font-mono">Cap. 11</span>
          </div>
          <div className="closing-sim-body">
            <h3>Simulador de Inodos</h3>
            <p>
              Esquema UNIX de bloques de 4 KB, indirección simple/doble/triple, inspector de
              dirección lógica y FCB.
            </p>
          </div>
          <span className="closing-sim-cta">
            Abrir simulador <LuArrowRight />
          </span>
        </Link>

        <Link to="/terminal" className="closing-sim-card is-green">
          <div className="closing-sim-head">
            <div className="closing-sim-icon">
              <LuTerminal />
            </div>
            <span className="closing-sim-tag font-mono">Práctica POSIX</span>
          </div>
          <div className="closing-sim-body">
            <h3>Terminal POSIX</h3>
            <p>
              Sistema de archivos virtual interactivo con inodos reales, permisos, pipes y comandos
              de inspección.
            </p>
          </div>
          <span className="closing-sim-cta">
            Abrir terminal <LuArrowRight />
          </span>
        </Link>
      </section>
    </div>
  );
}
