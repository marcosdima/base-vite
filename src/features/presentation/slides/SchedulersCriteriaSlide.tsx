import { LuClock, LuLayers, LuZap } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

export function SchedulersCriteriaSlide() {
  return (
    <div className="pres-two-row-layout">
      <div className="pres-top-pair">
        <PresentationCard accent="blue">
          <h3>
            <LuLayers /> Los 3 Planificadores
          </h3>
          <div className="compact-rows-list">
            <div className="compact-row-item">
              <div className="row-head">
                <strong>Largo plazo (Trabajos)</strong>
                <span className="tag-chip font-mono">seg / min</span>
              </div>
              <p>
                Controla el <strong>grado de multiprogramación</strong> y equilibra procesos{' '}
                <strong>I/O-bound</strong> (ráfagas cortas de CPU) y <strong>CPU-bound</strong>{' '}
                (ráfagas largas de CPU).
              </p>
            </div>
            <div className="compact-row-item">
              <div className="row-head">
                <strong>Mediano plazo</strong>
                <span className="tag-chip font-mono">swap out / in</span>
              </div>
              <p>
                Retira o reingresa temporalmente procesos parcialmente ejecutados para regular el
                uso de memoria principal.
              </p>
            </div>
            <div className="compact-row-item is-accent">
              <div className="row-head">
                <strong>Corto plazo (CPU)</strong>
                <span className="tag-chip font-mono">ms (muy alta)</span>
              </div>
              <p>
                Selecciona de la cola <code>READY</code> el próximo proceso que recibirá la CPU.
              </p>
            </div>
          </div>
        </PresentationCard>

        <PresentationCard accent="purple">
          <h3>
            <LuZap /> Las 4 Circunstancias de Planificación
          </h3>
          <div className="circ-split-grid">
            <div className="circ-group is-nonpreemptive">
              <div className="circ-group-tag">Solo 1 y 4 → No Apropiativo (Cooperativo)</div>
              <div className="circ-item">
                <span className="circ-num">1</span>
                <div>
                  <code>corriendo → esperando</code>
                  <small>El proceso solicita E/S o espera un evento.</small>
                </div>
              </div>
              <div className="circ-item">
                <span className="circ-num">4</span>
                <div>
                  <code>corriendo → terminado</code>
                  <small>El proceso finaliza su ejecución.</small>
                </div>
              </div>
            </div>

            <div className="circ-group is-preemptive">
              <div className="circ-group-tag">1, 2, 3 y 4 → Apropiativo (Preemptive)</div>
              <div className="circ-item">
                <span className="circ-num">2</span>
                <div>
                  <code>corriendo → listo</code>
                  <small>Interrupción de reloj (fin de quantum).</small>
                </div>
              </div>
              <div className="circ-item">
                <span className="circ-num">3</span>
                <div>
                  <code>esperando → listo</code>
                  <small>Fin de E/S (ej. desalojo en SRTF).</small>
                </div>
              </div>
            </div>
          </div>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="green">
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
            <span className="crit-dir">↑ Maximizar</span>
            <strong>Utilización de CPU</strong>
            <p>Mantener la CPU ocupada la mayor fracción de tiempo posible.</p>
          </div>
          <div className="crit-tile is-max">
            <span className="crit-dir">↑ Maximizar</span>
            <strong>Rendimiento</strong>
            <p>
              Cantidad de procesos completados por unidad de tiempo (<code>proc / t</code>).
            </p>
          </div>
          <div className="crit-tile is-min">
            <span className="crit-dir">↓ Minimizar</span>
            <strong>Tiempo de vuelta (Tᵥ)</strong>
            <p>
              Estancia total del proceso: <code>Tᵥ = T_f − T_ll</code>.
            </p>
          </div>
          <div className="crit-tile is-min">
            <span className="crit-dir">↓ Minimizar</span>
            <strong>Tiempo de espera (Tₑ)</strong>
            <p>
              Suma de intervalos en cola <code>READY</code>: <code>Tₑ = Tᵥ − T_CPU</code>.
            </p>
          </div>
          <div className="crit-tile is-min">
            <span className="crit-dir">↓ Minimizar</span>
            <strong>Tiempo de respuesta</strong>
            <p>Desde que llega la solicitud hasta la primera respuesta del proceso.</p>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
