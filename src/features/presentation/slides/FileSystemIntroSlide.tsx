import { LuArrowDown, LuFileText, LuHardDrive, LuLayers } from 'react-icons/lu';
import { PresentationCard } from '../components/PresentationCard';

const FS_LAYERS = [
  {
    name: 'Programas de aplicación',
    role: 'Solicitan operaciones lógicas sobre archivos sin conocer el hardware',
    tone: 'is-top',
  },
  {
    name: 'Sistema de archivos lógico',
    role: 'Administra metadatos, estructura de directorios y el FCB',
    tone: 'is-mid',
  },
  {
    name: 'Módulo de organización de archivos',
    role: 'Traduce bloques lógicos a físicos y gestiona el espacio libre',
    tone: 'is-mid',
  },
  {
    name: 'Sistema de archivos básico',
    role: 'Emite comandos genéricos de lectura y escritura de bloques físicos',
    tone: 'is-mid',
  },
  {
    name: 'Control de E/S',
    role: 'Drivers de dispositivo y manejadores de interrupciones',
    tone: 'is-low',
  },
  {
    name: 'Dispositivos físicos',
    role: 'Discos y almacenamiento secundario persistente',
    tone: 'is-hw',
  },
] as const;

const FS_ROADMAP = [
  {
    title: 'Estructuras en memoria',
    detail: 'Tablas para abrir y leer archivos eficientemente',
  },
  {
    title: 'Directorios',
    detail: 'Localizan cada archivo por su nombre legible',
  },
  {
    title: 'Métodos de asignación',
    detail: 'Contigua, ligada/FAT e indexada sobre el disco',
  },
  {
    title: 'Fragmentación',
    detail: 'Externa, interna y overhead de índices',
  },
] as const;

export function FileSystemIntroSlide() {
  return (
    <div className="pres-fs-intro-grid">
      <div className="pres-fs-left-col">
        <PresentationCard accent="blue" className="fs-intro-card">
          <h3>
            <LuHardDrive /> Sistema de Archivos y Almacenamiento Persistente
          </h3>
          <p className="pres-prose-lead">
            Para cerrar el recorrido por el sistema operativo, pasamos del manejo de memoria al{' '}
            <strong>almacenamiento persistente</strong>: el <strong>sistema de archivos</strong>,
            que vive en el almacenamiento secundario, como los discos.
          </p>
          <div className="fs-concept-box">
            <strong>Archivo · Unidad de almacenamiento lógico</strong>
            <p>
              Agrupa una <strong>colección de información relacionada</strong>, permitiendo a las
              aplicaciones leer y escribir datos sin lidiar con cilindros, pistas ni sectores.
            </p>
          </div>
        </PresentationCard>

        <PresentationCard accent="green" className="fs-intro-card">
          <h3>
            <LuFileText /> ¿Cómo sabe el SO qué es y dónde está guardado?
          </h3>
          <p className="pres-prose-card">
            Mediante el <strong>Bloque de Control de Archivo (FCB)</strong>, una estructura que
            guarda toda la información de un archivo: sus <strong>permisos</strong>,{' '}
            <strong>fechas</strong>, <strong>propietario</strong>, <strong>tamaño</strong> y los{' '}
            <strong>bloques de datos o apuntadores</strong> a esos bloques.
          </p>
          <div className="fs-roadmap-grid" aria-label="Componentes del sistema de archivos">
            {FS_ROADMAP.map((item) => (
              <div key={item.title} className="fs-roadmap-item">
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
              </div>
            ))}
          </div>
        </PresentationCard>
      </div>

      <PresentationCard accent="purple" className="pres-fs-layers-card">
        <div className="fs-layers-head">
          <h3>
            <LuLayers /> Diseño en Capas del Sistema de Archivos
          </h3>
          <p className="pres-prose-card">
            Cada capa abstrae la complejidad de la inferior desde la aplicación hasta el disco
            físico:
          </p>
        </div>

        <div className="fs-layers-stack" aria-label="Capas del sistema de archivos">
          {FS_LAYERS.map((layer, index) => (
            <div key={layer.name} className="fs-layer-step">
              <div className={`fs-layer-box ${layer.tone}`}>
                <span className="fs-layer-num font-mono">{index + 1}</span>
                <div className="fs-layer-body">
                  <strong>{layer.name}</strong>
                  <span>{layer.role}</span>
                </div>
              </div>
              {index < FS_LAYERS.length - 1 && (
                <div className="fs-layer-arrow" aria-hidden="true">
                  <LuArrowDown />
                </div>
              )}
            </div>
          ))}
        </div>
      </PresentationCard>
    </div>
  );
}
