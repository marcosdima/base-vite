import { LuCpu, LuLayers, LuServer, LuUsers } from 'react-icons/lu';

export function CoverSlide() {
  return (
    <div className="pres-cover-split">
      <aside className="pres-cover-hero">
        <div className="cover-hero-top">
          <span className="pres-hero-eyebrow">
            Exposición Final · Cátedra de Sistemas Operativos
          </span>
          <h2>Final de Sistemas Operativos</h2>
          <p className="pres-cover-lead">
            Trabajo de integración en el marco de <strong>Sistemas Operativos</strong> sobre cómo el
            núcleo administra procesos en CPU y archivos en disco bajo cuatro características de
            diseño.
          </p>
        </div>

        <div className="pres-cover-scope">
          <div className="cover-scope-pill scope-purple">
            <LuCpu />
            <div>
              <strong>Eje 1 · Capítulos 3 y 5</strong>
              <span>Procesos, PCB, Cambio de Contexto y Planificación de CPU</span>
            </div>
          </div>
          <div className="cover-scope-pill scope-blue">
            <LuLayers />
            <div>
              <strong>Eje 2 · Capítulo 11</strong>
              <span>Directorios, FCB / Inodos, Asignación y Fragmentación</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="pres-chars-grid">
        <article className="pres-char-card pres-card-accent-amber">
          <div className="pres-char-head">
            <span className="pres-char-icon icon-amber">
              <LuCpu />
            </span>
            <h3>Monoprocesador</h3>
          </div>
          <div className="char-mini-diagram font-mono" aria-hidden="true">
            <span className="mini-chip is-ok">1 CPU física</span>
            <span className="mini-chip">P₀ ↔ P₁</span>
            <span className="mini-chip">Cambio de contexto</span>
          </div>
          <p>
            Un único procesador ejecuta instrucciones de un solo proceso por instante; la
            concurrencia se logra alternando procesos en CPU mediante cambios de contexto.
          </p>
        </article>

        <article className="pres-char-card pres-card-accent-purple">
          <div className="pres-char-head">
            <span className="pres-char-icon icon-purple">
              <LuServer />
            </span>
            <h3>Fuertemente acoplado</h3>
          </div>
          <div className="char-mini-diagram font-mono" aria-hidden="true">
            <span className="mini-chip">CPU · Memoria · E/S</span>
            <span className="mini-bus">Bus y Reloj único</span>
            <span className="mini-chip is-purple">1 SO central</span>
          </div>
          <p>
            La CPU, la memoria principal y los dispositivos comparten bus y reloj del sistema,
            coordinados bajo un único sistema operativo central.
          </p>
        </article>

        <article className="pres-char-card pres-card-accent-blue">
          <div className="pres-char-head">
            <span className="pres-char-icon icon-blue">
              <LuLayers />
            </span>
            <h3>Multiprogramación concurrente</h3>
          </div>
          <div className="char-mini-diagram font-mono" aria-hidden="true">
            <span className="mini-chip">RAM: P1 · P2 · P3</span>
            <span className="mini-chip is-warn">P1 en WAITING</span>
            <span className="mini-chip is-ok">CPU → P2</span>
          </div>
          <p>
            Mantiene varios programas en memoria para aprovechar al máximo la CPU intercalando su
            ejecución; el planificador de largo plazo regula el grado de multiprogramación.
          </p>
        </article>

        <article className="pres-char-card pres-card-accent-green">
          <div className="pres-char-head">
            <span className="pres-char-icon icon-green">
              <LuUsers />
            </span>
            <h3>Multiusuarios</h3>
          </div>
          <div className="char-mini-diagram font-mono" aria-hidden="true">
            <span className="mini-chip">U₁ / U₂</span>
            <span className="mini-chip is-ok">UID · GID · ACL</span>
            <span className="mini-chip">Aislamiento</span>
          </div>
          <p>
            Ejecución concurrente en tiempo compartido de tareas pertenecientes a múltiples
            usuarios, aislando memoria y validando permisos sobre archivos.
          </p>
        </article>
      </div>
    </div>
  );
}
