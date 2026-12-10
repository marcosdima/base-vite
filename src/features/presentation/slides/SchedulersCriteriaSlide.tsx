import { LuClock, LuLayers, LuZap } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

export function SchedulersCriteriaSlide() {
  return (
    <div className="pres-sched-layout">
      <div className="pres-top-pair">
        <PresentationCard accent="blue" className="sched-panel-card">
          <h3>
            <LuLayers /> Los 3 Planificadores
          </h3>
          <div className="sched-planners-list">
            <div className="sched-planner-item">
              <div className="row-head">
                <strong>Largo plazo (Trabajos)</strong>
                <span className="tag-chip font-mono">seg / min</span>
              </div>
              <p>
                Controla el <strong>grado de multiprogramación</strong> (<code>NEW → READY</code>) y
                equilibra procesos <strong>I/O-bound</strong> (ráfagas cortas de CPU) y{' '}
                <strong>CPU-bound</strong> (ráfagas largas de CPU).
              </p>
            </div>
            <div className="sched-planner-item">
              <div className="row-head">
                <strong>Mediano plazo</strong>
              </div>
              <p>
                Retira (<code>swap out</code>) o reingresa (<code>swap in</code>) temporalmente
                procesos parcialmente ejecutados para regular el uso de memoria principal.
              </p>
            </div>
            <div className="sched-planner-item is-accent">
              <div className="row-head">
                <strong>Corto plazo (CPU)</strong>
                <span className="tag-chip font-mono">ms (muy alta)</span>
              </div>
              <p>
                Selecciona de la cola <code>READY</code> el próximo proceso que recibirá la CPU (
                <code>READY → RUNNING</code>).
              </p>
            </div>
          </div>
        </PresentationCard>

        <PresentationCard accent="purple" className="sched-panel-card">
          <h3>
            <LuZap /> Las 4 Circunstancias de Planificación
          </h3>
          <div className="sched-circ-body">
            <div className="circ-modes-summary">
              <div className="circ-mode-pill is-nonpreemptive">
                <strong>No apropiativo (Non-preemptive)</strong>
                <span>Solo 1 y 4 · Cesión voluntaria de CPU</span>
              </div>
              <div className="circ-mode-pill is-preemptive">
                <strong>Apropiativo (Preemptive)</strong>
                <span>1, 2, 3 y 4 · Permite desalojo en 2 y 3</span>
              </div>
            </div>

            <div className="circ-four-rows">
              <div className="circ-row is-base">
                <span className="circ-num">1</span>
                <div className="circ-row-main">
                  <code className="circ-transition font-mono">RUNNING → WAITING</code>
                  <small>El proceso solicita E/S o espera un evento.</small>
                </div>
                <span className="circ-scope-tag is-base">No aprop. + Aprop.</span>
              </div>

              <div className="circ-row is-preempt">
                <span className="circ-num">2</span>
                <div className="circ-row-main">
                  <code className="circ-transition font-mono">RUNNING → READY</code>
                  <small>Interrupción de reloj (fin de quantum) o desalojo.</small>
                </div>
                <span className="circ-scope-tag is-preempt">Solo Apropiativo</span>
              </div>

              <div className="circ-row is-preempt">
                <span className="circ-num">3</span>
                <div className="circ-row-main">
                  <code className="circ-transition font-mono">WAITING → READY</code>
                  <small>Fin de E/S o evento esperado (ej. desalojo en SRTF).</small>
                </div>
                <span className="circ-scope-tag is-preempt">Solo Apropiativo</span>
              </div>

              <div className="circ-row is-base">
                <span className="circ-num">4</span>
                <div className="circ-row-main">
                  <code className="circ-transition font-mono">RUNNING → TERMINATED</code>
                  <small>El proceso finaliza su ejecución.</small>
                </div>
                <span className="circ-scope-tag is-base">No aprop. + Aprop.</span>
              </div>
            </div>
          </div>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="green" className="sched-panel-card">
        <div className="criteria-strip-head">
          <h3>
            <LuClock /> Los 5 Criterios de Evaluación de CPU
          </h3>
          <span className="criteria-legend">
            Comparados en las gráficas de Gantt dentro del simulador de procesos
          </span>
        </div>

        <div className="criteria-five-grid">
          <div className="crit-tile is-max">
            <div className="crit-head">
              <span className="crit-dir">↑ Maximizar</span>
              <strong>Utilización de CPU</strong>
            </div>
            <p>Mantener la CPU ocupada la mayor fracción de tiempo posible.</p>
            <div className="crit-metric font-mono">Máxima ocupación de CPU</div>
          </div>

          <div className="crit-tile is-max">
            <div className="crit-head">
              <span className="crit-dir">↑ Maximizar</span>
              <strong>Rendimiento</strong>
            </div>
            <p>Cantidad de procesos completados por unidad de tiempo.</p>
            <div className="crit-metric font-mono">proc / unidad de tiempo</div>
          </div>

          <div className="crit-tile is-min">
            <div className="crit-head">
              <span className="crit-dir">↓ Minimizar</span>
              <strong>Tiempo de vuelta (Tᵥ)</strong>
            </div>
            <p>
              Estancia total desde la llegada (<code>L</code>) hasta la finalización (<code>F</code>
              ) del proceso.
            </p>
            <div className="crit-metric font-mono">Tᵥ = F − L</div>
          </div>

          <div className="crit-tile is-min">
            <div className="crit-head">
              <span className="crit-dir">↓ Minimizar</span>
              <strong>Tiempo de espera (Tₑ)</strong>
            </div>
            <p>
              Suma de intervalos en cola <code>READY</code>: vuelta (<code>Tᵥ</code>) menos uso de
              CPU (<code>C</code>).
            </p>
            <div className="crit-metric font-mono">Tₑ = Tᵥ − C</div>
          </div>

          <div className="crit-tile is-min">
            <div className="crit-head">
              <span className="crit-dir">↓ Minimizar</span>
              <strong>Tiempo de respuesta</strong>
            </div>
            <p>Intervalo desde la solicitud hasta producir la primera respuesta.</p>
            <div className="crit-metric font-mono">Solicitud → 1.ª respuesta</div>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
