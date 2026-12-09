import { LuShieldCheck } from 'react-icons/lu';

export function ContextSwitchTheorySlide() {
  return (
    <div className="pres-cs-layout">
      <section className="pres-card pres-card-accent-purple pres-cs-timeline-card">
        <div className="cs-tl-header">
          <h3>Cambio de Contexto de Proceso a Proceso (Silberschatz Cap. 3)</h3>
          <span className="cs-tl-axis-badge font-mono">Eje temporal ↓</span>
        </div>

        <div className="cs-svg-wrap">
          <svg
            viewBox="0 0 680 350"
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

            <rect
              x="20"
              y="8"
              width="160"
              height="32"
              rx="8"
              fill="#162136"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <text x="100" y="29" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
              Proceso P₀
            </text>

            <rect
              x="230"
              y="8"
              width="220"
              height="32"
              rx="8"
              fill="#231636"
              stroke="#a855f7"
              strokeWidth="1.5"
            />
            <text x="340" y="29" textAnchor="middle" fill="#e9d5ff" fontSize="13" fontWeight="700">
              Sistema Operativo
            </text>

            <rect
              x="500"
              y="8"
              width="160"
              height="32"
              rx="8"
              fill="#162136"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <text x="580" y="29" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
              Proceso P₁
            </text>

            <line
              x1="100"
              y1="84"
              x2="100"
              y2="300"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="580"
              y1="48"
              x2="580"
              y2="174"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <line
              x1="580"
              y1="244"
              x2="580"
              y2="338"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="5 5"
            />

            <rect
              x="30"
              y="50"
              width="140"
              height="34"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="100" y="71" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Ejecutando
            </text>
            <text x="580" y="68" textAnchor="middle" fill="#94a3b8" fontSize="11">
              Inactivo (en READY)
            </text>

            <path
              d="M 170 84 L 234 104"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text x="184" y="88" fill="#fde68a" fontSize="10.5" fontWeight="700">
              Interrupción / Syscall
            </text>

            <rect
              x="240"
              y="96"
              width="200"
              height="32"
              rx="7"
              fill="#0c263b"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <text
              x="340"
              y="116"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="12"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              save state into PCB₀
            </text>

            <rect
              x="240"
              y="132"
              width="200"
              height="22"
              rx="5"
              fill="rgba(239, 68, 68, 0.14)"
              stroke="#f87171"
              strokeDasharray="4 3"
            />
            <text
              x="340"
              y="147"
              textAnchor="middle"
              fill="#fca5a5"
              fontSize="10.5"
              fontWeight="700"
            >
              Latencia de Despacho (overhead puro)
            </text>

            <rect
              x="240"
              y="158"
              width="200"
              height="32"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.6"
            />
            <text
              x="340"
              y="178"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="12"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              reload state from PCB₁
            </text>

            <path
              d="M 440 176 L 504 196"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-green)"
            />

            <text x="100" y="198" textAnchor="middle" fill="#94a3b8" fontSize="11">
              Inactivo (PCB₀ guardado)
            </text>
            <rect
              x="510"
              y="186"
              width="140"
              height="44"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="580" y="212" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Ejecutando
            </text>

            <path
              d="M 510 230 L 444 252"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-amber)"
            />
            <text x="498" y="246" textAnchor="end" fill="#fde68a" fontSize="10.5" fontWeight="700">
              Interrupción / Quantum
            </text>

            <rect
              x="240"
              y="246"
              width="200"
              height="30"
              rx="7"
              fill="#0c263b"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />
            <text
              x="340"
              y="265"
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              save state into PCB₁
            </text>

            <rect
              x="240"
              y="282"
              width="200"
              height="30"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.6"
            />
            <text
              x="340"
              y="301"
              textAnchor="middle"
              fill="#6ee7b7"
              fontSize="11.5"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              reload state from PCB₀
            </text>

            <path
              d="M 240 298 L 174 316"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              markerEnd="url(#cs-arr-cyan)"
            />

            <rect
              x="30"
              y="304"
              width="140"
              height="34"
              rx="7"
              fill="#0b2922"
              stroke="#34d399"
              strokeWidth="1.8"
            />
            <text x="100" y="325" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">
              Reanuda en PC₀
            </text>
          </svg>
        </div>
      </section>

      <aside className="pres-cs-side-col">
        <article className="pres-card pres-card-accent-blue">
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
        </article>

        <article className="pres-card pres-card-accent-amber">
          <h3>Planificador vs. Despachador</h3>
          <p>
            El <strong>planificador de corto plazo</strong> elige qué proceso de <code>READY</code>{' '}
            sigue; el <strong>despachador</strong> entrega físicamente la CPU. La{' '}
            <strong>latencia de despacho</strong> es el tiempo que toma detener un proceso e iniciar
            otro.
          </p>
        </article>

        <article className="pres-card pres-card-accent-green">
          <h3>
            ¿Qué compone el <span className="pres-highlight-cyan">Estado</span> preservado?
          </h3>
          <p>
            Principalmente los <strong>registros de CPU</strong> (acumuladores, puntero de pila{' '}
            <code>SP</code>, códigos de condición / <code>PSW</code>) y el{' '}
            <strong>Contador de Programa (PC)</strong>.
          </p>
        </article>
      </aside>
    </div>
  );
}
