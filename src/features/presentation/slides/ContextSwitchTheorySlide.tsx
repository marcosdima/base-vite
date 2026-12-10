import { LuShieldCheck } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

export function ContextSwitchTheorySlide() {
  return (
    <div className="pres-cs-layout">
      <PresentationCard as="section" accent="purple" className="pres-cs-timeline-card">
        <div className="cs-tl-header">
          <h3>Cambio de Contexto</h3>
        </div>

        <div className="cs-svg-wrap">
          <svg
            viewBox="0 0 840 396"
            className="cs-sequence-svg"
            role="img"
            aria-label="Diagrama secuencial de cambio de contexto entre P0, Sistema Operativo y P1"
          >
            <defs>
              <marker
                id="cs-arr-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
              </marker>
              <marker
                id="cs-arr-green"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
              </marker>
              <marker
                id="cs-arr-cyan"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Encabezados de participantes */}
            <rect
              x="16"
              y="8"
              width="136"
              height="32"
              rx="8"
              fill="#162136"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <text x="84" y="29" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
              Proceso P₀
            </text>

            <rect
              x="300"
              y="8"
              width="240"
              height="32"
              rx="8"
              fill="#231636"
              stroke="#a855f7"
              strokeWidth="1.5"
            />
            <text x="420" y="29" textAnchor="middle" fill="#e9d5ff" fontSize="13" fontWeight="700">
              Sistema Operativo
            </text>

            <rect
              x="688"
              y="8"
              width="136"
              height="32"
              rx="8"
              fill="#162136"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <text x="756" y="29" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
              Proceso P₁
            </text>

            {/* Líneas de vida verticales */}
            <line
              x1="84"
              y1="84"
              x2="84"
              y2="344"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="756"
              y1="40"
              x2="756"
              y2="206"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="756"
              y1="240"
              x2="756"
              y2="378"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />

            {/* Fase inicial: P0 ejecutando, P1 inactivo en READY */}
            <rect
              x="16"
              y="50"
              width="136"
              height="34"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="84" y="71" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Ejecutando
            </text>

            <rect
              x="688"
              y="50"
              width="136"
              height="34"
              rx="8"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.2"
            />
            <text
              x="756"
              y="65"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="10.5"
              fontWeight="700"
            >
              Inactivo
            </text>
            <text x="756" y="78" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              en cola READY
            </text>

            {/* Flecha 1: P0 -> SO */}
            <path
              d="M 152 82 L 308 128"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text
              x="220"
              y="90"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(16.4 220 90)"
            >
              Evento de salida
            </text>

            {/* Contenedor punteado sin relleno: Latencia de despacho */}
            <rect
              x="294"
              y="92"
              width="252"
              height="110"
              rx="10"
              fill="none"
              stroke="#f87171"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <rect
              x="344"
              y="82"
              width="152"
              height="20"
              rx="10"
              fill="#161124"
              stroke="#f87171"
              strokeWidth="1.2"
            />
            <text
              x="420"
              y="95.5"
              textAnchor="middle"
              fill="#fca5a5"
              fontSize="10"
              fontWeight="700"
            >
              Latencia de despacho
            </text>

            <rect
              x="312"
              y="114"
              width="216"
              height="30"
              rx="7"
              fill="#0c263b"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <text
              x="420"
              y="133"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              Guardar estado en PCB₀
            </text>

            <rect
              x="312"
              y="156"
              width="216"
              height="30"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.6"
            />
            <text
              x="420"
              y="175"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              Recargar estado desde PCB₁
            </text>

            {/* Flecha 2: SO -> P1 */}
            <path
              d="M 528 174 L 684 220"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-green)"
            />
            <text
              x="614"
              y="189"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(15.5 614 189)"
            >
              Despacha a P₁
            </text>

            {/* Fase intermedia: P0 inactivo, P1 ejecutando */}
            <rect
              x="16"
              y="206"
              width="136"
              height="34"
              rx="8"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1.2"
            />
            <text
              x="84"
              y="221"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="10.5"
              fontWeight="700"
            >
              Inactivo
            </text>
            <text x="84" y="234" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              PCB₀ guardado
            </text>

            <rect
              x="688"
              y="206"
              width="136"
              height="34"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="756" y="227" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Ejecutando
            </text>

            {/* Flecha 3: P1 -> SO */}
            <path
              d="M 688 238 L 532 282"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text
              x="612"
              y="248"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(-15.7 612 248)"
            >
              Evento de salida
            </text>

            {/* Segundo intercambio: guardar PCB1 + recargar PCB0 */}
            <rect
              x="312"
              y="266"
              width="216"
              height="30"
              rx="7"
              fill="#0c263b"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <text
              x="420"
              y="285"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              Guardar estado en PCB₁
            </text>

            <rect
              x="312"
              y="308"
              width="216"
              height="30"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.6"
            />
            <text
              x="420"
              y="327"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              Recargar estado desde PCB₀
            </text>

            {/* Flecha 4: SO -> P0 */}
            <path
              d="M 312 326 L 156 362"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-cyan)"
            />
            <text
              x="226"
              y="335"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(-12.2 226 335)"
            >
              Restaura PCB₀
            </text>

            <rect
              x="16"
              y="344"
              width="136"
              height="34"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="84" y="365" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Reanuda en PC₀
            </text>
          </svg>
        </div>
      </PresentationCard>

      <aside className="pres-cs-side-col">
        <PresentationCard accent="blue">
          <h3>
            <LuShieldCheck /> Las 3 Tareas del Despachador (Dispatcher)
          </h3>
          <div className="cs-task-steps">
            <div className="cs-task-row">
              <span className="task-badge">1</span>
              <div>
                <strong>Cambiar el contexto</strong>
                <span>
                  Guarda el estado en el PCB saliente y carga el PCB del proceso entrante.
                </span>
              </div>
            </div>
            <div className="cs-task-row">
              <span className="task-badge">2</span>
              <div>
                <strong>Cambiar a modo de usuario</strong>
                <span>Conmuta de modo núcleo (kernel) a modo usuario en el PSW.</span>
              </div>
            </div>
            <div className="cs-task-row">
              <span className="task-badge">3</span>
              <div>
                <strong>Saltar a la dirección adecuada</strong>
                <span>
                  Salta a la posición del Program Counter restaurado para reiniciar el programa.
                </span>
              </div>
            </div>
          </div>
        </PresentationCard>

        <PresentationCard accent="purple">
          <h3>Planificador vs. Despachador</h3>
          <p className="pres-prose-card">
            El <strong>planificador de corto plazo</strong> elige qué proceso de <code>READY</code>{' '}
            sigue; el <strong>despachador</strong> entrega físicamente la CPU. La{' '}
            <strong>latencia de despacho</strong> es el tiempo que toma detener un proceso e iniciar
            otro.
          </p>
        </PresentationCard>

        <PresentationCard accent="green">
          <h3>
            ¿Qué compone el <span className="pres-highlight-cyan">Estado</span> preservado?
          </h3>
          <p className="pres-prose-card">
            Principalmente los <strong>registros de CPU</strong> (acumuladores, puntero de pila{' '}
            <code>SP</code>, códigos de condición / <code>PSW</code>) y el{' '}
            <strong>Contador de Programa (PC)</strong>.
          </p>
        </PresentationCard>

        <PresentationCard accent="amber">
          <h3>
            <span className="pres-highlight-amber">Eventos de salida</span> de CPU
          </h3>
          <div className="cs-exit-events-list">
            <div className="cs-exit-row is-save">
              <div className="cs-exit-row-head">
                <strong>interrupt (Apropiación / Preemptive)</strong>
                <span className="cs-exit-dest font-mono">→ READY</span>
              </div>
              <p>
                Por <strong>fin de quantum</strong> (RR) o por llegar un proceso con{' '}
                <strong>mayor prioridad / menor ráfaga restante</strong> (SRTF). Guarda estado en
                PCB y recarga el PCB entrante.
              </p>
            </div>

            <div className="cs-exit-row is-save">
              <div className="cs-exit-row-head">
                <strong>I/O or event wait (Espera de E/S)</strong>
                <span className="cs-exit-dest font-mono">→ WAITING</span>
              </div>
              <p>
                Llamada al sistema (<em>system call</em>) por solicitud de E/S o evento. Guarda
                estado en PCB, pasa a cola de espera y recarga el siguiente listo.
              </p>
            </div>

            <div className="cs-exit-row is-exit">
              <div className="cs-exit-row-head">
                <strong>exit (Terminación)</strong>
                <span className="cs-exit-dest font-mono">→ TERMINATED</span>
              </div>
              <p>
                Última instrucción (<code>exit</code>). <strong>No preserva contexto</strong> para
                reanudar: entrega retorno al padre (<code>wait</code>), el{' '}
                <strong>SO libera recursos</strong> y recarga el próximo PCB.
              </p>
            </div>
          </div>
        </PresentationCard>
      </aside>
    </div>
  );
}
