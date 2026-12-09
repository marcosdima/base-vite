import { LuShieldCheck } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

export function ContextSwitchTheorySlide() {
  return (
    <div className="pres-cs-layout">
      <PresentationCard as="section" accent="purple" className="pres-cs-timeline-card">
        <div className="cs-tl-header">
          <h3>Cambio de Contexto de Proceso a Proceso</h3>
          <span className="cs-tl-axis-badge font-mono">Eje temporal ↓</span>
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
              y1="250"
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
              d="M 152 82 L 318 128"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text
              x="224"
              y="90"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(15.5 224 90)"
            >
              Evento de salida
            </text>

            {/* Contenedor punteado sin relleno: Latencia de despacho */}
            <rect
              x="300"
              y="92"
              width="240"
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
              x="322"
              y="114"
              width="196"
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
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              save state into PCB₀
            </text>

            <rect
              x="322"
              y="156"
              width="196"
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
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              reload state from PCB₁
            </text>

            {/* Flecha 2: SO -> P1 */}
            <path
              d="M 518 174 L 684 220"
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
              height="44"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="756" y="232" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Ejecutando
            </text>

            {/* Flecha 3: P1 -> SO */}
            <path
              d="M 688 248 L 522 286"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text
              x="614"
              y="253"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="10.5"
              fontWeight="700"
              transform="rotate(-12.9 614 253)"
            >
              Evento de salida
            </text>

            {/* Segundo intercambio: save PCB1 + reload PCB0 */}
            <rect
              x="322"
              y="266"
              width="196"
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
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              save state into PCB₁
            </text>

            <rect
              x="322"
              y="308"
              width="196"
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
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              reload state from PCB₀
            </text>

            {/* Flecha 4: SO -> P0 */}
            <path
              d="M 322 326 L 156 362"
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
          <p>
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
          <p>
            Principalmente los <strong>registros de CPU</strong> (acumuladores, puntero de pila{' '}
            <code>SP</code>, códigos de condición / <code>PSW</code>) y el{' '}
            <strong>Contador de Programa (PC)</strong>.
          </p>
        </PresentationCard>

        <PresentationCard accent="amber">
          <h3>
            <span className="pres-highlight-amber">Evento de salida</span> de CPU
          </h3>
          <div className="cs-exit-reasons-grid">
            <div className="cs-exit-chip">
              <strong>Fin de quantum</strong>
              <span>Vuelve a READY por reloj.</span>
            </div>
            <div className="cs-exit-chip">
              <strong>Espera de E/S</strong>
              <span>Syscall bloqueante a WAITING.</span>
            </div>
            <div className="cs-exit-chip">
              <strong>Apropiación</strong>
              <span>Desalojado por mayor prioridad.</span>
            </div>
            <div className="cs-exit-chip">
              <strong>Finalización</strong>
              <span>Termina ejecución (TERMINATED).</span>
            </div>
          </div>
        </PresentationCard>
      </aside>
    </div>
  );
}
