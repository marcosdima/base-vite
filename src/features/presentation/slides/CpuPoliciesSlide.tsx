import { LuArrowRight } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

const RR_Q20_SEGMENTS = [
  { pid: 'P1', dur: 20, end: 20, cls: 'p1' },
  { pid: 'P2', dur: 17, end: 37, cls: 'p2' },
  { pid: 'P3', dur: 20, end: 57, cls: 'p3' },
  { pid: 'P4', dur: 20, end: 77, cls: 'p4' },
  { pid: 'P1', dur: 20, end: 97, cls: 'p1' },
  { pid: 'P3', dur: 20, end: 117, cls: 'p3' },
  { pid: 'P4', dur: 4, end: 121, cls: 'p4' },
  { pid: 'P1', dur: 13, end: 134, cls: 'p1' },
  { pid: 'P3', dur: 20, end: 154, cls: 'p3' },
  { pid: 'P3', dur: 8, end: 162, cls: 'p3' },
] as const;

export function CpuPoliciesSlide() {
  return (
    <div className="pres-two-row-layout">
      <div className="pres-top-pair">
        <PresentationCard accent="blue">
          <h3>Round Robin (Quantum q)</h3>
          <p className="policy-lead">
            Apropiativo por reloj con rebanada <code>q</code> (10–100 ms). Con <code>n</code>{' '}
            procesos en cola, cada uno recibe <code>1/n</code> de CPU y espera como máximo{' '}
            <code>(n − 1)q</code>.
          </p>

          <div className="rr-two-visuals">
            <div className="visual-subcard">
              <span className="mini-box-title">Sobrecarga por quantum (duración = 10):</span>
              <div className="rr-overhead-rows font-mono">
                <div className="rr-ov-row">
                  <span className="ov-q">q=12</span>
                  <div className="ov-bar">
                    <span className="ov-slice" style={{ flex: 10 }}>
                      10
                    </span>
                  </div>
                  <span className="ov-cs is-good">0 CS</span>
                </div>
                <div className="rr-ov-row">
                  <span className="ov-q">q=6</span>
                  <div className="ov-bar">
                    <span className="ov-slice" style={{ flex: 6 }}>
                      6
                    </span>
                    <span className="ov-slice" style={{ flex: 4 }}>
                      4
                    </span>
                  </div>
                  <span className="ov-cs">1 CS</span>
                </div>
                <div className="rr-ov-row">
                  <span className="ov-q">q=1</span>
                  <div className="ov-bar">
                    {Array.from({ length: 10 }, (_, i) => (
                      <span key={i} className="ov-slice-tiny" />
                    ))}
                  </div>
                  <span className="ov-cs is-bad">9 CS</span>
                </div>
              </div>
            </div>

            <div className="visual-subcard">
              <span className="mini-box-title">
                Ejemplo cátedra (q=20): P1=53, P2=17, P3=68, P4=24
              </span>
              <div
                className="rr-mini-gantt font-mono"
                aria-label="Gantt Round Robin con quantum 20"
              >
                {RR_Q20_SEGMENTS.map((seg, i) => (
                  <div
                    key={i}
                    className={`rr-gantt-blk ${seg.cls}`}
                    style={{ flex: seg.dur }}
                    title={`${seg.pid}: ${seg.dur}t (fin ${seg.end})`}
                  >
                    <span>{seg.dur >= 12 ? seg.pid : ''}</span>
                  </div>
                ))}
              </div>
              <div className="rr-gantt-marks font-mono">
                <span>0</span>
                <span>20</span>
                <span>37</span>
                <span>57</span>
                <span>77</span>
                <span>97</span>
                <span>117</span>
                <span>134</span>
                <span>162</span>
              </div>
            </div>
          </div>
        </PresentationCard>

        <PresentationCard accent="amber">
          <h3>Planificación por Prioridades</h3>
          <p className="policy-lead">
            Asigna la CPU al proceso de mayor prioridad disponible en <code>READY</code> (variante
            apropiativa y no apropiativa). Convención: <strong>entero más pequeño</strong> ={' '}
            <strong>prioridad más alta</strong>.
          </p>

          <div className="prio-problem-solution">
            <div className="ps-box is-danger">
              <strong>Problema — Hambruna (Starvation)</strong>
              <span>
                Procesos de baja prioridad pueden quedar relegados indefinidamente si continúan
                ingresando procesos de mayor prioridad.
              </span>
            </div>
            <div className="ps-box is-success">
              <strong>Solución — Envejecer (Aging) ↑</strong>
              <span>
                Incrementa gradualmente la prioridad de los procesos conforme esperan en el sistema
                para garantizar su ejecución.
              </span>
            </div>
          </div>
        </PresentationCard>
      </div>

      <PresentationCard as="section" accent="purple">
        <div className="mlfq-wide-grid">
          <div className="mlfq-wide-left">
            <h3>Colas Multinivel (MLQ y MLFQ)</h3>
            <p className="policy-lead">
              En <strong>MLQ (fijas)</strong>, los procesos quedan en su cola asignada (ej.
              interactivos con RR, batch con FCFS). En <strong>MLFQ (con retroalimentación)</strong>
              , pueden migrar entre colas según su consumo de CPU.
            </p>
            <div className="mlfq-horizontal-cascade font-mono">
              <div className="mlfq-tier t0">
                <strong>Q₀</strong>
                <span>RR · q = 8 ms</span>
              </div>
              <LuArrowRight />
              <div className="mlfq-tier t1">
                <strong>Q₁</strong>
                <span>RR · q = 16 ms</span>
              </div>
              <LuArrowRight />
              <div className="mlfq-tier t2">
                <strong>Q₂</strong>
                <span>FCFS</span>
              </div>
            </div>
          </div>

          <div className="mlfq-wide-right">
            <span className="mini-box-title">Los 5 parámetros que definen MLFQ:</span>
            <div className="mlfq-params-grid">
              <span>1. Número de colas</span>
              <span>2. Algoritmo por cada cola</span>
              <span>3. Regla para subir (promover)</span>
              <span>4. Regla para bajar (degradar)</span>
              <span className="span-2">
                5. Método para elegir cola de ingreso al pedir servicio
              </span>
            </div>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
