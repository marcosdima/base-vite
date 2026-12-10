import {
  LuArrowRight,
  LuCheck,
  LuCpu,
  LuLayers,
  LuLightbulb,
  LuTriangleAlert,
} from 'react-icons/lu';
import { useStepNavigation } from '@/hooks/useStepNavigation';
import { PresentationCard } from '../components/PresentationCard';

type PolicyId = 'fcfs' | 'sjf' | 'rr' | 'priority' | 'mlq' | 'mlfq';

interface PolicySpec {
  id: PolicyId;
  num: string;
  shortTitle: string;
  subtitle: string;
  title: string;
  modeTag: string;
  definition: string;
  pros: string;
  cons: string;
  improvement: string;
}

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

const POLICIES: readonly PolicySpec[] = [
  {
    id: 'fcfs',
    num: '1',
    shortTitle: 'FCFS',
    subtitle: 'Orden de llegada',
    title: '1. FCFS (First-Come, First-Served)',
    modeTag: 'No apropiativo (FIFO)',
    definition:
      'Atiende a los procesos estrictamente en el orden en que llegan a la cola de listos (READY).',
    pros: 'Simple de implementar y logra tiempos de espera bajos cuando los procesos cortos llegan primero (en el orden P2, P3, P1 el promedio baja a 3).',
    cons: 'Sufre el Efecto Convoy: procesos cortos quedan varados detrás de procesos largos, disparando la espera promedio (de 3 a 17 si llegan como P1, P2, P3).',
    improvement:
      'No tiene mejora directa sobre FCFS puro más allá de priorizar ráfagas cortas, criterio que da origen a SJF.',
  },
  {
    id: 'sjf',
    num: '2',
    shortTitle: 'SJF / SRTF',
    subtitle: 'Ráfaga más corta',
    title: '2. SJF / SRTF (Shortest-Job / Remaining-Time-First)',
    modeTag: 'No apropiativo (SJF) · Apropiativo (SRTF)',
    definition:
      'Asocia a cada proceso la longitud de su siguiente explosión de CPU y elige al de menor duración. En SRTF, un proceso nuevo con ráfaga menor al tiempo restante del actual lo desaloja.',
    pros: 'Es óptimo: garantiza el menor tiempo de espera promedio para un conjunto dado de procesos (4 en SJF no apropiativo y 3 en SRTF sobre los mismos datos).',
    cons: 'En la práctica no se conoce de antemano la duración de la siguiente explosión de CPU; solamente se puede estimar.',
    improvement:
      'Estimar la próxima explosión mediante promedio exponencial de ráfagas anteriores: S(n+1) = w · T(n) + (1 − w) · s(n), con 0 ≤ w ≤ 1.',
  },
  {
    id: 'rr',
    num: '3',
    shortTitle: 'Round Robin (RR)',
    subtitle: 'Quantum de tiempo',
    title: '3. Round Robin (RR)',
    modeTag: 'Apropiativo por reloj',
    definition:
      'Asigna a cada proceso una pequeña rebanada de tiempo de CPU (time quantum, usualmente de 10 a 100 ms); al agotarse el tiempo, el proceso es desalojado (preempted) y devuelto a READY.',
    pros: 'Garantiza equidad y espera acotada: con n procesos y quantum q, cada uno recibe 1/n de CPU y espera como máximo (n − 1)q. Ofrece mejor tiempo de respuesta que SJF.',
    cons: 'Tiene mayor tiempo de vuelta promedio que SJF y compromiso crítico con q: muy grande degenera en FIFO; muy pequeño dispara cambios de contexto. El tiempo de vuelta varía de forma irregular según q.',
    improvement:
      'Elegir un quantum q grande en relación con el tiempo de cambio de contexto para minimizar la sobrecarga administrativa.',
  },
  {
    id: 'priority',
    num: '4',
    shortTitle: 'Prioridades',
    subtitle: 'Entero menor = mayor',
    title: '4. Planificación con Prioridades',
    modeTag: 'No apropiativo / Apropiativo',
    definition:
      'Asocia una prioridad numérica a cada proceso y asigna la CPU al de prioridad más alta (entero más pequeño = prioridad más alta). SJF es un caso particular donde la prioridad es la explosión estimada.',
    pros: 'Permite atender de inmediato a los procesos más críticos y unifica bajo un mismo modelo general a algoritmos como SJF.',
    cons: 'Provoca hambruna (starvation): procesos de baja prioridad pueden quedar relegados y no ejecutarse nunca.',
    improvement:
      'Envejecimiento (aging): incrementa progresivamente la prioridad de los procesos conforme pasa el tiempo en espera para asegurar su ejecución.',
  },
  {
    id: 'mlq',
    num: '5',
    shortTitle: 'Colas Multinivel (MLQ)',
    subtitle: 'Colas fijas por clase',
    title: '5. Colas Multinivel fijas (MLQ)',
    modeTag: 'Partición fija de colas',
    definition:
      'Particiona la cola de listos en varias colas separadas según la clase de proceso (por ejemplo, foreground interactivo con RR y background por lotes con FCFS).',
    pros: 'Permite aplicar el algoritmo de planificación más adecuado a cada categoría de trabajo dentro de su propia cola.',
    cons: 'Exige planificar entre colas: si se aplica prioridad fija (servir toda la cola foreground antes que background), las colas inferiores sufren hambruna.',
    improvement:
      'Asignar una rebanada de tiempo entre colas para garantizar a cada una un porcentaje de CPU, o evolucionar hacia colas con retroalimentación.',
  },
  {
    id: 'mlfq',
    num: '6',
    shortTitle: 'Multinivel Retroalim. (MLFQ)',
    subtitle: 'Migración dinámica',
    title: '6. Colas Multinivel con Retroalimentación (MLFQ)',
    modeTag: 'Adaptativo entre niveles',
    definition:
      'Esquema de múltiples colas donde los procesos migran entre niveles según su consumo de CPU (ej. inician en Q₀ con RR de 8 ms, descienden a Q₁ con RR de 16 ms y pasan a Q₂ con FCFS si aún requieren servicio).',
    pros: 'Incorpora envejecimiento mediante el movimiento dinámico entre colas, evitando la rigidez de las colas fijas y separando trabajos cortos de los largos.',
    cons: 'Exige diseñar y calibrar la estructura de niveles, sus algoritmos y reglas de ingreso/migración según la carga esperada.',
    improvement:
      'Funciona en sí misma como la mejora directa sobre las colas multinivel fijas (MLQ).',
  },
];

function PolicyVisual({ policyId }: { policyId: PolicyId }) {
  switch (policyId) {
    case 'fcfs':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">Impacto del orden de llegada (Efecto Convoy)</span>
          <div className="policy-compare-grid font-mono">
            <div className="policy-cmp-row is-bad">
              <div className="cmp-head">
                <strong>Orden P1, P2, P3</strong>
                <span className="cmp-badge">T̄e = 17</span>
              </div>
              <div className="cmp-bars">
                <span className="cmp-seg p1" style={{ flex: 24 }}>
                  P1 (24)
                </span>
                <span className="cmp-seg p2" style={{ flex: 3 }}>
                  P2
                </span>
                <span className="cmp-seg p3" style={{ flex: 3 }}>
                  P3
                </span>
              </div>
              <small>P2 y P3 esperan 24 y 27 unidades detrás de P1</small>
            </div>
            <div className="policy-cmp-row is-good">
              <div className="cmp-head">
                <strong>Orden P2, P3, P1</strong>
                <span className="cmp-badge">T̄e = 3</span>
              </div>
              <div className="cmp-bars">
                <span className="cmp-seg p2" style={{ flex: 3 }}>
                  P2
                </span>
                <span className="cmp-seg p3" style={{ flex: 3 }}>
                  P3
                </span>
                <span className="cmp-seg p1" style={{ flex: 24 }}>
                  P1 (24)
                </span>
              </div>
              <small>Los procesos cortos terminan primero y liberan la cola</small>
            </div>
          </div>
        </div>
      );

    case 'sjf':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">Comparación cátedra y fórmula de estimación</span>
          <div className="sjf-visual-grid">
            <div className="sjf-variant-card">
              <strong>SJF (No apropiativo)</strong>
              <span>No desaloja al proceso en CPU hasta que termina su ráfaga.</span>
              <code className="font-mono">T̄e = 4 (ejemplo cátedra)</code>
            </div>
            <div className="sjf-variant-card is-accent">
              <strong>SRTF (Apropiativo)</strong>
              <span>Desaloja si llega un proceso con ráfaga menor al restante.</span>
              <code className="font-mono">T̄e = 3 (óptimo apropiativo)</code>
            </div>
            <div className="sjf-formula-card">
              <span className="sjf-f-label">Estimación por promedio exponencial:</span>
              <code className="font-mono">S(n+1) = w · T(n) + (1 − w) · s(n) · (0 ≤ w ≤ 1)</code>
            </div>
          </div>
        </div>
      );

    case 'rr':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">
            Compromiso del quantum y ejemplo cátedra (q=20): P1=53, P2=17, P3=68, P4=24
          </span>
          <div className="rr-two-visuals">
            <div className="visual-subcard">
              <div className="rr-tradeoff-list">
                <div className="rr-tradeoff-item">
                  <strong>Equidad acotada:</strong>
                  <span>
                    <code>1/n</code> de CPU por proceso; espera máx. <code>(n − 1)q</code>.
                  </span>
                </div>
                <div className="rr-tradeoff-item is-warn">
                  <strong>q muy grande → FIFO:</strong>
                  <span>Pierde interactividad; termina antes de expirar q.</span>
                </div>
                <div className="rr-tradeoff-item is-bad">
                  <strong>q muy pequeño → sobrecarga:</strong>
                  <span>Exceso de cambios de contexto frente a trabajo útil.</span>
                </div>
              </div>
            </div>

            <div className="visual-subcard rr-gantt-subcard">
              <span className="rr-gantt-caption">Gantt Round Robin (q = 20 ms):</span>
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
        </div>
      );

    case 'priority':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">
            Convención (entero menor = mayor prioridad) y mitigación de hambruna
          </span>
          <div className="prio-problem-solution">
            <div className="ps-box is-danger">
              <strong>Problema — Hambruna (Starvation)</strong>
              <span>
                Procesos de prioridad baja (ej. entero 5) pueden quedar esperando indefinidamente si
                siguen llegando procesos de prioridad alta (ej. 1 o 2).
              </span>
            </div>
            <div className="ps-box is-success">
              <strong>Solución — Envejecimiento (Aging) ↑</strong>
              <span>
                Aumenta gradualmente la prioridad (reduce el entero) conforme pasa el tiempo en la
                cola READY, garantizando que todo proceso termine ejecutando.
              </span>
            </div>
          </div>
        </div>
      );

    case 'mlq':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">Colas separadas por clase de trabajo</span>
          <div className="mlq-lanes-grid">
            <div className="mlq-lane is-fg">
              <div className="mlq-lane-head">
                <strong>Cola Foreground (Interactivos)</strong>
                <code className="font-mono">RR</code>
              </div>
              <span>Prioridad alta · Baja latencia de respuesta.</span>
            </div>
            <div className="mlq-lane is-bg">
              <div className="mlq-lane-head">
                <strong>Cola Background (Lotes / Batch)</strong>
                <code className="font-mono">FCFS</code>
              </div>
              <span>Prioridad baja · Riesgo de hambruna sin rebanada entre colas.</span>
            </div>
          </div>
        </div>
      );

    case 'mlfq':
      return (
        <div className="policy-visual-box">
          <span className="mini-box-title">
            Cascada con migración dinámica según consumo de CPU
          </span>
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
          <p className="mlfq-cascade-note">
            Trabajos cortos completan rápido en <code>Q₀</code>; ráfagas largas descienden hasta{' '}
            <code>Q₂</code> y pueden promoverse por envejecimiento dinámico.
          </p>
        </div>
      );
  }
}

export function CpuPoliciesSlide() {
  const { index: activeIndex, goTo } = useStepNavigation({
    totalSteps: POLICIES.length,
    enableVerticalArrowKeys: true,
  });
  const active = POLICIES[activeIndex] ?? POLICIES[0]!;

  return (
    <div className="pres-policies-grid">
      <PresentationCard as="aside" accent="blue" className="policies-menu-card">
        <div className="policies-menu-head">
          <h3>
            <LuLayers /> 6 Políticas de Planificación
          </h3>
          <span>Recorrido evolutivo: del orden de llegada a colas adaptativas</span>
        </div>

        <div className="policies-tab-list" role="tablist" aria-label="Algoritmos de planificación">
          {POLICIES.map((policy, idx) => {
            const isSelected = policy.id === active.id;
            return (
              <button
                key={policy.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`policy-tab-btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => goTo(idx)}
              >
                <span className="policy-tab-num font-mono">{policy.num}</span>
                <div className="policy-tab-text">
                  <strong>{policy.shortTitle}</strong>
                  <span>{policy.subtitle}</span>
                </div>
              </button>
            );
          })}
        </div>
      </PresentationCard>

      <PresentationCard
        as="section"
        accent="purple"
        className="policies-detail-card"
        aria-label={`Detalle de ${active.shortTitle}`}
      >
        <div key={active.id} className="policy-detail-animated">
          <div className="policy-detail-head">
            <div>
              <span className="policy-mode-badge font-mono">
                <LuCpu /> {active.modeTag}
              </span>
              <h3>{active.title}</h3>
            </div>
          </div>

          <div className="policy-def-box">
            <strong>Definición:</strong>
            <p className="pres-prose-lead">{active.definition}</p>
          </div>

          <PolicyVisual policyId={active.id} />

          <div className="policy-pcm-grid">
            <div className="pcm-card is-pro">
              <div className="pcm-head">
                <LuCheck />
                <strong>Pros</strong>
              </div>
              <p>{active.pros}</p>
            </div>

            <div className="pcm-card is-con">
              <div className="pcm-head">
                <LuTriangleAlert />
                <strong>Contras</strong>
              </div>
              <p>{active.cons}</p>
            </div>

            <div className="pcm-card is-improve">
              <div className="pcm-head">
                <LuLightbulb />
                <strong>Mejora</strong>
              </div>
              <p>{active.improvement}</p>
            </div>
          </div>
        </div>
      </PresentationCard>
    </div>
  );
}
